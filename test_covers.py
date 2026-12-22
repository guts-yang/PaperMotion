import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from PIL import Image
from covers import compare, selected_cover, inspect_cover
from release import package, preflight_release


class CoverTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.png = self.folder / 'a.png'
        self.other = self.folder / 'b.png'
        for path, color in [(self.png, 'red'), (self.other, 'black')]:
            Image.new('RGB', (1280, 720), color).save(path)
        self.copy = self.folder / 'abc-publish.json'
        self.copy.write_text(json.dumps(dict(title='ABC', body='ABC study', tags=['ABC'])))
        self.brief = self.folder / 'abc-cover.json'
        self.info = dict(paper='ABC', headline='ABC study', focus='study', visual='book',
                         layout='center', source='a.png', sha256=inspect_cover(self.png))
        self.brief.write_text(json.dumps(self.info))

    def test_selection_and_package(self):
        self.assertEqual(selected_cover(self.copy), self.png)
        (self.folder / 'video.mp4').touch()
        with self.assertRaisesRegex(ValueError, 'cover changed'):
            package(self.folder / 'video.mp4', self.other, self.copy)
        self.assertFalse((self.folder / 'cover.png').exists())
        self.png.unlink()
        with self.assertRaises(FileNotFoundError):
            selected_cover(self.copy)

    def test_preflight_protects_delivery(self):
        self.assertEqual(preflight_release(self.copy, self.folder), self.png)
        (self.folder / 'publish.txt').write_text('previous')
        with self.assertRaises(FileExistsError):
            preflight_release(self.copy, self.folder)
        self.assertEqual((self.folder / 'publish.txt').read_text(), 'previous')

    def test_compare(self):
        page = compare(self.brief, folder=self.folder)
        self.assertIn('width="320"', page.read_text('utf8'))
        (self.folder / 'xyz-cover.json').write_text(json.dumps(
            dict(self.info, paper='XYZ', headline='XYZ results')))
        with self.assertRaisesRegex(ValueError, 'Same cover'):
            compare(self.brief, folder=self.folder)

    def test_four_three_and_wide(self):
        from covers import wide_box, generation_prompt, export_wide
        from shutil import which
        self.assertIn('4:3', generation_prompt(self.info))
        self.assertIn('16:9', generation_prompt(self.info))
        self.assertEqual(wide_box(1600,1200), (0,150,1600,900))
        self.assertEqual(wide_box(1280,720), (0,0,1280,720))
        self.assertEqual(wide_box(1365,1024), (2,129,1360,765))
        im=Image.new('RGB',(1024,768),'red')
        im.paste('blue',(0,96,1024,672))
        im.save(self.png)
        self.info['sha256']=inspect_cover(self.png)
        self.brief.write_text(json.dumps(self.info))
        self.assertEqual(preflight_release(self.copy), self.png)
        page=compare(self.brief,folder=self.folder).read_text('utf8')
        self.assertIn('4:3',page)
        self.assertIn('top:-30.0px',page)
        if which('node') and Path('v2/node_modules/@napi-rs/canvas').exists():
            out=export_wide(self.png,self.folder/'wide.png')
            with Image.open(out) as wide:
                self.assertEqual(wide.size,(1024,576))
                self.assertEqual(wide.convert('RGB').getcolors(),[(1024*576,(0,0,255))])
            self.assertEqual(inspect_cover(self.png),self.info['sha256'])
            with self.assertRaises(FileExistsError):
                export_wide(self.png,out)

    def test_no_paper_and_wrong_size(self):
        self.brief.write_text(json.dumps(dict(self.info, headline='Did it forget?')))
        with self.assertRaisesRegex(ValueError, 'paper name'):
            selected_cover(self.copy)
        Image.new('RGB', (1024, 1024)).save(self.other)
        with self.assertRaisesRegex(ValueError, '16:9'):
            inspect_cover(self.other)
