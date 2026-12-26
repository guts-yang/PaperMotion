import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import subprocess as sp
import studio
from v2 import release
from tools import bootstrap_agents
from tools import check_index
from v2.finish import sample_frames

class WorkflowTests(unittest.TestCase):
    def test_roles_in_sync(self):
        self.assertEqual(len(bootstrap_agents.ROLES),11)
        bootstrap_agents.generate(check=True)

    def test_script_binding(self):
        with tempfile.TemporaryDirectory() as tmp:
            changed=Path(tmp)/'script.md'
            changed.write_text('changed copy')
            with patch.object(studio,'SCRIPT',changed),self.assertRaisesRegex(ValueError,'approval'):
                studio.preflight()

    def test_timing_and_samples(self):
        cursor=0
        rows=[]
        for duration in [15,13,14,15,19,16,20,16,20,19,13]:
            rows.append(dict(text='ok',start=cursor,dur=duration,subs=[[.1,'ok']],words=[['ok',.1]]))
            cursor+=duration
        studio.validate(rows)
        shots=sample_frames(rows,42,15)
        self.assertTrue({0,6,899}.issubset(shots))
        self.assertTrue(all(0<=x<900 for x in shots))
        rows[2]['words']=[['one',2],['two',1]]
        with self.assertRaises(ValueError):studio.validate(rows)

    def test_no_internal_marks(self):
        from papermotion.public_check import check_public
        for term in ['PaperMotion','P A P E R M O T I O N','ＰａｐｅｒＭｏｔｉｏｎ','github.com/guts-yang','file:///d:/folder']:
            with self.assertRaises(ValueError):
                check_public(term)
        meta=json.loads(studio.POST.read_text('utf-8-sig'))
        for k,v in [('title','PaperMotion'),('body','github.com/org/repo'),('tags',['Paper','Motion'])]:
            with self.assertRaises(ValueError):
                release.short_copy({**meta,k:v})
        check_public('TOFU · Maini et al. / Figure 7')
        check_public('https://proceedings.mlr.press/v306/xu26cd.html')
        for term in ('https://github.com/org/repo','D:/private','链接C:\\private'):
            with self.assertRaises(ValueError):
                check_public(term)
        for source in ('papermotion/layout.py','v2/film.mjs'):
            content=Path(source).read_text('utf8')
            check_public(*(line for line in content.splitlines() if 'ImageFont.truetype(' not in line))

    def test_copy(self):
        meta=json.loads(studio.POST.read_text('utf-8-sig'))
        self.assertEqual(len(release.short_copy(meta).splitlines()),3)
        for k,v in [('tags',['same','same']),('title','a'*25),('body','a\nb')]:
            with self.assertRaises(ValueError):
                release.short_copy({**meta,k:v})

    def test_index_limits(self):
        with patch.object(check_index,'git',side_effect=[b'cover.png\0big\0ok\0',b'cover.png\0',b'12\n1048577\n127\n']):
            self.assertEqual(list(check_index.problems()),['cover.png','big'])

    def test_mux_no_overwrite(self):
        from v2.finish import assemble
        with tempfile.TemporaryDirectory() as folder:
            target=Path(folder)/'preview.mp4'
            target.write_bytes(b'original')
            with patch('v2.finish.C',Path(folder)),patch('v2.finish.sp.run') as run:
                assemble(Path(folder),['preview'])
                self.assertIn('-n',run.call_args.args[0])
            self.assertEqual(target.read_bytes(),b'original')
