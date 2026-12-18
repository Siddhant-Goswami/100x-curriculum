#!/usr/bin/env node
/* Writes the plain files for Lecture 1 from the same code the page runs, so the words never drift apart:
     c8/module-3/lecture-01-write-any-job-as-a-loop/files/loop-page.md        a blank loop page
     .../files/loop-page.example.md   the instructor's, filled in
     .../files/example-my-files.md, example-my-list.md
     .../files/loop-by-hand.md        the whole loop on one page, for anyone the build page fails for
   node build_files.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIR = path.resolve(HERE, '../../../c8/module-3/lecture-01-write-any-job-as-a-loop');
const require = createRequire(import.meta.url), Loop = require(path.join(DIR, 'assets/loop-core.js')), EX = require(path.join(DIR, 'assets/example.js'));
const out = (n, t) => { fs.mkdirSync(path.join(DIR, 'files'), { recursive: true }); fs.writeFileSync(path.join(DIR, 'files', n), t); console.log('wrote', n, t.length); };
const blank = { job: '(one line: what the loop does)', about: '(paste me.md, now.md, told.md and gaps.md here)', list: '(ten things, one per line)', most: 3, rule: true, second: true, tries: 3 };
out('loop-page.md', Loop.pageMd(blank).replace('1. (ten things, one per line)', '(ten things, one per line)'));
out('loop-page.example.md', Loop.pageMd(EX));
out('example-my-files.md', EX.about + '\n');
out('example-my-list.md', EX.list + '\n');
const MINE = { ...blank, job: '[YOUR JOB, ONE LINE]', about: '[PASTE YOUR FILES HERE]', list: '[YOUR LIST, ONE THING PER LINE]' };
const fence = t => '```\n' + t.trim() + '\n```';
const again = Loop.againPrompt(MINE, { picks: [{ i: 0, ok: false, rule: false }] }).replace(/- 1\. .*\n/, '- [number and name of the pick]: [the reason. Either "the line you quoted is not in my files" or what the second chat said]\n');
const judge = Loop.judgePrompt(MINE, [{ i: 0, line: '' }]).replace(/1\. .*\n   the line it gave: ""/, '[paste the picks that passed check 1, each with the line it gave]');
out('loop-by-hand.md', `# The loop, by hand, on one page

The build page does the same thing. Use this file if the page does not work for you. You need any free chat.

## My loop page

- **Job:** From my list, pick the things that are worth my time this week.
- **Reads:** my files (me.md, now.md, told.md, gaps.md) and my list of ten things.
- **Checks:** 1. Rule: every pick quotes one line that is in my files, word for word. 2. Second chat: does that line support the pick?
- **Stops:** done (every pick passes) · tries used (3) · it asks me.
- **Writes back:** what I disagreed with, into gaps.md.

## Try 1

Put your job, your files and your list where the square brackets are. Paste the whole thing into a new chat.

${fence(Loop.askPrompt(MINE).replace(/1\. \[YOUR LIST, ONE THING PER LINE\]/, '[YOUR LIST, ONE THING PER LINE, NUMBERED 1. 2. 3.]'))}

## Check 1: the rule (you do it)

For each pick, search your files for the line it quoted (Ctrl+F or Cmd+F). Found word for word: it passes. Not found: it does not.

## Check 2: a second chat

Paste this into a second new chat, with the picks that passed check 1.

${fence(judge)}

## Did every pick pass both checks?

- **Yes:** the loop stops. Type **D** (done).
- **No, and you have tries left:** paste this into the first chat. Then do both checks again, the second one in a new chat every time.

${fence(again)}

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
`);
