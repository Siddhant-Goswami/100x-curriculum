#!/usr/bin/env node
/* Parts 2 and 3 on Siddhant's files from run.mjs (result.json). Part 2: every pick must name a line from the files; a rule checks the line
   is really there, a second chat judges whether it supports the pick; a pick that fails is held back. Tested on saves no round used.
   Part 3: the 100x brain is asked about each pick, then one weekly digest is written from 20 saves.   node run2.mjs [--redo] */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const A2 = createRequire(import.meta.url)(path.join(ROOT, 'c8/module-2/lecture-16-deriving-harness-engineering/assets/a2.js'));
const D = JSON.parse(fs.readFileSync(path.join(HERE, 'data.json'))), M = JSON.parse(fs.readFileSync(path.join(HERE, 'mine.json')));
const L = JSON.parse(fs.readFileSync(path.join(HERE, 'data.lines.json'))), R1 = JSON.parse(fs.readFileSync(path.join(HERE, 'result.json')));
const OUT = path.join(HERE, 'runs2.json'), runs = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : {}, redo = process.argv.includes('--redo');
const CWD = process.env.SCRATCH || '/tmp', rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function ask(prompt) {
  return new Promise((res, rej) => {
    const p = spawn('claude', ['-p', '--model', 'sonnet', '--tools', '', '--system-prompt', 'You are a helpful assistant.', '--strict-mcp-config',
      '--setting-sources', '', '--no-session-persistence', '--output-format', 'json'], { cwd: CWD });
    let o = ''; p.stdout.on('data', d => o += d); p.on('error', rej);
    p.on('close', () => { try { res({ reply: JSON.parse(o).result.trim() }); } catch (e) { rej(new Error('no reply: ' + o.slice(0, 300))); } });
    p.stdin.end(prompt);
  });
}
async function many(jobs) {
  const todo = Object.keys(jobs).filter(k => redo || !runs[k] || runs[k].prompt !== jobs[k]);
  await Promise.all(todo.map(async k => { runs[k] = { prompt: jobs[k], ...(await ask(jobs[k])) }; fs.writeFileSync(OUT, JSON.stringify(runs, null, 1)); console.log('ran', k); }));
  return Object.fromEntries(Object.keys(jobs).map(k => [k, runs[k].reply]));
}
const TF = JSON.parse(fs.readFileSync(path.join(HERE, 'taught_final.json')));
const used = i => !!TF.taught[i], near = i => TF.near.includes(+i);
const when = d => { const [y, mo, dd] = d.split('-'); return +dd + ' ' + ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+mo]; };
const numbered = t => t.map((x, i) => (i + 1) + '. ' + x).join('\n'), T = ix => ix.map(i => L[i]);
let meV2 = null;
const files = v => ({ me: v === 1 ? R1.me : meV2, now: M.now, told: M.told });
const norm = s => s.toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/^[\s"'-]+|[\s"'.]+$/g, '');

const SHAPE = 'One pick a line, in exactly this shape:\nnumber | "the one line from my files that decided it, copied word for word" | two or three plain words I could search my course notes for\nIf none is worth it, reply: none\n';
const ASK = (f, titles, most) => 'Below are three files about me: me.md, now.md and told.md. Read them first. Follow told.md always. My ask comes after the files.\n\n' + A2.bundle(f) +
  '\nMy ask: here are things I saved. Which are worth my time, given my North Star and the time in now.md?' + (most ? ' Three at most.' : '') + ' ' + SHAPE + '\nThings I saved:\n' + numbered(titles) + '\n';
const JUDGE = (f, title, line) => 'Below are three files about me. Then one thing I saved, and the line from my files that another chat gave as its reason to pick it for me.\n\nDoes that line, read with the rest of my files, support picking this thing? Reply yes or no, then one line of why.\n\n' +
  A2.bundle(f) + '\nThe thing I saved: ' + title + '\nThe line it named: "' + line + '"\n';
function parse(reply, n) {
  if (/^\W*none\W*$/i.test(reply.trim())) return [];
  return reply.split('\n').map(l => l.split('|').map(x => x.trim())).filter(p => p.length >= 2 && /^\D{0,3}\d+/.test(p[0]))
    .map(p => ({ i: +p[0].match(/\d+/)[0] - 1, line: p[1].replace(/^["“]|["”]$/g, ''), words: (p[2] || '').replace(/["“”]/g, '') })).filter(p => p.i >= 0 && p.i < n);
}
function tally(ix, picks) {
  const m = picks.filter(p => used(ix[p.i])).length, w = picks.filter(p => !used(ix[p.i]) && !near(ix[p.i])).length;
  return { score: 10 * m - w, max: 10 * ix.filter(used).length };
}
async function harness(key, v, ix, most) {
  const f = files(v), titles = T(ix), hay = norm(A2.bundle(f));
  const reply = (await many({ [key]: ASK(f, titles, most) }))[key], picks = parse(reply, titles.length);
  picks.forEach(p => { p.title = titles[p.i]; p.row = ix[p.i]; p.used = used(ix[p.i]); p.near = near(ix[p.i]); p.rule = !!p.line && hay.includes(norm(p.line)); });
  const jr = await many(Object.fromEntries(picks.filter(p => p.rule).map(p => [key + '.j' + p.i, JUDGE(f, p.title, p.line)])));
  picks.forEach(p => { if (p.rule) { p.judgeReply = jr[key + '.j' + p.i]; p.judge = /^\W*yes\b/i.test(p.judgeReply); } p.kept = p.rule && p.judge; });
  const missed = ix.map((i, j) => j).filter(j => used(ix[j]) && !picks.some(p => p.i === j));
  return { key, v, rows: ix, titles, used: ix.map(used), prompt: ASK(f, titles, most), reply, picks, missed, raw: tally(ix, picks), kept: tally(ix, picks.filter(p => p.kept)) };
}
const R = {};
/* test set 1: fourteen older saves. What it misses there becomes the gap, and the fix goes into me.md. */
const G1 = rng(0, 13), G2 = rng(31, 40);
R.t1 = await harness('p2.v1.g1', 1, G1, false);
const mj = R.t1.missed[0], wp = R.t1.picks.find(p => !p.used && !p.near);
if (mj !== undefined) { const t = TF.taught[G1[mj]]; R.would = 'Also picked number ' + (mj + 1) + ', ' + R.t1.titles[mj].replace(/\.$/, '') + '.'; R.wouldWhy = 'I went on to teach it, on ' + when(t.date) + ' in ' + t.session + ': "' + t.quote + '"'; }
else if (wp) { R.would = 'Left out number ' + (wp.i + 1) + ', ' + wp.title.replace(/\.$/, '') + '.'; R.wouldWhy = 'I never taught or used it.'; }
R.gapPrompt = A2.P.gap().replace('[write it]', R.would).replace('[write it]', R.wouldWhy);
R.gapReply = (await many({ gap: 'Earlier in this chat I sent you this:\n\n' + R.t1.prompt + '\nYou answered:\n\n' + R.t1.reply + '\n\n' + R.gapPrompt })).gap;
R.gapLine = (R.gapReply.match(/gaps\.md[^\n]*\n+([^\n]+)/i) || ['', ''])[1].replace(/^[>\-*\s`]+|[`*\s]+$/g, '');
R.fixLine = (R.gapReply.match(/line (?:to add|I would add)[^\n]*\n+([^\n]+)/i) || ['', ''])[1].replace(/^[>\-*\s`]+|[`*\s]+$/g, '');
if (!R.gapLine || !R.fixLine) throw new Error('could not read the gap reply:\n' + R.gapReply);
meV2 = R1.me.trimEnd() + '\n- ' + R.fixLine + '\n'; R.meV2 = meV2;
/* test set 2: ten saves neither the rounds nor the gap have seen, before and after the fix */
R.tests = [{ set: 'g2', ...(await harness('p2.v1.g2', 1, G2, false)) }, { set: 'g2', ...(await harness('p2.v2.g2', 2, G2, false)) }];
R.t1again = await harness('p2.v2.g1', 2, G1, false);
/* Part 3: twenty saves from 10 to 15 October; the brain asked about each pick; one digest */
const WEEK = rng(41, 60);
R.week = await harness('p3.picks', 2, WEEK, true);
const kept = R.week.picks.filter(p => p.rule);
R.brain = [];
for (const p of kept) {
  const url = 'https://100x-brain.fastmcp.app/?q=' + encodeURIComponent(p.words).replace(/%20/g, '+');
  const k = 'brain.' + p.words;
  if (!runs[k] || redo) { runs[k] = { url, text: await (await fetch(url)).text() }; fs.writeFileSync(OUT, JSON.stringify(runs, null, 1)); console.log('asked the brain', p.words); }
  R.brain.push({ words: p.words, url, text: runs[k].text.slice(0, 1800) });
}
const DIGEST = 'Below are three files about me: me.md, now.md and told.md. Read them first. Follow told.md always.\n\n' + A2.bundle(files(2)) +
  '\nThese are the things I saved this week that passed my checks, each with the line from my files that decided it:\n' + kept.map((p, k) => (k + 1) + '. ' + p.title + ' | "' + p.line + '"').join('\n') +
  '\n\nThis is what my course notes (the 100x brain) returned when I searched for each one:\n' + R.brain.map((b, k) => '--- search ' + (k + 1) + ': ' + b.words + '\n' + b.text).join('\n') +
  '\n\nWrite my weekly digest. For each thing: one line on what to do with it in the time I have, and the one lecture from the search results it builds on, by its name. If no result fits, write: nothing in my course notes. Use only what is above. End with one line: how many things I saved this week, and how many I can skip.\n(I saved ' + WEEK.length + ' things this week.)\n';
R.digest = { prompt: DIGEST, reply: kept.length ? (await many({ digest: DIGEST })).digest : null, n: WEEK.length };
fs.writeFileSync(path.join(HERE, 'result2.json'), JSON.stringify(R, null, 1));
for (const t of [R.t1, R.t1again, ...R.tests, R.week]) {
  console.log('\n' + t.key, 'raw', t.raw.score + '/' + t.raw.max, 'kept', t.kept.score + '/' + t.kept.max);
  t.picks.forEach(p => console.log('  ', p.i + 1, (p.used ? 'TAUGHT' : p.near ? 'near' : 'no').padEnd(7), 'rule', p.rule ? 'ok' : 'NO', 'judge', p.judge === undefined ? '-' : p.judge ? 'yes' : 'NO', '|', p.title.slice(0, 70), '|', p.words));
  t.missed.forEach(j => console.log('   missed:', t.titles[j]));
}
console.log('\n--- gap reply\n' + R.gapReply + '\n\nfix: ' + R.fixLine + '\ngap: ' + R.gapLine + '\n\n' + R.digest.reply);
