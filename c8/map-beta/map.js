/* The zoom map (beta).
   One rule: the camera is the only state. Nothing opens and nothing closes; you are always somewhere, at some depth.
   Depth decides how much of a thing you see. A lecture is a few words, then one line, one paragraph, one page, then its notes.
   World units: every lecture gets the same footprint, BW x BH, so one depth means the same thing everywhere.
   Data: data/map.json (built by _plan/map-beta/build.py). Notes load per lecture as you come close, like map tiles. */
(async function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const BASE = '/c8/map-beta/', stage = $('#stage'), world = $('#world'), cv = $('#land'), ctx = cv.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => clamp((v - a) / (b - a), 0, 1), smooth = t => t * t * (3 - 2 * t);
const lramp = (v, a, b) => ramp(Math.log(v), Math.log(a), Math.log(b));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
const note = (n, p) => { try { window.posthog && posthog.capture(n, p); } catch (e) {} };

const DATA = await fetch(BASE + 'data/map.json').then(r => r.ok ? r.json() : null).catch(() => null);
if (!DATA) { document.body.classList.add('down'); document.body.insertAdjacentHTML('beforeend', '<div id="down"><p>The map did not load.</p><a href="">Try again</a><a href="/">Open the current map</a></div>'); return; }
fetch(BASE + 'data/defs.svg.html').then(r => r.text()).then(t => { $('#defs').innerHTML = t; });

/* ================= The land: four countries, and islands on the bridges between them ================= */
const LANDS = {
  camp: { name: 'What to build', q: 'What is worth building?', c: '#F2603C', ci: '#B8431F', soft: '#FCE7DF', mk: '#FBD9CC', of: ['b1', 'b2'] },
  rules: { name: 'Deterministic', q: 'Which steps deserve rules?', c: '#D98E00', ci: '#8A5A00', soft: '#FAEFD5', mk: '#F9E2A9', of: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'] },
  judgment: { name: 'Probabilistic', q: 'Which steps deserve a model?', c: '#6E4BE8', ci: '#5332C9', soft: '#EAE4FB', mk: '#DDD3FA', of: ['L9', 'L10', 'P2', 'FP', 'L11', 'L12', 'L13', 'L14', 'L15', 'L16', 'L17', 'L18', 'L19'] },
  human: { name: 'Agents', q: 'Which steps stay human?', c: '#1E9B57', ci: '#167A44', soft: '#DFF2E6', mk: '#C5EBD3', of: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'] },
  i1: { isle: 1, c: '#5A5A5A', ci: '#444', soft: '#FFFFFF', mk: '#FBD9CC', of: ['b3'] }, i2: { isle: 1, c: '#5A5A5A', ci: '#444', soft: '#FFFFFF', mk: '#F9E2A9', of: ['HK'] },
  i3: { isle: 1, c: '#5A5A5A', ci: '#444', soft: '#FFFFFF', mk: '#DDD3FA', of: ['A2'] }, i4: { isle: 1, c: '#5A5A5A', ci: '#444', soft: '#FFFFFF', mk: '#C5EBD3', of: ['cap'] }
};
/* Where each lecture sits, in steps of one footprint plus a road. The same place on every screen, so it can be remembered. */
const POS = { in: [.02, 4.72], b1: [.02, 3.6], b2: [.1, 2.55], b3: [.2, 1.32],
  L1: [1.42, .72], L2: [1.36, 1.76], L3: [1.4, 2.8], L4: [1.5, 3.84], L5: [2.56, 3.98], L6: [2.5, 2.94], L7: [2.44, 1.9], L8: [2.52, .86], HK: [3.12, -.28],
  L9: [3.98, .62], L10: [3.92, 1.66], P2: [3.9, 2.7], FP: [3.97, 3.74], L11: [5.05, 4.06], L12: [4.98, 3.02], L13: [4.94, 1.98], L14: [5.02, .94], L15: [6.06, .34], L16: [6.1, 1.38], L17: [6.03, 2.42], L18: [6.07, 3.46], L19: [6.13, 4.5],
  A2: [6.93, 5.5], M1: [7.72, 4.02], M2: [7.66, 2.98], M3: [8.74, 2.86], M4: [8.8, 3.9], M5: [9.86, 3.78], M6: [9.8, 2.74], cap: [9.9, 1.46], ns: [9.9, .52] };
const UP = new Set(['in', 'b1', 'b2', 'b3', 'L5', 'L6', 'L7', 'L8', 'HK', 'L11', 'L12', 'L13', 'L14', 'M1', 'M2', 'M5', 'M6', 'cap', 'ns']); /* which way the road runs past a stop */
const ORDER = ['in', ...DATA.stops.map(s => s.id), 'ns'];
const TODAY = (() => { const q = new URLSearchParams(location.search).get('now'), d = q && /^\d{4}-\d\d-\d\d$/.test(q) ? new Date(q + 'T00:00') : new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); })();
const niceDay = iso => { const d = new Date(iso + 'T00:00'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]; };

let track = store.get('c8m2-track') === 'nocode' ? 'nocode' : 'code';
let walked = new Set((store.get('c8zoom-walked') || '').split(',').filter(Boolean));
/* Yours: one learner's own layer, handed over by the LMS when it shows this page in a frame (see the end of this file). ME is what to say, MINE the cards to stand on each stop. */
let ME = null, MINE = {};

let vw, vh, dpr, phone, G, S = {}, stops = [], P = {}, LAND = [], NODES = {}, bounds, T, kMin, kFit;
const cam = { x: 0, y: 0, k: .05 };

/* ---------- layout ---------- */
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hull(pts) { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = f => { const r = []; for (const p of f) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return h(pts).concat(h(pts.slice().reverse())); }
function coast(pts, amp, seed) { /* walk the outline in even steps, push each point in or out a little, close it with a soft curve */
  const h = hull(pts), r = rng(seed); let per = 0; const seg = h.map((p, i) => { const q = h[(i + 1) % h.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); per += l; return l; });
  const n = Math.max(12, Math.round(per / (amp * 5.2))), out = []; const ph = [r() * 6.28, r() * 6.28, r() * 6.28]; let i = 0, at = 0;
  for (let j = 0; j < n; j++) { const d = per * j / n; while (at + seg[i] < d) at += seg[i++]; const p = h[i], q = h[(i + 1) % h.length], t = (d - at) / seg[i], dx = (q[0] - p[0]) / seg[i], dy = (q[1] - p[1]) / seg[i], u = j / n * 6.28318;
    const o = amp * (.55 * Math.sin(u * 3 + ph[0]) + .5 * Math.sin(u * 7 + ph[1]) + .3 * Math.sin(u * 13 + ph[2]) + (r() - .5) * .5); out.push([lerp(p[0], q[0], t) + dy * o, lerp(p[1], q[1], t) - dx * o]); }
  return out; }
function closed(pts) { const p = new Path2D(), n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(pts[n - 1], pts[0]); p.moveTo(...s); for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(...pts[i], ...e); } p.closePath(); return p; }
const variant = s => s.v.all || s.v[track];

function layout() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = vw * dpr; cv.height = vh * dpr;
  phone = vw < 720;
  G = phone ? { BW: 1000, BH: 1860, GX: 1270, GY: 2330, PW: 372, SX: 44, SY: 34, cols: [2, 2] } : { BW: 1000, BH: 720, GX: 1300, GY: 1060, PW: 820, SX: 104, SY: 70, cols: [2, 6] };
  G.read = phone ? Math.min(vw - 14, 420) : Math.min(820, vw - 220);
  stops = DATA.stops; P = {}; S = {};
  const later = stops.filter(s => s.date && s.date >= TODAY && !/bridge|step/.test(s.kind)).sort((a, b) => a.date < b.date ? -1 : 1);
  const nextId = later.length ? later[0].id : null; let held = 0; stops.forEach((s, i) => { if (s.date && s.date < TODAY && s.kind !== 'step') held = i; });
  const room = (t, k) => { const [a, b, f] = phone ? [15.5, 17.5, 372 / 158] : [18, 20.5, 820 / 176]; return f * (31 + 17 * Math.ceil(t.length / a) + 17 * Math.ceil(k.length / b)); };
  stops.forEach((s, i) => {
    const v = variant(s), [cx, cy] = POS[s.id], doc = v.doc && DATA.docs[v.doc], land = Object.values(LANDS).find(l => l.of.includes(s.id));
    const D = S[s.id] = { id: s.id, i, s, v, doc, dk: v.doc, land, num: s.num, short: s.short, t: v.t || s.t, line: v.line, para: v.para, x: cx * G.GX, y: cy * G.GY, hh: phone ? 62 + ((v.t || s.t).length * 8.6 + (s.date ? 72 : 0) > vw * .9 - 22 ? 19 : 0) : 68, held: i <= held, next: s.id === nextId, plots: [] };
    const items = (MINE[s.id] || []).map((p, n) => ({ id: s.id + '~me' + n, door: p, h: room(p[1], p[2]) + (phone ? 36 : 74) })).concat(doc ? doc.secs.map((c, n) => ({ id: v.doc + '.' + c.id, c, n: n + 1, h: Math.max(room(c.t, c.key), phone ? 250 + (c.fig ? 90 : 0) + Math.min(c.w, 600) * .16 : 330 + (c.fig ? 190 : 0) + Math.min(c.w, 700) * .45) })) : [])
      .concat(v.places.map((p, n) => ({ id: s.id + '~' + n, door: p, h: room(p[1], p[2]) + (phone ? 36 : 74) })));
    if (items.length) {
      let best; const cw = G.PW + G.SX;
      for (let n = Math.min(G.cols[0], items.length); n <= Math.min(G.cols[1], items.length); n++) {
        const fits = H => { let c = 1, y = 0; for (const it of items) { if (y && y + it.h > H) { c++; y = 0; } y += it.h + G.SY; } return c <= n; };
        let lo = Math.max(...items.map(i => i.h)), hi = items.reduce((a, i) => a + i.h + G.SY, 0); for (let j = 0; j < 24; j++) { const m = (lo + hi) / 2; fits(m) ? hi = m : lo = m; }
        const sc = Math.min(G.BW / (n * cw), G.BH / hi, phone ? 1 : .3); if (!best || sc > best.sc) best = { sc, H: hi, n };
      }
      D.sc = best.sc; let c = 0, y = 0; const cols = [[]];
      for (const it of items) { if (y && y + it.h > best.H + 1) { cols.push([]); c++; y = 0; } it.px = c * cw + G.SX; it.py = y; it.col = c; cols[c].push(it); y += it.h + G.SY; }
      const W = cols.length * cw * D.sc, H = Math.max(...cols.map(c => { const l = c[c.length - 1]; return l.py + l.h; })) * D.sc; D.w = W; D.h = H; D.x0 = D.x - G.BW / 2; D.y0 = D.y - G.BH / 2;
      D.plots = items.map(it => P[it.id] = { id: it.id, D, c: it.c, door: it.door, n: it.n, col: it.col, x: D.x0 + G.SX * .21 / 2 + (it.px - G.SX / 2) * D.sc, y: D.y0 + it.py * D.sc, w: G.PW * D.sc, h: it.h * D.sc, nh: it.h });
      D.plots.forEach((p, j) => { p.prev = D.plots[j - 1]; p.next = D.plots[j + 1]; });
    } else { D.sc = .22; D.w = G.BW * .8; D.h = Math.min(G.BH, 720) * .6; D.x0 = D.x - G.BW / 2; D.y0 = D.y - G.BH / 2; }
    D.rx = D.x0 + G.SX * .21 / 2;
    D.ground = closed(coast(corners({ x0: D.x0 + 6, y0: D.y0 - 120, w: Math.max(D.w, G.BW * .9), h: Math.max(D.h, G.BH * .8) + 130 }, 40), 18, i * 31 + 7));
  });
  /* back links that exist on this track, and their other end */
  Object.values(P).forEach(p => { p.back = p.c ? p.c.back.filter(b => P[b[0]]).map(b => ({ p: P[b[0]], why: b[1] })) : []; p.fwd = []; });
  Object.values(P).forEach(p => p.back.forEach(b => b.p.fwd.push({ p, why: b.why })));
  LAND = Object.entries(LANDS).map(([id, l], i) => {
    const ds = l.of.map(k => S[k]), pts = ds.flatMap(d => corners({ x0: d.x - G.BW / 2, y0: d.y - G.BH / 2 - 120, w: G.BW, h: G.BH + 120 }, l.isle ? 60 : 130)), ring = coast(pts, l.isle ? 42 : 78, 11 + i * 17), m = [0, 0];
    ring.forEach(p => { m[0] += p[0] / ring.length; m[1] += p[1] / ring.length; });
    const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
    return { id, ...l, ring, path: closed(ring), m, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], cont: l.isle ? [] : [.86, .7, .53, .35].map((f, j) => closed(ring.map((p, q) => { const w = 1 + .05 * Math.sin(q * .7 + j * 2); return [m[0] + (p[0] - m[0]) * f * w, m[1] + (p[1] - m[1]) * f * w]; }))) };
  });
  NODES = {}; ORDER.forEach(id => { NODES[id] = [POS[id][0] * G.GX - G.BW / 2 + G.SX * .105, POS[id][1] * G.GY]; });
  const bx = LAND.map(l => l.box), io = [NODES.in, NODES.ns];
  bounds = [Math.min(...bx.map(b => b[0]), ...io.map(p => p[0] - 100)), Math.min(...bx.map(b => b[1]), ...io.map(p => p[1] - 200)), Math.max(...bx.map(b => b[2]), ...io.map(p => p[0] + (phone ? 200 : 900))), Math.max(...bx.map(b => b[3]), ...io.map(p => p[1] + 200))];
  const lb = LAND.reduce((a, l) => [Math.min(a[0], l.box[0]), Math.min(a[1], l.box[1]), Math.max(a[2], l.box[2]), Math.max(a[3], l.box[3])], [1e9, 1e9, -1e9, -1e9]); G.frame = lb;
  /* depth thresholds, as the width of one lecture on screen */
  G.m = phone ? [10, 10, 112, 70] : [28, ME && ME.goal ? 214 : 132, 84, 30]; kFit = Math.min((vw - G.m[0] - G.m[1]) / (bounds[2] - bounds[0]), (vh - G.m[2] - G.m[3]) / (bounds[3] - bounds[1])); kMin = kFit * .54;
  const wf = kFit * G.BW, U = phone ? Math.min(vw * .9, 380) : Math.min(clamp(vw * .6, 560, 980), Math.max(420, (vh - 150) / .74));
  T = [0, wf * .66, Math.max(phone ? 74 : U * .125, wf * 1.3), phone ? U * .43 : U * .25, phone ? U * .68 : U * .47, U];
  G.notes = phone ? G.PW * .74 : Math.min(460, G.read * .6);
  G.cuts = phone ? [135, 205] : [164, 258]; G.lay = phone ? { a: 120, b: 158, c: 240, d: G.PW } : { a: 128, b: 176, c: 320, d: G.PW };
}
function corners(b, pad) { return [[b.x0 - pad, b.y0 - pad], [b.x0 + b.w + pad, b.y0 - pad], [b.x0 + b.w + pad, b.y0 + b.h + pad], [b.x0 - pad, b.y0 + b.h + pad]]; }

/* ---------- depth ---------- */
const NAMES = ['Whole course', 'Territories', 'Title', 'One line', 'One paragraph', 'One page', 'Full notes'];
const sx = x => (x - cam.x) * cam.k + vw / 2, sy = y => (y - cam.y) * cam.k + vh / 2, wx = x => (x - vw / 2) / cam.k + cam.x, wy = y => (y - vh / 2) / cam.k + cam.y;
let focusD = null, focusP = null, ground = false, lv = 0;
/* while a search is showing its places, the land stays open: it never closes into the one box */
const open = w => pins.length ? Math.max(w, T[1] * 1.13) : w;
function levelOf(k) { const w = open(k * G.BW); let l = 0; for (let i = 1; i < 6; i++) if (w >= T[i]) l = i; return l; }
const readK = p => G.read / p.w, plotW = p => p.w * cam.k;
const kMax = () => (focusP ? readK(focusP) : G.read / (G.PW * .22)) * (phone ? 2 : 1.3);

/* ================= Drawing the land ================= */
const Q = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const depthT = () => lramp(cam.k * G.BW, T[2], T[5]);
/* A lecture hangs to the right of the road. Its number slides up the road as the words below it grow. */
function node(D, k = cam.k) { const t = lramp(k * G.BW, T[2], T[5]); const h = D.hh || 68; return [D.rx, t >= 1 ? D.y0 - h / k : lerp(D.y - G.BH * .12, D.y0 - h / (T[5] / G.BW), smooth(t))]; }
function routeSeg(i) { const a = ORDER[i], b = ORDER[i + 1], t = smooth(depthT()), foot = D => D.y0 + D.h, p = S[a] ? node(S[a]) : NODES[a].slice(), q = S[b] ? node(S[b]) : NODES[b].slice(), ua = UP.has(a) ? -1 : 1, ub = UP.has(b) ? -1 : 1, dx = Math.abs(q[0] - p[0]), a0 = p.slice(), b0 = q.slice(); if (S[a] && ua > 0) p[1] = lerp(p[1], foot(S[a]), t); if (S[b] && ub < 0) q[1] = lerp(q[1], foot(S[b]), t); const dy = Math.abs(q[1] - p[1]);
  const d = ua === ub ? dy * (dx > G.GX * .4 ? .7 : .4) : ua > 0 ? G.BH * lerp(1.02, .42, t) : G.GX * .42; return [p, [p[0], p[1] + ua * d], [q[0], q[1] - ub * d], q, a0, b0]; }
function draw() {
  const k = cam.k, w = k * G.BW, px = 1 / k; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#F4F3EF'; ctx.fillRect(0, 0, vw, vh);
  /* the sea: a quiet grid of dots that keeps its density at every depth */
  let g = 500; while (g * k < 34) g *= 2; while (g * k > 68) g /= 2; ctx.fillStyle = '#DAD7CE'; for (let x = Math.ceil(wx(0) / g) * g; x < wx(vw); x += g) for (let y = Math.ceil(wy(0) / g) * g; y < wy(vh); y += g) ctx.fillRect(sx(x) - .75, sy(y) - .75, 1.5, 1.5);
  const W = () => ctx.setTransform(k * dpr, 0, 0, k * dpr, (vw / 2 - cam.x * k) * dpr, (vh / 2 - cam.y * k) * dpr); W(); ctx.lineJoin = ctx.lineCap = 'round';
  const vis = b => sx(b[2]) > -60 && sx(b[0]) < vw + 60 && sy(b[3]) > -60 && sy(b[1]) < vh + 60;
  for (const l of LAND) { if (!vis(l.box)) continue; ctx.strokeStyle = l.isle ? '#C9C5BA' : l.c; for (const [lw, a] of [[22, .05], [13, .07], [6, .1]]) { ctx.globalAlpha = a; ctx.lineWidth = lw * px; ctx.stroke(l.path); } ctx.globalAlpha = 1; ctx.fillStyle = l.soft; ctx.fill(l.path); ctx.globalAlpha = l.isle ? .5 : .75; ctx.lineWidth = 1.3 * px; ctx.stroke(l.path);
    const ca = .2 * (1 - lramp(w, T[4], T[5] * 1.6)); if (ca > .01) { ctx.globalAlpha = ca; ctx.lineWidth = px; l.cont.forEach(c => ctx.stroke(c)); } ctx.globalAlpha = 1; }
  /* districts, then the blocks inside them */
  const ga = lramp(w, T[2] * .9, T[3]), ba = lramp(w, T[5] * .955, T[5] * 1.02) * .9, D_ = Object.values(S).filter(D => sx(D.x + 900) > 0 && sx(D.x - 900) < vw && sy(D.y + G.BH) > 0 && sy(D.y - G.BH) < vh);
  if (ga > 0) for (const D of D_) { if (D.land.isle) continue; ctx.globalAlpha = ga * .42; ctx.fillStyle = '#fff'; ctx.fill(D.ground); ctx.globalAlpha = ga * .3; ctx.strokeStyle = D.land.c; ctx.lineWidth = px; if (!D.held && !D.plots.length) ctx.setLineDash([5 * px, 5 * px]); ctx.stroke(D.ground); ctx.setLineDash([]); }
  /* the main road */
  const cut = ORDER.indexOf(stops[Object.values(S).reduce((a, D) => D.held ? Math.max(a, D.i) : a, 0)].id), rw = lerp(1, 1.5, lramp(w, T[2], T[5]));
  for (const pass of [0, 1]) for (let i = 0; i < ORDER.length - 1; i++) { const s = routeSeg(i); ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(...s[4]); ctx.lineTo(...s[0]); ctx.bezierCurveTo(...s[1], ...s[2], ...s[3]); ctx.lineTo(...s[5]);
    if (!pass) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 7 * rw * px; } else if (i < cut) { ctx.strokeStyle = '#F2603C'; ctx.lineWidth = 3 * rw * px; } else { ctx.strokeStyle = '#A9A59C'; ctx.lineWidth = 2.2 * rw * px; ctx.setLineDash([1 * px, 7 * px]); } ctx.stroke(); ctx.setLineDash([]); }
  if (w < T[2]) { const a = 1 - lramp(w, T[2] * .9, T[2]); ctx.globalAlpha = a; for (const D of Object.values(S)) { ctx.beginPath(); ctx.arc(...node(D), (D.next ? 6 : 3.6) * px, 0, 7); ctx.fillStyle = D.held ? D.land.c : D.next ? '#F2603C' : '#fff'; ctx.strokeStyle = D.held || D.next ? '#fff' : '#A9A59C'; ctx.lineWidth = 1.4 * px; ctx.fill(); ctx.stroke(); const m = ME && ME.stops[D.id]; if (m && m.state !== 'open') { ctx.beginPath(); ctx.arc(...node(D), 8 * px, 0, 7); ctx.strokeStyle = m.state === 'here' ? '#1B1B1B' : '#1E9B57'; ctx.lineWidth = 2 * px; ctx.stroke(); } } ctx.globalAlpha = 1; }
  /* the whole course as one box, seen from furthest away */
  const fa = 1 - lramp(open(w), T[1] * .86, T[1] * 1.12); if (fa > 0) { const f = G.frame, pd = 260, my = (f[1] + f[3]) / 2; ctx.globalAlpha = fa; ctx.fillStyle = 'rgba(253,251,247,.88)'; ctx.strokeStyle = '#F2603C'; ctx.lineWidth = 1.4 * px; ctx.beginPath(); if (phone) { const mx = (f[0] + f[2]) / 2; ctx.moveTo(mx, f[1] - pd - 40 * px); ctx.lineTo(mx, f[1] - pd); ctx.moveTo(mx, f[3] + pd); ctx.lineTo(mx, f[3] + pd + 40 * px); } else { ctx.moveTo(f[0] - pd - 900, my); ctx.lineTo(f[0] - pd, my); ctx.moveTo(f[2] + pd, my); ctx.lineTo(f[2] + pd + 900, my); } ctx.stroke(); ctx.beginPath(); ctx.roundRect(f[0] - pd, f[1] - pd, f[2] - f[0] + pd * 2, f[3] - f[1] + pd * 2, 260); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  /* blocks and the street that runs through them, in the order they were taught */
  if (ba > 0) for (const D of D_) if (D.plots.length) {
    ctx.fillStyle = '#fff'; ctx.globalAlpha = ba; for (const p of D.plots) { ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 7 * D.sc * (phone ? 1 : 2)); ctx.fill(); }
    ctx.globalAlpha = ba; ctx.strokeStyle = D.land.c; ctx.lineWidth = Math.max(1.5 * px, 6 * D.sc); /* the first column stands on the main road; the others get a street of their own */
    for (let j = 1; j < D.plots.length; j++) { const a = D.plots[j - 1], b = D.plots[j]; if (a.col === b.col && a.col) { const g2 = a.x - G.SX * D.sc / 2; ctx.beginPath(); ctx.moveTo(g2, a.y + 30 * D.sc); ctx.lineTo(g2, b.y + 30 * D.sc); ctx.stroke(); } }
  }
  ctx.globalAlpha = 1;
  drawLinks(w, px); drawPins(px); drawWay(px);
}
/* roads between ideas: shown for the thing under the pointer, so the map never turns into string */
let hover = null;
function arc(a, b, px, lw, al) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], c = [mx - dy * .16, my + dx * .16]; ctx.globalAlpha = al; ctx.lineWidth = lw * px; ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...c, ...b); ctx.stroke(); ctx.beginPath(); ctx.arc(...a, 3.2 * px, 0, 7); ctx.arc(...b, 3.2 * px, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
function drawLinks(w, px) {
  if (!hover || way) return; ctx.strokeStyle = ctx.fillStyle = '#1B1B1B';
  if (S[hover] && w < T[5]) { const D = S[hover], n = {}; D.plots.forEach(p => { p.back.forEach(b => n[b.p.D.id] = (n[b.p.D.id] || 0) + 1); p.fwd.forEach(b => n[b.p.D.id] = (n[b.p.D.id] || 0) + 1); }); const at = node; for (const id in n) if (id !== D.id) arc(at(D), at(S[id]), px, .8 + n[id] * .7, .5); }
}
let pins = [];
function drawPins(px) { if (!pins.length) return; const r = clamp(cam.k * 26, 3.2, 7) * px; for (const p of pins) { ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, r, 0, 7); ctx.fillStyle = '#F2603C'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 * px; ctx.fill(); ctx.stroke(); } }
let way = null;
function drawWay(px) { if (!way) return; ctx.globalAlpha = .55; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#F4F3EF'; ctx.fillRect(0, 0, vw, vh); ctx.setTransform(cam.k * dpr, 0, 0, cam.k * dpr, (vw / 2 - cam.x * cam.k) * dpr, (vh / 2 - cam.y * cam.k) * dpr); ctx.globalAlpha = 1;
  const m = way.map(p => [p.x + p.w / 2, p.y + Math.min(p.h / 2, 60)]); for (const [c, lw] of [['#fff', 9], ['#F2603C', 4.5]]) { ctx.strokeStyle = c; ctx.lineWidth = lw * px; ctx.beginPath(); ctx.moveTo(...m[0]); for (let i = 1; i < m.length; i++) { const a = m[i - 1], b = m[i], dx = b[0] - a[0], dy = b[1] - a[1]; ctx.quadraticCurveTo((a[0] + b[0]) / 2 - dy * .12, (a[1] + b[1]) / 2 + dx * .12, ...b); } ctx.stroke(); } }

/* ================= Words on the land ================= */
const EL = {}; let names = [];
function make(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
function buildNames() {
  world.innerHTML = ''; for (const k in EL) delete EL[k]; names = [];
  LAND.filter(l => l.isle && !phone).forEach(l => { const D = S[l.of[0]]; names.push({ x: D.rx, y: D.y - G.BH * .12, lo: () => T[1], hi: () => T[2], z: () => 1, el: make(`<div class="place"><button type="button" class="isle" data-go="${D.id}">${esc(D.short)}</button></div>`) }); });
  LAND.filter(l => !l.isle).forEach(l => names.push({ x: l.m[0], y: l.m[1], lo: () => T[1], hi: () => T[2], z: () => clamp(Math.sqrt(cam.k * G.BW / T[1]) * .8, .7, 1.5), el: make(`<div class="place"><button type="button" class="terr halo" data-go="@${l.id}" style="--ci:${l.ci};--h:${l.soft}"><b>${l.id === 'camp' ? 'What to<br>build' : l.name}</b><span>${l.id === 'camp' ? 'What is worth<br>building?' : l.q}</span></button></div>`) }));
  const f = G.frame, io = (id, k, t, x, y, big, far, sub) => names.push({ x, y, far, fit: !!sub, lo: () => 0, hi: () => big ? T[1] : T[3], z: () => big ? 1 : lerp(clamp(cam.k / kFit, .9, 1.3) * (phone ? .75 : .82), phone ? .8 : 1, 1 - lramp(open(cam.k * G.BW), T[1] * .8, T[1] * 1.1)), el: make(`<div class="place"><button type="button" class="io${big ? ' big' : ''}${sub ? ' ph-no-capture mine ' + (id === 'cap' ? 'up' : 'one') : ''}" data-go="${id}">${k ? `<small>${k}</small>` : ''}<b>${t}</b>${big ? '<p>Everything between where you stand and where you want to be</p>' : sub ? `<p>${sub}</p>` : ''}</button></div>`) });
  io('@all', '', 'Process', (f[0] + f[2]) / 2, (f[1] + f[3]) / 2, 1); const my = (f[1] + f[3]) / 2; io('b1', 'Input', ME && ME.name ? esc(ME.name) + ', today' : 'You, today', ...NODES.in, 0, phone ? [(f[0] + f[2]) / 2, f[1] - 260, -52, -66] : [f[0] - 260, my, -162, -34], ME && esc(ME.start)); io('cap', 'Output', 'North Star', ...NODES.ns, 0, phone ? [(f[0] + f[2]) / 2, f[3] + 260, -52, 66] : [f[2] + 260, my, 38, -34], ME && esc(ME.goal));
  const nx = Object.values(S).find(D => D.next && !(D.land.isle && !phone)); /* the next session, named where you first look */
  if (nx) names.push({ x: nx.rx, y: nx.y - G.BH * .12, side: 1, lo: () => T[1], hi: () => T[2], z: () => 1, el: make(`<div class="place"><button type="button" class="nextup" data-go="${nx.id}" data-lv="3">Next${phone ? '' : ' · ' + niceDay(nx.s.date)}</button></div>`) });
  /* yours: a mark on each stop you have something on, and where you are now */
  if (ME) [...new Set([...Object.keys(ME.stops), ME.here])].forEach(id => { const D = S[id], m = ME.stops[id] || { state: 'here', label: '', tag: '' }, here = id === ME.here; if (!D || (m.state === 'open' && !here && !ME.staff)) return;
    names.push({ x: D.rx, y: D.y - G.BH * .12, side: 1, lo: () => T[1], hi: () => T[2], z: () => 1, el: make(`<div class="place"><button type="button" class="nextup pill ${here ? 'here' : m.state}${D.next || (D.land.isle && !phone) ? ' low' : ''}" data-go="${D.id}" data-lv="5">${here ? 'You are here' : m.state === 'done' ? '✓ ' + esc(m.label || D.short) : esc(m.label || D.short) + ': ' + esc(m.tag)}</button></div>`) }); });
  names.forEach(n => world.append(n.el));
  Object.values(S).forEach(D => { const m = ME && ME.stops[D.id]; D.el = make(`<div class="city${D.held ? '' : ' later'}${D.next ? ' next' : ''}${m ? ' ph-no-capture mine-' + (D.id === ME.here ? 'here' : m.state) : ''}" data-d="${D.id}" style="--c:${D.land.c};--ci:${D.land.ci};--h:${D.land.isle ? '#FBFAF7' : D.land.soft}"></div>`); D.lv = -1; world.append(D.el); });
}
const when = D => D.next ? 'Next · ' + niceDay(D.s.date) : D.s.date && D.s.kind !== 'step' ? niceDay(D.s.date) : '';
const mine = D => { const m = ME && ME.stops[D.id]; return m && m.tag ? `<span class="mine ${D.id === ME.here ? 'here' : m.state}">${D.id === ME.here ? 'You are here · ' : ''}${esc(m.tag)}</span>` : ''; };
function cityHTML(D, l) { const w = when(D) ? `<span class="when">${when(D)}</span>` : '', missing = /lec|m3/.test(D.s.kind) && !D.doc ? ' The notes are not on the map yet.' : '';
  return `<button type="button" class="in" data-go="${D.id}"><span class="no">${esc(D.num)}</span><span class="ct">${esc(l === 1 ? D.short : D.t)}</span>${l > 1 ? w : ''}${mine(D)}${l > 1 ? `<span class="cb">${esc(l === 3 ? (D.para || D.line) + missing : D.line)}</span>` : ''}</button>`; }
const put = (el, x, y, z) => { el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(4)})`; };
function flip(el, r) { if (el && !calm && Math.abs(r - 1) > .02 && r > .2 && r < 5) el.animate([{ transform: `scale(${r})` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.16,1,.3,1)' }); }
function words() {
  const w = cam.k * G.BW, wo = open(w);
  for (const n of names) { const on = wo >= n.lo() && wo < n.hi(); n.el.classList.toggle('on', on); if (on || n.was) { let x = sx(n.x), y = sy(n.y); if (n.far) { const t = 1 - smooth(lramp(wo, T[1] * .84, T[1] * 1.12)); x = lerp(x, sx(n.far[0]) + n.far[2], t); y = lerp(y, sy(n.far[1]) + n.far[3], t); if (phone && n.far[3] > 0) { x -= 66 * (1 - t); y -= 26 * (1 - t); } } if (n.fit) n.el.style.setProperty('--room', Math.max(86, vw - x - 26).toFixed(0) + 'px'); if (n.side) n.el.classList.toggle('flip', x + 15 + (n.wd || (n.wd = n.el.firstChild.offsetWidth)) > vw - 6); put(n.el, x, y, n.z()); } n.was = on; }
  const cl = w < T[2] ? 0 : w < T[3] ? 1 : w < T[4] ? 2 : w < T[5] ? 3 : 4;
  for (const D of Object.values(S)) {
    let l = cl; if (l === 4 && !D.plots.length) l = 3;
    const seen = l && sx(D.x + 640) > 0 && sx(D.x - 640) < vw && sy(D.y + G.BH * .7) > -40 && sy(D.y - G.BH * .7) < vh + 40;
    if (!seen) { if (D.lv !== 0) { D.el.style.display = 'none'; D.lv = 0; } continue; }
    const z = l === 1 ? Math.sqrt(w / T[2]) * (phone ? .92 : .96) : l === 2 ? Math.pow(w / T[3], .55) : l === 3 ? Math.pow(w / T[4], cl === 4 ? .35 : .5) : phone ? 1 : Math.pow(w / T[5], .3);
    const bw = l === 1 ? G.BW * 1.08 : l === 4 ? D.w : G.BW * .93, lay = Math.round((Math.min(bw * cam.k, vw * (l === 4 ? .9 : 2)) / z - 22) / 12) * 12;
    if (D.lv !== l) { const old = $('.ct', D.el), fs = old ? parseFloat(getComputedStyle(old).fontSize) * D.z : 0; D.el.innerHTML = cityHTML(D, l); D.el.dataset.lv = l; D.el.style.display = ''; const t = $('.ct', D.el); if (fs) { t.style.display = 'inline-block'; t.style.transformOrigin = '0 0'; flip(t, fs / (parseFloat(getComputedStyle(t).fontSize) * z)); } D.lv = l; D.lay = 0; }
    if (D.lay !== lay) { const b = $('.in', D.el); b.style.width = lay + 'px'; D.lay = lay; if (l === 4) D.hh = b.offsetHeight * z + 2; }
    D.z = z; const n = node(D); put(D.el, sx(n[0]), sy(n[1]), z);
  }
}

/* ================= Concepts: blocks you can walk into ================= */
const live = new Map(), notes = {}; let cssIn = false;
function tile(dk) { if (!cssIn) { cssIn = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'data/notes.css'; document.head.append(l); } return notes[dk] || (notes[dk] = fetch(BASE + 'data/' + dk + '.json').then(r => r.json()).then(j => { notes[dk].ok = j; dirty = true; return j; }).catch(() => { delete notes[dk]; })); }
const thumbOf = p => p.c.fig ? `<img alt="" loading="lazy" decoding="async" draggable="false" src="${BASE}thumbs/${p.id}.webp">` : '';
function sign(l, k) { return `<li><button type="button" data-go="${l.p.id}" style="--dc:${l.p.D.land.ci}"><span class="n">${esc(l.p.D.num)}</span><span>${esc(l.p.c.t)}</span>${l.why && l.why !== l.p.c.t ? `<small>${esc(l.why)}</small>` : ''}</button></li>`; }
function opening(p) { if (p.open != null) return p.open; const j = notes[p.D.dk] && notes[p.D.dk].ok; if (!j) return ''; const t = document.createElement('template'); t.innerHTML = j[p.c.id]; let o = ''; for (const e of t.content.querySelectorAll('p,li')) { if (o.length > 420) break; if (e.closest('figure,.wbx') || e.querySelector('mark.key,p,li')) continue; o += e.textContent.trim().replace(/\s+/g, ' ') + ' '; } return p.open = o.trim(); }
function plotHTML(p, l, foc) {
  if (p.door) { const [k, t, line, href, own] = p.door; return `<span class="no">${own ? '★' : '↗'}</span><div class="in"><span class="kind">${esc(k)}</span><h3 class="ttl">${esc(t)}</h3>${l === 'a' ? '' : `<p class="pk">${esc(line)}</p>`}${(l === 'd' || l === 'c') && href ? `<a class="open" href="${esc(href)}" target="${own === 1 ? '_top' : '_blank'}" rel="noopener">Open it</a>` : ''}</div>`; }
  const no = `<span class="no">${p.n}</span>`, t = `<h3 class="ttl">${esc(p.c.t)}</h3>`, k = `<p class="pk">${esc(p.c.key)}</p>`;
  if (l === 'a') return `${no}<div class="in">${t}</div>`; if (l === 'b') return `${no}<div class="in">${t}${k}</div>`; if (l === 'c') return `${no}<div class="in">${t}${k}${thumbOf(p) || `<p class="pe">${esc(opening(p))}</p>`}</div>`;
  const total = p.D.doc.secs.length, path = foc ? wayTo(p) : [], crumb = `<p class="crumb"><span>${esc(p.D.short)}, ${p.n} of ${total}</span>${path.length > 2 ? `<button type="button" class="rt" data-way="${p.id}">How do I get here? ${path.length} steps</button>` : ''}</p>`; if (!foc) return `${no}<div class="in">${crumb}${t}${k}${thumbOf(p)}</div>`;
  const nx = p.next && !p.next.door ? p.next : null, nd = nx ? null : nextCity(p.D);
  return `${no}<div class="in">${crumb}${t}<div class="doc read ${p.D.doc.cls}"><div class="wait"></div></div><footer class="signs">${p.back.length ? `<div><h4>Builds on</h4><ul>${p.back.map(sign).join('')}</ul></div>` : ''}${p.fwd.length ? `<div><h4>Leads to</h4><ul>${p.fwd.slice(0, 5).map(sign).join('')}</ul></div>` : ''}<div class="row">${nx ? `<button type="button" class="nx" data-go="${nx.id}">Next: ${esc(nx.c.t)}</button>` : nd ? `<button type="button" class="nx" data-go="${nd.id}">Next lecture: ${esc(nd.short)}</button>` : ''}</div></footer></div>`;
}
const nextCity = D => { for (let i = D.i + 1; i < stops.length; i++) if (S[stops[i].id].plots.length) return S[stops[i].id]; return null; };
function fillNotes(p, el) { const box = $('.doc', el); if (!box) return; const go = j => { if (!j || !el.isConnected || el._p !== p) return; box.style.setProperty('--mk', p.D.land.mk); box.innerHTML = `<section class="s">${j[p.c.id]}</section>`; };
  notes[p.D.dk] && notes[p.D.dk].ok ? go(notes[p.D.dk].ok) : tile(p.D.dk).then(go); }
function blocks() {
  const w = cam.k * G.BW, keep = new Set(); pickFocus();
  if (w >= T[5]) for (const D of Object.values(S)) { if (!D.plots.length || sx(D.x0 + D.w) < 0 || sx(D.x0) > vw || sy(D.y0 + D.h) < 0 || sy(D.y0) > vh) continue; if (D.dk) tile(D.dk);
    for (const p of D.plots) { const foc = p === focusP, x = sx(p.x), y = sy(p.y), pw = p.w * cam.k; if (!foc && (x + pw < -40 || x > vw + 40 || y + p.h * cam.k < -40 || y > vh + 40)) continue; keep.add(p.id);
      const l = pw >= G.notes ? 'd' : pw >= G.cuts[1] ? 'c' : pw >= G.cuts[0] ? 'b' : 'a', lay = G.lay[l], z = pw / lay; let el = live.get(p.id);
      if (!el) { el = make(`<article class="plot${p.door ? ' door' : ''}${p.door && p.door[4] ? ' mine ph-no-capture' : ''}" tabindex="0" data-p="${p.id}" style="--c:${D.land.c};--ci:${D.land.ci}"></article>`); live.set(p.id, el); world.append(el); el._p = p; }
      const sig = l + (l === 'd' && foc ? '!' : l === 'c' && p.c && !p.c.fig && notes[p.D.dk] && notes[p.D.dk].ok ? '+' : '');
      if (el._sig !== sig) { const o = $('.ttl', el), fs = o ? parseFloat(getComputedStyle(o).fontSize) * el._z : 0; el.innerHTML = plotHTML(p, l, foc); el.dataset.lv = l; el._sig = sig; el.style.width = lay + 'px'; el.style.setProperty('--sx', (-G.SX / 2 * lay / G.PW).toFixed(1) + 'px');
        const free = l === 'd' && foc; el.style.height = free ? 'auto' : p.nh * lay / G.PW + 'px'; el.style.minHeight = free ? p.nh + 'px' : ''; el.classList.toggle('focus', free); el.classList.toggle('walked', walked.has(p.id)); if (free && !p.door) fillNotes(p, el);
        const n = $('.ttl', el); if (fs) flip(n, fs / (parseFloat(getComputedStyle(n).fontSize) * z)); }
      el._z = z; put(el, x, y, z); } }
  for (const [id, el] of live) if (!keep.has(id)) { el.remove(); live.delete(id); }
}
/* the concept you are standing on */
let aim = null; /* where the last zoom pointed */
function pickFocus() {
  const ax = aim ? wx(aim[0]) : cam.x, ay = aim ? wy(aim[1]) : cam.y; let bd = 1e12; focusD = null;
  for (const D of Object.values(S)) { const dx = Math.max(D.x0 - ax, 0, ax - D.x0 - D.w), dy = Math.max(D.y0 - ay, 0, ay - D.y0 - D.h), d = dx * dx + dy * dy + 1e-3 * ((D.x - ax) ** 2 + (D.y - ay) ** 2); if (d < bd) { bd = d; focusD = D; } }
  if (cam.k * G.BW < T[5] || !focusD || !focusD.plots.length) { if (!flight || !flight.p) focusP = null; setGround(false); return; }
  const cur = focusP && focusP.D === focusD ? focusP : null, el = cur && live.get(cur.id);
  if (flight && flight.p) focusP = flight.p;
  else if (cur && ground) focusP = cur;
  else if (cur && el && el._sig === 'd!' && !aim && ax > cur.x && ax < cur.x + cur.w && ay > cur.y && ay < cur.y + el.offsetHeight * el._z / cam.k) focusP = cur;
  else { let b = null, d0 = 1e12; for (const p of focusD.plots) { const dx = Math.max(p.x - ax, 0, ax - p.x - p.w), dy = Math.max(p.y - ay, 0, ay - p.y - p.h), d = dx * dx + dy * dy; if (d < d0) { d0 = d; b = p; } } focusP = b; }
}
function setGround(v) { if (ground === v) return; ground = v; document.body.classList.toggle('ground', v); if (v) { note('mapbeta_read', { concept: focusP.id }); arrive = Date.now(); if (!store.get('c8zoom-read')) hint(coarse ? 'Swipe to read. Pinch to zoom out.' : 'Scroll to read. Esc to zoom out.', 4200), store.set('c8zoom-read', 1); } else walk(); }
let arrive = 0; function walk(force) { const p = lastRead; if (p && (force || Date.now() - arrive > 5000) && !walked.has(p.id)) { walked.add(p.id); store.set('c8zoom-walked', [...walked].join(',')); const el = live.get(p.id); el && el.classList.add('walked'); } }
let lastRead = null;
/* how far the text on the ground runs, in screen px of camera travel */
function groundRange() { const el = live.get(focusP.id), z = focusP.w * cam.k / G.PW, h = (el ? el.offsetHeight : focusP.nh) * z, top = phone ? 64 : 84, a = focusP.y + (vh / 2 - top) / cam.k, b = focusP.y + (h - vh / 2 + (phone ? 72 : 46)) / cam.k; return [a, Math.max(a, b)]; }

/* ================= Frame loop ================= */
let dirty = true, moving = 0, last = 0, flight = null, zoomTo = null, glide = null, settleT = 0;
const wake = () => { dirty = true; };
function still() { world.parentNode.classList.remove('moving'); moving = 0; settled(); }
function frame(t) {
  const dt = Math.min(48, t - last || 16); last = t;
  if (flight) stepFlight(t); else if (zoomTo) stepZoom(dt); else if (glide) stepGlide(dt);
  if (dirty) { dirty = false; if (!moving) stage.classList.add('moving'); moving = t; clampCam(); lv = levelOf(cam.k); blocks(); words(); draw(); chrome(); }
  else if (moving && t - moving > 150 && !drag) still();
  requestAnimationFrame(frame);
}
function clampCam() { cam.k = clamp(cam.k, kMin, Math.max(kMax(), flight ? 99 : 0)); const m = 300; cam.x = clamp(cam.x, bounds[0] - m, bounds[2] + m); cam.y = clamp(cam.y, bounds[1] - m, bounds[3] + m); }
function stepZoom(dt) { const f = 1 - Math.exp(-dt / 58), lk = Math.log(cam.k), tk = Math.log(zoomTo.k), nk = Math.abs(tk - lk) < .0015 ? tk : lk + (tk - lk) * f; const ax = wx(zoomTo.x), ay = wy(zoomTo.y); cam.k = Math.exp(nk); cam.x = ax - (zoomTo.x - vw / 2) / cam.k; cam.y = ay - (zoomTo.y - vh / 2) / cam.k; dirty = true; if (nk === tk) zoomTo = null; }
function stepGlide(dt) { const f = Math.exp(-dt / 320); if (!glide.y0) cam.x -= glide.vx * dt / cam.k; cam.y -= glide.vy * dt / cam.k; glide.vx *= f; glide.vy *= f; if (ground) { const r = groundRange(), c = clamp(cam.y, r[0], r[1]); if (c !== cam.y) { cam.y = c; glide = null; dirty = true; return; } } dirty = true; if (Math.hypot(glide.vx, glide.vy) < .02) glide = null; }
/* a flight goes up, across and down, so you see what lies between two ideas (van Wijk and Nuij) */
function fly(x, y, k, o = {}) {
  k = clamp(k, kMin, 9); zoomTo = glide = aim = null; if (!o.p || o.p !== focusP) setGround(false); if (calm || o.now) { Object.assign(cam, { x, y, k }); flight = null; focusP = o.p || null; dirty = true; if (o.p) { flight = { p: o.p }; clampCam(); blocks(); flight = null; land(o.p); } o.then && o.then(); return; }
  const w0 = vw / cam.k, w1 = vw / k, dx = x - cam.x, dy = y - cam.y, u = Math.hypot(dx, dy), rho = 1.32, r2 = rho * rho; let S_, at;
  if (u < w0 * .002) { S_ = Math.abs(Math.log(w1 / w0)) / rho; const d = w1 < w0 ? -1 : 1; at = s => [0, w0 * Math.exp(d * rho * s)]; }
  else { const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * u * u) / (2 * w0 * r2 * u), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * u * u) / (2 * w1 * r2 * u), r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1); S_ = (r1 - r0) / rho; at = s => { const c = Math.cosh(r0); return [w0 / (r2 * u) * (c * Math.tanh(rho * s + r0) - Math.sinh(r0)), w0 * c / Math.cosh(rho * s + r0)]; }; }
  flight = { t0: 0, x: cam.x, y: cam.y, dx, dy, S: S_, at, x1: x, y1: y, k1: k, dur: o.dur || clamp(S_ * 430, 320, 1700), p: o.p, then: o.then }; dirty = true;
}
function stepFlight(t) { const f = flight; if (!f.t0) f.t0 = t; const e = clamp((t - f.t0) / f.dur, 0, 1), s = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; const [u, w] = f.at(s * f.S); cam.x = f.x + f.dx * u; cam.y = f.y + f.dy * u; cam.k = vw / w; dirty = true; if (e >= 1) { Object.assign(cam, { x: f.x1, y: f.y1, k: f.k1 }); flight = null; if (f.p) land(f.p); f.then && f.then(); } }
function land(p) { focusP = p; lastRead = p; setGround(true); dirty = true; }
function halt() { if (flight) { const p = flight.p; flight = null; if (p) focusP = null; } glide = null; }

/* ---------- going places ---------- */
const kFor = l => ({ 0: kMin * 1.04, 1: kFit, 2: Math.min(T[2] * 1.42, T[3] * .95) / G.BW, 3: Math.min(T[3] * 1.45, T[4] * .95) / G.BW, 4: Math.min(T[4] * 1.4, T[5] * .95) / G.BW })[l];
function goLevel(D, l, o) {
  if (l <= 1) { const m = l && pins.length && vw > 1000 ? [378, G.m[1], G.m[2], G.m[3]] : G.m, k = m === G.m ? kFor(l) : Math.min((vw - m[0] - m[1]) / (bounds[2] - bounds[0]), kFit); return fly((bounds[0] + bounds[2]) / 2 + (m[1] - m[0]) / 2 / k, (bounds[1] + bounds[3]) / 2 - (m[2] - m[3]) / 2 / k, k, o); }
  if (l >= 5 && D.plots.length) { const top = (phone ? 72 : 80) + (D.hh || (phone ? 64 : 68)), bot = phone ? 70 : 34, k = Math.max(T[5] * 1.03 / G.BW, Math.min(G.cuts[0] * 1.04 / (G.PW * D.sc), vw * .9 / D.w), Math.min((vw * (phone ? .93 : .86)) / D.w, phone ? 9 : (vh - top - bot) / D.h, (phone ? 176 : G.notes * .92) / (G.PW * D.sc))); const tall = D.h * k > vh - top - bot; return fly(D.x0 + D.w / 2 + (phone ? 0 : 6 / k), tall ? D.y0 + (vh / 2 - top) / k : D.y0 + (D.doc ? G.BH : D.h) / 2 - (top - bot) / 2 / k, k, o); }
  const k = kFor(Math.min(l, 4)); fly(phone && l > 2 ? D.rx + (vw / 2 - 30) / k : D.x, l === 2 ? D.y : node(D, k)[1] + vh * (phone ? .28 : .2) / k, k, o);
}
function goPlot(p, o = {}) { if (p.door && !o.stay && lv >= 5 && focusP === p && ground) return; const k = readK(p); fly(p.x + p.w / 2, p.y + (vh / 2 - (phone ? 64 : 84)) / k, k, { p, ...o }); }
function go(id, o) {
  if (id === '@all') return goLevel(null, 1, o); if (id[0] === '@') { const b = LAND.find(l => l.id === id.slice(1)).box; return fly((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, clamp(Math.min((vw * .84) / (b[2] - b[0]), (vh * .8) / (b[3] - b[1])), T[2] * 1.04 / G.BW, T[3] * .96 / G.BW), o); }
  if (P[id]) return goPlot(P[id], o); if (/\./.test(id)) { const alt = swap(id); if (alt) return go(alt, o); }
  const D = S[id] || Object.values(S).find(d => d.dk === id) || S[id.replace(/n$/, '')]; if (D) goLevel(D, 5, o);
}
/* a link to the other track's notes: change track, then go */
function swap(id) { const dk = id.split('.')[0]; if (!DATA.docs[dk]) return null; const s = stops.find(s => !s.v.all && ['code', 'nocode'].some(t => s.v[t].doc === dk)); if (!s) return null; setTrack(s.v.code.doc === dk ? 'code' : 'nocode'); return P[id] ? id : null; }
function deeper() { const D = focusD; if (ground) return; if (lv >= 5 && focusP) return goPlot(focusP); if (lv === 4 && D && !D.plots.length) return; const l = lv + 1; if (l === 1) return goLevel(null, 1); goLevel(D, l); }
function rise() { if (way && !ground) return endWay(); const D = focusD; if (ground || (focusP && plotW(focusP) >= G.notes)) return goLevel(D, 5); if (lv <= 1) return goLevel(null, 0); goLevel(D, lv - 1); }

/* ---------- when the camera comes to rest ---------- */
let zoomDir = 0;
function settled() {
  if (focusP && !flight && !zoomTo && !drag) { const r = plotW(focusP) / G.read; const p = focusP;
    if (!ground && ((zoomDir > 0 && r >= .66) || (zoomDir <= 0 && r >= .94))) { zoomDir = 0; const k = readK(p); return fly(p.x + p.w / 2, p.y + (vh / 2 - (phone ? 64 : 84)) / k, k, { p, dur: 340 }); } }
  aim = null; $$('.city .in,.plot').forEach(e => { e.style.willChange = ''; }); address(); if (lv >= 1 && store.get('c8zoom-hint') !== '1' && zoomDir) { store.set('c8zoom-hint', '1'); hint(); }
  const sig = lv + (ground ? 'n' : ''); if (sig !== settled.was) { settled.was = sig; note('mapbeta_depth', { depth: ground ? 'Full notes' : NAMES[lv], at: focusP ? focusP.id : focusD && lv > 1 ? focusD.id : '' }); }
}
const DEPTH = { 2: 'title', 3: 'line', 4: 'paragraph' };
function address(push) { const D = focusD, h = ground && focusP ? '#' + focusP.id.replace('.', '/') : lv >= 5 && D ? '#' + D.id : lv >= 2 && D ? '#' + D.id + ':' + DEPTH[lv] : ''; if (location.hash === h || (!h && !location.hash)) return; try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) {} }
function fromAddress(now) { const m = decodeURIComponent(location.hash.slice(1)).match(/^([A-Za-z]+\d*n?)(?:[/.](\w+)|~(\d+))?(?::(\w+))?$/); if (!m) return false; const o = now ? { now: true } : {}; if (m[3] && P[m[1] + '~' + m[3]]) { go(m[1] + '~' + m[3], o); return true; } const id = m[2] ? m[1] + '.' + m[2] : m[1]; if (m[2]) { if (!P[id] && !swap(id)) return false; go(id, o); return true; } const at = () => S[m[1]] || Object.values(S).find(d => d.dk === m[1]); if (!at()) swap(m[1] + '.'); const D = at(); if (!D) return false; const l = +(Object.keys(DEPTH).find(k => DEPTH[k] === m[4]) || 5); goLevel(D, l, o); return true; }
const mark = () => { try { history.pushState(null, '', location.hash || location.pathname + location.search); } catch (e) {} };

/* ================= Hands: wheel, touch, mouse, keys ================= */
let wheelAt = 0, wheelMode = '', push = 0; /* push: how hard you scroll against the end of the notes before you rise */
stage.addEventListener('wheel', e => {
  e.preventDefault(); const now = e.timeStamp, fresh = now - wheelAt > 190; wheelAt = now; const u = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? vh : 1, dy = e.deltaY * u, dx = e.deltaX * u; if (flight && !fresh) return; halt(); if (fresh) wheelMode = '';
  /* On the ground, scrolling over the text reads it, like any page. At its end, or over the land, scrolling is zooming again. */
  if (!e.ctrlKey && !e.metaKey && ground && focusP && wheelMode !== 'zoom' && e.target.closest && e.target.closest('.plot.focus')) { const r = groundRange(), y = clamp(cam.y + dy / cam.k, r[0], r[1]); if (y !== cam.y) { wheelMode = 'read'; push = 0; cam.y = y; if (y === r[1]) walk(true); dirty = true; return; } if (wheelMode === 'read' || dy < 0 || (push += dy) < 300) return; } push = 0;
  if (Math.abs(dx) > Math.abs(dy) * 1.6 && !e.ctrlKey) { const sd = ground && sideways(e.target); if (sd) { sd.scrollLeft += dx; return; } cam.x += dx / cam.k; dirty = true; aim = null; return; }
  wheelMode = 'zoom'; zoomBy(Math.exp(-dy * (e.ctrlKey ? .0125 : .0021)), e.clientX, e.clientY);
}, { passive: false });
function zoomBy(f, x, y) { const from = zoomTo ? zoomTo.k : cam.k, k = clamp(from * f, kMin, kMax()); zoomDir = f > 1 ? 1 : -1; if (f < 1) setGround(false); aim = f > 1 ? [x, y] : null; zoomTo = { k, x, y }; dirty = true; }

let drag = null; const pts = new Map();
stage.addEventListener('pointerdown', e => { if (e.button) return; if (e.pointerType === 'mouse' && ground && e.target.closest('.plot.focus .doc,.plot.focus .ttl')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); halt(); zoomTo = null; drag = { x: e.clientX, y: e.clientY, moved: 0, vx: 0, vy: 0, t: performance.now(), over: 0, el: e.target, side: ground ? sideways(e.target) : null }; if (pts.size === 2) startPinch(); });
/* a wide table or sketch inside the notes still slides sideways */
function sideways(t) { for (let e = t; e && e !== stage; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e; return null; }
function startPinch() { const [a, b] = [...pts.values()]; drag.moved = 99; drag.pinch = { d: Q(a, b), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; }
addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse' && !e.buttons) over(e); return; } const o = pts.get(e.pointerId), n = [e.clientX, e.clientY]; pts.set(e.pointerId, n); if (!drag) return;
  if (pts.size >= 2) { if (!drag.pinch) startPinch(); const [a, b] = [...pts.values()], d = Q(a, b), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, q = drag.pinch, ax = wx(q.x), ay = wy(q.y), f = d / q.d; zoomDir = f >= 1 ? 1 : -1; if (f < .997) setGround(false); aim = f > 1 ? [x, y] : null; cam.k = clamp(cam.k * f, kMin, kMax()); cam.x = ax - (x - vw / 2) / cam.k; cam.y = ay - (y - vh / 2) / cam.k; drag.pinch = { d, x, y }; dirty = true; return; }
  const dx = n[0] - o[0], dy = n[1] - o[1]; drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved < (e.pointerType === 'mouse' ? 4 : 8)) return; stage.classList.add('drag'); try { stage.setPointerCapture(e.pointerId); } catch (x) {}
  if (drag.side && (drag.slide || Math.abs(dx) > Math.abs(dy))) { drag.slide = 1; drag.side.scrollLeft -= dx / (plotW(focusP) / G.PW); return; }
  const t = performance.now(), dt = Math.max(1, t - drag.t); drag.t = t; drag.vx = lerp(drag.vx, dx / dt, .4); drag.vy = lerp(drag.vy, dy / dt, .4); zoomDir = 0; aim = null;
  if (ground && focusP) { const r = groundRange(), out = cam.y < r[0] ? r[0] - cam.y : cam.y > r[1] ? cam.y - r[1] : 0; cam.y -= dy / cam.k * (out ? .4 : 1); drag.over = cam.y > r[1] ? (cam.y - r[1]) * cam.k : 0; if (drag.over) walk(true); if (e.pointerType === 'mouse' && Math.abs(dx) > 1) cam.x -= dx / cam.k; } else { cam.x -= dx / cam.k; cam.y -= dy / cam.k; } dirty = true;
});
let dragged = false;
function up(e) { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size) { drag && (drag.pinch = null); return; } const d = drag; drag = null; stage.classList.remove('drag'); if (!d) return; dragged = d.moved >= (e.pointerType === 'mouse' ? 4 : 8); if (dragged) setTimeout(() => { dragged = false; }, 60);
  if (ground && focusP) { const r = groundRange(); if (d.over > 56 && focusP.next && !focusP.next.door) return goPlot(focusP.next, { dur: 420 }); if (cam.y < r[0] || cam.y > r[1]) return fly(focusP.x + focusP.w / 2, clamp(cam.y, r[0], r[1]), cam.k, { p: focusP, dur: 260 }); }
  if (dragged && !d.pinch && performance.now() - d.t < 70 && Math.hypot(d.vx, d.vy) > .12) glide = { vx: ground ? 0 : d.vx, vy: d.vy }; moving = moving || 1; }
addEventListener('pointerup', up); addEventListener('pointercancel', up);
['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, e => e.preventDefault()));

/* a tap goes one step closer to what you tapped */
let tapped = 0;
stage.addEventListener('click', e => {
  if (dragged) { e.preventDefault(); e.stopPropagation(); return; } const a = e.target.closest('[data-go]'), r = e.target.closest('[data-way]'), pl = e.target.closest('.plot'), st = e.target.closest('[data-stop]');
  if (st) return stepWay(+st.dataset.stop); if (r) { mark(); return startWay(P[r.dataset.way]); } if (e.target.closest('a[href]') && !a) return;
  if (a) { if (a.tagName === 'A' && (e.metaKey || e.ctrlKey)) return; e.preventDefault(); mark(); const id = a.dataset.go, D = S[id]; if (D && a.dataset.lv) return goLevel(D, +a.dataset.lv); if (D && a.closest('.city')) return lv >= 5 ? goLevel(D, 5) : lv === 4 && !D.plots.length ? null : goLevel(D, lv + 1); return go(id); }
  if (pl) { const p = P[pl.dataset.p]; if (p === focusP && ground) return; mark(); return goPlot(p); }
  if (ground) return rise();
  const x = wx(e.clientX), y = wy(e.clientY), D = lv >= 2 && Object.values(S).find(d => x > d.x0 - 40 && x < d.x0 + d.w + 40 && y > d.y0 - 40 && y < d.y0 + d.h + 40); if (D && !(lv === 4 && !D.plots.length)) { mark(); if (lv < 5) return goLevel(D, lv + 1); }
  if (lv < 2) { const l = LAND.find(l => x > l.box[0] && x < l.box[2] && y > l.box[1] && y < l.box[3]); if (l && !l.isle) return go(lv ? '@' + l.id : '@all'); }
  const now = performance.now(); if (now - tapped < 320) zoomBy(2.1, e.clientX, e.clientY); tapped = now;
}, true);
function over(e) { const t = e.target.closest ? e.target.closest('.plot,.city') : null; let h = t ? t.dataset.p || t.dataset.d : null; if (!h && lv >= 2 && lv < 5 && e.target.closest && e.target.closest('#stage')) { const x = wx(e.clientX), y = wy(e.clientY), D = Object.values(S).find(d => x > d.x0 && x < d.x0 + d.w && y > d.y0 && y < d.y0 + d.h); h = D ? D.id : null; } if (h !== hover) { hover = h; dirty = true; } }

addEventListener('keydown', e => {
  if (e.target === $('#q')) return; if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, page = vh * .8;
  if (k === '/' ) { e.preventDefault(); $('#q').focus(); return; } if (k === '+' || k === '=') return deeper(); if (k === '-' || k === '_') return rise(); if (k === 'Escape') { if (pins.length) return clearFind(); return rise(); } if (k === '0' || k === 'Home') return goLevel(null, 1);
  if (k === 'Enter' && document.activeElement.classList.contains('plot')) { mark(); return goPlot(P[document.activeElement.dataset.p]); }
  if (way && (k === 'ArrowRight' || k === 'ArrowLeft')) return stepWay(wayAt + (k === 'ArrowRight' ? 1 : -1));
  if (ground && focusP) { const r = groundRange(), mv = { ArrowDown: 70, ArrowUp: -70, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page }[k]; if (mv) { e.preventDefault(); const y = clamp(cam.y + mv / cam.k, r[0], r[1]); if (y === r[1]) walk(true); return fly(cam.x, y, cam.k, { p: focusP, dur: 160 }); } if (k === 'ArrowRight' && focusP.next) return goPlot(focusP.next); if (k === 'ArrowLeft' && focusP.prev) return goPlot(focusP.prev); return; }
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k]; if (d) { e.preventDefault(); fly(cam.x + d[0] * vw * .3 / cam.k, cam.y + d[1] * vh * .3 / cam.k, cam.k, { dur: 260 }); }
});
$('#in').onclick = deeper; $('#out').onclick = rise; $('#up').onclick = rise;

/* ================= What floats: depth, where you are, find, the way there ================= */
const rungs = $('#rungs'), rule = $('.rule'); rungs.innerHTML = NAMES.map((n, i) => `<li style="top:${i / 6 * 100}%"><button type="button" data-l="${i}">${n}</button></li>`).join('');
rungs.onclick = e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled')) return; const l = +b.dataset.l; mark(); if (l === 6) { const p = focusP || (focusD && focusD.plots[0]); if (p) goPlot(p); } else goLevel(focusD || S.L1, l); };
function depthPos() { const w = cam.k * G.BW, wn = focusD ? G.notes / (G.PW * focusD.sc) * G.BW : T[5] * 3, wr = focusD ? G.read / (G.PW * focusD.sc) * G.BW : wn * 2, st = [kMin * G.BW, kFor(1) * G.BW, kFor(2) * G.BW, kFor(3) * G.BW, kFor(4) * G.BW, T[5] * 1.1, wr]; if (ground) return 6; for (let i = 0; i < 6; i++) if (w < st[i + 1]) return i + lramp(w, st[i], st[i + 1]); return 6; }
function depthSet(v) { v = clamp(v, 0, 6); const D = focusD || S.L1, wr = G.read / (G.PW * D.sc), st = [kMin, kFor(1), kFor(2), kFor(3), kFor(4), T[5] * 1.1 / G.BW, D.plots.length ? wr : T[5] * 1.1 / G.BW], i = Math.min(5, Math.floor(v)); halt(); if (v < 5.9) setGround(false); zoomDir = 1; aim = null; if (cam.k * G.BW < T[2]) { cam.x = lerp(cam.x, D.x, .2); cam.y = lerp(cam.y, D.y, .2); } zoomTo = { k: Math.exp(lerp(Math.log(st[i]), Math.log(st[i + 1]), v - i)), x: vw / 2, y: vh / 2 }; dirty = true; }
rule.addEventListener('pointerdown', e => { if (e.target.closest('#rungs button')) return; const r = rule.getBoundingClientRect(), mv = ev => depthSet((ev.clientY - r.top) / r.height * 6); mv(e); rule.setPointerCapture(e.pointerId); rule.onpointermove = mv; rule.onpointerup = () => { rule.onpointermove = null; }; });
const thumb = $('#thumb'), crumb = $('#crumb'), mini = $('#mini'), mc = mini.getContext('2d'); let crumbSig = null, rung = -1, miniBase;
function chrome() {
  document.body.classList.toggle('near', lv >= 1); document.body.classList.toggle('near2', lv >= 2); if (lv >= 2 && !ground && !$('#hint').hidden && store.get('c8zoom-hint') !== '1') { store.set('c8zoom-hint', '1'); hint(); }
  const d = depthPos(), l = ground ? 6 : lv === 5 && focusP && plotW(focusP) >= G.notes ? 6 : lv; thumb.style.top = d / 6 * 100 + '%'; const end = lv >= 2 && focusD && !focusD.plots.length; $('#in').disabled = ground || (end && lv >= 4); $('#out').disabled = !lv && cam.k <= kFor(0) * 1.02; if (end !== chrome.end) { chrome.end = end; $$('button', rungs).forEach((b, i) => i > 4 && end ? b.setAttribute('aria-disabled', 'true') : b.removeAttribute('aria-disabled')); }
  if (l !== rung) { rung = l; $$('li', rungs).forEach((e, i) => i === l ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current')); }
  const L = focusD && LAND.find(x => x.of.includes(focusD.id)), sig = lv < 2 ? '' : [L.id, focusD.id, lv >= 5 && ground && focusP ? focusP.id : ''].join('|');
  if (sig !== crumbSig) { crumbSig = sig; crumb.innerHTML = !sig ? '<a href="/">Go to the current map</a>' : (L.isle ? '' : `<button type="button" data-g="@${L.id}">${L.name}</button><span>›</span>`) + `<button type="button" data-g="${focusD.id}">${esc(focusD.num)} ${esc(focusD.short)}</button>` + (ground && focusP ? `<span>›</span><button type="button" data-g="${focusP.id}">${esc(focusP.c ? focusP.c.t : focusP.door[1])}</button>` : ''); }
  if (!phone) drawMini(); if (way) placeStops();
}
crumb.onclick = e => { const b = e.target.closest('[data-g]'); if (b) { mark(); go(b.dataset.g); } };
function drawMini() { const W = 168, bw = bounds[2] - bounds[0], bh = bounds[3] - bounds[1], s = W / bw, H = bh * s; if (!miniBase) { mini.width = W * dpr; mini.height = H * dpr; mini.style.width = W + 'px'; mini.style.height = H + 'px'; miniBase = document.createElement('canvas'); miniBase.width = mini.width; miniBase.height = mini.height; const c = miniBase.getContext('2d'); c.setTransform(s * dpr, 0, 0, s * dpr, -bounds[0] * s * dpr, -bounds[1] * s * dpr); LAND.forEach(l => { c.fillStyle = l.isle ? '#D4D1C9' : l.c; c.globalAlpha = l.isle ? 1 : .5; c.fill(l.path); }); }
  mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, mini.width, mini.height); mc.drawImage(miniBase, 0, 0); mc.setTransform(dpr, 0, 0, dpr, 0, 0); const x = (wx(0) - bounds[0]) * s, y = (wy(0) - bounds[1]) * s, w = vw / cam.k * s, h = vh / cam.k * s; mc.strokeStyle = '#1B1B1B'; mc.lineWidth = 1.5; if (w > 9) mc.strokeRect(x, y, w, h); else { mc.fillStyle = '#F2603C'; mc.strokeStyle = '#fff'; mc.beginPath(); mc.arc(x + w / 2, y + h / 2, 5, 0, 7); mc.fill(); mc.stroke(); } }
mini.onclick = e => { const r = mini.getBoundingClientRect(), x = bounds[0] + (e.clientX - r.left) / r.width * (bounds[2] - bounds[0]), y = bounds[1] + (e.clientY - r.top) / r.height * (bounds[3] - bounds[1]); mark(); fly(x, y, kFor(2)); };

/* find: every place that mentions it lights up, at every depth */
const q = $('#q'), hits = $('#hits'); let TEXT = null, found = [], pick = 0, ft;
const loadText = () => TEXT || (TEXT = fetch(BASE + 'data/text.json').then(r => r.json()).then(j => { const o = {}; for (const k in j) o[k] = ' ' + j[k].toLowerCase(); TEXT.ok = o; if (q.value) find(); }));
q.onfocus = loadText; q.oninput = () => { clearTimeout(ft); ft = setTimeout(find, 90); };
function find() {
  const v = q.value.trim().toLowerCase(); if (v.length < 2) return clearFind(true); const tk = v.split(/\s+/), re = tk.map(t => new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')); const all = s => re.every(r => { r.lastIndex = 0; return r.test(s); });
  const out = []; Object.values(S).forEach(D => { const a = (D.num + ' lecture ' + D.num + ' ' + D.short + ' ' + D.t).toLowerCase(); if (all(a)) out.push({ D, s: 100 + (D.short.toLowerCase().startsWith(v) ? 20 : 0) }); });
  const was = pins.length; pins = []; Object.values(P).forEach(p => { if (p.door) { if (all((p.door[0] + ' ' + p.door[1] + ' ' + p.door[2]).toLowerCase())) out.push({ p, s: 40 }); return; } const t = p.c.t.toLowerCase(), k = p.c.key.toLowerCase(), b = TEXT && TEXT.ok ? TEXT.ok[p.id] || '' : ''; let s = 0; if (all(t)) s += 60; if (all(k)) s += 30; if (all(b)) { const n = re.reduce((a, r) => a + (b.match(r) || []).length, 0); s += Math.min(24, n * 3); } if (s) { pins.push(p); out.push({ p, s }); } });
  out.sort((a, b) => b.s - a.s); found = out.slice(0, 7); pick = 0; const hl = s => { let h = esc(s); tk.forEach(t => { h = h.replace(new RegExp('(^|[^a-zA-Z0-9&])(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '$1<mark>$2</mark>'); }); return h; };
  hits.innerHTML = (found.length ? `<li class="sum">${pins.length ? pins.length + (pins.length === 1 ? ' concept mentions' : ' concepts mention') + ' this, shown on the map' : 'On the map'}</li>` : '<li class="sum">Nothing on the map mentions this.</li>') + found.map((f, i) => { const D = f.D || f.p.D; return `<li role="option" data-i="${i}" aria-selected="${!i}" style="--dc:${D.land.ci}"><span class="n">${esc(D.num)}</span><span>${hl(f.D ? D.t : f.p.door ? f.p.door[1] : f.p.c.t)}</span><small>${hl(f.D ? D.line : f.p.door ? f.p.door[2] : f.p.c.key)}</small></li>`; }).join('');
  hits.hidden = false; if (ground) rise(); else if ((lv >= 3 || !lv || (lv === 1 && !was)) && pins.length) goLevel(null, 1); dirty = true; }
function clearFind(keep) { pins = []; found = []; hits.hidden = true; if (!keep) { q.value = ''; q.blur(); } dirty = true; }
function choose(i) { const f = found[i]; if (!f) return; note('mapbeta_find', { q: q.value.trim().slice(0, 60), to: f.D ? f.D.id : f.p.id }); hits.hidden = true; q.blur(); mark(); f.D ? goLevel(f.D, 5) : goPlot(f.p); }
q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); choose(pick); } else if (e.key === 'Escape') { clearFind(); } else if (/Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); pick = clamp(pick + (e.key === 'ArrowDown' ? 1 : -1), 0, found.length - 1); $$('[role=option]', hits).forEach((l, i) => l.setAttribute('aria-selected', i === pick)); } };
q.addEventListener('search', () => { if (!q.value) clearFind(); }); hits.onclick = e => { const l = e.target.closest('[data-i]'); if (l) choose(+l.dataset.i); }; stage.addEventListener('pointerdown', () => { hits.hidden = true; q.blur(); }, true);

/* the way there: the ideas this one stands on, in the order they were taught */
const at = p => p.D.i * 100 + p.n;
function wayTo(p) { const got = new Map([[p.id, 0]]), go2 = (x, d) => { let back = x.back; if (!back.length && d === 0) { let y = x.prev; while (y && !y.back.length) y = y.prev; if (y) back = [{ p: y }]; } back.forEach(b => { if (!got.has(b.p.id) && d < 5) { got.set(b.p.id, d + 1); go2(b.p, d + 1); } }); }; go2(p, 0); return [...got].sort((a, b) => a[1] - b[1]).slice(0, 7).map(x => P[x[0]]).sort((a, b) => at(a) - at(b)); }
let wayAt = 0;
function startWay(p) { clearFind(); document.body.classList.add('onway'); way = wayTo(p); way.els = way.map((s, i) => { const e = make(`<div class="stop"><i data-stop="${i}">${i + 1}</i><button type="button" data-stop="${i}">${esc(s.c.t)}</button></div>`); world.append(e); return e; }); wayAt = -1; note('mapbeta_way', { to: p.id, steps: way.length }); showWay(); frameWay(); }
function frameWay() { const xs = way.map(p => p.x + p.w / 2), ys = way.map(p => p.y + p.h / 2), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); fly((x0 + x1) / 2, (y0 + y1) / 2 + 40 / cam.k * 0, clamp(Math.min((vw - (phone ? 90 : 340)) / Math.max(x1 - x0, 500), (vh - 300) / Math.max(y1 - y0, 500)), kFit * .9, T[3] * .9 / G.BW)); }
function placeStops() { const put_ = []; way.els.forEach((e, i) => { const p = way[i], x = sx(p.x + p.w / 2), y = sy(p.y + Math.min(p.h / 2, 60)), b = e.lastChild; e.style.display = ground ? 'none' : ''; put(e, x, y, 1); if (ground) return; if (!e._w) { e._w = b.offsetWidth; e._h = b.offsetHeight; }
    /* each name goes to the right of its number, or the nearest free place below, above or to the left */
    const free = (l, t) => put_.every(r => l > r[2] + 4 || l + e._w < r[0] - 4 || t > r[3] + 3 || t + e._h < r[1] - 3) && way.every((q, j) => { const X = sx(q.x + q.w / 2), Y = sy(q.y + Math.min(q.h / 2, 60)); return j === i || X + 13 < l || X - 13 > l + e._w || Y + 13 < t || Y - 13 > t + e._h; });
    let at = [18, -e._h / 2]; for (const c of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].flatMap(n => [[18, n], [-18 - e._w, n]])) { const q = [c[0], -e._h / 2 + c[1] * 17]; if (x + q[0] > 6 && x + q[0] + e._w < vw - 6 && free(x + q[0], y + q[1])) { at = q; break; } }
    b.style.transform = `translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px)`; put_.push([x + at[0], y + at[1], x + at[0] + e._w, y + at[1] + e._h]); }); }
const ARW = { l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
function showWay() { const w = $('#way'), end = way[way.length - 1]; w.hidden = false; w.innerHTML = wayAt < 0 ? `<div class="tx"><small>${way.length} steps to</small><b>${esc(end.c.t)}</b></div><button type="button" class="go" data-w="0">Start</button><button type="button" data-w="x" aria-label="Close the route">${ARW.x}</button>` : `<button type="button" class="bk" data-w="${wayAt - 1}" aria-label="Previous step">${ARW.l}</button><div class="tx"><small>Step ${wayAt + 1} of ${way.length} · ${esc(way[wayAt].D.short)}</small><b>${esc(way[wayAt].c.t)}</b></div>${wayAt < way.length - 1 ? `<button type="button" class="go" data-w="${wayAt + 1}" aria-label="Next step">${ARW.r}</button>` : ''}<button type="button" data-w="x" aria-label="Close the route">${ARW.x}</button>`; }
function stepWay(i) { if (i < 0) { wayAt = -1; showWay(); return frameWay(); } if (i >= way.length) return; wayAt = i; showWay(); goPlot(way[i]); }
function endWay() { way.els.forEach(e => e.remove()); way = null; document.body.classList.remove('onway'); $('#way').hidden = true; dirty = true; }
$('#way').onclick = e => { const b = e.target.closest('[data-w]'); if (b) b.dataset.w === 'x' ? endWay() : stepWay(+b.dataset.w); };

/* the two tracks share the land; six lectures were taught apart */
function setTrack(t) { if (t === track) return; track = t; store.set('c8m2-track', t); paintTrack(); const D = focusD, l = lv; if (way) endWay(); clearFind(true); q.value = ''; build(); if (D && l >= 2) goLevel(S[D.id], Math.min(l, 5), { now: true }); dirty = true; }
const paintTrack = () => $$('#track button').forEach(b => b.setAttribute('aria-checked', b.dataset.track === track)); $('#track').onclick = e => { const b = e.target.closest('button'); if (b) setTrack(b.dataset.track); };

let hintT; function hint(t, ms) { const h = $('#hint'); clearTimeout(hintT); if (!t) { h.hidden = true; return; } h.textContent = t; h.hidden = false; if (ms) hintT = setTimeout(() => { h.hidden = true; }, ms); }
function build() { layout(); live.forEach(e => e.remove()); live.clear(); focusP = null; ground = false; document.body.classList.remove('ground'); miniBase = null; buildNames(); }

let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === vw && phone && Math.abs(innerHeight - vh) < 140) { vh = innerHeight; cv.height = vh * dpr; dirty = true; return; } const was = ground && focusP ? focusP.id : null, D = focusD, l = lv; if (way) endWay(); build(); if (was && P[was]) go(was, { now: true }); else goLevel(l >= 2 ? S[D.id] : null, Math.min(l, 5), { now: true }); }, 120); });
[stage, world].forEach(e => e.addEventListener('scroll', () => { e.scrollTop = e.scrollLeft = 0; })); /* the camera moves the map, never the browser */
addEventListener('popstate', () => { if (!fromAddress()) goLevel(null, 1); });

/* ================= Yours ================= */
/* The LMS shows this page in a frame and hands it one learner's trail: what they handed in, where they are, their goal.
   It is taken only from the LMS's own address, and only as plain words: drawn on the land, never kept, never sent on.
   Opened on its own, this page knows nobody and is the same map for everyone. */
const LMS = ['https://100x-lms.vercel.app', 'http://localhost:3041', 'http://localhost:3000'];
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
function setMe(m, from) {
  if (!m || m.v !== 1 || !m.stops || typeof m.stops !== 'object') return;
  const st = {}; MINE = {};
  for (const id of Object.keys(m.stops).slice(0, 40)) { const s = m.stops[id]; if (!POS[id] || !s || id === 'in' || id === 'ns') continue;
    st[id] = { state: ['done', 'here', 'open'].includes(s.state) ? s.state : 'open', label: str(s.label, 30), tag: str(s.tag, 60) };
    MINE[id] = (Array.isArray(s.cards) ? s.cards : []).slice(0, 4).map(c => [str(c.kind, 40), str(c.title, 100), str(c.line, 240), /^\/[\w\-/]*$/.test(c.path || '') ? from + c.path : /^https:\/\/[^\s"'<>]+$/.test(c.url || '') ? c.url : '', /^\//.test(c.path || '') ? 1 : 2]); }
  /* A learner's own words are on the page from here on, so this visit stops being recorded and its clicks are no longer read: only the map's own named events go on, and they carry stop ids, never words. */
  try { if (window.posthog) { posthog.set_config({ autocapture: false, capture_dead_clicks: false, capture_heatmaps: false }); posthog.stopSessionRecording(); } } catch (e) {}
  ME = { name: str(m.name, 30), start: str(m.start, 120), goal: str(m.goal, 160), here: POS[m.here] && m.here !== 'in' && m.here !== 'ns' ? m.here : '', stops: st, staff: !!m.staff };
  document.body.classList.add('me'); crumb.classList.add('ph-no-capture');
  const t = m.track === 'nocode' ? 'nocode' : 'code', D = focusD, l = lv;
  if (t !== track) { track = t; paintTrack(); } /* shown, not saved: this browser keeps nothing about the learner */
  if (way) endWay(); clearFind(true); build();
  if (D && l >= 2) goLevel(S[D.id], Math.min(l, 5), { now: true }); else if (!location.hash) goLevel(null, 1, { dur: 1100, then: () => { zoomDir = 0; } }); /* the first thing you see is your own marks on the whole course */
  dirty = true; note('mapbeta_mine', { here: ME.here, staff: ME.staff });
  try { parent.postMessage({ type: '100x-map-drawn' }, from); } catch (e) {} /* tells the learner app, and only it, that the trail is on the map */
}
addEventListener('message', e => { if (LMS.includes(e.origin) && e.data && e.data.type === '100x-map-me') setMe(e.data.me, e.origin); });

/* ================= Begin: far away, then one step in, so the first thing you learn is that zooming unfolds ================= */
build(); paintTrack(); world.style.visibility = 'visible';
if (!fromAddress(true)) { goLevel(null, 0, { now: true }); if (!calm && !new URLSearchParams(location.search).has('still')) setTimeout(() => { if (!flight && !zoomTo && !moving && cam.k <= kFor(0) * 1.01) goLevel(null, 1, { dur: 1300, then: () => { zoomDir = 0; } }); }, 950); if (store.get('c8zoom-hint') !== '1') hint(coarse ? 'Pinch or tap to zoom in' : 'Scroll to zoom in'); }
addEventListener('focusin', e => { if (!ground || !focusP || !e.target.closest('.plot.focus') || e.target.matches('.plot')) return; const b = e.target.getBoundingClientRect(); if (b.top < 80 || b.bottom > vh - 60) { const r = groundRange(); cam.y = clamp(cam.y + (b.top - vh * .5) / cam.k, r[0], r[1]); dirty = true; } }); /* Tab brings what it lands on into view */
/* In a frame: say that the map is ready, and say it again for a few seconds, in case the page around it was not listening yet. It says nothing else. */
if (parent !== window) { let n = 0; const call = () => { if (ME || n++ > 14) return; try { parent.postMessage({ type: '100x-map-ready' }, '*'); } catch (e) {} setTimeout(call, 500); }; call(); }
window.__map = { me: () => ME, wayTo, cam, get S() { return S; }, get P() { return P; }, go, goLevel, T: () => T, state: () => ({ lv, ground, focus: focusP && focusP.id, at: focusD && focusD.id, w: cam.k * G.BW, busy: !!(flight || zoomTo || glide || moving), live: live.size }), G: () => G };
requestAnimationFrame(frame);
document.fonts && document.fonts.ready.then(() => { Object.values(S).forEach(D => { D.lay = 0; }); dirty = true; }); /* measure again once the real font is in */
})();
