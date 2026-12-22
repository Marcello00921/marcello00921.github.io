#!/usr/bin/env python3
"""Tell which instruction files Claude Code would load from a directory, and why AGENTS.md is skipped.

Usage: python agents_md_check.py [directory] [--version X.Y.Z]

Reads file names, the @AGENTS.md import line and the "Project instructions" setting.
Prints paths and verdicts only, never file content. Standard library, no network.
Rules: https://code.claude.com/docs/en/memory#agents-md (checked 22 Dec 2026).
Not covered: managed settings, --settings files, claudeMdExcludes, a disabled built-in plugin.
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

MIN_VERSION = (2, 1, 277)
CLAUDE_NAMES = ("CLAUDE.md", ".claude/CLAUDE.md", "CLAUDE.local.md")
AGENTS_NAMES = ("AGENTS.md", ".claude/AGENTS.md")
PLUGIN_IDS = ("cc-plugin-agents-md@builtin", "agents-md@builtin")
IMPORT = re.compile(r"(?<![\w`])@(?:\./|\.\./)*(?:\.claude/)?AGENTS\.md\b")


def config_dir(home):
    return Path(os.environ.get("CLAUDE_CONFIG_DIR") or home / ".claude")


def setting(conf):
    """Value of "Project instructions" in user settings, or the default."""
    try:
        data = json.loads((conf / "settings.json").read_text(encoding="utf-8-sig"))
        for plugin in PLUGIN_IDS:
            value = data.get("pluginConfigs", {}).get(plugin, {}).get("options", {}).get("instructionFiles")
            if value:
                return value
    except FileNotFoundError:
        pass
    except (OSError, ValueError, AttributeError) as error:
        print(f"warning: could not read settings.json ({type(error).__name__}); assuming the default", file=sys.stderr)
    return "claude-md-or-agents-md"


def imports_agents(path):
    """True if the file is a link to AGENTS.md or has an @AGENTS.md import outside code blocks."""
    if path.resolve().name == "AGENTS.md":
        return True
    text = path.read_text(encoding="utf-8", errors="replace")
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    return bool(IMPORT.search(re.sub(r"`[^`\n]*`", "", text)))


def check(start, home, version=None, top=None):
    """`top` stops the walk at that directory (used by the tests); None walks to the filesystem root."""
    start, home = Path(start).resolve(), Path(home).resolve()
    conf = config_dir(home).resolve()
    user_files = {conf / "CLAUDE.md"}
    claude, agents, skills = [], [], []
    folders = [start, *start.parents]
    if top and Path(top).resolve() in folders:
        folders = folders[:folders.index(Path(top).resolve()) + 1]
    for folder in folders:
        for names, found in ((CLAUDE_NAMES, claude), (AGENTS_NAMES, agents)):
            for name in names:
                path = folder / name
                # the user-level ~/.claude/CLAUDE.md does not count against AGENTS.md
                if path.is_file() and path.resolve() not in user_files:
                    found.append(path)
        if (folder / ".agents" / "skills").is_dir():
            skills.append(folder / ".agents" / "skills")
    mode = setting(conf)
    importing = [p for p in claude if imports_agents(p)]
    notes = []
    if not agents:
        code, verdict = 2, "No AGENTS.md in this directory or above it."
    elif mode == "managed-only":
        code, verdict = 1, 'NOT READ: "Project instructions" is set to managed-only.'
    elif importing:
        code, verdict = 0, "READ: a CLAUDE.md imports or links AGENTS.md."
    elif version and version < MIN_VERSION:
        code, verdict = 1, "NOT READ: Claude Code older than 2.1.277. Update, or add @AGENTS.md to a CLAUDE.md."
    elif mode == "claude-md":
        code, verdict = 1, 'NOT READ: "Project instructions" is set to claude-md.'
    elif mode == "claude-md-and-agents-md":
        code, verdict = 0, "READ: the setting loads CLAUDE.md and AGENTS.md together."
    elif claude:
        code, verdict = 1, "NOT READ: the files marked 'shadows' below take its place."
        notes.append('Fix one: set "Project instructions" to claude-md-and-agents-md in /config,')
        notes.append("or add a line with @AGENTS.md to your CLAUDE.md, or remove the shadowing file.")
    else:
        code, verdict = 0, "READ: no CLAUDE.md, .claude/CLAUDE.md or CLAUDE.local.md here or above."
    if version is None:
        notes.append("Claude Code version unknown: AGENTS.md needs 2.1.277 or later.")
    if skills:
        notes.append(".agents/skills/ is not read by Claude Code (issue #31005); link each skill into .claude/skills/.")
    return {"code": code, "verdict": verdict, "mode": mode, "claude": claude, "agents": agents,
            "skills": skills, "notes": notes}


def parse_version(text):
    match = re.search(r"(\d+)\.(\d+)\.(\d+)", text or "")
    return tuple(map(int, match.groups())) if match else None


def installed_version():
    try:
        done = subprocess.run("claude --version", shell=True, capture_output=True, text=True, timeout=20)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return parse_version(done.stdout) if done.returncode == 0 else None


def main(argv=None):
    parser = argparse.ArgumentParser(description="Which instruction files would Claude Code load?")
    parser.add_argument("directory", nargs="?", default=".")
    parser.add_argument("--version", help="Claude Code version, if `claude --version` is not available")
    args = parser.parse_args(argv)
    if not Path(args.directory).is_dir():
        print(f"not a directory: {args.directory}", file=sys.stderr)
        return 3
    version = parse_version(args.version) if args.version else installed_version()
    result = check(args.directory, Path.home(), version)
    print(result["verdict"])
    print(f"setting: {result['mode']}")
    shadow = "shadows" if result["code"] == 1 and result["mode"] == "claude-md-or-agents-md" else "found  "
    for path in result["claude"]:
        print(f"  {shadow}  {path}")
    for path in result["agents"]:
        print(f"  agents   {path}")
    for path in result["skills"]:
        print(f"  skills   {path}")
    for note in result["notes"]:
        print(note)
    return result["code"]


if __name__ == "__main__":
    sys.exit(main())
