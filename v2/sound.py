"""A quiet score of felt notes, paper brushes and interface sounds."""
from voice import *
from mix import writewav
from math import pi
sr=24000
rng=np.random.default_rng(428)
with wave.open(str(C/'voice.wav')) as f:
    v=np.frombuffer(f.readframes(f.getnframes()),'<i2').astype(float)/32768.
assert len(v)==180*sr
s=np.zeros_like(v)
def add(t,y):
    a=round(t*sr)
    s[a:a+len(y)]+=y[:len(s)-a]
def note(t,n,vol=.02,d=1.4):
    x=np.arange(round(sr*d))/sr
    f=440*2**((n-69)/12)
    y=(np.sin(2*pi*f*x)+.31*np.sin(4.005*pi*f*x)*np.exp(-6*x)+.19*np.sin(6.01*pi*f*x)*np.exp(-10*x))
    add(t,y*(1-np.exp(-150*x))*np.exp(-x*5/d)*vol)
def paper(t,d,vol):
    x=np.arange(round(sr*d))/sr
    y=rng.standard_normal(len(x))
    y=np.convolve(y,[.25,.5,.25],'same')-np.convolve(y,np.ones(22)/22,'same')
    add(t,vol*np.sin(pi*x/d)**2*y*(.68+.32*np.sin(63*x)))
for t in [.05,3.63,22.93,31.91,41.8,51.35,60.47,65.46,84.21,101.03,122.7,133.36,150.1,170.38,174.89,179.41]:
    paper(t,.45,.031)
for t in [5.72,16.98,32,45.81,48.42,59.89,83.21,88.25,97.09,100.18,130.2,134.65,161.2,178.8]:
    paper(t,.044,.065)
    note(t,65,.028,.12)
for j in range(20):paper(51.32+j*.061,.09,.017)
for t,n in [(5.87,74),(6.06,81),(23.72,62),(24.04,69),(24.38,76),(25.05,78),(45.77,76),(48.36,71),(55.42,74),(64.85,69),(83.22,76),(103.61,74),(103.9,81),(134.72,74),(159,67),(175.9,62),(176.32,69),(176.66,76)]:
    note(t,n,.028,1.1)
for it,(a,b) in enumerate([(0,5),(8,37),(40,58),(59,87),(92,110),(115,126),(130,143),(149,165),(168,178)]):
    for m,t in enumerate(np.arange(a,b,2.88)):
        ch=[[50,57,64,66],[47,54,61,62],[43,50,59,62],[45,52,59,61]][(m+it)%4]
        for j,n in enumerate(ch):note(t+.075*j,n,.006 if j>1 else .008,3.12)
        if m%2:note(t+1.44,ch[2]+12,.006,1.15)
s[-24000:]*=np.linspace(1,0,24000)
# Normalise paragraph loudness conservatively.
tl=json.loads((C/'timeline.json').read_text('utf8'))
for row in tl:
    clip=v[sr*row['start']:sr*(row['start']+row['dur'])]
    clip*=min(.84/max(abs(clip)),.119/np.sqrt(np.mean(clip**2)))
print('voice RMS, peak and fx RMS',np.mean(v**2)**.5,np.max(abs(v)),np.mean(s**2)**.5)
writewav(C/'mix.wav',v+s)
def stamp(x):
    x=round(x*1000)
    return f"00:{x//60000:02}:{x//1000%60:02},{x%1000:03}"
subs=[]
for scene in tl:
    for j,(a,sentence) in enumerate(scene['subs']):
        stop=scene['subs'][j+1][0] if j+1<len(scene['subs']) else scene['dur']
        subs.append(f"{len(subs)+1}\n{stamp(scene['start']+a)} --> {stamp(scene['start']+stop)}\n{sentence}\n")
(C/'TOFU.zh.srt').write_text('\n'.join(subs),'utf-8-sig')
print('subtitles',len(subs))
