// Reads the stops, titles, dates and leads from the live map page, which merges the Google Sheet. The map stays the source of truth.
//   node _plan/map-beta/stops.mjs http://localhost:8093      (needs playwright-core and the local server, _plan/serve.py)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW ? process.env.PW + '/' : import.meta.url)('playwright-core');
const here = path.dirname(fileURLToPath(import.meta.url)), base = process.argv[2] || 'http://localhost:8093';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage();
await p.route(base + '/', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('applySheet(SHEET);', 'applySheet(SHEET);window.__S=STOPS;') }); });
await p.goto(base + '/'); await p.waitForFunction(() => window.__S, null, { timeout: 15000 });
const s = await p.evaluate(() => { const iso = x => x && [x.getFullYear(), String(x.getMonth() + 1).padStart(2, '0'), String(x.getDate()).padStart(2, '0')].join('-');
  return __S.map(s => ({ id: s.id, kind: s.kind, num: s.num || (s.n && String(s.n)), t: s.tNo || s.t, tCode: s.tCode, type: s.type, date: iso(s.sheetDate || s.date), end: iso(s.end), can: s.can || (s.code && s.code.can), lo: s.lo || (s.code && s.code.lo), owner: s.owner, codeOwner: s.codeOwner, split: !!s.nocode })); });
const recap = await p.evaluate(() => RECAP);
fs.writeFileSync(here + '/stops.json', JSON.stringify({ stops: s, recap }, null, 1)); console.log(s.length, 'stops'); await b.close();
