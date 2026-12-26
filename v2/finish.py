"""Review encoded video without producing screenshots unless explicitly requested."""
from pathlib import Path
import json
import subprocess as sp
import cv2
import numpy as np
import imageio_ffmpeg
F = imageio_ffmpeg.get_ffmpeg_exe()
C = Path('cache/v2')
CLIPS = {'preview':(0,15,'0.mp4'),'evidence':(42,15,'3.mp4'),'TOFU-v2':(0,180,'clips.txt')}

def sample_frames(timeline, offset, duration):
    points = {0, duration*60-1}
    for sc in timeline:
        start = sc['start']-offset
        if not 0 <= start < duration:
            continue
        n = round(sc['dur']*60)
        picks = [0,1,n//2,n-2,n-1]
        picks.extend(round(t*60) for _,t in sc['words'])
        picks.extend(round(t*60) for t,_ in sc['subs'])
        points.update(round(start*60)+p for p in picks if 0<=p<n)
    for sec in [45.59,45.92,46.3,47.42,48.84,103.2,103.92,134.97,139.85,162.33]:
        if offset<=sec<offset+duration:
            points.add(round((sec-offset)*60))
    return points

def qa(path,seconds,picks,frames=False):
    v=cv2.VideoCapture(str(path))
    stats=[v.get(k) for k in (3,4,5,7)]
    count=freeze=exported=0
    black,holds=[],[]
    before=None
    if frames:
        from papermotion.public_check import check_media
        check_media(path)
        directory=C/'review'/'snapshots'/path.stem
        directory.mkdir(parents=True,exist_ok=True)
    try:
        while True:
            ok,im=v.read()
            if not ok:break
            small=im[::12,::12].copy()
            if small.mean()<14:black.append(count)
            if before is not None and cv2.absdiff(before,small).max()<12:
                freeze+=1
            else:
                if freeze>105:holds.append((count-freeze,count))
                freeze=0
            before=small
            if frames and count in picks:
                if not cv2.imwrite(str(directory/f'qc-{count:05}.jpg'),cv2.resize(im,(960,540))):
                    raise IOError('Screenshot write failed')
                exported+=1
            count+=1
        if freeze>105:holds.append((count-freeze,count))
    finally:
        v.release()
    audio=sp.check_output([F,'-loglevel','error','-i',path,'-map','0:a:0','-ac','1','-ar','24000','-f','s16le','-'])
    amp=np.frombuffer(audio,'<i2').astype(float)/32768
    result=dict(stream=stats,decoded=count,audioSeconds=len(amp)/24000,peak=float(np.abs(amp).max(initial=0)),
                black=black,staticOver1750ms=holds,bytes=path.stat().st_size,snapshots=exported)
    print(path,result,flush=True)
    if count!=seconds*60 or stats[:3]!=[1920,1080,60] or abs(len(amp)/24000-seconds)>.06 or black or result['peak']<.1:
        raise RuntimeError(result)
    return result

def review(folder, names, frames=False):
    timeline=json.loads((C/'timeline.json').read_text('utf8')) if frames else []
    results={}
    for name in names:
        offset,seconds,_=CLIPS[name]
        results[name]=qa(folder/(name+'.mp4'),seconds,sample_frames(timeline,offset,seconds),frames)
    (C/'review').mkdir(exist_ok=True,parents=True)
    report=C/'review'/('checks.json' if 'TOFU-v2' in names else 'preview-checks.json')
    report.write_text(json.dumps(results,indent=2),'utf8')
    return results

def assemble(folder,names):
    (C/'clips.txt').write_text(''.join(f"file '{i}.mp4'\n" for i in range(11)),'ascii')
    for name in names:
        offset,seconds,src=CLIPS[name]
        args=['-f','concat','-safe','0'] if src.endswith('.txt') else []
        sp.run([F,'-hide_banner','-loglevel','error','-n',*args,'-i',C/src,'-ss',str(offset),
                '-t',str(seconds),'-i',C/'mix.wav','-c:v','copy','-c:a','aac','-b:a','160k',
                '-movflags','+faststart',folder/(name+'.mp4')],check=True)

if __name__=='__main__':
    raise SystemExit('Use python studio.py review or python studio.py render --cover FILE')
