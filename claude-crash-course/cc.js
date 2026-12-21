/* Teach Claude your job: what each "Try it" card does. The step engine (one step at a time, the bar, progress)
   is the shared /office-hour/second-brain/tut.js, loaded before this file; its helpers are on window.TUT.
   What the learner types (their task, how they judge, their checks) stays on this device (localStorage 'cc.me')
   and fills the prompts and the skill file. The tries shown in steps 4 and 8 are real runs on Claude Sonnet,
   21 Dec 2026: word counts by code (wc -w), the two questions answered by a second reader in a fresh session. */
(function () {
  var U = window.TUT, $ = U.$, $$ = U.$$, esc = U.esc;
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function early(card, fn) { card.addEventListener('opened', function (e) { if (!e.detail.won) fn(); }); }

  /* ---------- what the learner typed ---------- */
  var KEY = 'cc.me', me; try { me = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { me = {}; }
  function paint() {
    $$('[data-fill]').forEach(function (el) {
      var v = (me[el.getAttribute('data-fill')] || '').trim();
      el.textContent = v || el.getAttribute('data-ph'); el.classList.toggle('has', !!v);
    });
    skill();
  }
  $$('[data-bind]').forEach(function (inp) {
    var k = inp.getAttribute('data-bind'); inp.value = me[k] || '';
    inp.addEventListener('input', function () {
      me[k] = inp.value; try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {}
      $$('[data-bind="' + k + '"]').forEach(function (o) { if (o !== inp) o.value = inp.value; });
      paint();
    });
  });

  /* ---------- the skill file ---------- */
  function slug(s) {
    var w = String(s || '').toLowerCase().replace(/claude|anthropic/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
      .filter(function (x) { return x && ['turn', 'my', 'the', 'a', 'an', 'into', 'for', 'to', 'of', 'i', 'and'].indexOf(x) < 0; });
    return w.slice(0, 4).join('-').slice(0, 48).replace(/-+$/, '') || 'my-task';
  }
  function sentence(s) { s = String(s || '').replace(/\s+/g, ' ').trim().replace(/[.]+$/, ''); return s; }
  function skillText(o) {
    var task = sentence(o.task) || '[your task]', when = sentence(o.when).replace(/^use when\s*/i, '') || '[the words you would type]';
    var desc = (task + '. Use when ' + when + '.').replace(/[<>]/g, '').replace(/\\/g, '').replace(/"/g, "'").slice(0, 1000);
    return '---\nname: ' + (o.name || slug(o.task)) + '\ndescription: "' + desc + '"\n---\n\n' +
      '## Goal\n' + task + '.\n\n' +
      '## How I judge this task\n' + ((o.judge || '').trim() || '[paste from step 3]') + '\n\n' +
      '## Checks\n' + ((o.checks || '').trim() || '[paste from step 3]') + '\n\n' +
      '## How to run\n' +
      '1. Do the job. Write the work and nothing else.\n' +
      '2. Check the work. One line per check: check | yes or no | why, in a few words. For a rule, count. Do not estimate. Be strict: not sure means no.\n' +
      '3. If a check said no, go again and fix only that.\n' +
      '4. Stop when every check says yes, or after 3 tries, or the moment you would have to guess something only I know. Then do not write. Ask me in one line.\n' +
      '5. Show the final work, then one line per check.\n\n' +
      '## What earlier runs got wrong\nRead this list before every try. Only I add lines.\n' + (o.gaps || '- (nothing yet)') + '\n\n' +
      '## After a run\nAsk me: would you use this as it is? If I say no, propose one line for the list above, or one new check. I decide.\n';
  }
  $('#skillEx').textContent = skillText({
    name: 'friday-update', task: 'Write my Friday update', when: 'I paste a week of notes, or ask for a weekly update, a status update or a Friday update for my VP',
    judge: 'The person who reads this: Anita, my VP. She reads the first two lines and stops.\n- Good work always puts the decision I need in the first two lines.\n- I never bury a decision under a list of what I did.\n- I say what each option costs, so she can decide without asking me back.\n- I leave out anything that does not change what she does or knows, like a sick day.',
    checks: '- By rule: at most 90 words.\n- By judgment: could Anita make the decision from the update alone, without asking me anything?\n- By judgment: for everything that is stuck, does it name who has to move next?'
  });
  function skill() { $('#skillOut').textContent = skillText(me); $('#skillName').textContent = slug(me.task) + '/SKILL.md'; }

  /* a zip with one stored file, <name>/SKILL.md: the shape Claude's upload asks for */
  function crc32(u) { var c, t = [], n, k, r = -1; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } for (n = 0; n < u.length; n++) r = t[(r ^ u[n]) & 255] ^ (r >>> 8); return (r ^ -1) >>> 0; }
  function zip(path, text) {
    var enc = new TextEncoder(), name = enc.encode(path), data = enc.encode(text), crc = crc32(data), d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var out = new Uint8Array(30 + name.length + data.length + 46 + name.length + 22), v = new DataView(out.buffer), p = 0;
    function w16(x) { v.setUint16(p, x, true); p += 2; } function w32(x) { v.setUint32(p, x, true); p += 4; }
    function put(b) { out.set(b, p); p += b.length; }
    w32(0x04034b50); w16(20); w16(0x0800); w16(0); w16(time); w16(date); w32(crc); w32(data.length); w32(data.length); w16(name.length); w16(0); put(name); put(data);
    var cd = p;
    w32(0x02014b50); w16(20); w16(20); w16(0x0800); w16(0); w16(time); w16(date); w32(crc); w32(data.length); w32(data.length); w16(name.length); w16(0); w16(0); w16(0); w16(0); w32(0); w32(0); put(name);
    var cl = p - cd;
    w32(0x06054b50); w16(0); w16(0); w16(1); w16(1); w32(cl); w32(cd); w16(0);
    return out;
  }
  window.CC = { zip: zip, skillText: skillText, slug: slug };
  $('#skillZip').addEventListener('click', function () {
    var s = slug(me.task), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([zip(s + '/SKILL.md', skillText(me))], { type: 'application/zip' })); a.download = s + '.zip';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    U.ev('cc_skill_zip', { filled: !!(me.judge && me.checks) });
  });
  $('#skillCopy').addEventListener('click', function () {
    var b = this, done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy the file'; }, 1800); U.ev('cc_skill_copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(skillText(me)).then(done, function () {}); else done();
  });
  paint();

  /* ---------- sort each row into a bin ---------- */
  function sorter(box, card, miss) {
    var bins = box.getAttribute('data-bins').split('|').map(function (b) { return b.split(':'); }), rows = $$('.srow', box), left = rows.length;
    function settle(row) { var a = row.getAttribute('data-a'); row.classList.add('ok'); $('.tag', row).textContent = bins.filter(function (b) { return b[0] === a; })[0][1]; }
    rows.forEach(function (row) {
      var h = '<span class="tag"></span><div class="bins">';
      bins.forEach(function (b) { h += '<button class="bin" type="button" data-b="' + b[0] + '">' + esc(b[1]) + '</button>'; });
      row.insertAdjacentHTML('beforeend', h + '</div>');
      $$('.bin', row).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (row.classList.contains('ok') || btn.classList.contains('no')) return;
          var right = btn.getAttribute('data-b') === row.getAttribute('data-a');
          U.ev('tut_answer', { q: box.id, right: right });
          if (!right) { btn.classList.add('shake', 'no'); U.note(card, miss, 'no'); return; }
          settle(row); left--; U.note(card, row.getAttribute('data-say') + (left ? ' ' + left + ' to go.' : ''), 'ok');
          if (!left) U.win(card);
        });
      });
    });
    early(card, function () { rows.forEach(settle); });
  }
  sorter($('#sort1'), $('#trySort'), 'Not that one. Ask: how would she know it was right?');
  sorter($('#sort2'), $('#tryReach'), 'Not that one. Is it something she knows, or something Claude must reach?');

  /* ---------- pick the right few ---------- */
  var TAG = { rule: 'wish', judgment: 'ai' };
  function picks(box, go, card, miss) {
    var need = +box.getAttribute('data-need'), all = $$('.save', box);
    function sel() { return all.filter(function (b) { return b.classList.contains('on'); }); }
    function reveal() {
      all.forEach(function (b) {
        b.disabled = true; b.classList.remove('on');
        if (b.hasAttribute('data-right')) { b.classList.add('used'); b.insertAdjacentHTML('beforeend', '<span class="marks"><span class="badge ' + (TAG[b.getAttribute('data-tag')] || 'used') + '">' + esc(b.getAttribute('data-tag')) + '</span></span>'); }
        else b.classList.add('never');
      });
      go.hidden = true;
    }
    all.forEach(function (b) {
      b.addEventListener('click', function () {
        if (!b.classList.contains('on') && sel().length >= need) { U.note(card, 'Three is the limit. Unpick one first.', ''); return; }
        b.classList.toggle('on'); var n = sel().length;
        go.disabled = n !== need; go.textContent = n === need ? 'Check' : 'Pick ' + (need - n) + ' more';
      });
    });
    go.addEventListener('click', function () {
      var ok = sel().filter(function (b) { return b.hasAttribute('data-right'); }).length;
      U.ev('tut_answer', { q: box.id, right: ok === need });
      if (ok === need) { reveal(); U.note(card, 'All three.', 'ok'); U.win(card); }
      else U.note(card, ok + ' of ' + need + ' right. ' + miss, 'no');
    });
    early(card, reveal);
  }
  picks($('#pick1'), $('#pick1go'), $('#tryChecks'), 'Would two strangers give the same answer?');
  picks($('#pick2'), $('#pick2go'), $('#tryCases'), 'Two cases that look alike count once.');

  /* ---------- step 1: the bare ask ---------- */
  (function () {
    var card = $('#tryBare'), chat = $('#bareChat');
    U.quiz($('.opts', card), { once: true, done: function () { U.play(chat).then(function () { U.win(card); }); } });
    early(card, function () { U.play(chat); });
  })();

  /* ---------- step 4: the loop, three real tries ---------- */
  var RUN1 = [
    { words: 143, dec: false, why: 'Test duration is missing, so the two options can\'t be compared.',
      work: '**Decision needed from you: cut onboarding step 3, or test it first?** I need your call to plan next week.\nStep 3 still loses 38% of users in onboarding v2, which is live to 10% of users.\n\n**Options**\n- **Cut it:** This is Ravi\'s (design) preference. Eng estimates 2 days of work. Step 3 is removed entirely.\n- **Test it:** The experiment plan is written and ready to start next week. Step 3 keeps its 38% drop while the test runs.\n\n**Blocked**\n- Legal hasn\'t replied on the pricing page terms line, now 4 days. The three copy versions are ready.\n- Pricing page goes live Wednesday only if legal replies first. That date depends on legal, not on us.\n\n**Next week**\n- Run the step 3 test or the cut, depending on your decision.\n- Pricing page live Wednesday, if legal replies.' },
    { words: 89, dec: false, why: '"[X days]" is an unfilled placeholder, so the cost of testing is unknown.',
      work: '**Decision needed: cut onboarding step 3, or test it first?** I need your call to plan next week.\nStep 3 still loses 38% of users in onboarding v2 (live to 10%).\n\n- **Cut:** Ravi\'s preference. 2 days of eng work, then step 3 is gone. No test data first.\n- **Test:** Plan is written. Runs [X days] starting next week, and step 3 keeps its 38% drop meanwhile.\n\n**Blocked:** Legal hasn\'t answered on the pricing terms line for 4 days. Pricing page goes live Wednesday only if legal replies.' },
    { words: 141, dec: false, why: 'Test length and end date are missing, so the cost of testing is open.',
      work: '**Decision needed: cut onboarding step 3, or test it first?** I need your call by Monday to plan next week.\nStep 3 still loses 38% of users in onboarding v2, which is live to 10% of users.\n\n- **Cut:** Ravi\'s preference. 2 days of eng work, then step 3 is gone. No data on whether the cut helps or hurts completion.\n- **Test:** The plan is written and I start it Monday if you approve. Step 3 keeps its 38% drop for the 10% of users on v2 until the test ends. I\'ll send you the end date Monday, once the start is confirmed.\n\n**Blocked:** Legal hasn\'t answered on the pricing page terms line for 4 days. The pricing page goes live Wednesday only if legal replies by then. Otherwise it slips, and the date depends on legal, not on us.' }
  ];
  var RUN2 = [
    { words: 80, dec: true, why: 'Both options give eng cost and test duration, and the ask is in the first line.',
      work: '**Decision needed from you: cut step 3 or test it?** Onboarding v2 is live to 10% of users, and step 3 still loses 38%.\n\n- **Cut** (Ravi\'s preference): 2 days of eng.\n- **Test:** 1 day of eng setup, then 7 days to run. The plan is written.\n\n**Blocked:** Legal has not replied on the pricing page terms line in 4 days. The pricing page goes live Wednesday only if legal replies this week. Copy is ready in 3 versions.' }
  ];
  function tryHTML(t, i, open) {
    return '<div class="tr"><div class="hd"><b>Try ' + (i + 1) + '</b><span class="ck ' + (t.words <= 90 ? 'y' : 'n') + '">' + t.words + ' words</span>' +
      '<span class="ck ' + (t.dec ? 'y' : 'n') + '">Anita can decide</span><span class="ck y">who moves next</span></div>' +
      '<p class="why">Second reader: ' + (t.dec ? '' : '<b>no.</b> ') + esc(t.why) + '</p>' +
      '<details' + (open ? ' open' : '') + '><summary>Read try ' + (i + 1) + '</summary><div class="work">' + md(t.work) + '</div></details></div>';
  }
  (function () {
    var card = $('#tryLoop'), box = $('#tries'), btn = $('#runBtn'), q = $('#loopQ'), n = 0;
    var SAY = ['Try 1: over 90 words, and the second reader said no. It goes again with both reasons.', 'Try 2: short enough now. The second reader still said no.', 'Try 3: long again, and the same no.'];
    function stop() { box.insertAdjacentHTML('beforeend', '<div class="tr stop">Stopped: 3 tries used.</div>'); btn.parentNode.hidden = true; q.hidden = false; }
    btn.addEventListener('click', function () {
      if (btn.disabled) return; btn.disabled = true; btn.textContent = 'Running try ' + (n + 1) + '…';
      U.wait(900).then(function () {
        box.insertAdjacentHTML('beforeend', tryHTML(RUN1[n], n)); U.note(card, SAY[n], n === 1 ? '' : 'no'); n++;
        U.ev('cc_loop_try', { n: n });
        if (n < RUN1.length) { btn.disabled = false; btn.textContent = 'Run try ' + (n + 1); } else { stop(); U.note(card, 'Three tries, three times no. Now answer the question below.', ''); }
      });
    });
    U.quiz($('.opts', q), { done: function () { U.win(card); } });
    early(card, function () { box.innerHTML = RUN1.map(function (t, i) { return tryHTML(t, i); }).join(''); stop(); q.hidden = true; });
  })();

  /* ---------- step 5: the description ---------- */
  (function () { var card = $('#trySkill'); U.quiz($('.opts', card), { done: function () { U.win(card); } }); })();

  /* ---------- step 7: open every file ---------- */
  (function () {
    var card = $('#tryTree'), bs = $$('#tree button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        b.classList.add('on'); var left = bs.filter(function (x) { return !x.classList.contains('on'); }).length;
        if (left) U.note(card, left + ' more to open.', ''); else { U.note(card, 'That is all of it.', 'ok'); U.win(card); }
      });
    });
    early(card, function () { bs.forEach(function (b) { b.classList.add('on'); }); });
  })();

  /* ---------- step 8: one line, then the next run ---------- */
  (function () {
    var card = $('#tryGaps'), chat = $('#gapChat'), run = $('#gapRun'), box = $('#tries2');
    function show() { box.innerHTML = tryHTML(RUN2[0], 0, true) + '<div class="tr stop good">Done on try 1. Every check said yes.</div>'; run.hidden = false; }
    U.quiz($('.opts', card), { done: function () { U.play(chat).then(function () { return U.wait(700); }).then(function () { show(); U.win(card); }); } });
    early(card, function () { U.play(chat); show(); });
  })();

  /* ---------- step 10: the moves, in order ---------- */
  (function () {
    var card = $('#tryOrder'), bs = $$('#order button'), at = 1;
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('ok')) return;
        if (+b.getAttribute('data-o') !== at) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); U.note(card, 'Not yet. Something had to exist before that.', 'no'); return; }
        b.classList.add('ok'); $('.n', b).textContent = at; b.style.order = at; at++;
        if (at > bs.length) { U.note(card, 'That is the order.', 'ok'); U.win(card); } else U.note(card, 'Yes. What came next?', 'ok');
      });
    });
    early(card, function () { bs.forEach(function (b) { var o = b.getAttribute('data-o'); b.classList.add('ok'); $('.n', b).textContent = o; b.style.order = o; }); });
  })();

  /* ---------- check yourself ---------- */
  (function () {
    var card = $('#tryCheck'), right = 0, qs = $$('.opts', card);
    qs.forEach(function (q) {
      U.quiz(q, { done: function () {
        right++; $('#checkNote').textContent = right + ' of ' + qs.length + ' right so far.';
        if (right === qs.length) { U.note(card, 'All ' + qs.length + ' right.', 'ok'); U.ev('tut_check_done'); U.win(card); }
      } });
    });
  })();
})();
