/* ---------- the terminal part: the same loop, with the LLM in place of copy and paste ---------- */
import fs from 'node:fs';
import readline from 'node:readline/promises';

const [file, inputFile] = process.argv.slice(2);
const KEY = process.env.GROQ_API_KEY || '';
if (!file || !fs.existsSync(file)) { console.error('Say which agent to run:\n  GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt\nagent.json is the file you downloaded from the build page.'); process.exit(2); }
if (!/^gsk_/.test(KEY)) { console.error('Put your Groq key in front: GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt'); process.exit(2); }
const A = JSON.parse(fs.readFileSync(file, 'utf8'));
const input = inputFile ? fs.readFileSync(inputFile, 'utf8').trim() : fs.readFileSync(0, 'utf8').trim();   /* a file, or piped in */
if (!input) { console.error('The input is empty.'); process.exit(2); }

async function llm(messages) {
  for (let n = 0; n < 5; n++) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b', messages, reasoning_effort: 'low' }) });
    if (r.status === 429) { const w = Math.ceil(+r.headers.get('retry-after') || 10); console.log('         (the key is resting for ' + w + ' s)'); await new Promise(z => setTimeout(z, w * 1000 + 500)); continue; }
    const d = await r.json();
    if (!d.choices) throw new Error('Groq said: ' + JSON.stringify(d).slice(0, 300));
    return d.choices[0].message.content.trim();
  }
  throw new Error('The key stayed over its limit. Try again in a minute.');
}

const chat = [], t0 = Date.now();
const res = await G.run(A, input, {
  log: line => console.log(line),                                        /* Level 1: it shows every step */
  tool: async (name, arg) => name === 'date' ? new Date().toDateString()
    : (await (await fetch('https://100x-brain.fastmcp.app/?q=' + encodeURIComponent(arg))).text()).slice(0, 1800),
  say: async m => {
    if (m.chat === 'check') return llm([{ role: 'user', content: m.prompt }]);   /* the check is always a new chat */
    if (m.fresh) chat.length = 0;
    chat.push({ role: 'user', content: m.prompt });
    const reply = await llm(chat); chat.push({ role: 'assistant', content: reply }); return reply;
  }
});
console.log('\n' + ({ D: 'DONE', T: 'TRIES USED', M: 'IT ASKED ME' })[res.stop] + ' · ' + res.tries + (res.tries === 1 ? ' try' : ' tries') + ' · ' + res.chats + ' messages · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s\n');
if (res.stop !== 'M') console.log('--- the work\n' + res.out + '\n--- end of the work\n');

/* writes back: you judge, it proposes, you decide. Skipped when nobody is at the keyboard. */
const run = { at: G.today(), input, stop: res.stop, tries: res.tries, out: res.out, record: res.record, verdict: '', why: '' };
if (process.stdin.isTTY && inputFile) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout }), yes = s => /^y/i.test(s.trim());
  if (res.stop === 'M') {
    const ans = (await rl.question('It asked: ' + res.question + '\nYour answer, in one line: ')).trim();
    if (ans) { A.gaps = G.addGap(A, 'It asked: "' + res.question + '" My answer: ' + ans); console.log('Written to gaps.md. Run it again.'); }
  } else if (yes(await rl.question('Would you use this as it is? (y/n) '))) run.verdict = 'use';
  else {
    run.verdict = 'change';
    run.why = (await rl.question('What would you change, and why? ')).trim();
    const p = G.parsePropose(await llm([{ role: 'user', content: G.proposePrompt(A, run, run.why, '') }]));
    if (p.gap && yes(await rl.question('\nIt proposes for gaps.md:\n  ' + p.gap + '\nKeep it? (y/n) '))) A.gaps = G.addGap(A, p.gap);
    if (p.check && yes(await rl.question('\nIt proposes a new verification criterion:\n  ' + p.check + '\nKeep it? (y/n) '))) (A.checks = A.checks || []).push({ kind: 'llm', q: p.check });
  }
  rl.close();
  fs.writeFileSync(file, JSON.stringify(A, null, 1));                    /* the agent file changes: that is the improvement */
}
fs.appendFileSync('run.md', G.runMd(run, new Date().toISOString().slice(0, 16).replace('T', ' ')) + '\n');
console.log('Saved: ' + file + ' (the agent) and run.md (the record).');
