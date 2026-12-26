import json
import subprocess
import imageio_ffmpeg
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from PIL import Image
from v2.covers import inspect_cover
from v2.release import package, preflight_release, publication


class CoverTests(unittest.TestCase):
    def test_opening_package_uses_three_second_frame(self):
        video = self.folder / 'MUSE.mp4'
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-f', 'lavfi',
                        '-i', 'color=red:s=1920x1080:r=60:d=3.1', '-vf',
                        "drawbox=color=lime:t=fill:enable='eq(n,180)',drawbox=color=blue:t=fill:enable='gt(n,180)'",
                        '-c:v', 'libx264', '-preset', 'ultrafast', video], check=True)
        folder = package(video, self.copy, root=self.folder / 'outputs')
        with Image.open(folder / 'cover-16x9.png') as wide, Image.open(folder / 'cover-4x3.png') as tall:
            self.assertEqual(wide.size, (1920, 1080))
            self.assertEqual(tall.size, (1920, 1440))
            self.assertGreater(wide.getpixel((960, 540))[1], 245)
            self.assertLess(tall.getpixel((960, 40))[1], 150)
            self.assertEqual(wide.convert('RGB').tobytes(),
                             tall.crop((0, 180, 1920, 1260)).convert('RGB').tobytes())

    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.copy = self.folder / 'muse-publish.json'
        self.copy.write_text(json.dumps(dict(title='标题', body='中文说明', tags=['论文'])))

    def test_inspect_and_preflight(self):
        png = self.folder / 'a.png'
        Image.new('RGB', (1280, 720), 'red').save(png)
        digest = inspect_cover(png)
        self.assertEqual(len(digest), 64)
        self.assertEqual(preflight_release(self.copy, self.folder), None)
        (self.folder / 'publish.txt').write_text('previous')
        with self.assertRaises(FileExistsError):
            preflight_release(self.copy, self.folder)
        self.assertEqual((self.folder / 'publish.txt').read_text(), 'previous')

    def test_no_paper_and_wrong_size(self):
        copy = self.folder / 'missing-publish.json'
        copy.write_text(json.dumps(dict(title='X', body='Y', tags=['Z'])))
        with self.assertRaises(ValueError):
            publication(copy, required=True)
        Image.new('RGB', (1024, 1024)).save(self.folder / 'bad.png')
        with self.assertRaisesRegex(ValueError, '16:9'):
            inspect_cover(self.folder / 'bad.png')
