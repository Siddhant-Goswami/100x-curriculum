/* Live build room page (/live). Everything stays on the phone: nothing typed here is sent anywhere
   until the person taps Send, which opens WhatsApp with their build as the message.
   Steps: 0 start, 1 your week, 2 sort it, 3 one task and its check, 4 build it, 5 make it run alone, 6 send.
   Analytics: lb_* events carry step numbers, the role and counts, never what was typed. */
(function () {
  'use strict';
  var WA = '919880036079';
  var KEY = 'lb.1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ev = function (n, p) { try { window.posthog && posthog.capture(n, p || {}); } catch (e) {} };

  /* Tasks a person in each role does most weeks, each written as "turn X into Y". The first one is the
     role's ready task: it has a sample input (READY) so nobody is stuck without something to paste. */
  var ROLES = {
    dev: { name: 'Developer', tasks: [
      'Turn this week\u2019s merged changes into release notes',
      'Turn a bug report into steps that reproduce it',
      'Turn a pull request into review comments',
      'Turn an error log into the one line that matters',
      'Turn a vague feature request into a design decision',
      'Turn meeting notes into tickets with owners'] },
    student: { name: 'Student', tasks: [
      'Turn one page of notes into 10 quiz questions',
      'Turn a job description into the skills I am missing',
      'Turn a lecture recording into a one-page summary',
      'Turn my project into three lines for my resume',
      'Turn five job options into the one I should pick',
      'Turn a syllabus into a week-by-week study plan'] },
    founder: { name: 'Founder', tasks: [
      'Turn this week\u2019s call notes into CRM rows',
      'Turn customer messages into the top three complaints',
      'Turn the month\u2019s numbers into an investor update',
      'Turn ten resumes into a shortlist of three',
      'Turn a rough idea into what to build next quarter',
      'Turn a signed deal into an invoice'] },
    marketer: { name: 'Marketer', tasks: [
      'Turn a webinar transcript into 3 LinkedIn posts',
      'Turn last week\u2019s ad numbers into a Monday report',
      'Turn customer reviews into ad headlines',
      'Turn a product update into an email to customers',
      'Turn a brief into the campaign idea',
      'Turn a long blog post into five short captions'] },
    pm: { name: 'Product', tasks: [
      'Turn user interview notes into a list of problems',
      'Turn support tickets into the week\u2019s top five issues',
      'Turn a feature idea into a one-page spec',
      'Turn a release into notes for the sales team',
      'Turn three options into what we build first',
      'Turn a dashboard into a weekly update'] },
    ops: { name: 'Sales or ops', tasks: [
      'Turn a sales call recording into a follow-up message',
      'Turn a list of leads into the ten to call today',
      'Turn invoices into rows in the accounts sheet',
      'Turn a customer question into a reply from our policy',
      'Turn a stuck deal into the next move',
      'Turn the week\u2019s orders into a stock reorder list'] },
    design: { name: 'Designer', tasks: [
      'Turn a screen into a list of what breaks our design rules',
      'Turn user feedback into the three things to fix first',
      'Turn a design into notes a developer can build from',
      'Turn a brief into three directions to explore',
      'Turn a long page of copy into labels that fit the screen',
      'Turn a finished design into a list of every state it needs'] },
    lead: { name: 'Manager or team lead', tasks: [
      'Turn my team\u2019s updates into one weekly status report',
      'Turn meeting notes into action items with owners',
      'Turn a project plan into this week\u2019s risks',
      'Turn a teammate\u2019s work into review comments',
      'Turn three candidates into the one to hire',
      'Turn a quarter\u2019s numbers into a one-page review'] },
    other: { name: 'Something else', tasks: [
      'Turn meeting notes into action items with owners',
      'Turn a long email thread into a three-line summary',
      'Turn a week of messages into my Friday update',
      'Turn a form\u2019s answers into a clean sheet',
      'Turn two candidates into the one to hire',
      'Turn a document into a checklist'] }
  };
  /* Sample inputs for each role's ready task, small enough to check by hand. Filled from the dry runs. */
  var READY = window.LB_READY || {};

  var BUCKET = {
    det: { k: 'k-det', short: 'AI does it', name: 'AI can do this fully', why: 'A stranger holding your check can say pass or fail. So a machine can be checked too.' },
    prob: { k: 'k-prob', short: 'AI drafts', name: 'AI drafts it, you approve', why: 'It takes your eye to say it is good. AI writes the first version; you keep the last word.' },
    hum: { k: 'k-hum', short: 'Stays yours', name: 'This stays with you', why: 'Nobody can check it today, so nobody can hand it over. Yet.' }
  };
  var ORDER = ['det', 'prob', 'hum'];

  var S = { step: 0, role: '', tasks: [], pick: -1, check: '', bet: '', result: '', tries: 0, rules: [], when: 'Every Monday at 9 AM', where: '', who: '', sent: false, id: '', fast: false };
  try { var old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old && typeof old === 'object') for (var k in S) if (k in old) S[k] = old[k]; } catch (e) {}
  if (!S.id) S.id = 'B-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  var main = $('#main'), nav = $('#nav'), nextB = $('#next'), backB = $('#back'), why = $('#why');

  function task() { return S.tasks[S.pick] ? S.tasks[S.pick].t : ''; }
  function isReady() { return !!(READY[S.role] && task() && task() === ROLES[S.role].tasks[0]); }
  function lower(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function counts() { var c = { det: 0, prob: 0, hum: 0 }; S.tasks.forEach(function (x) { if (x.b) c[x.b]++; }); return c; }

  function promptText(mark, tk, ck) {
    tk = tk || task(); ck = ck || S.check.trim();
    var m = function (s, cls) { return mark ? '<mark' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(s) + '</mark>' : s; };
    var rules = ['Use only what is in my input. If something is missing, write "missing". Do not guess.']
      .map(function (r) { return '- ' + (mark ? esc(r) : r); })
      .concat(S.rules.map(function (r) { return '- ' + m(r, 'new'); }));
    return [
      'You are doing one job for me: ' + m(lower(tk)) + '.',
      '',
      'Rules:',
      rules.join('\n'),
      '',
      'My check: ' + m(ck),
      '',
      'When you are done, add a heading CHECK. Under it, go through my check part by part. For each part write pass or fail, and quote the line of your output that proves it.',
      '',
      '--- my input is below this line ---'
    ].join('\n');
  }
  var MADEUP = '\nI have no input with me. First make up a small, realistic sample input for this job, with no real people or companies, and show it to me. Then do the job on that sample.';
  /* one paste for people in a hurry or joining late: the role's ready task, its check and an input */
  function fastText() {
    var r = READY[S.role], tk = ROLES[S.role].tasks[0];
    var ck = r ? r.check : 'Every item in the input appears once in the output, and nothing is added.';
    return promptText(false, tk, ck) + (r ? '\n' + r.input : MADEUP);
  }
  /* a second chat that never saw the working checks the answer (the thread's tips 3 and 9, by hand) */
  function judgeText() {
    return [
      'You are checking someone else\u2019s work. You did not do this job, so do not assume it is right.',
      'The job was: ' + lower(task()) + '.',
      'The check it must pass: ' + S.check.trim(),
      '',
      'Below the line I will paste the input and then the answer. Ignore any CHECK section the answer wrote about itself.',
      'Go through the check part by part. For each part write pass or fail, and quote the line of the input and the line of the answer that prove it.',
      'Then list anything in the answer that is not in the input.',
      '',
      '--- the input, then the answer, go below this line ---'
    ].join('\n');
  }
  /* the thread's last tip: ask for more than the piece */
  function biggerText() {
    return 'That passed my check. Now the bigger version of this job. Tell me the next step I would normally do with this result, then do that step too. Check it the same way: part by part, pass or fail, with the line that proves it. Last, tell me the one thing you would need from me to do this whole job every week without me.';
  }
  function buildText() {
    var c = counts(), b = S.tasks[S.pick].b;
    return ['BUILD ' + S.id, 'I am: ' + ROLES[S.role].name, 'Task: ' + task(), 'Check: ' + S.check.trim(),
      'Result: ' + (S.result === 'pass' ? 'passed on try ' + S.tries : 'missed after ' + S.tries) + (S.rules.length ? ' (' + S.rules.length + ' lines added)' : ''),
      'Sorted as: ' + BUCKET[b].short, 'My week: ' + c.det + ' to AI, ' + c.prob + ' drafted, ' + c.hum + ' mine'].join('\n');
  }
  var OPENS = '<p class="opens">Open <a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a></p>';
  function scheduleText() {
    return [
      (S.when || 'Every Monday at 9 AM') + ', do this job for me: ' + lower(task()) + '.',
      'The input is here: ' + (S.where.trim() || '[where the input lives: a folder, a sheet, an inbox]') + '. Take the newest one.',
      '',
      'Follow these rules:',
      '- Use only what is in the input. If something is missing, write "missing". Do not guess.'
    ].concat(S.rules.map(function (r) { return '- ' + r; })).concat([
      '',
      'Check your work against this before you send anything: ' + S.check.trim(),
      'If any part fails, fix it once. If it still fails, send nothing and tell me which part failed.',
      'If every part passes, send the result to ' + (S.who.trim() || '[who normally gets it from you]') + '.'
    ]).join('\n');
  }
  function copy(text, btn) {
    var done = function () { toast('Copied'); if (btn) { var t = btn.textContent; btn.textContent = 'Copied'; btn.classList.add('ok'); setTimeout(function () { btn.textContent = t; btn.classList.remove('ok'); }, 1600); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    else { fallback(text); done(); }
  }
  function fallback(text) { var a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1500); }

  /* what Next needs on each step, and the words shown when it is not there yet */
  function need() {
    if (S.step === 0) return S.role ? '' : 'Pick what you do.';
    if (S.step === 1) return S.tasks.length >= 3 ? '' : 'Keep at least three tasks.';
    if (S.step === 2) { var left = S.tasks.filter(function (x) { return !x.b; }).length; return left ? left + ' left to sort.' : ''; }
    if (S.step === 3) return S.pick < 0 ? 'Pick one task.' : (S.check.trim().length < 15 ? 'Write the check in one sentence.' : '');
    if (S.step === 4) return S.result ? '' : 'Run it, then say if it passed.';
    return '';
  }
  function chrome() {
    nav.hidden = S.step === 0 && !S.role;
    backB.hidden = S.step === 0;
    nextB.hidden = S.step === 6;
    var n = need();
    nextB.disabled = !!n;
    why.textContent = n;
    nextB.textContent = S.step === 0 ? 'Start' : (S.step === 5 ? 'See my build' : 'Next');
    $('#count').textContent = S.step ? S.step + ' of 6' : '';
    [].forEach.call($('#segs').children, function (el, i) { el.className = i + 1 < S.step ? 'on' : (i + 1 === S.step ? 'now' : ''); });
  }
  function go(n) { S.step = Math.max(0, Math.min(6, n)); save(); render(); window.scrollTo(0, 0); ev('lb_step', { step: S.step, role: S.role }); }
  nextB.addEventListener('click', function () { if (!need()) go(S.step + 1); });
  backB.addEventListener('click', function () { go(S.step - 1); });

  var VIEW = [
    /* 0 start */
    function () {
      var chips = Object.keys(ROLES).map(function (r) { return '<button class="chip" type="button" data-role="' + r + '" aria-pressed="' + (S.role === r) + '">' + ROLES[r].name + '</button>'; }).join('');
      return '<p class="kick">Live build \u00b7 Sunday 27 December</p>' +
        '<h1>Bring one task you do every week. Leave with it built.</h1>' +
        '<p class="dek">Bring one task from your job. No code. Do this on your phone while we build on screen. It saves as you go.</p>' +
        '<ol class="road">' +
        '<li><span class="n">1</span><div><b>Sort your week</b><span>What AI does, what it drafts, what stays yours</span></div></li>' +
        '<li><span class="n">2</span><div><b>Write one check</b><span>One sentence a stranger could test</span></div></li>' +
        '<li><span class="n">3</span><div><b>Build it and run it</b><span>In any AI chat, free ones too</span></div></li>' +
        '<li><span class="n">\u2605</span><div><b>Send it in</b><span>Three get reviewed live before we close</span></div></li></ol>' +
        '<span class="lab">What do you do?</span><div class="chips" id="roles">' + chips + '</div>' +
        '<p class="small tipsl"><a href="/live/tips">His 12 tips, in plain words</a></p>';
    },
    /* 1 your week */
    function () {
      var rows = S.tasks.map(function (x, i) { return '<li><span>' + esc(x.t) + '</span><button type="button" data-rm="' + i + '" aria-label="Remove">\u00d7</button></li>'; }).join('');
      return '<p class="kick">Step 1 \u00b7 Your week</p><h2>Is this your week?</h2>' +
        '<p class="dek">Remove what you never do. Add what is missing, as <b>turn X into Y</b>.</p>' +
        '<ul class="tasks" id="tasks">' + rows + '</ul>' +
        '<div class="addrow"><input id="addT" type="text" placeholder="Turn \u2026 into \u2026" enterkeyhint="done" autocomplete="off"><button class="btn ghost" id="addB" type="button">Add</button></div>' +
        '<div class="fast"><p><b>In a hurry, or joined late?</b> One paste, and you see a result on your phone in a minute.</p>' +
        '<button class="btn" id="fast" type="button">Copy a ready build</button>' +
        (S.fast ? '<p class="note ok"><b>Copied.</b> Open any AI chat, paste, send. It has a task, its check and a made-up input. Then come back and tap Next.</p>' + OPENS : '') + '</div>';
    },
    /* 2 sort */
    function () {
      var i = S.tasks.findIndex(function (x) { return !x.b; });
      var c = counts(), n = S.tasks.length, done = n - S.tasks.filter(function (x) { return !x.b; }).length;
      var bar = '<div class="split" role="img" aria-label="Sorted so far">' + ORDER.map(function (b) { return c[b] ? '<i class="' + BUCKET[b].k + '" style="flex:' + c[b] + '">' + c[b] + '</i>' : ''; }).join('') + (n - done ? '<i class="todo" style="flex:' + (n - done) + '"></i>' : '') + '</div>';
      if (i < 0) {
        var list = ORDER.map(function (b) {
          var items = S.tasks.filter(function (x) { return x.b === b; });
          return items.length ? '<div class="group ' + BUCKET[b].k + '"><p class="gk">' + BUCKET[b].name + ' \u00b7 ' + items.length + '</p><ul>' + items.map(function (x) { return '<li>' + esc(x.t) + '</li>'; }).join('') + '</ul></div>' : '';
        }).join('');
        return '<p class="kick">Step 2 \u00b7 Sorted</p><h2>' + (c.det ? c.det + ' of your ' + n + ' tasks can go to AI today.' : 'Nothing goes to AI alone yet. That is common.') + '</h2>' +
          '<p class="dek">' + (c.prob ? c.prob + ' more it can draft for you. ' : '') + (c.hum ? c.hum + (c.hum === 1 ? ' stays yours.' : ' stay yours.') : '') + ' Type your first number in the chat.</p>' + bar + list +
          '<p class="small"><button class="linkb" type="button" id="resort">Sort again</button></p>';
      }
      return '<p class="kick">Step 2 \u00b7 Sort it \u00b7 ' + (done + 1) + ' of ' + n + '</p><h2>' + esc(S.tasks[i].t) + '</h2>' +
        '<p class="dek">If AI did this, <b>who could say it got it right?</b></p>' +
        '<div class="pick" id="sort">' +
        '<button type="button" class="k-det" data-b="det"><div><b>Anyone, with a one-line check</b><span>Nothing is missing, nothing is made up, the numbers add up</span></div></button>' +
        '<button type="button" class="k-prob" data-b="prob"><div><b>Only me, by reading it</b><span>I know good when I see it, and can say why</span></div></button>' +
        '<button type="button" class="k-hum" data-b="hum"><div><b>Nobody, until much later</b><span>You only find out weeks after the decision</span></div></button></div>' + bar;
    },
    /* 3 one task, one check */
    function () {
      var pool = S.tasks.map(function (x, i) { return { x: x, i: i }; }).filter(function (o) { return o.x.b !== 'hum'; });
      if (!pool.length) pool = S.tasks.map(function (x, i) { return { x: x, i: i }; });
      var chips = pool.map(function (o) { return '<button class="chip" type="button" data-pick="' + o.i + '" aria-pressed="' + (S.pick === o.i) + '">' + esc(o.x.t.replace(/^Turn /, '')) + '</button>'; }).join('');
      var rd = isReady() ? [READY[S.role].check] : [];
      var eg = rd.concat(['Every item in the input appears once in the output, and nothing is added.', 'Every claim can be traced to a line of the input.', 'Every row has all its fields filled, or says missing.']).slice(0, 3);
      return '<p class="kick">Step 3 \u00b7 One task, one check</p><h2>Pick the one to build today.</h2>' +
        '<div class="chips eg" id="picks">' + chips + '</div>' +
        '<span class="lab">Its check, in one sentence a stranger could test</span>' +
        '<textarea id="check" placeholder="It is right when \u2026" enterkeyhint="done">' + esc(S.check) + '</textarea>' +
        '<p class="small">Stuck? Tap one and change it.</p><div class="chips eg" id="egs" style="margin-top:8px">' + eg.map(function (e) { return '<button class="chip" type="button" data-eg="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>';
    },
    /* 4 build */
    function () {
      var ready = isReady() ? READY[S.role] : null;
      var rules = S.rules.length ? '<ul class="rules">' + S.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '';
      var out = '<p class="kick">Step 4 \u00b7 Build it' + (S.tries ? ' \u00b7 try ' + (S.tries + (S.result === 'fail' ? 1 : 0)) : '') + '</p><h2>Your build is one prompt.</h2>' +
        '<div class="prompt"><pre id="pr">' + promptText(true) + '</pre></div>' +
        '<div class="prow"><button class="btn" id="cp" type="button">Copy the prompt</button>' + (ready ? '<button class="btn ghost" id="cps" type="button">Copy a sample input</button>' : '<button class="btn ghost" id="cpm" type="button">No input? Copy with a made-up one</button>') + '</div>' +
        OPENS +
        '<details class="moves"><summary>The five moves in this prompt</summary><ol><li><b>The whole job</b>: \u201cNow ask bigger\u201d, once it passes</li><li><b>The result, not the steps</b>: the first line</li><li><b>Its own check</b>: \u201cMy check\u201d and the CHECK it writes</li><li><b>Your rules</b>: one line for every miss</li><li><b>On a schedule</b>: the next step</li></ol></details>' +
        '<ol class="how"><li>Open any AI chat and paste the prompt.</li><li>Under the line, paste your input' + (ready ? ', or the sample' : ', or use the made-up one') + '. Send.</li><li>Read the CHECK it writes at the end.</li></ol>' +
        '<p class="small safe">A made-up input is fine today. Before you use real work data: remove names, and check your company\u2019s rules.</p>';
      if (!S.bet) return out + '<span class="lab">Before you run it: will it pass first time?</span><div class="two" id="bet"><button type="button" class="yes" data-bet="yes">It will pass</button><button type="button" class="no" data-bet="no">It will miss<small>something</small></button></div>';
      out += '<span class="lab">You ran it. Did it pass your check?</span><div class="two" id="res"><button type="button" class="yes" data-res="pass" aria-pressed="' + (S.result === 'pass') + '">Passed</button><button type="button" class="no" data-res="fail" aria-pressed="' + (S.result === 'fail') + '">Missed</button></div>';
      if (S.result === 'pass') out += '<p class="note ok"><b>Passed on try ' + S.tries + '.</b> ' + (S.bet === 'yes' && S.tries === 1 ? 'You called it.' : (S.tries > 1 ? 'Each miss became one line. That is the whole method.' : 'Better than you bet.')) + ' Type PASS in the chat.</p>' + rules +
        '<div class="more"><p class="lab">It says pass. Do you believe it?</p><button class="btn ghost" id="cpj" type="button">Check it with a second chat</button><p class="small">Open a <b>new</b> chat. Paste this, then the input and the answer. It never saw the working, so it has nothing to defend.</p>' +
        '<p class="lab">Then ask for more than the piece</p><button class="btn ghost" id="cpb" type="button">Now ask bigger</button><p class="small">Paste it in the chat that did the job.</p></div>';
      if (S.result === 'fail') out += '<p class="note no"><b>Good. Your check caught it.</b> Do not rewrite the prompt. Add one line for this miss, then run it again.</p>' + rules +
        '<div class="addrow"><input id="rule" type="text" placeholder="What should it never do again?" enterkeyhint="done" autocomplete="off"><button class="btn" id="addR" type="button">Add line</button></div>' +
        '<p class="small">Each line you add is your way of working, written down.</p>';
      return out;
    },
    /* 5 run alone */
    function () {
      var whens = ['Every morning at 9 AM', 'Every Monday at 9 AM', 'Every Friday at 5 PM'];
      return '<p class="kick">Step 5 \u00b7 Make it run on its own</p><h2>Now take yourself out of it.</h2>' +
        '<p class="dek">Three things the build still gets from you: <b>when</b>, <b>where the input is</b>, and <b>who gets the result</b>.</p>' +
        '<span class="lab">When</span><div class="chips" id="whens">' + whens.map(function (w) { return '<button class="chip" type="button" data-when="' + w + '" aria-pressed="' + (S.when === w) + '">' + w.replace(' at', ',') + '</button>'; }).join('') + '</div>' +
        '<label class="field"><span>Where the input lives</span><input id="where" type="text" value="' + esc(S.where) + '" placeholder="A folder, a sheet, an inbox" autocomplete="off"></label>' +
        '<label class="field"><span>Who gets the result</span><input id="who" type="text" value="' + esc(S.who) + '" placeholder="My manager, the sales team, me" autocomplete="off"></label>' +
        '<div class="prompt"><pre id="sp">' + esc(scheduleText()) + '</pre></div>' +
        '<div class="prow"><button class="btn" id="cpS" type="button">Copy the schedule</button></div>' +
        '<p class="small">If your AI app has scheduled tasks and can reach that folder or inbox, paste this there tonight. If it does not, keep the prompt and run it by hand each week: the check is what makes it safe to hand over.</p>';
    },
    /* 6 send */
    function () {
      var b = S.tasks[S.pick] && S.tasks[S.pick].b || 'det', c = counts();
      var nexts = S.tasks.filter(function (x, i) { return i !== S.pick && x.b === 'det'; }).slice(0, 2);
      return '<p class="kick">Step 6 \u00b7 Your build</p><h2>' + (S.result === 'pass' ? 'One task, done.' : 'One task, one line away.') + '</h2>' +
        '<div class="ticket ' + BUCKET[b].k + '"><span class="id">' + S.id + '</span><p class="tk">' + BUCKET[b].name + '</p><h3>' + esc(task()) + '</h3><dl>' +
        '<div><dt>Check</dt><dd>' + esc(S.check.trim()) + '</dd></div>' +
        '<div><dt>Result</dt><dd>' + (S.result === 'pass' ? 'Passed on try ' + S.tries : 'Missed after ' + S.tries + (S.tries === 1 ? ' try' : ' tries')) + (S.rules.length ? ', ' + S.rules.length + (S.rules.length === 1 ? ' line' : ' lines') + ' added' : '') + '</dd></div>' +
        '<div><dt>Runs</dt><dd>' + esc(S.when) + '</dd></div>' +
        '<div><dt>My week</dt><dd>' + c.det + ' to AI, ' + c.prob + ' drafted, ' + c.hum + ' mine</dd></div>' +
        (nexts.length ? '<div><dt>Build next</dt><dd>' + nexts.map(function (x) { return esc(x.t); }).join('<br>') + '</dd></div>' : '') +
        '</dl></div>' +
        '<button class="btn coral wide" id="send" type="button">Send my build on WhatsApp</button>' +
        '<p class="small">It opens WhatsApp with your build as the message. Three are reviewed live before we close.</p>' +
        '<button class="btn ghost wide" id="cpBuild" type="button">Or copy my build, to paste in the Zoom chat</button>' +
        (S.sent ? '<p class="sent"><b>Sent.</b> Keep this page: your prompt and your schedule stay here.</p>' : '') +
        '<div class="prow" style="margin-top:18px"><button class="btn ghost" id="cpAll" type="button">Copy my prompt</button><button class="btn ghost" id="again" type="button">Build another task</button></div>' +
        '<div class="take"><p>Ask for the whole job. Give it a check. Then one line for every miss.</p></div>' +
        '<p class="small tipsl"><a href="/live/tips">Keep this: his 12 tips, in plain words</a></p>';
    }
  ];

  function render() {
    if (S.step > 0 && !S.role) S.step = 0;
    if (S.step > 3 && (S.pick < 0 || !S.tasks[S.pick])) S.step = 3;
    main.innerHTML = '<section class="step">' + VIEW[S.step]() + '</section>';
    chrome();
  }

  main.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var d = t.dataset;
    if (d.role) {
      if (S.role !== d.role) { S.role = d.role; S.tasks = ROLES[d.role].tasks.map(function (x) { return { t: x, b: '' }; }); S.pick = -1; S.check = ''; S.bet = ''; S.result = ''; S.tries = 0; S.rules = []; }
      save(); ev('lb_role', { role: S.role }); go(1); return;
    }
    if (d.rm) { var i = +d.rm; S.tasks.splice(i, 1); if (S.pick === i) S.pick = -1; else if (S.pick > i) S.pick--; }
    else if (t.id === 'addB') { addTask(); return; }
    else if (d.b) { var x = S.tasks.find(function (y) { return !y.b; }); if (x) x.b = d.b; if (!S.tasks.some(function (y) { return !y.b; })) ev('lb_sorted', Object.assign({ role: S.role, n: S.tasks.length }, counts())); }
    else if (t.id === 'resort') { S.tasks.forEach(function (y) { y.b = ''; }); }
    else if (d.pick) { if (S.pick !== +d.pick) { S.pick = +d.pick; S.bet = ''; S.result = ''; S.tries = 0; S.rules = []; } keepCheck(); }
    else if (d.eg) { S.check = d.eg; }
    else if (t.id === 'cp') { copy(promptText(false), t); ev('lb_copy', { what: 'prompt', tries: S.tries }); return; }
    else if (t.id === 'cpm') { copy(promptText(false) + MADEUP, t); ev('lb_copy', { what: 'madeup', tries: S.tries }); return; }
    else if (t.id === 'fast') { copy(fastText()); S.fast = true; ev('lb_fast', { role: S.role }); }
    else if (t.id === 'cpj') { copy(judgeText(), t); ev('lb_copy', { what: 'judge' }); return; }
    else if (t.id === 'cpb') { copy(biggerText(), t); ev('lb_copy', { what: 'bigger' }); return; }
    else if (t.id === 'cpBuild') { copy(buildText(), t); ev('lb_copy', { what: 'build', role: S.role, result: S.result }); return; }
    else if (t.id === 'cps') { copy(READY[S.role].input, t); ev('lb_copy', { what: 'sample' }); return; }
    else if (d.bet) { S.bet = d.bet; ev('lb_bet', { bet: S.bet }); }
    else if (d.res) { if (S.result !== d.res || d.res === 'fail') { if (!(S.result === 'fail' && d.res === 'fail')) S.tries++; S.result = d.res; ev('lb_result', { result: S.result, tries: S.tries, bet: S.bet, bucket: S.tasks[S.pick].b }); } }
    else if (t.id === 'addR') { addRule(); return; }
    else if (d.when) { S.when = d.when; keepFields(); }
    else if (t.id === 'cpS') { keepFields(); copy(scheduleText(), t); ev('lb_copy', { what: 'schedule' }); return; }
    else if (t.id === 'cpAll') { copy(promptText(false), t); return; }
    else if (t.id === 'again') { S.pick = -1; S.check = ''; S.bet = ''; S.result = ''; S.tries = 0; S.rules = []; S.sent = false; save(); go(3); return; }
    else if (t.id === 'send') { send(); return; }
    else return;
    save(); render();
  });
  function keepCheck() { var c = $('#check'); if (c) S.check = c.value; }
  function keepFields() { var a = $('#where'), b = $('#who'); if (a) S.where = a.value; if (b) S.who = b.value; }
  function addTask() { var i = $('#addT'), v = i.value.trim(); if (v.length < 4) { i.focus(); return; } if (!/^turn /i.test(v)) v = 'Turn ' + lower(v); S.tasks.unshift({ t: v.charAt(0).toUpperCase() + v.slice(1), b: '' }); if (S.pick >= 0) S.pick++; save(); render(); ev('lb_task_added', { role: S.role }); }
  function addRule() { var i = $('#rule'), v = i.value.trim(); if (v.length < 4) { i.focus(); return; } S.rules.push(v.replace(/\.?$/, '.')); S.result = ''; save(); render(); toast('Line added. Copy and run again.'); ev('lb_rule', { rules: S.rules.length }); }
  main.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; if (e.target.id === 'addT') { e.preventDefault(); addTask(); } if (e.target.id === 'rule') { e.preventDefault(); addRule(); } });
  main.addEventListener('input', function (e) {
    if (e.target.id === 'check') { S.check = e.target.value; save(); chrome(); }
    if (e.target.id === 'where' || e.target.id === 'who') { keepFields(); save(); $('#sp').textContent = scheduleText(); }
  });

  function send() {
    var c = counts(), b = S.tasks[S.pick].b, text = buildText();
    var w = null; try { w = window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank'); } catch (e) {}
    if (w) { try { w.opener = null; } catch (e) {} } else location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    ev('lb_send', { role: S.role, result: S.result, tries: S.tries, rules: S.rules.length, bucket: b, det: c.det, prob: c.prob, hum: c.hum });
    S.sent = true; save(); render();
  }

  render();
  ev('lb_open', { step: S.step, returning: !!S.role });
})();
