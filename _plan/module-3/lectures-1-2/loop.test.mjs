#!/usr/bin/env node
/* Tests for the Lecture 1 loop (assets/loop-core.js) and the server's message check.   node loop.test.mjs */
import assert from 'node:assert/strict'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..'), A = path.join(ROOT, 'c8/module-3/lecture-01-write-any-job-as-a-loop/assets');
const require = createRequire(import.meta.url), L = require(path.join(A, 'loop-core.js')), EX = require(path.join(A, 'example.js'));
const { cleanMessages } = await import(path.join(ROOT, 'api/loop.mjs'));
const LINE = 'Time I have each day: 20 minutes to read.', LINE2 = 'Say it the shortest, simplest way. I do not read long answers.';

// the rule
assert.equal(L.inFiles(EX.about, LINE), true);
assert.equal(L.inFiles(EX.about, '"time i have each day — 20 minutes to read"'), true, 'capitals and punctuation do not count');
assert.equal(L.inFiles(EX.about, 'I have twenty minutes a day to read'), false, 'a reworded line fails');
assert.equal(L.inFiles(EX.about, 'I save'), false, 'two words are not a line');
assert.equal(L.listOf('1. a\n- b\n\n• c\n4) d').join(), 'a,b,c,d');

// replies as chats really write them
let g = L.parsePicks('Here you go:\n\n| # | line |\n|---|---|\n| 3 | ' + LINE + ' |\n| **5** | "' + LINE2 + '" |\n\nHope that helps!', 10);
assert.deepEqual(g.picks.map(p => p.i), [2, 4]); assert.equal(g.picks[0].line, LINE.replace(/\.$/, '')); assert.equal(g.ask, null);
g = L.parsePicks('- 2 | a line here\n- 2 | again\n12 | out of range\n7. no pipe here', 10); assert.deepEqual(g.picks.map(p => p.i), [1]);
g = L.parsePicks('ASK | Which week do you mean?', 10); assert.equal(g.ask, 'Which week do you mean?'); assert.equal(g.picks.length, 0);
g = L.parsePicks('**ASK** | What is your goal', 10); assert.equal(g.ask, 'What is your goal');
assert.equal(L.parsePicks('I think number 3 is great.', 10).picks.length, 0);
let j = L.parseJudge('3 | Yes | fits\n| 5 | **no** | too loose |', [2, 4, 6]);
assert.equal(j.verdicts[2].yes, true); assert.equal(j.verdicts[4].yes, false); assert.equal(j.verdicts[4].why, 'too loose'); assert.deepEqual(j.missing, [6]);

// the loop: scripted chats
const script = replies => { const sent = []; return { sent, io: { say: async m => { sent.push(m); return replies.shift(); } } }; };
let s = script(['3 | made up line that is not there\n5 | ' + LINE, '5 | no | loose', '5 | ' + LINE2, '5 | yes | ok']);
let r = await L.run(EX, s.io);
assert.equal(r.stop, 'D'); assert.equal(r.tries, 2); assert.equal(r.chats, 4);
assert.equal(s.sent[0].fresh, true); assert.equal(s.sent[2].chat, 'do'); assert.equal(s.sent[2].fresh, false);
assert.match(s.sent[2].prompt, /3\. .*: the line you quoted is not in my files/); assert.match(s.sent[2].prompt, /5\. .*a second reader said.*loose/);
assert.deepEqual(s.sent[1].want, [4], 'only picks that passed the rule go to the second chat');
assert.match(r.record.at(-1), /^stopped  done/);
s = script(['1 | nope nope nope nope', '1 | nope nope nope nope', '1 | nope nope nope nope']); r = await L.run(EX, s.io);
assert.equal(r.stop, 'T'); assert.equal(r.tries, 3); assert.equal(r.chats, 3, 'no second chat when the rule fails every pick');
s = script(['ASK | Which topic?']); r = await L.run(EX, s.io); assert.equal(r.stop, 'M'); assert.equal(r.question, 'Which topic?');
s = script(['no idea', '5 | ' + LINE, '5 | yes']); r = await L.run(EX, s.io); assert.equal(r.stop, 'D'); assert.match(s.sent[1].prompt, /not in the shape/);
s = script(['5 | ' + LINE, 'garbage']); r = await L.run({ ...EX, tries: 1 }, s.io); assert.equal(r.stop, 'T', 'no answer from the second chat is a no');
s = script(['5 | ' + LINE]); r = await L.run({ ...EX, second: false }, s.io); assert.equal(r.stop, 'D'); assert.equal(r.chats, 1);

// the page a learner keeps, and no long dashes anywhere a learner reads
const page = L.pageMd({ ...EX, gap: 'It missed: x. Why: y' }); assert.match(page, /## Writes back[\s\S]*It missed: x/); assert.match(page, /after 3 tries/);
for (const t of [page, L.askPrompt(EX), L.judgePrompt(EX, [{ i: 0, line: 'x' }]), L.againPrompt(EX, { picks: [] })]) assert.ok(!/[—–]/.test(t));

// the server only forwards plain chat messages
assert.equal(cleanMessages([{ role: 'user', content: 'hi' }]).length, 1);
assert.equal(cleanMessages([{ role: 'system', content: 'x' }]), null); assert.equal(cleanMessages([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }]), null);
assert.equal(cleanMessages([{ role: 'user', content: 'x'.repeat(24001) }]), null); assert.equal(cleanMessages([]), null);
console.log('loop: all tests pass');
