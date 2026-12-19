# Your agent, by hand, on one page

The build page does the same thing. Use this file if the page does not work for you. You need any free chat (ChatGPT, Claude, Gemini).

## My agent: goal, verification, stop condition

Agent = LLM + harness, in a loop. A loop = a goal, verification criteria and a stop condition.

Fill this in first. It is the whole agent.

- **Goal:** From one ___, write the ___ I would send.
- **Context:** my files (who I am, who reads the work, how I judge this task), gaps.md, and one input.
- **Verification criteria:**
  - By rule (I can verify it myself, the same way every time): for example, at most 120 words.
  - By judgment (a yes or no question for a second chat, where yes means good): for example, does it give one next step?
- **Stop condition:** done (it passes verification) · tries used (3) · it asks me (human in the loop).
- **Self-improving:** what was missing goes into gaps.md, or becomes a new criterion.

## Step 1: ask once, with nothing

Paste only this into a new chat. Read the answer. Would you hand it over as it is? Write down the first thing you would fix.

```
The goal: [YOUR GOAL, ONE LINE]

--- the input
[PASTE THE INPUT]
--- end of the input

Reply with the finished work and nothing else. No note before it or after it.
```

## Step 2: try 1 of the loop

Paste this into a new chat.

```
You are one step in a loop. Follow this exactly.

The goal: [YOUR GOAL, ONE LINE]

Read my files first.
--- my files
[PASTE YOUR FILES]
--- end of my files
--- gaps.md (what a run got wrong before, and why)
[PASTE gaps.md, OR WRITE: nothing yet]
--- end of gaps.md

What to work on this time:
--- the input
[PASTE THE INPUT]
--- end of the input

Your work will be verified. It has to pass all of these criteria:
- a rule: [YOUR RULE]
- a second reader has to say yes to: [YOUR QUESTION]

Reply with the finished work and nothing else. No note before it or after it.

If you would have to guess something only I know, do not do the work. Reply with this one line instead:
ASK | your one question for me
```

If it replies with `ASK | ...`, the loop stops. That is **M** (it asked me). Write its question and your answer into gaps.md, and start step 2 again.

## Step 3: verification

**The rule: you do it.** Count the words, or search for the words. Pass or fail.

**The second chat.** Paste this into a second chat. Open a new one every time.

```
You are the verification step in a loop. Another chat did a job for me. You have not seen that chat. Judge the work. Do not redo it.

The goal: [YOUR GOAL, ONE LINE]

--- my files
[PASTE YOUR FILES]
--- end of my files

--- the input
[PASTE THE INPUT]
--- end of the input

--- the work
[PASTE THE WORK FROM THE FIRST CHAT]
--- end of the work

Answer each question about the work. Be strict. If you are not sure, say no.
1. [YOUR QUESTION]

Reply with one line per question, in this shape and nothing else:
number | yes or no | why, in a few words
```

## Step 4: did it pass verification?

- **Yes:** the loop stops. That is **D** (done).
- **No, and you have tries left:** paste this into the first chat. Then do step 3 again.

```
Your work did not pass verification:
- [the rule, or the question]: [the reason: what the rule found, or what the second chat said]
Do the job again and fix what failed.
Reply with the finished work and nothing else. No note before it or after it.
```

- **No, and that was try 3:** the loop stops. That is **T** (tries used). The limit did its job.

## Step 5: you judge it

Read the work. Would you use it as it is? No verification can do this part.

If you would change it, paste this into a new chat. It proposes. You decide what to keep.

```
You are the step that improves a loop. A loop did a job for me. I read its work and I would not use it as it is.

The goal: [YOUR GOAL, ONE LINE]

--- my files
[PASTE YOUR FILES]
--- end of my files

The verification criteria the loop had:
- [YOUR CHECKS]

--- the work
[PASTE THE WORK]
--- end of the work

What I would change, and why: [ONE OR TWO LINES. SAY THE REASON.]

Say what was missing. Use only these two shapes, one line each, one of each at most:
GAP | one line for gaps.md
CHECK | one yes or no question

The GAP line is a fact about me, my reader or this job that my files did not say, written the way I would write it in my own notes.
The CHECK is a question a second reader can answer only by reading the work next to my files. Ask it in the positive, so a plain yes means good.
Write a GAP when the loop did not know something. Write a CHECK when nobody checked for it. Often it is both.
Nothing else.
```

Add the GAP line you keep to gaps.md. Add the CHECK you keep to your agent page.

## Step 6: run it again, on a new input

The same input is the answer key. A new input is the real test.

## The record

| Run | Input | Stopped on (D / T / M) | Tries | Would I use it as it is? | What I wrote back |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
