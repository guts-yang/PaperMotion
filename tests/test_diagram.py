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

    def test_new_duration_includes_intro(self):
        from v2.diagram import check_duration
        for frames in (7200, 18000):
            check_duration(frames)
        for frames in (7199, 18001):
            with self.assertRaises(ValueError):
                check_duration(frames)

    def test_formula_requires_spoken_explanation(self):
        eq = self.plan['formulas'][0]
        eq['module'] = 'unknown'
        with self.assertRaisesRegex(ValueError, '模块'):
            check_diagram(self.plan, self.script, new=True)
        eq['module'] = 'D'
        eq['terms']['B'] = '放大合并器'
        with self.assertRaisesRegex(ValueError, '中文口播'):
            check_diagram(self.plan, self.script, new=True)

    def test_new_case_and_archive(self):
        plan = dict(mode='case', reason='没有主图')
        check_diagram(plan, '')
        with self.assertRaisesRegex(ValueError, 'formulas'):
            check_diagram(plan, '', new=True)
        plan.update(formulas=[], formulaReason='定性研究')
        check_diagram(plan, '', new=True)

    def test_bilingual_math(self):
        plan = dict(mode='case', reason='只有公式', formulas=self.plan['formulas'])
        script = '## 01\n**Narrator** A worked example.\n' + ''.join(
            line.split('　',1)[1] for line in self.script.splitlines() if line.startswith('**旁白'))
        check_diagram(plan, script, new=True)
        with self.assertRaisesRegex(ValueError, '中文口播'):
            check_diagram(plan, script.replace('正文命中次数', '次数'), new=True)
