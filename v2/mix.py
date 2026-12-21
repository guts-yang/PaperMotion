from voice import *
import itertools
D=[15,13,14,15,19,16,20,16,20,19,13]
assert sum(D)==180
def norm(s):
    return re.sub('[^a-zA-Z0-9一-龥]','',s.replace('TOFU','托福'))
def writewav(path,mix):
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,24000,0,'NONE','NONE'))
        f.writeframes((32766*np.clip(mix,-.99,.99)).astype('<i2').tobytes())
def speech(pcm,words,dur):
    end=words[-1][1]+words[-1][2]
    tempo=max(.925,end/(dur-.48))
    pcm=pcm[:int(24000*(end+.22))]
    raw=sp.check_output([F,'-loglevel','error','-f','f32le','-ar','24000','-i','-','-af',f'atempo={tempo},highpass=f=75,acompressor=threshold=0.14:ratio=2.1:attack=8:release=95,alimiter=limit=0.9:level=false','-f','f32le','-'],input=pcm.astype('<f4').tobytes())
    a=np.frombuffer(raw,'<f4')
    return a,[[s,t/tempo,l/tempo] for s,t,l in words]
async def main():
    master=np.zeros(180*24000)
    scenes=[]
    for i,line in enumerate(L):
        j=max(0,i-2)
        if i in (0,3,4,5,6,7,8,9,10,11,12):
            sc=dict(start=sum(D[:j]),dur=D[j],text='',words=[],subs=[])
            scenes.append(sc)
        start=[.15,5.85,7.19][i] if i<=2 else .23
        dur=[5.68,1.29,7.81][i] if i<=2 else D[j]-start
        a,words=speech(*(await voice(i,line)),dur)
        p=round(24000*(sc['start']+start))
        master[p:p+len(a)]+=a*(.8 if i==1 else 1)
        assert len(a)/24000<dur+.01,(i,len(a)/24000,dur)
        assert norm(line)==norm(''.join(w[0] for w in words)),(line,words)
        chars=[]
        for word,t,l in words:
            chars.extend(t+start+k*l/len(norm(word)) for k in range(len(norm(word))))
            sc['words'].append([word,round(start+t,3)])
        sc['text']+=line
        cursor=0
        parts=re.findall('[^，。？！、]+[，。？！、]?',line)
        chunks=[]
        for part in parts:
            if chunks and (len(chunks[-1])<7 or len(part)<5) and len(chunks[-1]+part)<=19 and not chunks[-1].endswith('？'):
                chunks[-1]+=part
            else:chunks.append(part)
        for part in chunks:
            sc['subs'].append([round(chars[cursor],3),part.rstrip('，。')])
            cursor+=len(norm(part))
    (C/'timeline.json').write_text(json.dumps(scenes,ensure_ascii=False,indent=1),'utf8')
    for s in scenes:print(s['start'],' '.join(f'{x}{t:.1f}' for x,t in s['words']))
    writewav(C/'voice.wav',master)
if __name__=='__main__':asyncio.run(main())
