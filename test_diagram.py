import json
from pathlib import Path
import unittest
from v2.diagram import check_diagram


class DiagramTests(unittest.TestCase):
    def setUp(self):
        self.plan = json.loads(Path('examples/diagram-demo.json').read_text('utf8'))
        self.script = Path('examples/diagram-demo.md').read_text('utf8')

    def test_demo_and_case(self):
        self.assertIn('覆盖 8 项', check_diagram(self.plan, self.script))
        self.assertIn('案例', check_diagram({'mode':'case','reason':'仅结果表'}, ''))
        with self.assertRaises(ValueError):
            check_diagram({'mode':'case'}, '')

    def test_missing_link(self):
        self.plan['walk'][1]['covers'].remove('BD')
        with self.assertRaisesRegex(ValueError, '漏讲.*BD'):
            check_diagram(self.plan, self.script)

    def test_action_does_not_count(self):
        self.plan['walk'][1]['quote'] = '回到分叉点'
        with self.assertRaisesRegex(ValueError, '找不到'):
            check_diagram(self.plan, self.script)

    def test_extra_after_recap(self):
        self.plan['extras'][0]['quote'] = '回看整张图'
        with self.assertRaisesRegex(ValueError, '顺序'):
            check_diagram(self.plan, self.script)

    def test_no_extras(self):
        self.plan['extras'] = []
        self.assertIn('补充 0 项', check_diagram(self.plan, self.script))
