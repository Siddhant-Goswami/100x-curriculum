#!/usr/bin/env node
/* The instructor's rehearsed demo for Lecture 2, run a few times on Groq so the run sheet can say what to expect.
     node demo.mjs 3      three rounds of: run 1 (no finance line), then run 2 with the gap and the check written back */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const require = createRequire(import.meta.url), A_ = path.join(ROOT, 'c8/module-3/lecture-02-build-a-small-agent/assets');
const G = require(path.join(A_, 'agent-core.js')), ST = require(path.join(A_, 'starters.js'));
const KEY = (fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/GROQ_API_KEY="?([^"\n]+)/) || [])[1];
async function groq(messages) {
  for (let n = 0; n < 6; n++) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages, reasoning_effort: 'low' }) });
    if (r.status === 429) { await new Promise(z => setTimeout(z, (Math.ceil(+r.headers.get('retry-after') || 10)) * 1000 + 500)); continue; }
    const d = await r.json(); if (!d.choices) throw new Error(JSON.stringify(d).slice(0, 300)); return d.choices[0].message.content.trim();
  }
  throw new Error('rate limited');
}
export const FILES = '# me\nI am the customer success lead at a 30-person software company. We sell seat licences to logistics firms.\nThe people who read this work: operations managers at our customers. They are busy, and they have usually asked once already.\n\n# how I judge this task\n- Good work on this task says what went wrong in one line, with no excuses.\n- I say sorry once, not three times.\n- I give my direct line, 080 5550 1234, when someone has had to write more than twice.';
export const GAP = 'I do not promise a date I do not control. Finance issues corrected invoices, and they take two working days from when I ask.';
export const CHECK = 'Is every date in it one that I control?';
const email = ST.list[0].input;
async function once(A) { const chat = []; const t0 = Date.now();
  const r = await G.run(A, email, { tool: async () => new Date().toDateString(), say: async m => { if (m.chat === 'check') return groq([{ role: 'user', content: m.prompt }]); if (m.fresh) chat.length = 0; chat.push({ role: 'user', content: m.prompt }); const x = await groq(chat); chat.push({ role: 'assistant', content: x }); return x; } });
  r.s = ((Date.now() - t0) / 1000).toFixed(1); return r; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = +process.argv[2] || 2;
  for (let i = 0; i < n; i++) {
    const A = { goal: ST.list[0].goal, files: FILES, gaps: '', tries: 3, tools: {}, checks: [{ kind: 'rule', type: 'max_words', value: '120' }, { kind: 'llm', q: 'Does it give one date by which the thing will be done?' }] };
    const r1 = await once(A); console.log('\nRUN 1 ->', r1.stop, r1.tries, 'tries', r1.chats, 'msgs', r1.s + 's\n' + r1.out);
    A.gaps = G.addGap(A, GAP); A.checks.push({ kind: 'llm', q: CHECK });
    const r2 = await once(A); console.log('\nRUN 2 ->', r2.stop, r2.tries, 'tries', r2.chats, 'msgs', r2.s + 's', r2.checks.map(c => c.ok ? 'ok' : 'NO: ' + c.why).join(' | '), '\n' + r2.out);
  }
}
