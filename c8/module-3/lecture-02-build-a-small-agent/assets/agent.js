/* Build your agent (Module 3, Lecture 2): the page script. The loop itself is in agent-core.js; this file is only screens.
   One screen = one instruction (h1.do) and one thing to do.
   State: localStorage c8.m3.agents: every agent a learner made, with its files, gaps.md, checks and every run. Nothing
   typed leaves the browser except the messages to the LLM.
   Messages travel one of two ways. With a Groq key: through /api/loop (op 'ask'), key in sessionStorage, or localStorage
   if the learner ticks "keep it on this device". By hand: the learner copies each message into any free chat.
   Counts: each step reached goes to /api/loop (room 'l2') with the anonymous id the checklist uses (c8.ckid). */
(function () {
  var KEY = 'c8.m3.agents', KEYS = 'c8.l11.key', KEYL = 'c8.m3.key', API = '/api/loop', G = window.Agent, ST = window.AgentStarters;
  var stage = document.getElementById('stage');
  var DB = { v: 1, cur: '', mode: '', agents: [] };
  var NEW = /[?&]new\b/.test(location.search), NOCOUNT = NEW;
  if (!NEW) { try { var raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.v === 1 && Array.isArray(raw.agents)) DB = Object.assign(DB, raw); } catch (x) { /* start new */ } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (x) { /* ignore */ } }
  var soon = 0; function saveSoon() { clearTimeout(soon); soon = setTimeout(save, 300); }
  var VIEW = DB.agents.length ? 'home' : 'start';           /* start | home | key | agent (then the agent's own `at`) */
  var CUR = { t: 0, box: '', back: false, live: false }, REC = [], RUN = 0;

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(sel) { return stage.querySelector(sel); }
  function plural(n, w) { return n + ' ' + (n === 1 ? w : w === 'try' ? 'tries' : w + 's'); }
  function A() { for (var i = 0; i < DB.agents.length; i++) if (DB.agents[i].id === DB.cur) return DB.agents[i]; return null; }
  function starter(a) { return ST.list.filter(function (s) { return s.id === (a && a.starter); })[0] || ST.list[ST.list.length - 1]; }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); el.focus && el.focus(); }
  function yesterday() { try { var y = JSON.parse(localStorage.getItem('c8.m3.l1')); if (y && G.words(y.about) >= 20) return y; } catch (x) { /* none */ } return null; }

  /* ---------- how the messages travel ---------- */
  function key() { try { return sessionStorage.getItem(KEYS) || localStorage.getItem(KEYL) || ''; } catch (x) { return ''; } }
  function setKey(k, keep) { try { sessionStorage.setItem(KEYS, k); if (keep) localStorage.setItem(KEYL, k); else localStorage.removeItem(KEYL); } catch (x) { /* ignore */ } }
  function byKey() { return DB.mode === 'key' && /^gsk_[A-Za-z0-9]{20,}$/.test(key()); }
  function send(messages, say, n) {
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', 'x-groq-key': key() }, body: JSON.stringify({ op: 'ask', messages: messages }) }).then(function (res) {
      return res.json().then(function (d) {
        if (res.ok) return d.text;
        if (res.status === 429 && d.wait && d.wait <= 60 && (n || 0) < 4) { if (say) say('A free key has a limit each minute. Waiting ' + d.wait + ' seconds, then it goes on.'); return new Promise(function (ok) { setTimeout(ok, d.wait * 1000 + 800); }).then(function () { if (say) say(''); return send(messages, say, (n || 0) + 1); }); }
        var err = new Error(d.message || 'The LLM did not answer. Try again.'); err.code = d.error; throw err;
      });
    }, function () { throw new Error('Could not reach the LLM. Check your connection and try again.'); });
  }
  /* by hand: the learner is the wire. Shows one message to copy and a box for the reply. */
  function hand(label, prompt) {
    return new Promise(function (ok) {
      var slot = $('#hand'); if (!slot) return;
      slot.innerHTML = '<div class="hand"><p class="hl">' + e(label) + '</p>' +
        '<div class="row"><button type="button" class="btn go" id="hcopy">Copy the message</button><span class="small" id="hcopied"></span></div>' +
        '<details class="msg"><summary>Read the message first</summary><pre>' + e(prompt) + '</pre></details>' +
        '<textarea class="t reply" id="hreply" placeholder="Paste the whole reply here"></textarea>' +
        '<div class="row"><button type="button" class="btn" id="hok">Continue</button><span class="nudge" id="hnudge"></span></div></div>';
      slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      $('#hcopy').onclick = function () { copy(prompt, $('#hcopied'), 'Copied. Paste it into the chat, then bring the reply back.'); };
      $('#hok').onclick = function () { var v = $('#hreply').value.trim(); if (!v) { $('#hnudge').textContent = 'Paste the reply first.'; shake($('#hreply')); return; } slot.innerHTML = ''; ok(v); };
    });
  }
  /* one message, one reply, outside the loop (Level 0, the suggestion, the fix) */
  function once(label, prompt, say) { return byKey() ? send([{ role: 'user', content: prompt }], say) : hand(label, prompt); }
  function copy(text, el, words) {
    function done() { if (el) { el.textContent = words || 'Copied'; setTimeout(function () { if (el.textContent === (words || 'Copied')) el.textContent = ''; }, 4000); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (x) { /* ignore */ } t.remove(); }
  }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/markdown' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- counts ---------- */
  var sent = {};
  function ckid() { try { var id = localStorage.getItem('c8.ckid'); if (!id) { id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('c8.ckid', id); } return id; } catch (x) { return ''; } }
  function post(body) { var id = ckid(); if (!id || NOCOUNT || /^(localhost|127\.)/.test(location.hostname) && !window.LOOP_COUNT) return; body.id = id; body.room = 'l2'; try { fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(function () {}); } catch (x) { /* ignore */ } }
  function cap(name, props) { try { window.posthog && posthog.capture(name, props || {}); } catch (x) { /* ignore */ } }
  function reached(n) { if (sent[n]) return; sent[n] = 1; post({ op: 'step', step: n }); cap('agent_step', { step: n }); }

  /* ---------- the right side ---------- */
  var ORDER = ['task', 'goal', 'l0', 'reads', 'checks', 'stops', 'page', 'run', 'stopped', 'back', 'desk'];
  var NAMES = { task: 'Step 1 of 5 · The task', goal: 'Step 1 of 5 · The task', l0: 'Step 2 of 5 · One answer', reads: 'Step 3 of 5 · Reads', checks: 'Step 4 of 5 · Checks', stops: 'Step 5 of 5 · Stops', page: 'Your agent', run: 'It is running', stopped: 'It stopped', back: 'Writes back', desk: '' };
  function side() {
    var a = VIEW === 'agent' ? A() : null, at = a ? a.at : '', idx = ORDER.indexOf(at);
    var part = !a ? -1 : idx <= 6 ? 0 : idx <= 8 ? 1 : 2;
    [].forEach.call(document.getElementById('seg').children, function (li, k) { li.className = !a ? '' : at === 'desk' ? 'done' : k < part ? 'done' : k === part ? 'on' : ''; });
    document.getElementById('now').textContent = !a ? '' : at === 'desk' ? (a.name || 'My agent') : at === 'run' && CUR.t ? 'Try ' + CUR.t + ' of ' + a.tries : NAMES[at] || '';
    var mine = document.getElementById('mine'); mine.hidden = !(DB.agents.length && VIEW !== 'home');
    var sideEl = document.getElementById('side'); sideEl.hidden = !a;
    if (!a) return;
    var box = at === 'reads' ? 'reads' : at === 'l0' ? 'does' : at === 'checks' ? 'checks' : at === 'stops' || at === 'stopped' ? 'stops' : CUR.live ? CUR.box : '';
    var checks = G.cleanChecks(a.checks), nr = checks.filter(function (c) { return c.kind === 'rule'; }).length, nl = checks.length - nr;
    document.getElementById('pic').innerHTML =
      '<div class="try"><span>' + (CUR.live && CUR.t ? 'Try ' + CUR.t + ' of ' + a.tries : 'The loop') + '</span><span>' + (idx > 5 ? a.tries + ' tries at most' : '') + '</span></div>' +
      '<div class="boxes">' + [['reads', 'Reads', 'files, gaps, input'], ['does', 'Does', 'an LLM works'], ['checks', 'Checks', checks.length ? (nr ? plural(nr, 'rule') : '') + (nr && nl ? ', ' : '') + (nl ? '2nd chat' : '') : 'none yet'], ['stops', 'Stops', 'D · T · M']].map(function (b) {
        return '<span class="' + b[0] + (box === b[0] ? ' on' : '') + '">' + b[1] + '<small>' + b[2] + '</small></span>'; }).join('') + '</div>' +
      '<div class="back' + (CUR.live && CUR.back ? ' on' : '') + '">← not passed: go again, with the reason</div>' +
      '<div class="back wb' + (at === 'back' ? ' on' : '') + '">↑ you judge it: what was missing goes into gaps.md, or becomes a check</div>' +
      '<div class="who' + (byKey() ? ' auto' : '') + '">' + (byKey() ? 'Messages travel with your Groq key.' : 'You carry the messages by hand.') + ' <button type="button" class="btn link" id="chg">Change</button></div>';
    document.getElementById('chg').onclick = function () { VIEW = 'key'; render(); };
    var rows = [['Job', idx > 1 || a.goal ? a.goal : ''], ['Reads', G.words(a.files) ? 'my files (' + plural(G.words(a.files), 'word') + ') · gaps.md (' + plural(gapLines(a), 'line') + ') · one input' : idx > 1 ? 'one input, nothing about me yet' : ''],
      ['Checks', checks.length ? checks.map(function (c) { return G.checkLabel(c); }).join(' · ') : ''], ['Stops', idx > 5 ? 'passes every check · ' + a.tries + ' tries used · it has to ask me' : ''],
      ['Writes back', idx > 5 ? 'what was missing, into gaps.md or a new check' : '']];
    var curRow = { goal: 0, task: 0, l0: 0, reads: 1, checks: 2, stops: 3, back: 4 }[at];
    document.getElementById('pg').innerHTML = rows.map(function (r, k) { return '<div class="' + (curRow === k ? 'cur' : '') + '"><i>' + r[0] + '</i><span>' + e(r[1]) + '</span></div>'; }).join('');
    var last = a.runs[a.runs.length - 1], rec = CUR.live ? REC : (last && idx >= 8 && at !== 'desk' ? last.record : []), rf = document.getElementById('recfold');
    rf.hidden = !rec.length; var pre = document.getElementById('rec'); pre.textContent = rec.join('\n'); pre.scrollTop = pre.scrollHeight;
  }
  function gapLines(a) { return String(a.gaps || '').split('\n').filter(function (l) { return l.trim(); }).length; }

  /* ---------- helpers for screens ---------- */
  function show(html) { stage.innerHTML = html; side(); if (window.scrollY > 120) window.scrollTo({ top: 0 }); }
  function go(at) { var a = A(); a.at = at; save(); render(); }
  function next(a, at) { if (a.ret) { var r = a.ret; a.ret = ''; go(r); } else go(at); }
  function forward(label, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.id = 'forward'; b.className = 'btn go'; b.textContent = label || 'Continue'; b.onclick = fn;
    var row = document.createElement('div'); row.className = 'row'; row.appendChild(b);
    var n = document.createElement('span'); n.className = 'nudge'; n.id = 'nudge'; row.appendChild(n); stage.appendChild(row); return row;
  }
  function nudge(t, el) { var n = $('#nudge'); if (n) n.textContent = t; if (el) shake(el); }
  function backLink(a, to) { return a.ret ? '' : '<button type="button" class="btn link" data-to="' + to + '">Back</button>'; }
  function wireBack() { [].forEach.call(stage.querySelectorAll('[data-to]'), function (b) { b.onclick = function () { go(b.getAttribute('data-to')); }; }); }

  var SCREEN = {};

  /* ---------- start, home, key ---------- */
  function keyBox() {
    var k = key(), kept = false; try { kept = !!localStorage.getItem(KEYL); } catch (x) { /* ignore */ }
    return '<div class="opts" id="modes">' +
      '<label class="opt llm' + (DB.mode !== 'hand' ? ' on' : '') + '"><input type="radio" name="mode" value="key"' + (DB.mode !== 'hand' ? ' checked' : '') + '><b>With my Groq key</b><span>The agent runs by itself, in seconds. A key is free at <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>, and it is the one from Lecture 11.</span>' +
        '<input class="t" id="gk" type="password" autocomplete="off" placeholder="gsk_..." value="' + e(k) + '" aria-label="Groq key">' +
        '<span class="keep"><input type="checkbox" id="gkeep"' + (kept ? ' checked' : '') + '> Keep the key on this device, so the agent runs tomorrow too</span></label>' +
      '<label class="opt' + (DB.mode === 'hand' ? ' on' : '') + '"><input type="radio" name="mode" value="hand"' + (DB.mode === 'hand' ? ' checked' : '') + '><b>By hand, in any free chat</b><span>You copy each message into ChatGPT, Claude or Gemini and paste the reply back. Slower, and you see every message.</span></label></div>' +
      '<p class="small">Your key goes from this page to Groq, for that one message. It is not stored on our server.</p>';
  }
  function wireKey() {
    function sync() { [].forEach.call(stage.querySelectorAll('#modes .opt'), function (l) { l.classList.toggle('on', l.querySelector('input[name=mode]').checked); }); }
    [].forEach.call(stage.querySelectorAll('input[name=mode]'), function (r) { r.onchange = sync; });
    $('#gk').onfocus = function () { stage.querySelector('input[name=mode][value=key]').checked = true; sync(); };
  }
  function readKey() {
    var mode = (stage.querySelector('input[name=mode]:checked') || {}).value || 'key';
    if (mode === 'key') {
      var k = $('#gk').value.trim();
      if (!k) { nudge('Paste your Groq key, or choose by hand.', $('#gk')); return false; }
      if (!/^gsk_[A-Za-z0-9]{20,}$/.test(k)) { nudge('A Groq key starts with gsk_. Copy the whole key.', $('#gk')); return false; }
      setKey(k, $('#gkeep').checked);
    }
    DB.mode = mode; save(); return true;
  }
  SCREEN.start = function () {
    show('<p class="eyebrow">Module 3 · Lecture 2 · Sat 19 Dec</p><h1>Turn one task from your job into an agent.</h1>' +
      '<p class="ctx">Yesterday you ran a loop on saved posts. Today the loop does a piece of your own work, checks it, and tells you what it was missing. You keep it and use it next week.</p>' +
      '<div class="how"><span><b>Write it</b>One task, on one page: what it reads, how it checks, when it stops.</span><span><b>Run it</b>It shows every step. Then you judge the work.</span><span><b>Improve it</b>It proposes what was missing. You keep it or drop it.</span></div>' +
      '<h2 class="sec">How will the messages travel?</h2>' + keyBox());
    wireKey();
    forward('Start', function () { if (!readKey()) return; VIEW = 'agent'; newAgent(); });
    var p = document.createElement('p'); p.className = 'small'; p.innerHTML = 'If the page does not work for you, the same agent is <a href="files/agent-by-hand.md" target="_blank">one plain file</a>.'; stage.appendChild(p);
  };
  SCREEN.key = function () {
    show('<h1>How will the messages travel?</h1>' + keyBox());
    wireKey();
    forward('Save', function () { if (!readKey()) return; VIEW = A() ? 'agent' : DB.agents.length ? 'home' : 'start'; render(); });
  };
  function dots(a) { return '<span class="dots">' + a.runs.map(function (r) { return '<i class="' + (r.verdict || '') + '" title="' + (r.verdict === 'use' ? 'used as it is' : r.verdict === 'change' ? 'changed' : 'not judged') + '"></i>'; }).join('') + '</span>'; }
  function scoreLine(a) { var s = G.score(a.runs); return s.judged ? 'Used as it is: <b>' + s.use + ' of ' + s.judged + '</b> ' + (s.judged === 1 ? 'run you judged' : 'runs you judged') : s.runs ? plural(s.runs, 'run') + ', none judged yet' : 'Not run yet'; }
  SCREEN.home = function () {
    show('<p class="eyebrow">Module 3 · Lecture 2</p><h1>My agents</h1>' +
      '<div class="opts">' + DB.agents.map(function (a) { return '<button type="button" class="opt" data-id="' + a.id + '"><b>' + e(a.name || 'My agent') + '</b><span>' + e(a.goal || 'No job written yet') + '</span><span class="sc">' + scoreLine(a) + ' ' + dots(a) + '</span></button>'; }).join('') + '</div>' +
      '<div class="row"><button type="button" class="btn go" id="newa">Build a new agent</button><button type="button" class="btn link" id="keys">' + (byKey() ? 'Messages travel with your Groq key' : 'You carry the messages by hand') + ' · change</button></div>' +
      '<div class="row"><button type="button" class="btn link" id="bk">Download a backup of all my agents</button><label class="btn link">Restore a backup<input type="file" id="rs" accept=".json,application/json" hidden></label><span class="small" id="rsn"></span></div>');
    [].forEach.call(stage.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { DB.cur = b.getAttribute('data-id'); VIEW = 'agent'; save(); render(); }; });
    $('#newa').onclick = function () { if (!DB.mode) { VIEW = 'start'; render(); return; } VIEW = 'agent'; newAgent(); };
    $('#keys').onclick = function () { DB.cur = ''; VIEW = 'key'; render(); };
    $('#bk').onclick = function () { download('my-agents.json', JSON.stringify({ v: 1, agents: DB.agents }, null, 1), 'application/json'); };
    $('#rs').onchange = function () { var f = this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { try { var d = JSON.parse(rd.result), list = d.agents || (d.goal ? [d] : []), have = {}; DB.agents.forEach(function (a) { have[a.id] = 1; }); var n = 0; list.forEach(function (a) { if (a && a.goal != null) { if (!a.id || have[a.id]) a.id = uid(); a.runs = a.runs || []; a.checks = a.checks || []; a.at = a.at || 'desk'; DB.agents.push(a); n++; } }); save(); render(); } catch (x) { $('#rsn').textContent = 'That file is not a backup from this page.'; } }; rd.readAsText(f); };
  };
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function newAgent() {
    var a = { id: uid(), name: '', starter: '', goal: '', input: '', files: '', gaps: '', checks: [], tries: 3, tools: { date: false, brain: false }, at: 'task', l0: null, runs: [], ret: '', made: G.today() };
    DB.agents.push(a); DB.cur = a.id; save(); render();
  }

  /* ---------- step 1: the task ---------- */
  SCREEN.task = function () {
    var a = A(), y = yesterday();
    show('<h1 class="do">Pick one task you do every week.</h1>' +
      '<p class="ctx">Something that starts from one thing you are given and ends in one piece of work you hand over. Small is good: half an hour of your week, not your whole job.</p>' +
      '<div class="opts two">' + ST.list.map(function (s) { return '<button type="button" class="opt" data-s="' + s.id + '"><b>' + e(s.title) + '</b><span>' + e(s.sub) + '</span></button>'; }).join('') +
      (y ? '<button type="button" class="opt" data-s="signal"><b>Yesterday\'s loop, as an agent</b><span>Pick what is worth my time from a list, with the files you pasted yesterday.</span></button>' : '') + '</div>' +
      '<p class="small">Did the Verify Your Own Job practice set? Take a task you marked rule or judgment. <a href="/c8/delegation-framework/" target="_blank">Open the delegation framework</a></p>');
    [].forEach.call(stage.querySelectorAll('[data-s]'), function (b) { b.onclick = function () {
      var id = b.getAttribute('data-s');
      if (id === 'signal') { a.starter = 'signal'; a.name = 'Worth my time'; a.goal = 'From my list, pick the 3 things that are worth my time this week, with one line of why for each.'; a.input = String(y.list || '').trim(); a.files = String(y.about || '').trim(); }
      else { var s = ST.list.filter(function (x) { return x.id === id; })[0]; a.starter = id; a.name = id === 'own' ? '' : s.title; a.goal = s.goal; }
      reached(1); go('goal'); }; });
  };
  SCREEN.goal = function () {
    var a = A(), s = starter(a);
    show('<h1 class="do">Write the job in one line. Then give it one real input.</h1>' +
      '<p class="ctx">The line says what goes in and what comes out. The input is the one thing it works on this time.</p>' +
      '<label class="f">The job<span>From what, make what. Change the words until it is your task.</span><input class="t" id="goal" maxlength="240" placeholder="From one ___, write the ___ I would send." value="' + e(a.goal) + '"></label>' +
      '<label class="f">One input<span>' + e(a.starter === 'signal' ? 'Your list, one thing per line.' : s.inputHint) + '</span><textarea class="t" id="input" placeholder="Paste it here">' + e(a.input) + '</textarea></label>' +
      (s.input ? '<div class="row"><button type="button" class="btn link" id="sample">I have nothing to paste right now: use a sample</button></div>' : ''));
    $('#goal').oninput = function () { a.goal = this.value; saveSoon(); side(); };
    $('#input').oninput = function () { a.input = this.value; saveSoon(); };
    if ($('#sample')) $('#sample').onclick = function () { a.input = s.input; a.sample = true; $('#input').value = s.input; save(); };
    forward('Continue', function () {
      if (G.words(a.goal) < 4) return nudge('Write the job as one full line.', $('#goal'));
      if (G.words(a.input) < 5) return nudge('Paste one real input, or use the sample.', $('#input'));
      if (a.input.length > 9000) return nudge('That input is too long for one message. Use a shorter one, about 1,200 words at most.', $('#input'));
      if (!a.name) a.name = G.clip(a.goal.replace(/^from\s+/i, ''), 34);
      save(); next(a, a.l0 ? 'reads' : 'l0'); });
    stage.lastChild.insertAdjacentHTML('beforeend', backLink(a, 'task')); wireBack();
  };

  /* ---------- step 2 (Level 0): one answer ---------- */
  function workCard(out, id) { return '<div class="work"' + (id ? ' id="' + id + '"' : '') + '><pre>' + e(out) + '</pre></div>'; }
  SCREEN.l0 = function () {
    var a = A(), z = a.l0;
    if (!z) {
      show('<h1 class="do">Ask once. No files, no checks.</h1>' +
        '<p class="ctx">This is how most people use an LLM: one message, one answer. Before you press, guess: <b>would you hand this answer over as it is?</b></p>' +
        '<details class="msg"><summary>The message it gets: your job line and the input, nothing else</summary><pre>' + e(G.plainPrompt(a, a.input)) + '</pre></details>' +
        '<div id="hand"></div><p class="small" id="stat"></p>');
      var row = forward('Ask once', function () {
        var b = $('#forward'); b.disabled = true; $('#stat').textContent = byKey() ? 'Asking …' : '';
        once('Paste this into a new chat.', G.plainPrompt(a, a.input), function (t) { $('#stat').textContent = t; }).then(function (text) { a.l0 = { out: text, verdict: '', why: '' }; save(); reached(2); render(); },
          function (err) { b.disabled = false; $('#stat').textContent = ''; nudge(err.message); if (err.code === 'need_key') { VIEW = 'key'; render(); } });
      });
      row.insertAdjacentHTML('beforeend', backLink(a, 'goal')); wireBack(); return;
    }
    show('<h1 class="do">Read it. Would you hand this over as it is?</h1>' + workCard(z.out) +
      '<div class="opts two" id="v"><button type="button" class="opt' + (z.verdict === 'use' ? ' on' : '') + '" data-v="use"><b>Yes, as it is</b><span>I would send it without touching it.</span></button>' +
      '<button type="button" class="opt' + (z.verdict === 'change' ? ' on' : '') + '" data-v="change"><b>No, I would change it</b><span>Something is off, missing or not mine.</span></button></div>' +
      '<div id="whybox"' + (z.verdict ? '' : ' hidden') + '><label class="f"><span id="whyl"></span><input class="t" id="why" maxlength="300" value="' + e(z.why) + '"></label></div>');
    function lab() { $('#whyl').textContent = z.verdict === 'use' ? 'What made it good enough? One line. (Then give it a harder input later.)' : 'What is wrong with it? One line, the first thing you would fix.'; }
    [].forEach.call(stage.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { z.verdict = b.getAttribute('data-v'); save(); [].forEach.call(stage.querySelectorAll('[data-v]'), function (x) { x.classList.toggle('on', x === b); }); $('#whybox').hidden = false; lab(); $('#why').focus(); }; });
    if (z.verdict) lab();
    $('#why').oninput = function () { z.why = this.value; saveSoon(); };
    var row = forward('Continue', function () {
      if (!z.verdict) return nudge('Choose one first.');
      if (z.verdict === 'change' && G.words(z.why) < 3) return nudge('Say what is wrong, in one line.', $('#why'));
      save(); go('reads'); });
    row.insertAdjacentHTML('beforeend', '<button type="button" class="btn link" id="again0">Ask once more</button>');
    $('#again0').onclick = function () { a.l0 = null; save(); render(); };
  };

  /* ---------- step 3: reads ---------- */
  SCREEN.reads = function () {
    var a = A(), z = a.l0, y = yesterday();
    show('<h1 class="do">What did it not know about you?</h1>' +
      (z && z.verdict === 'change' && z.why ? '<p class="said">You said: “' + e(z.why) + '”</p>' : '') +
      '<p class="ctx">It has never met you, your reader or your standards. Write what a new colleague would need on day one to do this task your way. Ten lines is enough.</p>' +
      '<label class="f">My files<span>Who you are, who reads the work, how you judge this task. Paste me.md and told.md from Assignment 2 if you have them, then add how you judge this task.</span><textarea class="t tall" id="files" placeholder="' + e(ST.scaffold) + '">' + e(a.files) + '</textarea></label>' +
      '<div class="row">' + (!a.files.trim() ? '<button type="button" class="btn" id="scaf">Give me the outline to fill in</button>' : '') + (y && a.starter !== 'signal' ? '<button type="button" class="btn" id="yest">Add the files I pasted yesterday</button>' : '') + '</div>');
    $('#files').oninput = function () { a.files = this.value; saveSoon(); side(); };
    if ($('#scaf')) $('#scaf').onclick = function () { a.files = ST.scaffold; $('#files').value = a.files; save(); side(); this.remove(); $('#files').focus(); };
    if ($('#yest')) $('#yest').onclick = function () { a.files = (a.files.trim() ? a.files.trim() + '\n\n' : '') + String(y.about).trim() + '\n\n# how I judge this task\n- '; $('#files').value = a.files; save(); side(); this.remove(); $('#files').focus(); };
    var row = forward('Continue', function () {
      if (G.words(a.files) < 20) return nudge('Write a little more: at least a few lines about you and how you judge this task.', $('#files'));
      if (/\[[^\]\n]{3,60}\]/.test(a.files)) return nudge('Some square brackets are still there. Put your own words in their place.', $('#files'));
      if (a.files.length > 9000) return nudge('That is too long for one message. Keep the lines that matter for this task.', $('#files'));
      save(); reached(3); next(a, 'checks'); });
    row.insertAdjacentHTML('beforeend', backLink(a, 'l0')); wireBack();
  };

  /* ---------- step 4: checks ---------- */
  function checkRows(a, edit) {
    var list = G.cleanChecks(a.checks);
    if (!list.length) return '<p class="small">No checks yet.</p>';
    return '<ul class="cks">' + a.checks.map(function (c, k) { if (list.indexOf(c) < 0) return ''; return '<li class="' + (c.kind === 'rule' ? 'r' : 'l') + '"><i>' + (c.kind === 'rule' ? 'Rule' : 'Second chat') + '</i><span>' + e(G.checkLabel(c)) + (c.by ? ' <em>' + e(c.by) + '</em>' : '') + '</span>' + (edit ? '<button type="button" class="x" data-rm="' + k + '" aria-label="Remove this check">×</button>' : '') + '</li>'; }).join('') + '</ul>';
  }
  SCREEN.checks = function () {
    var a = A(), z = a.l0, s = starter(a), R = G.RULES;
    show('<h1 class="do">How will it know the work is good?</h1>' +
      (z && z.verdict === 'change' && z.why ? '<p class="said">You said: “' + e(z.why) + '” What check would have caught that?</p>' : '') +
      '<p class="ctx">Two kinds, as on the Harness Bench. A <b class="amber">rule</b> is something code can answer the same way every time. A <b class="violet">second chat</b> answers a yes or no question that needs judgment. Write at least one. Most tasks need both.</p>' +
      '<div id="list">' + checkRows(a, true) + '</div>' +
      '<div class="add r"><b>Add a rule</b><div class="row"><select class="t" id="rt">' + Object.keys(R).map(function (t) { return '<option value="' + t + '"' + (s.rule && s.rule.type === t ? ' selected' : '') + '>' + e({ max_words: 'At most … words', has: 'It has the words …', not: 'It does not have the words …', quotes: 'What it quotes is in my files or the input' }[t]) + '</option>'; }).join('') + '</select><input class="t" id="rv" maxlength="80"><button type="button" class="btn" id="radd">Add</button></div></div>' +
      '<div class="add l"><b>Add a question for the second chat</b><span class="small">One thing per question. Ask it so a plain yes means the work is good: “Is every date one I control?”, not “Does it avoid dates I do not control?”</span><div class="row"><input class="t" id="q" maxlength="200" placeholder="' + e(s.q ? 'For example: ' + s.q : 'Does it …?') + '"><button type="button" class="btn" id="qadd">Add</button></div>' +
      '<div class="row"><button type="button" class="btn link" id="sug">Stuck? Ask the LLM for three questions, then delete what is not how you judge</button></div><div id="hand"></div><p class="small" id="stat"></p></div>');
    function rvSync() { var t = $('#rt').value; $('#rv').hidden = t === 'quotes'; $('#rv').placeholder = R[t].hint; $('#rv').type = R[t].num ? 'number' : 'text'; if (s.rule && s.rule.type === t && !$('#rv').value) $('#rv').value = s.rule.value; }
    function redraw() { $('#list').innerHTML = checkRows(a, true); [].forEach.call(stage.querySelectorAll('[data-rm]'), function (b) { b.onclick = function () { a.checks.splice(+b.getAttribute('data-rm'), 1); save(); redraw(); side(); }; }); side(); }
    $('#rt').onchange = function () { $('#rv').value = ''; rvSync(); }; rvSync(); redraw();
    $('#radd').onclick = function () { var c = { kind: 'rule', type: $('#rt').value, value: $('#rv').value.trim() }; if (!G.ruleOk(c)) { nudge(c.type === 'max_words' ? 'Type a number.' : 'A rule needs words or numbers. For a shape, such as a table, ask the second chat.'); return shake($('#rv')); } a.checks.push(c); $('#rv').value = ''; save(); redraw(); nudge(''); };
    function addQ() { var q = $('#q').value.trim(); if (G.words(q) < 3) return shake($('#q')); a.checks.push({ kind: 'llm', q: /\?$/.test(q) ? q : q + '?' }); $('#q').value = ''; save(); redraw(); nudge(''); }
    $('#qadd').onclick = addQ; $('#q').onkeydown = function (ev) { if (ev.key === 'Enter') addQ(); };
    $('#sug').onclick = function () {
      var b = this; b.disabled = true; $('#stat').textContent = byKey() ? 'Asking …' : '';
      once('Paste this into a new chat.', G.suggestPrompt(a, a.input, z && z.verdict === 'change' ? z.why : ''), function (t) { $('#stat').textContent = t; }).then(function (text) {
        var qs = G.parseSuggest(text); b.disabled = false; $('#stat').textContent = qs.length ? 'It suggested ' + qs.length + '. Delete any that could never say no: a check that only repeats your own lines checks nothing.' : 'It did not answer in the shape asked for. Write your own, or ask again.';
        qs.forEach(function (q) { a.checks.push({ kind: 'llm', q: q, by: 'suggested' }); }); save(); redraw();
      }, function (err) { b.disabled = false; $('#stat').textContent = err.message; });
    };
    var row = forward('Continue', function () {
      var n = G.cleanChecks(a.checks).length;
      if (!n) return nudge('Add at least one check. Without one, nothing can say the work is done.');
      if (n > 6) return nudge('That is a lot to pass in three tries. Keep the six that matter most.');
      save(); reached(4); next(a, 'stops'); });
    row.insertAdjacentHTML('beforeend', backLink(a, 'reads')); wireBack();
  };

  /* ---------- step 5: stops (and one tool) ---------- */
  SCREEN.stops = function () {
    var a = A();
    show('<h1 class="do">When does it stop?</h1>' +
      '<p class="ctx">A loop with no limit can run all night on your key. Yours stops three ways, the same three as yesterday. Guess first: <b>which one will your first run end on?</b></p>' +
      '<div class="stops"><div class="stop d"><i>D</i><div><b>Done</b><span>The work passes every check.</span></div></div>' +
      '<div class="stop t"><i>T</i><div><b>Tries used</b><span>It stops after this many tries, passed or not.</span><div class="nums" id="nums">' + [2, 3, 5].map(function (n) { return '<button type="button" class="' + (a.tries === n ? 'on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="stop m"><i>M</i><div><b>It asks me</b><span>When it would have to guess something only you know, it asks one question and stops.</span></div></div></div>' +
      '<details class="fold tools"' + (a.tools.date || a.tools.brain ? ' open' : '') + '><summary>Give it one thing it can ask for (you can skip this)</summary><div class="in"><p class="small">So far it only has what you pasted. A tool is something it can ask the loop to fetch. Watch the record: who decides to use it, you or the LLM?</p>' +
      '<label class="tick"><input type="checkbox" id="td"' + (a.tools.date ? ' checked' : '') + '> <span><b>Today\'s date.</b> An LLM does not know what day it is.</span></label>' +
      '<label class="tick"><input type="checkbox" id="tb"' + (a.tools.brain ? ' checked' : '') + '> <span><b>A search of the 100x lecture notes.</b> The 100x brain, for tasks about what we covered.</span></label></div></details>');
    [].forEach.call(stage.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { a.tries = +b.getAttribute('data-n'); save(); [].forEach.call(stage.querySelectorAll('[data-n]'), function (x) { x.classList.toggle('on', x === b); }); side(); }; });
    $('#td').onchange = function () { a.tools.date = this.checked; save(); }; $('#tb').onchange = function () { a.tools.brain = this.checked; save(); };
    var row = forward('Continue', function () { save(); next(a, 'page'); });
    row.insertAdjacentHTML('beforeend', backLink(a, 'checks')); wireBack();
  };

  /* ---------- the page, then the run ---------- */
  function pageCard(a, edit) {
    var rows = [['Job', e(a.goal), 'goal'], ['Reads', 'my files (' + plural(G.words(a.files), 'word') + '), gaps.md (' + plural(gapLines(a), 'line') + '), one input', 'reads'],
      ['Checks', checkRows(a, false), 'checks'], ['Stops', 'done · ' + a.tries + ' tries used · it asks me' + (a.tools.date || a.tools.brain ? '<br><span class="small">Can ask for: ' + [a.tools.date ? 'today\'s date' : '', a.tools.brain ? 'the 100x brain' : ''].filter(Boolean).join(', ') + '</span>' : ''), 'stops'],
      ['Writes back', 'what was missing, into gaps.md or a new check', '']];
    return '<div class="map pagecard">' + rows.map(function (r) { return '<div><i>' + r[0] + '</i><span>' + r[1] + '</span>' + (edit && r[2] ? '<button type="button" class="btn link" data-edit="' + r[2] + '">Edit</button>' : '<b></b>') + '</div>'; }).join('') + '</div>';
  }
  function wireEdit(ret) { [].forEach.call(stage.querySelectorAll('[data-edit]'), function (b) { b.onclick = function () { var a = A(); a.ret = ret; go(b.getAttribute('data-edit')); }; }); }
  SCREEN.page = function () {
    var a = A();
    show('<h1 class="do">This is your agent, on one page. Name it and run it.</h1>' +
      '<p class="ctx">Five lines. An LLM, the things it reads, a loop, and checks that say stop. Before you press: <b>will it pass on the first try?</b></p>' +
      '<label class="f">Its name<input class="t" id="name" maxlength="40" value="' + e(a.name) + '"></label>' + pageCard(a, true));
    $('#name').oninput = function () { a.name = this.value; saveSoon(); };
    wireEdit('page');
    forward(byKey() ? 'Run it' : 'Run it by hand', function () { if (!a.name.trim()) a.name = 'My agent'; startRun(a.input); });
  };

  function tool(name, arg) {
    if (name === 'date') return Promise.resolve(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    return fetch('/api/brain?q=' + encodeURIComponent(arg)).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { return String(t || '').replace(/^\s*Open: .*$/gm, '').replace(/\n{2,}/g, '\n').trim().slice(0, 1800) || 'The search found nothing.'; }, function () { return 'The search did not answer.'; });
  }
  function startRun(input) {
    var a = A(); a.input = input; a.at = 'run'; save();
    var my = ++RUN, t0 = Date.now(), chat = [], auto = byKey(), pause = function (ms) { return auto ? new Promise(function (ok) { setTimeout(ok, ms); }) : Promise.resolve(); };
    CUR = { t: 0, box: 'reads', back: false, live: true }; REC = [];
    show('<h1 class="do" id="rh">Reading your files …</h1><p class="ctx" id="rsub">' + (auto ? 'Nobody in between. Watch the record on the right: every step it takes is written down.' : 'You are the wire. The page writes each message and checks each reply. The record on the right keeps every step.') + '</p>' +
      '<div id="live"></div><div id="hand"></div><p class="small" id="stat"></p>');
    reached(a.runs.length ? 9 : 5); if (a.runs.length) reached(5);
    function stat(t) { var s = $('#stat'); if (s) s.textContent = t; }
    function live(out, checks) {
      var el = $('#live'); if (!el) return;
      el.innerHTML = (out ? '<p class="small">Try ' + CUR.t + ': the work</p>' + workCard(out) : '') + (checks ? chips(checks) : '');
    }
    G.run(a, input, {
      log: function (line, rec) { if (my === RUN) { REC = rec.slice(); side(); } },
      tool: tool,
      on: function (ev) {
        if (my !== RUN) return;
        var h = $('#rh');
        if (ev.type === 'try') { CUR.t = ev.t; CUR.back = ev.t > 1; if (h) h.textContent = ev.t === 1 ? 'Try 1 of ' + a.tries + '. It is doing the job.' : 'Try ' + ev.t + ' of ' + a.tries + '. It goes again, with the reason.'; }
        if (ev.type === 'box') CUR.box = ev.box;
        if (ev.type === 'tool') { if (h) h.textContent = 'It asked for something. The LLM decided that.'; }
        if (ev.type === 'work') { live(ev.out); if (h) h.textContent = 'Try ' + ev.t + ' of ' + a.tries + '. Now the checks.'; }
        if (ev.type === 'rules') live(last(ev), ev.checks);
        if (ev.type === 'verdict') { CUR.box = ev.pass || !ev.more ? 'stops' : 'checks'; live(ev.out, ev.checks); side(); return pause(ev.pass || !ev.more ? 500 : 1400); }
        side(); return pause(ev.type === 'try' ? 300 : 0);
        function last(v) { var w = $('#live .work pre'); return w ? w.textContent : ''; }
      },
      alone: !auto,
      say: function (m) {
        CUR.box = m.chat === 'do' ? 'does' : 'checks'; side();
        if (!auto) return hand(m.chat === 'check' ? 'Check for try ' + m.t + '. Paste this into a second chat. Open a new one every time.' : m.fresh ? 'Try ' + m.t + '. Paste this into a new chat.' + (m.t > 1 ? ' It carries the last try and the reason.' : '') : 'Paste this into the same chat, the one that just asked for it.', m.prompt).then(function (text) { return text; });
        if (m.chat === 'check') return send([{ role: 'user', content: m.prompt }], stat);
        if (m.fresh) chat = [];
        chat.push({ role: 'user', content: m.prompt });
        return send(chat.slice(), stat).then(function (text) { chat.push({ role: 'assistant', content: text }); return text; });
      }
    }).then(function (res) {
      if (my !== RUN) return;
      CUR.live = false;
      a.runs.push({ at: G.today(), input: input, stop: res.stop, tries: res.tries, chats: res.chats, ms: Date.now() - t0, out: res.out, checks: res.checks, question: res.question, record: res.record, tools: res.tools, mode: auto ? 'key' : 'hand', verdict: '', why: '', mine: '', added: null });
      if (a.runs.length > 40) a.runs = a.runs.slice(-40);
      a.at = 'stopped'; save(); reached(6); post({ op: 'stop', stop: res.stop }); cap('agent_run', { stop: res.stop, tries: res.tries, mode: auto ? 'key' : 'hand', n: a.runs.length });
      render();
    }, function (err) {
      if (my !== RUN) return;
      CUR.live = false; a.at = 'page'; save();
      if (err.code === 'need_key') { VIEW = 'key'; render(); nudge(err.message); return; }
      render(); nudge(err.message + ' Nothing was lost: run it again.');
    });
  }
  SCREEN.run = function () { var a = A(); a.at = 'page'; save(); render(); };   /* a refresh in the middle of a run: back to the page, one press starts it again */

  function chips(checks) {
    return '<ul class="res">' + checks.map(function (c) { var cls = c.ok == null ? 'wait' : c.ok ? 'ok ' + (c.kind === 'rule' ? 'r' : 'l') : 'no';
      return '<li><span class="chip ' + cls + '">' + (c.kind === 'rule' ? 'rule' : '2nd chat') + ': ' + (c.ok == null ? '…' : c.ok ? (c.kind === 'rule' ? 'pass' : 'yes') : (c.kind === 'rule' ? 'fail' : 'no')) + '</span><span>' + e(c.label) + (c.ok === false && c.why ? '<em>' + e(c.why) + '</em>' : '') + '</span></li>'; }).join('') + '</ul>';
  }

  /* ---------- it stopped: now you judge ---------- */
  var STOP = { D: ['Done', 'The work passed every check.'], T: ['Tries used', 'It used every try and stopped. The limit did its job: it did not keep spending.'], M: ['It asked you', 'It would have had to guess, so it stopped and asked.'] };
  SCREEN.stopped = function () {
    var a = A(), r = a.runs[a.runs.length - 1];
    if (!r) return go('page');
    var head = '<div class="big ' + r.stop + '"><i>' + r.stop + '</i><p><b>' + STOP[r.stop][0] + '</b>' + STOP[r.stop][1] + '</p></div>' +
      '<div class="stats"><span><b>' + r.tries + '</b>' + (r.tries === 1 ? 'try' : 'tries') + '</span><span><b>' + r.chats + '</b>' + (r.mode === 'hand' ? (r.chats === 1 ? 'message you carried' : 'messages you carried') : (r.chats === 1 ? 'message' : 'messages')) + '</span><span><b>' + (r.ms < 90000 ? Math.max(1, Math.round(r.ms / 1000)) + ' s' : Math.round(r.ms / 60000) + ' min') + '</b>' + (r.mode === 'hand' ? 'of you' : 'without you') + '</span></div>';
    if (r.stop === 'M') {
      show('<h1>It stopped to ask you.</h1>' + head + '<p class="said">It asked: “' + e(r.question) + '”</p>' +
        '<p class="ctx">This is the third stop doing its job. Answer it and it runs again. First decide: is your answer true only for this input, or every time?</p>' +
        (r.out ? '<details class="msg"><summary>The work from the try before it asked (it did not pass)</summary><pre>' + e(r.out) + '</pre>' + chips(r.checks) + '</details>' : '') +
        '<label class="f">Your answer, in one line<input class="t" id="ans" maxlength="300"></label>' +
        '<div class="opts two"><button type="button" class="opt on" data-k="once"><b>Only this time</b><span>A fact about this input: a date, a number, a name. It goes with this run and is not kept.</span></button>' +
        '<button type="button" class="opt" data-k="keep"><b>Every time</b><span>How I work or how I judge. It becomes a line in gaps.md and every run reads it.</span></button></div>');
      var keepIt = false;
      [].forEach.call(stage.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { keepIt = b.getAttribute('data-k') === 'keep'; [].forEach.call(stage.querySelectorAll('[data-k]'), function (x) { x.classList.toggle('on', x === b); }); }; });
      var mrow = forward('Answer and run again', function () {
        var v = $('#ans').value.trim(); if (G.words(v) < 1) return nudge('Type your answer first.', $('#ans'));
        r.verdict = '';
        if (keepIt) { a.gaps = G.addGap(a, 'It asked: "' + r.question + '" My answer: ' + v); r.added = { gap: 'its question, and my answer', check: '' }; reached(8); } else r.added = null;
        save(); reached(7); startRun(keepIt ? r.input : r.input + '\n\nYou asked me: "' + r.question + '" My answer: ' + v); });
      mrow.insertAdjacentHTML('beforeend', '<button type="button" class="btn link" id="mskip">Is the question about a check that is wrong? Do not answer: go and change the check</button>');
      $('#mskip').onclick = function () { go('desk'); };
      return;
    }
    var passed = r.stop === 'D';
    show('<h1 class="do">It stopped. Now you judge it.</h1>' + head +
      '<p class="small">The work' + (passed ? '' : ', as it stood on the last try') + '</p>' + workCard(r.out, 'out') + '<div class="row"><button type="button" class="btn" id="cp">Copy the work</button><span class="small" id="cpd"></span></div>' + chips(r.checks) +
      (r.tools && r.tools.length ? '<p class="small">It asked for ' + r.tools.map(function (t) { return t.name === 'date' ? 'today\'s date' : 'the 100x brain ("' + e(t.arg) + '")'; }).join(', ') + '. You did not tell it to. Look at the record.</p>' : '') +
      '<h2 class="sec">Would you use this as it is?</h2><p class="small">No check can do this part. Only you know what you would hand over.</p>' +
      '<div class="opts two"><button type="button" class="opt' + (r.verdict === 'use' ? ' on' : '') + '" data-v="use"><b>Yes, as it is</b><span>I would hand it over without touching it.</span></button>' +
      '<button type="button" class="opt' + (r.verdict === 'change' ? ' on' : '') + '" data-v="change"><b>No, I would change it</b><span>Something is off, missing or not mine.</span></button></div>' +
      '<div id="whybox"' + (r.verdict === 'change' ? '' : ' hidden') + '><label class="f">What would you change, and why?<span>One or two lines. Say the reason, not only the fix: the reason is your judgment.</span><textarea class="t short" id="why" maxlength="600">' + e(r.why) + '</textarea></label>' +
      '<details class="msg"><summary>Paste what you would have written (it helps, you can skip it)</summary><textarea class="t" id="minew" maxlength="4000">' + e(r.mine) + '</textarea></details></div>');
    $('#cp').onclick = function () { copy(r.out, $('#cpd')); };
    [].forEach.call(stage.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { r.verdict = b.getAttribute('data-v'); save(); [].forEach.call(stage.querySelectorAll('[data-v]'), function (x) { x.classList.toggle('on', x === b); }); $('#whybox').hidden = r.verdict !== 'change'; if (r.verdict === 'change') $('#why').focus(); }; });
    $('#why').oninput = function () { r.why = this.value; saveSoon(); }; $('#minew').oninput = function () { r.mine = this.value; saveSoon(); };
    forward('Continue', function () {
      if (!r.verdict) return nudge('Choose one first.');
      if (r.verdict === 'change' && G.words(r.why) < 4) return nudge('Say what you would change and why, in a line.', $('#why'));
      save(); reached(7); post({ op: 'judge', v: r.verdict }); cap('agent_judge', { v: r.verdict, stop: r.stop }); go('back'); });
  };

  /* ---------- writes back: it proposes, you keep or drop ---------- */
  function againBox(a, r) {
    return '<h2 class="sec">Run it again</h2>' +
      '<div class="opts two"><button type="button" class="opt" id="same"><b>On the same input</b><span>Like sitting the same exam with the answer key. It shows the fix was read, not that the agent got better.</span></button>' +
      '<div class="opt static"><b>On a new input</b><span>The real test. Paste another one of the same kind.</span><textarea class="t short" id="ni" placeholder="Paste a new input"></textarea><button type="button" class="btn" id="newi">Run on this</button></div></div>' +
      '<div class="row"><button type="button" class="btn link" id="todesk">Not now: go to my agent</button><span class="nudge" id="nudge"></span></div>';
  }
  function wireAgain(a, r) {
    $('#same').onclick = function () { startRun(r.input); };
    $('#newi').onclick = function () { var v = $('#ni').value.trim(); if (G.words(v) < 5) return nudge('Paste a new input first.', $('#ni')); if (v.length > 9000) return nudge('That input is too long for one message. About 1,200 words at most.', $('#ni')); startRun(v); };
    $('#todesk').onclick = function () { go('desk'); };
  }
  SCREEN.back = function () {
    var a = A(), r = a.runs[a.runs.length - 1];
    if (!r) return go('page');
    var passed = r.stop === 'D';
    if (r.verdict === 'use') {
      show('<h1>It did this one the way you would.</h1>' +
        '<p class="ctx">' + (passed ? 'The checks said done and you agreed.' : 'It did not pass every check and you would still use it. Then one of your checks is stricter than you are: change it on your agent\'s page.') + ' One run is one run. An agent you can trust is one that keeps being right on inputs it has not seen.</p>' +
        '<div class="sat">' + scoreLine(a).replace(/<\/?b>/g, '') + ' ' + dots(a) + '</div>' + againBox(a, r));
      wireAgain(a, r); return;
    }
    if (r.added) {
      show((r.added.gap || r.added.check ? '<h1>Written back.</h1><p class="ctx">The next run reads it. That is all "it improves itself" means here: it proposed, you decided, and the file changed.</p>' : '<h1>Nothing written back.</h1><p class="ctx">You dropped what it proposed. That is a decision too: a wrong line in your files is worse than no line.</p>') +
        '<div class="gapline">' + (r.added.gap ? 'gaps.md  + ' + e(r.added.gap) + '\n' : '') + (r.added.check ? 'checks   + ' + e(r.added.check) : '') + (!r.added.gap && !r.added.check ? 'Nothing kept this time.' : '') + '</div>' + againBox(a, r));
      wireAgain(a, r); return;
    }
    show('<h1 class="do">Ask it what was missing.</h1>' +
      '<p class="said">You said: “' + e(r.why) + '”</p>' +
      '<p class="ctx">' + (passed ? '<b>It passed every check and you would still change it.</b> Same as yesterday: the checks could not see what only you knew. ' : 'It did not pass its checks either. Look at which check said no below. Is that your reason too? If a check said no to work you think is right, or two checks pull against each other, the check is what is wrong: change it, do not add more. ') +
      'There are two reasons work comes out wrong. It <b class="green">did not know something</b>: that is a line for gaps.md. Or <b class="violet">nobody checked for it</b>: that is a new check. Guess which one this is, then ask.</p>' +
      (passed ? '' : '<p class="small">On the last try:</p>' + chips(r.checks) + '<div class="row"><button type="button" class="btn" data-edit="checks">Change a check</button></div>') +
      '<div id="props"></div><div id="hand"></div><p class="small" id="stat"></p>');
    var row = forward('Ask it what was missing', ask);
    row.insertAdjacentHTML('beforeend', '<button type="button" class="btn link" id="self">I will write it myself</button><button type="button" class="btn link" id="skip">Not now: go to my agent</button>');
    $('#self').onclick = function () { cards({ gap: '', check: '' }, true); };
    $('#skip').onclick = function () { go('desk'); }; wireEdit('desk');
    function ask() {
      var b = $('#forward'); b.disabled = true; $('#stat').textContent = byKey() ? 'Asking …' : '';
      once('Paste this into a new chat.', G.proposePrompt(a, r, r.why, r.mine), function (t) { $('#stat').textContent = t; }).then(function (text) {
        var p = G.parsePropose(text); $('#stat').textContent = '';
        if (!p.gap && !p.check) { b.disabled = false; $('#stat').textContent = 'It did not answer in the shape asked for. Ask again, or write it yourself.'; return; }
        cards(p, false);
      }, function (err) { b.disabled = false; $('#stat').textContent = err.message; });
    }
    function cards(p, own) {
      row.remove();
      $('#props').innerHTML = '<p class="small">' + (own ? 'Write one, or both.' : 'It proposed this. You decide. Change the words until they are yours, or untick what you do not want.') + '</p>' +
        '<label class="prop g"><input type="checkbox" id="kg"' + (p.gap || own ? ' checked' : '') + '><span><i>A line for gaps.md · it did not know</i><textarea class="t short" id="pg2" maxlength="400" placeholder="I …">' + e(p.gap) + '</textarea></span></label>' +
        '<label class="prop l"><input type="checkbox" id="kc"><span><i>A new check for the second chat · nobody checked · not ticked until you decide</i><textarea class="t short" id="pc2" maxlength="300" placeholder="Does it …?">' + e(p.check) + '</textarea></span></label>' +
        '<p class="small"><b>Read both before you keep them.</b> Does the gaps line say what you meant, or the opposite? A check runs on <b>every</b> input from now on: if a yes would only be right for this one input, leave it unticked or reword it.</p>';
      forward('Keep what is ticked', function () {
        var g = $('#kg').checked ? $('#pg2').value.replace(/\s+/g, ' ').trim() : '', c = $('#kc').checked ? $('#pc2').value.replace(/\s+/g, ' ').trim() : '';
        if ($('#kg').checked && G.words(g) < 3) return nudge('The line for gaps.md is empty. Write it, or untick it.', $('#pg2'));
        if ($('#kc').checked && G.words(c) < 3) return nudge('The check is empty. Write it, or untick it.', $('#pc2'));
        if (g) a.gaps = G.addGap(a, g);
        if (c) a.checks.push({ kind: 'llm', q: /\?$/.test(c) ? c : c + '?', by: 'from run ' + a.runs.length });
        r.added = { gap: g, check: c }; save(); if (g || c) reached(8); cap('agent_back', { gap: !!g, check: !!c, own: !!own }); render(); });
    }
  };

  /* ---------- the desk: where the agent lives after today ---------- */
  SCREEN.desk = function () {
    var a = A(), s = G.score(a.runs), used = a.runs.filter(function (r) { return r.tools && r.tools.length; }).length;
    reached(10);
    var secs = a.runs.filter(function (r) { return r.mode === 'key'; }).map(function (r) { return r.ms; }), avg = secs.length ? Math.round(secs.reduce(function (x, y) { return x + y; }, 0) / secs.length / 1000) : 0;
    show('<p class="eyebrow">My agent</p><h1>' + e(a.name || 'My agent') + '</h1>' +
      '<div class="sat">' + scoreLine(a).replace(/<\/?b>/g, '') + ' ' + dots(a) + (s.judged >= 2 ? '' : ' · judge a few more runs before you trust the number') + '</div>' +
      '<div class="card"><h2>Run it on a new input</h2><textarea class="t" id="ni" placeholder="Paste one input: ' + e(starter(a).inputName || 'the input') + '"></textarea><div class="row"><button type="button" class="btn go" id="newi">' + (byKey() ? 'Run it' : 'Run it by hand') + '</button>' + (a.runs.length ? '<button type="button" class="btn link" id="lasti">Put the last input back in</button>' : '') + '<span class="nudge" id="nudge"></span></div><p class="small">Tomorrow at work: open this page, paste the new ' + e(starter(a).inputName || 'input') + ' here and run it. Your agent stays on this device.</p></div>' +
      (a.runs.length >= 2 && !a.runs.some(function (r) { return r.stop === 'T' || r.tries > 1; }) ? '<p class="small"><b>Every run passed on the first try.</b> Either the work is always right, or your checks cannot say no. If you changed a run that passed, write the check that would have failed it.</p>' : '') +
      '<h2 class="sec">Its page</h2>' + pageCard(a, true) +
      '<h2 class="sec">gaps.md</h2><p class="small">Every line here is something only you knew, and every run reads all of it. It is yours to edit: delete a line that was only true once. When it gets long, rewrite it as a short list of how you judge.</p><textarea class="t" id="gaps" placeholder="Nothing yet. Lines land here when you judge a run.">' + e(a.gaps) + '</textarea>' +
      '<h2 class="sec">Every run</h2>' + (a.runs.length ? '<div class="runs">' + a.runs.map(function (r, k) { return '<details class="msg"><summary><b>' + (k + 1) + '</b> <span class="chip ' + (r.stop === 'D' ? 'you' : r.stop === 'T' ? 'ok r' : 'no') + '">' + r.stop + '</span> ' + plural(r.tries, 'try') + ' · ' + (r.verdict === 'use' ? 'used as it is' : r.verdict === 'change' ? 'changed' : 'not judged') + (r.added && (r.added.gap || r.added.check) ? ' · wrote back' : '') + ' · ' + e(G.clip(r.input, 46)) + '</summary><pre>' + e((r.record || []).join('\n')) + '\n\nThe work:\n' + e(r.out || '(none)') + (r.why ? '\n\nMy verdict: ' + e(r.why) : '') + '</pre></details>'; }).reverse().join('') + '</div>' : '<p class="small">No runs yet.</p>') +
      '<h2 class="sec">What you built today</h2><ol class="recap">' +
        '<li><b>One answer.</b><span class="yours">' + (a.l0 ? 'You asked once with no files and no checks, and said: ' + (a.l0.verdict === 'use' ? 'good enough.' : '“' + e(a.l0.why) + '”') : 'A single message and a single reply.') + '</span><p><i>What it teaches</i>A chat is one try with nobody checking. What was wrong with it tells you what to write next.</p></li>' +
        '<li><b>It shows every step.</b><span class="yours">' + plural(a.runs.length, 'run') + ', each with its record: what it read, what it asked, what came back.</span><p><i>What it teaches</i>You can only trust a run you can read. If a step in the record surprises you, that is where to look.</p></li>' +
        '<li><b>It checks, and goes again.</b><span class="yours">' + plural(G.cleanChecks(a.checks).length, 'check') + ', ' + a.tries + ' tries at most.</span><p><i>What it teaches</i>The reason for a no goes back in as the next message. That is the loop. The checks decide when it stops, so the checks are where your time goes.</p></li>' +
        (a.tools.date || a.tools.brain ? '<li><b>It can ask for something.</b><span class="yours">' + (used ? 'It used a tool in ' + plural(used, 'run') + '.' : 'It has a tool and has not asked for it yet.') + '</span><p><i>What it teaches</i>You gave it the option. The LLM decided when. That one decision is what people mean by tool use.</p></li>' : '') +
        '<li><b>Three ways to stop.</b><span class="yours">' + ['D', 'T', 'M'].map(function (k) { return k + ' ' + a.runs.filter(function (r) { return r.stop === k; }).length; }).join(' · ') + (avg ? ' · about ' + avg + ' s a run without you' : '') + '</span><p><i>What it teaches</i>Done, tries used, or it asks you. A loop without all three either never stops or never asks.</p></li>' +
        '<li><b>It proposes its own fix.</b><span class="yours">' + plural(gapLines(a), 'line') + ' in gaps.md. ' + plural(a.checks.filter(function (c) { return c.by && /^from run/.test(c.by); }).length, 'check') + ' added after a run.</span><p><i>What it teaches</i>You judged, it proposed, you decided. Take yourself out of the typing, never out of the judging.</p></li></ol>' +
      '<h2 class="sec">Take it with you</h2><p class="small">This page keeps your agent on this device. These are the same agent as files, so it does not depend on this page.</p>' +
      '<div class="row"><button type="button" class="btn" id="dl1">agent.md</button><button type="button" class="btn" id="dl2">gaps.md</button><button type="button" class="btn" id="dl3">run.md</button><button type="button" class="btn" id="dl4">agent.json</button></div>' +
      '<div class="card"><h2>Use it without this page</h2>' +
      '<p class="small"><b>In ChatGPT, Claude or Gemini.</b> Make a project (a custom GPT, a Claude project, a Gem), paste this as its instructions, then paste an input into any chat in it. No key. One thing is weaker there: the same chat checks its own work and counts words by eye. Here a second chat that has not seen the work does it.</p><div class="row"><button type="button" class="btn" id="ins">Copy as project instructions</button><span class="small" id="insd"></span></div>' +
      '<p class="small"><b>In a terminal.</b> Download agent.json above and <a href="files/agent.mjs" download>agent.mjs</a>. Then: <code>GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt</code>. It is the same loop, in one file you can read.</p></div>' +
      '<div class="row"><button type="button" class="btn link" id="home">All my agents</button><button type="button" class="btn link" id="del">Delete this agent</button><span class="small" id="deln"></span></div>');
    wireEdit('desk');
    $('#gaps').oninput = function () { a.gaps = this.value; saveSoon(); };
    if ($('#lasti')) $('#lasti').onclick = function () { $('#ni').value = a.runs[a.runs.length - 1].input; $('#ni').focus(); };
    $('#newi').onclick = function () { var v = $('#ni').value.trim(); if (G.words(v) < 5) return nudge('Paste an input first.', $('#ni')); if (v.length > 9000) return nudge('That input is too long for one message. About 1,200 words at most.', $('#ni')); startRun(v); };
    var slug = (a.name || 'agent').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agent';
    $('#dl1').onclick = function () { download(slug + '.md', G.agentMd(a)); cap('agent_keep', { what: 'agent.md' }); };
    $('#dl2').onclick = function () { download('gaps.md', '# gaps.md · ' + (a.name || 'My agent') + '\n\n' + (a.gaps.trim() || '(nothing yet)') + '\n'); };
    $('#dl3').onclick = function () { download('run.md', G.runsMd(a)); };
    $('#dl4').onclick = function () { download('agent.json', JSON.stringify({ name: a.name, goal: a.goal, files: a.files, gaps: a.gaps, checks: G.cleanChecks(a.checks), tries: a.tries, tools: a.tools }, null, 1), 'application/json'); cap('agent_keep', { what: 'agent.json' }); };
    $('#ins').onclick = function () { copy(G.instructions(a), $('#insd'), 'Copied. Paste it into the project\'s instructions.'); cap('agent_keep', { what: 'instructions' }); };
    $('#home').onclick = function () { VIEW = 'home'; render(); };
    $('#del').onclick = function () { if (this.dataset.sure) { DB.agents = DB.agents.filter(function (x) { return x.id !== a.id; }); DB.cur = ''; VIEW = DB.agents.length ? 'home' : 'start'; save(); render(); } else { this.dataset.sure = 1; this.textContent = 'Press again to delete it for good'; } };
  };

  function render() {
    if (VIEW === 'agent' && !A()) VIEW = DB.agents.length ? 'home' : 'start';
    var name = VIEW === 'agent' ? A().at : VIEW;
    (SCREEN[name] || SCREEN.start)();
  }
  document.getElementById('mine').onclick = function () { RUN++; CUR.live = false; var a = A(); if (a && a.at === 'run') a.at = 'page'; VIEW = 'home'; save(); render(); };
  if (DB.agents.length === 1 && DB.cur && A()) VIEW = 'agent';
  render();
})();
