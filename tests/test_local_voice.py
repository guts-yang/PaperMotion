import unittest
from types import SimpleNamespace
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import json

from v2.local_voice import align
from v2.reference_voices import references, jobs


class LocalVoiceTests(unittest.TestCase):
    def test_production_tempo_preserves_pitch(self):
        from v2.mandarin import tempo, CLONE_SPEED
        import numpy as np
        source = .2*np.sin(2*np.pi*330*np.arange(48000)/24000)
        fast = tempo(source, CLONE_SPEED)
        self.assertAlmostEqual(len(fast)/24000, 2/CLONE_SPEED, delta=.04)
        self.assertAlmostEqual(np.argmax(abs(np.fft.rfft(fast)))*24000/len(fast),330,delta=2)

    def test_pause_cleanup_respects_punctuation(self):
        import numpy as np
        from v2.mandarin import smooth_pauses
        x=np.repeat([.2,.008,.2],[12000,12000,12000])
        events=[('上',0,.5),('下',1,.5)]
        durations=[]
        for text in ['上下','上，下','上。下']:
            pcm,mask=smooth_pauses(x,text,events)
            durations.append(mask.sum()/24000)
            self.assertTrue(np.all(mask[:12000]) and np.all(mask[-12000:]))
            self.assertEqual(len(pcm),len(mask))
        np.testing.assert_allclose(durations,[1.11,1.20,1.30])

    def test_timing(self):
        result = SimpleNamespace(tokens=['试','音','。'], timestamps=[.1,.5,.9])
        marks = align('试录音。', result, 1)
        self.assertEqual([e[1] for e in marks], [.1,.3,.5])

    def test_reject_mismatch(self):
        result = SimpleNamespace(tokens=['错'], timestamps=[.1], text='错')
        with self.assertRaises(ValueError):
            align('试音', result, 1)

    def test_single_narrator_uses_local_generation(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder/'male.wav').write_bytes(b'test')
            refs = references(folder, solo=True)
            profile = dict(status='approved', role='Narrator', audio='male.wav',
                           sha256=refs['Narrator']['sha256'],
                           prompt=dict(start=0, end=5, text='原声'))
            (folder/'profile.json').write_text(json.dumps(profile))
            with patch('v2.local_voice.generate', side_effect=RuntimeError('local')) as generate:
                with self.assertRaisesRegex(RuntimeError,'local'):
                    jobs(folder, refs, [('Narrator','试音',['试音'])])
                self.assertEqual(generate.call_args.args[0][0]['prompt'], profile['prompt'])
