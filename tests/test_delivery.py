import json
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from v2.release import clear_proofs, deliver, package


class DeliveryTests(TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.video = self.root / 'ADU.mp4'
        self.video.write_bytes(b'film')
        self.post = self.root / 'adu-publish.json'
        self.post.write_text(json.dumps(dict(title='标题', body='内容', tags=['标签'])), 'utf8')
        self.out = self.root / 'out'
        cap = patch('v2.release.cv2.VideoCapture')
        cap.start().return_value.read.return_value = (True, None)
        self.addCleanup(cap.stop)

    def test_two_ratios_four_files_and_same_day(self):
        with patch('v2.release.opening_pair') as pair:
            def make_covers(video, stage):
                for name, size in (('cover-4x3.png', (1920, 1440)), ('cover-16x9.png', (1920, 1080))):
                    from PIL import Image
                    Image.new('RGB', size, 'red').save(stage / name)
            pair.side_effect = make_covers
            for i in range(2):
                folder = package(self.video, self.post, root=self.out)
                self.assertEqual(folder.name, f'{date.today():%Y%m%d}-ADU-注意力路径解耦' + ('-02' if i else ''))
                self.assertEqual({p.name for p in folder.iterdir()},
                                 {'ADU.mp4', 'cover-4x3.png', 'cover-16x9.png', 'publish.txt'})
                self.assertEqual((folder / self.video.name).read_bytes(), b'film')
                self.assertNotIn('【English】', (folder / 'publish.txt').read_text('utf8'))

    def test_publication_source_and_delivery_date_are_separate(self):
        with patch('v2.release.opening_pair'):
            folder = package(self.video, self.post, root=self.out, delivery_date=date(2026, 12, 22))
        self.assertEqual(folder.name, '20261222-ADU-注意力路径解耦')
        text = (folder / 'publish.txt').read_text('utf8')
        for term in ('论文出处', 'https://'):
            self.assertIn(term, text)
        self.assertNotIn('20261222', text)

    def test_error_leaves_no_incomplete_release(self):
        with patch('v2.release.opening_pair', side_effect=ValueError), self.assertRaises(ValueError):
            package(self.video, self.post, root=self.out)
        self.assertEqual(list(self.out.iterdir()), [])
        self.assertTrue(self.video.exists())

    def test_cleanup_only_for_work_cache(self):
        with self.assertRaises(ValueError):
            clear_proofs(self.root)
        cache = Path('cache')
        cache.mkdir(exist_ok=True)
        with TemporaryDirectory(dir=cache) as tmp:
            work = Path(tmp) / 'work'
            work.mkdir()
            for name in ['preview.mp4', 'ranking.mp4', 'evidence.mp4', 'unrelated.mp4', 'film.mp4']:
                (work / name).touch()
            with patch('v2.release.package', return_value=self.out):
                deliver(work / 'film.mp4', self.post)
            self.assertEqual([p.name for p in work.iterdir()], ['unrelated.mp4'])
