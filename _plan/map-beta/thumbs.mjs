/* Draws the first sketch of every concept as a small picture, for the depth between one line and the full notes.
   Run: PW=<folder with playwright-core> node _plan/map-beta/thumbs.mjs http://localhost:8093   (then thumbs.py turns the PNGs into WebP) */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(path.resolve(process.env.PW) + '/x.js')('playwright-core');
const base = process.argv[2] || 'http://localhost:8080', here = path.dirname(new URL(import.meta.url).pathname), data = here + '/../../c8/map-beta/data/', out = here + '/png/'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const map = JSON.parse(fs.readFileSync(data + 'map.json')), b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 });
await p.route('**/thumbroom', r => r.fulfill({ contentType: 'text/html', body: `<!DOCTYPE html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet"><link rel=stylesheet href="/c8/map-beta/data/notes.css"><style>body{margin:0;background:transparent;font-family:Inter}*{animation:none!important;transition:none!important}#r{width:680px}.doc,.doc *{background-color:transparent}</style><div hidden></div><div id=d></div><div id=r></div>` }));
await p.goto(base + '/thumbroom'); await p.evaluate(t => { document.querySelector('#d').innerHTML = t; }, fs.readFileSync(data + 'defs.svg.html', 'utf8'));
await p.evaluate(() => Promise.all(['500 20px Caveat', '700 20px Caveat', '400 14px Inter', '600 14px Inter', '400 14px "JetBrains Mono"'].map(f => document.fonts.load(f))));
const none = []; let n = 0;
for (const [k, d] of Object.entries(map.docs)) { const j = JSON.parse(fs.readFileSync(data + k + '.json'));
  for (const s of d.secs) { if (!s.fig) continue;
    const ok = await p.evaluate(([h, c]) => { const r = document.querySelector('#r'); r.innerHTML = `<div class="doc read ${c}"><section class="s">${h}</section></div>`; const v = [...r.querySelectorAll('svg')].find(x => { const b = x.getBoundingClientRect(); return b.width > 240 && b.height > 60; }); if (!v) return 0; v.id = 'pick'; return 1; }, [j[s.id], d.cls]);
    if (!ok) { none.push(k + '.' + s.id); continue; } await p.locator('#pick').screenshot({ path: out + k + '.' + s.id + '.png', omitBackground: true }); n++; } }
await b.close(); console.log(n + ' sketches; no sketch found in: ' + none.join(' '));
