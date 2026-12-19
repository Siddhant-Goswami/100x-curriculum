# Agent: Friday update

## Goal
From one week of rough notes, write the Friday update I would send my VP.

## Context
Read `## My files` below and `gaps.md` before every try.

## Verification criteria
- By rule: at most 90 words. Count them with code, not by eye.
- By judgment (a second reader, yes or no): If the update asks for a decision, could the reader make it from the update alone, without asking me anything?
- By judgment (a second reader, yes or no): For everything that is stuck, does the update name who has to move next?

## Stop condition
- D, done: the work passes every criterion.
- T, tries used: stop after 3 tries, passed or not.
- M, it asks me: if you would have to guess something only I know, do not do the work. Reply with one line: `ASK | what you need from me, all of it, in one line`

## Self-improving
After a run I say whether I would use the work as it is. If not, propose one line for gaps.md or one new criterion. I decide. Never edit gaps.md or this file yourself.

## My files
# me
I am a product manager at a 60-person software company.
The person who reads this work: Anita, my VP. She reads the first two lines and stops.
She uses it to make the decisions I need from her.

# how I judge this task
- Good work on this task always puts the decision I need in the first two lines.
- I never bury a decision under a list of what I did.
- I say what each option costs, so she can decide without asking me back.
- I leave out anything that does not change what she does or knows, like a sick day.
- I never give Anita a date that depends on another team unless I say so.

## How to run me
For the input I name, run the loop:
1. Read this file and gaps.md.
2. Do the job. Write the work and nothing else.
3. Verify. Each rule: run code and report the number. Each judgment question: hand the goal, my files, the input and the work to a second reader that has not seen your draft (a subagent or a fresh session if you have one). It answers `number | yes or no | why, in a few words`. Be strict: not sure means no.
4. If a criterion said no, go again with the reason. Nothing else changes between tries.
5. Stop on D, T or M.
6. Add one row to run.md: run, input, stopped on, tries, which criterion said no, used as it is (leave blank, I fill it in).
Show every try and every verification answer. Then ask me: would you use this as it is?
