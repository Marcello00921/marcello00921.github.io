"""The "Project instructions" setting. Run: python test_setting.py"""
import json
import unittest

from test_agents_md_check import CheckTest


class SettingTest(CheckTest):
    def test_setting_both(self):
        self.write(self.repo / "CLAUDE.md", "x")
        options = {"instructionFiles": "claude-md-and-agents-md"}
        self.write(self.home / ".claude" / "settings.json",
                   json.dumps({"pluginConfigs": {"cc-plugin-agents-md@builtin": {"options": options}}}))
        self.assertEqual(self.run_check()["code"], 0)


if __name__ == "__main__":
    unittest.main(defaultTest="SettingTest.test_setting_both")
