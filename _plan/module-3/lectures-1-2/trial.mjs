#!/usr/bin/env node
/* Runs the Lecture 1 loop without a person, on the example files, to see how real chats answer the three messages.
     node trial.mjs claude sonnet      (claude -p, a fresh chat each time for the check)
     node trial.mjs groq               (GROQ_API_KEY from ../../../.env.local, openai/gpt-oss-120b)   */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const require = createRequire(import.meta.url), A = path.join(ROOT, 'c8/module-3/lecture-01-write-any-job-as-a-loop/assets');
const Loop = require(path.join(A, 'loop-core.js')), EX = require(path.join(A, 'example.js'));
const [backend = 'claude', model = 'sonnet'] = process.argv.slice(2);
function claude(messages) {
  const prompt = messages.length === 1 ? messages[0].content : messages.map(m => (m.role === 'user' ? 'ME: ' : 'YOU SAID: ') + m.content).join('\n\n') + '\n\nAnswer my last message.';
  return new Promise((res, rej) => {
    const p = spawn('claude', ['-p', '--model', model, '--tools', '', '--system-prompt', 'You are a helpful assistant.', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json'], { cwd: '/tmp' });
    let o = ''; p.stdout.on('data', d => o += d); p.on('error', rej);
    p.on('close', () => { try { res(JSON.parse(o).result.trim()); } catch (e) { rej(new Error('no reply: ' + o.slice(0, 300))); } });
    p.stdin.end(prompt);
  });
}
const KEY = (fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(/GROQ_API_KEY="?([^"\n]+)/) || [])[1];
async function groq(messages) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages, reasoning_effort: 'low' }) });
  const d = await r.json(); if (!d.choices) throw new Error(JSON.stringify(d).slice(0, 300)); return d.choices[0].message.content.trim();
}
const send = backend === 'groq' ? groq : claude;
const chat = [];
const out = await Loop.run(EX, {
  log: l => console.log(l),
  say: async m => {
    let reply;
    if (m.chat === 'do') { if (m.fresh) chat.length = 0; chat.push({ role: 'user', content: m.prompt }); reply = await send(chat); chat.push({ role: 'assistant', content: reply }); }
    else reply = await send([{ role: 'user', content: m.prompt }]);
    console.log('   > ' + reply.replace(/\n/g, '\n   > '));
    return reply;
  }
});
console.log('\n' + backend, model, '->', out.stop, out.tries, 'tries', out.chats, 'chats');
