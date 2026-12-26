import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import unittest
import wave

import numpy as np
from v2 import mandarin, reference_voices


def tone(path, hz):
    values = np.sin(np.arange(24000) * 2 * np.pi * hz / 24000)
    with wave.open(str(path), 'wb') as wav:
        wav.setparams((1, 2, 24000, 0, 'NONE', ''))
        wav.writeframes((values * 8000).astype('<i2').tobytes())


class VoiceRoutingTests(unittest.IsolatedAsyncioTestCase):
    def test_approved_recording_cannot_be_silently_replaced(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            tone(folder / 'male.wav', 330)
            refs = reference_voices.references(folder)
            profile = dict(status='approved', role='Narrator', audio='male.wav',
                           sha256=refs['Narrator']['sha256'])
            (folder / 'profile.json').write_text(json.dumps(profile), 'utf8')
            self.assertEqual(reference_voices.references(folder), refs)
            tone(folder / 'male.wav', 440)
            with self.assertRaisesRegex(ValueError, 'Narrator'):
                reference_voices.references(folder)

    def test_male_only(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            tone(folder / 'male.wav', 330)
            refs = reference_voices.references(folder)
            self.assertEqual(list(refs), ['Narrator'])
            with patch.object(mandarin, 'references', return_value=refs):
                (folder / 'mix.wav').write_bytes(b'audio')
                mandarin.verify_voices(folder, [dict(references=refs, mix_sha256=mandarin.digest(folder / 'mix.wav'))])

    async def test_new_voice_batch_and_changed_reference(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            def refs():
                return reference_voices.references(folder)
            with self.assertRaises(ValueError):
                refs()
            tone(folder / 'male.wav', 330)
            scenes = [[('Narrator', 'Why?', '为什么？'), ('Narrator', 'Look.', '你看。')]]
            cache = folder / 'adu'
            with patch.object(mandarin, 'ROOT', folder), patch.object(mandarin, 'references', refs), \
                    patch.object(mandarin, 'approved', return_value=scenes):
                with self.assertRaises(FileNotFoundError):
                    await mandarin.prepare('adu')
                request = next(cache.rglob('requests.json'))
                batch = mandarin.read(request)
                self.assertEqual([Path(item['reference']['path']).stem for item in batch], ['male', 'male'])
                for i, item in enumerate(batch):
                    tone(request.parent / f'{i:03d}.wav', 440 - i * 110)
                    mandarin.save(request.parent / f'{i:03d}.json', [[item['text'], 0, 1]])
                await mandarin.prepare('adu')
                rows = mandarin.read(cache / 'timeline.json')
                self.assertEqual(rows[0]['subs'], [[0, '为什么？', 'Why?'], [57, '你看。', 'Look.']])
                mandarin.verify_voices(cache, rows)
                tone(folder / 'male.wav', 220)
                with self.assertRaises(ValueError):
                    mandarin.verify_voices(cache, rows)
