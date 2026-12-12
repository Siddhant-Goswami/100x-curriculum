#!/usr/bin/env node
/* Runs Assignment 2 on Siddhant's real saved posts, the way the page does it: the page's own prompts and scoring (assets/a2.js),
   each chat a fresh `claude -p` with no memory, no tools and no settings, like a temporary chat. Every reply is kept in runs.json;
   build.py shows them word for word.   node run.mjs   (runs what is missing)   node run.mjs --redo */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const A2 = createRequire(import.meta.url)(path.join(ROOT, 'c8/module-2/lecture-16-deriving-harness-engineering/assets/a2.js'));
const D = JSON.parse(fs.readFileSync(path.join(HERE, 'data.json'))), M = JSON.parse(fs.readFileSync(path.join(HERE, 'mine.json')));
const OUT = path.join(HERE, 'runs.json'), RES = path.join(HERE, 'result.json');
const runs = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : {}, redo = process.argv.includes('--redo');
const CWD = process.env.SCRATCH || '/tmp';
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const used = i => D[i].label === 'acted';

function ask(prompt) {
  return new Promise((res, rej) => {
    const p = spawn('claude', ['-p', '--model', 'sonnet', '--tools', '', '--system-prompt', 'You are a helpful assistant.', '--strict-mcp-config',
      '--setting-sources', '', '--no-session-persistence', '--output-format', 'json'], { cwd: CWD });
    let o = ''; p.stdout.on('data', d => o += d); p.on('error', rej);
    p.on('close', () => { try { const d = JSON.parse(o); res({ reply: d.result.trim(), model: Object.keys(d.modelUsage || { '?': 0 })[0] }); } catch (e) { rej(new Error('no reply: ' + o.slice(0, 300))); } });
    p.stdin.end(prompt);
  });
}
async function many(jobs) {            // {key: prompt} -> {key: reply}; cached by key, and re-run if the prompt changed
  const todo = Object.keys(jobs).filter(k => redo || !runs[k] || runs[k].prompt !== jobs[k]);
  await Promise.all(todo.map(async k => { runs[k] = { prompt: jobs[k], ...(await ask(jobs[k])) }; fs.writeFileSync(OUT, JSON.stringify(runs, null, 1)); console.log('ran', k); }));
  return Object.fromEntries(Object.keys(jobs).map(k => [k, runs[k].reply]));
}
const one = async (k, p) => (await many({ [k]: p }))[k];
const numbered = t => t.map((x, i) => (i + 1) + '. ' + x).join('\n');

const R = { model: null, north_star: M.north_star };

/* step 1: what the North Star is missing */
R.ns_check = await one('ns', A2.P.ns(M.north_star));

/* step 2: one line each, for the rows that have none yet */
const BATCH = { g2: rng(31, 38), g1: rng(49, 58), d1: rng(59, 64), d2: rng(70, 78) };
const lists = await many(Object.fromEntries(Object.entries(BATCH).map(([k, ix]) =>
  ['list.' + k, A2.P.list.replace('[paste or attach here]\n', ix.map(i => D[i].text).join('\n\n---\n\n') + '\n')])));
for (const [k, ix] of Object.entries(BATCH)) {
  const ls = lists['list.' + k].split('\n').map(l => l.trim().replace(/^[-•*\d.) ]+/, '')).filter(Boolean);
  if (ls.length !== ix.length) throw new Error('list ' + k + ': ' + ls.length + ' lines for ' + ix.length);
  ix.forEach((i, j) => D[i].line = ls[j]);
}
const T = ix => ix.map(i => D[i].line), U = ix => ix.map(used);

/* steps 3 and 4: three rounds, newest saves first. Each round: me.md as it stands, the page's prompt, the page's score. */
const JUDGE = me => 'Below is me.md. It ends with rounds where you guessed which saved things I would use.\n\nLook at what I used and what I did not. Write three lines or fewer that describe how I judge what I save. Plain words. Each line starts with "I". Reply with the lines only. I will correct them before they go into me.md.\n\nme.md:\n' + me.trim() + '\n';
const ROUNDS = [['23 to 24 October', rng(99, 108)], ['19 to 23 October', rng(89, 98)], ['16 to 19 October', rng(79, 88)]];
let notes = '', lines = '';
const judge = () => (notes + (lines ? '\nHow I judge, in my words:\n' + lines + '\n' : '')).trim();
R.rounds = [];
for (let n = 1; n <= 3; n++) {
  const [dates, ix] = ROUNDS[n - 1], titles = T(ix), u = U(ix), meBefore = A2.me(M.north_star, judge());
  const jobs = {};
  for (let k = 0; k < 3; k++) { jobs[`r${n}.me.${k}`] = A2.prompt(meBefore, titles, n); if (n > 1) jobs[`r${n}.bare.${k}`] = A2.prompt(A2.me(M.north_star, ''), titles, 1); }
  const rep = await many(jobs);
  const sc = key => [0, 1, 2].map(k => { const p = A2.picks(rep[`r${n}.${key}.${k}`], titles.length); if (p === null) throw new Error('no picks ' + n + key + k); return { picks: p, ...A2.score(u, p) }; });
  const me = sc('me'), bare = n > 1 ? sc('bare') : null, r = me[0];
  let note = A2.note(n, titles, r);
  const wish = [...r.wrong, ...ix.map((_, j) => j).filter(j => D[ix[j]].label === 'should have' && !r.wrong.includes(j))].filter(j => D[ix[j]].label === 'should have');
  const why = [...new Set(wish)].map(j => '  why, ' + titles[j].replace(/\.$/, '') + ': ' + M.wish_why).join('\n');
  notes += (notes ? '\n' : '') + note + (why ? why + '\n' : '');
  const jr = await one('judge' + n, JUDGE(A2.me(M.north_star, notes)));
  lines = jr.split('\n').map(l => l.trim().replace(/^[-•*\d.) ]+/, '')).filter(l => /^I\b/.test(l)).slice(0, 3).map(l => '- ' + l).join('\n');
  R.rounds.push({ n, dates, rows: ix, titles, used: u, wish: ix.map(i => D[i].label === 'should have'), meBefore, prompt: jobs[`r${n}.me.0`], reply: rep[`r${n}.me.0`], me, bare, note, why, judgeReply: jr, lines });
}
R.judge = judge();
R.me = A2.me(M.north_star, R.judge);

/* step 7: the three files together, on five things saved on one day (15 October) */
const F = (meText, gaps) => ({ me: meText, now: M.now, told: M.told, gaps: gaps == null ? null : gaps });
const USE = rng(65, 69), useAsk = meText => A2.P.use(F(meText)).replace('Things I saved today:\n[replace this line with three to five things]\n', 'Things I saved today:\n' + numbered(T(USE)) + '\n');
R.use = { rows: USE, titles: T(USE), used: U(USE), prompt: useAsk(R.me), reply: await one('use', useAsk(R.me)) };
const gapAsk = 'Earlier in this chat I sent you this:\n\n' + R.use.prompt + '\nYou answered:\n\n' + R.use.reply + '\n\n' +
  A2.P.gap().replace('[write it]', M.gap_would).replace('[write it]', M.gap_why);
R.use.gapPrompt = A2.P.gap().replace('[write it]', M.gap_would).replace('[write it]', M.gap_why);
R.use.gapReply = await one('gap', gapAsk);

fs.writeFileSync(path.join(HERE, 'data.lines.json'), JSON.stringify(Object.fromEntries(Object.entries(D).map(([i, v]) => [i, v.line])), null, 1));
R.model = runs.ns.model;
fs.writeFileSync(RES, JSON.stringify(R, null, 1));
for (const r of R.rounds) console.log('Round', r.n, 'me', r.me.map(x => x.score + '/' + x.max + ' [' + x.picks.map(i => i + 1) + ']').join('  '), r.bare ? ' bare ' + r.bare.map(x => x.score + ' [' + x.picks.map(i => i + 1) + ']').join('  ') : '');
console.log('\n' + R.me + '\n--- use\n' + R.use.reply + '\n--- gap\n' + R.use.gapReply);
