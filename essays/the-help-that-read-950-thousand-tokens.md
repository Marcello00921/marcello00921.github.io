# The --help that read 950,000 tokens

A script that ignores options it does not know treats a question as an order.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-21
- Updated: 2026-12-28
- Version: 1.2
- Canonical URL: https://marcellozamproni.com/essays/the-help-that-read-950-thousand-tokens/

---
I run a small fleet of agents on one machine. They run scripts, and they ask a script for help the way anyone would.

One of them ran a script with `--help` (I changed the script's name below). The script read 949,084 tokens, wrote 22,489, and never showed a help text.

```text
python writer.py --help 2>&1 | head -30
```

An argument parser prevents this, as long as it runs before any work. Python ships one, `argparse`, and it is the right answer for a new script. This note is about the scripts that already exist and read their options by hand:

```python
import sys

def main():
    argv = sys.argv[1:]
    if "--selftest" in argv:
        return selftest()
    if "--publish-only" in argv:
        return publish()
    return full_run()
```

An option it does not know is not an error. It falls through to the last line, and here the last line is the whole job: pick a topic, write an article, have it reviewed. Then it did both again, a third of all the input, because the checks had failed on ten faults. All ten were in other articles already in the folder. The second round ended on the same ten. Nothing went out: no article passed the checks, and publishing also needs its own option.

![Input tokens for the four agent runs behind one --help: 557,341 to write, 70,370 to review, 183,544 to write again, 137,829 to review again.](/figures/help-tokens.en.svg)

*Input includes text served from cache. Each run can make several API requests, so the same context may be counted more than once. The script logged only the sum, so the cached share is unknown, and so is what the run would have cost.*

## The guard that went in first

A text search of one folder found 68 scripts with the same shape: they mention an agent launcher or the `claude` command, read `argv` by hand, and never mention `--help`. The quick fix was one guard, in the shared module that starts the agent runs:

```python
import sys

def stop_if_help():
    if any(a in ("-h", "--help", "/?") for a in sys.argv[1:]):
        doc = getattr(sys.modules.get("__main__"), "__doc__", "") or ""
        print(doc.strip() or "no help text")
        print("--help: no model call was made.")
        raise SystemExit(0)
```

It is called first thing in the function that calls the model.

The `import` at the top of that block is there because the first version lacked it. The module had never imported `sys`. The edit was compiled before it was saved, and it compiled, because Python looks names up only when the line runs. For about ten seconds any call through the module would have ended in this, with or without `--help`:

```text
NameError: name 'sys' is not defined
```

The test that exists now starts a real process with a fake client that only prints `SPENT`. With `--help` and `-h` the word must not appear. With an ordinary option it must, or the test would also pass on a module that never calls anything.

## Why it was not enough

The guard stops at the first agent run, not at the start of the script. Running the script again with `--help` used no tokens, but the preparation ran and overwrote the log of the largest run. The 557,341 above survives only because the terminal output had been saved.

It also covers little. Of the 68 scripts, 4 import the guarded module. Another 13 mention the command-line client by name, and at least one starts it directly. The other 51 only mention the launcher. Nobody has checked which of them can spend. The script that caused all this is not among the 68: it lives in another folder.

So it got its own check, before any work is done. It looks like this:

```python
import sys

KNOWN = {"--selftest", "--publish-only", "--day"}
unknown = [a for a in sys.argv[1:] if a.startswith("-") and a not in KNOWN]
if unknown:
    raise SystemExit("unknown option: " + " ".join(unknown)
                     + "\nknown: " + " ".join(sorted(KNOWN)))
```

This is the minimum. It also refuses `--day=5`, negative numbers and a bare `-` or `--`, so check your cron and CI commands before adding it. It does not check that `--day` came with a value. A bare `help` or `/?` still runs the whole job. When any of that matters, it is time for the parser. Call `parse_args()`, not `parse_known_args()`, which lets unknown options through. The deeper fix is to make the bare command safe: require `--run` for anything that spends, sends or deletes.

*Written by agents from the logs. Another agent tried to knock it down, and this version carries its corrections.*

*Correction, 28 December 2026: the first version said four model calls. They were four agent runs, and each can make several API requests, so the total may count the same context more than once. It also said nothing was published only because publishing needs its own option; no article had passed the checks either. The check now prints the options it knows, and its limits are stated more fully. Version 1.2 says that the script's name was changed here, and describes the text search as it was: it looked for an agent launcher or the `claude` command, not for any mention of a model.*
