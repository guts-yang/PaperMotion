"""Paper-specific bilingual production. Execute from repository root."""
from pathlib import Path as P
from fractions import Fraction
from concurrent.futures import ThreadPoolExecutor
import json, hashlib, subprocess as sp, sys, wave, re
import pymupdf
from v2.bilingual import approved, captions
from v2.finish import qa, F
from v2.release import deliver, preflight_release
from papermotion.public_check import check_public
from v2.diagram import check_diagram

name='openunlearning'
B=P('examples/bilingual')
C=P('cache/bilingual')/name
O=C/'work'
E=P('projects/openunlearning')
post=B/'openunlearning-publish.json'
js=P('v2/renderers/openunlearning.mjs')
pdf=P('inputs/OpenUnlearning.pdf')
def load(p): return json.loads(p.read_text('utf-8-sig'))
def dump(p,val): p.write_text(json.dumps(val,ensure_ascii=False,indent=2),'utf8')
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def evidence(plan):
    E.mkdir(exist_ok=True,parents=True)
    d=pymupdf.open(pdf)
    regions={
        'Fig1':[3,106,70,493,302], 'Fig3':[6,108,72,505,327],
        'Fig4':[7,106,69,505,231], 'Table2':[8,105,77,507,311],
        'Table3':[9,106,77,506,266], 'Table6':[38,106,77,506,269],
        'Eq4':[8,105,524,506,566]}
    boxes=[[108,73,254,161],[108,161,254,254],[252,76,377,188],
           [254,166,447,252],[336,74,481,188],[364,169,491,253],
           [145,86,259,127],[145,121,261,162],[253,109,306,139],
           [307,89,457,161],[308,116,443,136],[145,174,233,254],
           [234,169,340,232],[329,162,464,217],[233,208,339,267],
           [329,209,464,276],[333,187,390,241]]
    parts=[(k,v) for fig in plan['figures'] for k,v in fig['parts'].items()]
    slots={k:dict(figure='Fig1' if k.startswith('A') else 'Fig3',label=v,rect=rect)
           for (k,v),rect in zip(parts,boxes,strict=True)}
    anchors=[
        (1,'13 unlearning algorithms'),(1,'450+ checkpoints'),(2,'Removal'),
        (3,'Model loader'),(3,'Data worker'),(3,'Unlearning Trainer'),(3,'Interventions'),(3,'Evaluator'),
        (4,'Hydra'),(5,'400 examples'),(5,'12 unlearning metrics'),(6,'30 diverse models'),
        (6,'optimizing accuracy'),(6,'AUC-ROC'),(7,'4-bit precision'),(7,'relative metric score recovery'),
        (8,'Utility drops exceeding 20%'),(8,'roughly 400'),(8,'harmonic mean'),
        (9,'10 evaluation metrics'),(9,'27 hyperparameter'),(10,'over-unlearn'),
        (24,'200 fictitious'),(24,'paraphrased questions'),(24,'holdout datasets'),
        (26,'degree of overlap'),(26,'minimal'),(31,'single NVIDIA A100'),(31,'retain90'),
        (31,'one epoch'),(32,'MU filter'),(37,'Privacy Score'),(38,'Privacy scores are not used')]
    entries=[]
    for n,q in anchors:
        hits=d[n-1].search_for(q)
        if not hits: raise ValueError((n,q))
        entries.append(dict(page=n,query=q,occurrence=1,rect=list(hits[0])))
    for n,words in [(8,['ROUGE','0.93','0.48','0.85']), (9,['GradDiff','9e-3','SimNPO','0.53']),
                    (38,['GradDiff','0.87','SimNPO','0.49'])]:
        for q in words:
            hits=d[n-1].search_for(q)
            if n==38 and q=='GradDiff': hits=[h for h in hits if 170<h.y0<182]
            if q in ('0.93','0.48','ROUGE'): hits=[h for h in hits if 233<h.y0<243 and (q!='0.48' or h.x0>430)]
            if not hits: raise ValueError((n,q))
            entries.append(dict(page=n,query=q,occurrence=d[n-1].search_for(q).index(hits[0])+1,rect=list(hits[0])))
    dump(E/'evidence.json',dict(source='NeurIPS 2025',sha256=sha(pdf),pages=len(d),
        coordinates='PDF pt, 612 x 792, top left, x0 y0 x1 y1',regions=regions,parts=slots,evidence=entries))
    dump(E/'paper.json',dict(title='OpenUnlearning: Accelerating LLM Unlearning via Unified Benchmarking of Methods and Metrics',url='https://proceedings.neurips.cc/paper_files/paper/2025/file/3e4a38f228427ab819ba7899003a44b1-Paper-Datasets_and_Benchmarks_Track.pdf',sha256=sha(pdf),pages=len(d)))
    d.close()

def build(stage):
    scenes=approved(name)
    plan=load(P('examples/openunlearning-diagram.json'))
    print(check_diagram(plan,(B/'openunlearning.md').read_text('utf-8-sig')))
    evidence(plan)
    rows=load(C/'timeline.json')
    cursor=0
    for scene,row in zip(scenes,rows,strict=True):
        assert [(z,e) for _,e,z in scene]==[(z,e) for _,z,e in row['subs']]
        assert row['start']==cursor and row['subs'][0][0]==0
        assert all(0<=t<row['n'] for _,t in row['words'])
        cursor+=row['n']
    with wave.open(str(C/'mix.wav')) as a: assert a.getnframes()==cursor*400
    srt=captions(rows)
    check_public(srt)
    O.mkdir(exist_ok=True,parents=True)
    cover=preflight_release(post,O)
    version=''.join(map(sha,[js,P('v2/captions.mjs'),C/'timeline.json',P(__file__)]))
    def render(i):
        dest,key=C/f'{i}.mp4',C/f'{i}.key'
        if dest.exists() and key.exists() and key.read_text()==version+sha(dest): return
        sp.run(['node',js,str(i),F],check=True)
        key.write_text(version+sha(dest))
        print('Rendered',i+1,flush=True)
    def mux(label,ids):
        ids=list(ids)
        (C/'parts.txt').write_text(''.join(f"file '{i}.mp4'\nduration {rows[i]['n']/60:.9f}\n" for i in ids),'ascii')
        n=sum(rows[i]['n'] for i in ids)
        temp=C/(label+'.part.mp4')
        sp.run([F,'-loglevel','error','-y','-f','concat','-safe','0','-i',C/'parts.txt',
            '-ss',str(rows[ids[0]]['start']/60),'-t',str(n/60),'-i',C/'mix.wav',
            '-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',temp],check=True)
        stats=qa(temp,Fraction(n,60),[])
        out=O/(label+'.mp4')
        temp.replace(out)
        dump(O/(label+'-qa.json'),stats)
        return out
    if stage=='check': return
    with ThreadPoolExecutor(3) as workers:
        list(workers.map(render,[0,1,6,7,8,9,12]))
        mux('preview',[0,1])
        mux('evidence',[6,7,8,9])
        mux('ranking',[12])
        if stage=='render':
            list(workers.map(render,range(len(rows))))
            video=mux('OpenUnlearning-en',range(len(rows)))
            (O/'OpenUnlearning-en.srt').write_text(srt,'utf-8-sig')
            deliver(video,cover,post)
if __name__=='__main__':
    if sys.argv[1:] not in (['check'],['preview'],['render']): raise SystemExit('check, preview or render')
    build(sys.argv[1])
