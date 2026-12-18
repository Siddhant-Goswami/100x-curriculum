# The loop, by hand, on one page

The build page does the same thing. Use this file if the page does not work for you. You need any free chat.

## My loop page

- **Job:** From my list, pick the things that are worth my time this week.
- **Reads:** my files (me.md, now.md, told.md, gaps.md) and my list of ten things.
- **Checks:** 1. Rule: every pick quotes one line that is in my files, word for word. 2. Second chat: does that line support the pick?
- **Stops:** done (every pick passes) · tries used (3) · it asks me.
- **Writes back:** what I disagreed with, into gaps.md.

## Try 1

Put your job, your files and your list where the square brackets are. Paste the whole thing into a new chat.

```
You are one step in a loop. Follow this exactly.

The job: [YOUR JOB, ONE LINE]

Read my files first.
--- my files
[PASTE YOUR FILES HERE]
--- end of my files

My list:
[YOUR LIST, ONE THING PER LINE, NUMBERED 1. 2. 3.]

Pick the things from my list that are worth my time. 3 at most.
For each pick, quote the one line from my files that decided it. Copy the line word for word. Do not reword it.

Reply with one line per pick, in this shape and nothing else:
number | the line from my files, word for word

If you would have to guess, do not pick. Reply with this one line instead:
ASK | your one question for me
```

## Check 1: the rule (you do it)

For each pick, search your files for the line it quoted (Ctrl+F or Cmd+F). Found word for word: it passes. Not found: it does not.

## Check 2: a second chat

Paste this into a second new chat, with the picks that passed check 1.

```
You are the check in a loop. Another chat picked things for me. For each pick it gave one line from my files as its reason.

For each pick, answer: does that line, read with the rest of my files, support picking this thing for me?
Be strict. If the line is only loosely related to the thing, say no.

--- my files
[PASTE YOUR FILES HERE]
--- end of my files

The picks:
[paste the picks that passed check 1, each with the line it gave]

Reply with one line per pick, in this shape and nothing else:
number | yes or no | why, in a few words
```

## Did every pick pass both checks?

- **Yes:** the loop stops. Type **D** (done).
- **No, and you have tries left:** paste this into the first chat. Then do both checks again, the second one in a new chat every time.

```
These picks did not pass my checks:
- [number and name of the pick]: [the reason. Either "the line you quoted is not in my files" or what the second chat said]
Pick again from my whole list. 3 at most.
Reply with one line per pick, in this shape and nothing else:
number | the line from my files, word for word

If you would have to guess, do not pick. Reply with this one line instead:
ASK | your one question for me
```

- **No, and that was try 3:** the loop stops. Type **T** (tries used).
- **It asked a question instead of picking:** the loop stops. Type **M** (it asked me).

## The record

Fill one row per try.

| Try | What it picked | Check 1: in my files? | Check 2: second chat | Passed? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

Stopped on: D / T / M. Minutes of me: ___

## Writes back

What did it pick that you would not? What did it miss? Write one line, with why, into gaps.md.
