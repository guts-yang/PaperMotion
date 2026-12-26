"""Check encoded video without producing screenshots unless explicitly requested."""
from pathlib import Path
import subprocess as sp
import cv2
import numpy as np
import imageio_ffmpeg

F = imageio_ffmpeg.get_ffmpeg_exe()


def qa(path, seconds, frames=False):
    v = cv2.VideoCapture(str(path))
    stats = [v.get(k) for k in (3, 4, 5, 7)]
    count = freeze = exported = 0
    black, holds = [], []
    before = None
    try:
        while True:
            ok, im = v.read()
            if not ok:
                break
            small = im[::12, ::12].copy()
            if small.mean() < 14:
                black.append(count)
            if before is not None and cv2.absdiff(before, small).max() < 12:
                freeze += 1
            else:
                if freeze > 105:
                    holds.append((count - freeze, count))
                freeze = 0
            before = small
            count += 1
    finally:
        v.release()
    audio = sp.check_output([F, '-loglevel', 'error', '-i', path, '-map', '0:a:0',
                             '-ac', '1', '-ar', '24000', '-f', 's16le', '-'])
    amp = np.frombuffer(audio, '<i2').astype(float) / 32768
    result = dict(stream=stats, decoded=count, audioSeconds=len(amp) / 24000,
                  peak=float(np.abs(amp).max(initial=0)), black=black,
                  staticOver1750ms=holds, bytes=Path(path).stat().st_size, snapshots=exported)
    print(path, result, flush=True)
    if count != seconds * 60 or stats[:3] != [1920, 1080, 60] or abs(len(amp) / 24000 - seconds) > .06 or black or result['peak'] < .1:
        raise RuntimeError(result)
    return result
