from pathlib import Path as P
import json,re,hashlib,asyncio,wave
import numpy as np
from public_check import check_public
from v2 import voice as v
C=P('cache/wmdp01');C.mkdir(exist_ok=True)
O=P('outputs/wmdp/fast01');O.mkdir(parents=True,exist_ok=True)
def dump(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=1),'utf8')
s=P('examples/WMDP-v2-review.md').read_text('utf-8-sig')
h=lambda b:hashlib.sha256(b).hexdigest()
rec=dict(script=h(s.encode()),pdf=h(P('inputs/WMDP.pdf').read_bytes()),instruction='通过，按这版配音并制作成片')
assert rec['pdf']==json.loads(P('projects/wmdp/evidence.json').read_text('utf8'))['sha256']
p=P('examples/wmdp-approved.json')

assert rec==json.loads(p.read_text('utf8'))
v.C=C;v.rates=[18,16]
def stamp(i):
 ms=round(i*1000/60)
 return '%02d:%02d:%02d,%03d'%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)
async def main():
 rows=[];mix=[];sub=[];cursor=0
 for k,part in enumerate(re.split('## [0-9]{2}',s)[1:]):
  start=cursor;words=[];subs=[];text=''
  for role,line in re.findall(r'\*\*(考官|旁白)\*\*　(.+)',part):
   line=line.replace('**','');check_public(line)
   pcm,w=await v.voice(int(role=='考官'),line)
   vol=np.max(abs(pcm[:len(pcm)//240*240].reshape(-1,240)),axis=1)
   mask=np.ones(len(pcm),bool)
   for a,b in np.where(np.diff(np.r_[False,vol<.007,False].astype(int)))[0].reshape(-1,2):
    keep=5 if a==0 else 7 if b==len(vol) else 20
    if b-a>keep:mask[(a+keep//2)*240:(b-keep+keep//2)*240]=False
   times=np.cumsum(mask)/24000
   x=pcm[mask];x=x/max(.03,abs(x).max())*.81
   off=cursor-start;idx=0
   for word,t,d in w:
    at=line.find(word,idx)
    if at<0:raise ValueError((word,line,idx))
    words.append([word,off+round(times[min(len(times)-1,int(t*24000))]*60),len(text)+at])
    idx=at+len(word)
   pos=0;buf=''
   for piece in re.findall('[^，。？、！]+[，。？、！]?',line):
    if buf and (len(buf+piece)>21 or piece.startswith(('涉及','阅卷时','做完遗忘','降到百分之三十一','我能签字')) or (len(buf)>=6 and buf[-1] in '。？！')):
     subs.append([next((b for a,b,c in words if c>=len(text)+pos),words[-1][1]),buf.rstrip('，。、')]);pos+=len(buf);buf=''
    buf+=piece
   if buf:subs.append([next((b for a,b,c in words if c>=len(text)+pos),words[-1][1]),buf.rstrip('，。、')])
   text+=line
   x=np.pad(x,(0,(-len(x))%400+1200))
   mix.append(x);cursor+=len(x)//400
  subs[0][0]=0
  for j,(f,caption) in enumerate(subs):
   end=subs[j+1][0]+start if j+1<len(subs) else cursor
   assert end>start+f
   sub.append(f'{len(sub)+1}\n{stamp(start+f)} --> {stamp(end)}\n{caption}\n')
  print(k,round((cursor-start)/60,2),subs,flush=True)
  rows.append(dict(start=start,n=cursor-start,text=text,words=words,subs=subs))
 assert len(rows)==8
 dump(C/'timeline.json',rows)
 (O/'WMDP.srt').write_text('\n'.join(sub),'utf-8-sig')
 x=np.concatenate(mix)
 for k,key in [(1,'先别'),(5,'二十六点五')]:
  r=rows[k];a=400*(r['start']+next(b for w,b,c in r['words'] if c>=r['text'].index(key)))
  t=np.arange(4800)/24000
  z=np.random.default_rng(1).normal(0,.018,len(t))*np.sin(t*5*np.pi)**3 if k==1 else .074*np.sin(2*np.pi*490*t)*np.exp(-24*t)
  x[a:a+len(z)]+=z
 with wave.open(str(C/'mix.wav'),'wb') as out:
  out.setparams((1,2,24000,0,'NONE',''));out.writeframes((x*32767).astype('<i2').tobytes())
 print(cursor,cursor/60)
asyncio.run(main())
