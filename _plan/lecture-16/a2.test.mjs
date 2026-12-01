// Rules behind the Assignment 2 page. Run: node _plan/lecture-16/a2.test.mjs
import { createRequire } from 'module'; import assert from 'assert';
const A2 = createRequire(import.meta.url)('../../c8/module-2/lecture-16-deriving-harness-engineering/assets/a2.js');
assert.deepEqual(A2.items('1. A thread\n- Hype video\n\n  Tool X  \n• Guide'), ['A thread', 'Hype video', 'Tool X', 'Guide']);
assert.deepEqual(A2.picks('1, 4, 7', 10), [0, 3, 6]);
assert.deepEqual(A2.picks('Here: 3\n1\n12\n3', 10), [0, 2]);
assert.deepEqual(A2.picks('None of these.', 5), []);
assert.equal(A2.picks('  ', 5), null);
const r = A2.score([true, false, true, false, true], [0, 1, 3]);
assert.deepEqual([r.matched, r.wrong, r.missed, r.score, r.max], [[0], [1, 3], [2, 4], 8, 30]);
assert.ok(A2.note(1, ['a', 'b', 'c', 'd', 'e'], r).startsWith('Round 1 · 5 things · score 8 of 30\n- Matched (it picked, I used): a\n'));
assert.ok(A2.me('', '').includes('[month and year]'));
const p = A2.prompt(A2.me('By June 2027, I am X.', 'Round 1 ...'), ['a', 'b'], 2);
assert.ok(p.includes('learn from it') && p.includes('2. b') && p.includes('By June 2027'));
assert.ok(!A2.prompt(A2.me('x', ''), ['a'], 1).includes('learn from it'));
console.log('a2 rules: all pass');
