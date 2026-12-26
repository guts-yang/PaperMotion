import unittest
from unittest.mock import patch
import numpy as np
from v2.bilingual import read_script, captions, align, prepare
from v2.release import short_copy
from pathlib import Path
import tempfile


class BilingualTests(unittest.IsolatedAsyncioTestCase):
    def test_copy(self):
        zh = dict(title="标题", body="中文说明", tags=["论文"])
        en = dict(title="Can it forget?", body="A test.", tags=["MachineUnlearning"])
        text = short_copy(dict(zh=zh, en=en))
        self.assertEqual(text, "【中文】\n标题\n中文说明\n#论文\n\n【English】\nCan it forget?\nA test.\n#MachineUnlearning\n")
        with self.assertRaises(ValueError):
            short_copy(dict(zh=zh))
        with self.assertRaises(ValueError):
            short_copy(dict(zh=zh, en={**en, 'body':'PaperMotion'}))

    def test_invalid_cues(self):
        for text in ['## 01\n**Reporter** Yes.', '## 01\n**Reporter** 是\nYes.']:
            with self.assertRaises(ValueError):
                read_script(text)
        with self.assertRaises(ValueError):
            captions([dict(start=0, n=8, subs=[[0,'甲','A'],[0,'乙','B']])])
        with self.assertRaises(ValueError):
            align([('Reporter','Hello','你好')], np.ones(24000), [('Other',0,.5)])

    async def test_english_only_and_caption_order(self):
        script='## 01\n**Reporter** Hi!\n你好！\n**Narrator** Good\n好\n**Narrator** morning.\n早上好。'
        sent=[]
        async def fake(text,voice,rate,cache):
            sent.append((text,voice))
            return np.ones(24000),[(word,i*.5,.2) for i,word in enumerate(text.split())]
        with tempfile.TemporaryDirectory() as folder, patch('v2.voice.synthesize', fake):
            rows=await prepare(read_script(script),Path(folder))
            self.assertEqual(sent,[('Hi!', 'en-US-JennyNeural'),('Good morning.', 'en-US-GuyNeural')])
            self.assertEqual(rows[0]['subs'][-1],[92,'早上好。','morning.'])
            text=(Path(folder)/'captions.srt').read_text('utf-8-sig')
            self.assertIn('你好！\nHi!',text)
            self.assertIn('早上好。\nmorning.',text)
