"""Package one reviewed video locally. No publishing or network calls."""
from pathlib import Path
import argparse
import json
import shutil
import cv2
from covers import brief_for, inspect_cover, selected_cover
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


def package(video, cover, copy):
    text=short_copy(json.loads(copy.read_text('utf-8-sig')))
    check_media(video)
    if copy.name.endswith("-publish.json") and brief_for(copy).exists():
        selected_cover(copy, cover)
    else:
        inspect_cover(cover)
    for subtitle in video.parent.glob('*.srt'):
        check_public(subtitle.name,subtitle.read_text('utf-8-sig'))
    if not video.is_file() or video.suffix.lower()!='.mp4':
        raise ValueError('Expected an existing MP4')
    capture=cv2.VideoCapture(str(video))
    try:
        if not capture.read()[0]:
            raise ValueError('Cannot decode video')
    finally:
        capture.release()
    dest=video.with_name('cover.png')
    post=video.with_name('publish.txt')
    if dest.exists() and dest.read_bytes()!=cover.read_bytes():
        raise FileExistsError('Different cover already exists. Use a new release directory.')
    if post.exists() and post.read_text('utf8')!=text:
        raise FileExistsError('Different copy already exists. Use a new release directory.')
    if not dest.exists():
        with cover.open('rb') as src, dest.open('xb') as dst:
            shutil.copyfileobj(src,dst)
    if not post.exists():
        with post.open('x',encoding='utf8') as f:
            f.write(text)
    print(video, dest, post, sep='\n')
    print(text)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    for name in ('video','cover','copy'):
        parser.add_argument(name,type=Path)
    args=parser.parse_args()
    package(args.video,args.cover,args.copy)
