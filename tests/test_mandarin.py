import subprocess
import unittest
from unittest.mock import patch

import numpy as np
from v2.mandarin import voice
from v2.zh_assets import LENGTH, opening_audio
from v2.bilingual import captions


class MandarinTests(unittest.IsolatedAsyncioTestCase):
    async def test_chinese_words_drive_bilingual_captions(self):
        async def fake(line, who, rate, cache):
            self.assertEqual(line, '把权重，量化到四比特，分数变了吗？')
            self.assertEqual(who, 'zh-CN-YunxiNeural')
            return np.full(48000, .2), [('把权重', 0, .5), ('量化到四比特', .5, .5), ('分数变了吗', 1, .8)]
        group=[('Narrator','Quantize the weights.','把权重量化到四比特'),
               ('Narrator','Did the score change?','分数变了吗？')]
        with patch('v2.mandarin.synthesize', fake):
            audio, words, subs = await voice(group,None)
        self.assertEqual(subs[1][0],60)
        self.assertEqual(len(opening_audio()),LENGTH*400*2)
        srt=captions([dict(subs=subs,n=len(audio)//400,start=LENGTH)])
        self.assertIn('00:00:04,200',srt)
        self.assertIn('把权重量化到四比特\nQuantize the weights.',srt)
        self.assertIn('00:00:05,200',srt)

    def test_original_proportions_and_highlight_location(self):
        subprocess.run(['node','--input-type=module','-e',"""
import { fit } from './v2/paper-fit.mjs'
import assert from 'node:assert/strict'
for (const [w,h,rect] of [[1640,358,[0,226,1612,274]],[1660,480,[0,312,1612,516]],
                           [705,683,[0,0,800,812]],[926,684,[0,0,820,708]]]){
 let args
 let pos=fit({drawImage(...a){args=a}},{width:1612,height:828},12,25,w,h,rect)
 let [,x,y,sw,sh,left,top,dw,dh]=args
 assert.ok(Math.abs(dw/dh-sw/sh)<1e-9 && dw<=w+1e-6 && dh<=h+1e-6)
 assert.equal(pos.px(x),left)
 assert.equal(pos.py(y),top)
 assert.ok(Math.abs(pos.px(x+sw/2)-(12+w/2))<1e-6)
}
"""],check=True)
