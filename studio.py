"""TOFU V2 production and local delivery. Run from the project root."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess as sp
import shutil
import sys

from v2.finish import CLIPS, assemble, review
from v2.release import package,short_copy,clear_proofs,deliver
from v2.release import preflight_release
from v2.covers import selected_cover
from papermotion.public_check import check_public, check_media

C=Path('cache/v2')
SCRIPT=Path('examples/TOFU-v2-review.md')
PAPER=Path('inputs/TOFU.pdf')
def latest_tofu():
    folders = sorted(Path('outputs').glob('????????-TOFU-*/TOFU-v2.mp4'))
    return folders[-1].parent if folders else Path('outputs/tofu/clean')

OUT=latest_tofu()
POST=Path('examples/tofu-publish.json')
PROOFS=('preview','evidence')

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def preflight():
    record=json.loads(Path('examples/tofu-approved.json').read_text('utf-8-sig'))
    text=SCRIPT.read_text('utf-8-sig')
    if hashlib.sha256(text.encode()).hexdigest()!=record['script']:
        raise ValueError('Script changed. Obtain approval for this version before narration.')
    if sha(PAPER)!=record['pdf']:
        raise ValueError('PDF version changed. Recheck evidence and figure coordinates.')
    if not Path('v2/carmen.png').is_file():
        raise FileNotFoundError('Restore the local illustration v2/carmen.png')
    check_public(*(line for line in text.splitlines() if line.startswith(('**旁白**','**模型**'))))
    check_public(Path('v2/film.mjs').read_text('utf8'))
    short_copy(json.loads(POST.read_text('utf-8-sig')))
    return record

def validate(rows):
    cursor=0
    if len(rows)!=11:raise ValueError('Expected 11 scenes')
    for row in rows:
        check_public(row['text'],*(s for _,s in row['subs']))
        length=row['dur']
        if row['start']!=cursor or length<=0:raise ValueError('Non-contiguous timeline')
        for marks in ([t for _,t in row['words']],[t for t,_ in row['subs']]):
            if not marks or marks!=sorted(marks) or not 0<=marks[0]<=marks[-1]<length:
                raise ValueError('Invalid word/subtitle timing')
        cursor+=length
    for name,index in zip(PROOFS,(0,3)):
        if (rows[index]['start'],rows[index]['dur'])!=CLIPS[name][:2]:
            raise ValueError('Sample range no longer matches timeline')
    if cursor!=180:raise ValueError('Expected 180 seconds')

def prepare():
    C.mkdir(parents=True,exist_ok=True)
    for stage in ('paper','mix','sound'):
        sp.run([sys.executable,f'v2/{stage}.py'],check=True)
    rows=json.loads((C/'timeline.json').read_text('utf8'))
    validate(rows)
    return rows

def build(rows,ids):
    sources=['v2/film.mjs','v2/package-lock.json','v2/carmen.png','v2/paper.py',PAPER]
    version=''.join(sha(Path(x)) for x in sources)
    keyfile=C/'segments.json'
    keys=json.loads(keyfile.read_text('utf8')) if keyfile.exists() else {}
    dirty=[]
    for idx in ids:
        key=hashlib.sha256((version+json.dumps(rows[idx],sort_keys=True)).encode()).hexdigest()
        clip=C/f'{idx}.mp4'
        record=keys.get(str(idx),{})
        if record.get('key')!=key or not clip.exists() or record.get('video')!=sha(clip):
            dirty.append(str(idx))
            keys[str(idx)]={'key':key}
    if dirty:
        sp.run([sys.executable,'v2/build.py',*dirty],check=True)
        for idx in dirty:
            keys[idx]['video']=sha(C/f'{idx}.mp4')
        keyfile.write_text(json.dumps(keys,indent=2),'utf8')
    print('Rendered segments:',dirty,flush=True)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('stage',choices=['voices','diagram','status','prepare','preview','render','review','package'])
    parser.add_argument('--legacy-voices',action='store_true',help='Reproduce historical Chinese system voices')
    parser.add_argument('--paper',help='Use the bilingual pipeline for a paper ID')
    parser.add_argument('--audio',choices=['zh','en'],help='Narration for --paper (default zh)')
    parser.add_argument('--folder',type=Path,default=OUT,help='Existing release for review or package')
    parser.add_argument('--cover',type=Path)
    parser.add_argument('--frames',action='store_true')
    parser.add_argument('--plan',type=Path,help='Figure inventory and walkthrough JSON')
    parser.add_argument('--script',type=Path,help='V2 review script for diagram check')
    args=parser.parse_args()
    if args.legacy_voices and (not args.paper or args.audio=='en'):
        parser.error('--legacy-voices requires --paper and Chinese audio')
    if args.stage=='voices':
        from v2.reference_voices import references,inspect_audio
        try:
            inspect_audio(references(solo=True))
        except ValueError as exc:
            parser.error(str(exc))
        return
    if args.audio and not args.paper:
        parser.error('--audio requires --paper')
    if args.stage=='diagram':
        from v2.diagram import ARCHIVE, check_diagram
        if not args.plan or not args.script:
            parser.error('diagram requires --plan and --script')
        try:
            plan=json.loads(args.plan.read_text('utf-8-sig'))
            script=args.script.read_text('utf-8-sig')
            archived=args.script.stem in ARCHIVE and args.script.resolve()==(Path('examples/bilingual')/args.script.name).resolve()
            print(check_diagram(plan,script,new=not archived))
        except (OSError,ValueError,TypeError,AttributeError) as exc:
            parser.error(str(exc))
        return
    if args.plan or args.script:
        parser.error('--plan and --script only apply to diagram')
    if args.paper:
        import re
        if not re.fullmatch('[a-z0-9_-]+',args.paper):
            parser.error('Invalid paper ID')
        if args.stage not in ('prepare','status','preview','render'):
            parser.error('Use status, prepare, preview or render with --paper')
        if args.audio!='en':
            from v2.mandarin_build import produce
            if args.stage in ('preview','render') and args.paper not in ('openunlearning','muse','unlearning','jensun','uds','npo','simnpo','altpo','rethink','origins','verify','digital','exact'):
                parser.error('Connect the custom Mandarin scene renderer for this paper first')
            try:
                return produce(args.paper,args.stage,args.legacy_voices)
            except (ValueError,FileNotFoundError) as exc:
                parser.error(str(exc))
        from v2.bilingual import approved,run
        scenes=approved(args.paper)
        post=Path('examples/bilingual')/(args.paper+'-publish.json')
        meta=json.loads(post.read_text('utf-8-sig'))
        if not {'en','zh'} <= meta.keys():
            parser.error('Both en and zh publication copy required')
        print(short_copy(meta))
        print(len(scenes),'scenes, English audio, Chinese above English')
        if args.stage=='status':
            return
        if args.stage=='prepare':
            run(args.paper)
            return
        if args.paper=='muse':
            from v2.legacy.muse_en import build as bilingual_build
            return bilingual_build(args.stage)
        if args.paper=='openunlearning':
            from v2.legacy.openunlearning_en import build as openunlearning_build
            return openunlearning_build(args.stage)
        parser.error('Connect the custom scene renderer for this paper first')
    if args.stage=='review':
        names=[name for name in CLIPS if (args.folder/(name+'.mp4')).exists()]
        if not names:parser.error('No TOFU clips found in --folder')
        return review(args.folder,names,args.frames)
    if args.stage=='package':
        source=args.folder/'cover.png'
        return package(args.folder/'TOFU-v2.mp4',args.cover or (source if source.exists() else selected_cover(POST)),POST)
    record=preflight()
    if args.stage=='status':
        print('Input checks passed',record)
        if (C/'timeline.json').exists():
            validate(json.loads((C/'timeline.json').read_text('utf8')))
            print('Cached timeline passed')
        return
    if args.stage=='render':
        cover=preflight_release(POST,candidate=args.cover)
    rows=prepare()
    if args.stage=='prepare':return
    folder=C/'work'
    build(rows,[0,3])
    folder.mkdir(parents=True,exist_ok=True)
    clear_proofs(folder)
    assemble(folder,PROOFS)
    reports=review(folder,PROOFS,args.frames)
    if args.stage=='render':
        build(rows,range(11))
        (folder/'TOFU-v2.mp4').unlink(missing_ok=True)
        assemble(folder,['TOFU-v2'])
        shutil.copyfile(C/'TOFU.zh.srt',folder/'TOFU.zh.srt')
        reports.update(review(folder,['TOFU-v2'],args.frames))
        (folder/'checks.json').write_text(json.dumps(reports,indent=2),'utf8')
        return deliver(folder/'TOFU-v2.mp4',cover,POST)
    print('Internal previews',folder)

if __name__=='__main__':main()
