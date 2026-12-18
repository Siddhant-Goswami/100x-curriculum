/* The loop from Module 3, Lecture 1, as plain code. No page, no network: the same file runs in the browser and in Node.

   One loop page (S):  job, about (the files it reads), list (one thing per line), most (picks at most),
                       rule (check 1 on or off), second (check 2 on or off), tries.
   run(S, io) is the whole loop. `io.say` carries one message to a chat and brings the reply back.
   By hand, io.say is a person with copy and paste. Without the person, io.say is one call to an LLM.
   Nothing else changes. That is the point of the lecture.

   Tests: _plan/module-3/lectures-1-2/loop.test.mjs */
(function (root, factory) {
  var L = factory();
  if (typeof module === 'object' && module.exports) module.exports = L; else root.Loop = L;
})(this, function () {
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function tidy(s) { return String(s || '').replace(/[*`_]/g, '').replace(/^[\s"'“”‘’]+|[\s"'“”‘’.]+$/g, '').trim(); }
  function words(s) { var n = norm(s); return n ? n.split(' ').length : 0; }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  /* the list: one thing per line; "1." "-" and "•" at the start are dropped */
  function listOf(text) {
    return String(text || '').split('\n').map(function (l) { return l.replace(/^\s*(?:\d{1,2}[.)]|[-*•])\s*/, '').trim(); }).filter(Boolean).slice(0, 30);
  }

  /* check 1, the rule: the quoted line is in the files, word for word (capitals and punctuation do not count) */
  var MIN_WORDS = 4;
  function inFiles(about, line) {
    var q = norm(line);
    if (q.split(' ').length < MIN_WORDS) return false;
    return (' ' + norm(about) + ' ').indexOf(' ' + q + ' ') >= 0;
  }

  /* a chat's reply -> picks. Shape asked for: number | the line. Tables, bold and bullets are forgiven. */
  function cells(line) { return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); }); }
  function parsePicks(reply, n) {
    var picks = [], seen = {}, ask = null;
    String(reply || '').split('\n').forEach(function (raw) {
      var c = cells(raw.replace(/^\s*[-*•]\s+/, ''));
      var head = tidy(c[0]);
      if (/^ask\b/i.test(head)) { var q = tidy(c.slice(1).join(' ') || head.replace(/^ask\W*/i, '')); if (q && !ask) ask = q; return; }
      if (c.length < 2) return;
      var m = head.match(/^\D{0,8}(\d{1,2})(?!\d)/);
      if (!m) return;
      var i = +m[1] - 1;
      if (i < 0 || i >= n || seen[i]) return;
      seen[i] = 1; picks.push({ i: i, line: tidy(c[1]) });
    });
    return { picks: picks, ask: picks.length ? null : ask };
  }

  /* the second chat's reply -> yes or no per pick. Shape asked for: number | yes or no | why */
  function parseJudge(reply, want) {
    var out = {};
    String(reply || '').split('\n').forEach(function (raw) {
      var c = cells(raw.replace(/^\s*[-*•]\s+/, ''));
      if (c.length < 2) return;
      var m = tidy(c[0]).match(/^\D{0,8}(\d{1,2})(?!\d)/), v = tidy(c[1]).match(/^(yes|no)\b/i);
      if (!m || !v) return;
      var i = +m[1] - 1;
      if (want.indexOf(i) < 0 || out[i]) return;
      out[i] = { yes: /^y/i.test(v[1]), why: tidy(c.slice(2).join(' ')) };
    });
    var missing = want.filter(function (i) { return !out[i]; });
    return { verdicts: out, missing: missing };
  }

  /* ---------- the three messages ---------- */
  var SHAPE = 'number | the line from my files, word for word';
  var GUESS = '\nIf you would have to guess, do not pick. Reply with this one line instead:\nASK | your one question for me\n';
  function files(S) { return '--- my files\n' + String(S.about).trim() + '\n--- end of my files'; }
  function numbered(items) { return items.map(function (t, k) { return (k + 1) + '. ' + t; }).join('\n'); }

  function askPrompt(S) {
    var items = listOf(S.list);
    return 'You are one step in a loop. Follow this exactly.\n\n' +
      'The job: ' + String(S.job).trim() + '\n\n' +
      'Read my files first.\n' + files(S) + '\n\n' +
      'My list:\n' + numbered(items) + '\n\n' +
      'Pick the things from my list that are worth my time. ' + S.most + ' at most.\n' +
      'For each pick, quote the one line from my files that decided it. Copy the line word for word. Do not reword it.\n\n' +
      'Reply with one line per pick, in this shape and nothing else:\n' + SHAPE + '\n' + GUESS;
  }

  function judgePrompt(S, picks) {
    var items = listOf(S.list);
    return 'You are the check in a loop. Another chat picked things for me. For each pick it gave one line from my files as its reason.\n\n' +
      'For each pick, answer: does that line, read with the rest of my files, support picking this thing for me?\n' +
      'Be strict. If the line is only loosely related to the thing, say no.\n\n' +
      files(S) + '\n\n' +
      'The picks:\n' + picks.map(function (p) { return (p.i + 1) + '. ' + items[p.i] + '\n   the line it gave: "' + p.line + '"'; }).join('\n') + '\n\n' +
      'Reply with one line per pick, in this shape and nothing else:\nnumber | yes or no | why, in a few words\n';
  }

  function reason(p) {
    if (p.rule === false) return 'the line you quoted is not in my files. Copy one line exactly.';
    return 'a second reader said the line does not support it' + (p.why ? ': ' + p.why : '.');
  }
  function againPrompt(S, last) {
    var items = listOf(S.list);
    if (!last.picks.length) return 'Your reply was not in the shape I asked for. Pick again from my whole list. ' + S.most + ' at most.\nReply with one line per pick, in this shape and nothing else:\n' + SHAPE + '\n' + GUESS;
    var bad = last.picks.filter(function (p) { return !p.ok; }), ok = last.picks.filter(function (p) { return p.ok; });
    return 'These picks did not pass my checks:\n' +
      bad.map(function (p) { return '- ' + (p.i + 1) + '. ' + items[p.i] + ': ' + reason(p); }).join('\n') + '\n' +
      (ok.length ? 'These passed: ' + ok.map(function (p) { return p.i + 1; }).join(', ') + '.\n' : '') +
      'Pick again from my whole list. ' + S.most + ' at most.\n' +
      'Reply with one line per pick, in this shape and nothing else:\n' + SHAPE + '\n' + GUESS;
  }

  /* ---------- the loop ----------
     io.say({chat:'do'|'check', t, prompt, fresh}) -> the reply as text. `fresh` = start a new chat for this message.
     io.on(event) may return a promise: the loop waits for it (the page uses that to let a person read).
     Returns {stop:'D'|'T'|'M', tries, chats, picks, question, record, history}. */
  async function run(S, io) {
    var items = listOf(S.list), record = [], history = [], chats = 0, step = 0, last = null;
    function log(verb, text) { step++; var line = 'step ' + (step < 10 ? ' ' : '') + step + '  ' + (verb + '       ').slice(0, 7) + text; record.push(line); if (io.log) io.log(line, record); }
    function head(text) { record.push(text); if (io.log) io.log(text, record); }
    async function on(ev) { if (io.on) await io.on(ev); }
    function end(stop, t, extra) {
      var words3 = { D: 'done: every pick passed', T: 'tries used: ' + S.tries + ' of ' + S.tries, M: 'it asked me' };
      head('stopped  ' + words3[stop] + (extra && extra.question ? ': ' + extra.question : ''));
      var out = { stop: stop, tries: t, chats: chats, picks: last ? last.picks : [], question: extra && extra.question || '', record: record, history: history };
      return on({ type: 'stop', result: out }).then(function () { return out; });
    }

    for (var t = 1; t <= S.tries; t++) {
      head('try ' + t + ' of ' + S.tries);
      await on({ type: 'try', t: t });
      if (t === 1) log('read', 'my files (' + words(S.about) + ' words), my list (' + items.length + ' things)');
      var prompt = t === 1 ? askPrompt(S) : againPrompt(S, last);
      log('asked', t === 1 ? 'the first chat: pick ' + S.most + ' at most' : 'the first chat: again, with the reason');
      await on({ type: 'box', box: 'does', t: t });
      var reply = await io.say({ chat: 'do', t: t, prompt: prompt, fresh: t === 1 }); chats++;
      var got = parsePicks(reply, items.length);
      if (got.ask) { log('got', 'a question, no picks'); last = { t: t, picks: [] }; history.push(last); return end('M', t, { question: got.ask }); }
      var picks = got.picks.slice(0, Math.max(S.most, 1) + 2);
      log('got', picks.length ? picks.length + (picks.length === 1 ? ' pick: ' : ' picks: ') + picks.map(function (p) { return p.i + 1; }).join(', ') : 'no picks in the shape I asked for');
      picks.forEach(function (p) { head('           ' + (p.i + 1) + ' | ' + clip(p.line, 96)); });   /* the line each pick quoted: a record you can check */
      await on({ type: 'box', box: 'checks', t: t });

      picks.forEach(function (p) { p.title = items[p.i]; p.rule = S.rule ? inFiles(S.about, p.line) : null; p.judge = null; p.why = ''; });
      if (S.rule && picks.length) log('check', 'rule: ' + picks.map(function (p) { return (p.i + 1) + (p.rule ? ' in my files' : ' NOT in my files'); }).join(' · '));
      await on({ type: 'rule', t: t, picks: picks });

      var toJudge = picks.filter(function (p) { return p.rule !== false; });
      if (S.second && toJudge.length) {
        log('asked', 'a second chat: does the line support the pick?');
        var jr = await io.say({ chat: 'check', t: t, prompt: judgePrompt(S, toJudge), fresh: true, want: toJudge.map(function (p) { return p.i; }) }); chats++;
        var v = parseJudge(jr, toJudge.map(function (p) { return p.i; })).verdicts;
        toJudge.forEach(function (p) { var x = v[p.i]; p.judge = !!(x && x.yes); p.why = x ? x.why : 'the second chat gave no answer for it'; });
        log('check', 'second chat: ' + toJudge.map(function (p) { return (p.i + 1) + (p.judge ? ' yes' : ' no'); }).join(' · '));
        toJudge.forEach(function (p) { if (!p.judge) head('           ' + (p.i + 1) + ' no: ' + clip(p.why, 110)); });
      }
      picks.forEach(function (p) { p.ok = p.rule !== false && p.judge !== false; });
      last = { t: t, picks: picks }; history.push(last);
      var pass = picks.length > 0 && picks.every(function (p) { return p.ok; });
      await on({ type: 'verdict', t: t, picks: picks, pass: pass, more: t < S.tries });
      if (pass) return end('D', t);
      if (t < S.tries) log('again', 'not passed: go again, with the reason');
    }
    return end('T', S.tries);
  }

  /* ---------- the two files a learner keeps ---------- */
  function pageMd(S) {
    var checks = [];
    if (S.rule) checks.push('Rule: every pick quotes one line that is in my files, word for word.');
    if (S.second) checks.push('Second chat: does that line support the pick? Yes or no.');
    return '# My loop page\n\n' +
      '## Job\n' + String(S.job).trim() + '\n\n' +
      '## Reads\nMy files (below) and my list (below).\n\n' +
      '## Checks\n' + (checks.length ? checks.map(function (c) { return '- ' + c; }).join('\n') : '- none') + '\n\n' +
      '## Shape of a reply\n- A pick: ' + SHAPE + '\n- ' + S.most + ' picks at most.\n- When it would have to guess: ASK | one question for me\n' + (S.second ? '- The second chat: number | yes or no | why, in a few words\n' : '') + '\n' +
      '## Stops\n- Done: every pick passes every check.\n- Tries used: after ' + S.tries + ' tries.\n- It asks me: when it would have to guess.\n\n' +
      '## Writes back\nWhat I disagreed with, into gaps.md.\n' + (S.gap ? '\nThis run: ' + S.gap + '\n' : '') +
      '\n---\n\n## My files\n' + String(S.about).trim() + '\n\n## My list\n' + numbered(listOf(S.list)) + '\n';
  }
  function runMd(result, extra) {
    return '# run.md\n\n' + (extra ? extra + '\n\n' : '') + '```\n' + result.record.join('\n') + '\n```\n';
  }

  return { norm: norm, tidy: tidy, words: words, listOf: listOf, inFiles: inFiles, parsePicks: parsePicks, parseJudge: parseJudge,
    askPrompt: askPrompt, judgePrompt: judgePrompt, againPrompt: againPrompt, run: run, pageMd: pageMd, runMd: runMd, MIN_WORDS: MIN_WORDS };
});
