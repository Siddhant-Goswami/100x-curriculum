/* Build your loop: the page script. The loop itself is in loop-core.js; this file is only screens.
   One screen = one instruction (h1.do) and one thing to do. Continue shows only when that thing is done.
   State: localStorage c8.m3.l1 (what was typed, and every reply pasted, so a closed tab picks up where it stopped).
   Counts: each step reached goes to /api/loop with the anonymous id the checklist uses (c8.ckid). Nothing typed is sent
   there. "Without me" sends the same messages to Groq through /api/loop with the learner's own key (sessionStorage). */
(function () {
  var KEY = 'c8.m3.l1', KEYS = 'c8.l11.key', API = '/api/loop', EX = window.LoopExample, L = window.Loop;
  var stage = document.getElementById('stage');
  var fresh = function () { return { v: 1, at: 'start', src: '', job: EX.job, about: '', list: '', most: 3, rule: false, second: false, tries: 0, replies: [], seen: 0, t0: 0, mins: 0, result: null, mine: null, why: '', auto: null, draft: '' }; };
  var S = fresh();
  try { var raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.v === 1) S = Object.assign(S, raw); } catch (e) { /* start new */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  var soon = 0; function saveSoon() { clearTimeout(soon); soon = setTimeout(save, 300); }   /* what is typed is kept as it is typed, so a refresh loses nothing */
  var CUR = { t: 0, box: '', back: false, auto: false }, REC = [], RUN = 0, NOCOUNT = false;   /* ?new is the link test runs use: it starts clean and is not counted */

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(sel) { return stage.querySelector(sel); }
  function plural(n, w) { return n + ' ' + (n === 1 ? w : w === 'try' ? 'tries' : w + 's'); }

  /* ---------- counts ---------- */
  var sent = {};
  function ckid() { try { var id = localStorage.getItem('c8.ckid'); if (!id) { id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('c8.ckid', id); } return id; } catch (x) { return ''; } }
  function post(body) { var id = ckid(); if (!id || NOCOUNT || /^(localhost|127\.)/.test(location.hostname) && !window.LOOP_COUNT) return; body.id = id; try { fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(function () {}); } catch (x) { /* ignore */ } }
  function reached(n) { if (sent[n]) return; sent[n] = 1; post({ op: 'step', step: n }); try { window.posthog && posthog.capture('loop_step', { step: n }); } catch (x) { /* ignore */ } }

  /* ---------- the right side ---------- */
  var ORDER = ['start', 'job', 'reads', 'checks', 'stops', 'page', 'run', 'stopped', 'back', 'keep'];
  var NAMES = { start: '', job: 'Step 1 of 4 · Job', reads: 'Step 2 of 4 · Reads', checks: 'Step 3 of 4 · Checks', stops: 'Step 4 of 4 · Stops', page: 'Your loop page', run: 'Run it by hand', stopped: 'It stopped', back: 'Writes back', keep: 'What you did' };
  function side() {
    var at = S.at, part = ORDER.indexOf(at) <= 5 ? 0 : ORDER.indexOf(at) <= 8 ? 1 : 2;
    [].forEach.call(document.getElementById('seg').children, function (li, k) { li.className = k < part ? 'done' : k === part && at !== 'start' ? 'on' : ''; });
    document.getElementById('now').textContent = at === 'run' && CUR.t ? 'Try ' + CUR.t + ' of ' + S.tries : NAMES[at];
    var box = at === 'reads' ? 'reads' : at === 'checks' ? 'checks' : at === 'stops' || at === 'stopped' ? 'stops' : at === 'run' ? CUR.box : '';
    if (CUR.auto) box = CUR.box;
    var running = at === 'run' || CUR.auto;
    document.getElementById('pic').innerHTML =
      '<div class="try"><span>' + (running && CUR.t ? 'Try ' + CUR.t + ' of ' + S.tries : 'The loop') + '</span><span>' + (S.tries ? S.tries + ' tries at most' : '') + '</span></div>' +
      '<div class="boxes">' + [['reads', 'Reads', 'my files'], ['does', 'Does', 'an LLM picks'], ['checks', 'Checks', 'rule, 2nd chat'], ['stops', 'Stops', ORDER.indexOf(at) >= 4 ? 'D · T · M' : '3 ways out']].map(function (b) {
        return '<span class="' + b[0] + (box === b[0] ? ' on' : '') + '">' + b[1] + '<small>' + b[2] + '</small></span>'; }).join('') + '</div>' +
      '<div class="back' + (CUR.back ? ' on' : '') + '">← not passed: go again, with the reason</div>' +
      (running ? '<div class="who' + (CUR.auto ? ' auto' : '') + '">' + (CUR.auto ? 'Nobody in between. The same loop, without you.' : 'You carry the text between the boxes.') + '</div>' : '');
    var n = L.listOf(S.list).length, done = ORDER.indexOf(at);
    var checks = [S.rule ? 'Rule: the line it quotes is in my files' : '', S.second ? 'Second chat: does the line support the pick?' : ''].filter(Boolean).join(' · ');
    var rows = [['Job', done > 1 ? S.job : '', 'job'], ['Reads', done > 2 ? 'my files (' + plural(L.words(S.about), 'word') + ') · my list (' + plural(n, 'thing') + ')' : '', 'reads'],
      ['Checks', done > 3 ? checks : '', 'checks'], ['Stops', done > 4 ? 'every pick passes · ' + S.tries + ' tries used · it has to ask me' : '', 'stops'],
      ['Writes back', done > 8 ? (gapLine() || 'nothing this run: same picks as mine') : done > 4 ? 'what I disagreed with, into gaps.md' : '', 'back']];
    document.getElementById('pg').innerHTML = rows.map(function (r) { return '<div class="' + (at === r[2] ? 'cur' : '') + '"><i>' + r[0] + '</i><span>' + e(r[1]) + '</span></div>'; }).join('');
    var rec = CUR.auto ? REC : (S.result ? S.result.record : REC), rf = document.getElementById('recfold');
    rf.hidden = !rec.length; var pre = document.getElementById('rec'); pre.textContent = rec.join('\n'); pre.scrollTop = pre.scrollHeight;
  }

  /* ---------- helpers for screens ---------- */
  function show(html) { stage.innerHTML = html; side(); var h = stage.querySelector('h1'); if (h && window.scrollY > 120) window.scrollTo({ top: 0 }); }
  function go(at) { S.at = at; save(); render(); }
  function forward(label, fn, ok) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'forward'; b.className = 'btn go'; b.textContent = label || 'Continue';
    b.onclick = fn; var old = $('#forward'); if (old) old.parentNode.remove();
    var row = document.createElement('div'); row.className = 'row'; row.appendChild(b); stage.appendChild(row);
    if (ok === false) row.hidden = true; return row;
  }
  function copy(text, btn, after) {
    function done() { var t = btn.textContent; btn.textContent = 'Copied'; btn.classList.add('done'); setTimeout(function () { btn.textContent = t; }, 1600); after && after(); }
    function old() { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) { /* ignore */ } ta.remove(); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  }
  function download(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function cfg() { return { job: S.job, about: S.about, list: S.list, most: S.most, rule: S.rule, second: S.second, tries: S.tries, gap: gapLine() }; }
  function pickRows(picks, withJudge) {
    return '<ul class="picks">' + picks.map(function (p) {
      var chips = '';
      if (p.rule !== null) chips += '<span class="chip ' + (p.rule ? 'ok r' : 'no') + '">' + (p.rule ? 'in my files' : 'not in my files') + '</span>';
      if (withJudge && p.judge !== null) chips += '<span class="chip ' + (p.judge ? 'ok l' : 'no') + '">second chat: ' + (p.judge ? 'yes' : 'no') + '</span>';
      return '<li><b>' + (p.i + 1) + '. ' + e(p.title) + '</b><q>' + e(p.line) + '</q><div class="chips">' + chips + '</div>' + (withJudge && p.judge === false && p.why ? '<span class="small">' + e(p.why) + '</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- screens: write the page ---------- */
  var SCREEN = {};
  SCREEN.start = function () {
    show('<h1>Build a loop. Then run it.</h1><p class="ctx">About 25 minutes. Keep one more tab open with any free chat: ChatGPT, Gemini or Claude.</p>' +
      '<div class="opts"><button class="opt" data-src="mine"><b>I have my files from Assignment 2</b><span>me.md, now.md, told.md, gaps.md. You paste them in.</span></button>' +
      '<button class="opt" data-src="example"><b>Start with the example files</b><span>The instructor\'s own, made short. You can change them.</span></button></div>' +
      '<p class="small">Page not working for you? <a href="files/loop-by-hand.md" download>The same loop as one plain file</a>.</p>');
    [].forEach.call(stage.querySelectorAll('.opt'), function (b) { b.onclick = function () { S.src = b.dataset.src; if (S.src === 'example') { S.about = EX.about; S.list = EX.list; } go('job'); }; });
  };
  SCREEN.job = function () {
    show('<h1 class="do">Say the job in one line.</h1><p class="ctx">A loop does one job. Keep this one, or say it your way.</p>' +
      '<label class="f">Job<input class="t" id="job" maxlength="160" value="' + e(S.job) + '"></label>' +
      '<p class="small">Any list works: posts you saved, videos to watch, tasks for the week.</p><p class="nudge" id="nudge"></p>');
    $('#job').oninput = function () { S.job = $('#job').value; saveSoon(); };
    forward('Continue', function () { var v = $('#job').value.trim(); if (v.length < 8) { $('#nudge').textContent = 'Write the job as one full line.'; shake($('#job')); return; } S.job = v; reached(1); go('reads'); });
  };
  SCREEN.reads = function () {
    show('<h1 class="do">Give it what it reads.</h1><p class="ctx">' + (S.src === 'example' && S.about === EX.about ? 'These are the instructor\'s files and list. Run with them, or put yours in their place.' : 'Two things: your files, and this week\'s list.') + '</p>' +
      '<label class="f">My files<span>Paste me.md, now.md, told.md and gaps.md, one after the other. No files yet? Three lines are enough: your North Star, what you are working on this week, how you choose what is worth your time.</span>' +
      '<textarea class="t" id="about" spellcheck="false" placeholder="# me.md&#10;My North Star: By June 2027, I am ...">' + e(S.about) + '</textarea></label>' +
      '<label class="f">My list<span>About ten things, one per line: posts you saved, videos, tasks. Titles are enough.</span>' +
      '<textarea class="t" id="list" spellcheck="false" placeholder="One thing per line">' + e(S.list) + '</textarea></label>' +
      '<div class="row"><button class="btn link" id="ex">Use the example for both</button><span class="small" id="count"></span></div><p class="nudge" id="nudge"></p>');
    var a = $('#about'), l = $('#list'), row;
    function check() { var n = L.listOf(l.value).length, w = L.words(a.value); $('#count').textContent = plural(w, 'word') + ' in my files · ' + plural(n, 'thing') + ' in my list'; var ok = w >= 15 && n >= 4; row.hidden = !ok; $('#ex').hidden = a.value === EX.about && l.value === EX.list; return ok; }
    row = forward('Continue', function () { S.about = a.value.trim(); S.list = L.listOf(l.value).slice(0, 20).join('\n'); if (S.about.length > 14000) { $('#nudge').textContent = 'Your files are very long. Keep the parts that say how you choose: about two pages at most.'; return; } reached(2); go('checks'); }, false);
    a.oninput = l.oninput = function () { S.about = a.value; S.list = l.value; saveSoon(); check(); }; $('#ex').onclick = function () { a.value = EX.about; l.value = EX.list; S.src = 'example'; check(); };
    check();
  };
  SCREEN.checks = function () {
    show('<h1 class="do">How will it know a pick is right? Tap both checks.</h1><p class="ctx">A job is done when every check passes. Your loop gets two.</p>' +
      '<div class="opts"><button class="opt rule' + (S.rule ? ' on' : '') + '" data-k="rule"><i class="tap">' + (S.rule ? 'added' : 'tap') + '</i><b>1. A rule</b><span>Every pick must quote one line from my files, word for word. This page checks it.</span></button>' +
      '<button class="opt llm' + (S.second ? ' on' : '') + '" data-k="second"><i class="tap">' + (S.second ? 'added' : 'tap') + '</i><b>2. A second chat</b><span>A new chat reads the pick and the line. Does the line support the pick? Yes or no.</span></button></div>');
    var row = forward('Continue', function () { reached(3); go('stops'); }, S.rule && S.second);
    [].forEach.call(stage.querySelectorAll('.opt'), function (b) { b.onclick = function () { S[b.dataset.k] = true; b.classList.add('on'); b.querySelector('.tap').textContent = 'added'; save(); side(); row.hidden = !(S.rule && S.second); }; });
  };
  SCREEN.stops = function () {
    show('<h1 class="do">When does it stop? Pick the number of tries.</h1><p class="ctx">A loop with no limit can go on for ever. Yours stops in one of three ways.</p>' +
      '<div class="stops"><div class="stop d"><i>D</i><div><b>Done</b><span>Every pick passes both checks.</span></div></div>' +
      '<div class="stop t"><i>T</i><div><b>Tries used</b><span>It stops after this many tries:</span><div class="nums">' + [2, 3, 4].map(function (n) { return '<button data-n="' + n + '" class="' + (S.tries === n ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="stop m"><i>M</i><div><b>It asks me</b><span>It would have to guess, so it asks one question instead.</span></div></div></div>');
    var row = forward('Continue', function () { reached(4); go('page'); }, !!S.tries);
    [].forEach.call(stage.querySelectorAll('.nums button'), function (b) { b.onclick = function () { S.tries = +b.dataset.n; save(); [].forEach.call(stage.querySelectorAll('.nums button'), function (x) { x.classList.toggle('on', x === b); }); side(); row.hidden = false; }; });
  };
  SCREEN.page = function () {
    show('<h1>That is your loop page. Now run it by hand.</h1><p class="ctx">This time you are the loop: you carry the text between the boxes. The fifth line, writes back, is yours after the run.</p>' +
      '<div class="how"><span><b>Copy</b>the message this page writes</span><span><b>Paste</b>it into a free chat</span><span><b>Paste back</b>the reply. The page checks it.</span></div>');
    forward('Start try 1', function () { S.replies = []; S.seen = 0; S.result = null; S.t0 = 0; go('run'); });
  };

  /* ---------- screens: run it by hand ---------- */
  function sayScreen(m, done) {
    var first = m.chat === 'do' && m.t === 1, check = m.chat === 'check', fails = 0;
    var again = check && m.t > 1;
    var where = first ? 'a new chat' : again ? 'a new chat again' : check ? 'a second new chat' : 'the first chat, the one that picked';
    var head = check ? 'Now the second check. Copy this and paste it into ' + where + '.' : 'Try ' + m.t + ' of ' + S.tries + '. Copy this and paste it into ' + where + '.';
    var ctx = first ? 'It holds your job, your files and your list.' : again ? 'Not the chat that checked last time. A new one every try, so it has seen nothing before.' : check ? 'A new chat, so it has not seen the first one. It only judges.' : 'It holds the reasons. The first chat still has your files.';
    show((check && CUR.rule ? '<div class="mini"><b>Check 1, the rule. This page did it.</b>' + CUR.rule.map(function (p) { return '<span><i class="chip ' + (p.rule ? 'ok r' : 'no') + '">' + (p.rule ? 'in my files' : 'not in my files') + '</i>' + (p.i + 1) + '. ' + e(p.title) + '</span>'; }).join('') + '</div>' : '') +
      '<h1 class="do">' + head + '</h1><p class="ctx">' + ctx + '</p>' +
      '<div class="row"><button class="btn go" id="copy">Copy the message</button>' +
      (m.fresh ? '<span class="chats">Open one: <a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a></span>' : '') + '</div>' +
      '<details class="msg"><summary>See the message</summary><pre>' + e(m.prompt) + '</pre></details>' +
      '<div id="after"><label class="f">The reply<span>Paste the whole reply here.</span><textarea class="t reply" id="reply" spellcheck="false">' + e(S.draft || '') + '</textarea></label></div>' +
      '<p class="nudge" id="nudge"></p><div class="row" id="alt" hidden></div>');
    var cp = $('#copy'), after = $('#after'), row;
    cp.onclick = function () { copy(m.prompt, cp, function () { if (!S.t0) { S.t0 = Date.now(); save(); } cp.classList.remove('go'); $('#reply').focus({ preventScroll: true }); }); };
    function accept(text) { S.draft = ''; reached(5); done(text); }
    row = forward('Check it', function () {
      var text = $('#reply').value.trim(), items = L.listOf(S.list);
      if (check) {
        var j = L.parseJudge(text, m.want);
        if (j.missing.length && fails < 1) { fails++; $('#nudge').textContent = 'I could not find a yes or no for pick ' + j.missing.map(function (i) { return i + 1; }).join(', ') + '. Paste the whole reply. If it is all there, press Check it again.'; shake($('#reply')); return; }
        return accept(text);
      }
      var g = L.parsePicks(text, items.length);
      if (g.picks.length || g.ask) return accept(text);
      fails++; $('#nudge').textContent = 'I could not find a pick in that. A pick looks like:  3 | a line from my files';
      shake($('#reply'));
      var alt = $('#alt'); alt.hidden = false;
      alt.innerHTML = '<button class="btn link" id="asked">It asked me a question instead</button>' + (fails > 1 ? '<button class="btn link" id="anyway">Use this reply as it is</button>' : '');
      $('#asked').onclick = function () { accept('ASK | ' + text.split('\n')[0].slice(0, 200)); };
      if ($('#anyway')) $('#anyway').onclick = function () { accept(text); };
    }, false);
    after.appendChild(row);
    $('#reply').oninput = function () { S.draft = $('#reply').value; saveSoon(); row.hidden = $('#reply').value.trim().length < 2; };
    row.hidden = $('#reply').value.trim().length < 2;
  }
  function verdictScreen(ev, done, flips) {
    var bad = ev.picks.filter(function (p) { return !p.ok; }).length;
    var h = !ev.picks.length ? 'No pick came back in the right shape.' : ev.pass ? 'Every pick passed. The loop stops.' : plural(bad, 'pick') + ' did not pass.';
    var c = ev.pass ? 'Both checks said yes to every pick.' : ev.more ? 'So it goes again, and this time it gets the reason.' : 'And the tries are used. The loop stops.';
    show('<h1>' + h + '</h1><p class="ctx">' + c + '</p>' + pickRows(ev.picks, true) +
      (flips && flips.length ? '<p class="small">On ' + flips.join(', ') + ' the second chat changed its answer from the last try, on the same line. An LLM check can do that. It is why the record keeps every step.</p>' : ''));
    forward(ev.pass || !ev.more ? 'See how it stopped' : 'Go again: try ' + (ev.t + 1), function () { reached(6); done(); });
  }
  function startRun() {
    var my = ++RUN, idx = 0, verdicts = 0, said = {};
    CUR = { t: 0, box: 'reads', back: false, auto: false }; REC = [];
    L.run(cfg(), {
      log: function (line, rec) { if (my === RUN) { REC = rec.slice(); } },
      say: function (m) {
        CUR.box = m.chat === 'do' ? 'does' : 'checks'; CUR.back = m.chat === 'do' && m.t > 1;
        if (idx < S.replies.length) return Promise.resolve(S.replies[idx++]);
        return new Promise(function (res) { if (my !== RUN) return; sayScreen(m, function (text) { S.replies.push(text); idx++; save(); res(text); }); });
      },
      on: function (ev) {
        if (my !== RUN) return new Promise(function () {});
        if (ev.type === 'try') CUR.t = ev.t;
        if (ev.type === 'box') CUR.box = ev.box;
        if (ev.type === 'rule') CUR.rule = ev.picks;
        if (ev.type === 'verdict') {
          verdicts++; CUR.box = ev.pass || !ev.more ? 'stops' : 'checks'; CUR.back = false;
          var flips = [];
          ev.picks.forEach(function (p) { if (p.judge === null) return; var k = p.i + '|' + L.norm(p.line); if (k in said && said[k] !== p.judge) flips.push(p.i + 1); said[k] = p.judge; });
          if (verdicts <= S.seen) return;
          return new Promise(function (res) { verdictScreen(ev, function () { S.seen = verdicts; save(); res(); }, flips); });
        }
        if (ev.type === 'stop') {
          var r = ev.result;
          var all = [].concat.apply([], r.history.map(function (h) { return h.picks; }));
          S.result = { stop: r.stop, tries: r.tries, chats: r.chats, question: r.question, record: r.record, caught: { rule: all.filter(function (p) { return p.rule === false; }).length, second: all.filter(function (p) { return p.judge === false; }).length }, picks: r.picks.map(function (p) { return { i: p.i, title: p.title, line: p.line, rule: p.rule, judge: p.judge, why: p.why, ok: p.ok }; }) };
          S.mins = S.t0 ? Math.max(1, Math.round((Date.now() - S.t0) / 60000)) : 1;
          reached(7); post({ op: 'stop', stop: r.stop }); go('stopped');
        }
        side();
      }
    });
  }
  SCREEN.run = function () { stage.innerHTML = ''; startRun(); };

  var STOP = { D: ['Done', 'Every pick passed both checks.'], T: ['Tries used', 'It used all its tries. The limit did its job: without it, this could go on for ever.'], M: ['It asked me', 'It would have had to guess, so it stopped and asked.'] };
  SCREEN.stopped = function () {
    var r = S.result, kept = r.picks.filter(function (p) { return p.ok; });
    show('<h1 class="do">It stopped. Type ' + r.stop + ' in the Zoom chat.</h1>' +
      '<div class="big ' + r.stop + '"><i>' + r.stop + '</i><p><b>' + STOP[r.stop][0] + '</b>' + STOP[r.stop][1] + (r.question ? ' It asked: “' + e(r.question) + '”' : '') + '</p></div>' +
      '<div class="stats"><span><b>' + r.tries + '</b>' + (r.tries === 1 ? 'try' : 'tries') + '</span><span><b>' + r.chats + '</b>' + (r.chats === 1 ? 'message you carried' : 'messages you carried') + '</span><span><b>' + S.mins + ' min</b>of you</span></div>' +
      (kept.length ? '<p class="ctx">Passed both checks: ' + kept.map(function (p) { return (p.i + 1) + '. ' + e(p.title); }).join(' · ') + '</p>' : r.stop === 'T' ? '<p class="ctx">On the last try no pick passed both checks. On the next screen you judge the list yourself.</p>' : '') +
      (r.stop === 'M' ? '<label class="f">Your answer, in one line<span>It goes into your files. Then the loop runs again and reads it.</span><input class="t" id="ans" maxlength="200"></label><div class="row"><button class="btn" id="rerun">Add my answer and run again</button></div><p class="nudge" id="nudge"></p>' : '') +
      '<p class="small">The record on this page is every step it took. Tomorrow a small program writes the same record.</p>');
    if ($('#ans')) $('#ans').oninput = function () { $('#nudge').textContent = ''; };
    if ($('#rerun')) $('#rerun').onclick = function () {
      var v = $('#ans').value.trim(); if (v.length < 2) { $('#nudge').textContent = 'Write your answer first.'; shake($('#ans')); return; }
      S.about = S.about.trim() + '\n\n# asked.md\nThe loop asked me: ' + r.question + '\nMy answer: ' + v;
      S.replies = []; S.seen = 0; S.result = null; S.mine = null; S.touched = false; S.why = ''; S.t0 = 0; go('run');
    };
    forward(r.stop === 'M' ? 'Continue without answering' : 'Continue', function () { go('back'); });
  };

  /* ---------- writes back ---------- */
  function finalPicks() { return S.result ? S.result.picks.filter(function (p) { return p.ok; }).map(function (p) { return p.i; }) : []; }
  function gapLine() {
    if (!S.result || !S.mine) return '';
    var items = L.listOf(S.list), its = finalPicks(), mine = S.mine;
    var extra = its.filter(function (i) { return mine.indexOf(i) < 0; }), missed = mine.filter(function (i) { return its.indexOf(i) < 0; });
    if (!extra.length && !missed.length) return '';
    var name = function (a) { return a.map(function (i) { return items[i]; }).join('; '); };
    return (extra.length ? 'It picked: ' + name(extra) + ' · I would not. ' : '') + (missed.length ? 'It missed: ' + name(missed) + ' · I would have picked it. ' : '') + 'Why: ' + (S.why || '(one line)');
  }
  SCREEN.back = function () {
    var items = L.listOf(S.list), its = finalPicks();
    if (!S.mine) S.mine = [];
    show('<h1 class="do">' + (its.length ? 'Was it right?' : 'Nothing passed this time.') + ' Tick what you would pick yourself.</h1><p class="ctx">No check can do this part. Only you know what was worth your time.</p>' +
      '<ul class="ticks">' + items.map(function (t, i) { var on = S.mine.indexOf(i) >= 0; return '<li><label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-i="' + i + '"' + (on ? ' checked' : '') + '><span>' + e(t) + '</span>' + (its.indexOf(i) >= 0 ? '<span class="chip ok l">it picked</span>' : '') + '</label></li>'; }).join('') + '</ul>' +
      '<div id="gap"></div>');
    var row = forward('Continue', function () { S.why = ($('#why') && $('#why').value.trim()) || S.why; save(); reached(8); go('keep'); }, S.touched === true);
    function gap() {
      var g = gapLine(), box = $('#gap');
      if (!S.touched) { box.innerHTML = '<button class="btn link" id="none">I would pick none of these</button>'; $('#none').onclick = function () { S.touched = true; save(); gap(); row.hidden = false; }; return; }
      if (!g) { box.innerHTML = '<p class="small">Same picks as yours. Nothing to write back this time.</p>'; return; }
      if (!$('#why')) { box.innerHTML = '<label class="f">Why? One line.<input class="t" id="why" maxlength="200" value="' + e(S.why) + '" placeholder="I am teaching this next week"></label><p class="small" style="margin-top:12px">This line goes into gaps.md. Next week the loop reads it.</p><div class="gapline" id="gl"></div>'; $('#why').oninput = function () { S.why = $('#why').value.trim(); saveSoon(); $('#gl').textContent = gapLine(); }; }
      $('#gl').textContent = g;
    }
    [].forEach.call(stage.querySelectorAll('.ticks input'), function (c) { c.onchange = function () { var i = +c.dataset.i; S.mine = S.mine.filter(function (x) { return x !== i; }); if (c.checked) S.mine.push(i); S.mine.sort(function (a, b) { return a - b; }); c.parentNode.classList.toggle('on', c.checked); S.touched = true; save(); gap(); row.hidden = false; }; });
    gap();
  };

  /* ---------- the notes on the last screen: what you did, with your own numbers, and what each step teaches ---------- */
  function notes() {
    var r = S.result, n = L.listOf(S.list).length, c = r.caught || { rule: 0, second: 0 }, g = gapLine(), kept = finalPicks().length;
    var stopWhy = { D: 'every pick passed both checks', T: 'it used all ' + S.tries + ' tries before every pick passed', M: 'it would have had to guess, so it asked you' }[r.stop];
    var steps = [
      { did: 'You said the job in one line.', yours: '“' + S.job + '”',
        teach: 'A loop does one job. If you cannot say the job in one line, the LLM cannot do it either.' },
      { did: 'You gave it what it reads.', yours: 'Your files (' + plural(L.words(S.about), 'word') + ') and your list (' + plural(n, 'thing') + ').',
        teach: 'An LLM knows only what is put in front of it. Your files are the reason it picks like you, and not like anyone.' },
      { did: 'You added two checks.', yours: 'In your run the rule stopped ' + plural(c.rule, 'pick') + ' and the second chat stopped ' + plural(c.second, 'pick') + '.',
        teach: 'A job is done when every check passes. A rule checks what has one right answer: is the line in my files? An LLM checks what needs judgment: is the line a good reason?' },
      { did: 'You said when it stops.', yours: 'Yours stopped on ' + r.stop + ': ' + stopWhy + '.',
        teach: 'A loop needs a way out. There are three: done, tries used, it asks me. Without a limit it can go on for ever.' },
      { did: 'You ran it by hand.', yours: plural(r.tries, 'try') + ', ' + plural(r.chats, 'message') + ' carried, about ' + S.mins + ' min of you.',
        teach: r.tries > 1 ? 'Between two tries, one thing changed: the reason you sent back. That is how a loop gets better inside one run.' : 'It passed on the first try, so no reason had to go back. When a check says no, the reason goes back and it tries again.' },
      { did: 'You judged it yourself, and wrote back.', yours: g || (S.mine && S.mine.length ? 'Your picks were the same as its picks.' : kept ? 'You would have picked none of its picks.' : 'Nothing to write back this time.'),
        teach: 'No check saw what you saw. One line in gaps.md is how next week\'s run starts better than this one.' }];
    var know = [
      ['Inside your run, the LLM never changed. ', 'What it read changed, and the reason sent back changed. You improve the loop by changing files.'],
      ['The checks decide what passes. ', 'A check that says no, with a reason, is what made it try again. Passing is not the same as right: that last call stayed with you.'],
      ['Most of what you did was carrying text. ', 'Copy, paste, compare, paste again. A program can do all of that.'],
      ['Two parts stayed yours. ', 'Writing the page, and judging the result. That is where your time goes from now on.']];
    var map = [['Job', 'the goal you give it'], ['Reads', 'what it knows: your files, and what it can look up'],
      ['Checks', 'how it knows it is right, without you'], ['Stops', 'when it ends, and when it comes to you'], ['Writes back', 'what it remembers for next time']];
    return { sum: 'You wrote a job as five lines, then carried it through ' + plural(r.tries, 'try') + ' by hand until it stopped. Read this once: it is the whole lecture, in what you just did.',
      steps: steps, know: know, map: map,
      agent: ['An LLM, the things it can read and ask for, a loop, and a check that says stop: together they are called an agent. You were the loop today. When a program carries the text for you, the same five lines run by themselves.',
        'So a better agent is a better page. Say the job more clearly, give it the right things to read, write a check you trust, set the stop, and write back what it got wrong. That is what you build in Module 3.'] };
  }
  function notesMd() {
    var N = notes();
    return '# What you did in Lecture 1: you built a loop and ran it\n\n' + N.sum + '\n\n## Step by step\n\n' +
      N.steps.map(function (x, k) { return (k + 1) + '. **' + x.did + '** ' + x.yours + '\n   What it teaches: ' + x.teach; }).join('\n') +
      '\n\n## What you now know\n\n' + N.know.map(function (k) { return '- **' + k[0].trim() + '** ' + k[1]; }).join('\n') +
      '\n\n## What you built has a name\n\n' + N.agent[0] + '\n\n' + N.map.map(function (m) { return '- **' + m[0] + ':** ' + m[1]; }).join('\n') + '\n\n' + N.agent[1] + '\n';
  }

  /* ---------- keep it, then take yourself out ---------- */
  SCREEN.keep = function () {
    var r = S.result, a = S.auto, key = ''; try { key = sessionStorage.getItem(KEYS) || ''; } catch (x) { /* ignore */ }
    var N = notes();
    show('<h1>You built a loop and ran it. Here is what you did.</h1>' +
      '<p class="ctx">' + e(N.sum) + '</p>' +
      '<div class="stats"><span><b>' + r.tries + '</b>' + (r.tries === 1 ? 'try' : 'tries') + '</span><span><b>' + r.chats + '</b>' + (r.chats === 1 ? 'message you carried' : 'messages you carried') + '</span><span><b>' + r.stop + '</b>' + STOP[r.stop][0].toLowerCase() + '</span></div>' +
      '<h2 class="sec">Step by step</h2>' +
      '<ol class="recap">' + N.steps.map(function (x) { return '<li><b>' + e(x.did) + '</b><span class="yours">' + e(x.yours) + '</span><p><i>What it teaches</i>' + e(x.teach) + '</p></li>'; }).join('') + '</ol>' +
      '<h2 class="sec">What you now know</h2>' +
      '<ul class="know">' + N.know.map(function (k) { return '<li><b>' + e(k[0]) + '</b>' + e(k[1]) + '</li>'; }).join('') + '</ul>' +
      '<div class="card"><h2>Now take yourself out.</h2><p class="ctx">The same loop, the same checks. This time nobody carries the text. It needs the free Groq key from Lecture 11.</p>' +
      '<label class="f">Groq key<span>It stays in this tab. Get one free at console.groq.com/keys.</span><input class="t" id="gk" type="password" autocomplete="off" placeholder="gsk_..." value="' + e(key) + '"></label>' +
      '<div class="row"><button class="btn go" id="auto">Run it without me</button><button class="btn link" id="played">No key? Play a recorded run</button><span class="small" id="astat"></span></div><p class="nudge" id="nudge"></p><div id="vs"></div></div>' +
      '<h2 class="sec">What you built has a name</h2>' +
      '<p class="ctx">' + e(N.agent[0]) + '</p>' +
      '<div class="map">' + N.map.map(function (m) { return '<div><i>' + e(m[0]) + '</i><span>' + e(m[1]) + '</span></div>'; }).join('') + '</div>' +
      '<p class="ctx">' + e(N.agent[1]) + '</p>' +
      '<h2 class="sec">Keep it</h2>' +
      (gapLine() ? '<div class="gapline">' + e(gapLine()) + '</div><div class="row"><button class="btn" id="cpg">Copy this line for my gaps.md</button><span class="small">Paste it at the end of gaps.md. No gaps.md yet? Make a file with that name: this is its first line.</span></div>' : '') +
      '<div class="row"><button class="btn go" id="dl1">Download my loop page</button><button class="btn" id="dl3">Download these notes</button><button class="btn" id="dl2">Download the record</button><button class="btn link" id="cp">Copy all three</button></div>' +
      '<div class="sat">Bring loop-page.md on Sat 19 Dec. It becomes a small program that runs this loop and shows every step.</div>' +
      '<p class="small">Missed something in the lecture? <a href="/c8/module-3/lecture-01-write-any-job-as-a-loop/notes">Read the lecture notes</a>.</p>' +
      '<div class="row"><button class="btn link" id="again">' + (gapLine() ? 'Run it by hand again, with that line in my files' : 'Run it by hand again') + '</button><button class="btn link" id="reset">Start a new loop</button></div>');
    var files = function () {
      var x = S.auto, run = L.runMd(r, 'By hand: ' + plural(r.tries, 'try') + ', ' + plural(r.chats, 'message') + ' carried, about ' + S.mins + ' min of me. Stopped: ' + STOP[r.stop][0] + '.');
      if (x && x.record) run += '\n## Without me' + (x.recorded ? ' (a recorded run, on the example files)' : '') + '\n\n' + plural(x.tries, 'try') + ', ' + plural(x.chats, 'message') + ', ' + x.secs + ' seconds. Stopped: ' + STOP[x.stop][0] + '.\n\n```\n' + x.record.join('\n') + '\n```\n';
      return [notesMd(), L.pageMd(cfg()), run];
    };
    if ($('#cpg')) $('#cpg').onclick = function () { copy(gapLine(), $('#cpg')); };
    $('#dl1').onclick = function () { download('loop-page.md', files()[1]); reached(9); };
    $('#dl3').onclick = function () { download('loop-notes.md', files()[0]); reached(9); };
    $('#dl2').onclick = function () { download('run.md', files()[2]); reached(9); };
    $('#cp').onclick = function () { copy(files().join('\n\n'), $('#cp'), function () { reached(9); }); };
    $('#again').onclick = function () {
      var g = gapLine();   /* the line written back goes into the files, so the next run reads it */
      if (g && S.about.indexOf(g) < 0) { var heads = S.about.match(/^# .*$/gm) || []; S.about = S.about.trim() + (/gaps/i.test(heads[heads.length - 1] || '') ? '\n' : '\n\n# gaps.md\n') + g; }
      S.replies = []; S.seen = 0; S.result = null; S.mine = null; S.touched = false; S.why = ''; S.t0 = 0; go('run'); };
    $('#reset').onclick = function () { var b = $('#reset'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Press again to clear everything'; return; } S = fresh(); CUR = { t: 0, box: '', back: false, auto: false }; REC = []; go('start'); };
    function vs() {
      if (!S.auto) return;
      var x = S.auto, nums = function (a) { return a.length ? a.map(function (i) { return i + 1; }).join(', ') : 'none'; };
      var mine = finalPicks(), its = (x.picks || []).filter(function (p) { return p.ok; }).map(function (p) { return p.i; });
      var same = mine.slice().sort().join() === its.slice().sort().join();
      var said = x.recorded ? 'This is one real run on the example files, kept for you. Read what it quoted and why the second check said no.'
        : 'Same page, same checks, but another LLM did the reading: Groq\'s, not your chat. ' + (same ? 'It kept the same picks as your run: ' + nums(its) + '.' : 'By hand kept ' + nums(mine) + '. Without you kept ' + nums(its) + '. Read the reasons below: which check would you trust?');
      $('#vs').innerHTML = '<div class="vs"><div class="you"><b>By hand</b><strong>' + S.mins + ' min of you</strong>' + plural(r.tries, 'try') + ' · ' + plural(r.chats, 'message') + ' · stopped ' + r.stop + '</div>' +
        '<div class="auto"><b>' + (x.recorded ? 'Without anyone (recorded)' : 'Without you') + '</b><strong>' + x.secs + ' seconds</strong>' + plural(x.tries, 'try') + ' · ' + plural(x.chats, 'message') + ' · stopped ' + x.stop + '</div></div>' +
        '<p class="small" style="margin-top:12px">' + said + (x.question ? ' It stopped to ask: “' + e(x.question) + '”' : '') + '</p>' +
        (x.picks && x.picks.length ? '<p class="small" style="margin-top:12px"><b>Its last try</b></p>' + pickRows(x.picks, true) : '') +
        (x.record ? '<details class="msg" style="margin-top:12px"><summary>Its record, every step</summary><pre>' + e(x.record.join('\n')) + '</pre></details>' : '');
    }
    vs();
    $('#played').onclick = function () { S.auto = Object.assign({ recorded: true }, EX.recorded); save(); $('#nudge').textContent = ''; vs(); reached(9); };
    $('#auto').onclick = function () {
      var k = $('#gk').value.trim(), btn = $('#auto'), stat = $('#astat'), nudge = $('#nudge');
      if (!k) { nudge.textContent = 'Paste your Groq key first. No key? Play a recorded run.'; shake($('#gk')); return; }
      if (!/^gsk_[A-Za-z0-9]{20,}$/.test(k)) { nudge.textContent = 'A Groq key starts with gsk_. Copy the whole key.'; shake($('#gk')); return; }
      try { sessionStorage.setItem(KEYS, k); } catch (x) { /* ignore */ }
      nudge.textContent = ''; btn.disabled = true; var my = ++RUN, t0 = Date.now(), chat = [];
      CUR = { t: 0, box: 'reads', back: false, auto: true }; REC = [];
      function send(messages, n) {
        return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', 'x-groq-key': k }, body: JSON.stringify({ op: 'ask', messages: messages }) }).then(function (res) {
          return res.json().then(function (d) {
            if (res.ok) return d.text;
            if (res.status === 429 && d.wait && d.wait <= 60 && (n || 0) < 4) { stat.textContent = 'A free key has a limit each minute. Waiting ' + d.wait + ' seconds, then it goes on.'; return new Promise(function (ok) { setTimeout(ok, d.wait * 1000 + 800); }).then(function () { return send(messages, (n || 0) + 1); }); }
            throw new Error(d.message || 'The LLM did not answer. Try again.');
          });
        });
      }
      L.run(cfg(), {
        log: function (line, rec) { if (my === RUN) { REC = rec.slice(); side(); } },
        on: function (ev) { if (my !== RUN) return; if (ev.type === 'try') CUR.t = ev.t; if (ev.type === 'box') CUR.box = ev.box; if (ev.type === 'verdict') { CUR.box = ev.pass || !ev.more ? 'stops' : 'checks'; } stat.textContent = CUR.t ? 'Try ' + CUR.t + ' of ' + S.tries + ' …' : ''; side(); },
        say: function (m) {
          CUR.box = m.chat === 'do' ? 'does' : 'checks'; CUR.back = m.chat === 'do' && m.t > 1; side();
          if (m.chat === 'check') return send([{ role: 'user', content: m.prompt }]);
          if (m.fresh) chat = [];
          chat.push({ role: 'user', content: m.prompt });
          return send(chat.slice()).then(function (text) { chat.push({ role: 'assistant', content: text }); return text; });
        }
      }).then(function (out) {
        if (my !== RUN) return;
        S.auto = { stop: out.stop, tries: out.tries, chats: out.chats, secs: Math.max(1, Math.round((Date.now() - t0) / 1000)), question: out.question, record: out.record,
          picks: out.picks.map(function (p) { return { i: p.i, title: p.title, line: p.line, rule: p.rule, judge: p.judge, why: p.why, ok: p.ok }; }) }; save();
        CUR.box = 'stops'; CUR.back = false; side(); stat.textContent = 'It stopped: ' + STOP[out.stop][0] + '.'; btn.disabled = false; btn.textContent = 'Run it again'; vs(); reached(9);
        try { window.posthog && posthog.capture('loop_auto', { stop: out.stop, tries: out.tries }); } catch (x) { /* ignore */ }
      }, function (err) { if (my !== RUN) return; CUR.auto = false; side(); stat.textContent = ''; nudge.textContent = err.message; btn.disabled = false; });
    };
  };

  function render() {
    if (S.at !== 'run') RUN++;
    if ((S.at === 'stopped' || S.at === 'back' || S.at === 'keep') && !S.result) S.at = 'page';
    if (ORDER.indexOf(S.at) > 1 && (!S.about || !S.list)) S.at = 'reads';
    if (ORDER.indexOf(S.at) > 4 && !(S.tries && S.rule && S.second)) S.at = 'checks';
    if (S.at !== 'run' && S.at !== 'keep') CUR = { t: 0, box: '', back: false, auto: false };
    (SCREEN[S.at] || SCREEN.start)();
  }
  /* Enter continues, except inside a box you type in */
  addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !/TEXTAREA/.test(ev.target.tagName) && ev.target.id !== 'gk' && ev.target.id !== 'ans') { var f = document.getElementById('forward'); if (f && !f.parentNode.hidden && !f.closest('[hidden]')) { ev.preventDefault(); f.click(); } } });
  if (innerWidth < 1000) document.getElementById('pagefold').open = false;
  if (/[?&]new\b/.test(location.search)) { NOCOUNT = true; S = fresh(); save(); try { history.replaceState(null, '', location.pathname); } catch (x) { /* ignore */ } }
  render();
  window.__loop = { state: function () { return S; } };
})();
