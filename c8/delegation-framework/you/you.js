// Shared by the personal pages: copy buttons and guess-then-reveal rounds.
document.querySelectorAll('[data-copy]').forEach(function (b) {
  var label = b.textContent;
  b.addEventListener('click', function () {
    var t = b.dataset.copy.split(',').map(function (id) { return document.getElementById(id).textContent; }).join('\n\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Open "See it" and copy the text'; });
    setTimeout(function () { b.textContent = label; }, 2400);
  });
});

// A round: pick a guess, then the tests run as dots and the three bugs resolve.
document.querySelectorAll('.guess[data-round]').forEach(function (g) {
  var stage = g.closest('.stage'), rev = stage.querySelector('.reveal');
  var dots = rev.querySelector('.dots'), pass = +dots.dataset.pass, fail = +dots.dataset.fail;
  var bugs = rev.querySelectorAll('.bugs li'), truth = fail ? 3 : 0;
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  for (var i = 0; i < pass + fail; i++) dots.appendChild(document.createElement('i'));
  rev.querySelector('.verdict').style.visibility = 'hidden';
  g.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || g.dataset.done) return;
    g.dataset.done = 1; b.classList.add('on');
    g.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    rev.classList.add('on');
    var step = still ? 0 : 90, t = 250, n = pass + fail;
    // failing dots are spread through the row, not bunched at the end
    var failAt = {}; for (var k = 0; k < fail; k++) failAt[Math.floor((k + .5) * n / fail)] = 1;
    for (var j = 0; j < n; j++) (function (j) { setTimeout(function () { dots.children[j].className = failAt[j] ? 'fail' : 'pass'; }, t); t += step; })(j);
    bugs.forEach(function (li) { t += still ? 0 : 380; setTimeout(function () { li.className = truth ? 'caught' : 'missed'; li.firstElementChild.textContent = truth ? 'CAUGHT' : 'MISSED'; }, t); });
    setTimeout(function () {
      rev.querySelector('.verdict').style.visibility = '';
      var you = +b.textContent;
      rev.querySelector('[data-you]').textContent = (you === truth ? 'You guessed right. ' : 'You guessed ' + you + '. ') + 'Five runs out of five on Claude gave the same score.';
    }, t + (still ? 0 : 350));
  });
});

/* ---------- the scroll story ----------
   You.story({tasks:[{s,m,k}], extra:{s,m}, pick:i, head:[..7], cards:[[kicker,title,html]..7], rounds:[round1,round2]})
   Steps: 0 the week, 1 sized, 2 sorted, 3 one task, 4 round one, 5 round two, 6 the new task.
   The map is the delegation page's (C8Kit terrain, pack, scrolly); the rounds are a grid of squares. */
window.You = {story: function (cfg) {
  var K = window.C8Kit, $ = function (id) { return document.getElementById(id); };
  var LAY = {
    wide: {vb: [960, 600], T: {det: [165, 340, 128, 160], prob: [478, 330, 172, 195], hum: [790, 340, 140, 170]}, R: 30, r0: 13, fs: 12.5, lh: 15, max: 4, ch: 17},
    tall: {vb: [600, 720], T: {det: [155, 215, 138, 125], prob: [300, 530, 272, 150], hum: [448, 215, 142, 125]}, R: 40, r0: 17, fs: 20, lh: 22, max: 3, ch: 15}
  };
  var TER = {det: {name: 'Automate', sub: 'A rule checks it'}, prob: {name: 'Augment', sub: 'It drafts, you approve'}, hum: {name: 'Stays human', sub: 'Nothing reliable checks it'}};
  var mq = matchMedia('(max-width:1000px)'), tall = mq.matches, step = 0, L, pinEls, terr, gm, gg, rds;
  var all = cfg.tasks.concat([{s: cfg.extra.s, m: cfg.extra.m, k: 'new'}]);
  var maxM = Math.max.apply(null, all.map(function (t) { return t.m; }));
  function fmt(m) { if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r : ''); }
  function wrap(s, n) { var out = ['']; s.split(' ').forEach(function (x) { var l = out[out.length - 1]; if ((l + ' ' + x).trim().length > n && l) out.push(x); else out[out.length - 1] = (l + ' ' + x).trim(); }); if (out.length > 2) { out = out.slice(0, 2); out[1] += '…'; } return out; }
  function txt(g, cls, x, y, s, size) { var t = K.svg('text', {'class': cls, x: x, y: y}, g); if (size) t.style.fontSize = size + 'px'; t.textContent = s; return t; }
  function lines(g, cls, x, y, s, n, size, lh) { wrap(s, n).forEach(function (l, i) { txt(g, cls, x, y + i * lh, l, size); }); }

  /* a round: optional row of sources, a grid of cells, optional row of three bugs, one score line */
  function round(g, R) {
    var W = L.vb[0], f = tall ? 1.45 : 1, fs = 13.5 * f, y = tall ? 34 : 30, d = .25, srcAt = [];
    var rd = K.svg('g', {'class': 'rd'}, g);
    txt(rd, 'ttl', W / 2, y, R.title, 17 * f); y += 26 * f;
    if (R.top) {
      var tc = R.top.length, ts = tall ? 46 : 52, tp = Math.min(tall ? 110 : 150, (W - (tall ? 40 : 130)) / tc), nf = tall ? 16 : fs, x0 = W / 2 - (tc - 1) * tp / 2;
      R.top.forEach(function (n, i) {
        var cx = x0 + i * tp, cy = y;
        var s = K.svg('g', {'class': 'src' + (R.one === i ? ' one' : '')}, rd);
        K.svg('rect', {x: cx - ts / 2, y: cy, width: ts, height: ts, rx: 8}, s);
        txt(s, 'cap', cx, cy + ts + nf + 4, n, nf);
        if (R.one === i) txt(s, 'cap', cx, cy + ts + 2 * nf + 6, R.oneCap || (tall ? 'one' : 'one person'), nf * .85);
        srcAt[i] = [cx, cy + ts + nf + 8];
      });
      y += ts + (tall ? 190 : 150);
      txt(rd, 'ttl', W / 2, y, R.cellTitle, 15 * f); y += 20 * f;
    }
    var n = R.cells.length, cols = R.top ? n : Math.min(n, 7), cp = R.top ? Math.min(tall ? 92 : 104, (W - (tall ? 30 : 130)) / n) : (tall ? 70 : 56), cs = R.top ? Math.min(tall ? 58 : 52, cp - 12) : cp - (tall ? 14 : 12);
    var cx0 = W / 2 - (cols - 1) * cp / 2, links = K.svg('g', {}, rd);
    R.cells.forEach(function (c, i) {
      var cx = cx0 + (i % cols) * cp, cy = y + Math.floor(i / cols) * (cs + (tall ? 14 : 12));
      var e = K.svg('g', {'class': 'cell ' + c.st, style: '--d:' + d.toFixed(2) + 's'}, rd);
      K.svg('rect', {x: cx - cs / 2, y: cy, width: cs, height: cs, rx: 7}, e);
      txt(e, 'g', cx, cy + cs / 2, c.st === 'pass' ? '✓' : c.st === 'fail' ? '✕' : '?', cs * .42);
      if (c.t) txt(e, 'cap', cx, cy + cs + 17 * f, c.t, fs);
      if (c.to != null) { var p = srcAt[c.to]; K.svg('path', {'class': 'lk', pathLength: 1, style: '--d:' + (d + .15).toFixed(2) + 's', d: 'M' + cx + ' ' + (cy - 4) + ' C' + cx + ' ' + (cy - 60) + ' ' + p[0] + ' ' + (p[1] + 70) + ' ' + p[0] + ' ' + (p[1] + 6)}, links); }
      d += R.top ? .28 : .09;
    });
    y += Math.ceil(n / cols) * (cs + (tall ? 14 : 12)) + (R.cells[0].t ? 26 * f : 0) + 34 * f;
    if (R.foot) {
      txt(rd, 'ttl', W / 2, y, R.footTitle, 15 * f); y += 18 * f;
      var bs = tall ? 104 : 78, bp = tall ? 186 : 210, bx0 = W / 2 - (R.foot.length - 1) * bp / 2;
      R.foot.forEach(function (b, i) {
        d += .32; var cx = bx0 + i * bp, e = K.svg('g', {'class': 'bug ' + b.st, style: '--d:' + d.toFixed(2) + 's'}, rd);
        K.svg('rect', {x: cx - bs / 2, y: y, width: bs, height: bs, rx: 10}, e);
        txt(e, 'st', cx, y + bs / 2, b.st.toUpperCase(), 11.5 * f);
        lines(e, 'cap', cx, y + bs + 18 * f, b.t, tall ? 15 : 22, fs, 17 * f);
      });
      y += bs + 18 * f + 34 * f + 30 * f;
    }
    d += .4; var sc = txt(rd, 'score', W / 2, Math.min(y, L.vb[1] - 12), R.score, 28 * f); sc.style.setProperty('--d', d.toFixed(2) + 's');
    return rd;
  }

  function build() {
    L = LAY[tall ? 'tall' : 'wide']; var viz = $('viz'); viz.innerHTML = '';
    var svg = K.svg('svg', {viewBox: '0 0 ' + L.vb.join(' '), preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': cfg.aria}, viz);
    svg.classList.toggle('tall', tall);
    gm = K.svg('g', {'class': 'gm'}, svg); gg = K.svg('g', {'class': 'gg off'}, svg);
    var land = K.svg('g', {}, gm), p = L.T.prob; terr = {};
    terr.none = K.terrain(land, {cx: p[0], cy: p[1], rx: p[2], ry: p[3], seed: 5, c: 'var(--ink3)', soft: 'var(--bg2)', cls: 'none', name: 'Your week', sub: cfg.tasks.length + ' tasks, in your words'});
    var ly = Math.min.apply(null, ['det', 'prob', 'hum'].map(function (k) { return L.T[k][1] - L.T[k][3]; })) - (tall ? 34 : 52);
    ['det', 'prob', 'hum'].forEach(function (k, i) { var t = L.T[k]; terr[k] = K.terrain(land, {ly: tall ? null : ly, cx: t[0], cy: t[1], rx: t[2], ry: t[3], seed: [23, 37, 61][i], c: 'var(--' + k + ')', soft: 'var(--' + k + '-soft)', cls: k, name: TER[k].name, sub: tall ? '' : TER[k].sub}); });
    var g = K.svg('g', {}, gm);
    pinEls = all.map(function (t, i) {
      var e = K.svg('g', {'class': 'pinx'}, g), dd = K.svg('g', {'class': 'dot'}, e); K.svg('circle', {r: 10}, dd);
      K.svg('text', {'class': 'num'}, e).textContent = t.k === 'new' ? '+' : (i + 1); K.svg('text', {'class': 'lab'}, e); return e;
    });
    rds = cfg.rounds.map(function (R) { return round(gg, R); });
    render(step, true);
  }

  function layout(s) {
    var out = [], groups = {};
    all.forEach(function (t, i) {
      var nw = t.k === 'new', ter = s < 2 ? 'none' : nw ? 'hum' : t.k;
      var r = s === 0 ? L.r0 : Math.max(L.r0 * (nw ? .8 : .55), L.R * Math.sqrt(t.m / maxM));
      var cls = nw ? 'new' : s < 2 ? '' : t.k;
      if (nw && s < 6) cls += ' gone';
      if (s === 3) cls += i === cfg.pick ? ' on' : ' dim';
      if (s === 6 && !nw && i !== cfg.pick) cls += ' dim';
      out[i] = {t: t, ter: ter, r: r, cls: cls, meta: s === 0 || nw ? '' : fmt(t.m), m: t.m};
      (groups[ter] = groups[ter] || []).push(i);
    });
    Object.keys(groups).forEach(function (ter) {
      var ids = groups[ter].slice().sort(function (a, b) { return out[b].m - out[a].m; }), T = L.T[ter === 'none' ? 'prob' : ter];
      var vis = ids.filter(function (i) { return out[i].cls.indexOf('gone') < 0; });
      var cap = Math.PI * T[2] * T[3] * .42, f = 1, forced = function (o) { return (s === 3 || s === 6) && / on|new/.test(o.cls); };
      function boxes(labN) { var need = 0; vis.forEach(function (i, rank) { var o = out[i], r = o.r * f; o.lab = rank < labN || forced(o); o.lines = o.lab ? wrap(o.t.s, L.ch) : []; if (o.lab && o.meta) o.lines.push('');
        var lw = Math.max.apply(null, [0].concat(o.lines.map(function (x) { return x.length; }))) * L.fs * .6 + 12, lh = o.lines.length ? o.lines.length * L.lh + 10 : 0;
        o.box = {w: Math.max(2 * r + 8, lw + 6), h: 2 * r + 8 + lh, oy: lh / 2}; need += o.box.w * o.box.h; }); return need; }
      var labN = L.max; while (boxes(labN) > cap && labN > 1) labN--;
      var need = boxes(labN); if (need > cap) { f = Math.max(.55, Math.sqrt(cap / need)); vis.forEach(function (i) { out[i].r *= f; }); f = 1; boxes(labN); }
      var E = {cx: T[0], cy: T[1] + (tall ? 6 : 10), rx: T[2] * .9, ry: T[3] * .86}, pos;
      /* pack, then look: if two boxes still overlap, drop the label of the smallest pin that is not the one in the card, and pack again */
      function clash(P) { for (var a = 0; a < vis.length; a++) for (var b = a + 1; b < vis.length; b++) { var A = out[vis[a]].box, B = out[vis[b]].box, pa = P[a], pb = P[b];
        if (Math.abs(pa.x - pb.x) < (A.w + B.w) / 2 - 2 && Math.abs((pa.y + A.oy) - (pb.y + B.oy)) < (A.h + B.h) / 2 - 2) return true; } return false; }
      for (var tries = 0; tries < 12; tries++) {
        pos = K.pack(vis.map(function (i) { return out[i].box; }), E);
        if (!clash(pos)) break;
        var drop = vis.filter(function (i) { return out[i].lab && !forced(out[i]); }).sort(function (a, b) { return out[a].m - out[b].m; })[0];
        if (drop == null) { f *= .85; vis.forEach(function (i) { out[i].r *= .85; }); }
        else labN = Math.min(labN, vis.filter(function (i) { return out[i].lab && !forced(out[i]); }).length - 1);
        f = 1; boxes(labN);
      }
      vis.forEach(function (i, j) { out[i].x = pos[j].x; out[i].y = pos[j].y; });
      ids.forEach(function (i) { if (out[i].x == null) { out[i].x = T[0]; out[i].y = T[1]; out[i].lines = []; } });
    });
    return out;
  }

  function render(s, instant) {
    step = s; var lay = layout(s), grid = s === 4 || s === 5;
    $('stage').setAttribute('data-step', s);
    gm.classList.toggle('off', grid); gg.classList.toggle('off', !grid);
    rds.forEach(function (r, i) { r.classList.toggle('on', s === 4 + i); });
    terr.none.classList.toggle('off', s >= 2);
    ['det', 'prob', 'hum'].forEach(function (k) { terr[k].classList.toggle('off', s < 2); });
    $('legend').style.opacity = s < 2 || grid ? 0 : 1;
    $('hTitle').textContent = cfg.head[s][0]; $('hHrs').textContent = cfg.head[s][1];
    pinEls.forEach(function (e, i) { var o = lay[i];
      if (instant) e.style.transition = 'none';
      e.setAttribute('class', 'pinx ' + o.cls + (o.lab ? '' : ' nolab'));
      e.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)';
      e.firstChild.style.transform = 'scale(' + (o.r / 10).toFixed(3) + ')';
      e.childNodes[1].style.fontSize = Math.max(8, Math.min(L.fs + 1, o.r * .85)).toFixed(1) + 'px';
      var lab = e.childNodes[2], h = '';
      o.lines.filter(function (x) { return x; }).forEach(function (x, k) { h += '<tspan x="0" dy="' + (k ? L.lh : 0) + '">' + K.esc(x) + '</tspan>'; });
      if (o.lab && o.meta) h += '<tspan class="m" x="0" dy="' + L.lh + '">' + K.esc(o.meta) + '</tspan>';
      lab.innerHTML = h; lab.style.transform = 'translateY(' + (o.r + L.fs + 3).toFixed(1) + 'px)';
      if (instant) { e.getBoundingClientRect(); e.style.transition = ''; }
    });
  }

  $('steps').innerHTML = cfg.cards.map(function (c, i) { return '<div class="sc-step" data-step="' + i + '"><div class="sc-card"><span class="k">' + (i + 1) + ' of ' + cfg.cards.length + ' · ' + c[0] + '</span><h2>' + c[1] + '</h2>' + c[2] + '</div></div>'; }).join('');
  build();
  K.scrolly([].slice.call(document.querySelectorAll('#steps .sc-step')), function (n) { if (n !== step) render(n); });
  mq.addEventListener('change', function () { tall = mq.matches; build(); });
  new IntersectionObserver(function (es) { es.forEach(function (e) { document.body.classList.toggle('sc-in', e.isIntersecting); }); }).observe($('story'));
  // ?shot=N shows only the story at step N, in light mode (used to check each step in a headless screenshot)
  var sm = /[?&]shot=(\d)/.exec(location.search);
  if (sm) {
    document.documentElement.setAttribute('data-theme', 'light');
    [].forEach.call(document.querySelectorAll('.hero,.scroll-cue,header.top,main>section.s,main>.call,footer,.mtoc'), function (e) { e.style.display = 'none'; });
    [].forEach.call(document.querySelectorAll('#steps .sc-step'), function (e, i) { if (i !== +sm[1]) e.style.display = 'none'; });
    $('story').style.marginTop = 0; render(+sm[1], true);
  }
}};

// ?step=N opens the story at that card (used to check each step; harmless otherwise)
(function () { var m = /[?&]step=(\d)/.exec(location.search), s = m && document.querySelectorAll('#steps .sc-step')[+m[1]]; if (s) s.scrollIntoView({block: 'center'}); })();

// ?below=1 hides the story so the sections under it can be checked in one screenshot
if (/[?&]below=1/.test(location.search)) { document.documentElement.setAttribute('data-theme', 'light'); [].forEach.call(document.querySelectorAll('#story,.scroll-cue,.hero'), function (e) { e.style.display = 'none'; }); }

// Two-button rounds: each <li data-a="1|0"> has a .guess with two buttons (first = yes) and a hidden .why
[].forEach.call(document.querySelectorAll('.pick2'), function (ol) {
  var stage = ol.closest('.stage'), right = 0, seen = 0, all = ol.children.length;
  [].forEach.call(ol.children, function (li) {
    li.querySelector('.guess').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || li.dataset.done) return;
      li.dataset.done = 1; b.classList.add('on');
      [].forEach.call(li.querySelectorAll('button'), function (x) { x.disabled = true; });
      var yes = li.dataset.a === '1', said = b === li.querySelector('button'), why = li.querySelector('.why');
      li.classList.add(yes ? 't' : 'c');
      why.innerHTML = '<b>' + (yes ? ol.dataset.yes : ol.dataset.no) + ' </b>' + why.textContent; why.hidden = false;
      seen++; if (said === yes) right++;
      stage.querySelector('.count .n').textContent = right + ' of ' + all;
      stage.querySelector('.msg').textContent = seen < all ? 'Keep going.' : ol.dataset.done;
    });
  });
});
// Tap a quote: search its source for the exact words. You.quotes({key: source text})
window.You.quotes = function (SRC) {
  var done = 0, qs = document.querySelectorAll('.qv'), total = qs.length;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  [].forEach.call(qs, function (b) {
    b.addEventListener('click', function () {
      var who = b.dataset.n, q = b.querySelector('.say').textContent.slice(1, -1), note = SRC[who] || '', at = note.indexOf(q), box = b.parentNode.querySelector('.found');
      box.hidden = false;
      box.innerHTML = '<b>' + esc(who) + ':</b> ' + (at < 0 ? 'not found.' : esc(note.slice(0, at)) + '<mark>' + esc(q) + '</mark>' + esc(note.slice(at + q.length)));
      if (at >= 0 && !b.classList.contains('ok')) {
        b.classList.add('ok'); b.querySelector('.chk').textContent = 'Found'; done++;
        document.getElementById('cn').textContent = done + ' of ' + total + (done === total ? ' found, word for word.' : ' checked');
        document.getElementById('cs').textContent = done === total ? 'That was the whole check, and you did not reread a single source.' : 'Keep going.';
      }
    });
  });
};

/* ---------- the room's North Star box, editable here.
   You.ns({el, ns, month, ends:[endings], send:true|false, wa}) ---------- */
(function () {
  var Y = window.You, KEY = 'w16.you.' + location.pathname + '.';
  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (x) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (x) {} }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function copy(t, b, label) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Copy failed'; }); setTimeout(function () { b.textContent = label; }, 2200); }
  function wa(num, t) { location.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(t); }
  Y.get = get; Y.set = set;

  var NUM = /\d|\b(zero|none|no|one|two|three|four|five|six|seven|eight|nine|ten|twice|double|half|every|all)\b/i;
  Y.ns = function (c) {
    var box = document.getElementById(c.el), lead = 'By ' + c.month + ', I am ';
    box.innerHTML = '<div class="panel rns"><textarea id="nsTxt" maxlength="400" aria-label="Your North Star"></textarea>' +
      '<div class="nsck" aria-live="polite"><span data-c="d">A month and year</span><span data-c="n">Something to count</span><em></em></div>' +
      (c.ends && c.ends.length ? '<div class="quick" id="nsEnd">' + c.ends.map(function (x, i) { return '<button type="button" data-n="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      (c.send ? '<div class="btnrow"><button type="button" class="btn" id="nsSend">Send my North Star on WhatsApp</button><button type="button" class="btn ghost" id="nsCopy">Copy it</button></div>' : '');
    var ta = document.getElementById('nsTxt');
    ta.value = get('ns', c.ns || '');
    function fit() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; }
    function check() {
      var v = ta.value.trim(), rest = v.replace(/^by\s+\w+\s+20\d\d,?/i, ''), d = /\b20\d\d\b/.test(v), n = NUM.test(rest);
      box.querySelector('[data-c=d]').classList.toggle('ok', d); box.querySelector('[data-c=n]').classList.toggle('ok', n);
      box.querySelector('.nsck em').textContent = !v ? '' : d && n ? 'Someone else could check this.' : !d ? 'Start with "' + lead.trim() + '"' : 'Add a number someone could count, like "30 students a week".';
      [].forEach.call(box.querySelectorAll('#nsEnd button'), function (b, i) { b.setAttribute('aria-pressed', v === lead + c.ends[i] + '.'); });
    }
    ta.addEventListener('input', function () { set('ns', ta.value); fit(); check(); });
    var end = document.getElementById('nsEnd');
    if (end) end.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (!b) return; ta.value = lead + c.ends[+b.dataset.n] + '.'; set('ns', ta.value); fit(); check(); ta.focus(); });
    if (c.send) {
      var msg = function () { return 'NORTH STAR\n' + ta.value.trim() + '\n' + location.href.split('#')[0]; };
      document.getElementById('nsSend').addEventListener('click', function () { window.posthog && posthog.capture('w16_you_ns'); wa(c.wa, msg()); });
      document.getElementById('nsCopy').addEventListener('click', function () { copy(msg(), this, 'Copy it'); });
    }
    requestAnimationFrame(fit); check();
    Y.nsValue = function () { return ta.value.trim(); };
  };

  /* ---------- the room's task rows, for people whose map had only our suggestions.
     You.week({el, ex:[[t,f,e,ok]], j, r, y, wa, room}) ---------- */
  var OFTEN = [['daily', 'Daily'], ['few_week', 'A few times a week'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['quarterly', 'Quarterly']], MAX = 8;
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  Y.week = function (c) {
    var el = document.getElementById(c.el), rows = get('week', null);
    if (!rows || !rows.length) rows = [0, 1, 2].map(function () { return {t: '', f: 'weekly', e: 30, ok: ''}; });
    var save = function () { set('week', rows); };
    var opts = function (v) { return OFTEN.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); };
    function draw() {
      el.innerHTML = rows.map(function (t, i) {
        return '<div class="trow" data-i="' + i + '"><span class="n">' + (i + 1) + '</span>' +
          '<input class="t" type="text" maxlength="200" data-f="t" value="' + esc(t.t) + '" placeholder="' + (i ? 'Turn ___ into ___' : 'Turn what comes in into what goes out') + '" aria-label="Task ' + (i + 1) + '">' +
          '<select data-f="f" aria-label="How often">' + opts(t.f) + '</select>' +
          '<label class="min"><input type="number" min="0" max="600" step="5" data-f="e" value="' + t.e + '" aria-label="Minutes each time">min</label>' +
          '<button type="button" class="x" data-x="' + i + '" aria-label="Remove task ' + (i + 1) + '">×</button>' +
          '<label class="ok"><span>Right when</span><input type="text" maxlength="200" data-f="ok" value="' + esc(t.ok) + '" placeholder="how you know it is right" aria-label="Task ' + (i + 1) + ': how you know it is right"></label></div>';
      }).join('');
      document.getElementById('wkAdd').disabled = rows.length >= MAX;
    }
    el.addEventListener('input', function (e) { var f = e.target.dataset.f, r = e.target.closest('.trow'); if (!f || !r) return; var t = rows[+r.dataset.i];
      t[f] = f === 'e' ? Math.max(0, Math.min(600, Math.round(+e.target.value || 0))) : e.target.value; save(); note(''); });
    el.addEventListener('change', function (e) { if (e.target.dataset.f === 'f') { rows[+e.target.closest('.trow').dataset.i].f = e.target.value; save(); } });
    el.addEventListener('click', function (e) { var x = e.target.closest('[data-x]'); if (!x) return; rows.splice(+x.dataset.x, 1); if (!rows.length) rows.push({t: '', f: 'weekly', e: 30, ok: ''}); save(); draw(); });
    document.getElementById('wkAdd').addEventListener('click', function () { if (rows.length < MAX) { rows.push({t: '', f: 'weekly', e: 30, ok: ''}); save(); draw(); el.querySelector('.trow:last-child .t').focus(); } });
    document.getElementById('wkSugg').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; var x = c.ex[+b.dataset.s], i = rows.findIndex(function (t) { return !t.t.trim(); });
      if (i < 0) { if (rows.length >= MAX) return; rows.push({}); i = rows.length - 1; }
      rows[i] = {t: x[0], f: x[1], e: x[2], ok: x[3]}; save(); draw(); var inp = el.querySelectorAll('.trow')[i].querySelector('.t'); inp.focus(); inp.select(); });
    document.getElementById('wkSugg').innerHTML = c.ex.map(function (x, i) { return '<button type="button" data-s="' + i + '">' + esc(x[0]) + '</button>'; }).join('');
    function filled() { return rows.filter(function (t) { return t.t.trim(); }); }
    function link() { return c.room + '#w=' + b64(JSON.stringify({j: c.j, c: null, k: filled().map(function (t) { return [t.t.trim(), t.f, t.e, '', t.ok.trim(), 0, '', '', '', '']; }), n: Y.nsValue ? Y.nsValue() : '', r: c.r, y: c.y})); }
    function msg() {
      var W = {}; OFTEN.forEach(function (o) { W[o[0]] = o[1]; });
      return ['MY WEEK'].concat(filled().map(function (t, i) { return (i + 1) + '. ' + t.t.trim().replace(/\.$/, '') + '. ' + W[t.f] + ', ' + t.e + ' min.' + (t.ok.trim() ? ' Right when: ' + t.ok.trim() : ''); }),
        ['', 'North Star: ' + (Y.nsValue ? Y.nsValue() : ''), '', 'My map: ' + link()]).join('\n');
    }
    function note(t) { document.getElementById('wkMsg').textContent = t; }
    function ready() { if (filled().length) return true; note('Write task 1 first, or tap an example to start from it.'); el.querySelector('.t').focus(); return false; }
    document.getElementById('wkSend').addEventListener('click', function () { if (!ready()) return; window.posthog && posthog.capture('w16_you_week', {tasks: filled().length}); wa(c.wa, msg()); });
    document.getElementById('wkMap').addEventListener('click', function () { if (!ready()) return; window.posthog && posthog.capture('w16_you_map'); window.open(link(), '_blank', 'noopener'); });
    draw();
  };
})();
