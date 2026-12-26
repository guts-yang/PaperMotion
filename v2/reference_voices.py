"""Local reference recordings and a file handoff for timed Mandarin synthesis."""
import hashlib
import json
from pathlib import Path
import subprocess
import wave

import imageio_ffmpeg
import numpy as np

DIRECTORY = Path('inputs/voices')
ROLES = {'Narrator': 'male', 'Reporter': 'female'}
FORMATS = {'.wav', '.m4a', '.flac', '.mp3', '.aac', '.ogg', '.opus'}


def references(directory=DIRECTORY, *, solo=False):
    files = list(directory.glob('*'))
    refs = {}
    errors = []
    for role, name in ROLES.items():
        if solo and role != "Narrator":
            continue
        paths = [p for p in files if p.is_file() and p.stem == name and p.suffix.lower() in FORMATS]
        if len(paths) != 1:
            errors.append(f'{role} → {directory / name} 需要一份录音，找到 {len(paths)} 份')
            continue
        path = paths[0]
        refs[role] = dict(path=path.as_posix(), sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    if errors:
        raise ValueError('；'.join(errors))
    if len({r['sha256'] for r in refs.values()}) != len(refs):
        raise ValueError('两份参考录音内容相同，请检查男声与女声文件')
    manifest = directory / "profile.json"
    if manifest.exists() and "Narrator" in refs:
        profile = json.loads(manifest.read_text("utf-8-sig"))
        ref = refs["Narrator"]
        if (profile.get("status") != "approved" or profile.get("role") != "Narrator"
                or profile.get("audio") != Path(ref["path"]).name
                or profile.get("sha256") != ref["sha256"]):
            raise ValueError("Narrator 参考录音与确认记录不符，请核对原件")
    return refs


def inspect_audio(refs):
    for role, ref in refs.items():
        result = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-nostdin',
                                 '-i', ref['path'], '-vn', '-ac', '1', '-ar', '24000',
                                 '-f', 'f32le', '-'], capture_output=True)
        samples = np.frombuffer(result.stdout, dtype='<f4')
        peak = np.max(np.abs(samples), initial=0)
        if result.returncode or not np.isfinite(peak) or peak < .0001:
            raise ValueError(f"{role} 录音无法解码或接近静音，请检查 {ref['path']}")
        print(f"{role} → {ref['path']}  {len(samples)/24000:.1f} 秒  峰值 {20*np.log10(peak):.1f} dBFS")


def jobs(cache, refs, groups):
    """Write the whole batch first so an offline model can process it in one pass."""
    requests = [dict(role=role, reference=refs[role], text=line, cues=cues)
                for role, line, cues in groups]
    local = set(refs) == {'Narrator'} and Path(refs['Narrator']['path']).with_name('profile.json').exists()
    if local:
        from v2.local_voice import prompt
        for request in requests:
            request['engine'] = 'zipvoice-int8-4-sensevoice-v1'
            request['prompt'] = prompt(request['reference'])
    data = json.dumps(requests, ensure_ascii=False, indent=2).encode('utf8')
    folder = cache / 'voices' / hashlib.sha256(data).hexdigest()[:20]
    folder.mkdir(exist_ok=True, parents=True)
    (folder / 'requests.json').write_bytes(data)
    bases = [folder / f'{i:03d}' for i in range(len(requests))]
    if local:
        from v2.local_voice import generate
        generate(requests, bases)
    if any(not base.with_suffix(ext).is_file() for base in bases for ext in ('.wav', '.json')):
        raise FileNotFoundError(f"已生成本地配音清单 {folder / 'requests.json'}，待参考音色合成与词级对齐。")
    return iter(bases)


def load_take(base):
    with wave.open(str(base.with_suffix('.wav')), 'rb') as wav:
        if wav.getparams()[:3] != (1, 2, 24000):
            raise ValueError(f'{base} 合成音频需为 24 kHz 单声道 PCM16')
        pcm = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').astype(float) / 32768
    events = json.loads(base.with_suffix('.json').read_text('utf-8-sig'))
    if len(pcm) < 240 or np.max(np.abs(pcm)) < .005 or not events:
        raise ValueError(f'{base} 缺少有效语音或词界')
    previous = -1
    for word, start, duration in events:
        if not word or not (0 <= start < len(pcm)/24000 and start >= previous and duration > 0):
            raise ValueError(f'{base} 词界错误')
        previous = start
    return pcm, events
