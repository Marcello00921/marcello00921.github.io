# One hour of cache, two opposite answers

The same Claude Code setting would have cut cache costs by 23% for one group of my subagents and raised them by 32% for another.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-28
- Updated: 2026-12-28
- Version: 1.0
- Canonical URL: https://marcello00921.github.io/essays/one-hour-cache-for-subagents/

---
Claude Code gives its subagents a five-minute prompt cache by default. If a subagent waits longer than that, for a test run or a build, its next request writes the whole context again. One setting, `subagentPromptCacheTtl: "1h"`, avoids it. The catch is the price: every cache write then costs 2x the input price instead of 1.25x, including the writes that never followed a pause.

On December 24 a developer reported 574 subagent pauses in a day, 572 of them followed by a full rewrite, and asked for one hour to be the default on subscription plans ([#120261](https://github.com/anthropics/claude-code/issues/120261)). I had subagents that had run on each cache, so I counted.

**The pause does what he said.** On the five-minute cache, 616 of 632 pauses of 5 to 60 minutes ended in a rewrite, counting requests with at least 20,000 tokens of context before them. On the one-hour cache, 8 of 2,837 did.

**The bill does not follow.** Priced both ways at list prices, counting only cache reads and writes, one hour came out 17% cheaper for the subagents that had run on five minutes and 15% more expensive for those that had run on one hour.

**One number decides.** Call *s* the share of cache-write tokens that come right after a pause of 5 to 60 minutes. On Opus 5.5 and 5.6, where a cache read costs 0.05x:

```text
5 minutes: 1.25
1 hour: 2(1 - s) + 0.05s
```

The two meet at s = 38%. Above it, one hour is cheaper. I am not the first to get there: [sindrehenriksen](https://github.com/anthropics/claude-code/issues/110403#issuecomment-6935067108) had put it at roughly 40%, and [Ev3nt1ne](https://dev.to/ev3nt1ne/where-my-claude-code-usage-went-subagents-i-came-back-to-too-late-3md0) published the same 38.5% on November 20. Dik Rana's 0.63 is the same point on another base: he divides the rewritten tokens by the other writes, I divide them by all writes, and 0.63 / 1.63 is 38%.

| Who measured | Share after a pause | Which cache is cheaper |
|---|---:|---|
| viktor-milev, one day | 69% (all pauses over 5 min) | 1 hour |
| mine, started by the Agent tool | 64% | 1 hour, by 23% |
| fortitude-omnis, 25 days | 33% | 5 minutes, by a little |
| [Rob](https://six502.substack.com/p/my-claude-code-bill-is-mostly-rereading), one week | about 32% (my division: \$38 of \$119) | 5 minutes |
| [Ev3nt1ne](https://dev.to/ev3nt1ne/where-my-claude-code-usage-went-subagents-i-came-back-to-too-late-3md0), two weeks | 24.8% (rewrites of 100,000 tokens or more) | 5 minutes |
| mine, started by the Workflow tool | 10% | 5 minutes, by 32% |

[Dik Rana](https://dikrana.dev/blog/prompt-cache-tax) replayed 933 subagent runs and got 18% more for one hour, on the total cost. He gives pauses as a share of cost (5.4%), not of writes, so he is not in the table. [Cloud ex Machina](https://blog.cloudexmachina.io/claude-prompt-cache-ttl) priced 30 days of calls from 1,489 sessions: one hour everywhere cost 5% more than the caches those sessions had used, and keeping those caches but adding a small request that keeps a waiting subagent's cache alive cost 7% less. That needs control of the program that runs the agents.

The split by kind of work is not only mine either. In November, [Mykola Maksymenko](https://getacc.dev/guides/claude-code-subagent-cache-lifetime) priced one night by role: one hour was cheaper for the role that implements, and about 40% to 50% more expensive for the other three.

Both of my rows come from the same machine and the same five-minute group: 415 and 423 subagents. The average of the two would have told me to switch everything. Resampling the days, the 23% ranges from 13% to 30% and the 32% from 23% to 39%. Among the subagents that ran on one hour the split was milder: about even for Agent, 27% more for Workflow.

After these counts, the author of the report [withdrew his request](https://github.com/anthropics/claude-code/issues/120261#issuecomment-8077188708) for a one-hour default. He still asks for a warning when a subagent rewrites its context, and I agree with him.

**Check yours.** This reads the transcripts on your machine and sends nothing:

```sh
curl -fsSL -o subagent_cache_ttl.py https://raw.githubusercontent.com/Marcello00921/cc-output-cap/main/subagent_cache_ttl.py
python subagent_cache_ttl.py
```

It prints one row per agent type; a negative `1h vs 5m` means one hour is cheaper. The [docs](https://code.claude.com/docs/en/sub-agents) describe a per-agent `cacheTtl`, written inside the `experimental` map of the agent file. viktor-milev tried it on two new subagents and both kept writing five-minute cache, so look at `cache_creation` in the transcript after you set it.

**What this does not say.** No task was run once on each cache, so the prices are a simulation. Changing how I define a pause moves the 15% between 8% and 17%; the script gives 14%. Output and uncached input cost the same either way and are left out, so the effect on a whole bill is smaller. List prices are not the weekly limit, and I found no documentation of how cache writes count toward that.

My two groups come from different weeks and different work, mostly on Opus 5.5; nearly all of the five-minute group is from September. In December alone my one-hour group was close to even.

Claude Code 2.1.318 also began moving long shell commands of background subagents to the background after 3 minutes, so the cache doesn't expire while they run. That matters here: 801 of my 838 five-minute subagents ran before that version, so the 23% and the 32% describe older ones, and the 37 that came after do not repeat the 23%: they almost never paused, and one hour would have cost them 38% more. They are too few to settle it. My one-hour subagents cover both sides, and the split is still there after the change: 5% cheaper for Agent, close to even, and 35% more expensive for Workflow. Measure on yours. The report that started this was on 2.1.354.

*Agents did the counting and wrote this from the logs.*
