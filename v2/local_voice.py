"""CPU-only ZipVoice inference from the locally approved recording."""
import json
from pathlib import Path
import subprocess
import wave

import imageio_ffmpeg
import numpy as np

MODEL = Path('inputs/sherpa-onnx-zipvoice-distill-int8-zh-en-emilia')
RATE = 24000


def prompt(ref):
    path = Path(ref['path'])
    profile = json.loads(path.with_name('profile.json').read_text('utf-8-sig'))
    if profile['status'] != 'approved' or profile['sha256'] != ref['sha256']:
        raise ValueError('Unapproved narrator')
    return profile['prompt']


class LocalVoice:
    def __init__(self, ref):
        import sherpa_onnx as so
        part = prompt(ref)
        audio = subprocess.check_output([
            imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-nostdin',
            '-ss', str(part['start']), '-i', ref['path'], '-t', str(part['end']-part['start']),
            '-ac','1','-ar',str(RATE),'-f','f32le','-'])
        cfg = so.GenerationConfig()
        cfg.reference_audio = np.frombuffer(audio, '<f4').copy()
        cfg.reference_sample_rate = RATE
        cfg.reference_text = part['text']
        cfg.num_steps = 4
        cfg.extra['min_char_in_sentence'] = '30'
        self.cfg = cfg
        model = so.OfflineTtsZipvoiceModelConfig(
            tokens=str(MODEL/'tokens.txt'), encoder=str(MODEL/'encoder.int8.onnx'),
            decoder=str(MODEL/'decoder.int8.onnx'), vocoder=str(MODEL/'vocos_24khz.onnx'),
            lexicon=f'{MODEL}/lexicon.txt,{MODEL}/lexicon-en-us.txt')
        config = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(
            zipvoice=model, num_threads=4, provider='cpu'))
        if not config.validate():
            raise ValueError('Invalid local ZipVoice model')
        self.tts = so.OfflineTts(config)

    def speak(self, text):
        out = self.tts.generate(text, self.cfg)
        x = np.asarray(out.samples, dtype=np.float32)
        if out.sample_rate != RATE or x.size < 2400 or not np.isfinite(x).all() or max(abs(x)) < .005:
            raise ValueError('Invalid ZipVoice output')
        return x


def write_audio(path, samples):
    with wave.open(str(path), 'wb') as w:
        w.setparams((1,2,RATE,0,'NONE',''))
        w.writeframes((np.clip(samples,-1,1)*32767).astype('<i2').tobytes())

ASR = Path('inputs/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17')


def recognizer():
    import sherpa_onnx as so
    return so.OfflineRecognizer.from_sense_voice(
        model=str(ASR/'model.int8.onnx'), tokens=str(ASR/'tokens.txt'),
        language='zh', use_itn=False, num_threads=4)


def recognize(asr, x):
    stream = asr.create_stream()
    stream.accept_waveform(RATE, x)
    asr.decode_stream(stream)
    return stream.result

def align(text, result, seconds):
    """Anchor matching characters to ASR timestamps, interpolate only unmatched positions."""
    from difflib import SequenceMatcher
    import re
    def letters(s):
        return re.sub('[^a-z0-9一-鿿]', '', s.lower())
    target = letters(text)
    times, heard = [], ''
    for token, time in zip(result.tokens, result.timestamps, strict=True):
        chars = letters(token)
        heard += chars
        times.extend([float(time)] * len(chars))
    anchors = {}
    for i, j, length in SequenceMatcher(None, target, heard, autojunk=False).get_matching_blocks():
        for k in range(length):
            anchors[i+k] = times[j+k]
    if not target or not anchors or len(anchors) < .55 * len(target):
        raise ValueError(f'Check pronunciation: {text} / {result.text}')
    points = {-1: 0., **anchors, len(target): seconds}
    ts = np.interp(np.arange(len(target)+1), list(points), list(points.values()))
    return [[c, round(float(ts[i]), 4), max(.001, round(float(ts[i+1]-ts[i]), 4))]
            for i,c in enumerate(target)]


def generate(requests, bases):
    voice = asr = None
    for request, base in zip(requests, bases, strict=True):
        wav, timing = base.with_suffix('.wav'), base.with_suffix('.json')
        if wav.exists() and timing.exists():
            continue
        if voice is None:
            voice = LocalVoice(request['reference'])
            asr = recognizer()
        pieces, events, offset = [], [], 0
        for cue in request['cues']:
            samples = voice.speak(cue)
            result = recognize(asr, samples)
            print(cue, '=>', result.text, flush=True)
            for word, start, length in align(cue, result, len(samples)/RATE):
                events.append([word, start + offset/RATE, length])
            pieces.extend([samples, np.zeros(2880, dtype='f')])
            offset += len(samples) + 2880
        write_audio(wav, np.concatenate(pieces))
        timing.write_text(json.dumps(events, ensure_ascii=False), 'utf8')


def demo():
    import asyncio
    from v2.reference_voices import references, jobs
    from v2.mandarin import voice, prompt as dialogue
    folder = Path('cache/qa/local-voice')
    cues = [
        ('Narrator', 'Why are more targets missed?', '把阈值从零点三提高到零点七，为什么漏掉的目标反而更多了？'),
        ('Narrator', 'The two branches share an encoder.', '从右往左看，图里的两个分支，共享同一个编码器。'),
        ('Narrator', 'Does silence prove forgetting?', '模型没有说出答案，就能证明它真的忘了吗？'),
    ]
    take = next(jobs(folder, references(solo=True), [dialogue(cues)]))
    x, words, subtitles = asyncio.run(voice(cues, folder, take))
    write_audio(folder/'sample.wav', x)
    (folder/'timeline.json').write_text(json.dumps(
        dict(words=words, subs=subtitles, fps=60), ensure_ascii=False, indent=2), 'utf8')
    print(folder/'sample.wav', round(len(x)/RATE, 2), 'seconds')


if __name__ == '__main__':
    demo()
