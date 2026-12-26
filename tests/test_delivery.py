import json
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from PIL import Image

from v2.release import clear_proofs, deliver, package


class DeliveryTests(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.video = self.root / 'MUSE-en.mp4'
        self.video.write_bytes(b'film')
        self.cover = self.root / 'master.png'
        self.post = self.root / 'copy.json'
        self.post.write_text(json.dumps({
            'zh': dict(title='标题', body='内容', tags=['标签']),
            'en': dict(title='Title', body='Body', tags=['Tag'])
        }), 'utf8')
        self.out = self.root/'out'
        cap = patch('v2.release.cv2.VideoCapture')
        cap.start().return_value.read.return_value = (True, None)
        self.addCleanup(cap.stop)

    def test_two_ratios_four_files_and_same_day(self):
        for i,size in enumerate([(1600,1200),(1672,941)]):
            Image.new('RGB',size,'red').save(self.cover)
            folder = package(self.video,self.cover,self.post,root=self.out)
            self.assertEqual(folder.name, f'{date.today():%Y%m%d}-MUSE'+('-02' if i else ''))
            self.assertEqual({p.name for p in folder.iterdir()},
                             {'MUSE-en.mp4','cover-4x3.png','cover-16x9.png','publish.txt'})
            self.assertEqual((folder/self.video.name).read_bytes(), b'film')
            self.assertIn('【English】',(folder/'publish.txt').read_text('utf8'))
            for a,b in [(4,3),(16,9)]:
                with Image.open(folder/f'cover-{a}x{b}.png') as im:
                    self.assertEqual(im.width*b,im.height*a)
        self.assertEqual(len(list(self.out.iterdir())),2)

    def test_publication_source_and_delivery_date_are_separate(self):
        Image.new('RGB',(1280,720)).save(self.cover)
        post = self.root/'muse-publish.json'
        post.write_text(json.dumps(dict(title='测试',body='简介',tags=['论文'])), 'utf8')
        folder = package(self.video,self.cover,post,root=self.out,delivery_date=date(2026,12,22))
        self.assertEqual(folder.name, '20261222-MUSE-机器遗忘六维评测')
        text=(folder/'publish.txt').read_text('utf8')
        for term in ('ICLR 2025','2025年4月','Weijia Shi','https://proceedings.iclr.cc/','2024年7月','预印本'):
            self.assertIn(term,text)
        self.assertNotIn('20261222',text)

    def test_error_leaves_no_incomplete_release(self):
        Image.new('RGB',(1280,720)).save(self.cover)
        with patch('v2.release.export_pair',side_effect=ValueError), self.assertRaises(ValueError):
            package(self.video,self.cover,self.post,root=self.out)
        self.assertEqual(list(self.out.iterdir()),[])
        self.assertTrue(self.video.exists())

    def test_cleanup_only_for_work_cache(self):
        with self.assertRaises(ValueError):
            clear_proofs(self.root)
        cache = Path('cache')
        cache.mkdir(exist_ok=True)
        with TemporaryDirectory(dir=cache) as tmp:
            work=Path(tmp)/'work'
            work.mkdir()
            for name in ['preview.mp4','ranking.mp4','evidence.mp4','unrelated.mp4','film.mp4']:
                (work/name).touch()
            with patch('v2.release.package',return_value=self.out):
                deliver(work/'film.mp4',self.cover,self.post)
            self.assertEqual([p.name for p in work.iterdir()],['unrelated.mp4'])
