/* Assignment 2, Part 1: teach an LLM your judgment on things you saved.
   The page keeps the learner's files in this browser, builds the prompt, and scores each round by rule (+10 a pick you used, -1 a pick you did not).
   It calls no LLM. Pure functions sit in A2 (tested by _plan/lecture-16/a2.test.mjs); the page wiring is below. */
var A2 = (function () {
  var NS_BLANK = 'By [month and year], I am [role] doing [thing] at [level, income or scale].';
  var NOW_TPL = '- This week I am working on:\n- This week I have time for: [minutes a day]\n';
  var TOLD_TPL = '';
  function items(text) {
    return (text || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*(\d+[.)]|[-*•])\s+/, '').trim(); }).filter(Boolean);
  }
  function me(ns, judge) {
    return '# Me\n\n## My North Star\n' + ((ns || '').trim() || NS_BLANK) + '\n\n## How I judge what I save\n' + ((judge || '').trim() || '(nothing yet)') + '\n';
  }
  function prompt(meText, titles, round) {
    return 'Below is me.md, then ' + titles.length + ' things I saved about a month ago. Based on my North Star and how I judge what I save, which of these would I actually end up using?' +
      (round > 1 ? ' me.md ends with how you did in earlier rounds: learn from it.' : '') +
      ' Reply with the numbers only, separated by commas. If none, reply: none\n\nme.md:\n' + meText.trim() + '\n\nThings I saved:\n' +
      titles.map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n') + '\n';
  }
  /* the numbers it picked, as 0-based indexes; null when the reply holds no answer yet */
  function picks(reply, n) {
    reply = (reply || '').trim();
    if (!reply) return null;
    if (/^\W*none\b/i.test(reply)) return [];
    var out = [];
    (reply.match(/\d+/g) || []).forEach(function (s) { var k = +s - 1; if (k >= 0 && k < n && out.indexOf(k) < 0) out.push(k); });
    return out.sort(function (a, b) { return a - b; });
  }
  function score(used, picked) {
    var r = { matched: [], wrong: [], missed: [] };
    picked.forEach(function (i) { (used[i] ? r.matched : r.wrong).push(i); });
    used.forEach(function (u, i) { if (u && picked.indexOf(i) < 0) r.missed.push(i); });
    r.score = 10 * r.matched.length - r.wrong.length;
    r.max = 10 * used.filter(Boolean).length;
    return r;
  }
  function note(n, titles, r) {
    var names = function (ix) { return ix.length ? ix.map(function (i) { return titles[i]; }).join('; ') : 'none'; };
    return 'Round ' + n + ' · ' + titles.length + ' things · score ' + r.score + ' of ' + r.max + '\n' +
      '- Matched (it picked, I used): ' + names(r.matched) + '\n' +
      '- It picked, I did not use: ' + names(r.wrong) + '\n' +
      '- I used, it missed: ' + names(r.missed) + '\n';
  }
  return { NS_BLANK: NS_BLANK, NOW_TPL: NOW_TPL, TOLD_TPL: TOLD_TPL, items: items, me: me, prompt: prompt, picks: picks, score: score, note: note };
})();
if (typeof module !== 'undefined') module.exports = A2;

if (typeof document !== 'undefined') (function () {
  var KEY = 'a2.v2', $ = function (s) { return document.querySelector(s); };
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = S || {};
  S.ns = S.ns || ''; S.list = S.list || ''; S.used = S.used || {}; S.reply = S.reply || ''; S.judge = S.judge || '';
  S.now = S.now != null ? S.now : A2.NOW_TPL; S.told = S.told || ''; S.gaps = S.gaps || ''; S.rounds = S.rounds || [];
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
  function dl(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); a.download = name; a.click();
  }
  function meText() { return A2.me(S.ns, S.judge); }
  function round() { return S.rounds.length + 1; }

  /* plain fields */
  [['#ns', 'ns'], ['#list', 'list'], ['#reply', 'reply'], ['#judge', 'judge'], ['#now', 'now'], ['#told', 'told'], ['#gaps', 'gaps']].forEach(function (p) {
    var el = $(p[0]); el.value = S[p[1]];
    el.addEventListener('input', function () { S[p[1]] = el.value; save(); render(); });
  });

  function render() {
    var titles = A2.items(S.list), used = titles.map(function (t) { return !!S.used[t]; }), nUsed = used.filter(Boolean).length;
    $('#roundNo').textContent = round();
    $('#roundNo2').textContent = round();
    /* step 2: tick list */
    var ul = $('#saved');
    ul.innerHTML = titles.map(function (t, i) {
      return '<li><label><input type="checkbox" data-t="' + esc(t) + '"' + (used[i] ? ' checked' : '') + '><span><b>' + (i + 1) + '.</b> ' + esc(t) + '</span></label></li>';
    }).join('');
    [].forEach.call(ul.querySelectorAll('input'), function (b) {
      b.addEventListener('change', function () { S.used[b.dataset.t] = b.checked; save(); render(); });
    });
    $('#listMsg').innerHTML = !titles.length ? '' : titles.length + ' things, ' + nUsed + ' used.' +
      (titles.length < 10 ? ' <span class="warn">Ten or more works best.</span>' : '') +
      (titles.length && !nUsed ? ' <span class="warn">None ticked: the score will not tell you much. Add a few you did use.</span>' : '');
    /* step 4: score */
    var out = $('#scoreOut'), p = A2.picks(S.reply, titles.length);
    if (!titles.length || p === null) { out.hidden = true; }
    else {
      var r = A2.score(used, p), tag = {}, h = '';
      r.matched.forEach(function (i) { tag[i] = ['m', '+10', 'it picked, you used']; });
      r.wrong.forEach(function (i) { tag[i] = ['w', '−1', 'it picked, you did not use']; });
      r.missed.forEach(function (i) { tag[i] = ['x', '0', 'you used, it missed']; });
      h += '<p class="big"><b>' + r.score + '</b> of ' + r.max + '</p>';
      if (S.reply.split(/\s+/).length > 40) h += '<p class="warn">Long reply. Check the numbers it picked below, or ask again for the numbers only.</p>';
      h += '<ul class="res">' + titles.map(function (t, i) {
        var g = tag[i]; return g ? '<li class="' + g[0] + '"><span class="pt">' + g[1] + '</span><span>' + esc(t) + '<small>' + g[2] + '</small></span></li>' : '';
      }).join('') + '</ul>';
      h += '<p><button class="btn" type="button" id="addRound">Add round ' + round() + ' to me.md</button></p>';
      out.innerHTML = h; out.hidden = false;
      $('#addRound').addEventListener('click', function () {
        S.judge = (S.judge.trim() ? S.judge.trim() + '\n\n' : '') + A2.note(round(), titles, r);
        S.rounds.push({ n: titles.length, score: r.score, max: r.max });
        ev('a2_round_added', { round: S.rounds.length, things: titles.length, score: r.score, max: r.max });
        S.list = ''; S.reply = ''; S.used = {};
        $('#list').value = ''; $('#reply').value = ''; $('#judge').value = S.judge;
        save(); render();
        $('#s02').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    /* rounds table */
    $('#rounds').innerHTML = !S.rounds.length ? '' : '<table><thead><tr><th>Round</th><th>Things</th><th>Score</th></tr></thead><tbody>' +
      S.rounds.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + x.n + '</td><td>' + x.score + ' of ' + x.max + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="note">Round ' + round() + ': list ten new things in step 02, tick, ask, score.</p>';
    $('#mePreview').textContent = meText();
  }

  $('#copyPrompt').addEventListener('click', function () {
    var titles = A2.items(S.list);
    if (!titles.length) { $('#promptMsg').textContent = 'List what you saved in step 02 first.'; return; }
    $('#promptMsg').textContent = /\[month and year\]/.test(meText()) || !S.ns.trim() ? 'Your North Star is still blank. Write it in step 01 first.' : '';
    copy(A2.prompt(meText(), titles, round()), this); ev('a2_prompt_copied', { round: round(), things: titles.length });
  });
  document.querySelectorAll('[data-dl]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.dl;
      dl(k + '.md', k === 'me' ? meText() : '# ' + { now: 'Now', told: 'Told', gaps: 'Gaps' }[k] + '\n\n' + (S[k] || '').trim() + '\n');
      ev('a2_file_downloaded', { file: k });
    });
  });
  $('#copyAll').addEventListener('click', function () {
    var t = meText() + '\n# Now\n\n' + S.now.trim() + '\n\n# Told\n\n' + S.told.trim() + '\n\n# Gaps\n\n' + S.gaps.trim() + '\n';
    copy(t, this); ev('a2_part1_copied', { rounds: S.rounds.length });
  });
  $('#reset').addEventListener('click', function () {
    if ($('#reset').dataset.sure) { localStorage.removeItem(KEY); location.reload(); return; }
    $('#reset').dataset.sure = '1'; $('#reset').textContent = 'Click again to clear everything';
  });
  render();
})();
