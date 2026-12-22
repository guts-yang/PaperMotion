"""Package one reviewed video locally. No publishing or network calls."""
from pathlib import Path
import argparse
import json
import shutil
import cv2
from datetime import date
from itertools import count
from tempfile import TemporaryDirectory
from covers import export_pair, brief_for, inspect_cover, selected_cover
from public_check import check_public, check_media

def short_copy(meta):
    if 'zh' in meta or 'en' in meta:
        if not all(isinstance(meta.get(k),dict) for k in ('zh','en')):
            raise ValueError('Both zh and en copy are required')
        return '【中文】\n'+copy_block(meta['zh'])+'\n【English】\n'+copy_block(meta['en'],True)
    return copy_block(meta)


def copy_block(meta, english=False):
    title, body, tags = (meta[k] for k in ('title','body','tags'))
    for value, maximum in ((title,90 if english else 24),(body,280 if english else 60)):
        if not isinstance(value,str) or not value.strip() or len(value)>maximum or len(value.splitlines())!=1:
            raise ValueError(f'Expected one line of 1 to {maximum} characters')
    if not isinstance(tags,list) or not 1<=len(tags)<=5 or any(
        not isinstance(t,str) or not 1<=len(t)<=(40 if english else 12) or '#' in t or any(c.isspace() for c in t) for t in tags
    ) or len(set(tags))!=len(tags):
        raise ValueError('Use 1–5 distinct short tags without spaces or #')
    check_public(title,body,*tags,''.join(tags))
    return '\n'.join((title, body, ' '.join('#'+x for x in tags)))+'\n'

def preflight_release(copy, folder=None, candidate=None):
    text = short_copy(json.loads(copy.read_text('utf-8-sig')))
    cover = selected_cover(copy, candidate)
    if folder is not None:
        dest, post = folder/'cover.png', folder/'publish.txt'
        if dest.exists() and dest.read_bytes() != cover.read_bytes():
            raise FileExistsError('Different cover already exists. Use a new release directory.')
        if post.exists() and post.read_text('utf8') != text:
            raise FileExistsError('Different copy already exists. Use a new release directory.')
    return cover


def clear_proofs(folder):
    """Only remove known, generated proof clips inside our own cache."""
    resolved = folder.resolve()
    if resolved.name != 'work' or not resolved.is_relative_to(Path('cache').resolve()):
        raise ValueError('Not a production work folder')
    for name in ('preview.mp4', 'evidence.mp4', 'ranking.mp4'):
        (resolved/name).unlink(missing_ok=True)


def deliver(video, cover, copy):
    """Publish the four user-facing files locally, then retire scratch videos."""
    out = package(video, cover, copy)
    clear_proofs(video.parent)
    video.unlink()
    return out


def package(video, cover, copy, *, root=Path('outputs')):
    text = short_copy(json.loads(copy.read_text('utf-8-sig')))
    check_media(video)
    if copy.name.endswith('-publish.json') and brief_for(copy).exists():
        selected_cover(copy, cover)
    else:
        inspect_cover(cover)
    for subtitle in video.parent.glob('*.srt'):
        check_public(subtitle.name, subtitle.read_text('utf-8-sig'))
    if video.suffix.lower() != '.mp4' or video.stem.lower() in ('preview','evidence','ranking'):
        raise ValueError('Expected a full MP4')
    capture = cv2.VideoCapture(str(video))
    try:
        if not capture.read()[0]:
            raise ValueError('Cannot decode video')
    finally:
        capture.release()
    episode = video.stem.removesuffix('-en').removesuffix('-v2')
    if episode.lower() in ('final','video') and copy.name.endswith('-publish.json'):
        episode = copy.name.removesuffix('-publish.json')
    if not episode.strip():
        raise ValueError('Missing episode name')
    root.mkdir(parents=True, exist_ok=True)
    base = f'{episode}-{date.today():%Y%m%d}'
    with TemporaryDirectory(prefix='.pack-', dir=root) as tmp:
        stage = Path(tmp)/'ready'
        stage.mkdir()
        export_pair(cover, stage)
        shutil.copyfile(video, stage/video.name)
        (stage/'publish.txt').write_text(text, encoding='utf8')
        for number in count(1):
            dest = root / (base if number == 1 else f'{base}-{number:02d}')
            if dest.exists():
                continue
            try:
                stage.rename(dest)
            except OSError:
                if dest.exists():
                    continue
                raise
            break
    print('Local delivery', dest)
    return dest


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    for name in ('video','cover','copy'):
        parser.add_argument(name,type=Path)
    args=parser.parse_args()
    package(args.video,args.cover,args.copy)
