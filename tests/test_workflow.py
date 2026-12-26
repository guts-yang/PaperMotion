import json
import unittest
from unittest.mock import patch
import studio
from tools import bootstrap_agents
from tools import check_index


class WorkflowTests(unittest.TestCase):
    def test_roles_in_sync(self):
        self.assertEqual(len(bootstrap_agents.ROLES), 11)
        bootstrap_agents.generate(check=True)

    def test_no_internal_marks(self):
        from papermotion.public_check import check_public
        for term in ['PaperMotion', 'P A P E R M O T I O N', 'ＰａｐｅｒＭｏｔｉｏｎ', 'github.com/guts-yang', 'file:///d:/folder']:
            with self.assertRaises(ValueError):
                check_public(term)

    def test_index_limits(self):
        with patch.object(check_index, 'git', side_effect=[b'cover.png\0big\0ok\0', b'cover.png\0', b'12\n1048577\n127\n']):
            self.assertEqual(list(check_index.problems()), ['cover.png', 'big'])
