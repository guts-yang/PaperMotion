"""Local cover review. Source files are relative to the paper's brief."""
from pathlib import Path
from hashlib import file_digest
from html import escape
import argparse
import json
from PIL import Image
from public_check import check_media, check_public


def inspect_cover(path):
    check_media(path)
    with Image.open(path) as im:
        im.load()
        if im.format != 'PNG' or im.width < 1024 or abs(im.width/im.height-16/9) > .02:
            raise ValueError(f'Expected a 16:9 PNG at least 1024 px wide: {path}')
    with path.open('rb') as f:
        return file_digest(f, 'sha256').hexdigest()


def read_brief(path):
    info = json.loads(path.read_text('utf-8-sig'))
    for key in ('paper', 'headline', 'focus', 'visual', 'layout', 'source'):
        if not isinstance(info.get(key), str) or not info[key].strip():
            raise ValueError(f'{path}: missing {key}')
    if path.stem.casefold() != info['paper'].casefold() + '-cover':
        raise ValueError(f'{path}: wrong paper')
    if info['paper'].casefold() not in info['headline'].casefold():
        raise ValueError(f'{path}: include the paper name on the cover')
    check_public(info['headline'])
    return info


def brief_for(copy):
    return copy.with_name(copy.name.removesuffix('-publish.json') + '-cover.json')


def selected_cover(copy, candidate=None):
    brief = brief_for(copy)
    info = read_brief(brief)
    path = candidate or brief.parent / info['source']
    if inspect_cover(path) != info.get('sha256'):
        raise ValueError(f'{brief}: cover changed, review the image and update sha256')
    return path


def compare(brief, candidate=None, folder=Path('cache/cover-review')):
    info = read_brief(brief)
    image = candidate or brief.parent / info['source']
    digest = inspect_cover(image)
    print('Candidate SHA-256', digest)
    if digest != info.get('sha256'):
        print('Candidate differs from the recorded selection. Review before packaging.')
    cards = []
    for p in [brief, *sorted(brief.parent.glob('*-cover.json'))]:
        if cards and p == brief:
            continue
        current = not cards
        other = info if current else read_brief(p)
        src = image if current else p.parent / other['source']
        if not current:
            if digest == other.get('sha256'):
                raise ValueError('Same cover as ' + other['paper'])
            if info['layout'].strip() == other['layout'].strip():
                print('Review shared layout with', other['paper'])
            if not src.is_file():
                print('Missing reference:', src)
                continue
            if inspect_cover(src) != other.get('sha256'):
                print('Changed reference, skipped:', src)
                continue
        cards.append(f'<figure><img width="320" src="{escape(src.resolve().as_uri())}">'
                     f'<figcaption>{escape(other["paper"])} · {escape(other["focus"])}'
                     f'<br>{escape(other["layout"])} · {escape(other["visual"])}</figcaption></figure>')
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / (brief.stem + '.html')
    out.write_text('<!doctype html><meta charset="utf-8"><title>封面复核</title>'
                   '<style>body{font:16px/1.6 sans-serif;margin:28px}figure{display:inline-block;'
                   'width:320px;vertical-align:top;margin:8px}figcaption{padding-top:16px}'
                   'figcaption{visibility:hidden}body:has(input:checked) figcaption{visibility:visible}</style>'
                   '<h2>第一张为候选封面</h2>先看图，能否说出论文名、研究对象和独特贡献？<label><input type="checkbox">显示设计说明</label>'
                   '<div>' + ''.join(cards) + '</div>', 'utf8')
    print(out)
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('brief', type=Path)
    parser.add_argument('--candidate', type=Path)
    args = parser.parse_args()
    compare(args.brief, args.candidate)
