import json
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from v2 import mandarin
from v2.mandarin import voice
from v2.zh_assets import LENGTH


class MandarinTests(unittest.IsolatedAsyncioTestCase):
    async def test_chinese_words_drive_bilingual_captions(self):
        async def fake(line, who, rate, cache):
            self.assertEqual(line, '把权重，量化到四比特，分数变了吗？')
            self.assertEqual(who, 'zh-CN-YunxiNeural')
            return np.full(48000, .2), [('把权重', 0, .5), ('量化到四比特', .5, .5), ('分数变了吗', 1, .8)]
        group = [('Narrator', 'Quantize the weights.', '把权重量化到四比特'),
                 ('Narrator', 'Did the score change?', '分数变了吗？')]
        with patch('v2.mandarin.load_take', return_value=(np.full(48000, .2), [('把权重', 0, .5), ('量化到四比特', .5, .5), ('分数变了吗', 1, .8)])):
            audio, words, subs = await voice(group, None, 'take')
        self.assertEqual(subs[1][0], 60)

    def test_release_checks_cover_and_copy(self):
        from v2.release import short_copy, publication, publication_copy
        post = Path('examples/bilingual/adu-publish.json')
        meta = json.loads(post.read_text('utf-8-sig'))
        self.assertIn('【论文出处】', publication_copy(meta, publication(post, required=True)))
        with self.assertRaises(ValueError):
            short_copy(dict(zh=meta, en=meta))
