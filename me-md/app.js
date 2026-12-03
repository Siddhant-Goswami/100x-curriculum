/* me.md task card. The 100x brain hands out a task on a card; the learner does it on this page and sends it on WhatsApp.
   Stage 1 the brain (a 2D canvas drawn like the Cohort 9 map; the CSS star until it loads) · stage 2 the card · stage 3 the workbench.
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
const PALETTE = ['#F2603C', '#D98E00', '#6E4BE8', '#1E9B57', '#2F7BD9', '#1B1B1B'];   // the Cohort 9 page's six colours, for bursts and confetti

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
function shock(x, y, color = 'rgba(242,96,60,.55)') {     // a thin ring that rushes outwards
  if (REDUCED) return;
  const el = document.createElement('b');
  el.className = 'shock'; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--c', color);
  $('#fx').appendChild(el);
  el.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.15,.7,.3,1)' }).onfinish = () => el.remove();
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
    shock(...centre($('#faceUp')), 'rgba(217,142,0,.5)');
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
  burst(x, y, { n: 22, spread: 120, colors: ['#F2603C', '#D98E00', '#1B1B1B'] });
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
  $$('#bprog i').forEach((el, i) => { el.classList.toggle('on', isDone(i + 1)); el.classList.toggle('cur', S.open === i + 1); });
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
      const top = li.getBoundingClientRect().top + scrollY - $('.top').offsetHeight - 10;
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
  burst(x, y, { n: 18, colors: [css('--hum'), '#1B1B1B'], spread: 64 });   /* done is green, as in the tutorial */
  renderSteps();
  let next = 0;
  for (let j = k + 1; j <= 5 && !next; j++) if (!isDone(j)) next = j;
  if (!next) next = firstOpen();
  setTimeout(() => {
    if (next) openStep(next);
    else {
      openStep(0, false);
      const f = $('#file');
      scrollTo({ top: f.getBoundingClientRect().top + scrollY - $('.top').offsetHeight - 10, behavior: REDUCED ? 'auto' : 'smooth' });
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
  if (mx !== shownMax && !REDUCED) $('#maxN').animate([{ transform: 'scale(1.35)', color: '#1E9B57' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.3,1.6,.5,1)' });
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
      if (r.p && !REDUCED) { const [x, y] = centre($('.ix', b)); burst(x, y, { n: 8, spread: 34, size: 5, colors: ['#1B1B1B', '#F2603C'] }); }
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
  async reveal() { await sleep(REDUCED ? 0 : 420); },
  low() { Brain.wantLow = true; },
  pulse() {}, celebrate() {},
};
const graphP = fetch('/c8/100x-brain/graph.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
graphP.then(buildSigils);

async function bootBrain() {
  const G = await graphP;
  if (!G || !G.nodes) return;                                   // the star in the CSS sky stays
  try { init2D(G); document.body.classList.add('c2-on'); } catch (e) { /* the star in the CSS sky stays */ }
}

const AXV = [84, 68, 106];                                       // the brain: wide, tall, long
const placeArr = p => [p[0] * AXV[0], (p[1] < 0 ? p[1] * 0.8 : p[1]) * AXV[1], p[2] * AXV[2]];
// the brain's kinds of page, in the Cohort 9 map's colours (style.css gives the same names the same colours)
const KIND = { core: '#F2603C', lecture: '#F2603C', idea: '#2F7BD9', howto: '#1E9B57', thread: '#6E4BE8', chapter: '#D98E00', source: '#B5B1A7' };
const RINGED = { lecture: 1, thread: 1, chapter: 1 };          // the bigger kinds are white stops ringed in their colour, as on the map
const STAR_PATH = 'M404 8l3.5 7.6 8.2.9-6.1 5.6 1.7 8.1-7.3-4.2-7.3 4.2 1.7-8.1-6.1-5.6 8.2-.9z';

/* ---------- the brain, drawn on paper ----------
   A flat 2D canvas and no 3D library: most visitors open this page in Instagram's browser on an Android phone.
   Links are thin warm-grey lines, the bigger kinds of page are white stops ringed in their colour, the smaller ones
   solid dots, sources small grey dots, and the core is the coral North Star. It turns slowly and small dots travel
   its links. Tapped, the signals rush to the star and a stream of dots flies out to draw the card's outline. */
function init2D(G) {
  const cv = $('#c2'), ctx = cv.getContext('2d');
  if (!ctx) throw new Error('no 2d');
  cv.hidden = false;
  const pts = G.nodes.map(n => {
    const [x, y, z] = placeArr(n.p);
    return { x, y, z, t: n.t, c: KIND[n.t] || KIND.source, ring: !!RINGED[n.t], r: n.t === 'source' ? 1.5 : n.t === 'lecture' ? 4.6 : RINGED[n.t] ? 4 : 2.8 };
  });
  const L = G.links.filter(l => l[2] !== 'i').map(l => [l[0], l[1]]);
  const IN = G.links.filter(l => l[2] === 'i').map(l => l[1]);
  const CORE = Math.max(0, G.nodes.findIndex(n => n.t === 'core'));
  const star = new Path2D(STAR_PATH), order = pts.map((_, i) => i);
  let dpr = Math.min(devicePixelRatio || 1, 2), W = 0, H = 0, ang = 1.2, spin = REDUCED ? 0 : 0.16, dim = 1, dimT = 1, fps = REDUCED ? 2 : SMALL ? 30 : 40;
  const sig = [], stream = [];
  let streamOn = false, streamT0 = 0, fade = 1, fadeT = 1, beat = 0;
  function resize() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  resize(); addEventListener('resize', resize);
  const proj = p => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const x = p.x * c + p.z * s, z = -p.x * s + p.z * c, y = p.y;
    const D = 300 * Math.max(1, 1.0 / (W / H)), f = (H / 2) / Math.tan(21 * Math.PI / 180), k = f / (D - z);
    return [W / 2 + x * k, H / 2 - y * k + 6, k, z];
  };
  const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); };
  function frame2(dt) {
    ang += spin * dt; dim += (dimT - dim) * Math.min(1, dt * 3); fade += (fadeT - fade) * Math.min(1, dt * 3); beat = Math.max(0, beat - dt * 1.4);
    ctx.clearRect(0, 0, W, H);
    const P2 = pts.map(proj), a = Math.min(1, dim), grow = 0.75 + 0.25 * dim;
    ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#C9C5BB'; ctx.lineWidth = 0.7; ctx.beginPath();
    for (const [p, q] of L) { ctx.moveTo(P2[p][0], P2[p][1]); ctx.lineTo(P2[q][0], P2[q][1]); }
    ctx.stroke();
    if (!REDUCED) while (sig.filter(s => s.amb).length < 40 * a) { const l = L[(Math.random() * L.length) | 0]; sig.push({ a: l[0], b: l[1], t: 0, v: 0.4 + Math.random() * 0.5, amb: 1 }); }
    for (let i = sig.length - 1; i >= 0; i--) {
      const s = sig[i]; s.t += s.v * dt; if (s.t >= 1) { sig.splice(i, 1); continue; } if (s.t < 0) continue;
      const A = P2[s.a], B = P2[s.b];
      ctx.globalAlpha = (s.big ? 1 : 0.8) * a; ctx.fillStyle = pts[s.b].c;
      dot(A[0] + (B[0] - A[0]) * s.t, A[1] + (B[1] - A[1]) * s.t, s.big ? 3.2 : 2.1); ctx.fill();
    }
    order.sort((i, j) => P2[i][3] - P2[j][3]);                   // far first, so a near stop sits on top
    for (const i of order) {
      if (i === CORE) continue;
      const p = pts[i], [x, y, k, z] = P2[i], r = Math.max(p.r * 0.75, p.r * k * 0.33) * grow;
      ctx.globalAlpha = a * (0.55 + 0.45 * Math.min(1, Math.max(0, (z + 106) / 212)));
      dot(x, y, r);
      if (p.ring) { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = p.c; ctx.lineWidth = 1.5; ctx.stroke(); }
      else { ctx.fillStyle = p.c; ctx.fill(); }
    }
    const [cx, cy, ck] = P2[CORE], R = Math.max(11, 12 * ck * 0.33) * grow;
    ctx.globalAlpha = Math.min(1, a + 0.2) * (0.16 + 0.12 * beat); ctx.fillStyle = KIND.core; dot(cx, cy, R + 8 + 14 * beat); ctx.fill();
    ctx.globalAlpha = Math.min(1, a + 0.2); dot(cx, cy, R); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); const sc = R * 1.05 / 26; ctx.scale(sc, sc); ctx.translate(-404, -19.6); ctx.fillStyle = '#fff'; ctx.fill(star); ctx.restore();
    if (streamOn) {
      const T = (performance.now() - streamT0) / 1000;
      ctx.globalAlpha = fade;
      for (const q of stream) {
        const t = clamp((T - q.d) / q.u, 0, 1); if (!t) continue;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const x = (1 - e) * (1 - e) * cx + 2 * (1 - e) * e * q.cx + e * e * q.ex, y = (1 - e) * (1 - e) * cy + 2 * (1 - e) * e * q.cy + e * e * q.ey;
        ctx.fillStyle = q.c; dot(x, y, q.s * (0.35 + 0.65 * e)); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  let last = performance.now(), raf = 0;
  const loop = now => { raf = requestAnimationFrame(loop); if (now - last < 1000 / fps - 3) return; const dt = Math.min((now - last) / 1000, 0.1); last = now; frame2(dt); };
  frame2(0.016); raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } });
  Brain.mode = '2d';
  Brain.reveal = rect => new Promise(res => {
    if (REDUCED) { res(); return; }
    dimT = 1.25; spin = 1;
    IN.forEach(j => sig.push({ a: j, b: CORE, t: -Math.random() * 0.5, v: 1.5, big: 1 }));
    setTimeout(() => { beat = 1; }, 800);
    setTimeout(() => {
      stream.length = 0;
      for (let i = 0; i < (SMALL ? 340 : 480); i++) {
        let ex, ey; const u = Math.random();
        if (u < 0.6) { const per = Math.random() * 2 * (rect.width + rect.height); if (per < rect.width) { ex = rect.left + per; ey = rect.top; } else if (per < rect.width + rect.height) { ex = rect.right; ey = rect.top + per - rect.width; } else if (per < 2 * rect.width + rect.height) { ex = rect.right - (per - rect.width - rect.height); ey = rect.bottom; } else { ex = rect.left; ey = rect.bottom - (per - 2 * rect.width - rect.height); } }
        else { ex = rect.left + Math.random() * rect.width; ey = rect.top + Math.random() * rect.height; }
        const an = Math.random() * Math.PI * 2, r = 40 + Math.random() * 140;
        stream.push({ ex, ey, cx: W / 2 + Math.cos(an) * r, cy: H / 2 + Math.sin(an) * r, d: Math.pow(Math.random(), 1.4) * 0.7, u: 0.7 + Math.random() * 0.4, s: 1.6 + Math.random() * 2.4, c: PALETTE[i % PALETTE.length] });
      }
      streamOn = true; fade = fadeT = 1; streamT0 = performance.now();
    }, 880);
    setTimeout(res, 1900);
    setTimeout(() => { dimT = 0.6; spin = 0.1; fadeT = 0; setTimeout(() => { streamOn = false; }, 1400); }, 2400);
  });
  Brain.pulse = () => { beat = 1; for (let k = 0; k < 30; k++) sig.push({ a: CORE, b: IN[(Math.random() * IN.length) | 0], t: 0, v: 1.4, big: 1 }); };
  Brain.celebrate = () => { beat = 1; IN.forEach(j => sig.push({ a: CORE, b: j, t: -Math.random() * 0.4, v: 1.3, big: 1 })); };
  Brain.low = () => { dimT = 0.3; spin = REDUCED ? 0 : 0.06; fps = REDUCED ? 2 : 20; };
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
  const rad = t => (t === 'lecture' ? 2.6 : t === 'thread' || t === 'chapter' ? 2.3 : 1.6);
  const dots = (k, w) => P.filter(p => p.t !== 'core').map(p => RINGED[p.t]
    ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rad(p.t) * k).toFixed(2)}" fill="#1B1B1B" stroke="${colour(p.t)}" stroke-width="${w}"/>`
    : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(rad(p.t) * k).toFixed(2)}" fill="${colour(p.t)}"/>`).join('');
  const c0 = P.find(p => p.t === 'core') || { x: 0, y: 0 };
  const core = (r, halo) => `<g transform="translate(${c0.x.toFixed(1)} ${c0.y.toFixed(1)})">` + (halo ? `<circle class="sig-ring" r="${r}"/><circle r="${r + 6}" fill="var(--coral)" opacity=".2"/>` : '') +
    `<circle r="${r}" fill="var(--coral)"/><path d="${STAR_PATH}" fill="#fff" transform="scale(${(r * 1.05 / 26).toFixed(3)}) translate(-404 -19.6)"/></g>`;
  const big = $('#sigil');
  if (big) big.innerHTML = `
    <circle r="94" fill="none" stroke="rgba(255,255,255,.2)" stroke-width=".7" stroke-dasharray="1 4.5"/>
    <g stroke-width=".6" opacity=".42">${edges}</g>
    <g>${dots(1.2, 1)}</g>
    ${core(10, true)}`;
  $$('.bsig').forEach(sv => { sv.innerHTML = `<g stroke-width="1.8" opacity=".45">${edges}</g><g>${dots(2.4, 2)}</g>${core(24, false)}`; });
}

/* =====================================================================
   START
   ===================================================================== */
if (S.accepted) { enterWork(true); stage = 'work'; }
else if (REDUCED) showCardNow();
else { setBody('at-intro'); }
ev('memd_view', { stage, returning: !!S.accepted });
bootBrain();
