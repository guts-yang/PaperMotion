import unittest
from pathlib import Path
from papermotion import load, digest, pdf
from papermotion.layout import AcademicLayout
from PIL import ImageChops

class Pipeline(unittest.TestCase):
    def test_evidence(self):
        paper=load(Path('projects/tofu/paper.json'))
        self.assertEqual(digest(Path(paper['file']).read_bytes()),paper['hash'])
        doc=pdf.open(paper['file'])
        for scenes in load(Path('examples/tofu.json')).values():
            if not isinstance(scenes,list): continue
            for s in scenes:
                self.assertTrue(doc[s['page']-1].search_for(s['query']),s)
                self.assertIn(s['keyword'],s['text'])

    def test_preview(self):
        tl=load(Path('projects/tofu/preview/timeline.json'))
        self.assertAlmostEqual(tl['frames']/60,15,delta=.2)
        doc=pdf.open(tl['pdf'])
        for s in tl['scenes']:
            layout=AcademicLayout(doc[s['page']-1],s)
            f=layout.frame(0)
            self.assertEqual(f.size,(1920,1080))
            self.assertIsNone(ImageChops.difference(f,layout.frame(0)).getbbox())
            diff=ImageChops.difference(f,layout.frame(s['frames']-1))
            self.assertTrue(diff.crop((970,190,1860,848)).getbbox())
            self.assertTrue(diff.crop((50,200,945,850)).getbbox())

    def test_stream(self):
        for mode in ('preview','full'):
            root=Path('projects/tofu')/mode
            tl=load(root/'timeline.json')
            report_path=Path('outputs/tofu')/mode/'review.json'
            if not report_path.exists():
                report_path=Path('cache/v1/tofu')/mode/'review.json'
            report=load(report_path)
            self.assertFalse(report['black'])
            self.assertEqual(report['decoded'],tl['frames'])
            self.assertLess(abs(report['audio_seconds']-tl['frames']/60),.1)

