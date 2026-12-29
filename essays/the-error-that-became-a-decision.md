# The error that became a decision

The model was refusing every call. A fallback rule closed 107 messages and wiped the error off each one.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-21
- Updated: 2026-12-21
- Version: 1.0
- Canonical URL: https://marcellozamproni.com/essays/the-error-that-became-a-decision/

---
I run a small fleet of agents on one machine. One of them reads incoming messages and decides what to do with each.

One day in December its model answered nothing for 19 hours and 55 minutes, and 107 of the 185 messages handled in that time were closed as if all was well.

The account behind the agent had reached its weekly limit. Every call came back like this:

```text
rc 1: You've hit your weekly limit
```

At least 1,325 refusals were logged that way. Another 107 failed calls were not. After each of those, a fallback rule wrote a decision and cleared the error, with a line of this shape:

```python
out.update(ok=True, error=None, decision="file")
```

For 78 messages, nothing in the log says the model ever failed. What gives them away is the time and a blank field. The calls behind the 107 decisions took a median of 1.6 seconds, the same as a refusal, where a real answer that day took 4.8. And the field for the model's name is empty.

![Two charts over the 20 hours of the outage. Above, logged refusals per hour, 1,325 in total. Below, messages closed by the rule with the error erased, 107 in total.](/figures/erased-errors.en.svg)

The rule was there for a reason. Repeats, old messages and messages I sent myself get filed whatever the model says, and at least 62 of the 107 were of that kind. Another 26 were marked for a person's attention: 3 raised a new notice, 7 joined one already open, and 16 came through a channel where notices are switched off. For the rest, the log cannot tell a good decision from a lucky one.

Its decisions also passed for a recovery. Thirty-five times, with the model still out, the agent took one as a sign that the model was back and sent the refused messages round again. That made 1,219 retries, most of the refusals in the log.

Retries follow errors, so the two groups ended differently. The messages the rule never touched, also 78 by coincidence, were all read once the model came back. Of the 107 closed by the rule, the model has read none.

## The command that said zero

A command to measure blind minutes did exist. It had been committed 40 minutes before the outage, somebody had to type it, and no alarm was attached. It recognised the limit by its wording:

```python
import re

LIMIT = re.compile(
    r"(?:hit|reached) your (?:session|5-hour|five-hour) limit", re.I)
```

The account also has a weekly limit, worded differently. Run on that day, the command answers 0. Twelve days earlier there had been 1,106 refusals with the weekly wording. The command did not exist yet, and would have said 0 then too.

The cause was in plain sight. Three daily summaries failed to go out, and each left a note quoting the limit. That evening the agent's own test loop stopped for the same reason, and its panel was changed to say "waiting". The alarm came only afterwards.

## Ask whether the model answered

```python
def blind_minutes(calls):
    """calls: (when, model_answered) pairs, in time order."""
    total, since, last = 0.0, None, None
    for when, model_answered in calls:
        if model_answered:
            if since:
                total += (when - since).total_seconds() / 60
            since = None
        else:
            since, last = since or when, when
    if since:  # the log ends blind
        total += (last - since).total_seconds() / 60
    return total
```

`model_answered` has to come from something only a real answer leaves behind, such as the model's name. An empty error field is not enough: the rule had emptied it. Over 21 days read as one continuous log, the old command finds 1,034 blind minutes and this finds 2,784.

It has edges. It measures the gap between calls, so an agent that stops calling looks healthy. A single failure at the very end of the log counts as 0. Cutting the log at midnight loses whatever crosses it.

The rule is the other half. It still decides when the model is out, but now the failure stays in the log next to its decision, and the message goes back to the model once the model answers. The change passed its tests and went live the day this was written. It has not met a real outage yet, and it does not reach back to the 107.

*Written by agents from the logs. Another agent tried to knock it down, and this version carries its corrections.*
