/* Assignment 2 desk: holds the learner's files in this browser, builds each paste, and does the counting by rule.
   It calls no LLM. Pure functions sit in A2 (tested by _plan/lecture-16/desk.test.mjs); the page wiring is below. */
var A2 = (function () {
  var TPL = {
    me: '# Me\n\nI write this file. An LLM reads it first and never changes it.\n\n## My North Star\nBy [month and year], I am [role] doing [thing] at [level, income or scale].\n\n## How I judge what I save\n(nothing yet)\n',
    now: '# Now\n\nWhat is true this week. I rewrite the first two lines every Monday.\n\n- This week I am working on:\n- This week I have time for: [minutes a day]\n\n## Do next\nSteps my brain proposed and I said yes to. I tick the ones I did.\n',
    told: '# Told\n\nThings I have told my brain, one dated line each.\n\n',
    gaps: '# Gaps\n\nWhere my brain judged wrong, and why. The why is the part only I can write.\n\n',
    log: '# Log\n\nOne line per thing I gave my brain: date · title · what it said · what I say.\n\n'
  };
  var RULES = '# Rules for my brain\n\nYou are reading my second brain: plain files I paste after these rules. Follow these rules for this whole chat.\n\n1. Read me.md, now.md and told.md before you answer. Use only what I pasted in this chat, not what you remember about me.\n2. Your one job: I give you one thing I saved (a title, or the text). Say whether it is worth my time for my North Star, this week.\n3. Reply in exactly this shape and nothing else:\n\nVerdict: signal, noise or not sure\nBecause: "the one line that decided it, copied word for word from me.md, now.md or told.md"\nDo next: one step I can finish in under 30 minutes (only for signal; otherwise write: none)\n\n4. Quote the line that decided it: one of my rules, or a line from now.md or told.md. Quote my North Star only when no other line applies. Quote one line only.\n5. Check now.md before you say signal: if it is not the work of this week, or I have no time for it this week, it is noise for now.\n6. If what I gave you is not enough to judge, the verdict is not sure. Do not guess.\n7. You never change my files. If you think me.md needs a new rule, add one last line starting "Proposed rule:" and wait for me.\n8. A question about the 100xEngineers course is answered from the 100x brain at https://100x-brain.fastmcp.app/ and not from your memory. If you cannot open it, say so.\n9. Anything else that my files do not hold: say "not known".\n';
  var RULE_ASK = 'Here is where an LLM judged things I saved wrong, and why. Write one rule, one sentence of at most 20 words, that would fix the pattern. Start it with "Signal:" or "Noise:". Describe a kind of thing. Never name one of these items: the rule must work on something I save tomorrow. Write it about "me", not "you".';

  function label(s) {
    s = (s || '').toLowerCase().replace(/[^a-z ]/g, ' ').trim();
    if (/^s(ignal)?\b/.test(s)) return 'signal';
    if (/^n(oise)?\b/.test(s) && !/^not/.test(s)) return 'noise';
    return 'not sure';
  }
  /* one thing per line: title, then a tab or | , then the label. A header row is dropped. */
  function parseList(text) {
    var out = [];
    (text || '').split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var parts = line.split(/\t|\s\|\s|\|/).map(function (p) { return p.trim(); }).filter(Boolean);
      if (!parts.length) return;
      if (parts.some(function (p) { return /^(link|title|thing|mine|my label|label)s?$/i.test(p); }) && parts.every(function (p) { return p.length < 12; })) return;
      if (parts.length > 2 && /^\d+\.?$/.test(parts[0])) parts.shift();
      var title = parts[0].replace(/^\d+[.)]\s+/, ''), mine = parts.length > 1 ? label(parts[1]) : 'not sure';
      out.push({ t: title, mine: mine });
    });
    return out;
  }
  function roundPrompt(me, items) {
    return 'Below is me.md, then things I saved. For each one, guess whether it moves me closer to my North Star. Reply with one line per item: its number, a space, then signal or noise. Give your best guess for every line. No other text.\n\nme.md:\n' +
      me.trim() + '\n\nThings I saved:\n' + items.map(function (it, i) { return (i + 1) + '. ' + it.t; }).join('\n') + '\n';
  }
  /* reads "1. signal", "1: noise", "1 signal", "**3** - Noise", in any order; returns labels by index (null when missing) */
  function parseReply(text, n) {
    var got = [];
    for (var i = 0; i < n; i++) got.push(null);
    (text || '').split(/\r?\n/).forEach(function (line) {
      var m = line.match(/^\W*(\d{1,3})\b(.*)$/);
      if (!m) return;
      var k = +m[1] - 1, w = m[2].toLowerCase().match(/\b(signal|noise)\b/);
      if (k >= 0 && k < n && w && got[k] === null) got[k] = w[1];
    });
    return got;
  }
  function count(items, got) {
    var r = { sf: 0, st: 0, nf: 0, nt: 0, miss: [], unread: 0 };
    items.forEach(function (it, i) {
      if (got[i] === null) { r.unread++; return; }
      if (it.mine === 'signal') { r.st++; if (got[i] === 'signal') r.sf++; else r.miss.push(i); }
      else if (it.mine === 'noise') { r.nt++; if (got[i] === 'signal') { r.nf++; r.miss.push(i); } }
    });
    return r;
  }
  /* advice by rule. prev = the last round kept, cur = this round. A change of one thing is no change. */
  function advise(prev, cur, hasRule) {
    if (cur.st < 3 || cur.nt < 3) return { k: 'thin', t: 'Fewer than three of one kind. The counts will swing on one thing. Add more of the kind you are short of, without stretching a label.' };
    if (!prev) return cur.miss.length ? { k: 'go', t: 'This is your starting line. Say why for each row below, then ask for one rule.' } : { k: 'add', t: 'Nothing wrong in round 1. Add ten more things, harder ones, and run it again.' };
    var ds = cur.sf - prev.sf, dn = cur.nf - prev.nf;
    if (cur.sf === cur.st && cur.nf === 0 && Math.abs(ds) < 2 && Math.abs(dn) < 2) return { k: 'flat', t: 'Nothing left to fix on this list. The real test is new things: go on to Today.' };
    if (ds <= -2) return { k: 'worse', t: 'The rule throws out signal: ' + (-ds) + ' fewer found. Losing signal costs more than reading noise. Remove the rule or make it narrower.' };
    if (dn >= 2) return { k: 'worse', t: 'The rule lets in more noise: ' + dn + ' more called signal. Remove it or make it narrower.' };
    if (dn <= -2 && ds >= -1) return { k: 'keep', t: 'Keep the rule: ' + (-dn) + ' fewer noise called signal, and signal held.' };
    if (ds >= 2 && dn <= 1) return { k: 'keep', t: 'Keep the rule: ' + ds + ' more signal found.' };
    return { k: 'flat', t: 'No real change. One thing either way also happens when you ask the same question twice. ' + (hasRule ? 'A rule that changes nothing is not worth keeping. Remove it and try a different one.' : '') };
  }
  function addRule(me, rule) {
    rule = rule.trim().replace(/^[-*]\s*/, '');
    var head = '## How I judge what I save';
    if (me.indexOf(head) < 0) return me.replace(/\s*$/, '\n\n' + head + '\n- ' + rule + '\n');
    var i = me.indexOf(head) + head.length, rest = me.slice(i), next = rest.search(/\n## /);
    var body = (next < 0 ? rest : rest.slice(0, next)).replace(/\(nothing yet\)/, '').replace(/\s+$/, ''), tail = next < 0 ? '' : rest.slice(next);
    return me.slice(0, i) + (body ? body : '') + '\n- ' + rule + '\n' + tail;
  }
  function removeRule(me, rule) {
    return me.split('\n').filter(function (l) { return l.replace(/^[-*]\s*/, '').trim() !== rule.trim(); }).join('\n');
  }
  function rulesIn(me) {
    var head = '## How I judge what I save', i = me.indexOf(head);
    if (i < 0) return [];
    var rest = me.slice(i + head.length), next = rest.search(/\n## /);
    return (next < 0 ? rest : rest.slice(0, next)).split('\n').map(function (l) { return l.replace(/^[-*]\s*/, '').trim(); }).filter(function (l) { return l && l !== '(nothing yet)'; });
  }
  function ruleAsk(me, lines) {
    var have = rulesIn(me);
    return RULE_ASK + (have.length ? '\n\nMy rules so far. Do not repeat one:\n' + have.map(function (r) { return '- ' + r; }).join('\n') : '') + '\n\nWhere it was wrong:\n' + lines.join('\n') + '\n';
  }
  function northStar(me) { var m = me.match(/## My North Star\s*\n+([^\n#]+)/); return m ? m[1].trim() : ''; }
  function dayPaste(files, date, item) {
    return RULES + '\n--- me.md ---\n' + files.me.trim() + '\n\n--- now.md ---\n' + files.now.trim() + '\n\n--- told.md ---\n' + files.told.trim() +
      '\n\n--- today ---\nToday is ' + date + '.\nThe thing I saved:\n' + item.trim() + '\n';
  }
  function norm(s) { return (s || '').toLowerCase().replace(/[*_`"“”‘’'>#]/g, '').replace(/^\s*[-•]\s*/gm, '').replace(/\s+/g, ' ').trim(); }
  /* the check by rule: is the quoted line really in one of the three files? */
  function parseVerdict(reply, files) {
    var r = { verdict: null, quote: '', next: '', where: null, proposed: '' };
    var v = (reply || '').match(/verdict\W*?(signal|noise|not sure)/i);
    if (v) r.verdict = v[1].toLowerCase();
    var b = (reply || '').match(/because\s*:?\s*\**\s*(.+)/i);
    if (b) { var qs = b[1].match(/["“][^"”]+["”]/g); r.quote = (qs ? qs[qs.length - 1].slice(1, -1) : b[1]).trim(); }
    var d = (reply || '').match(/do next\s*:?\s*\**\s*(.+)/i);
    if (d) r.next = d[1].replace(/\*+/g, '').trim();
    if (/^none\.?$/i.test(r.next)) r.next = '';
    var p = (reply || '').match(/proposed rule\s*:?\s*\**\s*(.+)/i);
    if (p) r.proposed = p[1].trim();
    var nq = norm(r.quote).replace(/[.…]+$/, '');
    var ns = norm(northStar(files.me));
    if (nq.length >= 12 && ns && ns.indexOf(nq) >= 0) r.weak = true;
    if (nq.length >= 12) ['me', 'now', 'told'].some(function (k) { if (norm(files[k]).indexOf(nq) >= 0) { r.where = k + '.md'; return true; } });
    return r;
  }
  function week(days) {
    var w = { n: days.length, agree: 0, held: 0, unsure: 0, proposed: 0, yes: 0, dates: 0 }, seen = {};
    days.forEach(function (d) {
      if (!seen[d.date]) { seen[d.date] = 1; w.dates++; }
      if (d.held) w.held++;
      var eff = d.held ? 'not sure' : d.verdict;
      if (eff === 'not sure') w.unsure++;
      if (eff === d.mine) w.agree++;
      if (d.next) w.proposed++;
      if (d.yes) w.yes++;
    });
    return w;
  }
  function card(S) {
    var items = parseList(S.list), ns = items.filter(function (i) { return i.mine === 'signal'; }).length, nn = items.filter(function (i) { return i.mine === 'noise'; }).length;
    var w = week(S.days), rules = rulesIn(S.files.me), c = S.card || {};
    var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
    var rows = S.rounds.map(function (r, i) { return pad(i + 1, 6) + '| ' + pad(r.sf + ' of ' + r.st, 13) + '| ' + pad(r.nf + ' of ' + r.nt, 20) + '| ' + r.rule + (r.removed ? ' (removed)' : ''); });
    var gapLines = (S.files.gaps.match(/^- /gm) || []).length, toldLines = (S.files.told.match(/^- /gm) || []).length;
    return 'MY HARNESS CARD\n\n' +
      'PART 1, THE FILTER: ' + items.length + ' things I saved (' + ns + ' signal, ' + nn + ' noise)\n' +
      'Round | Signal found | Noise called signal | Rule added\n' + (rows.length ? rows.join('\n') : '(no rounds yet)') + '\n\n' +
      'PART 2, THE WEEK: ' + w.n + ' new things on ' + w.dates + ' different day' + (w.dates === 1 ? '' : 's') + ', each judged before any rule was written on it\n' +
      'Agreed with me: ' + w.agree + ' of ' + w.n + '. Held by the check: ' + w.held + '. Not sure: ' + w.unsure + '.\n' +
      'Next steps it proposed: ' + w.proposed + '. I said yes to: ' + w.yes + '.\n\n' +
      'PART 3, THE HARNESS\n' +
      'My rules now:\n' + (rules.length ? rules.map(function (r) { return '- ' + r; }).join('\n') : '(none)') + '\n' +
      'Context (what the LLM reads): me.md with my North Star and ' + rules.length + ' rule' + (rules.length === 1 ? '' : 's') + ', now.md, told.md (' + toldLines + ' line' + (toldLines === 1 ? '' : 's') + '), the thing I saved.\n' +
      'Checks: by rule, the line it quotes must be in my files (' + w.held + ' held). By judgment, me (' + w.agree + ' of ' + w.n + ').\n' +
      'Feedback: gaps.md (' + gapLines + ' line' + (gapLines === 1 ? '' : 's') + '), then one rule I approve.\n' +
      'Action: it proposes one next step, I say yes. Connected to: ' + (c.connect || '') + '\n\n' +
      'A rule that made a number worse, and what I did (none? say so):\n' + (c.worse || '') + '\n\n' +
      'One job I would hand over next, and to what (code that follows rules, or an LLM):\n' + (c.hand || '') + '\n\n' +
      'One question the 100x brain could not answer for me (it answered everything? say what you asked):\n' + (c.brainq || '') + '\n';
  }
  return { TPL: TPL, RULES: RULES, RULE_ASK: RULE_ASK, label: label, parseList: parseList, roundPrompt: roundPrompt, parseReply: parseReply, count: count, advise: advise,
    ruleAsk: ruleAsk, northStar: northStar, addRule: addRule, removeRule: removeRule, rulesIn: rulesIn, dayPaste: dayPaste, parseVerdict: parseVerdict, week: week, card: card, norm: norm };
})();
if (typeof module !== 'undefined') module.exports = A2;

if (typeof document !== 'undefined') (function () {
  var KEY = 'a2desk.v1', $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.files) S = { files: JSON.parse(JSON.stringify(A2.TPL)), list: '', rounds: [], days: [], card: {}, pending: '', why: {} };
  ['me', 'now', 'told', 'gaps', 'log'].forEach(function (k) { if (typeof S.files[k] !== 'string') S.files[k] = A2.TPL[k]; });
  S.why = S.why || {}; S.card = S.card || {}; S.rounds = S.rounds || []; S.days = S.days || [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ev(name, props) { if (window.posthog && posthog.capture) posthog.capture(name, props || {}); }
  function copy(text, btn) {
    var label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { btn.textContent = 'Copied'; }, function () {
      var ta = $('#fallback'); ta.hidden = false; ta.value = text; ta.focus(); ta.select(); btn.textContent = 'Select all and copy, below';
    });
    setTimeout(function () { btn.textContent = label; }, 2400);
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* tabs */
  function show(tab) {
    $$('.dtab').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === tab ? 'true' : 'false'); });
    $$('.pane').forEach(function (p) { p.hidden = p.id !== 'pane-' + tab; });
    if (tab === 'card') renderCard();
    if (tab === 'rounds') renderRounds();
    if (tab === 'today') renderDays();
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
  }
  $$('.dtab').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.tab); }); });

  /* files */
  ['me', 'now', 'told', 'gaps', 'log'].forEach(function (k) {
    var ta = $('#f-' + k); ta.value = S.files[k];
    ta.addEventListener('input', function () { S.files[k] = ta.value; save(); });
  });
  function syncFiles() { ['me', 'now', 'told', 'gaps', 'log'].forEach(function (k) { $('#f-' + k).value = S.files[k]; }); save(); }
  $('#rulesText').textContent = A2.RULES;
  $$('[data-dl]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.dl, a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([k === 'rules' ? A2.RULES : S.files[k]], { type: 'text/markdown' })); a.download = k + '.md'; a.click();
    });
  });
  $('#toldAdd').addEventListener('click', function () {
    var v = $('#toldIn').value.trim(); if (!v) return;
    S.files.told = S.files.told.replace(/\s*$/, '\n') + '- ' + today() + ' · ' + v + '\n'; $('#toldIn').value = ''; syncFiles();
    $('#toldMsg').textContent = 'Added to told.md.'; ev('a2_told');
  });

  /* rounds */
  var listTa = $('#list'), replyTa = $('#reply');
  listTa.value = S.list; replyTa.value = S.reply || '';
  listTa.addEventListener('input', function () { S.list = listTa.value; save(); renderRounds(); });
  replyTa.addEventListener('input', function () { S.reply = replyTa.value; save(); renderRounds(); });
  $('#copyRound').addEventListener('click', function () {
    var items = A2.parseList(S.list);
    if (!items.length) { $('#listMsg').textContent = 'Add your list first.'; return; }
    copy(A2.roundPrompt(S.files.me, items), this); ev('a2_round_prompt', { round: S.rounds.length + 1, things: items.length });
  });
  function lastKept() { for (var i = S.rounds.length - 1; i >= 0; i--) if (!S.rounds[i].removed) return S.rounds[i]; return null; }
  function renderRounds() {
    var items = A2.parseList(S.list), ns = 0, nn = 0, nu = 0;
    items.forEach(function (i) { if (i.mine === 'signal') ns++; else if (i.mine === 'noise') nn++; else nu++; });
    var northBlank = /\[month and year\]/.test(S.files.me);
    $('#listMsg').innerHTML = items.length ? '<b>' + items.length + '</b> things: ' + ns + ' signal, ' + nn + ' noise' + (nu ? ', ' + nu + ' not sure (left out of the counts)' : '') + '.' +
      (northBlank ? ' <span class="warn">Your North Star in me.md is still the blank line. Write it first, in Files.</span>' : '') : 'One thing per line. Copy the two columns from a sheet and paste them here, or type: title | signal';
    $('#roundNo').textContent = S.rounds.length + 1;
    $('#roundRule').textContent = S.rounds.length ? (S.pending ? 'Rule being tested: ' + S.pending : 'No new rule yet. Add one below, then run the round.') : 'No rules yet. The LLM has only your North Star.';
    var out = $('#roundOut');
    if (!items.length || !replyTa.value.trim()) { out.hidden = true; }
    else {
      var got = A2.parseReply(replyTa.value, items.length), c = A2.count(items, got), prev = lastKept(), adv = A2.advise(prev, c, !!S.pending);
      out.hidden = false;
      var h = '';
      if (c.unread) h += '<p class="warn">Could not read a label for ' + c.unread + ' of ' + items.length + ' lines. Ask again in a new chat: every line needs its number, then signal or noise.</p>';
      h += '<div class="nums"><div><b>' + c.sf + ' of ' + c.st + '</b><span>Signal found</span></div><div><b>' + c.nf + ' of ' + c.nt + '</b><span>Noise called signal</span></div></div>';
      h += '<p class="adv ' + adv.k + '">' + esc(adv.t) + '</p>';
      if (c.miss.length) {
        h += '<p class="lab">Where you disagree. Say why, in your own words. If the LLM was right, change your label.</p><ul class="miss">';
        c.miss.forEach(function (i) {
          h += '<li><div><b>' + esc(items[i].t) + '</b><span>You: ' + items[i].mine + ' · LLM: ' + got[i] + '</span></div>' +
            '<input type="text" data-why="' + i + '" placeholder="Why? For example: I read it, but I had nothing to use it on" value="' + esc(S.why[items[i].t] || '') + '">' +
            '<button class="btn ghost sm" type="button" data-flip="' + i + '">The LLM was right</button></li>';
        });
        h += '</ul>';
      }
      h += '<p><button class="btn" type="button" id="saveRound">Save round ' + (S.rounds.length + 1) + '</button> <span id="saveMsg" class="warn"></span></p>';
      out.innerHTML = h;
      $$('[data-why]').forEach(function (inp) { inp.addEventListener('input', function () { S.why[items[+inp.dataset.why].t] = inp.value; save(); }); });
      $$('[data-flip]').forEach(function (b) {
        b.addEventListener('click', function () {
          var it = items[+b.dataset.flip], to = it.mine === 'signal' ? 'noise' : 'signal', done = false;
          S.list = S.list.split(/\r?\n/).map(function (line) {
            if (done || line.indexOf(it.t) < 0) return line;
            done = true; return it.t + '\t' + to;
          }).join('\n');
          listTa.value = S.list; save(); renderRounds(); ev('a2_label_changed');
        });
      });
      $('#saveRound').addEventListener('click', function () {
        if (c.unread) { $('#saveMsg').textContent = 'Some lines have no label yet.'; return; }
        var missing = c.miss.filter(function (i) { return (S.why[items[i].t] || '').trim().split(/\s+/).length < 3; });
        $$('[data-why]').forEach(function (inp) { inp.classList.toggle('need', missing.indexOf(+inp.dataset.why) >= 0); });
        if (missing.length) { $('#saveMsg').textContent = 'Say why for the ' + missing.length + ' marked row' + (missing.length === 1 ? '' : 's') + '. A few words each.'; return; }
        var n = S.rounds.length + 1, lines = c.miss.map(function (i) { return '- ' + items[i].t + ' · it said ' + got[i] + ', I say ' + items[i].mine + ' · why: ' + S.why[items[i].t].trim(); });
        if (lines.length) S.files.gaps = S.files.gaps.replace(/\s*$/, '\n\n') + '## Round ' + n + '\n' + lines.join('\n') + '\n';
        var brought = A2.rulesIn(S.files.me).length;
        S.rounds.push({ rule: S.pending || (n === 1 && brought ? brought + ' rule' + (brought === 1 ? '' : 's') + ' I already had' : 'none'), sf: c.sf, st: c.st, nf: c.nf, nt: c.nt, got: got, gaps: lines });
        S.pending = ''; S.reply = ''; replyTa.value = ''; syncFiles(); renderRounds();
        ev('a2_round_saved', { round: n, signal_found: c.sf, signal_total: c.st, noise_called_signal: c.nf, noise_total: c.nt });
        $('#ruleBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    /* table */
    var t = $('#roundsTable');
    if (!S.rounds.length) { t.innerHTML = ''; $('#ruleBox').hidden = true; return; }
    var rules = A2.rulesIn(S.files.me);
    t.innerHTML = '<table><thead><tr><th>Round</th><th>Signal found</th><th>Noise called signal</th><th>Rule added</th><th></th></tr></thead><tbody>' + S.rounds.map(function (r, i) {
      var live = r.rule !== 'none' && !r.removed && rules.indexOf(r.rule) >= 0;
      return '<tr' + (r.removed ? ' class="gone"' : '') + '><td>' + (i + 1) + '</td><td>' + r.sf + ' of ' + r.st + '</td><td>' + r.nf + ' of ' + r.nt + '</td><td>' + esc(r.rule) + (r.removed ? ' (removed)' : '') + '</td><td>' +
        (live ? '<button class="btn ghost sm" type="button" data-rm="' + i + '">Remove this rule</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
    $$('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = S.rounds[+b.dataset.rm]; S.files.me = A2.removeRule(S.files.me, r.rule); r.removed = true; syncFiles(); renderRounds(); ev('a2_rule_removed');
      });
    });
    var last = S.rounds[S.rounds.length - 1];
    $('#ruleBox').hidden = false;
    $('#ruleLead').textContent = S.pending ? 'Rule added to me.md. Now run round ' + (S.rounds.length + 1) + ' above: new chat, same LLM.' :
      (last.gaps && last.gaps.length ? 'Round ' + S.rounds.length + ' is saved, and its rows are in gaps.md. Now ask for one rule.' : 'Round ' + S.rounds.length + ' is saved with nothing wrong. Add harder things to your list, or go on to the week.');
    $('#copyAsk').hidden = !(last.gaps && last.gaps.length) || !!S.pending;
  }
  $('#copyAsk').addEventListener('click', function () {
    var last = S.rounds[S.rounds.length - 1];
    copy(A2.ruleAsk(S.files.me, last.gaps), this); ev('a2_rule_ask', { round: S.rounds.length });
  });
  $('#ruleAdd').addEventListener('click', function () {
    var v = $('#ruleIn').value.trim();
    if (v.split(/\s+/).length < 4) { $('#ruleMsg').textContent = 'Write the rule as one full sentence.'; return; }
    var items = A2.parseList(S.list), named = items.filter(function (i) { return i.t.length > 14 && v.toLowerCase().indexOf(i.t.toLowerCase().slice(0, 24)) >= 0; });
    if (named.length) { $('#ruleMsg').textContent = 'This rule names one of your items. Describe the kind of thing instead.'; return; }
    S.files.me = A2.addRule(S.files.me, v); S.pending = v; $('#ruleIn').value = ''; $('#ruleMsg').textContent = ''; syncFiles(); renderRounds();
    ev('a2_rule_added', { round: S.rounds.length + 1 });
    $('#roundTop').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* today */
  var D = S.draft || (S.draft = { item: '', reply: '', mine: '', why: '', yes: false });
  $('#dDate').value = today();
  $('#dItem').value = D.item; $('#dReply').value = D.reply; $('#dWhy').value = D.why;
  $('#dItem').addEventListener('input', function () { D.item = this.value; save(); });
  $('#dReply').addEventListener('input', function () { D.reply = this.value; save(); renderDay(); });
  $('#dWhy').addEventListener('input', function () { D.why = this.value; save(); });
  $('#copyDay').addEventListener('click', function () {
    if (!D.item.trim()) { $('#dayMsg').textContent = 'Paste the thing you saved first: its title, or the text.'; return; }
    $('#dayMsg').textContent = ''; copy(A2.dayPaste(S.files, $('#dDate').value || today(), D.item), this); ev('a2_day_paste', { day: S.days.length + 1 });
  });
  $$('[data-mine]').forEach(function (b) { b.addEventListener('click', function () { D.mine = b.dataset.mine; save(); renderDay(); }); });
  $('#dYes').addEventListener('change', function () { D.yes = this.checked; save(); });
  function renderDay() {
    var box = $('#dayOut');
    if (!D.reply.trim()) { box.hidden = true; return; }
    var v = A2.parseVerdict(D.reply, S.files); box.hidden = false;
    var held = !v.verdict || !v.where, eff = held ? 'not sure' : v.verdict;
    $('#dVerdict').innerHTML = v.verdict ? 'It says: <b>' + v.verdict + '</b>' : '<span class="warn">No verdict found. The reply must start with "Verdict:". Ask again in a new chat.</span>';
    $('#dCheck').className = 'chk ' + (v.where ? 'ok' : 'held');
    $('#dCheck').innerHTML = v.where ? 'Check passed. The line it quotes is in your ' + v.where + ': <q>' + esc(v.quote) + '</q>' + (v.weak ? ' That is your North Star, which fits almost anything. The check only shows the line is real. Whether it fits is your call.' : ' The check only shows the line is real. Whether it fits is your call.') :
      'Held. ' + (v.quote ? 'The line it quotes is not in your files: <q>' + esc(v.quote) + '</q>' : 'It quoted nothing from your files.') + ' Count this one as not sure.';
    $$('[data-mine]').forEach(function (b) { b.setAttribute('aria-pressed', D.mine === b.dataset.mine ? 'true' : 'false'); });
    $('#dWhyRow').hidden = !D.mine || D.mine === eff;
    $('#dWhy').placeholder = eff === 'not sure' ? 'It could not decide. What would have told it? (optional) This goes to gaps.md' : 'You disagree. Why? This goes to gaps.md';
    $('#dNextRow').hidden = !v.next;
    if (D.nextFor !== D.reply) { D.nextFor = D.reply; D.next = v.next; }
    if ($('#dNext').value !== D.next) $('#dNext').value = D.next || '';
    $('#dYes').checked = !!D.yes;
    $('#dAskBrain').href = '/c8/100x-brain/?q=' + encodeURIComponent('Which lecture helps me do this: ' + (D.next || ''));
    $('#dProp').hidden = !v.proposed; $('#dProp').textContent = v.proposed ? 'It proposed a rule: ' + v.proposed + ' Add it in Rounds only if you agree.' : '';
  }
  $('#dNext').addEventListener('input', function () { D.next = this.value; save(); $('#dAskBrain').href = '/c8/100x-brain/?q=' + encodeURIComponent('Which lecture helps me do this: ' + D.next); });
  $('#saveDay').addEventListener('click', function () {
    var v = A2.parseVerdict(D.reply, S.files), held = !v.verdict || !v.where, eff = held ? 'not sure' : v.verdict, msg = $('#saveDayMsg');
    if (!D.item.trim() || !D.reply.trim()) { msg.textContent = 'Paste the thing and the reply first.'; return; }
    if (!D.mine) { msg.textContent = 'Give your own call first.'; return; }
    var differs = eff !== 'not sure' && D.mine !== eff;
    if (differs && D.why.trim().split(/\s+/).length < 3) { msg.textContent = 'You disagree. Say why, a few words.'; return; }
    var date = $('#dDate').value || today(), title = D.item.trim().split(/\r?\n/)[0], next = (D.next || '').trim(), note = D.why.trim();
    if (title.length > 90) title = title.slice(0, 90).replace(/\s+\S*$/, '') + '…';
    S.files.log = S.files.log.replace(/\s*$/, '\n') + '- ' + date + ' · ' + title + ' · it said ' + (v.verdict || 'nothing') + (held ? ' (held)' : '') + ' · I say ' + D.mine + '\n';
    if (differs || (eff === 'not sure' && note)) { if (S.files.gaps.indexOf('## The week') < 0) S.files.gaps = S.files.gaps.replace(/\s*$/, '\n\n') + '## The week\n'; S.files.gaps = S.files.gaps.replace(/\s*$/, '\n') + '- ' + title + ' · it said ' + eff + ', I say ' + D.mine + ' · why: ' + note + '\n'; }
    if (next && D.yes) S.files.now = S.files.now.replace(/\s*$/, '\n') + '- [ ] ' + next + ' (from: ' + title + ')\n';
    S.days.push({ date: date, t: title, verdict: v.verdict || 'not sure', held: held, mine: D.mine, why: (differs || eff === 'not sure') ? note : '', next: next, yes: !!(next && D.yes) });
    ev('a2_day_saved', { day: S.days.length, verdict: v.verdict || 'none', held: held, agreed: D.mine === eff, said_yes: !!(v.next && D.yes) });
    D.item = D.reply = D.mine = D.why = D.next = ''; D.yes = false; $('#dItem').value = $('#dReply').value = $('#dWhy').value = ''; msg.textContent = '';
    syncFiles(); renderDay(); renderDays();
  });
  function renderDays() {
    renderDay();
    var w = A2.week(S.days), el = $('#daysTable');
    $('#dayNo').textContent = S.days.length + 1;
    var doneToday = S.days.some(function (d) { return d.date === ($('#dDate').value || today()); });
    $('#sameDay').hidden = !doneToday;
    if (!S.days.length) { el.innerHTML = ''; $('#weekAsk').hidden = true; return; }
    el.innerHTML = '<div class="nums"><div><b>' + w.agree + ' of ' + w.n + '</b><span>Agreed with you</span></div><div><b>' + w.held + '</b><span>Held by the check</span></div><div><b>' + w.dates + '</b><span>Different days</span></div><div><b>' + w.yes + ' of ' + w.proposed + '</b><span>Next steps you said yes to</span></div></div>' +
      '<table><thead><tr><th>Date</th><th>Thing</th><th>It said</th><th>You say</th></tr></thead><tbody>' + S.days.map(function (d) {
        return '<tr><td>' + esc(d.date.slice(5)) + '</td><td>' + esc(d.t) + '</td><td>' + d.verdict + (d.held ? ' (held)' : '') + '</td><td>' + d.mine + '</td></tr>';
      }).join('') + '</tbody></table>';
    var gaps = S.days.filter(function (d) { return d.why; });
    $('#weekAsk').hidden = S.days.length < 5;
    $('#copyWeekAsk').hidden = !gaps.length;
    $('#weekLead').textContent = gaps.length ? 'Ask for one rule from this week\'s gaps. Add it only if you agree.' : 'No gaps this week. Nothing to add: go on to the Card.';
  }
  $('#copyWeekAsk').addEventListener('click', function () {
    var lines = S.days.filter(function (d) { return d.why; }).map(function (d) { return '- ' + d.t + ' · it said ' + (d.held ? 'not sure' : d.verdict) + ', I say ' + d.mine + ' · why: ' + d.why; });
    copy(A2.ruleAsk(S.files.me, lines), this); ev('a2_week_rule_ask');
  });

  $('#weekRuleAdd').addEventListener('click', function () {
    var v = $('#weekRuleIn').value.trim();
    if (v.split(/\s+/).length < 4) { $('#weekRuleMsg').textContent = 'Write the rule as one full sentence.'; return; }
    S.files.me = A2.addRule(S.files.me, v); $('#weekRuleIn').value = ''; $('#weekRuleMsg').textContent = 'Added to me.md. It is tested on what you save next.'; syncFiles(); ev('a2_week_rule_added');
  });
  $('#dDate').addEventListener('change', renderDays);

  /* card */
  ['connect', 'worse', 'hand', 'brainq'].forEach(function (k) {
    var el = $('#c-' + k); el.value = S.card[k] || '';
    el.addEventListener('input', function () { S.card[k] = el.value; save(); renderCard(); });
  });
  function renderCard() { $('#cardText').textContent = A2.card(S); }
  $('#copyCard').addEventListener('click', function () {
    copy(A2.card(S) + '\n\n===== me.md =====\n' + S.files.me.trim() + '\n\n===== now.md =====\n' + S.files.now.trim() + '\n\n===== told.md =====\n' + S.files.told.trim() + '\n\n===== gaps.md =====\n' + S.files.gaps.trim() + '\n\n===== log.md =====\n' + S.files.log.trim() + '\n', this);
    ev('a2_submission_copied', { rounds: S.rounds.length, days: S.days.length });
  });
  $('#backup').addEventListener('click', function () {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'my-brain-desk.json'; a.click();
  });
  $('#restore').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () { try { var j = JSON.parse(rd.result); if (j && j.files) { localStorage.setItem(KEY, JSON.stringify(j)); location.reload(); } } catch (e) { $('#restoreMsg').textContent = 'That file is not a desk backup.'; } };
    rd.readAsText(f);
  });

  show(/^#(files|rounds|today|card)$/.test(location.hash) ? location.hash.slice(1) : (S.rounds.length >= 3 ? 'today' : (/\[month and year\]/.test(S.files.me) ? 'files' : 'rounds')));
})();
