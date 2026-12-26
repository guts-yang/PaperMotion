"""Local cover review. Source files are relative to the paper's brief."""
from pathlib import Path
from hashlib import file_digest
from html import escape
import argparse
import json
import subprocess
from tempfile import TemporaryDirectory
import imageio_ffmpeg
from PIL import Image
from papermotion.public_check import check_media, check_public


def opening_pair(video, folder):
    """Decode the actual 3 s frame and extend only the sky for the taller canvas."""
    check_media(video)
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder) as tmp:
        stage = Path(tmp)
        wide, tall = stage/'cover-16x9.png', stage/'cover-4x3.png'
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-ss', '3.000',
                        '-i', video, '-map', '0:v:0', '-frames:v', '1', '-pix_fmt', 'rgb24',
                        '-n', wide], check=True)
        if not wide.exists():
            raise ValueError('视频缺少第 3 秒画面')
        inspect_cover(wide)
        subprocess.run(['node', Path(__file__).parent/'intro.mjs', stage, 'cover'], check=True)
        inspect_cover(tall)
        with Image.open(wide) as a, Image.open(tall) as b:
            if a.size != (1920,1080) or b.size != (1920,1440) or (
                    b.crop((0,180,1920,1260)).convert('RGB').tobytes() != a.convert('RGB').tobytes()):
                raise ValueError('封面比例错误或片头画面发生变化')
        for src in (wide, tall):
            src.replace(folder/src.name)


def generation_prompt(info):
    return (
        '制作可导出 4:3 和 16:9 两张独立封面的横向 4:3 母图，建议 1600×1200。'
        f'标题原文「{info["headline"]}」。核心贡献为{info["focus"]}。'
        f'主体为{info["visual"]}。构图参考「{info["layout"]}」。'
        '兼顾居中 16:9 截图。顶部和底部各 12.5% 只延展背景，'
        '标题、论文名、面部、关键图示和数字全部放在画面高度 17% 至 83%、'
        '宽度 5% 至 95% 之间。优先保证安全区，必要时调整构图。'
        '勿绘制辅助线、边框、水印或角标。'
    )


def wide_box(width, height):
    # Largest exact 16:9 rectangle with integer pixels. No stretching.
    unit = min(width // 16, height // 9)
    w, h = 16 * unit, 9 * unit
    return (width - w) // 2, (height - h) // 2, w, h


def export_wide(src, dest):
    inspect_cover(src)
    if dest.suffix.lower() != '.png':
        raise ValueError('Choose a PNG output')
    if dest.exists():
        raise FileExistsError(dest)
    with Image.open(src) as im:
        crop = wide_box(*im.size)
    exporter = Path(__file__).parent / 'cover-wide.mjs'
    subprocess.run(['node', exporter, src, dest, *map(str, crop)], check=True)
    return dest


def export_pair(src, folder):
    """Write both ratio-labelled covers into an empty staging directory."""
    inspect_cover(src)
    script = Path(__file__).parent/'cover-pair.mjs'
    subprocess.run(['node', script, src, folder], check=True)
    for a, b in ((4, 3), (16, 9)):
        path = folder/f'cover-{a}x{b}.png'
        inspect_cover(path)
        with Image.open(path) as im:
            if im.width*b != im.height*a:
                raise ValueError(f'Wrong aspect ratio: {path}')


def inspect_cover(path):
    check_media(path)
    with Image.open(path) as im:
        im.load()
        if im.format != 'PNG' or im.width < 1024 or min(abs(im.width / im.height - ratio) for ratio in (4/3, 16/9)) > .02:
            raise ValueError(f'Expected a 4:3 or 16:9 PNG at least 1024 px wide: {path}')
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
        uri = escape(src.resolve().as_uri())
        with Image.open(src) as im:
            w, h = im.size
        x, y, cw, ch = wide_box(w, h)
        ratio = '4:3' if w/h < 1.55 else '16:9'
        if current:
            print(f'{ratio} {w}×{h} → 16:9 {cw}×{ch} at ({x}, {y})')
        cards.append(f'<figure><small>原图 · {ratio}</small><img width="320" src="{uri}">'
                     f'<small>16:9 居中截图</small>'
                     f'<div style="position:relative;width:320px;height:180px;overflow:hidden">'
                     f'<img src="{uri}" style="position:absolute;width:{320*w/cw}px;'
                     f'left:{-320*x/cw}px;top:{-320*y/cw}px"></div>'
                     f'<figcaption>{escape(other["paper"])} · {escape(other["focus"])}'
                     f'<br>{escape(other["layout"])} · {escape(other["visual"])}</figcaption></figure>')
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / (brief.stem + '.html')
    out.write_text('<!doctype html><meta charset="utf-8"><title>封面复核</title>'
                   '<style>body{font:16px/1.6 sans-serif;margin:28px}img,small{display:block}small{margin:8px 0}figure{display:inline-block;'
                   'width:320px;vertical-align:top;margin:8px}figcaption{padding-top:16px}'
                   'figcaption{visibility:hidden}body:has(input:checked) figcaption{visibility:visible}</style>'
                   '<h2>第一张为候选封面</h2>先看图，能否说出论文名、研究对象和独特贡献？<label><input type="checkbox">显示设计说明</label>'
                   '<div>' + ''.join(cards) + '</div>', 'utf8')
    print(out)
    return out


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('brief', type=Path, nargs='?')
    parser.add_argument('--opening', type=Path, help='Extract covers from the shared cosmic intro')
    parser.add_argument('--out', type=Path, help='Destination for both opening covers')
    parser.add_argument('--candidate', type=Path)
    parser.add_argument('--prompt', action='store_true', help='Print the 4:3 generation brief before artwork exists')
    parser.add_argument('--wide', type=Path, help='Export the center 16:9 screenshot to a new PNG')
    args = parser.parse_args()
    if args.opening:
        if not args.out or args.brief or args.candidate or args.prompt or args.wide:
            parser.error('Use --opening VIDEO --out FOLDER')
        opening_pair(args.opening, args.out)
    elif not args.brief or args.out:
        parser.error('Use --opening VIDEO --out FOLDER or a legacy cover brief')
    elif args.prompt:
        if args.wide or args.candidate:
            parser.error('--prompt is for use before preview/export')
        print(generation_prompt(read_brief(args.brief)))
    else:
        compare(args.brief, args.candidate)
        if args.wide:
            src = args.candidate or args.brief.parent / read_brief(args.brief)['source']
            print(export_wide(src, args.wide))
