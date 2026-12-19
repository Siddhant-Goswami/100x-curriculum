#!/usr/bin/env node
/* Runs the Lecture 2 agent without a person, on a starter task, against Groq (GROQ_API_KEY from ../../../.env.local).
     node trial.mjs reply        the loop on the sample email
     node trial.mjs reply fix    then asks what was missing, as if the person said they would change it  */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const require = createRequire(import.meta.url), A_ = path.join(ROOT, 'c8/module-3/lecture-02-build-a-small-agent/assets');
const G = require(path.join(A_, 'agent-core.js')), ST = require(path.join(A_, 'starters.js'));
const KEY = (fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/GROQ_API_KEY="?([^"\n]+)/) || [])[1];
async function groq(messages) {
  for (let n = 0; n < 4; n++) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages, reasoning_effort: 'low' }) });
    if (r.status === 429) { const w = Math.ceil(+r.headers.get('retry-after') || 10); console.log('   (key resting ' + w + 's)'); await new Promise(z => setTimeout(z, w * 1000 + 500)); continue; }
    const d = await r.json(); if (!d.choices) throw new Error(JSON.stringify(d).slice(0, 300)); return d.choices[0].message.content.trim();
  }
  throw new Error('rate limited');
}
const [id = 'reply', mode = ''] = process.argv.slice(2);
const s = ST.list.find(x => x.id === id);
const FILES = { reply: '# me\nI am the customer success lead at a 30-person SaaS company that sells seat licences to logistics firms.\nThe people who read this work: operations managers at our customers. They are busy and they have usually asked before.\n\n# how I judge this task\n- Good work on this task says what happened in one line, without excuses.\n- I never promise a date I do not control. Finance issues corrected invoices, and they take two working days.\n- I always give my direct line, 080 5550 1234, when someone has had to write more than twice.',
  update: '# me\nI am a product manager at a consumer app. My manager is Anita, the head of product.\nThe people who read this work: Anita reads it on her phone on Friday evening. She wants decisions she has to make first.\n\n# how I judge this task\n- Good work on this task starts with the one decision I need.\n- I never list days of the week. I group by what moved and what is stuck.\n- I name who is blocking and for how long.' };
const A = { name: s.title, goal: s.goal, files: FILES[id] || FILES.reply, gaps: '', tries: 3, tools: { date: process.argv.includes('date') },
  checks: [{ kind: 'rule', type: s.rule.type, value: s.rule.value }, { kind: 'llm', q: s.q }, { kind: 'llm', q: 'Does it sound like a person wrote it, with no filler opening line?' }] };
if (mode === 'plain') { console.log(await groq([{ role: 'user', content: G.plainPrompt(A, s.input) }])); process.exit(0); }
const chat = []; const t0 = Date.now();
const out = await G.run(A, s.input, { log: l => console.log(l), tool: async (n) => n === 'date' ? new Date().toDateString() : '',
  say: async m => { let reply;
    if (m.chat === 'do') { if (m.fresh) chat.length = 0; chat.push({ role: 'user', content: m.prompt }); reply = await groq(chat); chat.push({ role: 'assistant', content: reply }); }
    else reply = await groq([{ role: 'user', content: m.prompt }]);
    console.log('   > ' + reply.replace(/\n/g, '\n   > ')); return reply; } });
console.log('\n->', out.stop, out.tries, 'tries', out.chats, 'chats', ((Date.now() - t0) / 1000).toFixed(1) + 's');
if (mode === 'fix') {
  const why = id === 'reply' ? 'It promises the invoice by the 22nd. I cannot promise that, finance decides. And it never says sorry for the three emails.' : 'Too long, and the ask is buried at the end.';
  const r = await groq([{ role: 'user', content: G.proposePrompt(A, out, why, '') }]); console.log('\nPROPOSE\n' + r + '\n', G.parsePropose(r));
  const q = await groq([{ role: 'user', content: G.suggestPrompt(A, s.input, why) }]); console.log('\nSUGGEST\n' + q + '\n', G.parseSuggest(q));
}
