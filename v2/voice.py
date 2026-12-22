"""Render approved text in paragraphs, retaining Edge word events."""
import json, re, asyncio, hashlib, subprocess as sp
from pathlib import Path
import edge_tts, imageio_ffmpeg
import numpy as np
import wave
C=Path('cache/v2')
O=Path('outputs/tofu/v2')
F=imageio_ffmpeg.get_ffmpeg_exe()
L=[x.split('**　',1)[1].replace('**','') for x in Path('examples/TOFU-v2-review.md').read_text('utf8').splitlines() if x.startswith(('**旁白**','**模型**'))]
assert len(L)==13
rates=[-5,0,-4,-6,-1,-5,1,-6,-4,0,0,2,-8]
async def voice(i,text):
    who='zh-CN-'+('Xiaoxiao' if i==1 else 'Yunxi')+'Neural'
    line=text.replace('TOFU','托福').replace('——','，')
    rate=f'{rates[i]:+}%'
    return await synthesize(line,who,rate,C)


async def synthesize(line,who,rate,cache):
    cache.mkdir(parents=True,exist_ok=True)
    base=cache/hashlib.sha1((line+who+rate).encode()).hexdigest()[:12]
    mp=base.with_suffix('.mp3')
    meta=base.with_suffix('.json')
    if not meta.exists() or not mp.exists() or not mp.stat().st_size:
        for tries in range(4):
            try:
                speech=edge_tts.Communicate(line,who,rate=rate,boundary="WordBoundary")
                audio=bytearray()
                words=[]
                async for x in speech.stream():
                    if x['type']=='audio':audio.extend(x['data'])
                    elif x['type']=='WordBoundary':words.append([x['text'],x['offset']/1e7,x['duration']/1e7])
                assert words and audio
                mp.write_bytes(audio)
                meta.write_text(json.dumps(words,ensure_ascii=False),'utf8')
                break
            except Exception as e:
                print(repr(e),flush=True)
                if tries==3: raise
                await asyncio.sleep(2)
    words=json.loads(meta.read_text('utf8'))
    raw=sp.check_output([F,'-loglevel','error','-i',mp,'-ar','24000','-ac','1','-f','s16le','-'])
    pcm=np.frombuffer(raw,'<i2').astype(float)/32768
    print(who,round(len(pcm)/24000,2),words[:2],words[-1:],flush=True)
    return pcm,words

async def main():
    for i,s in enumerate(L):await voice(i,s)
if __name__=='__main__':asyncio.run(main())
