#!/usr/bin/env node
/* Tests for the Lecture 2 agent core and the parts of api/loop.mjs it leans on.   node _plan/module-3/lecture-02/agent.test.mjs */
import assert from 'node:assert/strict'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), require = createRequire(import.meta.url);
const G = require(path.join(ROOT, 'c8/module-3/lecture-02-build-a-small-agent/assets/agent-core.js'));
const ST = require(path.join(ROOT, 'c8/module-3/lecture-02-build-a-small-agent/assets/starters.js'));
const { cleanMessages, handle } = await import(path.join(ROOT, 'api/loop.mjs'));

const A = () => ({ name: 'Reply', goal: 'From one email, write the reply I would send.', files: 'I am the success lead. I never promise a date I do not control.', gaps: '', tries: 3, tools: { date: true, brain: false },
  checks: [{ kind: 'rule', type: 'max_words', value: '20' }, { kind: 'rule', type: 'not', value: 'hope this finds you' }, { kind: 'llm', q: 'Does it say sorry once?' }, { kind: 'llm', q: '' }, { kind: 'rule', type: 'max_words', value: '' }] });
/* a scripted chat: replies in order per chat */
function io(doReplies, checkReplies, seen) { let d = 0, c = 0; return { say: async m => { (seen || []).push(m); return m.chat === 'do' ? doReplies[d++] : checkReplies[c++]; }, tool: async n => n === 'date' ? 'Saturday 19 December 2026' : 'notes' }; }

/* rules */
assert.equal(G.cleanChecks(A().checks).length, 3, 'empty checks are dropped');
assert.equal(G.RULES.max_words.test('3', 'one two three'), null); assert.match(G.RULES.max_words.test('2', 'one two three'), /3 words/);
assert.equal(G.RULES.has.test('Next step', 'the next STEP: call'), null); assert.ok(G.RULES.has.test('next step', 'nothing'));
assert.ok(G.RULES.not.test('Game changer', 'a game-changer')); assert.equal(G.RULES.not.test('x y', 'abc'), null);
assert.equal(G.RULES.quotes.test('', 'She said "in a day or two" and left', 'told that it would come "in a day or two". It is now'), null);
assert.match(G.RULES.quotes.test('', 'She said "we will refund the full amount" ok', 'nothing like that'), /not in my files/);
assert.equal(G.RULES.quotes.test('', 'A "short" one', 'x'), null, 'short quotes are not checked');

/* reading replies */
assert.deepEqual(G.parseDo('ASK | Which invoice?', A()), { ask: 'Which invoice?' });
assert.deepEqual(G.parseDo('USE | date | today', A()), { use: 'date', arg: 'today' });
assert.ok(G.parseDo('USE | brain | harness', A()).out, 'a tool that is off is not a tool call');
assert.ok(G.parseDo('Hi Meera,\nASK | not a question\nmore\nlines', A()).out, 'ASK inside real work is work');
assert.deepEqual(G.parseJudge('1 | yes | ok\n**2** | No | too long\n3 | maybe | x', 2), { 0: { yes: true, why: 'ok' }, 1: { yes: false, why: 'too long' } });
assert.deepEqual(G.parsePropose('GAP | I never promise dates.\n- CHECK | Does it avoid a date\nextra'), { gap: 'I never promise dates.', check: 'Does it avoid a date?' });
assert.deepEqual(G.parseSuggest('Q | One?\n2. Q | Two?\nQ | Three?\nQ | Four?'), ['One?', 'Two?', 'Three?']);

/* the loop: done on try 1 */
let seen = [], r = await G.run(A(), 'the email', io(['Sorry. It is fixed.'], ['1 | yes | says sorry'], seen));
assert.equal(r.stop, 'D'); assert.equal(r.tries, 1); assert.equal(r.chats, 2); assert.equal(seen[1].fresh, true); assert.ok(r.checks.every(c => c.ok));
assert.match(seen[0].prompt, /by rule: at most 20 words/); assert.match(seen[0].prompt, /USE \| date \| today/); assert.doesNotMatch(seen[0].prompt, /USE \| brain/);
/* fails the rule, then the judge, then tries used; the reason goes back */
seen = []; r = await G.run(A(), 'the email', io([Array(30).fill('word').join(' '), 'Short one.', 'Short two.'], ['1 | yes | fine', '1 | no | never says sorry', '1 | no | still not'], seen));
assert.equal(r.stop, 'T'); assert.equal(r.tries, 3); assert.equal(r.history.length, 3);
const second = seen.filter(m => m.chat === 'do')[1].prompt; assert.match(second, /it has 30 words, the limit is 20/); assert.equal(seen.filter(m => m.chat === 'do')[1].fresh, false);
assert.match(seen.filter(m => m.chat === 'do')[2].prompt, /never says sorry/);
assert.ok(r.record.some(l => /tries used: 3 of 3/.test(l)));
/* it asks me */
r = await G.run(A(), 'the email', io(['ASK | Who is Meera?'], []));
assert.equal(r.stop, 'M'); assert.equal(r.question, 'Who is Meera?'); assert.equal(r.out, '');
/* a tool, decided by the LLM, then the work; and never more than TOOL_ROUNDS */
seen = []; r = await G.run(A(), 'the email', io(['USE | date | today', 'Sorry. Fixed by Monday.'], ['1 | yes | ok'], seen));
assert.equal(r.stop, 'D'); assert.equal(r.tools.length, 1); assert.match(seen[1].prompt, /Saturday 19 December 2026/); assert.ok(r.record.some(l => /tool/.test(l)));
r = await G.run(A(), 'the email', io(['USE | date | today', 'USE | date | today', 'USE | date | today', 'x'], ['1 | no | no', '1 | no | no', '1 | no | no']));
assert.equal(r.tools.length, 2, 'two tool rounds at most in a try');
/* no checks at all: one answer, done */
r = await G.run(Object.assign(A(), { checks: [] }), 'e', io(['fine'], [])); assert.equal(r.stop, 'D'); assert.equal(r.chats, 1);

/* writing back and the files */
const a = A(); a.gaps = G.addGap(a, ' I never  promise dates. '); a.gaps = G.addGap(a, 'Second'); assert.equal(a.gaps, '- I never promise dates.\n- Second');
assert.deepEqual(G.score([{ verdict: 'use' }, { verdict: 'change' }, { verdict: '' }]), { runs: 3, judged: 2, use: 1, pct: 50 });
assert.match(G.agentMd(a), /## Verification criteria\n- By rule: at most 20 words/); assert.match(G.instructions(a), /I never promise dates/);
assert.match(G.proposePrompt(a, { input: 'i', out: 'o' }, 'too long', ''), /GAP \| one line for gaps.md/);
assert.doesNotMatch(G.plainPrompt(a, 'the email'), /my files/);

/* every starter is whole */
ST.list.forEach(s => { assert.ok(s.title && s.sub && s.inputHint, s.id); if (s.id !== 'own') { assert.ok(G.words(s.goal) >= 4 && G.words(s.input) >= 20, s.id); assert.ok(G.ruleOk({ kind: 'rule', type: s.rule.type, value: s.rule.value }), s.id); } });
/* no em dashes anywhere a learner reads */
for (const t of [G.doPrompt(a, 'x'), G.instructions(a), JSON.stringify(ST)]) assert.ok(!/—/.test(t));

/* the server: a five-try run with two tool rounds fits, rooms are checked */
const long = []; for (let i = 0; i < 7; i++) long.push({ role: 'user', content: 'u' }, { role: 'assistant', content: 'a' }); long.push({ role: 'user', content: 'u' });
assert.equal(cleanMessages(long).length, 15); assert.equal(cleanMessages(long.concat([{ role: 'assistant', content: 'a' }, { role: 'user', content: 'u' }])), null);
const post = b => handle(new Request('http://x/api/loop', { method: 'POST', body: JSON.stringify(b) })).then(async x => [x.status, await x.json()]);
assert.equal((await post({ op: 'step', id: 'abcdef12', room: 'nope', step: 1 }))[0], 400);
assert.equal((await post({ op: 'step', id: 'abcdef12', room: 'l2', step: 11 }))[0], 400);
assert.equal((await post({ op: 'step', id: 'abcdef12', step: 10 }))[0], 400, 'Lecture 1 still has nine steps');
assert.equal((await post({ op: 'judge', id: 'abcdef12', room: 'l2', v: 'maybe' }))[0], 400);
assert.deepEqual(await post({ op: 'step', id: 'abcdef12', room: 'l2', step: 10 }), [200, { ok: false }], 'no store here, so nothing is counted');
console.log('agent.test.mjs: all passed');
