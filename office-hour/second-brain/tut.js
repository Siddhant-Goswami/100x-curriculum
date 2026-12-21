/* Second brain tutorial: one step on screen at a time, like a lesson. The steps are the page's section.step elements;
   the hash says which one is open (#s3), so Back, links and reloads work. A "Try it" card keeps its explanation shut
   until the page calls TUT.win(card), or the learner opens it early ("Show it now"). Which steps were found is kept
   on this device only (localStorage). Helpers for the page script are on window.TUT. The look is tut.css. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* another page can reuse this file: body[data-tut-key] names its own saved progress, body[data-end-href] and
     body[data-end-label] set the last step's button (an empty data-end-href hides it) */
  var BODY = document.body;
  var KEY = BODY.getAttribute('data-tut-key') || 'sb.tutorial.1';
  var END = BODY.hasAttribute('data-end-href') ? BODY.getAttribute('data-end-href') : '/me-md';
  var ENDLAB = BODY.getAttribute('data-end-label') || 'Write your me.md';
  var st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  if (!Array.isArray(st.found)) st.found = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function ev(name, props) {
    if (window.posthog && posthog.capture) posthog.capture(name, Object.assign({ page: document.body.getAttribute('data-page') }, props || {}));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return (n < 0 ? '−' : '') + Math.abs(Math.round(n)); }
  function count(el, to, dur) {
    if (RM) { el.textContent = fmt(to); return; }
    var t0 = performance.now(); dur = dur || 900;
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? 0 : ms); }); };

  /* chats: messages appear one by one; an AI message "types" first. Resolves when the last one is shown. */
  function play(chat) {
    if (chat._played) return Promise.resolve(); chat._played = true;
    var p = Promise.resolve();
    $$('.msg', chat).forEach(function (m) {
      p = p.then(function () {
        if (m.classList.contains('ai') && !RM) {
          var body = m.innerHTML;
          m.innerHTML = '<span class="who">' + esc(m.getAttribute('data-who') || 'Claude') + '</span><span class="typing"><i></i><i></i><i></i></span>';
          m.classList.remove('hide');
          return wait(+(m.getAttribute('data-think') || 1100)).then(function () { m.innerHTML = body; return wait(400); });
        }
        m.classList.remove('hide'); return wait(500);
      });
    });
    return p;
  }
  $$('.chat[data-play]').forEach(function (c) { $$('.msg', c).forEach(function (m) { m.classList.add('hide'); }); });

  /* copy: a button inside summary.prompt or a .file copies its text without opening anything */
  function copy(btn, text, at) {
    var ok = function () { btn.textContent = 'Copied'; btn.classList.add('ok'); setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('ok'); }, 1800); ev('tut_copy', { at: at }); };
    if (navigator.clipboard) navigator.clipboard.writeText(text.trim()).then(ok, function () {}); else ok();
  }
  $$('details.pr').forEach(function (d) {
    var b = $('.cp', d), pre = $('pre', d);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); copy(b, pre.textContent, d.getAttribute('data-at') || ''); });
  });
  $$('.file[data-copy]').forEach(function (f) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cp'; b.textContent = 'Copy';
    b.addEventListener('click', function () { copy(b, f.getAttribute('data-copy'), f.id); });
    f.appendChild(b);
  });

  /* options: TUT.quiz(el, {once, done}). once: the first answer counts (a guess). Otherwise a wrong answer says why
     and you try again (a check). done(right, button) runs once, when the guess is made or the right answer found. */
  function quiz(box, o) {
    o = o || {};
    var sib = box.nextElementSibling, card = box.closest('figure.try');
    var fb = o.note || (sib && sib.classList.contains('note') ? sib : card ? $('.note', card) : null);
    $$('.opt', box).forEach(function (b, i) {
      if (!$('.l', b)) b.insertAdjacentHTML('afterbegin', '<span class="l">' + 'ABCDE'[i] + '</span>');
      b.addEventListener('click', function () {
        if (box.classList.contains('done')) return;
        var right = b.hasAttribute('data-right');
        if (o.once || right) {
          box.classList.add('done');
          $$('.opt', box).forEach(function (x) { x.disabled = true; if (x.hasAttribute('data-right')) x.classList.add('right'); });
          b.classList.add('picked'); if (!right) b.classList.add('wrong');
          if (fb) { fb.className = 'note ' + (right ? 'ok' : 'no'); fb.innerHTML = b.getAttribute('data-say') || (right ? 'Yes.' : 'Not this one.'); }
          if (o.done) o.done(right, b);
        } else {
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake', 'wrong'); b.disabled = true;
          if (fb) { fb.className = 'note no'; fb.innerHTML = b.getAttribute('data-say') || 'Not this one. Try again.'; }
        }
        ev('tut_answer', { q: box.getAttribute('data-name') || '', right: right });
      });
    });
  }
  function note(card, html, cls) { var n = $('.note', card); if (n) { n.className = 'note' + (cls ? ' ' + cls : ''); n.innerHTML = html; } }

  /* the steps */
  var steps = $$('main .step'), cur = -1;
  var numbered = steps.filter(function (s) { return s.hasAttribute('data-n'); });
  var total = numbered.length;
  var where = $('.where'), segs = $('.segs'), meta = $('.where .meta');
  numbered.forEach(function (s, i) {
    if (i && s.getAttribute('data-part') !== numbered[i - 1].getAttribute('data-part')) segs.insertAdjacentHTML('beforeend', '<span class="gap"></span>');
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Step ' + s.getAttribute('data-n') + ': ' + s.getAttribute('data-t'));
    b.title = s.getAttribute('data-t'); b.addEventListener('click', function () { go(s.id); }); b._step = s; segs.appendChild(b);
  });
  var minutes = numbered.reduce(function (a, s) { return a + +(s.getAttribute('data-min') || 1); }, 0);
  $$('[data-total-min]').forEach(function (el) { el.textContent = minutes; });
  $$('[data-total-steps]').forEach(function (el) { el.textContent = total; });

  /* the bar along the bottom: back, where you are, next */
  document.body.insertAdjacentHTML('beforeend',
    '<nav class="tbar" aria-label="Steps"><div class="in"><button class="tb back" type="button">←<span class="w"> Back</span></button>' +
    '<button class="tb mid" type="button" aria-haspopup="dialog"></button><button class="tb next" type="button"></button></div></nav>' +
    '<div class="scrim" hidden></div><div class="toc" role="dialog" aria-label="Steps" hidden></div>');
  var back = $('.tbar .back'), mid = $('.tbar .mid'), next = $('.tbar .next'), toc = $('.toc'), scrim = $('.scrim');
  function tocHTML() {
    var h = '<div class="hd"><span>The steps</span><button type="button" aria-label="Close">&times;</button></div>', part = null;
    steps.forEach(function (s, i) {
      if (!s.hasAttribute('data-n')) { h += '<a href="#' + s.id + '"' + (i === cur ? ' aria-current="step"' : '') + '><span></span><span></span><span>' + esc(s.getAttribute('data-t')) + '</span></a>'; return; }
      if (s.getAttribute('data-part') !== part) { part = s.getAttribute('data-part'); h += '<p class="pt">' + esc(part) + '</p>'; }
      h += '<a href="#' + s.id + '" class="' + (st.found.indexOf(s.id) >= 0 ? 'is-found' : '') + '"' + (i === cur ? ' aria-current="step"' : '') + '><i class="dot"></i><span class="n">' + s.getAttribute('data-n') + '</span><span>' + esc(s.getAttribute('data-t')) + '</span></a>';
    });
    return h;
  }
  function openToc(on) {
    if (on) { toc.innerHTML = tocHTML(); $('.hd button', toc).addEventListener('click', function () { openToc(false); }); $$('a', toc).forEach(function (a) { a.addEventListener('click', function () { openToc(false); }); }); }
    toc.hidden = !on; scrim.hidden = !on; if (on) ev('tut_contents');
  }
  mid.addEventListener('click', function () { openToc(toc.hidden); });
  scrim.addEventListener('click', function () { openToc(false); });
  $$('.tocb').forEach(function (b) { b.addEventListener('click', function () { openToc(true); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !toc.hidden) openToc(false); });
  back.addEventListener('click', function () { if (cur > 0) go(steps[cur - 1].id); });
  next.addEventListener('click', function () {
    if (next.getAttribute('data-href')) { ev('tut_task', { from: 'bar' }); location.href = next.getAttribute('data-href'); return; }
    if (cur < steps.length - 1) go(steps[cur + 1].id);
  });

  function paint() {
    var s = steps[cur], n = s.getAttribute('data-n');
    where.hidden = !n;
    if (n) meta.innerHTML = '<b>Step ' + n + ' of ' + total + '</b> · ' + esc(s.getAttribute('data-part')) + ' · ' + (s.getAttribute('data-min') || 1) + ' min';
    $$('button', segs).forEach(function (b) { b.classList.toggle('on', b._step === s); b.classList.toggle('is-found', st.found.indexOf(b._step.id) >= 0); });
    $$('.lessons li[data-id]').forEach(function (li) { li.classList.toggle('is-found', st.found.indexOf(li.getAttribute('data-id')) >= 0); });
    back.hidden = cur === 0;
    mid.textContent = n ? n + ' of ' + total : 'Steps';
    var nx = steps[cur + 1], card = $('figure.try', s);
    next.classList.remove('task', 'nudge'); next.removeAttribute('data-href');
    next.hidden = !nx && !END;
    if (!nx) { if (END) { next.classList.add('pri', 'task'); next.setAttribute('data-href', END); next.innerHTML = '<span class="nt">' + esc(ENDLAB) + '</span> →'; } return; }
    next.innerHTML = '<span class="nt">' + (cur === 0 ? 'Start step 1' : 'Next: ' + esc(nx.getAttribute('data-short') || nx.getAttribute('data-t'))) + '</span> →';
    next.classList.toggle('pri', cur === 0 || !card || card.classList.contains('won') || card.classList.contains('done'));
  }
  function show(i) {
    if (i < 0) i = 0;
    if (i === cur) return;
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    cur = i; paint();
    scrollTo(0, 0);
    var s = steps[i]; st.at = s.id; save();
    ev('tut_step', { step: s.id });
  }
  function idx(id) { for (var i = 0; i < steps.length; i++) if (steps[i].id === id) return i; return -1; }
  function go(id) { if (location.hash !== '#' + id) location.hash = id; else show(idx(id)); }
  addEventListener('hashchange', function () { var i = idx(location.hash.slice(1)); if (i >= 0) show(i); });
  /* a link to a step anywhere on the page goes there */
  $$('a[href^="#s"], a[href="#start"], a[href="#check"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); go(a.getAttribute('href').slice(1)); }); });

  /* "Try it" cards */
  function open(card, won) {
    if (card.classList.contains('won')) return;
    card.classList.add(won ? 'won' : 'done');
    var f = $('.found', card), l = $('.lockrow', card);
    if (f) f.hidden = false; if (l) l.hidden = true;
    var s = card.closest('.step');
    if (won && s && st.found.indexOf(s.id) < 0) { st.found.push(s.id); save(); }
    if (s === steps[cur]) { paint(); if (won) { next.classList.add('nudge'); } }
    card.dispatchEvent(new CustomEvent('opened', { detail: { won: won } }));
    ev(won ? 'tut_found' : 'tut_show_early', { step: s && s.id });
  }
  $$('figure.try').forEach(function (card) {
    var b = $('.lockrow .linkb', card);
    if (b) b.addEventListener('click', function () { open(card, false); });
  });

  var resume = $('#resume');
  if (resume && st.at && st.at !== 'start' && idx(st.at) > 0) {
    var rs = steps[idx(st.at)];
    resume.hidden = false; resume.innerHTML = '<span>You stopped at step ' + rs.getAttribute('data-n') + ': ' + esc(rs.getAttribute('data-t')) + '.</span><a href="#' + rs.id + '">Carry on</a>';
    $('a', resume).addEventListener('click', function (e) { e.preventDefault(); go(rs.id); });
  }

  window.TUT = { $: $, $$: $$, RM: RM, ev: ev, esc: esc, fmt: fmt, count: count, wait: wait, play: play, quiz: quiz, note: note, win: function (card) { open(card, true); }, go: go };
  show(Math.max(0, idx(location.hash.slice(1))));
})();
