/* Assignment 2. Part 1: teach an LLM your judgment on things you saved. Part 2: make every pick quote a line from the files, check it, feed one gap back.
   Part 3: a digest of one week, checked against that week.
   The page keeps the learner's files in this browser, builds every prompt, and scores each round by rule (+10 a pick you used, -1 a pick you did not).
   It calls no LLM. Pure functions sit in A2 (tested by _plan/lecture-16/a2.test.mjs); the page wiring is below. */
var A2 = (function () {
  var NS_BLANK = 'By [month and year], I am [role] doing [thing] at [level, income or scale].';
  var NOW_TPL = 'This week I am working on: \nThe one thing I must finish: \nTime I have each day: \n';
  var TOLD_TPL = '';
  function items(text) {
    return (text || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*(\d{1,2}[.)]|[-*•])\s+/, '').trim(); }).filter(Boolean);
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
  /* the numbers it picked, as 0-based indexes; null when the reply holds no answer yet.
     Lines that are only numbers win over numbers buried in a sentence ("Top 3: 1, 4, 7" reads as 1, 4, 7). */
  function picks(reply, n) {
    reply = (reply || '').trim();
    if (!reply) return null;
    if (/^\W*none\W*$/i.test(reply)) return [];
    var bare = /^[\s\d,.;&]+$/, src = reply.split(/\r?\n/).filter(function (l) { return /\d/.test(l) && bare.test(l); }).join(' ');
    if (!src) { var tail = reply.slice(reply.lastIndexOf(':') + 1); src = /\d/.test(tail) && bare.test(tail) ? tail : reply; }
    if (!/\d/.test(src) && /^\W*none\b/i.test(reply)) return [];
    var out = [];
    (src.match(/\d+/g) || []).forEach(function (s) { var k = +s - 1; if (k >= 0 && k < n && out.indexOf(k) < 0) out.push(k); });
    return out.sort(function (a, b) { return a - b; });
  }
  /* true when the reply is more than numbers, so the learner should check how it was read */
  function messy(reply) { reply = (reply || '').trim(); return !!reply && !/^[\s\d,.;&]+$/.test(reply) && !/^\W*none\W*$/i.test(reply); }
  function score(used, picked) {
    var r = { matched: [], wrong: [], missed: [] };
    picked.forEach(function (i) { (used[i] ? r.matched : r.wrong).push(i); });
    used.forEach(function (u, i) { if (u && picked.indexOf(i) < 0) r.missed.push(i); });
    r.score = 10 * r.matched.length - r.wrong.length;
    r.max = 10 * used.filter(Boolean).length;
    return r;
  }
  function pct(score, max) { return max > 0 ? Math.max(0, Math.round(100 * score / max)) : 0; }
  function note(n, titles, r) {
    var names = function (ix) { return ix.length ? ix.map(function (i) { return titles[i]; }).join('; ') : 'none'; };
    return 'Round ' + n + ' · ' + titles.length + ' things · score ' + r.score + ' of ' + r.max + '\n' +
      '- Matched (it picked, I used): ' + names(r.matched) + '\n' +
      '- It picked, I did not use: ' + names(r.wrong) + '\n' +
      '- I used, it missed: ' + names(r.missed) + '\n';
  }
  function file(name, body) { return '===== ' + name + ' =====\n' + (body || '').trim() + '\n'; }
  function bundle(f) {
    return file('me.md', f.me) + '\n' + file('now.md', '# Now\n\n' + (f.now || '').trim()) + '\n' + file('told.md', '# Told\n\n' + (f.told || '').trim()) +
      (f.gaps != null ? '\n' + file('gaps.md', '# Gaps\n\n' + (f.gaps || '').trim()) : '');
  }
  /* the copy a learner kept, read back into the page: the four files, and the score line of each round */
  function unbundle(text) {
    var f = {}, re = /=====\s*(me|now|told|gaps)\.md\s*=====[ \t]*\r?\n([\s\S]*?)(?=\r?\n=====\s*\w+\.md\s*=====|$)/g, m;
    while ((m = re.exec(text || ''))) f[m[1]] = m[2].replace(/\r/g, '').trim();
    if (!f.me) return null;
    var cut = function (t) { return (t || '').replace(/^# \w+[ \t]*\n*/, '').trim(); };
    var p = f.me.match(/## My North Star\s*\n([\s\S]*?)\n+## How I judge what I save\s*\n?([\s\S]*)$/);
    var ns = p ? p[1].trim() : '', judge = p ? p[2].trim() : cut(f.me), rounds = [], r, rr = /Round \d+ · (\d+) things · score (-?\d+) of (\d+)/g;
    while ((r = rr.exec(judge))) rounds.push({ n: +r[1], score: +r[2], max: +r[3] });
    return { ns: ns === NS_BLANK ? '' : ns, judge: judge === '(nothing yet)' ? '' : judge, now: cut(f.now), told: cut(f.told), gaps: cut(f.gaps), rounds: rounds };
  }
  /* Parts 2 and 3: a pick comes back as: number | "the line from my files" | words to search for */
  function cites(reply, n) {
    return (reply || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*\|/, '').split('|').map(function (x) { return x.trim(); }); })
      .filter(function (c) { return c.length >= 2 && /^\D{0,3}\d+/.test(c[0]); })
      .map(function (c) { return { i: +c[0].match(/\d+/)[0] - 1, line: c[1].replace(/^["“”']+|["“”']+$/g, ''), words: (c[2] || '').replace(/["“”]/g, '') }; })
      .filter(function (c, k, all) { return c.i >= 0 && c.i < n && all.findIndex(function (d) { return d.i === c.i; }) === k; });
  }
  function norm(t) { return (t || '').toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/^[\s"'-]+|[\s"'.]+$/g, ''); }
  /* the check by rule: is the quoted line really in the files, word for word? */
  function found(line, f) { var l = norm(line); return l.length > 3 && norm(bundle({ me: f.me, now: f.now, told: f.told })).indexOf(l) >= 0; }
  function numbered(t) { return t.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'); }
  var FILES3 = 'Below are three files about me: me.md, now.md and told.md. Read them first. Follow told.md always.';
  /* the prompts the page hands out; the ones that are functions take the learner's own text */
  var P = {
    ns: function (draft) {
      return 'I am writing my North Star: one sentence, three to six months out, in this shape: "' + NS_BLANK + '"\n\nMy draft: ' + ((draft || '').trim() || '(none yet)') +
        '\n\nDo not write it for me. Tell me which of the four parts is missing or vague: the date, the role, the thing I do, the level, income or scale. Then ask me one question at a time until all four are clear. I write the final sentence myself.\n';
    },
    list: 'Below is a rough paste (or screenshots) of things I saved about a month ago. Turn each one into a single line that says what it is, in under twelve words. Keep my order. Do not drop, rank or judge any of them. Reply with the lines only: no numbers, no bullets, no extra words.\n\n[paste or attach here]\n',
    retry: 'Numbers only, separated by commas. No words.',
    why: function (meText) {
      return 'Below is me.md. It ends with rounds where you guessed which saved things I would use.\n\nGo through "It picked, I did not use" and "I used, it missed". Ask me one short question at a time about why I used or skipped a thing. Four questions at most.\n\nThen write three lines or fewer that describe how I judge what I save, in my own words from my answers. I will correct them before they go into me.md.\n\nme.md:\n' + meText.trim() + '\n';
    },
    now: 'Ask me three questions, one at a time: what am I working on this week, what is the one thing I must finish, and how many minutes a day do I have. Then write my answers as exactly these three lines, in my words, adding nothing:\nThis week I am working on: ...\nThe one thing I must finish: ...\nTime I have each day: ...\n',
    told: 'List everything you remember about me that works as a standing instruction or preference: how I want answers, what I never want, what you must always check with me first. One per line, plain text, no headings. Put a ? at the end of any line you are not sure is still true.\n',
    use: function (f) {
      return 'Below are three files about me: me.md, now.md and told.md. Read them first. Follow told.md always. My ask comes after the files.\n\n' + bundle(f) + '\nMy ask: here are things I saved today. Pick the one most worth my time today, given my North Star and the time in now.md. Say why in one line, and name the line in my files that decided it. If none is worth it, say none.\n\nThings I saved today:\n[replace this line with three to five things]\n';
    },
    gap: function (f) {
      return 'You just answered using my files. It was not what I would have done.\n\nWhat I would have done instead: [write it]\nWhy: [write it]\n\nWrite this as one line for my gaps.md, in this shape: What it did · what I would have done · why. Then tell me which file the fix belongs in (me.md, now.md or told.md), and the exact line you would add. I decide whether it goes in.\n';
    },
    cite: function (f, titles, most) {
      return FILES3 + ' My ask comes after the files.\n\n' + bundle(f) + '\nMy ask: here are things I saved. Which are worth my time, given my North Star and the time in now.md?' + (most ? ' Three at most.' : '') +
        ' One pick a line, in exactly this shape:\nnumber | "the one line from my files that decided it, copied word for word" | two or three plain words I could search my course notes for\nIf none is worth it, reply: none\n\nThings I saved:\n' + numbered(titles) + '\n';
    },
    second: function (f, picks) {
      return 'Below are three files about me. Then things I saved, each with the line from my files that another chat gave as its reason to pick it for me.\n\nFor each one: does that line, read with the rest of my files, support picking this thing? One line each, in this shape: number | yes or no | why, in under fifteen words.\n\n' +
        bundle(f) + '\n' + picks.map(function (p) { return (p.i + 1) + '. ' + p.title + '\n   The line it named: "' + p.line + '"'; }).join('\n') + '\n';
    },
    digest: function (f, picks, brain, n) {
      return FILES3 + '\n\n' + bundle(f) + '\nThese are the things I saved that week, each with the line from my files that decided it:\n' + picks.map(function (p, k) { return (k + 1) + '. ' + p.title + ' | "' + p.line + '"'; }).join('\n') +
        '\n\nThis is what my course notes (the 100x brain) returned when I searched:\n' + ((brain || '').trim() || '(nothing)') +
        '\n\nWrite my weekly digest. For each thing: one line on what to do with it in the time I have, and the one lecture from the search results it builds on, by its name. If no result fits, write: nothing in my course notes. Use only what is above. End with one line: how many things I saved that week, and how many I can skip.\n(I saved ' + n + ' things that week.)\n';
    }
  };
  return { NS_BLANK: NS_BLANK, NOW_TPL: NOW_TPL, TOLD_TPL: TOLD_TPL, P: P, items: items, me: me, prompt: prompt, picks: picks, messy: messy, score: score, pct: pct, note: note, bundle: bundle, unbundle: unbundle, cites: cites, found: found };
})();
if (typeof module !== 'undefined') module.exports = A2;

if (typeof document !== 'undefined') (function () {
  var KEY = 'a2.v2', $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = S || {};
  S.ns = S.ns || ''; S.list = S.list || ''; S.used = S.used || {}; S.reply = S.reply || ''; S.judge = S.judge || '';
  S.now = S.now != null ? S.now : A2.NOW_TPL; S.told = S.told || ''; S.gaps = S.gaps || ''; S.rounds = S.rounds || [];
  ['list2', 'reply2', 'check', 'list3', 'reply3', 'brain', 'digest', 'digestGap'].forEach(function (k) { S[k] = S[k] || ''; });
  S.used2 = S.used2 || {}; S.before = S.before || null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ev(name, props) { if (window.posthog && posthog.capture) posthog.capture(name, props || {}); }
  function isUsed(t) { return S.used['$' + t] === true || (Object.prototype.hasOwnProperty.call(S.used, t) && S.used[t] === true); }
  function setUsed(t, v) { delete S.used[t]; S.used['$' + t] = v; }
  /* a button says "Copied" for a moment; its own label is kept in data-label, and render() rewrites the ones that carry a number */
  function flash(btn, msg) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = msg; clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = btn.dataset.label; }, 2400);
  }
  function copy(text, btn) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { flash(btn, 'Copied'); }, function () {
      var ta = $('#fallback'), host = btn.closest('.pr') || btn.closest('.btnrow') || btn.closest('p') || btn;
      host.parentNode.insertBefore(ta, host.nextSibling);
      ta.hidden = false; ta.value = text; ta.focus(); ta.select();
    });
  }
  function dl(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); a.download = name; a.click();
  }
  function meText() { return A2.me(S.ns, S.judge); }
  function round() { return S.rounds.length + 1; }
  function nsReady() { return S.ns.trim().length >= 15 && !/\[[a-z ,]+\]/i.test(S.ns); }
  function files(withGaps) { return { me: meText(), now: S.now, told: S.told, gaps: withGaps ? S.gaps : null }; }
  function label(btn, text) { btn.dataset.label = text; if (!btn._t || btn.textContent !== 'Copied') btn.textContent = text; }

  /* plain fields */
  [['#ns', 'ns'], ['#list', 'list'], ['#reply', 'reply'], ['#judge', 'judge'], ['#now', 'now'], ['#told', 'told'], ['#gaps', 'gaps'], ['#list2', 'list2'], ['#reply2', 'reply2'], ['#check', 'check'], ['#list3', 'list3'], ['#reply3', 'reply3'], ['#brain', 'brain'], ['#digest', 'digest'], ['#digestGap', 'digestGap']].forEach(function (p) {
    var el = $(p[0]); el.value = S[p[1]];
    el.addEventListener('input', function () { S[p[1]] = el.value; save(); render(); });
  });

  /* prompts: what each one says right now */
  var PROMPTS = {
    ns: function () { return A2.P.ns(S.ns); },
    list: function () { return A2.P.list; },
    round: function () { return A2.prompt(meText(), A2.items(S.list), round()); },
    retry: function () { return A2.P.retry; },
    why: function () { return A2.P.why(meText()); },
    now: function () { return A2.P.now; },
    told: function () { return A2.P.told; },
    use: function () { return A2.P.use(files(false)); },
    gap: function () { return A2.P.gap(); },
    cite: function () { return A2.P.cite(files(false), A2.items(S.list2), false); },
    second: function () { return A2.P.second(files(false), real(S.reply2, S.list2)); },
    week: function () { return A2.P.cite(files(false), A2.items(S.list3), true); },
    digest: function () { return A2.P.digest(files(false), picked(S.reply3, S.list3), S.brain, A2.items(S.list3).length); }
  };
  /* what each prompt of Parts 2 and 3 still needs before it can be copied */
  var NEEDS = {
    cite: function () { return !nsReady() ? 'Write your North Star in step 1 first.' : !A2.items(S.list2).length ? 'List ten saves in step 9 first.' : ''; },
    second: function () { return real(S.reply2, S.list2).length ? '' : picked(S.reply2, S.list2).length ? 'No line passed the rule, so there is nothing to ask about.' : 'Paste the reply above first.'; },
    week: function () { return !nsReady() ? 'Write your North Star in step 1 first.' : !A2.items(S.list3).length ? 'List that week above first.' : ''; },
    digest: function () { return picked(S.reply3, S.list3).length ? '' : 'Paste its picks above first.'; }
  };
  function real(reply, list) { return picked(reply, list).filter(function (c) { return c.ok; }); }
  function picked(reply, list) {
    var t = A2.items(list), f = files(false);
    return A2.cites(reply, t.length).map(function (c) { c.title = t[c.i]; c.ok = A2.found(c.line, f); return c; });
  }
  /* in the preview, the learner's files are folded to one line so the ask stays readable */
  function shown(k) {
    var t = PROMPTS[k]();
    if (k === 'why') t = t.replace(/me\.md:\n[\s\S]*$/, 'me.md:\n[your me.md, added when you copy]\n');
    if (k === 'use') t = t.replace(/===== me\.md[\s\S]*?\n(?=My ask:)/, '[your three files, added when you copy]\n\n');
    if (NEEDS[k]) t = NEEDS[k]() ? NEEDS[k]() : t.replace(/===== me\.md[\s\S]*?\n(?=My ask:|\d+\. |These are the things)/, '[your three files, added when you copy]\n\n');
    if (k === 'round' && !A2.items(S.list).length) t = 'Your list from step 2 goes here. Write it, then this fills in.';
    return t;
  }

  function render() {
    var titles = A2.items(S.list), used = titles.map(isUsed), nUsed = used.filter(Boolean).length;
    label($('#copyPrompt'), 'Copy the round ' + round() + ' prompt');
    $$('.roundNo').forEach(function (e) { e.textContent = round(); });
    $$('[data-show]').forEach(function (pre) { pre.textContent = shown(pre.dataset.show); });
    /* step 2: tick list */
    var ul = $('#saved');
    ul.innerHTML = titles.map(function (t, i) {
      return '<li><label><input type="checkbox" data-i="' + i + '"' + (used[i] ? ' checked' : '') + '><span><b>' + (i + 1) + '.</b> ' + esc(t) + '</span></label></li>';
    }).join('');
    [].forEach.call(ul.querySelectorAll('input'), function (b) {
      b.addEventListener('change', function () { setUsed(titles[+b.dataset.i], b.checked); save(); render(); });
    });
    $('#tickHead').hidden = !titles.length;
    $('#listMsg').innerHTML = !titles.length ? '' : titles.length + ' things, ' + nUsed + ' used.' +
      (titles.length < 8 ? ' <span class="warn">Aim for ten. Fewer still works.</span>' : '') +
      (!nUsed ? ' <span class="warn">None ticked yet. If you truly used none of these, add the next ten in a row: the score needs a few you did use.</span>' : '');
    /* step 4: score */
    var out = $('#scoreOut'), p = A2.picks(S.reply, titles.length);
    $('#scoreWait').hidden = !(!titles.length || p === null);
    if (!titles.length || p === null) { out.hidden = true; }
    else {
      var r = A2.score(used, p), tag = {}, h = '';
      r.matched.forEach(function (i) { tag[i] = ['m', '+10', 'it picked, you used']; });
      r.wrong.forEach(function (i) { tag[i] = ['w', '−1', 'it picked, you did not use']; });
      r.missed.forEach(function (i) { tag[i] = ['x', '0', 'you used, it missed']; });
      h += '<p class="note">Read as: it picked <b>' + (p.length ? p.map(function (i) { return i + 1; }).join(', ') : 'none') + '</b>.' +
        (A2.messy(S.reply) ? ' <span class="warn">The reply had words in it. If that is not what it picked, send it the line above and paste again.</span>' : '') + '</p>';
      if (!r.max) h += '<p class="warn">You ticked nothing as used, so there is nothing to score against. Tick what you used in step 2.</p>';
      else h += '<p class="big"><b>' + A2.pct(r.score, r.max) + '%</b> ' + r.score + ' of ' + r.max + ' points · it picked ' + p.length + ' of ' + titles.length + ', ' + r.matched.length + ' right</p>';
      if (r.max && titles.length > 3 && p.length >= 0.8 * titles.length) h += '<p class="warn">It picked almost everything. That scores well and tells you nothing: the −1s are the proof. Note it in your why.</p>';
      h += '<ul class="res">' + titles.map(function (t, i) {
        var g = tag[i]; return g ? '<li class="' + g[0] + '"><span class="pt">' + g[1] + '</span><span>' + esc(t) + '<small>' + g[2] + '</small></span></li>' : '';
      }).join('') + '</ul>';
      if (r.max) h += '<p><button class="btn" type="button" id="addRound">Save round ' + round() + ' into me.md</button></p><p class="note">This writes the round into me.md below and clears steps 2 and 3 for ten new things.</p>';
      out.innerHTML = h; out.hidden = false;
      if (r.max) $('#addRound').addEventListener('click', function () {
        var text = A2.note(round(), titles, r);
        S.undo = { list: S.list, reply: S.reply, used: S.used, note: text };
        S.judge = (S.judge.trim() ? S.judge.trim() + '\n\n' : '') + text;
        S.rounds.push({ n: titles.length, score: r.score, max: r.max, picked: p.length });
        ev('a2_round_added', { round: S.rounds.length, things: titles.length, score: r.score, max: r.max });
        S.list = ''; S.reply = ''; S.used = {};
        $('#list').value = ''; $('#reply').value = ''; $('#judge').value = S.judge;
        save(); render();
        $('#rounds').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    /* rounds: one bar a round, as a share of the most it could have scored */
    var R = S.rounds, bars = '';
    for (var i = 0; i < Math.max(3, R.length); i++) {
      var x = R[i], pc = x ? A2.pct(x.score, x.max) : 0;
      bars += '<li class="' + (x ? 'on' : '') + '"><span class="col"><i style="height:' + (x ? Math.max(4, pc) : 0) + '%"></i></span><b>' + (x ? pc + '%' : '·') + '</b><small>Round ' + (i + 1) + (x ? '<br>' + x.n + ' things, ' + x.max / 10 + ' used<br>' + x.score + ' of ' + x.max + ' points' : '') + '</small></li>';
    }
    $('#rounds').innerHTML = '<ol class="bars" aria-label="Score by round">' + bars + '</ol>' +
      (R.length ? '<p class="note">A round can score 10 points for each thing you used, so the top score changes from round to round.</p><p class="note">' + (R.length < 3 ? 'Round ' + round() + ' next: ten new things in step 2, a new temporary chat, the same LLM.' : 'Three rounds done. More rounds are welcome; this is enough for Part 2.') +
        (S.undo && !S.list.trim() && !S.reply.trim() ? ' <button class="lnk" type="button" id="undo">Undo the last round</button>' : '') + '</p>' : '<p class="note">Your rounds show up here. Each bar is your score as a share of the most that round could score, so rounds with different lists can be compared.</p>');
    if ($('#undo')) $('#undo').addEventListener('click', function () {
      var u = S.undo; S.rounds.pop();
      var at = S.judge.lastIndexOf(u.note.trim());
      if (at >= 0) S.judge = (S.judge.slice(0, at) + S.judge.slice(at + u.note.trim().length)).replace(/\n{3,}/g, '\n\n').trim();
      S.list = u.list; S.reply = u.reply; S.used = u.used; S.undo = null;
      $('#list').value = S.list; $('#reply').value = S.reply; $('#judge').value = S.judge;
      save(); render();
    });
    render2();
    $('#whyBox').hidden = !R.length;
    $('#mePreview').textContent = meText();
    /* the track at the top: what is done */
    var done = { ns: nsReady(), r1: R.length > 0, r2: R.length > 1, r3: R.length > 2,
      now: S.now.replace(/^-?\s*(This week I am working on|The one thing I must finish|Time I have each day|This week I have time for):?/gim, '').replace(/\[minutes a day\]/, '').trim().length > 8,
      told: S.told.trim().length > 3, gaps: S.gaps.trim().length > 3 };
    var n = 0, total = 0, next = null;
    var NAME = { ns: ['your North Star', 's01'], r1: ['round 1', 's02'], r2: ['round 2', 's02'], r3: ['round 3', 's02'], now: ['now.md', 's05'], told: ['told.md', 's06'], gaps: ['use it and write a gap', 's07'] };
    $$('#track [data-k]').forEach(function (a) { total++; var ok = !!done[a.dataset.k]; if (ok) n++; else if (!next) next = NAME[a.dataset.k]; a.classList.toggle('done', ok); });
    $('#trackMsg').innerHTML = '<b>' + n + ' of ' + total + '</b> done. ' + (next ? 'Next: <a href="#' + next[1] + '">' + next[0] + '</a>.' : 'Part 1 is done. Next: <a href="#s09">Part 2</a>.');
    var stepDone = { s01: done.ns, s02: done.r3, s03: done.r3, s04: done.r3, s05: done.now, s06: done.told, s07: done.gaps, s08: n === total,
      s09: A2.items(S.list2).some(function (t) { return S.used2['$' + t]; }), s10: S.check.trim().length > 3, s11: !!S.before && A2.cites(S.reply2, 99).length > 0,
      s12: S.digest.trim().length > 20, s13: S.digestGap.trim().length > 3 };
    stepDone.s14 = stepDone.s08 && stepDone.s10 && stepDone.s11 && stepDone.s12 && stepDone.s13;
    Object.keys(stepDone).forEach(function (id) { $('#' + id).classList.toggle('done', !!stepDone[id]); });
  }

  /* Parts 2 and 3 */
  function test2() {
    var t = A2.items(S.list2), u = t.map(function (x) { return S.used2['$' + x] === true; });
    if (!S.reply2.trim()) return null;
    var p = picked(S.reply2, S.list2), r = A2.score(u, p.map(function (c) { return c.i; }));
    return { t: t, u: u, p: p, r: r, none: /^\W*none\W*$/i.test(S.reply2.trim()) };
  }
  function render2() {
    var t = A2.items(S.list2), ul = $('#saved2');
    ul.innerHTML = t.map(function (x, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (S.used2['$' + x] ? ' checked' : '') + '><span><b>' + (i + 1) + '.</b> ' + esc(x) + '</span></label></li>'; }).join('');
    [].forEach.call(ul.querySelectorAll('input'), function (b) { b.addEventListener('change', function () { S.used2['$' + t[+b.dataset.i]] = b.checked; save(); render(); }); });
    $('#tickHead2').hidden = !t.length;
    var q = test2(), out = $('#checkOut'), h = '';
    out.hidden = !q;
    if (q) {
      if (!q.p.length && !q.none) h = '<p class="warn">No picks found in that reply. Each should look like: 3 | "a line from your files" | words. Ask it again for exactly that shape.</p>';
      else {
        h = '<ul class="res">' + q.p.map(function (c) {
          return '<li class="' + (c.ok ? 'm' : 'w') + '"><span class="pt">' + (c.ok ? 'found' : 'no') + '</span><span>' + esc(c.title) + '<small>' + (c.ok ? 'This line is in your files' : 'This line is not in your files word for word, so hold this pick back') + ': "' + esc(c.line) + '"' + (q.u[c.i] ? ' · you used it' : ' · you did not use it') + '</small></span></li>';
        }).join('') + '</ul>';
        h += q.r.max ? '<p class="big"><b>' + A2.pct(q.r.score, q.r.max) + '%</b> ' + q.r.score + ' of ' + q.r.max + ' points' + (S.before ? ' · after your fix' : ' · before your fix') + '</p>' : '<p class="warn">Tick what you used in step 9, or there is nothing to score against.</p>';
      }
    }
    out.innerHTML = h;
    var keep = $('#keepBefore'), cmp = $('#compare');
    keep.hidden = !(q && q.r.max && !S.before && (q.p.length || q.none));
    cmp.innerHTML = S.before ? '<p class="big">Before <b>' + A2.pct(S.before.score, S.before.max) + '%</b> ' + (q && q.r.max && (q.p.length || q.none) ? 'After <b>' + A2.pct(q.r.score, q.r.max) + '%</b>' : 'After: paste the new reply in step 10') + '</p><p class="note"><button class="lnk" type="button" id="redoBefore">Start this test again</button></p>' : '';
    if ($('#redoBefore')) $('#redoBefore').addEventListener('click', function () { S.before = null; S.reply2 = ''; $('#reply2').value = ''; save(); render(); });
    var w = picked(S.reply3, S.list3);
    $('#brainLinks').innerHTML = w.map(function (c) {
      return '<li><a target="_blank" rel="noopener" href="https://100x-brain.fastmcp.app/?q=' + encodeURIComponent(c.words || c.title).replace(/%20/g, '+') + '">Search: ' + esc(c.words || c.title) + '</a> <span class="note">' + esc(c.title) + (c.ok ? '' : ' · its line is not in your files') + '</span></li>';
    }).join('');
  }
  $('#keepBefore').addEventListener('click', function () {
    var q = test2(); if (!q) return;
    S.before = { score: q.r.score, max: q.r.max }; S.reply2 = ''; $('#reply2').value = ''; ev('a2_test_before', S.before); save(); render();
  });
  $('#restore').addEventListener('click', function () {
    var f = A2.unbundle($('#restoreBox').value), msg = $('#restoreMsg');
    if (!f) { msg.textContent = 'No me.md found in that text. Paste everything you copied, from "===== me.md =====" to the end.'; return; }
    if ((S.ns.trim() || S.judge.trim()) && !this.dataset.sure) { this.dataset.sure = 1; this.textContent = 'Yes, replace what is here'; msg.textContent = 'This page already has some of your words. Press again to replace them.'; return; }
    ['ns', 'judge', 'now', 'told', 'gaps', 'rounds'].forEach(function (k) { S[k] = f[k]; });
    ['ns', 'judge', 'now', 'told', 'gaps'].forEach(function (k) { $('#' + k).value = S[k]; });
    delete this.dataset.sure; this.textContent = 'Paste my files back'; $('#restoreBox').value = '';
    msg.textContent = 'Done: your files and ' + f.rounds.length + (f.rounds.length === 1 ? ' round are' : ' rounds are') + ' back.'; ev('a2_restored', { rounds: f.rounds.length }); save(); render();
  });
  $('#copyHand').addEventListener('click', function () {
    var q = S.before && test2(), bars = S.rounds.map(function (r, i) { return 'Round ' + (i + 1) + ': ' + A2.pct(r.score, r.max) + '% (' + r.score + ' of ' + r.max + ' points)'; }).join('\n');
    copy('# Assignment 2\n\n## Part 1: my rounds\n' + (bars || '(none yet)') + '\n\n## Part 2: my check\n' + (S.check.trim() || '(not yet)') +
      (S.before ? '\nBefore my fix: ' + S.before.score + ' of ' + S.before.max + ' points' + (q ? '\nAfter my fix: ' + q.r.score + ' of ' + q.r.max + ' points' : '') : '') +
      '\n\n## Part 3: my digest\n' + (S.digest.trim() || '(not yet)') + '\n\nAgainst what I really did: ' + (S.digestGap.trim() || '(not yet)') + '\n\n' + A2.bundle(files(true)), this);
    ev('a2_handin_copied', { rounds: S.rounds.length, check: !!S.check.trim(), digest: !!S.digest.trim() });
  });

  $('#copyPrompt').addEventListener('click', function () {
    var titles = A2.items(S.list), msg = $('#promptMsg');
    if (!nsReady()) { msg.textContent = 'Your North Star is still blank. Write it in step 1 first.'; return; }
    if (!titles.length) { msg.textContent = 'List what you saved in step 2 first.'; return; }
    msg.textContent = '';
    copy(PROMPTS.round(), this); ev('a2_prompt_copied', { round: round(), things: titles.length });
  });
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.copy === 'use' && !nsReady()) { $('#useMsg').textContent = 'Your North Star is still blank. Write it in step 1 first.'; return; }
      if (b.dataset.copy === 'use') $('#useMsg').textContent = '';
      var need = NEEDS[b.dataset.copy] && NEEDS[b.dataset.copy](); if (need) { flash(b, need); return; }
      copy(PROMPTS[b.dataset.copy](), b); ev('a2_help_prompt_copied', { prompt: b.dataset.copy }); });
  });
  $$('[data-dl]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.dl;
      dl(k + '.md', k === 'me' ? meText() : '# ' + { now: 'Now', told: 'Told', gaps: 'Gaps' }[k] + '\n\n' + (S[k] || '').trim() + '\n');
      ev('a2_file_downloaded', { file: k });
    });
  });
  $('#copyAll').addEventListener('click', function () {
    copy(A2.bundle(files(true)), this); ev('a2_part1_copied', { rounds: S.rounds.length });
  });
  $('#reset').addEventListener('click', function () {
    if ($('#reset').dataset.sure) { localStorage.removeItem(KEY); location.reload(); return; }
    $('#reset').dataset.sure = '1'; $('#reset').textContent = 'Click again to clear everything';
  });
  /* the plan: the line fills up to today, and the part we are in is marked */
  (function () {
    var tl = $('#tl'); if (!tl) return;
    var at = function (day) { return new Date(2026, 11, day).getTime(); }, now = Date.now();
    var t = Math.max(0, Math.min(1, (now - at(1)) / (at(20) - at(1))));
    tl.style.setProperty('--t', (100 * t).toFixed(1) + '%');
    tl.querySelector('.nd.b').classList.toggle('on', now >= at(12));
    tl.querySelector('.nd.c').classList.toggle('on', now >= at(16));
    var k = now < at(13) ? 'p1' : now < at(16) ? 'p2' : 'p3';
    $$('#tl [data-part]').forEach(function (li) { li.classList.toggle('now', li.dataset.part === k); });
  })();
  render();
})();
