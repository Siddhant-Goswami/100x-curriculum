/* Second brain pages: shared behaviour. Reveal on scroll, counters, chats that type, prompts with copy,
   flip cards, quizzes, drag-to-sort, confetti, scroll progress, and the small 100x brain behind the hero. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ev(name, props) {
    if (window.posthog && posthog.capture) posthog.capture(name, Object.assign({ page: document.body.getAttribute('data-page') }, props || {}));
  }
  function onView(el, fn, th) {
    if (!el) return;
    if (RM || !('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th == null ? 0.35 : th });
    o.observe(el);
  }
  function fmt(n) { return (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('en-IN'); }
  function count(el, to, from, dur, after) {
    from = from || 0; dur = dur || 1100;
    if (RM) { el.textContent = fmt(to); if (after) after(); return; }
    var t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else if (after) after();
    })(t0);
  }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, RM ? 0 : ms); }); };

  /* confetti: a small burst from a point (or the centre) */
  function confetti(x, y, n) {
    if (RM) return;
    var c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    var d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d;
    var g = c.getContext('2d'); g.scale(d, d);
    x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight / 2 : y;
    var cols = ['#4FD8FF', '#A98BFF', '#FF5CA8', '#FFBE3D', '#4BE08C', '#FF7A52'], P = [];
    for (var i = 0; i < (n || 90); i++) {
      var a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 3 + Math.random() * 4, c: cols[i % cols.length], rot: Math.random() * 6, vr: Math.random() * .3 - .15, life: 0 });
    }
    var t0 = performance.now();
    (function f(t) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(function (p) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - (t - t0) / 1800);
        g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore();
      });
      if (t - t0 < 1800) requestAnimationFrame(f); else c.remove();
    })(t0);
  }
  function burstFrom(el, n) { var r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, n); }

  /* reveal on scroll */
  if (RM || !('IntersectionObserver' in window)) $$('.rv').forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (e) { io.observe(e); });
  }

  /* counters: <b data-to="109" data-from="0"> */
  $$('[data-to]').forEach(function (el) { onView(el, function () { count(el, +el.getAttribute('data-to'), +(el.getAttribute('data-from') || 0), +(el.getAttribute('data-dur') || 1100)); }); });

  /* scroll progress */
  var prog = $('.prog');
  if (prog) {
    var tick = function () { var h = document.documentElement; prog.style.transform = 'scaleX(' + Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ')'; };
    addEventListener('scroll', tick, { passive: true }); tick();
  }

  /* prompts: a copy button inside every details.prompt pre */
  $$('details.prompt pre, .copyable').forEach(function (pre) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cp'; b.textContent = 'Copy';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var t = pre.getAttribute('data-copy') || pre.textContent.replace(/^Copy(ied)?/, '');
      var ok = function () { b.textContent = 'Copied'; b.classList.add('ok'); setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1800); ev('sb_prompt_copy', { at: (pre.closest('[id]') || {}).id }); };
      if (navigator.clipboard) navigator.clipboard.writeText(t.trim()).then(ok, function () {}); else ok();
    });
    pre.insertBefore(b, pre.firstChild);
  });
  $$('details.prompt').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ev('sb_prompt_open', { at: (d.closest('[id]') || {}).id }); }); });

  /* chats: .chat[data-play="view"] plays when seen; [data-play="click"] waits for its .play button */
  function playChat(chat) {
    if (chat._played) return Promise.resolve(); chat._played = true;
    var msgs = $$('.msg', chat), p = Promise.resolve();
    msgs.forEach(function (m) {
      p = p.then(function () {
        if (m.classList.contains('ai') && !RM) {
          var body = m.innerHTML; m.innerHTML = '<span class="who">' + (m.getAttribute('data-who') || 'AI') + '</span><span class="typing"><i></i><i></i><i></i></span>';
          m.classList.remove('hide');
          return wait(+(m.getAttribute('data-think') || 1100)).then(function () { m.innerHTML = body; m.classList.add('pop'); return wait(450); });
        }
        m.classList.remove('hide'); return wait(+(m.getAttribute('data-gap') || 650));
      });
    });
    return p.then(function () { chat.dispatchEvent(new CustomEvent('played')); });
  }
  $$('.chat').forEach(function (chat) {
    var mode = chat.getAttribute('data-play');
    if (!mode) return;
    $$('.msg', chat).forEach(function (m) { m.classList.add('hide'); });
    if (mode === 'view') onView(chat, function () { playChat(chat); }, 0.3);
  });
  $$('[data-plays]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var chat = document.getElementById(btn.getAttribute('data-plays'));
      btn.disabled = true; btn.classList.add('pop'); ev('sb_play', { chat: chat.id });
      playChat(chat).then(function () { btn.style.display = 'none'; });
    });
  });

  /* flip cards */
  $$('.flip').forEach(function (f) {
    f.addEventListener('click', function () { f.classList.toggle('on'); if (f.classList.contains('on')) ev('sb_flip', { card: f.getAttribute('data-name') || '' }); });
  });

  /* quizzes: <div class="quiz"> with .opts button[data-right] */
  $$('.quiz').forEach(function (q) {
    $$('.opts button', q).forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.classList.contains('done')) return;
        var right = b.hasAttribute('data-right');
        b.classList.add(right ? 'right' : 'wrong', right ? 'pop' : 'shake');
        if (right) { q.classList.add('done'); $$('.opts button', q).forEach(function (x) { x.disabled = true; }); burstFrom(b, 60); }
        ev('sb_quiz', { q: q.getAttribute('data-name') || '', right: right });
      });
    });
  });

  /* drag to sort: .sort > .pool .drag[data-bin], .bins .bin[data-bin]. Tap a chip, then tap a bin, also works. */
  $$('.sort').forEach(function (s) {
    var picked = null, fb = $('.feedback', s), total = $$('.drag', s).length;
    function place(chip, bin) {
      if (!chip || !bin) return;
      var ok = chip.getAttribute('data-bin') === bin.getAttribute('data-bin');
      if (ok) {
        bin.appendChild(chip); chip.classList.remove('on'); chip.classList.add('right', 'pop'); chip.style.cursor = 'default'; chip.setAttribute('aria-disabled', 'true');
        if (fb) { fb.className = 'feedback ok'; fb.textContent = chip.getAttribute('data-why') || 'Yes.'; }
        if ($$('.drag.right', s).length === total) { burstFrom(s, 100); s.dispatchEvent(new CustomEvent('solved')); ev('sb_sort_done', { name: s.getAttribute('data-name') || '' }); }
      } else {
        chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('shake');
        if (fb) { fb.className = 'feedback no'; fb.textContent = chip.getAttribute('data-hint') || 'Not quite. Try another box.'; }
      }
      picked = null; $$('.bin', s).forEach(function (b) { b.classList.remove('target'); });
    }
    $$('.drag', s).forEach(function (chip) {
      var sx, sy, ghost = null, moved = false, over = null;
      chip.addEventListener('pointerdown', function (e) {
        if (chip.classList.contains('right')) return;
        sx = e.clientX; sy = e.clientY; moved = false; chip.setPointerCapture(e.pointerId);
      });
      chip.addEventListener('pointermove', function (e) {
        if (sx == null || chip.classList.contains('right')) return;
        if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
        if (!moved) { moved = true; var r = chip.getBoundingClientRect(); ghost = chip.cloneNode(true); ghost.classList.add('lift'); ghost.style.width = r.width + 'px'; ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px'; ghost._dx = sx - r.left; ghost._dy = sy - r.top; document.body.appendChild(ghost); chip.style.opacity = '.3'; }
        ghost.style.left = (e.clientX - ghost._dx) + 'px'; ghost.style.top = (e.clientY - ghost._dy) + 'px';
        var el = document.elementFromPoint(e.clientX, e.clientY), bin = el && el.closest && el.closest('.bin');
        if (over && over !== bin) over.classList.remove('over'); over = bin && s.contains(bin) ? bin : null; if (over) over.classList.add('over');
      });
      function end() {
        if (sx == null) return; sx = null;
        if (moved) { if (ghost) ghost.remove(); ghost = null; chip.style.opacity = ''; if (over) { over.classList.remove('over'); place(chip, over); } over = null; }
        else if (!chip.classList.contains('right')) {
          $$('.drag', s).forEach(function (c) { if (c !== chip) c.classList.remove('on'); });
          chip.classList.toggle('on'); picked = chip.classList.contains('on') ? chip : null;
          $$('.bin', s).forEach(function (b) { b.classList.toggle('target', !!picked); });
          if (fb && picked) { fb.className = 'feedback'; fb.textContent = 'Now tap the box it belongs in.'; }
        }
      }
      chip.addEventListener('pointerup', end); chip.addEventListener('pointercancel', end);
      chip.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sx = 0; moved = false; end(); } });
    });
    $$('.bin', s).forEach(function (bin) {
      bin.addEventListener('click', function () { if (picked) place(picked, bin); });
      bin.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && picked) { e.preventDefault(); place(picked, bin); } });
    });
  });

  /* the small 100x brain behind the hero: the real brain's 275 pages, turning, with signals along its links */
  function brain(canvas) {
    var g = canvas.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W, H, nodes = [], links = [], pulses = [], ang = 0, running = true;
    var COL = { core: '#FFF3DC', lecture: '#FF7A52', idea: '#4FD8FF', howto: '#4BE08C', thread: '#A98BFF', chapter: '#FFBE3D', source: '#7F9DBD' };
    function size() { var r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
    size(); addEventListener('resize', size);
    function fallback() { for (var i = 0; i < 220; i++) { var v = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], m = Math.hypot(v[0], v[1], v[2]) || 1, k = Math.cbrt(Math.random()); nodes.push({ p: [v[0] / m * k, v[1] / m * k * .8, v[2] / m * k], c: Object.values(COL)[i % 7], s: 1 + Math.random() * 1.6 }); } for (var j = 0; j < 400; j++) links.push([j % 220, (j * 7 + 13) % 220]); }
    fetch('/c8/100x-brain/graph.json').then(function (r) { return r.json(); }).then(function (G) {
      G.nodes.forEach(function (n) { nodes.push({ p: [n.p[0] * 0.84, (n.p[1] < 0 ? n.p[1] * .8 : n.p[1]) * 0.68, n.p[2] * 1.06], c: COL[n.t] || '#7F9DBD', s: n.t === 'core' ? 3 : n.t === 'lecture' ? 2.2 : n.t === 'source' ? 1.1 : 1.6 }); });
      G.links.forEach(function (l) { links.push([l[0], l[1]]); });
    }).catch(fallback);
    var P = [];
    function frame() {
      if (!running) return;
      g.clearRect(0, 0, W, H);
      if (nodes.length) {
        ang += RM ? 0 : 0.0022;
        var ca = Math.cos(ang), sa = Math.sin(ang), R = Math.min(W, H) * (W < 600 ? .62 : .42), cx = W / 2, cy = H * .5, tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
        for (var i = 0; i < nodes.length; i++) {
          var p = nodes[i].p, x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] * ct - z * st; z = p[1] * st + z * ct;
          var k = 1.9 / (2.6 - z); P[i] = [cx + x * R * k, cy - y * R * k, z, k];
        }
        g.lineWidth = 0.6;
        for (var j = 0; j < links.length; j += 1) {
          var a = P[links[j][0]], b = P[links[j][1]]; if (!a || !b) continue;
          g.strokeStyle = 'rgba(110,160,220,' + (0.05 + 0.06 * ((a[2] + b[2]) / 2 + 1) / 2) + ')';
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
        if (!RM && Math.random() < 0.35 && links.length) pulses.push({ l: links[(Math.random() * links.length) | 0], t: 0, c: nodes[(Math.random() * nodes.length) | 0].c });
        g.globalCompositeOperation = 'lighter';
        pulses = pulses.filter(function (q) {
          q.t += 0.025; var a = P[q.l[0]], b = P[q.l[1]]; if (!a || !b || q.t > 1) return false;
          var x = a[0] + (b[0] - a[0]) * q.t, y = a[1] + (b[1] - a[1]) * q.t;
          g.fillStyle = q.c; g.globalAlpha = Math.sin(q.t * Math.PI); g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); return true;
        });
        var tm = performance.now() / 1000;
        for (var n = 0; n < nodes.length; n++) {
          var q = P[n], s = nodes[n].s * q[3] * 1.5, al = 0.35 + 0.45 * (q[2] + 1) / 2;
          al *= 0.75 + 0.25 * Math.sin(tm * 2 + n);
          g.globalAlpha = al * 0.25; g.fillStyle = nodes[n].c; g.beginPath(); g.arc(q[0], q[1], s * 3.2, 0, 7); g.fill();
          g.globalAlpha = al; g.beginPath(); g.arc(q[0], q[1], s, 0, 7); g.fill();
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', function () { var was = running; running = !document.hidden; if (running && !was) requestAnimationFrame(frame); });
    var hero = canvas.closest('.hero');
    if ('IntersectionObserver' in window && hero) new IntersectionObserver(function (es) { var was = running; running = es[0].isIntersecting && !document.hidden; if (running && !was) requestAnimationFrame(frame); }).observe(hero);
    requestAnimationFrame(frame);
  }
  $$('canvas[data-brain]').forEach(brain);

  /* analytics: which beat people reach */
  $$('section.beat[id]').forEach(function (s) { onView(s, function () { ev('sb_beat_view', { beat: s.id }); }, 0.25); });
  $$('a.gettask, a.teaser, a[data-ev]').forEach(function (a) { a.addEventListener('click', function () { ev('sb_cta', { to: a.getAttribute('href'), from: a.getAttribute('data-ev') || a.className }); }); });

  window.SB = { $: $, $$: $$, RM: RM, ev: ev, onView: onView, count: count, fmt: fmt, wait: wait, confetti: confetti, burstFrom: burstFrom, playChat: playChat };
})();
