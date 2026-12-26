import unittest
from v2.diagram import check_episode, check_diagram
from pathlib import Path


class DiagramTests(unittest.TestCase):
    def test_story_order(self):
        plan = Path('examples/bilingual/adu-diagram.json').read_text('utf-8-sig')
        script = Path('examples/bilingual/adu.md').read_text('utf-8-sig')
        result = check_episode(__import__('json').loads(plan), script)
        self.assertIn('已核对', result)
