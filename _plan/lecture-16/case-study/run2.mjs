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
const numbered = t => t.map((x, i) => (i + 1) + '. ' + x).join('\n'), T = ix => ix.map(i => L[i]), U = ix => ix.map(i => D[i].label === 'acted');

/* the files: v1 as Part 1 left them; v2 with the fix from the first gap written into me.md */
const gapLine = (R1.use.gapReply.match(/gaps\.md:?\**\s*\n+([^\n]+)/i) || [])[1].trim();
const fixLine = (R1.use.gapReply.match(/line to add:?\**\s*\n+-?\s*([^\n]+)/i) || [])[1].trim();
const meV2 = R1.me.replace('or new tools and benchmarks, even when they sound useful.', 'or new tools and benchmarks I cannot try the same day.').trimEnd() + '\n- ' + fixLine + '\n';
if (meV2.indexOf('I cannot try the same day') < 0) throw new Error('clash line not found');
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
async function harness(key, v, ix, most) {
  const f = files(v), titles = T(ix), u = U(ix), hay = norm(A2.bundle(f));
  const reply = (await many({ [key]: ASK(f, titles, most) }))[key], picks = parse(reply, titles.length);
  picks.forEach(p => { p.title = titles[p.i]; p.used = u[p.i]; p.label = D[ix[p.i]].label; p.rule = !!p.line && hay.includes(norm(p.line)); });
  const jr = await many(Object.fromEntries(picks.filter(p => p.rule).map(p => [key + '.j' + p.i, JUDGE(f, p.title, p.line)])));
  picks.forEach(p => { if (p.rule) { p.judgeReply = jr[key + '.j' + p.i]; p.judge = /^\W*yes\b/i.test(p.judgeReply); } p.kept = p.rule && p.judge; });
  const raw = A2.score(u, picks.map(p => p.i)), kept = A2.score(u, picks.filter(p => p.kept).map(p => p.i));
  return { key, v, rows: ix, titles, used: u, prompt: ASK(f, titles, most), reply, picks, raw: { score: raw.score, max: raw.max }, kept: { score: kept.score, max: kept.max } };
}
const R = { gapLine, fixLine, meV2 };
const G = { g1: rng(49, 58), g2: rng(31, 38) };
R.tests = [];
for (const v of [1, 2]) for (const g of ['g1', 'g2']) R.tests.push({ set: g, ...(await harness(`p2.v${v}.${g}`, v, G[g], false)) });

/* the second gap: the one-line descriptions dropped what a post gives me. Lines written again, saying it in brackets. */
const WEEK = [...rng(59, 78)];
const LIST2 = A2.P.list.replace('Reply with the lines only', 'After each line, add in square brackets what it gives me: a guide, a tool I can install, an opinion, news, or a showcase. Reply with the lines only');
const lj = await many(Object.fromEntries([[59, 68], [69, 78]].map(([a, b]) => ['list2.' + a, LIST2.replace('[paste or attach here]\n', rng(a, b).map(i => D[i].text).join('\n\n---\n\n') + '\n')])));
const L2 = {};
for (const [a, b] of [[59, 68], [69, 78]]) {
  const ls = lj['list2.' + a].split('\n').map(l => l.trim().replace(/^[-•*\d.) ]+/, '')).filter(Boolean);
  if (ls.length !== b - a + 1) throw new Error('list2 ' + a + ': ' + ls.length);
  rng(a, b).forEach((i, j) => L2[i] = ls[j]);
}
R.list2Prompt = LIST2; R.lines2 = L2;
/* the first gap, asked again: the same five saves, with the fix in me.md, then also with the new lines */
const USE = rng(65, 69), useAsk = (f, titles) => A2.P.use(f).replace('Things I saved today:\n[replace this line with three to five things]\n', 'Things I saved today:\n' + numbered(titles) + '\n');
const ua = await many({ 'use.v2': useAsk(files(2), T(USE)), 'use.v2.lines2': useAsk(files(2), USE.map(i => L2[i])) });
R.useAgain = { fixOnly: ua['use.v2'], fixAndLines: ua['use.v2.lines2'], titles2: USE.map(i => L2[i]) };
/* Part 3: twenty saves from 15 and 16 October, old lines and new lines; the brain asked about each pick; one digest */
R.weekOld = await harness('p3.picks', 2, WEEK, true);
Object.assign(L, L2);
R.week = await harness('p3.picks.lines2', 2, WEEK, true);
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
for (const t of [...R.tests, R.weekOld, R.week]) {
  console.log('\n' + t.key, 'raw', t.raw.score + '/' + t.raw.max, 'kept', t.kept.score + '/' + t.kept.max);
  t.picks.forEach(p => console.log('  ', p.i + 1, p.label.padEnd(11), 'rule', p.rule ? 'ok' : 'NO', 'judge', p.judge === undefined ? '-' : p.judge ? 'yes' : 'NO', '|', p.title.slice(0, 60), '|', p.line.slice(0, 50), '|', p.words));
  t.used.forEach((u, i) => { if (u && !t.picks.some(p => p.i === i)) console.log('   missed:', t.titles[i]); });
}
console.log('\n--- use again, fix only\n' + R.useAgain.fixOnly + '\n--- use again, fix and new lines\n' + R.useAgain.fixAndLines);
console.log('\nfix:', fixLine, '\ngap:', gapLine, '\n\n' + R.digest.reply);
