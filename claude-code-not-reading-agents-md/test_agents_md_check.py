"""Run: python test_agents_md_check.py"""
import os
import tempfile
import unittest
from pathlib import Path

from agents_md_check import check

NEW = (2, 1, 354)


class CheckTest(unittest.TestCase):
    def setUp(self):
        os.environ.pop("CLAUDE_CONFIG_DIR", None)
        self.tmp = tempfile.TemporaryDirectory()
        self.home = Path(self.tmp.name) / "home"
        self.repo = self.home / "code" / "repo"
        self.repo.mkdir(parents=True)
        self.write(self.repo / "AGENTS.md", "rules")

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, path, text):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")

    def run_check(self, version=NEW):
        return check(self.repo, self.home, version, top=self.tmp.name)

    def test_alone_is_read(self):
        self.assertEqual(self.run_check()["code"], 0)

    def test_user_claude_md_does_not_shadow(self):
        self.write(self.home / ".claude" / "CLAUDE.md", "mine")
        self.assertEqual(self.run_check()["code"], 0)

    def test_each_claude_file_shadows(self):
        for place in ("CLAUDE.md", ".claude/CLAUDE.md", "CLAUDE.local.md", "../CLAUDE.md"):
            path = self.repo / place
            self.write(path, "x")
            self.assertEqual(self.run_check()["code"], 1, place)
            path.unlink()

    def test_import_is_read(self):
        self.write(self.repo / "CLAUDE.md", "@AGENTS.md\n")
        self.assertEqual(self.run_check()["code"], 0)

    def test_mention_in_code_is_not_import(self):
        self.write(self.repo / "CLAUDE.md", "\n".join(["use `@AGENTS.md`", "```", "@AGENTS.md", "```"]))
        self.assertEqual(self.run_check()["code"], 1)

    def test_old_version(self):
        self.assertEqual(self.run_check((2, 1, 276))["code"], 1)

    def test_no_agents_file(self):
        (self.repo / "AGENTS.md").unlink()
        self.assertEqual(self.run_check()["code"], 2)

    def test_agents_skills_note(self):
        (self.repo / ".agents" / "skills").mkdir(parents=True)
        self.assertTrue(any(".agents/skills" in n for n in self.run_check()["notes"]))


if __name__ == "__main__":
    unittest.main()
