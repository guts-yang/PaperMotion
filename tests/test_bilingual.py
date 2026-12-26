import json
from pathlib import Path
import unittest
from v2.release import short_copy, publication, publication_copy


class BilingualCopyTests(unittest.TestCase):
    def test_copy(self):
        zh = dict(title='标题', body='中文说明', tags=['论文'])
        self.assertEqual(short_copy(dict(zh=zh)), '标题\n中文说明\n#论文\n')
        self.assertEqual(short_copy(zh), '标题\n中文说明\n#论文\n')
        with self.assertRaises(ValueError):
            short_copy(dict(zh=zh, en=zh))

    def test_publication_copy(self):
        post = Path('examples/bilingual/adu-publish.json')
        meta = json.loads(post.read_text('utf-8-sig'))
        entry = publication(post, required=True)
        text = publication_copy(meta, entry)
        self.assertIn('【论文出处】', text)
        self.assertIn(entry['url'], text)
