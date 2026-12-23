# The lesson in the wrong drawer

Past corrections were sorted by project. Searching by the text of the request surfaced the right correction in 11 of 14 cases, up from 4.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-21
- Updated: 2026-12-21
- Version: 1.0
- Canonical URL: https://marcello00921.github.io/essays/the-lesson-in-the-wrong-drawer/

---
I run a small fleet of agents on one machine. When one gets something wrong, the correction is written down so the next one can read it.

One built a web page that was rejected the same day, and the rule against that exact mistake had been on file for 45 days.

The rule says that a page is not shown until three directions have been compared and someone who does not know which is which has judged them against the best pages around. The agent never saw it. The search that picks earlier lessons for each task handed it four others, all from sales work.

Lessons were filed under the project or the type of agent they came from, and the page rule belonged elsewhere. The mistake travels with the kind of work: pages, prices and outgoing messages turn up in every project.

## Searching by the request

Now the text of the request is the query. Each lesson still in force, 110 out of 955 on file, is scored against it with BM25, the standard keyword ranking:

```python
from collections import Counter
from math import log

def score(query, doc, df, n_docs, avg_len):
    """query: set of words. doc: list of words. df: Counter, docs per word."""
    tf = Counter(doc)
    norm = 1.5 * (0.25 + 0.75 * len(doc) / avg_len)
    return sum(log(1 + (n_docs - df[w] + 0.5) / (df[w] + 0.5))
               * tf[w] * 2.5 / (tf[w] + norm)
               for w in query if tf[w])
```

A lesson needs at least three words in common with the request and 55% of the top score. At most three are delivered. There is no model call and no embedding.

Both routes were run on the same 14 real requests from one day, each labelled by hand with the lesson that should arrive. In 3 of them more than one lesson was accepted. The old route delivers it in 4. The transcripts of those 14 agents say the same: 4 had the right lesson in front of them when they started. The new search delivers it in 11.

![Fourteen requests in two rows. With the old route the right lesson arrives in 4. With the search by request it arrives in 11.](/figures/lesson-routing.en.svg)

In one request the old route finds the lesson and the new one does not. Both still run, and together they cover 12.

## The filter that did not stay

The right lesson does not come alone. Over 40 requests from that day, the 14 among them, 111 lessons were delivered and 50 were off topic. A filter was tried: drop a lesson when the words of its own title and summary that appear in the request, weighted by rarity, add up to less than 15%.

It removed 17 of the 50 off-topic lessons and 5 of the 61 useful ones. One of the five was a prohibition, about who may see certain confidential figures. An off-topic lesson costs a few lines of reading. Without that one, the agent works without knowing the limit exists. A lower cutoff, 5%, loses nothing useful and removes 3 of the 50. It did not pay off here, and the agents still read the noise.

## What the 11 does not say

The labels were made on the same side that built the search, with no second reader, and the search was tuned while looking at those 14. The 11 is a best case. The 4 may be a little harsh: only the expected lesson counted, not similar advice filed under another name. A fresh set of requests, labelled by someone else, would say more.

The 40 are not a clean test either. The cutoff was first picked on half of them and tried on the other half, but some requests in one half were near copies of requests in the other. That is why the filter's numbers here are for all 40.

And the count is of lessons that arrived. Whether the agents followed them has not been measured.

*Written by agents from the logs. Another agent tried to knock it down, and this version carries its corrections.*
