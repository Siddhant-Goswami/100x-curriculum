/* me.md task card. The 100x brain hands out a task on a card; the learner does it on this page and sends it on WhatsApp.
   Stage 1 the brain (three.js like /c8/100x-brain, else a 2D canvas, else the CSS sky) · stage 2 the card · stage 3 the workbench.
   Everything typed stays in localStorage. PostHog gets events and counts, never the me.md text. */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const SMALL = Math.min(innerWidth, innerHeight) < 600;
const WA = '919880036079';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PALETTE = ['--lecture', '--idea', '--howto', '--thread', '--chapter', '--core'].map(css);

/* ---------- storage, task ID, source ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const ALPH = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
function makeId() {
  const a = new Uint32Array(4);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
  else for (let i = 0; i < 4; i++) a[i] = Math.floor(Math.random() * 1e9);
  return 'MEMD-' + [...a].map(x => ALPH[x % ALPH.length]).join('');
}
let ID = store.get('memd.id');
if (!/^MEMD-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/.test(ID || '')) { ID = makeId(); store.set('memd.id', ID); }
let SRC = store.get('memd.src');
const srcParam = (new URLSearchParams(location.search).get('src') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
if (!SRC && srcParam) { SRC = srcParam; store.set('memd.src', srcParam); }
if (!/^[a-z0-9]{1,12}$/.test(SRC || '')) SRC = 'card';
$$('[data-id]').forEach(el => { el.textContent = ID; });

/* ---------- analytics: events and counts only ---------- */
try { window.posthog && posthog.register && posthog.register({ memd_task_id: ID, memd_src: SRC }); } catch (e) {}
function ev(name, props) {
  try { window.posthog && posthog.capture(name, Object.assign({ task_id: ID, src: SRC }, props || {})); } catch (e) {}
}

/* ---------- the prompts, word for word from _plan/office-hour-second-brain/tutorial/prompts.py ---------- */
const P_NORTH = 'I am writing my North Star: one sentence, about six months out, in this shape:\n'
  + '"By [month and year], I am [what I become] doing [what I will be doing] at [a number someone else can check]."\n\n'
  + 'My draft: [paste your draft]\n\n'
  + 'Do not write it for me. Tell me which part is missing or vague: the date, what I become, what I will be doing, '
  + 'or the number. Then ask me one question at a time until all four are clear. I write the final sentence myself.\n';
const P_LIST = 'Below is a rough paste of things I saved about a month ago. Turn each one into a single line that says what it is, '
  + 'in under twelve words. Keep my order. Do not drop, rank or judge any of them. Reply with the lines only: '
  + 'no numbers, no bullets, no extra words.\n\n';
const P_ROUND = 'Below is my me.md, then ten things I saved about a month ago. Based on my North Star and how I judge, '
  + 'which of these would I actually end up using?{learn} Reply with the numbers only, separated by commas. '
  + 'If none, reply: none\n\nme.md:\n{me}\n\nThings I saved:\n{items}\n';
const P_JUDGE = 'Below is my me.md. My records show what I saved, what happened later, and how you did when you guessed.\n\n'
  + 'Look at what I used and what I never used. Write three lines or fewer on how I seem to judge what is worth my '
  + 'time. Under each line, name the records that show it. Plain words. I will correct the lines before they go '
  + 'into me.md.\n\nme.md:\n{me}\n';
const fill = (tpl, vals) => tpl.replace(/\{(learn|me|items)\}/g, (_, k) => vals[k]);

/* ---------- state ---------- */
const KEY = 'memd.state.v1';
const blank = () => ({ accepted: false, ns: { when: '', become: '', doing: '', number: '' }, rows: [], dates: '', none: false, judge: '', done: [0, 0, 0, 0, 0], open: 1, sent: false });
function load() {
  const b = blank();
  try {
    const s = JSON.parse(store.get(KEY) || 'null');
    if (!s || typeof s !== 'object') return b;
    const str = v => (typeof v === 'string' ? v.slice(0, 2000) : '');
    b.accepted = !!s.accepted; b.sent = !!s.sent; b.none = !!s.none;
    if (s.ns) for (const k in b.ns) b.ns[k] = str(s.ns[k]);
    if (Array.isArray(s.rows)) b.rows = s.rows.slice(0, 20).map(r => ({ t: str(r && r.t), m: [10, 5, 0].includes(r && r.m) ? r.m : null, p: !!(r && r.p) }));
    b.dates = str(s.dates); b.judge = str(s.judge);
    if (Array.isArray(s.done)) b.done = [0, 1, 2, 3, 4].map(i => (s.done[i] ? 1 : 0));
    if ([0, 1, 2, 3, 4, 5].includes(s.open)) b.open = s.open;
  } catch (e) {}
  return b;
}
let S = load(), saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => store.set(KEY, JSON.stringify(S)), 120); }
addEventListener('pagehide', () => { clearTimeout(saveT); store.set(KEY, JSON.stringify(S)); });

/* ---------- me.md ---------- */
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const filled = () => S.rows.filter(r => clean(r.t));
const marked = () => filled().filter(r => r.m === 10 || r.m === 5 || r.m === 0);
const tidy = (s, lead) => clean(s).replace(lead, '').replace(/[\s,.;:]+$/, '');
function nsParts() {
  return {
    when: tidy(S.ns.when, /^by\s+/i),
    become: tidy(S.ns.become, /^(i am|i'm|im)\s+/i),
    doing: tidy(S.ns.doing, /^doing\s+/i),
    number: tidy(S.ns.number, /^at\s+/i),
  };
}
const nsCount = () => Object.values(nsParts()).filter(Boolean).length;
const nsDone = () => nsCount() === 4;
function nsSentence() {
  if (!nsCount()) return '';
  const p = nsParts();
  return `By ${p.when || '[month and year]'}, I am ${p.become || '[what I become]'} doing ${p.doing || '[what I will be doing]'} at ${p.number || '[a number someone else can check]'}.`;
}
const answered = () => S.none || marked().some(r => r.p);
function score() {
  let s = 0, mx = 0;
  for (const r of marked()) { mx += r.m; if (r.p) s += r.m === 0 ? -1 : r.m; }
  return { s, mx };
}
const WORD = { 10: 'used it', 5: 'did not use it, wish I had', 0: 'never used' };
const LBL = { 10: 'used it', 5: 'didn’t, wish I had', 0: 'never used' };
function judgeLines() {
  return S.judge.split(/\r?\n/).map(l => l.replace(/^\s*(?:[-*•·]+|\d+[.):])\s*/, '').replace(/\*\*/g, '').trim()).filter(Boolean);
}
function records() {
  const rows = marked();
  if (!rows.length) return '';
  const a = answered(), { s, mx } = score(), d = clean(S.dates);
  const head = `Round 1${d ? ` · saved ${d}` : ''}${a ? ` · it scored ${s} of ${mx}` : ''}`;
  return [head, ...rows.map(r => `- ${r.m} · ${clean(r.t)} · ${WORD[r.m]}${a && r.p ? ' · it picked this' : ''}`)].join('\n');
}
function buildMd({ judge = true, recs = true } = {}) {
  const j = judge ? judgeLines() : [], rec = recs ? records() : '';
  return '# Me\n\n## My North Star\n' + (nsSentence() || '(nothing yet)')
    + '\n\n## How I judge what is worth my time\n' + (j.length ? j.map(l => '- ' + l).join('\n') : '(nothing yet)')
    + '\n\n## My records, scored\n'
    + (rec ? '10 = I used it · 5 = I did not, and wish I had · 0 = I never used it\nIn a round, a pick I never used costs 1 point.\n\n' + rec : '(nothing yet)')
    + '\n';
}
function prompt(k) {
  if (k === 1) return P_NORTH.replace('[paste your draft]', () => nsSentence());
  if (k === 2) return P_LIST;
  if (k === 4) return fill(P_ROUND, { learn: '', me: buildMd({ judge: false, recs: false }).trim(), items: filled().map((r, i) => `${i + 1}. ${clean(r.t)}`).join('\n') });
  if (k === 5) return fill(P_JUDGE, { me: buildMd().trim() });
  return '';
}

/* ---------- small effects ---------- */
function burst(x, y, { n = 16, colors = PALETTE, spread = 70, size = 7, dur = 700 } = {}) {
  if (REDUCED) return;
  const fx = $('#fx');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'), s = size * (0.5 + Math.random() * 0.8);
    el.style.setProperty('--c', colors[i % colors.length]); el.style.setProperty('--s', s + 'px');
    if (Math.random() < 0.3) el.className = 'sq';
    const a = Math.random() * Math.PI * 2, d = spread * (0.45 + Math.random() * 0.8), x0 = x - s / 2, y0 = y - s / 2;
    fx.appendChild(el);
    el.animate([
      { transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${x0 + Math.cos(a) * d}px,${y0 + Math.sin(a) * d}px) scale(.2) rotate(${(Math.random() - 0.5) * 400}deg)`, opacity: 0 },
    ], { duration: dur * (0.8 + Math.random() * 0.5), easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => el.remove();
  }
}
function confetti(x, y) {
  if (REDUCED) return;
  const fx = $('#fx');
  for (let i = 0; i < 90; i++) {
    const el = document.createElement('i'), s = 5 + Math.random() * 7;
    el.style.setProperty('--c', PALETTE[i % PALETTE.length]); el.style.setProperty('--s', s + 'px');
    if (i % 2) el.className = 'sq';
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 180 + Math.random() * 320, x0 = x - s / 2, y0 = y - s / 2;
    const px = x0 + Math.cos(a) * v, py = y0 + Math.sin(a) * v;
    fx.appendChild(el);
    el.animate([
      { transform: `translate(${x0}px,${y0}px) rotate(0)`, opacity: 1 },
      { transform: `translate(${px}px,${py}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${px + (Math.random() - 0.5) * 80}px,${py + 260 + Math.random() * 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
    ], { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.15,.6,.4,1)' }).onfinish = () => el.remove();
  }
}
function shock(x, y, color = 'rgba(79,216,255,.9)') {      // a ring of light that rushes outwards
  if (REDUCED) return;
  const el = document.createElement('b');
  el.className = 'shock'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--c', color);
  $('#fx').appendChild(el);
  el.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => el.remove();
}
function flashScreen(peak = 0.6, ms = 650) {
  if (REDUCED) return;
  $('#flash').animate([{ opacity: 0 }, { opacity: peak, offset: 0.25 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
}
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- copying ---------- */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch (e) { return false; }
}
const AIS = '<span class="ais"><a href="https://chatgpt.com/?temporary-chat=true" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a></span>';
function say(key, html, kind = '') {
  const el = $(`[data-say="${key}"]`);
  if (!el) return;
  el.className = 'say' + (kind ? ' ' + kind : '') + (el.classList.contains('big') ? ' big' : '');
  el.innerHTML = html;
}
function flashBtn(btn, text) {
  if (!btn._label) btn._label = btn.innerHTML;
  btn.classList.add('copied');
  btn.innerHTML = btn._label.replace(/<\/svg>[\s\S]*$/, '</svg>' + text);
  clearTimeout(btn._t); btn._t = setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = btn._label; }, 2200);
}

/* =====================================================================
   STAGES
   ===================================================================== */
let stage = 'intro', flipped = false;
function setBody(cls) { document.body.classList.remove('at-intro', 'at-card', 'at-work'); document.body.classList.add(cls); }

function fitCard() {
  const fit = $('#fit');
  fit.style.setProperty('--fit', 1);
  const h = $('#flip').offsetHeight + 54, w = $('#flip').offsetWidth + 20;
  const s = Math.min(1, (innerHeight - 24) / h, (innerWidth - 8) / w);
  fit.style.setProperty('--fit', s.toFixed(3));
}
addEventListener('resize', () => { if (!$('#cardStage').hidden) fitCard(); });

/* stage 1: tap the brain */
$('#tap').addEventListener('click', tapBrain);
addEventListener('keydown', e => {
  if (stage === 'intro' && (e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) { e.preventDefault(); tapBrain(); }
});
async function tapBrain() {
  if (stage !== 'intro') return;
  stage = 'reveal';
  ev('memd_brain_tap');
  document.body.classList.add('revealing');
  const cs = $('#cardStage');
  cs.hidden = false; fitCard();
  const rect = $('#faceDown').getBoundingClientRect();
  await Brain.reveal(rect);
  materialise();
}
function materialise() {
  const cw = $('#cw');
  cw.classList.add('shown');
  setBody('at-card');
  if (!REDUCED) {
    cw.animate([
      { opacity: 0, transform: 'scale(.78) translateY(20px)', filter: 'blur(14px) brightness(3)' },
      { opacity: 1, transform: 'scale(1.035) translateY(0)', filter: 'blur(0px) brightness(1.7)', offset: 0.55 },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0px) brightness(1)' },
    ], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const [x, y] = centre($('#faceDown'));
    setTimeout(() => { burst(x, y, { n: 26, spread: 220, size: 6, dur: 1000 }); shock(x, y); }, 250);
  }
  setTimeout(() => {
    stage = 'card'; $('#intro').hidden = true;
    $('#cardHint').classList.add('on');
    $('#faceDown').focus({ preventScroll: true });
  }, REDUCED ? 0 : 700);
}
function showCardNow() {             // reduced motion: straight to the card, face up
  stage = 'card'; flipped = true;
  $('#intro').hidden = true; $('#cardStage').hidden = false;
  setBody('at-card');
  $('#cw').classList.add('shown'); $('#flip').classList.add('is-up');
  $('#faceUp').inert = false; $('#faceDown').inert = true; $('#faceDown').setAttribute('aria-hidden', 'true');
  fitCard();
}

/* stage 2: the card */
$('#faceDown').addEventListener('click', flipCard);
function flipCard() {
  if (stage !== 'card' || flipped) return;
  flipped = true;
  ev('memd_card_flip');
  $('#cardHint').classList.remove('on');
  const fl = $('#flip');
  fl.classList.add('is-up');
  if (REDUCED) { afterFlip(); return; }
  fl.animate([
    { transform: 'rotateY(0deg) translateZ(0px) scale(1)' },
    { transform: 'rotateY(96deg) translateZ(80px) scale(1.07)', offset: 0.42 },
    { transform: 'rotateY(194deg) translateZ(14px) scale(1.015)', offset: 0.8 },
    { transform: 'rotateY(180deg) translateZ(0px) scale(1)' },
  ], { duration: 1050, easing: 'cubic-bezier(.35,.05,.2,1)' });
  setTimeout(() => {
    $('#faceUp .burnin').animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 750, easing: 'ease-out' });
    flashScreen(0.35, 600);
    shock(...centre($('#faceUp')), 'rgba(255,190,61,.85)');
    const r = $('#faceUp').getBoundingClientRect();
    for (let k = 0; k < 4; k++) burst(r.left + (k % 2 ? r.width : 0), r.top + (k > 1 ? r.height : 0), { n: 10, spread: 90, size: 6 });
    Brain.pulse();
  }, 430);
  setTimeout(afterFlip, 600);
}
function afterFlip() {
  $('#faceUp').inert = false;
  $('#faceDown').inert = true; $('#faceDown').setAttribute('aria-hidden', 'true');
  $('#accept').focus({ preventScroll: true });
}

/* pointer tilt and glare on a laptop; on a phone the card just floats */
if (FINE && !REDUCED) {
  const tilt = $('#tilt'), stageEl = $('#cardStage');
  let tx = 0, ty = 0, raf = 0;
  const apply = () => {
    raf = 0;
    tilt.style.setProperty('--ry', (tx * 14).toFixed(2) + 'deg');
    tilt.style.setProperty('--rx', (-ty * 11).toFixed(2) + 'deg');
    $$('.face').forEach(f => {
      f.style.setProperty('--mx', (50 + tx * 45).toFixed(1) + '%'); f.style.setProperty('--my', (45 + ty * 45).toFixed(1) + '%');
      f.style.setProperty('--px', tx.toFixed(3)); f.style.setProperty('--py', ty.toFixed(3)); f.style.setProperty('--go', 0.85);
    });
  };
  stageEl.addEventListener('pointermove', e => {
    if (stage !== 'card') return;
    const r = $('#flip').getBoundingClientRect();
    tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.3, 1.3);
    ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1.3, 1.3);
    tilt.classList.add('live');
    if (!raf) raf = requestAnimationFrame(apply);
  });
  stageEl.addEventListener('pointerleave', () => { tx = ty = 0; tilt.classList.remove('live'); apply(); $$('.face').forEach(f => f.style.setProperty('--go', 0.55)); });
}

/* stage 3: accept, and the card shrinks into the badge */
$('#accept').addEventListener('click', () => {
  if (stage !== 'card') return;
  stage = 'accepting';
  ev('memd_accept');
  S.accepted = true; save();
  const [x, y] = centre($('#accept'));
  burst(x, y, { n: 22, spread: 120, colors: ['#FFBE3D', '#FF7A52', '#FFF3DC'] });
  enterWork(false);
});
function enterWork(instant) {
  const work = $('#work');
  work.hidden = false;
  document.documentElement.classList.add('scroll');
  setBody('at-work'); document.body.classList.remove('revealing');
  $('#intro').hidden = true;
  scrollTo(0, 0);
  renderAll();
  openStep(S.open || firstOpen(), false);
  Brain.low();
  if (instant || REDUCED || $('#cardStage').hidden) { $('#cardStage').hidden = true; stage = 'work'; return; }
  document.body.classList.add('entering');
  const cs = $('#cardStage'); cs.style.pointerEvents = 'none';
  const cw = $('#cw'), to = $('.bsig').getBoundingClientRect(), from = $('#flip').getBoundingClientRect();
  const fit = parseFloat($('#fit').style.getPropertyValue('--fit')) || 1;
  const dx = (to.left + to.width / 2) - (from.left + from.width / 2), dy = (to.top + to.height / 2) - (from.top + from.height / 2);
  const s = to.height / from.height;
  $('.bcard').animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 0, transform: 'scale(.92)', offset: 0.55 }, { opacity: 1, transform: 'scale(1.02)', offset: 0.85 }, { opacity: 1, transform: 'scale(1)' }], { duration: 1000, easing: 'ease-out' });
  const head = $('.step.open .step-head'); if (head) head.focus({ preventScroll: true });
  cw.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1, filter: 'brightness(1)' },
    { transform: `translate(${dx / fit * 0.25}px,${dy / fit * 0.12}px) scale(.9) rotate(-2deg)`, opacity: 1, filter: 'brightness(1.4)', offset: 0.3 },
    { transform: `translate(${dx / fit}px,${dy / fit}px) scale(${s}) rotate(-8deg)`, opacity: 0.2, filter: 'brightness(2.4)' },
  ], { duration: 850, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' }).onfinish = () => {
    cs.hidden = true; stage = 'work';
    const [bx, by] = centre($('.bsig'));
    burst(bx, by, { n: 18, spread: 60, size: 5 });
    setTimeout(() => document.body.classList.remove('entering'), 900);
  };
}

/* =====================================================================
   WORKBENCH
   ===================================================================== */
const valid = [
  () => nsDone(),
  () => filled().length >= 5,
  () => filled().length >= 5 && marked().length === filled().length,
  () => valid[2]() && answered(),
  () => judgeLines().length > 0,
];
const isDone = k => !!S.done[k - 1] && valid[k - 1]();
const firstOpen = () => { for (let k = 1; k <= 5; k++) if (!isDone(k)) return k; return 0; };
function why(k) {
  if (k === 1) { const n = 4 - nsCount(); return n === 1 ? 'Fill the last gap first.' : `Fill the ${n} empty gaps first.`; }
  if (k === 2) { const n = filled().length; return n ? `Five lines at least. You have ${n}.` : 'Paste or type your lines first. Five at least.'; }
  if (k === 3) { if (filled().length < 5) return 'Add at least five lines in step 2 first.'; return `Mark every line. ${filled().length - marked().length} to go.`; }
  if (k === 4) return valid[2]() ? 'Tap what it picked, or tap “It picked none”.' : 'Mark every line in step 3 first.';
  return 'Paste its lines first. Then correct them.';
}
function stepStatus(k) {
  if (isDone(k)) {
    if (k === 2) return `${filled().length} lines`;
    if (k === 3) return 'Marked';
    if (k === 4) { const { s, mx } = score(); return `${fmt(s)} of ${mx}`; }
    return 'Done';
  }
  return k === firstOpen() && S.open !== k ? 'Up next' : '';
}
function renderSteps() {
  $$('.step').forEach(li => {
    const k = +li.dataset.step, open = S.open === k;
    li.classList.toggle('open', open); li.classList.toggle('done', isDone(k));
    $('.step-head', li).setAttribute('aria-expanded', String(open));
    $('.step-body', li).inert = !open;
    $('[data-st]', li).textContent = stepStatus(k);
    const b = $('[data-done]', li); if (b) b.setAttribute('aria-disabled', String(!valid[k - 1]()));
  });
  const n = [1, 2, 3, 4, 5].filter(isDone).length;
  $$('#bprog i').forEach((el, i) => el.classList.toggle('on', isDone(i + 1)));
  $('#bprog').setAttribute('aria-valuenow', n);
  $('#bcount').textContent = `${n} of 5`;
}
function openStep(k, scroll = true) {
  const prev = S.open;
  S.open = k; save();
  if (prev && prev !== k) { const p = $(`.step[data-step="${prev}"] .step-body`); p.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transition = ''; })); }
  renderSteps();
  if (k && scroll) {
    const li = $(`.step[data-step="${k}"]`);
    requestAnimationFrame(() => {
      const top = li.getBoundingClientRect().top + scrollY - $('#badge').offsetHeight - 6;
      scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' });
    });
  }
}
$$('.step-head').forEach(h => h.addEventListener('click', () => {
  const k = +h.closest('.step').dataset.step;
  openStep(S.open === k ? 0 : k, S.open !== k);
}));
$$('[data-done]').forEach(b => b.addEventListener('click', () => {
  const k = +b.dataset.done, li = b.closest('.step');
  if (!valid[k - 1]()) {
    say(String(k), esc(why(k)), 'warn');
    if (k === 1) $$('#ns input').forEach(i => { if (!clean(i.value)) { i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); } });
    return;
  }
  say(String(k), '');
  const fresh = !S.done[k - 1];
  S.done[k - 1] = 1; save();
  if (fresh) ev('memd_step_done', { step: k });
  li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop');
  const [x, y] = centre($('.num', li));
  burst(x, y, { n: 18, colors: [css('--' + ['chapter', 'idea', 'howto', 'lecture', 'thread'][k - 1]), '#FFF3DC', '#ffffff'], spread: 64 });
  renderSteps();
  let next = 0;
  for (let j = k + 1; j <= 5 && !next; j++) if (!isDone(j)) next = j;
  if (!next) next = firstOpen();
  setTimeout(() => {
    if (next) openStep(next);
    else {
      openStep(0, false);
      const f = $('#file');
      scrollTo({ top: f.getBoundingClientRect().top + scrollY - $('#badge').offsetHeight - 6, behavior: REDUCED ? 'auto' : 'smooth' });
      $('#filewin').classList.add('glow'); setTimeout(() => $('#filewin').classList.remove('glow'), 2200);
    }
  }, REDUCED ? 0 : 420);
}));

/* copy buttons for the prompts */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const k = +b.dataset.copy, key = k === 1 ? '1' : k + 'c';
  if (k === 1 && !nsCount()) return say(key, 'Type a rough draft first. Even one gap helps.', 'warn');
  if (k === 4 && !filled().length) return say(key, 'Add your lines in step 2 first.', 'warn');
  if (k === 4 && !valid[2]()) return say(key, 'Mark your lines in step 3 first. The AI never sees the marks.', 'warn');
  if (k === 5 && !answered()) return say(key, 'Finish round 1 first. It needs the score.', 'warn');
  const t = prompt(k);
  if (await copyText(t)) {
    flashBtn(b, 'Copied');
    say(key, (k === 2 ? 'Copied. Paste it in a new chat, then paste your saves under it.' : 'Copied. Paste it in a new chat.') + AIS, 'ok');
    ev('memd_prompt_copy', { step: k });
  } else {
    say(key, 'Copy did not work here. Press and hold to copy it:<textarea readonly class="ph-no-capture"></textarea>', 'warn');
    const ta = $(`[data-say="${key}"] textarea`); ta.value = t; ta.focus(); ta.select();
  }
}));

/* step 1: the North Star */
const mctx = document.createElement('canvas').getContext('2d');
function autosize(inp) {
  if (!mctx) return;
  const cs = getComputedStyle(inp);
  mctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const w = mctx.measureText(inp.value || inp.placeholder).width;
  inp.style.width = Math.ceil(Math.max(w, 44) + 30) + 'px';
}
const nsInputs = $$('#ns input');
nsInputs.forEach((inp, i) => {
  inp.addEventListener('input', () => {
    S.ns[inp.dataset.k] = inp.value; save();
    inp.classList.toggle('filled', !!clean(inp.value));
    autosize(inp); renderMd(); renderSteps();
    if (nsDone()) say('1', '');
  });
  inp.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (nsInputs[i + 1]) nsInputs[i + 1].focus(); else inp.blur();
  });
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => nsInputs.forEach(autosize));

/* step 2: ten saved things */
function parseLines(t) {
  return String(t).split(/\r?\n/)
    .map(l => l.replace(/^\s*(?:[-*•·]+|\(?\d{1,2}[.):\]]|#+)\s*/, '').replace(/\*\*/g, '').trim())
    .filter(l => l && !/^(here (are|is)|sure|okay|ok)\b.*:$/i.test(l))
    .slice(0, 15);
}
function takeLines(t) {
  const lines = parseLines(t);
  if (!lines.length) return;
  $('#paste').value = ''; $('#toRows').hidden = true;
  if (lines.length === 1) { S.rows = filled().concat([{ t: lines[0], m: null, p: false }]); renderRows(false, S.rows.length - 1); }
  else { const had = filled().length; S.rows = lines.map(t => ({ t, m: null, p: false })); renderRows(true); say('2', had ? `Swapped in ${lines.length} new lines.` : `${lines.length} lines in. Fix any that look off.`, 'ok'); }
  rowsChanged();
}
$('#paste').addEventListener('paste', e => {
  const t = e.clipboardData && e.clipboardData.getData('text');
  if (!t) return;
  e.preventDefault(); takeLines(t);
});
$('#paste').addEventListener('input', () => { $('#toRows').hidden = !$('#paste').value.trim(); });
$('#toRows').addEventListener('click', () => takeLines($('#paste').value));
function renderRows(anim = false, onlyFrom = -1) {
  const box = $('#rows');
  box.innerHTML = '';
  S.rows.forEach((r, i) => {
    const d = document.createElement('div');
    d.className = 'row';
    if (anim) d.style.animationDelay = i * 55 + 'ms'; else if (i !== onlyFrom) d.style.animation = 'none';
    d.innerHTML = `<span class="ix">${i + 1}</span><textarea rows="1" aria-label="Line ${i + 1}" autocomplete="off" enterkeyhint="next"></textarea><button type="button" class="del" aria-label="Remove line ${i + 1}">×</button>`;
    const inp = $('textarea', d);
    inp.value = r.t;
    inp.addEventListener('input', () => { if (/\n/.test(inp.value)) inp.value = inp.value.replace(/\n/g, ' '); r.t = inp.value; grow(inp); rowsChanged('rows'); });
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (S.rows[i + 1]) { $$('#rows textarea')[i + 1].focus(); return; }
      addRow();
    });
    $('.del', d).addEventListener('click', () => {
      S.rows.splice(i, 1); renderRows(); rowsChanged();
      const ins = $$('#rows textarea'); (ins[i] || ins[i - 1] || $('#addRow')).focus();
    });
    box.appendChild(d);
  });
  requestAnimationFrame(() => $$('#rows textarea').forEach(grow));
  updateCount();
}
function grow(ta) {                 // a row grows to show its whole line
  if (window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) return;
  ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px';
}
function addRow() {
  if (S.rows.length >= 15) return say('2', 'Fifteen is plenty.', 'warn');
  S.rows.push({ t: '', m: null, p: false });
  renderRows(false, S.rows.length - 1); rowsChanged('rows');
  { const all = $$('#rows textarea'); all[all.length - 1].focus(); }
}
$('#addRow').addEventListener('click', addRow);
function updateCount() {
  const n = filled().length;
  $('#rowCount').textContent = n > 10 ? `${n} lines` : `${n} of 10`;
}
$('#dates').addEventListener('input', () => { S.dates = $('#dates').value; save(); renderMd(); });
function rowsChanged(from) {
  save(); updateCount();
  if (from !== 'rows') { /* the list was rebuilt already */ }
  renderMarks(); renderPicks(); renderScore(false); renderMd(); renderSteps();
}

/* step 3: marks */
function renderMarks() {
  const box = $('#marks'), rows = filled();
  box.innerHTML = '';
  if (!rows.length) { box.innerHTML = '<p class="sub">Your lines from step 2 show up here.</p>'; renderMax(); return; }
  rows.forEach((r, i) => {
    const f = document.createElement('fieldset');
    f.className = 'mrow' + (r.m != null ? ' m' + r.m : '');
    f.innerHTML = `<legend><span class="ix">${i + 1}</span><span class="t"></span></legend><div class="mopts">${[10, 5, 0].map(v =>
      `<label class="mopt v${v}"><input type="radio" name="mk${i}" value="${v}"${r.m === v ? ' checked' : ''}><span><b>${v}</b>${esc(LBL[v])}</span></label>`).join('')}</div>`;
    $('.t', f).textContent = clean(r.t);
    $$('input', f).forEach(inp => inp.addEventListener('change', () => {
      r.m = +inp.value; f.className = 'mrow m' + r.m;
      save(); renderMax(); renderScore(false); renderMd(); renderSteps();
      if (valid[2]()) say('3', '');
    }));
    box.appendChild(f);
  });
  renderMax();
}
let shownMax = 0;
function renderMax() {
  const { mx } = score();
  $('#maxN').textContent = mx;
  if (mx !== shownMax && !REDUCED) $('#maxN').animate([{ transform: 'scale(1.35)', color: '#fff' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  shownMax = mx;
}

/* step 4: round 1 */
function renderPicks() {
  const box = $('#picks'), rows = filled();
  box.innerHTML = '';
  if (!rows.length) { box.innerHTML = '<p class="sub">Your lines from step 2 show up here.</p>'; }
  rows.forEach((r, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pick'; b.setAttribute('aria-pressed', String(!!r.p));
    b.innerHTML = `<span class="ix">${i + 1}</span><span class="t"></span>`;
    $('.t', b).textContent = clean(r.t);
    b.addEventListener('click', () => {
      r.p = !r.p; if (r.p) S.none = false;
      b.setAttribute('aria-pressed', String(r.p));
      if (r.p && !REDUCED) { const [x, y] = centre($('.ix', b)); burst(x, y, { n: 8, spread: 34, size: 5, colors: ['#FF7A52', '#FFBE3D'] }); }
      pickChanged();
    });
    box.appendChild(b);
  });
  $('#none').setAttribute('aria-pressed', String(S.none));
}
function pickChanged() {
  $('#none').setAttribute('aria-pressed', String(S.none));
  save(); renderScore(true); renderMd(); renderSteps();
  if (answered()) say('4', '');
}
$('#none').addEventListener('click', () => {
  S.none = !S.none;
  if (S.none) S.rows.forEach(r => { r.p = false; });
  renderPicks(); pickChanged();
});
$('#pickPaste').addEventListener('input', () => {
  const v = $('#pickPaste').value, rows = filled();
  if (/^\W*none\W*$/i.test(v)) { S.none = true; S.rows.forEach(r => { r.p = false; }); renderPicks(); pickChanged(); return; }
  const nums = (v.match(/\d+/g) || []).map(Number).filter(n => n >= 1 && n <= rows.length);
  if (!nums.length) return;
  S.none = false;
  rows.forEach((r, i) => { r.p = nums.includes(i + 1); });
  renderPicks(); pickChanged();
});
let shownS = 0, scoreRaf = 0;
const fmt = n => (n < 0 ? '−' + -n : String(n));
function renderScore(anim) {
  const { s, mx } = score();
  $('#sMax').textContent = mx;
  cancelAnimationFrame(scoreRaf);
  if (!anim || REDUCED || s === shownS) { shownS = s; $('#sNum').textContent = fmt(s); return; }
  const from = shownS, t0 = performance.now(), D = 700;
  shownS = s;
  const tick = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    $('#sNum').textContent = fmt(Math.round(from + (s - from) * e));
    if (k < 1) scoreRaf = requestAnimationFrame(tick);
  };
  scoreRaf = requestAnimationFrame(tick);
  const box = $('#score'); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
}

/* step 5: how I judge */
function cleanJudge(t) {
  const L = String(t).split(/\r?\n/);
  const numbered = L.filter(l => /^\s*(\*\*)?\d+[.)]/.test(l));
  const keep = numbered.length ? numbered : L.filter(l => l.trim()
    && !/^\s{2,}/.test(l)
    && !/^\s*[-*•]?\s*\**\s*(records?|shown by|evidence|see records|these records)\b/i.test(l)
    && !/^\s*(here|based on|looking at|from your)\b.*:\s*$/i.test(l));
  return keep.map(l => l.replace(/^\s*(?:\*\*)?(?:\d+[.)]|[-*•·]+)\s*/, '').replace(/\*\*/g, '').replace(/^#+\s*/, '').trim())
    .filter(Boolean).slice(0, 6).join('\n');
}
$('#judge').addEventListener('paste', e => {
  const t = e.clipboardData && e.clipboardData.getData('text');
  if (!t || !/\n/.test(t.trim())) return;          // one line: let it paste as it is
  e.preventDefault();
  const c = cleanJudge(t) || t.trim(), ta = $('#judge');
  ta.value = ta.value.trim() ? ta.value.trim() + '\n' + c : c;
  ta.dispatchEvent(new Event('input'));
  const n = c.split('\n').length;
  say('5', `Kept ${n} line${n === 1 ? '' : 's'}, without the records under them.`, 'ok');
});
$('#judge').addEventListener('input', () => { S.judge = $('#judge').value; save(); renderMd(); renderSteps(); });

/* the file */
let mdPrev = '';
function renderMd() {
  const md = buildMd(), lines = md.replace(/\n$/, '').split('\n'), prev = new Set(mdPrev.split('\n'));
  const kind = l => /^# /.test(l) ? 'h1' : /^## /.test(l) ? 'h2' : l === '(nothing yet)' ? 'nil' : /^- 10 · /.test(l) ? 'k10' : /^- 5 · /.test(l) ? 'k5' : /^- 0 · /.test(l) ? 'k0'
    : /^Round 1/.test(l) ? 'rd' : /^(10 = I used it|In a round,)/.test(l) ? 'lg' : '';
  $('#md').innerHTML = lines.map(l => `<span class="ln ${kind(l)}${mdPrev && l.trim() && !prev.has(l) ? '' : ' still'}">${esc(l) || ' '}</span>`).join('');
  mdPrev = md;
  $('#fchars').textContent = `${md.length} characters`;
}
$('#copyMd').addEventListener('click', async () => {
  if (await copyText(buildMd())) { flashBtn($('#copyMd'), 'Copied'); say('file', 'Copied. Keep it somewhere safe.', 'ok'); ev('memd_copy'); }
  else say('file', 'Copy did not work here. Use Download instead.', 'warn');
});
function download() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buildMd()], { type: 'text/markdown' }));
  a.download = 'me.md';
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  ev('memd_download');
}
$('#dlMd').addEventListener('click', () => { download(); flashBtn($('#dlMd'), 'Downloaded'); say('file', 'Saved as me.md. Nothing downloaded? Use Copy instead.', 'ok'); });

/* send */
$('#send').addEventListener('click', () => {
  if (!nsDone()) {
    say('send', 'Your North Star comes first. Fill its four gaps. <button class="btn ghost small" type="button" data-go="1">Go to step 1</button>', 'warn');
    return;
  }
  if (marked().length < 5) {
    const n = marked().length, go = filled().length >= 5 ? 3 : 2;
    say('send', `Mark at least five saves first. You have ${n}. <button class="btn ghost small" type="button" data-go="${go}">Go to step ${go}</button>`, 'warn');
    return;
  }
  const text = `#MEMD Task done: my me.md\nTask ID: ${ID} · from: ${SRC}\n\n${buildMd().trim()}`;
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  let w = null;
  try { w = window.open(url, '_blank'); } catch (e) {}
  if (w) { try { w.opener = null; } catch (e) {} }
  ev('memd_send', { chars: text.length, rows: filled().length, src: SRC });
  if (text.length > 3500) say('send', 'Your me.md is long, so WhatsApp may cut it. Download it and attach the file in the chat too. <button class="btn ghost small" type="button" data-dl>Download me.md</button>', 'warn');
  else say('send', '');
  const first = !S.sent;
  S.sent = true; save();
  $('#sent').hidden = false;
  const [x, y] = centre($('#send'));
  confetti(x, y);
  Brain.celebrate();
  if (first) setTimeout(() => $('#sent').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }), 300);
  if (!w) setTimeout(() => { location.href = url; }, 250);     // the browser blocked the new tab: go there in this one
});
$('#sendBox').addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) openStep(+g.dataset.go);
  if (e.target.closest('[data-dl]')) download();
});

/* start over */
let resetArmed = false;
$('#reset').addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true; $('#reset').textContent = 'Tap again to clear everything';
    setTimeout(() => { resetArmed = false; $('#reset').textContent = 'Start over'; }, 4000);
    return;
  }
  store.del(KEY); location.reload();
});

function renderAll() {
  nsInputs.forEach(inp => { inp.value = S.ns[inp.dataset.k]; inp.classList.toggle('filled', !!clean(inp.value)); autosize(inp); });
  $('#dates').value = S.dates; $('#judge').value = S.judge;
  renderRows(); renderMarks(); renderPicks(); renderScore(false); renderMd(); renderSteps();
  $('#sent').hidden = !S.sent;
}

/* =====================================================================
   THE BRAIN
   ===================================================================== */
const Brain = {
  mode: 'none',
  async reveal() { flashScreen(0.7, 700); await sleep(REDUCED ? 0 : 420); },
  low() { Brain.wantLow = true; },
  pulse() {}, celebrate() {},
};
const graphP = fetch('/c8/100x-brain/graph.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
graphP.then(buildSigils);

async function bootBrain() {
  const G = await graphP;
  if (!G || !G.nodes) return;                                   // the CSS sky stays
  try {
    const [THREE, ec, rp, ub, op] = await Promise.all([
      import('three'),
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
    ]);
    initGL(THREE, ec.EffectComposer, rp.RenderPass, ub.UnrealBloomPass, op.OutputPass, G);
    document.body.classList.add('gl-on');
  } catch (e) {
    try { init2D(G); document.body.classList.add('c2-on'); } catch (e2) { /* the CSS sky stays */ }
  }
}

const KINDS = {
  core: { size: 30 }, lecture: { size: 11 }, idea: { size: 7.5 }, howto: { size: 7.5 },
  thread: { size: 10 }, chapter: { size: 9 }, source: { size: 4 },
};
const AXV = [84, 68, 106];                                       // the brain: wide, tall, long
const placeArr = p => [p[0] * AXV[0], (p[1] < 0 ? p[1] * 0.8 : p[1]) * AXV[1], p[2] * AXV[2]];

function initGL(THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, G) {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
  const DPR0 = Math.min(devicePixelRatio || 1, SMALL ? 1.5 : 1.75);
  let DPR = DPR0;
  renderer.setPixelRatio(DPR);
  // the composer renders to a linear target and the clear colour skips one conversion, so #04060A would land as #222A38: pre-convert it once more
  renderer.setClearColor(new THREE.Color(0x04060A).convertSRGBToLinear(), 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 4000);
  scene.add(camera);
  const brain = new THREE.Group();
  brain.rotation.y = 1.2;
  scene.add(brain);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.32, 0.28);
  bloom.compositeMaterial.uniforms.bloomFactors.value = [1, 0.75, 0.45, 0.16, 0.04];
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const COL = {};
  for (const k in KINDS) COL[k] = new THREE.Color(css('--' + k));
  const nodes = G.nodes, N = nodes.length;
  const links = G.links.map(([s, d, k, w]) => ({ s, d, k, w })), E = links.length;
  nodes.forEach(n => { n.v = new THREE.Vector3(...placeArr(n.p)); n.size = KINDS[n.t].size + (n.t === 'source' || n.t === 'core' ? 0 : Math.min(n.deg || 0, 26) * 0.3); });
  const CORE = Math.max(0, nodes.findIndex(n => n.t === 'core'));
  const AX = new THREE.Vector3(...AXV);

  const U = { uTime: { value: 0 }, uScale: { value: 1 }, uIntro: { value: REDUCED ? 1 : 0 }, uBoost: { value: 1 } };
  const SPRITE = `
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    float a = exp(-d * d * 60.) + smoothstep(.5, 0., d) * .1;`;

  /* the shell: dust in the shape of a brain (same recipe as /c8/100x-brain) */
  let shellMat;
  {
    const M = SMALL ? 7000 : 15000, pos = [], col = [], ph = [];
    const base = new THREE.Color('#2F7FC4'), warm = new THREE.Color('#7B5BFF');
    const fold = (x, y, z) => Math.sin(8 * x + 3 * Math.sin(6 * y)) * Math.sin(7 * y + 3 * Math.sin(8 * z)) + 0.6 * Math.sin(9 * z + 3 * Math.sin(7 * x));
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const push = (x, y, z, b, tint) => { pos.push(x * AX.x, y * AX.y, z * AX.z); const c = base.clone().lerp(warm, tint).multiplyScalar(b); col.push(c.r, c.g, c.b); ph.push(Math.random() * 6.28); };
    for (let i = 0; i < M; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, s = Math.sqrt(1 - u * u);
      let x = s * Math.cos(a), y = u, z = s * Math.sin(a);
      const f = fold(x, y, z), ridge = sm(0.0, 0.5, Math.abs(f));
      let r = 1.13 + 0.03 * ridge;
      r *= 1 - 0.3 * Math.exp(-(x * x) / 0.012) * sm(-0.35, 0.1, y);
      r *= 1 - 0.1 * sm(0.2, 1, z) - 0.05 * sm(0.3, 1, -z);
      x *= r; y *= r; z *= r;
      if (y < 0) y *= 0.8 - 0.18 * sm(0.1, 0.9, z);
      push(x, y, z, 0.04 + 1.5 * ridge * ridge * (0.5 + Math.random() * 0.5), 0.35 * sm(-0.2, 0.8, y));
    }
    for (let i = 0; i < M * 0.13; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, s = Math.sqrt(1 - u * u);
      const x = s * Math.cos(a) * 0.6, y = u * 0.3 - 0.78, z = s * Math.sin(a) * 0.36 - 0.72;
      push(x, y, z, 0.05 + 1.1 * sm(0.2, 0.9, Math.abs(Math.sin(u * 22))), 0);
    }
    for (let i = 0; i < M * 0.03; i++) {
      const t = Math.random(), a = Math.random() * 6.2832, rr = 0.11 - 0.03 * t;
      push(Math.cos(a) * rr, -0.72 - t * 0.62, -0.36 - t * 0.1 + Math.sin(a) * rr, 0.5, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1));
    shellMat = new THREE.ShaderMaterial({
      uniforms: { ...U, uDim: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aColor; attribute float aPhase; uniform float uTime, uScale, uIntro, uDim; varying vec3 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
          float tw = .7 + .3 * sin(uTime * 1.3 + aPhase);
          float wave = .75 + .5 * smoothstep(.75, 1., sin(position.z * .035 - uTime * .9 + position.y * .02));
          vC = aColor * tw * wave * uDim * smoothstep(0., .5, uIntro);
          gl_PointSize = max(1.6, .8 * uScale / -mv.z); }`,
      fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vC * smoothstep(.5, .1, d), 1.); }`,
    });
    const pts = new THREE.Points(g, shellMat); pts.frustumCulled = false; brain.add(pts);
  }
  /* far dust */
  {
    const pos = [];
    for (let i = 0; i < 700; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(700 + Math.random() * 1400); pos.push(v.x, v.y, v.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x2c4660, size: 1.6, sizeAttenuation: false, depthWrite: false })));
  }
  /* the lights: one per page */
  const nodeVis = new Float32Array(N).fill(1), nodeT = new Float32Array(N).fill(1);
  const rest = i => (nodes[i].t === 'source' ? 0.75 : 1);
  for (let i = 0; i < N; i++) nodeT[i] = rest(i);
  const nodeGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), ph = new Float32Array(N), ap = new Float32Array(N);
    nodes.forEach((n, i) => {
      n.v.toArray(pos, i * 3); COL[n.t].toArray(col, i * 3); size[i] = n.size; ph[i] = Math.random() * 6.28;
      ap[i] = n.t === 'core' ? 0.86 : n.t === 'source' ? Math.random() * 0.35 : 0.3 + 0.45 * (1 - (n.p[2] + 1) / 2) + Math.random() * 0.08;
    });
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    nodeGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    nodeGeo.setAttribute('aAppear', new THREE.BufferAttribute(ap, 1));
    nodeGeo.setAttribute('aVis', new THREE.BufferAttribute(nodeVis, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aColor; attribute float aSize, aPhase, aAppear, aVis; uniform float uTime, uScale, uIntro, uBoost; varying vec3 vC; varying float vI;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
          float born = smoothstep(aAppear, aAppear + .08, uIntro);
          float flash = 1. + 2.5 * (1. - smoothstep(aAppear, aAppear + .16, uIntro)) * born;
          float breathe = 1. + .14 * sin(uTime * 1.6 + aPhase);
          vC = aColor; vI = aVis * born * flash * breathe * uBoost;
          gl_PointSize = aSize * (.6 + .4 * min(aVis, 1.) + .25 * max(aVis - 1., 0.)) * born * breathe * uScale / -mv.z; }`,
      fragmentShader: `varying vec3 vC; varying float vI; void main(){ ${SPRITE}
        vec3 c = mix(vC, vec3(1.), exp(-d * d * 160.) * .75);
        gl_FragColor = vec4(c * a * vI, 1.); }`,
    });
    const pts = new THREE.Points(nodeGeo, m); pts.frustumCulled = false; pts.renderOrder = 3; brain.add(pts);
  }
  /* the threads between them */
  const edgeBase = new Float32Array(E), edgeCol = [], edgeGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(E * 6);
    links.forEach((l, e) => {
      nodes[l.s].v.toArray(pos, e * 6); nodes[l.d].v.toArray(pos, e * 6 + 3);
      edgeBase[e] = l.k === 'l' ? 0.2 : l.k === 'c' ? 0.075 : 0.03;
      edgeCol.push(l.k === 'i' ? COL.core.clone().lerp(COL[nodes[l.d].t], 0.5) : COL[nodes[l.s].t].clone().lerp(COL[nodes[l.d].t], 0.5));
    });
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    edgeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(E * 6), 3));
    const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    const seg = new THREE.LineSegments(edgeGeo, m); seg.frustumCulled = false; seg.renderOrder = 1; brain.add(seg);
  }
  /* signals that travel along the threads */
  const P = 900, sp = { a: [], b: [], t: new Float32Array(P), v: new Float32Array(P), on: new Uint8Array(P), amb: new Uint8Array(P) };
  const spGeo = new THREE.BufferGeometry();
  {
    for (let i = 0; i < P; i++) { sp.a.push(new THREE.Vector3()); sp.b.push(new THREE.Vector3()); }
    const pa = new Float32Array(P * 3); for (let i = 0; i < P; i++) pa[i * 3 + 1] = 1e6;
    spGeo.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    spGeo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(P * 3), 3));
    spGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(P), 1));
    const m = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aColor; attribute float aSize; uniform float uScale; varying vec3 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; vC = aColor; gl_PointSize = aSize * uScale / -mv.z; }`,
      fragmentShader: `varying vec3 vC; void main(){ ${SPRITE} gl_FragColor = vec4(mix(vC, vec3(1.), .45) * a, 1.); }`,
    });
    const pts = new THREE.Points(spGeo, m); pts.frustumCulled = false; pts.renderOrder = 4; brain.add(pts);
  }
  function spark(a, b, color, size, speed, ambient, t0 = 0) {
    for (let i = 0; i < P; i++) if (!sp.on[i]) {
      sp.on[i] = 1; sp.amb[i] = ambient ? 1 : 0; sp.a[i].copy(a); sp.b[i].copy(b); sp.t[i] = t0; sp.v[i] = speed;
      color.toArray(spGeo.attributes.aColor.array, i * 3); spGeo.attributes.aSize.array[i] = size;
      spGeo.attributes.aColor.needsUpdate = true; spGeo.attributes.aSize.needsUpdate = true; return;
    }
  }
  const ambientLinks = links.map((l, e) => e).filter(e => links[e].k !== 'i' || Math.random() < 0.25);

  /* the stream: particles that pour out of the centre and settle where the card will be (camera space) */
  const SN = SMALL ? 1000 : 1800;
  const sGeo = new THREE.BufferGeometry();
  const sAttr = { position: new Float32Array(SN * 3), aCtrl: new Float32Array(SN * 3), aEnd: new Float32Array(SN * 3), aColor: new Float32Array(SN * 3), aDelay: new Float32Array(SN), aDur: new Float32Array(SN), aSize: new Float32Array(SN) };
  for (const k in sAttr) sGeo.setAttribute(k, new THREE.BufferAttribute(sAttr[k], k === 'aDelay' || k === 'aDur' || k === 'aSize' ? 1 : 3));
  const sU = { uT: { value: -1 }, uFade: { value: 0 }, uScale: U.uScale };
  const stream = new THREE.Points(sGeo, new THREE.ShaderMaterial({
    uniforms: sU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aCtrl, aEnd, aColor; attribute float aDelay, aDur, aSize; uniform float uT, uFade, uScale; varying vec3 vC; varying float vA;
      void main(){
        float p = clamp((uT - aDelay) / aDur, 0., 1.);
        float e = p < .5 ? 4. * p * p * p : 1. - pow(-2. * p + 2., 3.) / 2.;
        vec3 q = mix(mix(position, aCtrl, e), mix(aCtrl, aEnd, e), e);
        vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv;
        vA = step(.0001, p) * uFade * (1. - .62 * smoothstep(.82, 1., p)) * smoothstep(0., .1, p) * .95;
        vC = aColor;
        gl_PointSize = min(aSize * uScale / -mv.z, 30.) * (1. - .62 * smoothstep(.72, 1., p)); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ ${SPRITE} gl_FragColor = vec4(mix(vC, vec3(1.), .35) * a * vA, 1.); }`,
  }));
  stream.frustumCulled = false; stream.visible = false; stream.renderOrder = 6;
  camera.add(stream);
  let streamT0 = 0, fadeT = 1;
  const STREAM_COLS = [['idea', 0.3], ['core', 0.2], ['thread', 0.2], ['lecture', 0.15], ['chapter', 0.1], ['howto', 0.05]];
  const pickCol = () => { let r = Math.random(); for (const [k, w] of STREAM_COLS) { if ((r -= w) <= 0) return COL[k]; } return COL.core; };
  function startStream(rect) {
    const D = camera.position.length(), Zc = 95;
    const s = (2 * Zc * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight;
    const cx = (rect.left + rect.width / 2 - innerWidth / 2) * s, cy = -(rect.top + rect.height / 2 - innerHeight / 2) * s;
    const hw = (rect.width / 2) * s, hh = (rect.height / 2) * s;
    const v = new THREE.Vector3();
    for (let i = 0; i < SN; i++) {
      v.randomDirection().multiplyScalar(Math.random() * 9);
      sAttr.position.set([v.x, v.y, -D + v.z], i * 3);
      let ex, ey;
      const r = Math.random();
      if (r < 0.62) {                                       // most land on the edge, so the card's outline appears first
        const u = Math.random() * 2 * (hw + hh);
        if (u < hw) { ex = -hw + 2 * u; ey = hh; }
        else if (u < hw + hh) { ex = hw; ey = hh - 2 * (u - hw); }
        else if (u < 2 * hw + hh) { ex = hw - 2 * (u - hw - hh); ey = -hh; }
        else { ex = -hw; ey = -hh + 2 * (u - 2 * hw - hh); }
        ex += (Math.random() - 0.5) * 0.6; ey += (Math.random() - 0.5) * 0.6;
      } else { ex = (Math.random() * 2 - 1) * hw; ey = (Math.random() * 2 - 1) * hh; }
      sAttr.aEnd.set([cx + ex, cy + ey, -Zc], i * 3);
      const k = 0.35 + Math.random() * 0.3, ang = Math.random() * Math.PI * 2, rad = 30 + Math.random() * 110;
      sAttr.aCtrl.set([cx * k + Math.cos(ang) * rad, cy * k + Math.sin(ang) * rad * 0.8, -D + (D - Zc) * k], i * 3);
      pickCol().toArray(sAttr.aColor, i * 3);
      sAttr.aDelay[i] = Math.pow(Math.random(), 1.4) * 0.75;
      sAttr.aDur[i] = 0.75 + Math.random() * 0.45;
      sAttr.aSize[i] = (Math.random() < 0.07 ? 1.4 : 0.45 + Math.random() * 0.55) * (SMALL ? 0.85 : 1);
    }
    for (const k in sAttr) sGeo.attributes[k].needsUpdate = true;
    sU.uT.value = 0; sU.uFade.value = 1; fadeT = 1; streamT0 = performance.now(); stream.visible = true;
  }

  /* how bright, how fast: every value eases to its target each frame */
  const R = { dim: 1, dimT: 1, glow: 0.75, glowT: 0.75, spin: 0.16, spinT: 0.16, dolly: REDUCED ? 1 : 1.55, dollyT: 1, boost: 1, boostT: 1, edge: 1, edgeT: 1, amb: 1, fps: 60 };
  if (REDUCED) { R.spin = R.spinT = 0; R.amb = 0; R.fps = 2; }
  const dir = new THREE.Vector3(0, 0.24, 1).normalize();
  const homeDist = () => 300 * Math.max(1, 1.0 / camera.aspect);
  let introT = 0;

  function fire() {
    for (let i = 0; i < N; i++) nodeT[i] = i === CORE ? 1.2 : 1.35;
    Object.assign(R, { boostT: 1, dimT: 1.45, glowT: 0.85, spinT: 1.1, dollyT: 0.86, edgeT: 2.8 });
    links.forEach(l => {                                   // every page sends a signal to the index
      if (l.k !== 'i') return;
      const a = nodes[l.d];
      spark(a.v, nodes[l.s].v, COL[a.t], 5.5, 1 / (0.5 + Math.random() * 0.35), false, -Math.random() * 0.55);
    });
    for (let k = 0; k < 180; k++) {                       // and inwards along the rest
      const l = links[(Math.random() * E) | 0]; if (l.k === 'i') continue;
      const A = nodes[l.s], B = nodes[l.d], out = A.v.lengthSq() > B.v.lengthSq();
      spark(out ? A.v : B.v, out ? B.v : A.v, COL[(out ? A : B).t], 4.5, 1.2 + Math.random(), false, -Math.random() * 0.6);
    }
  }
  function settle() {
    for (let i = 0; i < N; i++) nodeT[i] = rest(i);
    Object.assign(R, { boostT: 1, dimT: 0.6, glowT: 0.6, spinT: 0.1, dollyT: 1, edgeT: 0.75, amb: 0.45 });
    if (!REDUCED) setTimeout(() => { if (R.fps > 40) R.fps = 40; }, 1500);     // behind the card: a little cheaper
    fadeT = 0;
    setTimeout(() => { stream.visible = false; }, 1400);
  }
  Brain.mode = 'gl';
  Brain.reveal = rect => new Promise(res => {
    if (REDUCED) { res(); return; }
    fire();
    setTimeout(() => { nodeT[CORE] = 2; R.glowT = 0.95; R.dimT = 1.05; for (let i = 0; i < N; i++) if (i !== CORE) nodeT[i] = 1.1; flashScreen(0.22, 600); }, 800);
    setTimeout(() => startStream(rect), 880);
    setTimeout(res, 1900);
    setTimeout(settle, 2400);
  });
  Brain.pulse = () => {
    R.glow = Math.max(R.glow, 1.2);
    for (let k = 0; k < 50; k++) { const n = nodes[(Math.random() * N) | 0]; spark(nodes[CORE].v, n.v, COL[n.t], 7, 1.3, false, -Math.random() * 0.3); }
  };
  Brain.celebrate = () => {
    for (let i = 0; i < N; i++) if (i !== CORE) nodeT[i] = 2.2;
    R.glowT = 1.2; R.dimT = 1.2; R.fps = 60;
    links.forEach(l => { if (l.k === 'i') spark(nodes[l.s].v, nodes[l.d].v, COL[nodes[l.d].t], 8, 1 / (0.6 + Math.random() * 0.4), false, -Math.random() * 0.4); });
    setTimeout(() => { for (let i = 0; i < N; i++) nodeT[i] = rest(i); if (stage === 'work') Brain.low(); }, 1600);
  };
  Brain.low = () => {                                     // behind the workbench: dim, slow, cheap
    Object.assign(R, { dimT: 0.42, glowT: 0.5, spinT: REDUCED ? 0 : 0.07, amb: REDUCED ? 0 : 0.3, edgeT: 0.6, fps: REDUCED ? 2 : 30 });
    if (DPR !== Math.min(DPR0, 1.25)) { DPR = Math.min(DPR0, 1.25); resize(); }
  };
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
    composer.setPixelRatio(DPR); composer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    U.uScale.value = h * DPR * 0.5 / Math.tan(camera.fov * Math.PI / 360);
    if (REDUCED) draw(0);
  }
  addEventListener('resize', resize);

  const ecol = edgeGeo.attributes.color.array, spos = spGeo.attributes.position.array, tmp = new THREE.Vector3();
  const ease = (x, t, rate, dt) => x + (t - x) * (1 - Math.exp(-dt * rate));
  function draw(dt) {
    if (!REDUCED) U.uTime.value += dt;
    if (U.uIntro.value < 1) { introT += dt; U.uIntro.value = Math.min(1, introT / 3.2); }
    const intro = U.uIntro.value, edgeIn = Math.min(1, Math.max(0, (intro - 0.45) / 0.5));
    R.dim = ease(R.dim, R.dimT, 3, dt); R.glow = ease(R.glow, R.glowT, 2.5, dt); R.spin = ease(R.spin, R.spinT, 2, dt);
    R.dolly = ease(R.dolly, R.dollyT, stage === 'intro' ? 1.1 : 2.2, dt); R.boost = ease(R.boost, R.boostT, 3, dt); R.edge = ease(R.edge, R.edgeT, 3, dt);
    shellMat.uniforms.uDim.value = R.dim; bloom.strength = R.glow; U.uBoost.value = R.boost;
    brain.rotation.y += R.spin * dt;
    camera.position.copy(dir).multiplyScalar(homeDist() * R.dolly); camera.lookAt(0, 4, 0);

    const kv = 1 - Math.exp(-dt * 6);
    for (let i = 0; i < N; i++) nodeVis[i] += (nodeT[i] - nodeVis[i]) * kv;
    nodeGeo.attributes.aVis.needsUpdate = true;
    const ek = R.edge * edgeIn;
    for (let e = 0; e < E; e++) {
      const c = edgeCol[e], k = edgeBase[e] * ek, o = e * 6;
      ecol[o] = ecol[o + 3] = c.r * k; ecol[o + 1] = ecol[o + 4] = c.g * k; ecol[o + 2] = ecol[o + 5] = c.b * k;
    }
    edgeGeo.attributes.color.needsUpdate = true;

    let amb = 0;
    for (let i = 0; i < P; i++) {
      if (!sp.on[i]) { spos[i * 3 + 1] = 1e6; continue; }
      sp.t[i] += sp.v[i] * dt;
      if (sp.t[i] >= 1) { sp.on[i] = 0; spos[i * 3 + 1] = 1e6; continue; }
      if (sp.amb[i]) amb++;
      if (sp.t[i] < 0) { spos[i * 3 + 1] = 1e6; continue; }
      tmp.lerpVectors(sp.a[i], sp.b[i], sp.t[i]).toArray(spos, i * 3);
    }
    const want = intro < 0.9 ? 0 : Math.round((SMALL ? 80 : 140) * R.amb);
    for (let k = amb; k < want && k < amb + 4; k++) {
      const l = links[ambientLinks[(Math.random() * ambientLinks.length) | 0]];
      const fwd = Math.random() < 0.5, a = nodes[fwd ? l.s : l.d], b = nodes[fwd ? l.d : l.s];
      spark(a.v, b.v, COL[b.t === 'core' ? a.t : b.t], 4.4, 0.35 + Math.random() * 0.5, true);
    }
    spGeo.attributes.position.needsUpdate = true;

    if (stream.visible) {
      sU.uT.value = (performance.now() - streamT0) / 1000;
      sU.uFade.value = ease(sU.uFade.value, fadeT, 3.2, dt);
    }
    composer.render();
  }
  let last = performance.now(), raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / R.fps - 3) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    draw(dt);
  }
  if (Brain.wantLow || stage === 'work') Brain.low();
  else if (stage === 'card') settle();
  resize();
  draw(0.016);
  raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
}

/* ---------- the 2D fallback: same brain, flat canvas ---------- */
function init2D(G) {
  const cv = $('#c2'), ctx = cv.getContext('2d');
  if (!ctx) throw new Error('no 2d');
  cv.hidden = false;
  const pts = G.nodes.map(n => { const [x, y, z] = placeArr(n.p); return { x, y, z, t: n.t, c: css('--' + n.t), r: n.t === 'core' ? 10 : n.t === 'source' ? 2 : n.t === 'lecture' ? 4.5 : 3.4 }; });
  const L = G.links.filter(l => l[2] !== 'i').map(l => [l[0], l[1]]);
  const IN = G.links.filter(l => l[2] === 'i').map(l => l[1]);
  const CORE = Math.max(0, G.nodes.findIndex(n => n.t === 'core'));
  const sprites = {};
  const sprite = c => {
    if (sprites[c]) return sprites[c];
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.12, c); gr.addColorStop(0.4, c + '55'); gr.addColorStop(1, c + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (sprites[c] = s);
  };
  let dpr = Math.min(devicePixelRatio || 1, 1.5), W = 0, H = 0, ang = 1.2, spin = REDUCED ? 0 : 0.16, dim = 1, dimT = 1, fps = REDUCED ? 2 : 40;
  const sig = [], stream = [];
  let streamOn = false, streamT0 = 0, fade = 1, fadeT = 1;
  function resize() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); addEventListener('resize', resize);
  const proj = p => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const x = p.x * c + p.z * s, z = -p.x * s + p.z * c, y = p.y;
    const D = 300 * Math.max(1, 1.0 / (W / H)), f = (H / 2) / Math.tan(21 * Math.PI / 180), k = f / (D - z);
    return [W / 2 + x * k, H / 2 - y * k + 6, k];
  };
  function frame2(dt) {
    ang += spin * dt; dim += (dimT - dim) * Math.min(1, dt * 3); fade += (fadeT - fade) * Math.min(1, dt * 3);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#04060A'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const P2 = pts.map(proj);
    ctx.strokeStyle = `rgba(79,150,220,${0.07 * dim})`; ctx.lineWidth = 0.7; ctx.beginPath();
    for (const [a, b] of L) { ctx.moveTo(P2[a][0], P2[a][1]); ctx.lineTo(P2[b][0], P2[b][1]); }
    ctx.stroke();
    pts.forEach((p, i) => { const [x, y, k] = P2[i], s = p.r * k * 9 * (0.6 + 0.4 * dim); ctx.globalAlpha = Math.min(1, (p.t === 'source' ? 0.5 : 0.95) * dim); ctx.drawImage(sprite(p.c), x - s / 2, y - s / 2, s, s); });
    ctx.globalAlpha = 1;
    if (!REDUCED) while (sig.filter(s => s.amb).length < 40 * dim) { const l = L[(Math.random() * L.length) | 0]; sig.push({ a: l[0], b: l[1], t: 0, v: 0.4 + Math.random() * 0.5, amb: 1 }); }
    for (let i = sig.length - 1; i >= 0; i--) {
      const s = sig[i]; s.t += s.v * dt; if (s.t >= 1) { sig.splice(i, 1); continue; } if (s.t < 0) continue;
      const A = P2[s.a], B = P2[s.b], x = A[0] + (B[0] - A[0]) * s.t, y = A[1] + (B[1] - A[1]) * s.t, z = s.big ? 18 : 9;
      ctx.drawImage(sprite(pts[s.b].c), x - z / 2, y - z / 2, z, z);
    }
    if (streamOn) {
      const T = (performance.now() - streamT0) / 1000, [cx, cy] = P2[CORE];
      ctx.globalAlpha = fade;
      for (const q of stream) {
        const p = clamp((T - q.d) / q.u, 0, 1); if (!p) continue;
        const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const x = (1 - e) * (1 - e) * cx + 2 * (1 - e) * e * q.cx + e * e * q.ex, y = (1 - e) * (1 - e) * cy + 2 * (1 - e) * e * q.cy + e * e * q.ey, z = q.s * (0.4 + 1.2 * e);
        ctx.drawImage(sprite(q.c), x - z / 2, y - z / 2, z, z);
      }
      ctx.globalAlpha = 1;
    }
  }
  let last = performance.now(), raf = 0;
  const loop = now => { raf = requestAnimationFrame(loop); if (now - last < 1000 / fps - 3) return; const dt = Math.min((now - last) / 1000, 0.1); last = now; frame2(dt); };
  frame2(0.016); raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  Brain.mode = '2d';
  Brain.reveal = rect => new Promise(res => {
    if (REDUCED) { res(); return; }
    dimT = 2; spin = 1;
    IN.forEach(j => sig.push({ a: j, b: CORE, t: -Math.random() * 0.5, v: 1.5, big: 1 }));
    setTimeout(() => { flashScreen(0.5, 700); }, 800);
    setTimeout(() => {
      stream.length = 0;
      const cols = PALETTE;
      for (let i = 0; i < 520; i++) {
        let ex, ey; const u = Math.random();
        if (u < 0.6) { const per = Math.random() * 2 * (rect.width + rect.height); if (per < rect.width) { ex = rect.left + per; ey = rect.top; } else if (per < rect.width + rect.height) { ex = rect.right; ey = rect.top + per - rect.width; } else if (per < 2 * rect.width + rect.height) { ex = rect.right - (per - rect.width - rect.height); ey = rect.bottom; } else { ex = rect.left; ey = rect.bottom - (per - 2 * rect.width - rect.height); } }
        else { ex = rect.left + Math.random() * rect.width; ey = rect.top + Math.random() * rect.height; }
        const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 140;
        stream.push({ ex, ey, cx: W / 2 + Math.cos(a) * r, cy: H / 2 + Math.sin(a) * r, d: Math.pow(Math.random(), 1.4) * 0.7, u: 0.7 + Math.random() * 0.4, s: 6 + Math.random() * 10, c: cols[i % cols.length] });
      }
      streamOn = true; fade = fadeT = 1; streamT0 = performance.now();
    }, 880);
    setTimeout(res, 1900);
    setTimeout(() => { dimT = 0.6; spin = 0.1; fadeT = 0; setTimeout(() => { streamOn = false; }, 1400); }, 2400);
  });
  Brain.pulse = () => { for (let k = 0; k < 30; k++) sig.push({ a: CORE, b: IN[(Math.random() * IN.length) | 0], t: 0, v: 1.4, big: 1 }); };
  Brain.celebrate = () => { IN.forEach(j => sig.push({ a: CORE, b: j, t: -Math.random() * 0.4, v: 1.3, big: 1 })); };
  Brain.low = () => { dimT = 0.42; spin = REDUCED ? 0 : 0.07; fps = REDUCED ? 2 : 24; };
  if (Brain.wantLow || stage === 'work') Brain.low();
  else if (stage === 'card') { dimT = 0.6; spin = REDUCED ? 0 : 0.1; }
}

/* ---------- the sigil: the brain's main lights, side on ---------- */
function buildSigils(G) {
  let P = [], Lk = [];
  if (G && G.nodes) {
    const ns = G.nodes;
    const keep = new Set();
    ns.forEach((n, i) => { if (['core', 'lecture', 'thread', 'chapter'].includes(n.t)) keep.add(i); });
    ns.map((n, i) => [i, n]).filter(([, n]) => n.t === 'idea' || n.t === 'howto').sort((a, b) => (b[1].deg || 0) - (a[1].deg || 0)).slice(0, 26).forEach(([i]) => keep.add(i));
    const idx = new Map();
    [...keep].forEach(i => { const [x, y, z] = placeArr(ns[i].p); idx.set(i, P.length); P.push({ x: z * 0.62, y: -y * 0.72, t: ns[i].t }); });
    G.links.forEach(([a, b, k]) => { if (idx.has(a) && idx.has(b) && (k !== 'i' || ns[b].t === 'lecture')) Lk.push([idx.get(a), idx.get(b)]); });
    const mx = Math.max(...P.map(p => Math.abs(p.x))) || 1, my = Math.max(...P.map(p => Math.abs(p.y))) || 1, f = Math.min(66 / mx, 52 / my);
    P.forEach(p => { p.x *= f; p.y *= f; });
  } else {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 44; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()); P.push({ x: Math.cos(a) * r * 64, y: Math.sin(a) * r * 44, t: ['lecture', 'idea', 'thread', 'chapter', 'howto'][i % 5] }); }
    P[0] = { x: 0, y: 0, t: 'core' };
    for (let i = 1; i < P.length; i++) Lk.push([i, (i * 7) % P.length]);
  }
  const colour = t => `var(--${t})`;
  const edges = Lk.map(([a, b]) => `<line x1="${P[a].x.toFixed(1)}" y1="${P[a].y.toFixed(1)}" x2="${P[b].x.toFixed(1)}" y2="${P[b].y.toFixed(1)}" stroke="${colour(P[b].t === 'core' ? P[a].t : P[b].t)}"/>`).join('');
  const rad = t => (t === 'core' ? 5 : t === 'lecture' ? 2.6 : t === 'thread' || t === 'chapter' ? 2.3 : 1.6);
  const dots = (cls, k) => P.map((p, i) => `<circle class="${cls}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rad(p.t) * k).toFixed(2)}" fill="${colour(p.t)}" style="animation-delay:${((i * 0.37) % 2.6).toFixed(2)}s"/>`).join('');
  const ticks = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, r1 = i % 6 ? 86 : 82; return `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * 90).toFixed(1)}" y2="${(Math.sin(a) * 90).toFixed(1)}"/>`; }).join('');
  const big = $('#sigil');
  if (big) big.innerHTML = `
    <defs><filter id="sgGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.7"/></filter>
      <radialGradient id="sgCore"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="var(--core)" stop-opacity=".6"/><stop offset="1" stop-color="var(--core)" stop-opacity="0"/></radialGradient></defs>
    <circle r="78" fill="rgba(79,216,255,.04)" stroke="rgba(160,210,250,.22)" stroke-width=".6"/>
    <g class="sig-rot" stroke="rgba(160,210,250,.45)" stroke-width=".8">${ticks}</g>
    <g class="sig-rot2"><circle r="95" fill="none" stroke="rgba(169,139,255,.5)" stroke-width=".7" stroke-dasharray="1 4.5"/>
      <circle r="95" fill="none" stroke="var(--idea)" stroke-width="1.4" stroke-dasharray="18 580" stroke-linecap="round"/></g>
    <g stroke-width=".5" opacity=".55">${edges}</g>
    <g filter="url(#sgGlow)" opacity=".8">${dots('', 1.8)}</g>
    <g>${dots('sig-dot', 1)}</g>
    <circle r="16" fill="url(#sgCore)"/>`;
  $$('.bsig').forEach(sv => { sv.innerHTML = `<g stroke-width=".9" opacity=".55">${edges}</g><g>${dots('', 2.2)}</g><circle r="9" fill="var(--core)" opacity=".9"/>`; });
}

/* =====================================================================
   START
   ===================================================================== */
if (S.accepted) { enterWork(true); stage = 'work'; }
else if (REDUCED) showCardNow();
else { setBody('at-intro'); }
ev('memd_view', { stage, returning: !!S.accepted });
bootBrain();
