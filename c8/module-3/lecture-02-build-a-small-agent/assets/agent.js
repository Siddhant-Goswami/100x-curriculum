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
  var MODEL = 'openai/gpt-oss-120b', NOTES = '/c8/module-3/lecture-02-build-a-small-agent/notes';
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
      var fw = $('#forward'); if (fw) fw.parentNode.hidden = true;
      slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      $('#hcopy').onclick = function () { copy(prompt, $('#hcopied'), 'Copied. Paste it into the chat, then bring the reply back.'); };
      $('#hok').onclick = function () { var v = $('#hreply').value.trim(); if (!v) { $('#hnudge').textContent = 'Paste the reply first.'; shake($('#hreply')); return; } slot.innerHTML = ''; var f2 = $('#forward'); if (f2) f2.parentNode.hidden = false; ok(v); };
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
  var ORDER = ['task', 'goal', 'l0', 'reads', 'checks', 'stops', 'page', 'run', 'stopped', 'back', 'done', 'desk'];
  var NAMES = { task: 'Step 1 of 5 · The goal', goal: 'Step 1 of 5 · The goal', l0: 'Step 2 of 5 · One answer', reads: 'Step 3 of 5 · Context', checks: 'Step 4 of 5 · Verification', stops: 'Step 5 of 5 · Stop condition', page: 'Your agent', run: 'It is running', stopped: 'It stopped', back: 'It improves', done: 'What you built', desk: '' };
  function side() {
    var a = VIEW === 'agent' ? A() : null, at = a ? a.at : '', idx = ORDER.indexOf(at);
    var part = !a ? -1 : idx <= 6 ? 0 : idx <= 8 ? 1 : 2;
    [].forEach.call(document.getElementById('seg').children, function (li, k) { li.className = !a ? '' : at === 'desk' || at === 'done' ? 'done' : k < part ? 'done' : k === part ? 'on' : ''; });
    document.getElementById('now').textContent = !a ? '' : at === 'desk' ? (a.name || 'My agent') : at === 'run' && CUR.t ? 'Try ' + CUR.t + ' of ' + a.tries : NAMES[at] || '';
    var mine = document.getElementById('mine'); mine.hidden = VIEW === 'home';
    var sideEl = document.getElementById('side'); sideEl.hidden = !a;
    if (!a) return;
    var box = at === 'reads' ? 'reads' : at === 'l0' ? 'does' : at === 'checks' ? 'checks' : at === 'stops' || at === 'stopped' ? 'stops' : CUR.live ? CUR.box : '';
    var checks = G.cleanChecks(a.checks), nr = checks.filter(function (c) { return c.kind === 'rule'; }).length, nl = checks.length - nr;
    document.getElementById('pic').innerHTML =
      '<div class="try"><span>' + (CUR.live && CUR.t ? 'Try ' + CUR.t + ' of ' + a.tries : 'LLM + harness, in a loop') + '</span><span>' + (idx > 5 ? a.tries + ' tries at most' : '') + '</span></div>' +
      '<div class="boxes">' + [['reads', 'Context', 'files, gaps, input'], ['does', 'LLM', 'does the work'], ['checks', 'Verification', checks.length ? (nr ? 'by rule' : '') + (nr && nl ? ', ' : '') + (nl ? 'by judgment' : '') : 'none yet'], ['stops', 'Stop', 'D · T · M']].map(function (b) {
        return '<span class="' + b[0] + (box === b[0] ? ' on' : '') + '">' + b[1] + '<small>' + b[2] + '</small></span>'; }).join('') + '</div>' +
      '<div class="back' + (CUR.live && CUR.back ? ' on' : '') + '">← verification said no: go again, with the reason</div>' +
      '<div class="back wb' + (at === 'back' ? ' on' : '') + '">↑ you judge it: what was missing goes into gaps.md, or becomes a criterion</div>' +
      '<div class="who' + (byKey() ? ' auto' : '') + '">' + (byKey() ? 'Messages travel with your Groq key.' : 'You carry the messages by hand.') + ' <button type="button" class="btn link" id="chg">Change</button></div>';
    document.getElementById('chg').onclick = function () { VIEW = 'key'; render(); };
    var rows = [['Goal', idx > 1 || a.goal ? a.goal : ''], ['Context', G.words(a.files) ? 'my files (' + plural(G.words(a.files), 'word') + ') · gaps.md (' + plural(gapLines(a), 'line') + ') · one input' : idx > 1 ? 'one input, nothing about me yet' : ''],
      ['Verification', checks.length ? checks.map(function (c) { return G.checkLabel(c); }).join(' · ') : ''], ['Stop condition', idx > 5 ? 'done · ' + a.tries + ' tries used · it asks me' : ''],
      ['Self-improving', idx > 5 ? 'what was missing goes into gaps.md, or becomes a criterion' : '']];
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
      '<label class="opt llm' + (DB.mode !== 'hand' ? ' on' : '') + '"><input type="radio" name="mode" value="key"' + (DB.mode !== 'hand' ? ' checked' : '') + '><b>With a Groq key</b><span>The agent runs by itself, in seconds. A key is a free password for an LLM, at <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>, and it is the one from Lecture 11.</span>' +
        '<input class="t" id="gk" type="password" autocomplete="off" placeholder="gsk_..." value="' + e(k) + '" aria-label="Groq key">' +
        '<span class="keep"><input type="checkbox" id="gkeep"' + (kept ? ' checked' : '') + '> Keep the key on this device, so the agent runs tomorrow too</span></label>' +
      '<label class="opt' + (DB.mode === 'hand' ? ' on' : '') + '"><input type="radio" name="mode" value="hand"' + (DB.mode === 'hand' ? ' checked' : '') + '><b>By hand, in any free chat</b><span>No key needed. You copy each message into ChatGPT, Claude or Gemini and paste the reply back. Slower, and you see every message.</span></label></div>' +
      '<p class="small">No key, or not sure what one is? Choose by hand: every step works the same. A key goes from this page to Groq, for that one message. It is not stored on our server.</p>';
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
      '<p class="ctx">Yesterday you ran a loop on saved posts. Today the loop does a piece of your own work, verifies it, and tells you what it was missing. You keep it and use it next week.</p>' +
      '<div class="how"><span><b>Write it</b>One task as a loop: the goal, the verification criteria, the stop condition.</span><span><b>Run it</b>It shows every step. Then you judge the work.</span><span><b>Improve it</b>It proposes what was missing. You keep it or drop it.</span></div>' +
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
    show('<p class="eyebrow">Module 3 · Lecture 2</p><h1>My agents</h1>' + (DB.agents.length ? '' : '<p class="ctx">None on this device yet. Build one, or restore an agent.json you saved.</p>') +
      '<div class="opts">' + DB.agents.map(function (a) { return '<button type="button" class="opt" data-id="' + a.id + '"><b>' + e(a.name || 'My agent') + '</b><span>' + e(a.goal || 'No goal written yet') + '</span><span class="sc">' + scoreLine(a) + ' ' + dots(a) + '</span></button>'; }).join('') + '</div>' +
      '<div class="row"><button type="button" class="btn go" id="newa">Build a new agent</button><button type="button" class="btn link" id="keys">' + (byKey() ? 'Messages travel with your Groq key' : 'You carry the messages by hand') + ' · change</button></div>' +
      '<div class="row"><button type="button" class="btn link" id="bk">Download a backup of all my agents</button><label class="btn link">Restore a backup or an agent.json<input type="file" id="rs" accept=".json,application/json" hidden></label><span class="small" id="rsn"></span></div>');
    [].forEach.call(stage.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { DB.cur = b.getAttribute('data-id'); VIEW = 'agent'; save(); render(); }; });
    $('#newa').onclick = function () { if (!DB.mode) { VIEW = 'start'; render(); return; } VIEW = 'agent'; newAgent(); };
    $('#keys').onclick = function () { DB.cur = ''; VIEW = 'key'; render(); };
    $('#bk').onclick = function () { download('my-agents.json', JSON.stringify({ v: 1, agents: DB.agents }, null, 1), 'application/json'); };
    $('#rs').onchange = function () { var f = this.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { try { var d = JSON.parse(rd.result), list = d.agents || (d.goal ? [d] : []), have = {}; DB.agents.forEach(function (a) { have[a.id] = 1; }); var n = 0; list.forEach(function (a) { if (a && a.goal != null) { if (!a.id || have[a.id]) a.id = uid(); a.runs = a.runs || []; a.checks = G.cleanChecks(a.checks || []); a.at = a.at || 'desk'; a.name = String(a.name || ''); a.goal = String(a.goal || ''); a.files = String(a.files || ''); a.gaps = String(a.gaps || ''); a.input = String(a.input || ''); a.starter = a.starter || 'own'; a.tries = [2, 3, 5].indexOf(+a.tries) >= 0 ? +a.tries : 3; a.tools = { date: !!(a.tools && a.tools.date), brain: !!(a.tools && a.tools.brain) }; a.l0 = a.l0 || null; a.ret = ''; a.made = a.made || G.today(); DB.agents.push(a); n++; } }); if (!n) throw new Error('none'); if (!DB.mode) DB.mode = 'hand'; save(); render(); } catch (x) { $('#rsn').textContent = 'That file is not an agent.json or a backup from this page.'; } }; rd.readAsText(f); };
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
    show('<h1 class="do">Write the goal in one line. Then give it one real input.</h1>' +
      '<p class="ctx">The line says what goes in and what comes out. The input is the one thing it works on this time.</p>' +
      '<label class="f">The job<span>From what, make what. Change the words until it is your task.</span><input class="t" id="goal" maxlength="240" placeholder="From one ___, write the ___ I would send." value="' + e(a.goal) + '"></label>' +
      '<label class="f">One input<span>' + e(a.starter === 'signal' ? 'Your list, one thing per line.' : s.inputHint) + '</span><textarea class="t" id="input" placeholder="Paste it here">' + e(a.input) + '</textarea></label>' +
      (s.input ? '<div class="row"><button type="button" class="btn link" id="sample">I have nothing to paste right now: use a sample</button></div>' : ''));
    $('#goal').oninput = function () { a.goal = this.value; saveSoon(); side(); };
    $('#input').oninput = function () { a.input = this.value; saveSoon(); };
    if ($('#sample')) $('#sample').onclick = function () { a.input = s.input; a.sample = true; $('#input').value = s.input; save(); nudge('That is a sample from another person\'s work. It works for today. Your own input makes the agent yours.'); };
    forward('Continue', function () {
      if (G.words(a.goal) < 4) return nudge('Write the goal as one full line.', $('#goal'));
      if (G.words(a.input) < 5) return nudge('Paste one real input, or use the sample.', $('#input'));
      if (a.input.length > 9000) return nudge('That input is too long for one message. Use a shorter one, about 1,200 words at most.', $('#input'));
      if (!a.name) a.name = G.clip(a.goal.replace(/^from\s+/i, ''), 34);
      save(); next(a, a.l0 ? 'reads' : 'l0'); });
    stage.lastChild.insertAdjacentHTML('beforeend', backLink(a, 'task')); wireBack();
  };

  /* ---------- step 2 (Level 0): one answer ---------- */
  /* Markdown, made readable. The text is escaped first, so nothing in a reply can run as a page. */
  function md(src) {
    var L = String(src || '').replace(/\r/g, '').split('\n'), out = [], i = 0;
    function inl(t) {
      t = e(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>')
        .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>').replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/&lt;br\s*\/?&gt;/gi, '<br>');
      return t;
    }
    function cells(l) { return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
    var LIST = /^\s*([-*•+]|\d+[.)])\s+/, special = function (l) { return /^\s*(#{1,6}\s|>|```|\|)/.test(l) || LIST.test(l) || /^\s*([-*_])\1{2,}\s*$/.test(l); };
    while (i < L.length) {
      var l = L[i];
      if (!l.trim()) { i++; continue; }
      if (/^\s*```/.test(l)) { var code = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) code.push(L[i++]); i++; out.push('<pre class="code">' + e(code.join('\n')) + '</pre>'); continue; }
      var h = l.match(/^\s*(#{1,6})\s+(.*?)\s*#*\s*$/);
      if (h) { out.push('<h4 class="h' + Math.min(3, h[1].length) + '">' + inl(h[2]) + '</h4>'); i++; continue; }
      if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) {
        var head = cells(l), rows = []; i += 2;
        while (i < L.length && /\|/.test(L[i]) && L[i].trim()) rows.push(cells(L[i++]));
        out.push('<div class="scroll"><table><thead><tr>' + head.map(function (c) { return '<th>' + inl(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inl(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'); continue;
      }
      if (/^\s*>/.test(l)) { var q = []; while (i < L.length && /^\s*>/.test(L[i])) q.push(L[i++].replace(/^\s*>\s?/, '')); out.push('<blockquote>' + q.map(inl).join('<br>') + '</blockquote>'); continue; }
      if (LIST.test(l)) {
        var ol = /^\s*\d+[.)]\s+/.test(l), items = [];
        while (i < L.length && L[i].trim() && (LIST.test(L[i]) || /^\s{2,}\S/.test(L[i]))) { if (LIST.test(L[i])) items.push(L[i].replace(LIST, '')); else items[items.length - 1] += ' ' + L[i].trim(); i++; }
        out.push((ol ? '<ol>' : '<ul>') + items.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + (ol ? '</ol>' : '</ul>')); continue;
      }
      var p = []; while (i < L.length && L[i].trim() && !(p.length && special(L[i]))) p.push(L[i++]);
      out.push('<p>' + p.map(inl).join('<br>') + '</p>');
    }
    return out.join('');
  }
  function workCard(out, id) { return '<div class="work"' + (id ? ' id="' + id + '"' : '') + '><div class="mdv">' + md(out) + '</div><details class="raw"><summary>Show it as plain text</summary><pre>' + e(out) + '</pre></details></div>'; }
  SCREEN.l0 = function () {
    var a = A(), z = a.l0;
    if (!z) {
      show('<h1 class="do">Ask once. No context, no verification.</h1>' +
        '<p class="ctx">This is how most people use an LLM: one message, one answer. Before you press, decide what you expect: <b>would you hand this answer over as it is?</b> You answer on the next screen.</p>' +
        '<details class="msg"><summary>The message it gets: your goal and the input, nothing else</summary><pre>' + e(G.plainPrompt(a, a.input)) + '</pre></details>' +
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
    var a = A(), z = a.l0, y = yesterday(), prev = DB.agents.filter(function (x) { return x.id !== a.id && G.words(x.files) >= 20; }).pop();
    show('<h1 class="do">What did it not know about you?</h1>' +
      (z && z.verdict === 'change' && z.why ? '<p class="said">You said: “' + e(z.why) + '”</p>' : '') +
      '<p class="ctx">It has never met you, your reader or your standards. Write what a new colleague would need on day one to do this task your way. Ten lines is enough.</p>' +
      '<label class="f">My context<span>Who you are, who reads the work, how you judge this task. If you have me.md and told.md from Assignment 2, paste them and add how you judge this task. No files? That is fine: press the outline button and fill it in.</span><textarea class="t tall" id="files" placeholder="' + e(ST.scaffold) + '">' + e(a.files) + '</textarea></label>' +
      '<div class="row">' + (!a.files.trim() ? '<button type="button" class="btn" id="scaf">Give me the outline to fill in</button>' : '') + (y && a.starter !== 'signal' ? '<button type="button" class="btn" id="yest">Add the files I pasted yesterday</button>' : '') + (prev && !a.files.trim() ? '<button type="button" class="btn" id="prev">Use my lines from “' + e(prev.name || 'my other agent') + '”</button>' : '') + '</div>');
    if ($('#prev')) $('#prev').onclick = function () { a.files = String(prev.files).trim() + '\n'; $('#files').value = a.files; save(); side(); this.remove(); nudge('Those are from your other agent. Change the part about how you judge this task.'); $('#files').focus(); };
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
  function tallyOf(a) {
    var runs = a.runs.filter(function (r) { return (r.checks || []).length; }), t = { n: runs.length };
    if (runs.length < 2) return null;
    G.cleanChecks(a.checks).forEach(function (c) { var l = G.checkLabel(c); t[l] = runs.filter(function (r) { return (r.nos || (r.checks || []).filter(function (x) { return x.ok === false; }).map(function (x) { return x.label; })).indexOf(l) >= 0; }).length; });
    return t;
  }
  function checkRows(a, edit, tally) {
    var list = G.cleanChecks(a.checks);
    if (!list.length) return '<p class="small">No verification criteria yet.</p>';
    return '<ul class="cks">' + a.checks.map(function (c, k) { if (list.indexOf(c) < 0) return ''; return '<li class="' + (c.kind === 'rule' ? 'r' : 'l') + '"><i>' + (c.kind === 'rule' ? 'By rule' : 'By judgment') + '</i><span>' + e(G.checkLabel(c)) + (c.by ? ' <em>' + e(c.by) + '</em>' : '') + (tally && tally[G.checkLabel(c)] != null ? ' <em>' + (tally[G.checkLabel(c)] ? 'said no in ' + tally[G.checkLabel(c)] + ' of ' + tally.n + ' runs' : 'never said no in ' + plural(tally.n, 'run')) + '</em>' : '') + '</span>' + (edit ? '<b class="acts">' + (c.kind === 'rule' && c.type === 'quotes' ? '' : '<button type="button" class="btn link ed" data-ed="' + k + '">Change</button>') + '<button type="button" class="x" data-rm="' + k + '" aria-label="Remove this criterion">×</button></b>' : '') + '</li>'; }).join('') + '</ul>';
  }
  SCREEN.checks = function () {
    var a = A(), z = a.l0, s = starter(a), R = G.RULES;
    show('<h1 class="do">How will it know the work is good?</h1>' +
      (z && z.verdict === 'change' && z.why ? '<p class="said">You said: “' + e(z.why) + '” What would have caught that?</p>' : '') +
      '<p class="ctx">These are your <b>verification criteria</b>. Two kinds, the same two as yesterday. <b class="amber">By rule</b>: something code can answer the same way every time. <b class="violet">By judgment</b>: a yes or no question that a second chat answers. Write at least one. Most tasks need both.</p>' +
      '<div id="list">' + checkRows(a, true) + '</div>' +
      '<div class="add r"><b>Verify by rule</b><div class="row"><select class="t" id="rt">' + Object.keys(R).map(function (t) { return '<option value="' + t + '"' + (s.rule && s.rule.type === t ? ' selected' : '') + '>' + e({ max_words: 'At most … words', max_lines: 'At most … lines', starts: 'It starts with one of …', has: 'It has the words …', not: 'It does not have the words …', quotes: 'What it quotes is in my files or the input' }[t]) + '</option>'; }).join('') + '</select><input class="t" id="rv" maxlength="80"><button type="button" class="btn" id="radd">Add</button></div></div>' +
      '<div class="add l"><b>Verify by judgment: a question for a second chat</b><span class="small">One thing per question. Ask it so a plain yes means the work is good: “Is every date one I control?”, not “Does it avoid dates I do not control?”</span><div class="row"><input class="t" id="q" maxlength="200" placeholder="' + e(s.q ? 'For example: ' + s.q : 'Does it …?') + '"><button type="button" class="btn" id="qadd">Add</button></div>' +
      '<div class="row"><button type="button" class="btn link" id="sug">Stuck? Ask the LLM for three questions, then delete what is not how you judge</button></div><div id="hand"></div><p class="small" id="stat"></p></div>');
    function rvSync() { var t = $('#rt').value; $('#rv').hidden = t === 'quotes'; $('#rv').placeholder = R[t].hint; $('#rv').type = R[t].num ? 'number' : 'text'; if (s.rule && s.rule.type === t && !$('#rv').value) $('#rv').value = s.rule.value; }
    function redraw() { $('#list').innerHTML = checkRows(a, true); [].forEach.call(stage.querySelectorAll('[data-rm]'), function (b) { b.onclick = function () { a.checks.splice(+b.getAttribute('data-rm'), 1); save(); redraw(); side(); }; });
      [].forEach.call(stage.querySelectorAll('[data-ed]'), function (b) { b.onclick = function () {
        var c = a.checks[+b.getAttribute('data-ed')], li = b.parentNode.parentNode, sp = li.querySelector('span'), inp = document.createElement('input');
        inp.className = 't'; inp.maxLength = 200; inp.value = c.kind === 'rule' ? c.value : c.q; inp.setAttribute('aria-label', 'Change this criterion'); sp.replaceWith(inp); b.remove(); inp.focus();
        var saved = false;
        inp.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); inp.onblur(); } };
        inp.onchange = inp.onblur = function () { if (saved) return; saved = true; var v = inp.value.trim(); if (c.kind === 'rule') { if (G.ruleOk({ kind: 'rule', type: c.type, value: v })) c.value = v; } else if (G.words(v) >= 3) { c.q = /\?$/.test(v) ? v : v + '?'; } save(); redraw(); };
      }; });
      side(); }
    $('#rt').onchange = function () { $('#rv').value = ''; rvSync(); }; rvSync(); redraw();
    $('#radd').onclick = function () { var c = { kind: 'rule', type: $('#rt').value, value: $('#rv').value.trim() }; if (!G.ruleOk(c)) { nudge(c.type === 'max_words' ? 'Type a number.' : 'A rule needs words or numbers. For a shape, such as a table, verify by judgment.'); return shake($('#rv')); } var opp = { has: 'not', not: 'has' }[c.type], clash = opp && a.checks.some(function (x) { return x.kind === 'rule' && x.type === opp && G.norm(x.value) === G.norm(c.value); });
      a.checks.push(c); $('#rv').value = ''; save(); redraw(); nudge(clash ? 'That is the opposite of a rule you already have. No work can pass both: remove one.' : ''); };
    function addQ() { var q = $('#q').value.trim(); if (G.words(q) < 3) return shake($('#q')); a.checks.push({ kind: 'llm', q: /\?$/.test(q) ? q : q + '?' }); $('#q').value = ''; save(); redraw(); nudge(''); }
    $('#qadd').onclick = addQ; $('#q').onkeydown = function (ev) { if (ev.key === 'Enter') addQ(); };
    $('#sug').onclick = function () {
      var b = this; b.disabled = true; $('#stat').textContent = byKey() ? 'Asking …' : '';
      once('Paste this into a new chat.', G.suggestPrompt(a, a.input, z && z.verdict === 'change' ? z.why : ''), function (t) { $('#stat').textContent = t; }).then(function (text) {
        var qs = G.parseSuggest(text); b.disabled = false; $('#stat').textContent = qs.length ? 'It suggested ' + qs.length + '. Delete any that could never say no: a criterion that only repeats your own lines verifies nothing.' : 'It did not answer in the shape asked for. Write your own, or ask again.';
        qs.forEach(function (q) { a.checks.push({ kind: 'llm', q: q, by: 'suggested' }); }); save(); redraw();
      }, function (err) { b.disabled = false; $('#stat').textContent = err.message; });
    };
    var row = forward('Continue', function () {
      var n = G.cleanChecks(a.checks).length;
      if (!n) return nudge('Add at least one criterion. Without one, nothing can say the work is done.');
      if (n > 6) return nudge('That is a lot to pass in three tries. Keep the six that matter most.');
      save(); reached(4); next(a, 'stops'); });
    row.insertAdjacentHTML('beforeend', backLink(a, 'reads')); wireBack();
  };

  /* ---------- step 5: stops (and one tool) ---------- */
  SCREEN.stops = function () {
    var a = A();
    show('<h1 class="do">When does it stop?</h1>' +
      '<p class="ctx">A loop with no limit can run all night. This is the <b>stop condition</b>. Yours has three parts, the same three as yesterday. Guess first: <b>which one will your first run end on?</b></p>' +
      '<div class="nums guess" id="gs">' + ['D', 'T', 'M'].map(function (g) { return '<button type="button" class="' + (a.guess === g ? 'on' : '') + '" data-g="' + g + '">My guess: ' + g + '</button>'; }).join('') + '</div>' +
      '<div class="stops"><div class="stop d"><i>D</i><div><b>Done</b><span>The work passes verification: every criterion says yes.</span></div></div>' +
      '<div class="stop t"><i>T</i><div><b>Tries used</b><span>The limit on iterations. It stops after this many tries, passed or not.</span><div class="nums" id="nums">' + [2, 3, 5].map(function (n) { return '<button type="button" class="' + (a.tries === n ? 'on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="stop m"><i>M</i><div><b>It asks me</b><span>Human in the loop. When it would have to guess something only you know, it asks and stops.</span></div></div></div>' +
      '<details class="fold tools"' + (a.tools.date || a.tools.brain ? ' open' : '') + '><summary>Give it one thing it can ask for (you can skip this)</summary><div class="in"><p class="small">So far it only has what you pasted. A tool is something it can ask the loop to fetch. It asks only when the job needs it, so on many runs it will not. Watch the record: who decides to use it, you or the LLM?</p>' +
      '<label class="tick"><input type="checkbox" id="td"' + (a.tools.date ? ' checked' : '') + '> <span><b>Today\'s date.</b> An LLM does not know what day it is.</span></label>' +
      '<label class="tick"><input type="checkbox" id="tb"' + (a.tools.brain ? ' checked' : '') + '> <span><b>A search of the 100x lecture notes.</b> The 100x brain, for tasks about what we covered.</span></label></div></details>');
    [].forEach.call(stage.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { a.tries = +b.getAttribute('data-n'); save(); [].forEach.call(stage.querySelectorAll('[data-n]'), function (x) { x.classList.toggle('on', x === b); }); side(); }; });
    [].forEach.call(stage.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { a.guess = b.getAttribute('data-g'); save(); [].forEach.call(stage.querySelectorAll('[data-g]'), function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#td').onchange = function () { a.tools.date = this.checked; save(); }; $('#tb').onchange = function () { a.tools.brain = this.checked; save(); };
    var row = forward('Continue', function () { save(); next(a, 'page'); });
    row.insertAdjacentHTML('beforeend', backLink(a, 'checks')); wireBack();
  };

  /* ---------- the page, then the run ---------- */
  function pageCard(a, edit) {
    var rows = [['Goal', e(a.goal), 'goal'], ['Context', 'my files (' + plural(G.words(a.files), 'word') + '), gaps.md (' + plural(gapLines(a), 'line') + '), one input', 'reads'],
      ['Verification', checkRows(a, false, edit ? tallyOf(a) : null), 'checks'], ['Stop condition', 'done · ' + a.tries + ' tries used · it asks me' + (a.tools.date || a.tools.brain ? '<br><span class="small">Can ask for: ' + [a.tools.date ? 'today\'s date' : '', a.tools.brain ? 'the 100x brain' : ''].filter(Boolean).join(', ') + '</span>' : ''), 'stops'],
      ['Self-improving', 'what was missing goes into gaps.md, or becomes a criterion', '']];
    return '<div class="map pagecard">' + rows.map(function (r) { return '<div><i>' + r[0] + '</i><span>' + r[1] + '</span>' + (edit && r[2] ? '<button type="button" class="btn link" data-edit="' + r[2] + '">Edit</button>' : '<b></b>') + '</div>'; }).join('') + '</div>';
  }
  function wireEdit(ret) { [].forEach.call(stage.querySelectorAll('[data-edit]'), function (b) { b.onclick = function () { var a = A(); a.ret = ret; go(b.getAttribute('data-edit')); }; }); }
  SCREEN.page = function () {
    var a = A();
    show('<h1 class="do">This is your agent. Name it and run it.</h1>' +
      '<p class="ctx">An agent is an LLM plus a harness, running in a loop. The loop is a goal, verification criteria and a stop condition. The harness is the context it reads and the tools it can ask for. ' + (a.guess ? 'You guessed it will stop on <b>' + a.guess + '</b>. Run it and see.' : 'Run it and see where it stops.') + '</p>' +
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
    show('<h1 class="do" id="rh">Reading your files …</h1><p class="ctx" id="rsub">' + (auto ? 'Nobody in between. Watch the record, on the right or further down on a phone: every step it takes is written down.' : 'You carry each message. The page writes it and reads each reply. The record keeps every step: it is on the right, or further down on a phone.') + '</p>' +
      '<div id="live"></div><div id="hand"></div><p class="small" id="stat"></p>');
    reached(a.runs.length ? 9 : 5); if (a.runs.length) reached(5);
    function stat(t) { var s = $('#stat'); if (s) s.textContent = t; }
    function live(out, checks) {
      var el = $('#live'); if (!el) return;
      el.innerHTML = (out ? '<p class="small">Try ' + CUR.t + ': the work</p>' + workCard(out) : '') + (checks ? chips(checks) : '');
    }
    var MS = [];
    function say0(m) {
        CUR.box = m.chat === 'do' ? 'does' : 'checks'; side();
        if (!auto) return hand(m.chat === 'check' ? 'Verification for try ' + m.t + '. Paste this into a second chat. Open a new one every time.' : m.fresh ? 'Try ' + m.t + '. Paste this into a new chat.' + (m.t > 1 ? ' It carries the last try and the reason.' : '') : 'Paste this into the same chat, the one that just asked for it.', m.prompt).then(function (text) { return text; });
        if (m.chat === 'check') return send([{ role: 'user', content: m.prompt }], stat);
        if (m.fresh) chat = [];
        chat.push({ role: 'user', content: m.prompt });
        return send(chat.slice(), stat).then(function (text) { chat.push({ role: 'assistant', content: text }); return text; });
    }
    G.run(a, input, {
      who: auto ? 'with a Groq key, the LLM is ' + MODEL : 'by hand, in a chat I chose',
      log: function (line, rec) { if (my === RUN) { REC = rec.slice(); side(); } },
      tool: tool,
      on: function (ev) {
        if (my !== RUN) return;
        var h = $('#rh');
        if (ev.type === 'try') { CUR.t = ev.t; CUR.back = ev.t > 1; if (h) h.textContent = ev.t === 1 ? 'Try 1 of ' + a.tries + '. It is doing the job.' : 'Try ' + ev.t + ' of ' + a.tries + '. It goes again, with the reason.'; }
        if (ev.type === 'box') CUR.box = ev.box;
        if (ev.type === 'tool') { if (h) h.textContent = 'It asked for something. The LLM decided that.'; }
        if (ev.type === 'work') { live(ev.out); if (h) h.textContent = 'Try ' + ev.t + ' of ' + a.tries + '. Now the verification.'; }
        if (ev.type === 'rules') live(last(ev), ev.checks);
        if (ev.type === 'verdict') { CUR.box = ev.pass || !ev.more ? 'stops' : 'checks'; live(ev.out, ev.checks); side(); return pause(ev.pass || !ev.more ? 500 : 1400); }
        side(); return pause(ev.type === 'try' ? 300 : 0);
        function last(v) { var w = $('#live .work .raw pre'); return w ? w.textContent : ''; }
      },
      alone: !auto,
      say: function (m) { return Promise.resolve(say0(m)).then(function (text) { MS.push({ to: (m.chat === 'check' ? 'the second chat, verification for try ' : 'the first chat, try ') + m.t, prompt: m.prompt, reply: text }); return text; }); }
    }).then(function (res) {
      if (my !== RUN) return;
      CUR.live = false;
      a.runs.push({ at: G.today(), input: input, msgs: MS, nos: res.nos || [], stop: res.stop, tries: res.tries, chats: res.chats, ms: Date.now() - t0, out: res.out, checks: res.checks, question: res.question, record: res.record, tools: res.tools, mode: auto ? 'key' : 'hand', verdict: '', why: '', mine: '', added: null });
      if (a.runs.length > 40) a.runs = a.runs.slice(-40);
      a.runs.slice(0, -3).forEach(function (x) { delete x.msgs; });   /* the full messages are kept for the last three runs only */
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
    return '<ul class="res">' + checks.map(function (c) { var cls = c.ok == null ? 'wait' : c.ok ? 'ok ' + (c.kind === 'rule' ? 'r' : 'l') : 'no ' + (c.kind === 'rule' ? 'r' : 'l');
      return '<li><span class="chip ' + cls + '">' + (c.kind === 'rule' ? 'by rule' : 'by judgment') + ': ' + (c.ok == null ? '…' : c.ok ? (c.kind === 'rule' ? 'pass' : 'yes') : (c.kind === 'rule' ? 'fail' : 'no')) + '</span><span>' + e(c.label) + ((c.ok === false || c.kind !== 'rule') && c.why ? '<em>' + e(c.why) + '</em>' : '') + '</span></li>'; }).join('') + '</ul>';
  }

  function msgsHtml(r) {
    if (!r.msgs || !r.msgs.length) return '';
    return '<details class="msg"><summary>Every message it sent, and what came back (' + r.msgs.length + ')</summary>' + r.msgs.map(function (m, k) { return '<p class="small"><b>' + (k + 1) + '. To ' + e(m.to) + '</b></p><pre>' + e(m.prompt) + '</pre><p class="small"><b>What came back</b></p><pre>' + e(m.reply) + '</pre>'; }).join('') + '</details>';
  }
  function guessLine(a, r) { return a.guess && a.runs.length === 1 ? '<p class="small">You guessed <b>' + a.guess + '</b>. It stopped on <b>' + r.stop + '</b>.' + (a.guess === r.stop ? ' You know your verification.' : r.stop === 'D' && r.tries === 1 ? ' It passed on the first try. Is the work that good, or can your criteria not say no?' : '') + '</p>' : ''; }
  /* ---------- it stopped: now you judge ---------- */
  var STOP = { D: ['Done', 'The work passed verification.'], T: ['Tries used', 'It used every try and stopped. The limit did its job: it did not keep spending.'], M: ['It asked you', 'Human in the loop. It would have had to guess, so it stopped and asked.'] };
  SCREEN.stopped = function () {
    var a = A(), r = a.runs[a.runs.length - 1];
    if (!r) return go('page');
    var head = '<div class="big ' + r.stop + '"><i>' + r.stop + '</i><p><b>' + STOP[r.stop][0] + '</b>' + STOP[r.stop][1] + '</p></div>' +
      '<div class="stats"><span><b>' + r.tries + '</b>' + (r.tries === 1 ? 'try' : 'tries') + '</span><span><b>' + r.chats + '</b>' + (r.mode === 'hand' ? (r.chats === 1 ? 'message you carried' : 'messages you carried') : (r.chats === 1 ? 'message' : 'messages')) + '</span><span><b>' + (r.ms < 90000 ? Math.max(1, Math.round(r.ms / 1000)) + ' s' : Math.round(r.ms / 60000) + ' min') + '</b>' + (r.mode === 'hand' ? 'of you' : 'without you') + '</span></div>';
    if (r.stop === 'M') {
      show('<h1>It stopped to ask you.</h1>' + head + '<p class="said">It asked: “' + e(r.question) + '”</p>' +
        '<p class="ctx">This is the third part of the stop condition doing its job. Answer it and it runs again. First decide: is your answer true only for this input, or every time?</p>' +
        (r.out ? '<details class="msg"><summary>The work from the try before it asked (it did not pass)</summary>' + workCard(r.out) + chips(r.checks) + '</details>' : '') +
        guessLine(a, r) + msgsHtml(r) + '<label class="f">Your answer, in one line<input class="t" id="ans" maxlength="300"></label>' +
        '<div class="opts two"><button type="button" class="opt on" data-k="once"><b>Only this time</b><span>A fact about this input: a date, a number, a name. It goes with this run and is not kept.</span></button>' +
        '<button type="button" class="opt" data-k="keep"><b>Every time</b><span>How I work or how I judge. It becomes a line in gaps.md and every run reads it.</span></button></div>');
      var keepIt = false;
      [].forEach.call(stage.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { keepIt = b.getAttribute('data-k') === 'keep'; [].forEach.call(stage.querySelectorAll('[data-k]'), function (x) { x.classList.toggle('on', x === b); }); }; });
      var mrow = forward('Answer and run again', function () {
        var v = $('#ans').value.trim(); if (G.words(v) < 1) return nudge('Type your answer first.', $('#ans'));
        r.verdict = '';
        if (keepIt) { a.gaps = G.addGap(a, 'It asked: "' + r.question + '" My answer: ' + v); r.added = { gap: 'its question, and my answer', check: '' }; reached(8); } else r.added = null;
        save(); reached(7); startRun(keepIt ? r.input : r.input + '\n\nYou asked me: "' + r.question + '" My answer: ' + v); });
      mrow.insertAdjacentHTML('beforeend', '<button type="button" class="btn link" id="mskip">Is the question about a criterion that is wrong? Do not answer: go and change it</button>');
      $('#mskip').onclick = function () { go('desk'); };
      return;
    }
    var passed = r.stop === 'D';
    show('<h1 class="do">It stopped. Now you judge it.</h1>' + head +
      '<p class="small">The work' + (passed ? '' : ', as it stood on the last try') + '</p>' + workCard(r.out, 'out') + '<div class="row"><button type="button" class="btn" id="cp">Copy the work</button><span class="small" id="cpd"></span></div>' + chips(r.checks) + guessLine(a, r) + msgsHtml(r) +
      (r.tools && r.tools.length ? '<p class="small">It asked for ' + r.tools.map(function (t) { return t.name === 'date' ? 'today\'s date' : 'the 100x brain ("' + e(t.arg) + '")'; }).join(', ') + '. The LLM decided to ask. Look at the record.</p>' : '') +
      '<h2 class="sec">Would you use this as it is?</h2><p class="small">No verification can do this part. Only you know what you would hand over.</p>' +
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
      '<div class="row"><span class="nudge" id="nudge"></span></div>' +
      (a.runs.length >= 2 ? '<div class="card fin"><h2>Or stop here for today.</h2><p class="small">You have run it ' + a.runs.length + ' times. More runs on the same day teach you less than five real inputs this week. See what you built, why each part was needed, and what to do next.</p><div class="row"><button type="button" class="btn go" id="fin">See what I built, and what comes next</button><button type="button" class="btn link" id="todesk">Go to my agent</button></div></div>'
        : '<div class="row"><button type="button" class="btn link" id="fin">Finish for today: see what I built</button><button type="button" class="btn link" id="todesk">Go to my agent</button></div>');
  }
  function wireAgain(a, r) {
    $('#same').onclick = function () { startRun(r.input); };
    $('#newi').onclick = function () { var v = $('#ni').value.trim(); if (G.words(v) < 5) return nudge('Paste a new input first.', $('#ni')); if (v.length > 9000) return nudge('That input is too long for one message. About 1,200 words at most.', $('#ni')); startRun(v); };
    $('#todesk').onclick = function () { go('desk'); };
    $('#fin').onclick = function () { go('done'); };
  }
  SCREEN.back = function () {
    var a = A(), r = a.runs[a.runs.length - 1];
    if (!r) return go('page');
    var passed = r.stop === 'D';
    if (r.verdict === 'use') {
      show('<h1>It did this one the way you would.</h1>' +
        '<p class="ctx">' + (passed ? 'Verification said done and you agreed.' : 'It did not pass verification and you would still use it. Then one criterion is stricter than you are: change it on your agent\'s page.') + ' One run is one run. An agent you can trust is one that keeps being right on inputs it has not seen.</p>' +
        '<div class="sat">' + scoreLine(a).replace(/<\/?b>/g, '') + ' ' + dots(a) + '</div>' + againBox(a, r));
      wireAgain(a, r); return;
    }
    if (r.added) {
      show((r.added.gap || r.added.check ? '<h1>Written back.</h1><p class="ctx">The next run reads it. That is all "it improves itself" means here: it proposed, you decided, and the file changed.</p>' : '<h1>Nothing written back.</h1><p class="ctx">You dropped what it proposed. That is a decision too: a wrong line in your context is worse than no line.</p>') +
        '<div class="gapline">' + (r.added.gap ? 'gaps.md  + ' + e(r.added.gap) + '\n' : '') + (r.added.check ? 'verification  + ' + e(r.added.check) : '') + (!r.added.gap && !r.added.check ? 'Nothing kept this time.' : '') + '</div>' + againBox(a, r));
      wireAgain(a, r); return;
    }
    show('<h1 class="do">Ask it what was missing.</h1>' +
      '<p class="said">You said: “' + e(r.why) + '”</p>' +
      '<p class="ctx">' + (passed ? '<b>It passed verification and you would still change it.</b> Same as yesterday: the criteria could not see what only you knew. ' : 'It did not pass verification either. Look at which criterion said no below. Is that your reason too? If one said no to work you think is right, or two pull against each other, the criterion is what is wrong: change it, do not add more. ') +
      'There are two reasons work comes out wrong. It <b class="green">did not know something</b>: that is a line for gaps.md. Or <b class="violet">nobody verified it</b>: that is a new criterion. Which one is this? Tap your guess, then ask.</p>' +
      '<div class="nums guess" id="gw">' + [['gap', 'It did not know'], ['check', 'Nobody verified it']].map(function (g) { return '<button type="button" class="' + (r.guess === g[0] ? 'on' : '') + '" data-w="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>' +
      (passed ? '' : '<p class="small">On the last try:</p>' + chips(r.checks) + '<div class="row"><button type="button" class="btn" data-edit="checks">Change a criterion</button></div>') +
      '<div id="props"></div><div id="hand"></div><p class="small" id="stat"></p>');
    [].forEach.call(stage.querySelectorAll('[data-w]'), function (b) { b.onclick = function () { r.guess = b.getAttribute('data-w'); save(); [].forEach.call(stage.querySelectorAll('[data-w]'), function (x) { x.classList.toggle('on', x === b); }); }; });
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
      row.remove(); if ($('#gw')) $('#gw').remove();
      $('#props').innerHTML = (r.guess && !own ? '<p class="small">You guessed: <b>' + (r.guess === 'gap' ? 'it did not know' : 'nobody verified it') + '</b>. It says: <b>' + (p.gap && p.check ? 'both' : p.gap ? 'it did not know' : 'nobody verified it') + '</b>.</p>' : '') + '<p class="small">' + (own ? 'Write one, or both.' : 'It proposed this. You decide. Change the words until they are yours, or untick what you do not want.') + '</p>' +
        '<label class="prop g"><input type="checkbox" id="kg"' + (p.gap || own ? ' checked' : '') + '><span><i>A line for gaps.md · it did not know</i><textarea class="t short" id="pg2" maxlength="400" placeholder="I …">' + e(p.gap) + '</textarea></span></label>' +
        '<label class="prop l"><input type="checkbox" id="kc"><span><i>A new criterion, by judgment · nobody verified it · not ticked until you decide</i><textarea class="t short" id="pc2" maxlength="300" placeholder="Does it …?">' + e(p.check) + '</textarea></span></label>' +
        '<p class="small"><b>Read both before you keep them.</b> Does the gaps line say what you meant, or the opposite? A criterion runs on <b>every</b> input from now on: if a yes would only be right for this one input, leave it unticked or reword it.</p>';
      forward('Keep what is ticked', function () {
        var g = $('#kg').checked ? $('#pg2').value.replace(/\s+/g, ' ').trim() : '', c = $('#kc').checked ? $('#pc2').value.replace(/\s+/g, ' ').trim() : '';
        if ($('#kg').checked && G.words(g) < 3) return nudge('The line for gaps.md is empty. Write it, or untick it.', $('#pg2'));
        if ($('#kc').checked && G.words(c) < 3) return nudge('The criterion is empty. Write it, or untick it.', $('#pc2'));
        if (g) a.gaps = G.addGap(a, g);
        if (c) a.checks.push({ kind: 'llm', q: /\?$/.test(c) ? c : c + '?', by: 'from run ' + a.runs.length });
        r.added = { gap: g, check: c }; save(); if (g || c) reached(8); cap('agent_back', { gap: !!g, check: !!c, own: !!own }); render(); });
    }
  };


  /* ---------- this week: five real inputs ---------- */
  function judgedInputs(a) { var seen = {}, out = []; a.runs.forEach(function (r) { var k = String(r.input).split('\n\nYou asked me: "')[0]; if ((r.verdict === 'use' || r.verdict === 'change') && !seen[k]) { seen[k] = 1; out.push(r); } }); return out; }
  function weekCard(a) {
    var j = judgedInputs(a), use = j.filter(function (r) { return r.verdict === 'use'; }).length, n = Math.min(5, j.length);
    return '<div class="card week"><h2>This week: five real inputs</h2><p class="small">One run proves little. Run it on five different inputs from your real work and judge each one. Aim for four of five used as they are.</p>' +
      '<div class="five">' + [0, 1, 2, 3, 4].map(function (k) { return '<i class="' + (j[k] ? j[k].verdict : '') + '"></i>'; }).join('') + '<span><b>' + n + ' of 5</b> judged' + (j.length ? ', ' + use + ' used as ' + (use === 1 ? 'it is' : 'they are') : '') + '</span></div>' +
      (j.length >= 5 ? '<p class="small"><b>' + (use >= 4 ? 'It does this kind of input the way you would. Use it, and keep judging one run in five.' : 'Not there yet. Read the runs you changed: what line or what criterion would have caught each one?') + '</b></p>' : '') +
      '<div class="row"><button type="button" class="btn link" id="tofin">What I built, why, and what comes next</button></div></div>';
  }
  /* the old inputs, again, without me: does a change break what used to work? Nothing is saved. */
  function recheck(a) {
    var seen = {}, ins = [], b = $('#rk'), st = $('#rks'), tb = $('#rkt'), rows = [];
    a.runs.slice().reverse().forEach(function (r) { var k = String(r.input).split('\n\nYou asked me: "')[0]; if (!seen[k] && ins.length < 5) { seen[k] = 1; ins.push({ input: k, was: r }); } });
    b.disabled = true; tb.innerHTML = '';
    function say(t) { if (t) st.textContent = t; }
    function draw() {
      tb.innerHTML = rows.map(function (x) { var w = x.was, n = x.now, same = w.stop === n.stop;
        return '<details class="msg"><summary><span class="chip ' + (n.stop === 'D' ? 'dn' : n.stop === 'T' ? 'ok r' : 'you') + '">' + n.stop + '</span> now, in ' + plural(n.tries, 'try') + ' · before: ' + w.stop + (w.verdict === 'use' ? ', used as it is' : w.verdict === 'change' ? ', changed' : '') + (same ? '' : ' · <b>different</b>') + ' · ' + e(G.clip(x.input, 40)) + '</summary><pre>' + e(n.record.join('\n')) + (n.question ? '\n\nIt asked: ' + e(n.question) : '') + '</pre>' + (n.out ? '<p class="small"><b>The work</b></p>' + workCard(n.out) : '') + '</details>'; }).join('');
    }
    function one(i) {
      if (i >= ins.length) return Promise.resolve();
      st.textContent = 'Running ' + (i + 1) + ' of ' + ins.length + ' …'; var chat = [];
      return G.run(a, ins[i].input, { tool: tool, say: function (m) {
        if (m.chat === 'check') return send([{ role: 'user', content: m.prompt }], say);
        if (m.fresh) chat = [];
        chat.push({ role: 'user', content: m.prompt });
        return send(chat.slice(), say).then(function (text) { chat.push({ role: 'assistant', content: text }); return text; });
      } }).then(function (res) { rows.push({ input: ins[i].input, was: ins[i].was, now: res }); draw(); return one(i + 1); });
    }
    one(0).then(function () { b.disabled = false; var d = rows.filter(function (x) { return x.now.stop === 'D'; }).length, ch = rows.filter(function (x) { return x.now.stop !== x.was.stop; }).length;
      st.textContent = d + ' of ' + rows.length + ' stop on Done now. ' + (ch ? ch + ' stopped differently from before: open ' + (ch === 1 ? 'it' : 'them') + ' and read why.' : 'Each one stopped the way it did before.'); cap('agent_recheck', { n: rows.length, d: d, changed: ch });
    }, function (err) { b.disabled = false; st.textContent = err.message; });
  }

  /* ---------- the end: what you built, why each part was needed, what comes next ---------- */
  function recap(a) {
    var s = G.score(a.runs), ck = G.cleanChecks(a.checks), nr = ck.filter(function (c) { return c.kind === 'rule'; }).length, nl = ck.length - nr, tl = tallyOf(a);
    var st = {}; ['D', 'T', 'M'].forEach(function (k) { st[k] = a.runs.filter(function (r) { return r.stop === k; }).length; });
    var again = a.runs.filter(function (r) { return r.tries > 1; }).length, never = tl ? ck.filter(function (c) { return tl[G.checkLabel(c)] === 0; }).length : 0;
    var passedChanged = a.runs.filter(function (r) { return r.stop === 'D' && r.verdict === 'change'; }).length, failedUsed = a.runs.filter(function (r) { return r.stop === 'T' && r.verdict === 'use'; }).length;
    var fb = -1; a.runs.forEach(function (r, k) { if (fb < 0 && r.added && (r.added.gap || r.added.check)) fb = k; });
    var before = fb >= 0 ? G.score(a.runs.slice(0, fb + 1)) : null, after = fb >= 0 ? G.score(a.runs.slice(fb + 1)) : null;
    var added = a.checks.filter(function (c) { return c.by && /^from run/.test(c.by); }).length, used = a.runs.filter(function (r) { return r.tools && r.tools.length; }).length;
    var hand = a.runs.filter(function (r) { return r.mode === 'hand'; }), carried = hand.reduce(function (x, r) { return x + r.chats; }, 0);
    var secs = a.runs.filter(function (r) { return r.mode === 'key'; }).map(function (r) { return r.ms; }), avg = secs.length ? Math.round(secs.reduce(function (x, y) { return x + y; }, 0) / secs.length / 1000) : 0;
    var steps = [
      { did: 'You asked once, with nothing.', yours: a.l0 ? (a.l0.verdict === 'use' ? 'You said it was good enough.' : 'You said: “' + a.l0.why + '”') : 'One message, one reply.',
        why: 'This is how most people use an LLM, and it is the thing to beat. What was wrong with that answer told you what to write next. Without it you would be fixing problems you had not seen.' },
      { did: 'You gave it context.', yours: plural(G.words(a.files), 'word') + ' about you, your reader and how you judge this task.',
        why: 'An LLM knows only what is put in front of it. Your lines are the reason the work sounds like you and not like anyone. This is the cheapest way to make it better.' },
      { did: 'You wrote the verification criteria.', yours: (nr ? nr + ' by rule' : '') + (nr && nl ? ' and ' : '') + (nl ? nl + ' by judgment' : '') + (ck.length ? '. ' : 'None yet. ') + (tl ? (never ? never + ' of them never said no.' : 'Every one of them said no at least once.') : ''),
        why: 'Without verification, nothing tells the loop to go again: you are back to one answer. A rule verifies what code can count. A second chat verifies what needs judgment. A criterion that never says no verifies nothing.' },
      { did: 'You set the stop condition.', yours: 'Done ' + st.D + ' · tries used ' + st.T + ' · it asked you ' + st.M + (a.guess ? '. Your guess for the first run was ' + a.guess + ', and it stopped on ' + a.runs[0].stop + '.' : '.'),
        why: 'A loop with no way out keeps going and keeps spending. Done ends it when verification passes. The limit on tries ends it when it cannot. Asking you, the human in the loop, ends it when it would have to guess.' },
      { did: 'You ran it and read the record.', yours: plural(a.runs.length, 'run') + (again ? ', ' + again + ' of them went again with a reason' : ', none had to go again') + (carried ? '. You carried ' + plural(carried, 'message') + ' by hand' : '') + (avg ? '. About ' + avg + ' s a run without you' : '') + '.',
        why: again ? 'Between two tries one thing changed: the reason verification gave. That is the loop. The record is how you know what it did when you were not looking.' : 'Every run passed on the first try, so no reason ever went back in. That is the loop you have not seen yet: make one criterion strict and watch try 2.' },
      { did: 'You judged the work yourself.', yours: s.judged ? 'You would use ' + s.use + ' of ' + plural(s.judged, 'run') + ' as ' + (s.use === 1 ? 'it is' : 'they are') + '.' + (passedChanged ? ' ' + passedChanged + ' passed verification and you still changed ' + (passedChanged === 1 ? 'it' : 'them') + '.' : '') + (failedUsed ? ' ' + failedUsed + ' did not pass and you used ' + (failedUsed === 1 ? 'it' : 'them') + ' anyway.' : '') : 'Not yet. Judge a run to get your score.',
        why: 'Passing verification and you using the work are two different numbers. The second one is the score. When they disagree, a criterion is missing or a criterion is wrong.' },
      { did: 'It improved itself, and you decided how.', yours: plural(gapLines(a), 'line') + ' in gaps.md, ' + added + (added === 1 ? ' criterion' : ' criteria') + ' added after a run.' + (before && after && after.judged ? ' Before your first fix: ' + before.use + ' of ' + before.judged + ' used. After it: ' + after.use + ' of ' + after.judged + '.' : ''),
        why: 'This is the self-improving part: you judged, it proposed, you decided, and a file changed. A fix can also make it worse, so the score after a change is what tells you.' }];
    if (a.tools.date || a.tools.brain) steps.splice(4, 0, { did: 'You gave it something it can ask for.', yours: used ? 'It asked for a tool in ' + plural(used, 'run') + '.' : 'It has not asked for it yet.',
      why: 'You gave it the option. The LLM decided when. That one decision, made by the LLM and carried out by the loop, is what people mean by tool use.' });
    var j = judgedInputs(a).length;
    return { s: s, steps: steps,
      sum: 'You took one task from your job and, in ' + plural(a.runs.length, 'run') + ', turned one answer into an agent: it reads your context, does the work, verifies it, stops, asks you, and takes your corrections. Read this once. It is the whole lecture, in what you just did.',
      ladder: [['One answer', 'A chat. One try, nobody verifies.'], ['It shows every step', 'A record you can read. Now you can trust it or find where it went wrong.'], ['It verifies and goes again', 'The reason for a no goes back in. That is the loop.'],
        ['It can ask for something', 'A tool. The LLM decides when to use it.'], ['It has a stop condition', 'Done, tries used, or it asks you.'], ['It improves itself', 'gaps.md and new criteria. The next run starts better.']],
      agent: 'Agent = LLM + harness, in a loop. A loop = a goal, verification criteria and a stop condition. The harness is everything around the LLM: the context it reads, the tools it can ask for, and gaps.md, which remembers what it got wrong. The LLM never changed today. Everything you built is around it.',
      know: [['An agent is not a smarter LLM. ', 'It is the same LLM with a harness around it, running in a loop. You built the harness and the loop today.'],
        ['You improve it by changing its context and its verification. ', 'Not by asking harder, and not by adding more and more rules.'],
        ['Verification is where your time goes. ', 'Write a criterion that can say no. Loosen or remove one that is wrong. Both make the agent better.'],
        ['Two parts stay yours. ', 'Defining the goal and the verification, and judging the result. Everything in between is carrying text, and a program does that.']],
      next: [['This week: five real inputs.', (j >= 5 ? 'Done: ' : j + ' of 5 so far. ') + 'Each time the task comes up at work, open this page, paste the input and run it. Judge every run.'],
        ['When you would change the work, say why.', 'Keep one line for gaps.md or one criterion. If a criterion said no to good work, change it: do not add another.'],
        ['Watch one number: used as it is.', 'Aim for four of five. If it goes down after a change, undo the change.'],
        ['When gaps.md passes ten lines, rewrite it.', 'Turn the lines into a short list of how you judge, and delete what was only true once.'],
        ['Take it to where you work.', 'On your agent\'s page: copy it as project instructions for ChatGPT, Claude or Gemini, or download the files' + (byKey() ? ', or run agent.mjs in a terminal.' : '.')],
        ['Then build a second agent.', 'Pick the next task you do every week. The second one takes ten minutes, because your lines about you carry over. You can also build it in a chat: the Build Your Agent Coach skill is on your agent\'s page, under “Use it without this page”.'],
        ['Bring it on Sat 2 Jan.', 'Lecture 3, “Say which steps stay yours”: you sort every step of this agent into rule, LLM or person.']] };
  }
  function notesMd(a) {
    var N = recap(a);
    return '# What I built in Lecture 2: ' + (a.name || 'my agent') + '\n\nThe job: ' + a.goal + '\n\n' + N.sum + '\n\n## Step by step\n\n' +
      N.steps.map(function (x, k) { return (k + 1) + '. **' + x.did + '** ' + x.yours + '\n   Why it was needed: ' + x.why; }).join('\n') +
      '\n\n## From one answer to an agent\n\n' + N.ladder.map(function (m) { return '- **' + m[0] + ':** ' + m[1]; }).join('\n') + '\n\n' + N.agent +
      '\n\n## What I now know\n\n' + N.know.map(function (k) { return '- **' + k[0].trim() + '** ' + k[1]; }).join('\n') +
      '\n\n## What to do next\n\n' + N.next.map(function (k, i) { return (i + 1) + '. **' + k[0] + '** ' + k[1]; }).join('\n') + '\n';
  }
  SCREEN.done = function () {
    var a = A(), N = recap(a), s = N.s;
    if (!a.runs.length) return go('page');
    a.fin = true; save(); reached(10);
    show('<p class="eyebrow">' + e(a.name || 'My agent') + '</p><h1>You built an agent. Here is what you did, and why.</h1>' +
      '<p class="ctx">' + e(N.sum) + '</p>' +
      '<div class="stats"><span><b>' + a.runs.length + '</b>' + (a.runs.length === 1 ? 'run' : 'runs') + '</span><span><b>' + (s.judged ? s.use + ' of ' + s.judged : 'none') + '</b>' + (s.judged ? 'judged runs you would use as they are' : 'judged yet') + '</span><span><b>' + gapLines(a) + '</b>' + (gapLines(a) === 1 ? 'line in gaps.md' : 'lines in gaps.md') + '</span></div>' +
      '<h2 class="sec">Step by step</h2><ol class="recap">' + N.steps.map(function (x) { return '<li><b>' + e(x.did) + '</b><span class="yours">' + e(x.yours) + '</span><p><i>Why it was needed</i>' + e(x.why) + '</p></li>'; }).join('') + '</ol>' +
      '<h2 class="sec">From one answer to an agent</h2><p class="ctx">Each step added one thing. Take any one away and you can say what you lose.</p>' +
      '<div class="map">' + N.ladder.map(function (m) { return '<div><i>' + e(m[0]) + '</i><span>' + e(m[1]) + '</span></div>'; }).join('') + '</div><p class="ctx">' + e(N.agent) + '</p>' +
      '<h2 class="sec">What you now know</h2><ul class="know">' + N.know.map(function (k) { return '<li><b>' + e(k[0]) + '</b>' + e(k[1]) + '</li>'; }).join('') + '</ul>' +
      '<h2 class="sec">What to do next</h2><ol class="recap next">' + N.next.map(function (k) { return '<li><b>' + e(k[0]) + '</b><span class="yours">' + e(k[1]) + '</span></li>'; }).join('') + '</ol>' +
      '<h2 class="sec">Keep it</h2><div class="row"><button type="button" class="btn" id="dn">Download these notes</button><button type="button" class="btn" id="cn">Copy these notes</button><span class="small" id="cnd"></span></div>' +
      '<p class="small">Your agent, its gaps.md and every run are on your agent\'s page, with the files to take away. Missed something in the lecture? <a href="' + NOTES + '">Read the lecture notes</a>.</p>' +
      '<div class="sat">Bring your agent on Sat 2 Jan. Lecture 3: say which steps stay yours.</div>');
    $('#dn').onclick = function () { download('agent-notes.md', notesMd(a)); cap('agent_keep', { what: 'notes' }); };
    $('#cn').onclick = function () { copy(notesMd(a), $('#cnd')); };
    var row = forward('Go to my agent', function () { go('desk'); });
    row.insertAdjacentHTML('beforeend', '<button type="button" class="btn link" id="more">Build another agent</button>');
    $('#more').onclick = function () { newAgent(); };
  };

  /* ---------- the desk: where the agent lives after today ---------- */
  SCREEN.desk = function () {
    var a = A(), s = G.score(a.runs), used = a.runs.filter(function (r) { return r.tools && r.tools.length; }).length;
    reached(10);
    var secs = a.runs.filter(function (r) { return r.mode === 'key'; }).map(function (r) { return r.ms; }), avg = secs.length ? Math.round(secs.reduce(function (x, y) { return x + y; }, 0) / secs.length / 1000) : 0;
    show('<p class="eyebrow">My agent</p><h1>' + e(a.name || 'My agent') + '</h1>' +
      '<div class="sat">' + scoreLine(a).replace(/<\/?b>/g, '') + ' ' + dots(a) + (s.judged >= 2 ? '' : ' · judge a few more runs before you trust the number') + '</div>' + weekCard(a) +
      '<div class="card"><h2>Run it on a new input</h2><textarea class="t" id="ni" placeholder="Paste one input: ' + e(starter(a).inputName || 'the input') + '"></textarea><div class="row"><button type="button" class="btn go" id="newi">' + (byKey() ? 'Run it' : 'Run it by hand') + '</button>' + (a.runs.length ? '<button type="button" class="btn link" id="lasti">Put the last input back in</button>' : '') + '<span class="nudge" id="nudge"></span></div><p class="small">Tomorrow at work: open this page, paste the new ' + e(starter(a).inputName || 'input') + ' here and run it. Your agent stays on this device.</p></div>' +
      (a.runs.length >= 2 && !a.runs.some(function (r) { return r.stop === 'T' || r.tries > 1; }) ? '<p class="small"><b>Every run passed on the first try.</b> Either the work is always right, or your criteria cannot say no. If you changed a run that passed, write the criterion that would have failed it.</p>' : '') +
      '<h2 class="sec">Its loop</h2>' + pageCard(a, true) +
      '<h2 class="sec">gaps.md</h2><p class="small">Every line here is something only you knew, and every run reads all of it. It is yours to edit: delete a line that was only true once. When it gets long, rewrite it as a short list of how you judge.</p><textarea class="t" id="gaps" placeholder="Nothing yet. Lines land here when you judge a run.">' + e(a.gaps) + '</textarea>' +
      '<div class="card"><h2>Changed a criterion or gaps.md? Run the old inputs again.</h2><p class="small">A fix for one input can break another. This runs your last inputs again without you, five at most, and shows where each one stops now. Nothing is saved. ' + (byKey() ? '' : 'It needs a Groq key: by hand it is too many messages to carry.') + '</p><div class="row"><button type="button" class="btn" id="rk"' + (byKey() && a.runs.length ? '' : ' disabled') + '>Run my last inputs again</button><span class="small" id="rks"></span></div><div class="runs" id="rkt"></div></div>' +
      '<h2 class="sec">Every run</h2>' + (a.runs.length ? '<div class="runs">' + a.runs.map(function (r, k) { return '<details class="msg"><summary><b>' + (k + 1) + '</b> <span class="chip ' + (r.stop === 'D' ? 'dn' : r.stop === 'T' ? 'ok r' : 'you') + '">' + r.stop + '</span> ' + plural(r.tries, 'try') + ' · ' + (r.verdict === 'use' ? 'used as it is' : r.verdict === 'change' ? 'changed' : r.stop === 'M' ? 'you answered' : 'not judged') + (r.added && (r.added.gap || r.added.check) ? ' · wrote back' : '') + ' · ' + e(G.clip(r.input, 46)) + '</summary><pre>' + e((r.record || []).join('\n')) + (r.why ? '\n\nMy verdict: ' + e(r.why) : '') + '</pre>' + (r.out ? '<p class="small"><b>The work</b></p>' + workCard(r.out) : '') + msgsHtml(r) + '</details>'; }).reverse().join('') + '</div>' : '<p class="small">No runs yet.</p>') +
      '<h2 class="sec">Take it with you</h2><p class="small">This page keeps your agent on this device. These are the same agent as files, so it does not depend on this page.</p>' +
      '<div class="row"><button type="button" class="btn" id="dl1">agent.md</button><button type="button" class="btn" id="dl2">gaps.md</button><button type="button" class="btn" id="dl3">run.md</button><button type="button" class="btn" id="dl4">agent.json</button></div>' +
      '<div class="card"><h2>Use it without this page</h2>' +
      '<p class="small"><b>In ChatGPT, Claude or Gemini.</b> Make a project (a custom GPT, a Claude project, a Gem), paste this as its instructions, then paste an input into any chat in it. No key. One thing is weaker there: the same chat verifies its own work and counts words by eye. Here a second chat that has not seen the work does it.</p><div class="row"><button type="button" class="btn" id="ins">Copy as project instructions</button><span class="small" id="insd"></span></div>' +
      '<p class="small"><b>In a terminal.</b> Download agent.json above and <a href="files/agent.mjs" download>agent.mjs</a>. Then: <code>GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt</code>. It is the same loop, in one file you can read.</p>' +
      '<p class="small"><b>As a coach in a chat.</b> Build Your Agent Coach is a skill that takes you through the same nine steps for your next task, in a chat, and can print an agent.json for this page. On Claude, download <a href="files/build-your-agent-coach.skill" download>build-your-agent-coach.skill</a> and add it under Skills in the settings. In any other chat, open <a href="files/build-your-agent-coach/SKILL.md" target="_blank">the skill as one file</a>, copy all of it and paste it as your first message.</p></div>' +
      '<div class="row"><button type="button" class="btn link" id="home">All my agents</button><button type="button" class="btn link" id="del">Delete this agent</button><span class="small" id="deln"></span></div>');
    wireEdit('desk');
    $('#tofin').onclick = function () { go('done'); };
    $('#rk').onclick = function () { recheck(a); };
    $('#gaps').oninput = function () { a.gaps = this.value; saveSoon(); };
    if ($('#lasti')) $('#lasti').onclick = function () { $('#ni').value = a.runs[a.runs.length - 1].input; $('#ni').focus(); };
    $('#newi').onclick = function () { var v = $('#ni').value.trim(); if (G.words(v) < 5) return nudge('Paste an input first.', $('#ni')); if (v.length > 9000) return nudge('That input is too long for one message. About 1,200 words at most.', $('#ni')); startRun(v); };
    var slug = (a.name || 'agent').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agent';
    $('#dl1').onclick = function () { download('agent.md', G.agentMd(a)); cap('agent_keep', { what: 'agent.md' }); };
    $('#dl2').onclick = function () { download('gaps.md', '# gaps.md · ' + (a.name || 'My agent') + '\n\n' + (a.gaps.trim() || '(nothing yet)') + '\n'); };
    $('#dl3').onclick = function () { download('run.md', G.runsMd(a)); };
    $('#dl4').onclick = function () { download('agent.json', JSON.stringify({ name: a.name, goal: a.goal, files: a.files, gaps: a.gaps, checks: G.cleanChecks(a.checks), tries: a.tries, tools: a.tools, ran_with: 'By hand: any chat. With a key: ' + MODEL + ' on Groq, reasoning effort low. The wording of every message is in agent.mjs and in run.md.' }, null, 1), 'application/json'); cap('agent_keep', { what: 'agent.json' }); };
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
