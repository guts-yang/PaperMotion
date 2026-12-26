from pathlib import Path as P
import json,hashlib,sys,subprocess as sp,concurrent.futures as cf
from fractions import Fraction
from v2.finish import qa,F
from papermotion.public_check import check_public
from v2.release import deliver, preflight_release
POST=P('examples/wmdp-publish.json')
C=P('cache/wmdp01');O=C/'work'
O.mkdir(parents=True,exist_ok=True)
rows=json.loads((C/'timeline.json').read_text('utf8'))
def dump(p,x):p.write_text(json.dumps(x,indent=2),'utf8')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
js=P('v2/renderers/wmdp.mjs')
subtitle=O/'WMDP.srt'
if not subtitle.exists():subtitle=C/'WMDP.srt'
check_public(subtitle.read_text('utf-8-sig'))
ver=''.join(sha(p) for p in [C/'timeline.json',P('projects/wmdp/evidence.json'),*sorted(P('projects/wmdp').glob('*.png'))])
def run(i):
 src=js.read_text('utf8')
 code=src.split('// EXTRA')[0]+src[src.index(' box(113,922'):] if i in (0,5) else src
 keyv=ver+hashlib.sha256(code.encode()).hexdigest()
 p=C/f'{i}.mp4';key=C/f'{i}.key'
 if key.exists() and p.exists() and key.read_text()==keyv+sha(p):return
 sp.run(['node',js,'render',str(i),F],check=True)
 key.write_text(keyv+sha(p))
 print('rendered',i,flush=True)
def mux(name,ids):
 (C/'parts.txt').write_text(''.join(f"file '{i}.mp4'\nduration {rows[i]['n']/60:.9f}\n" for i in ids),'ascii')
 n=sum(rows[i]['n'] for i in ids)
 p=O/(name+'.mp4')
 sp.run([F,'-loglevel','error','-y','-f','concat','-safe','0','-i',C/'parts.txt','-ss',str(rows[ids[0]]['start']/60),'-t',str(n/60),'-i',C/'mix.wav','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',p],check=True)
 stats=qa(p,Fraction(n,60),[])
 dump(O/(name+'-qa.json'),stats)
if __name__=='__main__':
 preview=sys.argv[1]=='preview'
 if not preview:
  publication=preflight_release(POST,O)
 with cf.ThreadPoolExecutor(2) as pool:list(pool.map(run,[0,5] if preview else range(8)))
 if preview:
  mux('preview',[0]);mux('evidence',[5])
 else:
  mux('WMDP',list(range(8)))
  deliver(O/'WMDP.mp4',publication,POST)
