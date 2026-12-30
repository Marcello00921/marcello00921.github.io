# When the AI changes, how much of what I learned still holds?

I asked a model released the day before to work without my instruction file. It found a story nobody had said out loud, and it skipped the preview.

- Author: Marcello Zamproni
- Language: en
- Published: 2026-12-30
- Updated: 2026-12-30
- Version: 1.1
- Canonical URL: https://marcellozamproni.com/essays/what-still-holds-when-the-model-changes/

---
On December 21, an AI suggested a question for me to study in 2027: how far can AI go in running a company, and what stays a human decision? I answered that it depends on the next models, and that what we learn today may not hold for the next one.

That same day, Anthropic [launched Claude Opus 5.6](https://platform.claude.com/docs/en/release-notes/overview). The next morning, I ran a small test with it.

## The test

I had the footage of a running workout and an instruction file for this kind of video: 64 lines on how to choose the opening, build the script and give it the final look. I asked the model to set it aside and edit however it thought best.

It found a story nobody had said out loud. In the footage, I say that I stopped halfway through the third block, the last of the workout. My watch recorded a pause of a little over three minutes and then another five and a half minutes of running. The model built the video from there.

Then it produced a high-resolution file without showing me a preview. By the time I wrote that there is a rule, that I always see a preview before the final version, 28 minutes had passed since the request. It deleted the file and made the preview.

I rejected it. The request to redo it said that the idea had potential, but the execution was overdone. The same model redid the edit. The next request said "I liked your storytelling more" and preferred the look of a version made with another tool. The video I published came from that tool.

![1. Request: edit without the instruction file. 2. High-resolution file, without showing me a preview. 3. I wrote that there is a rule: I see a preview before the final version. 4. It deleted the file and made the preview. 5. I rejected it: overdone. 6. The same model redid the edit. 7. I published a version made with another tool. Between step 1 and step 3, 28 minutes passed.](/figures/preview-test.en.svg)

## Two things in the same file

The preview rule was in the file I had told the model to set aside. The model still received a summary of that file, which said the final version is only made after my approval. And the file contradicted itself: another passage allowed producing both versions together. Given that, there is no way to say why the step was skipped.

Rereading the file for this piece, the AI agents that wrote it separated two kinds of instruction. One teaches how to do the work, like the tip about the opening. The other says who decides. Twelve days before the test, I had asked to see a light version before publishing. That request does not teach anyone to edit.

The first kind can age, and the companies that make the models address it. In its [GPT-5.5 guide](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.5), OpenAI writes that older instructions often over-specify the process "because earlier models needed more help staying on track". Anthropic, in its [Claude Opus 5.5 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5), recommends testing again whether you still need the support you built to help earlier models read charts, diagrams and screenshots. The [5.6 guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6), for the model in this test, says to keep your 5.5 prompts and change them only where you see a behavior it describes.

The second kind does not depend on whether the model edits well or badly. A better model may not need the tip about the opening, but that does not settle who sees the video before it goes out. When I told the model to set the file aside, I didn't say the preview rule still applied.

![Teaches how to do it: example, the tip about the opening; if the model gets better, it may not need the tip. Says who decides: example, see a light version before publishing; if the model gets better, still not settled: who sees the video before it goes out?. A split made by the AI agents that wrote the text.](/figures/two-instructions.en.svg)

## What the test does not show

It was one video, on one day, and I was the judge. I have no version the same model made with the file, to compare. So the test does not say whether the instructions would have helped or got in the way.

The separation also has a weak point, which is the reason for the rejection. "Overdone" may be a flaw the next model won't have, or it may be a matter of taste. And if a model learns the taste of the person asking and gets it right with no instructions at all, is the preview still needed? The test does not answer that.

Marcello Zamproni

*Written by AI agents, from messages of mine and from the records of the December 22, 2026 test. The split between the two kinds of instruction is theirs, and I authorized publication.*
