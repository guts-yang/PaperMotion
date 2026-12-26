"""Extract and inspect the two opening covers from a finished video."""
from pathlib import Path
from hashlib import file_digest
import argparse
import subprocess
from tempfile import TemporaryDirectory
import imageio_ffmpeg
from PIL import Image
from papermotion.public_check import check_media


def opening_pair(video, folder):
    """Decode the actual 3 s frame and extend only the sky for the taller canvas."""
    check_media(video)
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder) as tmp:
        stage = Path(tmp)
        wide, tall = stage / 'cover-16x9.png', stage / 'cover-4x3.png'
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-ss', '3.000',
                        '-i', video, '-map', '0:v:0', '-frames:v', '1', '-pix_fmt', 'rgb24',
                        '-n', wide], check=True)
        if not wide.exists():
            raise ValueError('视频缺少第 3 秒画面')
        inspect_cover(wide)
        subprocess.run(['node', Path(__file__).parent / 'intro.mjs', stage, 'cover'], check=True)
        inspect_cover(tall)
        with Image.open(wide) as a, Image.open(tall) as b:
            if a.size != (1920, 1080) or b.size != (1920, 1440) or (
                    b.crop((0, 180, 1920, 1260)).convert('RGB').tobytes() != a.convert('RGB').tobytes()):
                raise ValueError('封面比例错误或片头画面发生变化')
        for src in (wide, tall):
            src.replace(folder / src.name)


def inspect_cover(path):
    check_media(path)
    with Image.open(path) as im:
        im.load()
        if im.format != 'PNG' or im.width < 1024 or min(abs(im.width / im.height - ratio) for ratio in (4 / 3, 16 / 9)) > .02:
            raise ValueError(f'Expected a 4:3 or 16:9 PNG at least 1024 px wide: {path}')
    with path.open('rb') as f:
        return file_digest(f, 'sha256').hexdigest()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--opening', type=Path, required=True, help='Finished video with the shared cosmic intro')
    parser.add_argument('--out', type=Path, required=True, help='Destination for both opening covers')
    args = parser.parse_args()
    opening_pair(args.opening, args.out)
