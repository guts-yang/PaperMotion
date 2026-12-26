"""English narration and paired Chinese-over-English captions for 60 fps V2 films."""
import asyncio
import hashlib
import json
import re
import wave
from pathlib import Path
import numpy as np
from papermotion.public_check import check_public

VOICES = {'Reporter':'en-US-JennyNeural', 'Narrator':'en-US-GuyNeural'}
FPS = 60
SAMPLES = 400


def read_script(text):
    scenes = []
    for block in re.split(r'^## \d+[^\n]*$', text, flags=re.M)[1:]:
        scene = []
        lines = [s.strip() for s in block.splitlines() if s.strip()]
        if len(lines) % 2 or not lines:
            raise ValueError('Each English cue needs a Chinese translation')
        for i in range(0,len(lines),2):
            m = re.fullmatch(r'\*\*(\w+)\*\*\s+(.+)',lines[i])
            zh = lines[i+1]
            if not m or m[1] not in VOICES or not re.search('[a-zA-Z]',m[2]) or re.search('[一-鿿]',m[2]) or not re.search('[一-鿿]',zh):
                raise ValueError(f'Invalid bilingual cue: {lines[i]} / {zh}')
            check_public(m[2],zh)
            scene.append((m[1],m[2],zh))
        scenes.append(scene)
    if not scenes:
        raise ValueError('Missing numbered scenes')
    return scenes


def stamp(frame):
    ms = round(frame*1000/FPS)
    return '%02d:%02d:%02d,%03d'%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)


def captions(rows):
    blocks = []
    for row in rows:
        for j,(start,zh,en) in enumerate(row['subs']):
            end = row['subs'][j+1][0] if j+1<len(row['subs']) else row['n']
            if not 0 <= start < end <= row['n']:
                raise ValueError('Invalid caption timing')
            a,b = stamp(row['start']+start),stamp(row['start']+end)
            blocks.append(f'{len(blocks)+1}\n{a} --> {b}\n{zh}\n{en}\n')
    return '\n'.join(blocks)


def align(group, pcm, words):
    clean = lambda s: re.sub('[^a-z0-9]', '', s.lower())
    spoken = ''.join(clean(en) for _,en,_ in group)
    actual = ''.join(clean(word) for word,_,_ in words)
    if not spoken or spoken != actual:
        raise ValueError(f'Check voice events: {spoken} / {actual}')
    vol = np.max(abs(pcm[:len(pcm)//240*240].reshape(-1,240)),axis=1)
    if vol.max() < .01:
        raise ValueError('Silent voice')
    mask = np.ones(len(pcm),bool)
    for a,b in np.where(np.diff(np.r_[False,vol<.004,False].astype(int)))[0].reshape(-1,2):
        keep = 6 if a==0 else 9 if b==len(vol) else 22
        if b-a>keep:
            mask[(a+keep//2)*240:(b-keep+keep//2)*240] = False
    times = np.cumsum(mask)/SAMPLES
    x = pcm[mask]
    x = np.pad(x*.80/max(abs(x)),(0,(-len(x))%SAMPLES+800))
    marks = []
    pos = 0
    for word,t,_ in words:
        frame = round(times[min(len(times)-1,round(t*24000))])
        if t<0 or (marks and frame<marks[-1][1]):
            raise ValueError('Invalid word events')
        marks.append([word,frame,pos])
        pos += len(clean(word))
    subs = []
    pos = 0
    for _,en,zh in group:
        f = next(f for _,f,p in marks if p==pos)
        subs.append([f,zh,en])
        pos += len(clean(en))
    return x,marks,subs


async def prepare(scenes, cache, rate=12):
    from itertools import groupby
    from v2.voice import synthesize
    rows, mix = [], []
    cursor = 0
    for i,scene in enumerate(scenes):
        start = cursor
        subs,marks = [],[]
        for role,items in groupby(scene,key=lambda cue:cue[0]):
            group = list(items)
            text = ' '.join(en for _,en,_ in group)
            pcm,words = await synthesize(text, VOICES[role], f'{rate:+}%',cache)
            x,w,s = align(group,pcm,words)
            subs.extend([[cursor-start+f,zh,en] for f,zh,en in s])
            marks.extend([[word,cursor-start+f] for word,f,_ in w])
            cursor += len(x)//SAMPLES
            mix.append(x)
        subs[0][0] = 0
        rows.append(dict(start=start,n=cursor-start,words=marks,subs=subs))
        print(i+1,round((cursor-start)/60,2),flush=True)
    srt = captions(rows)
    (cache/'timeline.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),'utf8')
    (cache/'captions.srt').write_text(srt,'utf-8-sig')
    with wave.open(str(cache/'mix.wav'),'wb') as out:
        out.setparams((1,2,24000,0,'NONE',''))
        out.writeframes((np.concatenate(mix)*32767).astype('<i2').tobytes())
    return rows


def approved(paper):
    base = Path('examples/bilingual')
    text = (base/f'{paper}.md').read_text('utf-8-sig')
    rec = json.loads((base/f'{paper}-approved.json').read_text('utf8'))
    if hashlib.sha256(text.encode()).hexdigest()!=rec['script']:
        raise ValueError('English script changed. Obtain approval before synthesis.')
    if hashlib.sha256(Path(rec['paper']).read_bytes()).hexdigest()!=rec['pdf']:
        raise ValueError('Paper changed. Review evidence.')
    return read_script(text)


def run(paper):
    cache = Path('cache/bilingual')/paper
    cache.mkdir(exist_ok=True,parents=True)
    return asyncio.run(prepare(approved(paper),cache))
