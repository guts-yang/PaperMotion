"""Package one reviewed video locally. No publishing or network calls."""
from pathlib import Path
import argparse
import json
import shutil
import re
from urllib.parse import urlsplit
import cv2
from datetime import date
from itertools import count
from tempfile import TemporaryDirectory
from v2.covers import export_pair, brief_for, inspect_cover, selected_cover, opening_pair
from papermotion.public_check import check_public, check_media

PAPERS = Path(__file__).resolve().parents[1] / 'examples' / 'publications.json'


def publication(copy, required=False):
    """Look up the same paper for original, bilingual and Mandarin staging files."""
    key = copy.stem.removesuffix('-publish').casefold()
    catalog = json.loads(PAPERS.read_text('utf-8-sig'))
    if key not in catalog:
        if required or copy.resolve().is_relative_to(PAPERS.parent):
            raise ValueError(f'请先在 {PAPERS.name} 补全 {key} 的论文出处')
        return None  # Legacy standalone exports may lack a catalog entry.
    entry = catalog[key]
    for field in ('keyword', 'title', 'authors', 'venue', 'published', 'source', 'url'):
        value = entry.get(field)
        if not isinstance(value, str) or not value.strip() or len(value.splitlines()) != 1:
            raise ValueError(f'{key} 缺少有效的 {field}')
    if not re.fullmatch(r'[\w-]+', entry['keyword']) or not entry['keyword'].strip('-_'):
        raise ValueError(f'{key} 目录关键词无效')
    url = urlsplit(entry['url'])
    if url.scheme != 'https' or not url.hostname or any(c.isspace() for c in entry['url']):
        raise ValueError(f'{key} 缺少论文原文链接')
    check_public(*entry.values())
    return entry


def publication_copy(meta, paper):
    text = short_copy(meta)
    if paper is None:
        return text
    labels = {'journal': ('发表期刊', '发表时间'), 'preprint': ('预印本平台', '提交时间')}
    venue_label, date_label = labels.get(paper.get('kind'), ('发表会议', '发表时间'))
    note = '（按会议举办年月）' if venue_label == '发表会议' else ''
    lines = [
        '【论文出处】',
        f"论文题目　{paper['title']}",
        f"论文作者　{paper['authors']}",
        f"{venue_label}　{paper['venue']}",
        f"{date_label}　{paper['published']}{note}",
        f"收录来源　{paper['source']}",
        f"论文原文　{paper['url']}",
    ]
    if paper.get('version'):
        lines.append('版本说明　' + paper['version'])
    block = '\n'.join(lines)
    check_public(block)
    if 'zh' in meta:
        return text + '\n' + block + '\n'
    title, body, tags = text.splitlines()
    return f'{title}\n\n{body}\n\n{block}\n\n{tags}\n'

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
    text = publication_copy(json.loads(copy.read_text('utf-8-sig')), publication(copy))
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


def package(video, cover, copy, *, root=Path('outputs'), delivery_date=None):
    paper = publication(copy)
    text = publication_copy(json.loads(copy.read_text('utf-8-sig')), paper)
    check_media(video)
    if cover is not None:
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
    keyword = paper['keyword'] if paper else episode
    base = f'{delivery_date or date.today():%Y%m%d}-{keyword}'
    with TemporaryDirectory(prefix='.pack-', dir=root) as tmp:
        stage = Path(tmp)/'ready'
        stage.mkdir()
        if cover is None:
            opening_pair(video, stage)
        else:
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
    parser.add_argument('video',type=Path)
    parser.add_argument('cover',type=Path,nargs='?',help='Only for legacy films without the shared opening')
    parser.add_argument('copy',type=Path)
    args=parser.parse_args()
    package(args.video,args.cover,args.copy)
