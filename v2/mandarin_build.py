"""Assemble Chinese-language versions with the reusable paper opening."""
from pathlib import Path as P
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction
from hashlib import sha256
import subprocess as sp
import json,sys
from v2.mandarin import ROOT,read,save,digest
from v2.bilingual import approved,captions
from v2.zh_assets import pages,soundtrack,LENGTH
from v2.finish import F,qa
from v2.release import package,publication,publication_copy,clear_proofs
from v2.covers import opening_pair
from papermotion.public_check import check_public

def produce(name,stage,frames=False):
    sc=approved(name)
    cache=ROOT/name
    work=cache/'work'
    work.mkdir(parents=True,exist_ok=True)
    src=read(P('examples/bilingual')/(name+'-publish.json'))
    post=cache/(name+'-publish.json')
    text=publication_copy(src,publication(post,required=True))
    save(post,src)
    if stage=='status':
        print(name,len(sc),'scenes',text);return
    from v2.diagram import check_episode, check_duration
    base=P('examples/bilingual')
    plan_path=base/f'{name}-diagram.json'
    if plan_path.exists():
        print(check_episode(read(plan_path),(base/f'{name}.md').read_text('utf-8-sig')))
    if stage=='prepare':
        from v2.mandarin import prepare,asyncio
        asyncio.run(prepare(name))
    rows=read(cache/'timeline.json')
    from v2.mandarin import verify_voices
    verify_voices(cache,rows)
    offset=0
    for cues,r in zip(sc,rows,strict=True):
        assert [(z,e) for _,e,z in cues]==[(z,e) for _,z,e in r['subs']]
        assert r['start']==offset and r['subs'][0][0]==0
        assert all(0<=w[1]<r['n'] for w in r['words'])
        offset+=r['n']
    if name not in ARCHIVE:
        check_duration(offset+LENGTH)
    pages(name);soundtrack(name)
    if name=='unlearning':
        from v2.unlearning_sources import build
        build()
    srt=captions([dict(r,start=r['start']+LENGTH) for r in rows])
    check_public(srt)
    (cache/'captions.srt').write_text(srt,'utf-8-sig')
    if stage=='prepare':return
    intro=read(cache/'intro.json')
    deps=[P('v2/paper-fit.mjs'),P('v2/captions.mjs'),P('v2/renderers')/(name+'.mjs'),cache/'timeline.json']
    if name=='muse':
        deps+=[P('cache/muse01/timeline.json'),P('inputs/muse-scene.png'),*sorted(P('projects/muse').glob('*.png'))]
    else:
        deps+=sorted(cache.glob('figure*.png'))+sorted(cache.glob('page*.png'))
    if name=='npo':deps+=[P('examples/bilingual/npo-curves.json')]
    if name=='unlearning':deps+=[cache/'evidence.json']
    def signature(paths):return sha256(''.join(digest(p) for p in paths).encode()).hexdigest()
    main=signature(deps)
    opening=signature([P('v2/intro.mjs'),P('v2/paper-fit.mjs'),cache/'intro.json',cache/'p1.png'])
    def render(index):
        path=cache/f'{index}.mp4'
        key=path.with_suffix('.key')
        version=opening if index=='intro' else main
        if path.exists() and key.exists() and key.read_text()==version+digest(path):return
        if index=='intro':args=['v2/intro.mjs',cache,F]
        elif name=='muse':args=['v2/renderers/muse.mjs','render',str(index),F,'zh']
        else:args=[f'v2/renderers/{name}.mjs',str(index),F,'zh']
        sp.run(['node',*args],check=True)
        key.write_text(version+digest(path))
        print(name,index,flush=True)
    def mux(label,ids):
        n=lambda a:LENGTH if a=='intro' else rows[a]['n']
        frames=sum(map(n,ids))
        start=0 if ids[0]=='intro' else rows[ids[0]]['start']+LENGTH
        (cache/'parts.txt').write_text(''.join(f"file '{i}.mp4'\nduration {n(i)/60:.9f}\n" for i in ids),'ascii')
        tmp=work/(label+'.part.mp4')
        out=work/(label+'.mp4')
        meta=[]
        if name=='altpo':
            meta=['-metadata','comment=Figures cropped and annotated from Mekala et al. https://aclanthology.org/2025.coling-main.252/ CC BY 4.0 https://creativecommons.org/licenses/by/4.0/']
        if name=='uds':
            meta=['-metadata','comment=Figures cropped and annotated from Lee, Kim and Jo, https://aclanthology.org/2026.emnlp-main.18/ CC BY 4.0 https://creativecommons.org/licenses/by/4.0/']
        if name=='jensun':
            meta=['-metadata','comment=Figures cropped and annotated from Singh et al., https://arxiv.org/abs/2509.02820v2 CC BY 4.0 https://creativecommons.org/licenses/by/4.0/']
        if name=='unlearning':
            ev=read(cache/'evidence.json')
            meta=['-metadata','comment='+ev['credit']+' '+ev['source']+' https://creativecommons.org/licenses/by/4.0/']
        sp.run([F,'-loglevel','error','-y','-f','concat','-safe','0','-i',cache/'parts.txt',
                '-ss',str(start/60),'-t',str(frames/60),'-i',cache/'master.wav','-c:v','copy','-c:a','aac',
                '-b:a','160k',*meta,'-movflags','+faststart',tmp],check=True)
        stats=qa(tmp,Fraction(frames,60),[])
        tmp.replace(out)
        save(cache/(label+'-qa.json'),stats)
        return out,stats
    proof={'muse':4,'unlearning':6,'openunlearning':11,'jensun':4,'uds':3,'npo':6,'simnpo':6,'altpo':3,'rethink':4,'origins':3,'verify':2,'digital':4,'exact':4,'adu':2,'igd':4}[name]
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(render,['intro',0,proof]))
        proofhash=signature([cache/'intro.mp4',cache/'0.mp4',cache/f'{proof}.mp4',cache/'master.wav'])
        check=cache/'proof.key'
        if stage=='preview' or not check.exists() or check.read_text()!=proofhash:
            mux('preview',['intro',0])
            mux('evidence',[proof])
            check.write_text(proofhash)
        if stage=='preview':
            opening_pair(work/'preview.mp4',work)
            return
        list(pool.map(render,range(len(rows))))
    title=intro['title']
    video,stats=mux(title,['intro',*range(len(rows))])
    if frames and not stats.get('snapshots'):
        qa(video,Fraction(offset+LENGTH,60),[],frames=True)
    out=package(video,post)
    assert (out/'publish.txt').read_text('utf8')==text
    assert digest(out/video.name)==digest(video)
    save(cache/'delivery.json',dict(folder=str(out),video=video.name,sha256=digest(video),frames=offset+LENGTH,
         cues=sum(map(len,sc)),intro=LENGTH,source=read(P('examples/bilingual')/(name+'-approved.json'))['pdf']))
    clear_proofs(work)
    video.unlink()

if __name__=='__main__':
    if sys.argv[1] not in ('preview','render','status','prepare'):raise SystemExit('Unknown stage')
    for name in sys.argv[2:]:produce(name,sys.argv[1])
