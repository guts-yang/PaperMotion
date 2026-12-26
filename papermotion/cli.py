"""PaperMotion local production pipeline."""
from .public_check import check_public, check_media
import argparse, json, hashlib, subprocess as sp, wave, math, re, urllib.request
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import pymupdf as pdf
import imageio_ffmpeg
import yaml
import numpy as np
import cv2

FF=imageio_ffmpeg.get_ffmpeg_exe()
FPS=60
CACHE=Path('cache')
def digest(data):
    return hashlib.sha256(data).hexdigest()[:24]

def save(path,obj):
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2),'utf8')

def load(path):
    return json.loads(path.read_text('utf-8-sig'))

def analyze(file):
    if file.startswith(('https://','http://')):
        dest=Path('inputs')/(digest(file.encode())+'.pdf')
        dest.parent.mkdir(exist_ok=True)
        if not dest.exists():
            with urllib.request.urlopen(file,timeout=60) as src:
                data=src.read()
                if not data.startswith(b'%PDF'): raise ValueError('Expected PDF')
                dest.write_bytes(data)
        file=str(dest)
    doc=pdf.open(file)
    pages=[p.get_text() for p in doc]
    name='tofu' if 'A Task of Fictitious Unlearning' in pages[0] else Path(file).stem.lower()
    root=Path('projects')/name
    save(root/'paper.json',dict(file=file,hash=digest(Path(file).read_bytes()),pages=pages))
    print(root,len(pages),'pages')
    return name

def prepare(name,mode,stage):
    root=Path('projects')/name
    meta=load(root/'paper.json')
    path=Path(meta['file'])
    if digest(path.read_bytes())!=meta['hash']: raise ValueError('PDF changed, analyze again')
    doc=pdf.open(path)
    config=Path('examples')/(name+'.json')
    if not config.exists(): raise ValueError(f'Academic review required: supply {config} using examples/tofu.json')
    scenes=load(config)[mode]
    out=root/mode
    evidence=[]
    for i,s in enumerate(scenes,1):
        check_public(s['text'],s['title'],*s['labels'],s.get('source',name))
        p=doc[s['page']-1]
        hits=p.search_for(s['query'])
        if not hits or not s['keyword'] or s['keyword'] not in s['text']: raise ValueError(s)
        rect=hits[s.get('occurrence',0)]
        evidence.append(dict(id=i,page=s['page'],query=s['query'],bbox=list(rect),excerpt=p.get_textbox(rect+(-1,-1,1,1))))
        s.update(index=i,count=len(scenes),bbox=list(rect),source=s.get('source','Maini et al.   /   TOFU   2024' if name=='tofu' else name[:24]),evidence_ids=[i])
    save(out/'evidence.json',evidence)
    save(out/'script.json',scenes)
    if stage=='script': return
    speech=CACHE/'voice'
    speech.mkdir(exist_ok=True,parents=True)
    version=Path(__file__).with_name('voice.ps1').read_bytes()
    for s in scenes:
        s['voice']=digest(version+s['text'].encode())
        (speech/(s['voice']+'.txt')).write_text(s['text'],'utf8')
    sp.run(['powershell.exe','-NoProfile','-File',Path(__file__).with_name('voice.ps1'),speech],check=True)
    audio=bytearray()
    alignment=[]
    offset=0
    for s in scenes:
        stem=speech/s['voice']
        with wave.open(str(stem)+'.wav') as w:
            samples=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')
            voiced=np.flatnonzero(np.abs(samples)>80)
            if not len(voiced): raise ValueError('Silent speech')
            duration=min(len(samples),voiced[-1]+2400)/w.getframerate()
        frames=round(s['seconds']*FPS)
        speed=max(.75,duration/(frames/FPS-.09))
        pcm=sp.check_output([FF,'-loglevel','error','-i',str(stem)+'.wav','-af',f'atrim=end={duration},atempo={speed}','-ar','24000','-f','s16le','-'])
        frames=max(frames,math.ceil(len(pcm)/800))
        words=[]
        for row in stem.with_suffix('.txt.csv').read_text().splitlines():
            pos,n,ms=map(int,row.split(','))
            words.append(dict(token=s['text'][pos:pos+n],pos=pos,time=ms/1000/speed))
        pos=s['text'].index(s['keyword'])
        cue=round(max((w['time'] for w in words if w['pos']<=pos),default=0)*FPS)
        if not words or cue>=frames: raise ValueError((s,words))
        alignment.append(dict(id=s['index'],start=offset/FPS,tempo=speed,words=words))
        audio.extend(pcm.ljust(frames*800,b'\0'))
        s.update(start=offset,frames=frames,cue=cue,events=[dict(trigger=s['keyword'],frame=offset+cue,targets=['left','subtitle','evidence'])])
        offset+=frames
    with wave.open(str(out/'voice.wav'),'wb') as w:
        w.setparams((1,2,24000,0,'NONE','NONE'))
        w.writeframes(audio)
    save(out/'alignment.json',alignment)
    if stage=='narrate': return
    save(out/'storyboard.json',[dict(template='academic_split',scene_id=s['index'],left=s['component'],right='PaperEvidenceZoom',events=s['events']) for s in scenes])
    timeline=dict(pdf=str(path),hash=meta['hash'],fps=FPS,frames=offset,scenes=scenes)
    save(out/'timeline.json',timeline)
    print(mode,offset/FPS,'seconds',flush=True)
    return timeline

def segment(job):
    path,s,target=job
    if target.exists(): return
    from .layout import AcademicLayout
    doc=pdf.open(path)
    layout=AcademicLayout(doc[s['page']-1],s)
    temp=target.with_suffix('.tmp.mp4')
    cmd=[FF,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','60','-i','-','-c:v','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',temp]
    with sp.Popen(cmd,stdin=sp.PIPE) as proc:
        for f in range(s['frames']):
            proc.stdin.write(layout.frame(f).tobytes())
        proc.stdin.close()
        if proc.wait(): raise RuntimeError(target)
    temp.replace(target)
    print('Rendered',s['index'],flush=True)

def render(name,mode,tl):
    version=b''.join(Path(__file__).with_name(p).read_bytes() for p in ['layout.py','motion.py','cli.py'])
    clips=CACHE/'v1'/'clips'
    clips.mkdir(parents=True,exist_ok=True)
    jobs=[(tl['pdf'],s,clips/(digest(version+tl['hash'].encode()+json.dumps(s).encode())+'.mp4')) for s in tl['scenes']]
    with ProcessPoolExecutor(3) as pool: list(pool.map(segment,jobs))
    out=Path('outputs')/name/mode
    out.mkdir(exist_ok=True,parents=True)
    manifest=out/'list.txt'
    manifest.write_text(''.join("file '"+p.resolve().as_posix()+"'\n" for _,_,p in jobs),'utf8')
    sp.run([FF,'-loglevel','error','-y','-f','concat','-safe','0','-i',manifest,'-i',Path('projects')/name/mode/'voice.wav','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',out/'final.mp4'],check=True)
    review(name,mode)

def review(name,mode,frames=False):
    tl=load(Path('projects')/name/mode/'timeline.json')
    out=Path('outputs')/name/mode
    if frames:check_media(out/'final.mp4')
    v=cv2.VideoCapture(str(out/'final.mp4'))
    stats=[v.get(i) for i in (3,4,5,7)]
    picks=set()
    for s in tl['scenes']:
        n=s['frames']
        picks.update(s['start']+min(n-1,x) for x in (0,1,n//2,s['cue'],s['cue']+26,n-2,n-1))
    i=0
    black=[]
    thumbs=[]
    mids={s['start']+min(s['frames']-1,s['cue']+26) for s in tl['scenes']}
    while True:
        ok,im=v.read()
        if not ok: break
        if im[::32,::32].mean()<10: black.append(i)
        if frames and i in picks:
            cv2.imwrite(str(out/f'f{i:05}.jpg'),im)
        if frames and i in mids: thumbs.append(cv2.resize(im,(416,234),interpolation=cv2.INTER_AREA))
        i+=1
    v.release()
    if thumbs:
        cols=2 if len(thumbs)<=4 else 4
        while len(thumbs)%cols: thumbs.append(np.zeros_like(thumbs[0]))
        cv2.imwrite(str(out/'sheet.jpg'),np.vstack([np.hstack(thumbs[j:j+cols]) for j in range(0,len(thumbs),cols)]))
    pcm=sp.check_output([FF,'-loglevel','error','-i',out/'final.mp4','-map','0:a','-ar','24000','-f','s16le','-'])
    report=dict(stream=stats,decoded=i,black=black,audio_seconds=len(pcm)/48000,snapshots=len(picks) if frames else 0)
    print(report)
    save(out/'review.json',report)
    if black or i!=tl['frames'] or stats[:2]!=[1920,1080] or abs(stats[2]-60)>.01 or abs(len(pcm)/48000-i/60)>.1 or not any(pcm):
        raise RuntimeError(report)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('stage',choices='analyze script narrate storyboard preview render review run batch'.split())
    parser.add_argument('target')
    parser.add_argument('manifest',nargs='?')
    parser.add_argument('--mode',choices=['preview','full'],default='full')
    parser.add_argument('--frames', action='store_true',help='Export diagnostic frames during review')
    a=parser.parse_args()
    if a.frames and a.stage!='review':
        parser.error('--frames is only available for review')
    if a.stage=='batch':
        if a.target!='run': parser.error('batch run FILE')
        failures=[]
        for item in yaml.safe_load(Path(a.manifest).read_text('utf8'))['papers']:
            try:
                name=analyze(item)
                render(name,a.mode,prepare(name,a.mode,'run'))
            except Exception as exc:
                failures.append([item,str(exc)])
        save(Path('outputs/batch-errors.json'),failures)
        if failures: raise SystemExit(str(failures))
        return
    name=analyze(a.target) if a.stage in ('run','analyze') else a.target
    if a.stage=='analyze': return
    if not re.fullmatch(r'[\w-]+',name): parser.error('invalid project id')
    mode='preview' if a.stage=='preview' else a.mode
    if a.stage=='review': return review(name,mode,a.frames)
    tl=prepare(name,mode,a.stage)
    if a.stage in ('run','preview','render'): render(name,mode,tl)

if __name__=='__main__': main()
