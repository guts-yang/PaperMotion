"""Single-narrator Chinese voice preparation and verification."""
import asyncio
import hashlib
import json
import re
import wave
from itertools import groupby
from pathlib import Path as P

import numpy as np

from v2.bilingual import approved, captions
from v2.reference_voices import inspect_audio, jobs, references

ROOT = P('cache/zh')
CLONE_SPEED = 1.1


def read(p):
    return json.loads(p.read_text('utf-8-sig'))


def save(p, v):
    p.write_text(json.dumps(v, ensure_ascii=False, indent=1), 'utf8')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def spoken(z):
    for key, s in [('OpenUnlearning', 'Open Unlearning'), ('GradDiff', 'Grad Diff'),
                   ('SimNPO', 'Sim N P O'), ('ROUGE', 'Rouge'), ('TOFU', '托福'),
                   ('0.93', '零点九三'), ('0.48', '零点四八')]:
        z = z.replace(key, s)
    return z.replace('权重量化', '权重，量化')


def norm(s):
    return re.sub('[^a-z0-9一-鿿]', '', s.lower())


def prompt(group):
    strings = [spoken(z) for _, _, z in group]
    line = ''.join(s + ('' if s[-1] in '？！。' else '，' if i < len(strings) - 1 else '。')
                   for i, s in enumerate(strings))
    return group[0][0], line, strings


def smooth_pauses(pcm, line, events):
    """Keep punctuation breaths and compress long quiet runs without hard cuts."""
    x = pcm.copy()
    frames = x[:len(x)//240*240].reshape(-1, 240)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    quiet = rms < min(.022, .095 * np.percentile(rms, 90))
    mask = np.ones(len(x), bool)
    boundaries = {len(norm(line[:m.start()])): m.group() for m in re.finditer('[，。？！、：；]', line)}
    starts = np.array([t for _, t, _ in events])
    for a, b in np.flatnonzero(np.diff(np.r_[False, quiet, False].astype(int))).reshape(-1, 2):
        idx = np.searchsorted(starts, (a + b) / 200)
        pos = sum(len(norm(w)) for w, _, _ in events[:idx])
        mark = boundaries.get(pos, '')
        keep = 5 if a == 0 else 13 if b == len(rms) else 30 if mark and mark in '。？！' else 20 if mark else 11
        if b - a <= keep + 3:
            continue
        left = (a + keep // 2) * 240
        right = left + (b - a - keep) * 240
        fade = np.linspace(1, 0, 120)
        x[left - 120:left] *= fade
        x[right:right + 120] *= fade[::-1]
        mask[left:right] = False
    return x, mask


async def voice(group, cache, take):
    _, line, strings = prompt(group)
    pcm, events = load_take(take) if take is not None else await synthesize(
        line, 'zh-CN-YunxiNeural', '+12%', cache)
    if norm(line) != norm(''.join(x[0] for x in events)):
        raise ValueError((line, events))
    pcm, mask = smooth_pauses(pcm, line, events)
    times = np.cumsum(mask) / 400
    x = pcm[mask]
    x = np.pad(x * .79 / max(abs(x)), (0, (-len(x)) % 400 + 1200))
    pos = 0
    words = []
    for w, t, _ in events:
        words.append([w, round(times[min(len(times) - 1, round(t * 24000))]), pos])
        pos += len(norm(w))
    pos = 0
    subs = []
    for (_, en, zh), s in zip(group, strings, strict=True):
        subs.append([next(t for _, t, p in words if p == pos), zh, en])
        pos += len(norm(s))
    return x, words, subs


def verify_voices(cache, rows):
    refs = references()
    if rows[0].get('speed', CLONE_SPEED) != CLONE_SPEED:
        raise ValueError('Clone playback rate changed. Run prepare again.')
    if rows[0].get('references') != refs or rows[0].get('mix_sha256') != digest(cache / 'mix.wav'):
        raise ValueError('配音与当前参考录音不一致，请重新 prepare')


def tempo(x, factor):
    import subprocess
    import imageio_ffmpeg
    audio = subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error',
        '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0', '-af', f'atempo={factor}',
        '-f', 'f32le', 'pipe:1'], input=x.astype('<f4').tobytes())
    return np.frombuffer(audio, '<f4').copy()


def load_take(base):
    from v2.reference_voices import load_take as read_take
    return read_take(base)


async def prepare(paper):
    scenes = approved(paper)
    cache = ROOT / paper
    cache.mkdir(exist_ok=True, parents=True)
    refs = references()
    inspect_audio(refs)
    groups = [[list(g) for _, g in groupby(sc, key=lambda a: a[0])] for sc in scenes]
    groups = [[[cue] for cue in sc] for sc in scenes]
    takes = jobs(cache, refs, [prompt(g) for scene in groups for g in scene])
    rows = []
    mix = []
    cursor = 0
    for i, scene in enumerate(groups):
        start = cursor
        words = []
        subs = []
        for group in scene:
            x, w, s = await voice(group, cache, next(takes))
            x = tempo(x, CLONE_SPEED)
            x = np.pad(x, (0, (-len(x)) % 400))
            w = [[a, round(b / CLONE_SPEED), p] for a, b, p in w]
            s = [[round(t / CLONE_SPEED), z, e] for t, z, e in s]
            words.extend([[a, b + cursor - start] for a, b, _ in w])
            subs.extend([[t + cursor - start, z, e] for t, z, e in s])
            mix.append(x)
            cursor += len(x) // 400
        subs[0][0] = 0
        rows.append(dict(n=cursor - start, start=start, words=words, subs=subs))
        print('scene', i + 1, round(cursor / 60, 2), flush=True)
    captions(rows)
    with wave.open(str(cache / 'mix.wav'), 'wb') as a:
        a.setparams((1, 2, 24000, 0, 'NONE', ''))
        a.writeframes((np.concatenate(mix) * 32767).astype('<i2').tobytes())
    rows[0].update(speed=CLONE_SPEED, references=refs, mix_sha256=digest(cache / 'mix.wav'))
    save(cache / 'timeline.json', rows)
    print(paper, sum(r['n'] for r in rows), 'frames', flush=True)


if __name__ == '__main__':
    import sys
    for name in sys.argv[1:]:
        asyncio.run(prepare(name))
