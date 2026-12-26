import json
from pathlib import Path
import unittest
from v2.diagram import check_episode


class StoryTests(unittest.TestCase):
    def setUp(self):
        self.plan = json.loads(Path('examples/bilingual/adu-diagram.json').read_text('utf8'))
        self.script = Path('examples/bilingual/adu.md').read_text('utf-8-sig')

    def test_example_and_optional_followup(self):
        check_episode(self.plan, self.script)
        self.plan['story'].pop('followup')
        check_episode(self.plan, self.script)

    def test_missing_spoken_links(self):
        for key in ('challenge','solution','interpretation','limit'):
            with self.subTest(key=key), self.assertRaisesRegex(ValueError,key):
                check_episode(self.plan, self.script.replace(self.plan['story'][key],''))

    def test_visual_and_effect(self):
        eq=self.plan['formulas'][0]
        with self.assertRaisesRegex(ValueError,'effect'):
            check_episode(self.plan,self.script.replace(eq['effect'],''))
        eq.pop('visual')
        with self.assertRaisesRegex(ValueError,'visual'):
            check_episode(self.plan,self.script)

    def test_algorithm_fallback(self):
        self.plan['story']['methodSource']='algorithm'
        with self.assertRaisesRegex(ValueError,'noFigure'):
            check_episode(self.plan,self.script)
        self.plan['story']['noFigure']='正文和附录只有算法表'
        check_episode(self.plan,self.script)
