"""Build MUSE with the bilingual timeline. All outputs are separate from fast01."""
from pathlib import Path as P
from fractions import Fraction
from concurrent.futures import ThreadPoolExecutor
import json,hashlib,shutil,sys,subprocess as sp
from v2.bilingual import approved,captions
from v2.finish import qa,F
from release import package,short_copy
from covers import selected_cover

C=P('cache/bilingual/muse')
O=P('outputs/muse/en01')
post=P('examples/bilingual/muse-publish.json')
js=P('v2/muse.mjs')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def build(stage):
    scenes=approved('muse')
    rows=json.loads((C/'timeline.json').read_text('utf8'))
    zh=json.loads(P('cache/muse01/timeline.json').read_text('utf8'))
    for scene,row,ref in zip(scenes,rows,zh,strict=True):
        assert [(z,e) for role,e,z in scene]==[(z,e) for _,z,e in row['subs']]
        assert [z for _,z in ref['subs']]==[z for _,z,e in row['subs']]
    O.mkdir(exist_ok=True,parents=True)
    cover=selected_cover(P('examples/muse-publish.json'))
    meta=json.loads(post.read_text('utf8'))
    short_copy(meta)
    src=[js,P('v2/captions.mjs'),C/'timeline.json',P('cache/muse01/timeline.json'),P('outputs/muse/review-01/cover.png'),*sorted(P('projects/muse').glob('*.png'))]
    version=''.join(map(digest,src))
    def run(i):
        p=C/f'{i}.mp4'
        key=C/f'{i}.key'
        if p.exists() and key.exists() and key.read_text()==version+digest(p):return
        sp.run(['node',js,'render',str(i),F,'en'],check=True)
        key.write_text(version+digest(p))
        print('Rendered',i,flush=True)
    def mux(name,ids):
        (C/'parts.txt').write_text(''.join(f"file '{i}.mp4'\nduration {rows[i]['n']/60:.9f}\n" for i in ids),'ascii')
        n=sum(rows[i]['n'] for i in ids)
        p=O/(name+'.mp4')
        temp=C/(name+'.part.mp4')
        sp.run([F,'-loglevel','error','-y','-f','concat','-safe','0','-i',C/'parts.txt','-ss',str(rows[ids[0]]['start']/60),'-t',str(n/60),'-i',C/'mix.wav','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',temp],check=True)
        stats=qa(temp,Fraction(n,60),[])
        temp.replace(p)
        (O/(name+'-qa.json')).write_text(json.dumps(stats,indent=2),'utf8')
        return p
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(run,[0,4]))
        mux('preview',[0])
        mux('evidence',[4])
        if stage=='render':
            list(pool.map(run,range(len(rows))))
            video=mux('MUSE-en',list(range(len(rows))))
            (O/'MUSE-en.srt').write_text(captions(rows),'utf-8-sig')
            package(video,cover,post)
if __name__=='__main__':
    if sys.argv[1:] not in (['preview'],['render']):raise SystemExit('preview or render')
    build(sys.argv[1])
