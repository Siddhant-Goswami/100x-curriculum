#!/usr/bin/env node
/* Your agent, in a terminal. One file, nothing to install. Needs Node 18 or newer and a Groq key.

     GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt

   agent.json is your agent, downloaded from the build page: the job, your files, gaps.md, the checks, the tries.
   input.txt is the one thing to work on this time.
   It prints every step, then the work. Then it asks if you would use the work as it is. If not, it proposes one line
   for gaps.md and one check, and writes what you keep back into agent.json. Every run is added to run.md.

   The first half of this file is the loop, the same code the page runs. The second half, about 60 lines, is the terminal. */
import fs from 'node:fs';
import readline from 'node:readline/promises';

/* ================= the loop (assets/agent-core.js) ================= */
const G = (function () {
const module = { exports: {} };
/* The agent from Module 3, Lecture 2, as plain code. No page, no network: the same file runs in the browser and in Node.

   Lecture 1's loop picked from a list. This one does any job that takes one input and gives back one piece of work.

   One agent (A):  name, goal (one line), files (what it reads about me and how I judge), gaps (gaps.md, what it got
                   wrong before), checks [{kind:'rule', type, value} | {kind:'llm', q}], tries, tools {date, brain}.
   run(A, input, io) is the whole loop: reads -> does -> checks -> stops, and goes again with the reason.
     io.say({chat:'do'|'check', t, prompt, fresh}) carries one message to a chat and brings the reply back.
     By hand, io.say is a person with copy and paste. Without the person, it is one call to an LLM. Nothing else changes.
     io.tool(name, arg) fetches what a tool gives (today's date, a search of the 100x brain).
   After a run, the person judges the work. proposePrompt asks an LLM what was missing: a line for gaps.md, or a check.
   The person keeps it or drops it. That is the whole of "it improves itself".

   Tests: _plan/module-3/lecture-02/agent.test.mjs */
(function (root, factory) {
  var G = factory();
  if (typeof module === 'object' && module.exports) module.exports = G; else root.Agent = G;
})(this, function () {
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function tidy(s) { return String(s || '').replace(/[*`_]/g, '').replace(/^[\s"'“”‘’]+|[\s"'“”‘’]+$/g, '').trim(); }
  function soft(s) { return String(s || '').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim(); }
  function lines(s) { return String(s || '').split('\n').filter(function (l) { return l.trim(); }).length; }
  function words(s) { var m = String(s || '').trim().match(/\S+/g); return m ? m.length : 0; }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function cells(line) { return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); }); }

  /* ---------- checks by rule: code can answer these the same way every time ---------- */
  var RULES = {
    max_words: { label: function (v) { return 'at most ' + v + ' words'; }, ask: 'At most how many words?', hint: '120', num: true,
      test: function (v, out) { var n = words(out); return n <= +v ? null : 'it has ' + n + ' words, the limit is ' + v; } },
    max_lines: { label: function (v) { return 'at most ' + v + ' lines'; }, ask: 'At most how many lines?', hint: '8', num: true,
      test: function (v, out) { var n = lines(out); return n <= +v ? null : 'it has ' + n + ' lines, the limit is ' + v; } },
    starts: { label: function (v) { return 'it starts with one of: ' + v; }, ask: 'Which openings are allowed? Put a comma between them.', hint: 'APPROVE, REQUEST CHANGES, COMMENT',
      test: function (v, out) { var o = norm(String(out || '').trim().slice(0, 200)); return String(v).split(',').some(function (x) { var n = norm(x); return n && o.indexOf(n) === 0; }) ? null : 'it does not start with one of: ' + v; } },
    has: { label: function (v) { return 'it has the words "' + v + '"'; }, ask: 'Which words must be in it?', hint: 'Next step:',
      test: function (v, out) { return norm(out).indexOf(norm(v)) >= 0 ? null : 'the words "' + v + '" are not in it'; } },
    not: { label: function (v) { return 'it does not have the words "' + v + '"'; }, ask: 'Which words must not be in it?', hint: 'I hope this finds you well',
      test: function (v, out) { return norm(out).indexOf(norm(v)) < 0 ? null : 'it has the words "' + v + '"'; } },
    quotes: { label: function () { return 'anything it puts in quotes is in my files or the input, word for word'; }, ask: '', hint: '',
      test: function (v, out, src) {
        var bad = null, hay = ' ' + norm(src) + ' ';
        String(out || '').replace(/“([^“”\n]*)”|"([^"\n]*)"/g, function (m, q1, q2) { var q = q1 || q2 || ''; if (q.length < 12 || q.length > 400) return m; var n = norm(q); if (!bad && n.split(' ').length >= 4 && hay.indexOf(' ' + n + ' ') < 0) bad = q; return m; });
        return bad ? 'it quotes "' + clip(bad, 70) + '", and that is not in my files or the input' : null;
      } }
  };
  function ruleOk(c) { var R = RULES[c.type]; if (!R) return false; if (c.type === 'quotes') return true; if (R.num) return +c.value >= 1; return norm(c.value).length > 0; }
  function checkLabel(c) { return c.kind === 'rule' ? RULES[c.type].label(c.value) : String(c.q).trim(); }
  function cleanChecks(list) {
    return (list || []).filter(function (c) { return c && (c.kind === 'rule' ? ruleOk(c) : c.kind === 'llm' && norm(c.q).length > 2); });
  }

  /* ---------- the messages ---------- */
  function block(name, text) { return '--- ' + name + '\n' + (String(text || '').trim() || '(nothing yet)') + '\n--- end of ' + name; }
  function context(A, input) {
    return 'Read my files first.\n' + block('my files', A.files) + '\n' +
      (String(A.gaps || '').trim() ? block('gaps.md (what a run got wrong before, and why)', A.gaps) + '\n' : '') +
      '\nWhat to work on this time:\n' + block('the input', input);
  }
  function askLine(A) {
    var t = A.tools || {}, s = '\nIf you would have to guess something only I know, do not do the work. Reply with this one line instead:\nASK | what you need from me, all of it, in one line\n';
    if (t.date || t.brain) {
      s += '\nYou can ask for one thing before you do the work. Reply with one of these lines, alone, and wait for the result:\n' +
        (t.date ? 'USE | date | today\n' : '') + (t.brain ? 'USE | brain | two or three words to search the 100x lecture notes for\n' : '');
    }
    return s;
  }
  var DONE = 'Reply with the finished work and nothing else. No note before it or after it.';

  /* Level 0: one line starts it, one answer comes back. No files, no checks. */
  function plainPrompt(A, input) {
    return 'The goal: ' + String(A.goal).trim() + '\n\n' + block('the input', input) + '\n\n' + DONE + '\n';
  }
  function doPrompt(A, input) {
    var checks = cleanChecks(A.checks);
    return 'You are one step in a loop. Follow this exactly.\n\n' +
      'The goal: ' + String(A.goal).trim() + '\n\n' + context(A, input) + '\n\n' +
      (checks.length ? 'Your work will be verified. It has to pass all of these criteria:\n' + checks.map(function (c) {
        return c.kind === 'rule' ? '- by rule: ' + checkLabel(c) : '- by judgment, a second reader has to say yes to: ' + checkLabel(c); }).join('\n') + '\n\n' : '') +
      DONE + '\n' + askLine(A);
  }
  function judgePrompt(A, input, out, qs) {
    return 'You are the verification step in a loop. Another chat did a job for me. You have not seen that chat. Judge the work. Do not redo it.\n\n' +
      'The goal: ' + String(A.goal).trim() + '\n\n' + context(A, input) + '\n\n' + block('the work', out) + '\n\n' +
      'Answer each question about the work. Be strict. If you are not sure, say no.\n' +
      qs.map(function (c, k) { return (k + 1) + '. ' + checkLabel(c); }).join('\n') + '\n\n' +
      'Reply with one line per question, in this shape and nothing else:\nnumber | yes or no | why, in a few words\n';
  }
  function againPrompt(A, last) {
    var bad = last.checks.filter(function (c) { return !c.ok; }), ok = last.checks.filter(function (c) { return c.ok; });
    return 'Your work did not pass verification:\n' +
      bad.map(function (c) { return '- ' + (c.kind === 'rule' ? 'the rule "' + c.label + '": ' : 'a second reader said no to "' + c.label + '": ') + (c.why || 'no reason given'); }).join('\n') + '\n' +
      (ok.length ? 'These passed, keep them passing: ' + ok.map(function (c) { return '"' + clip(c.label, 60) + '"'; }).join(', ') + '.\n' : '') +
      'Do the job again and fix what failed.\n' + DONE + '\n' + askLine(A);
  }
  /* the same retry as one message that stands alone, for a new chat: by hand, nobody has to find the old chat again */
  function againFull(A, input, last) {
    return doPrompt(A, input).split('\n' + DONE)[0] + '\nThis is try ' + (last.t + 1) + '. The last try is below. It did not pass.\n' + block('the last try', last.out) + '\n\n' + againPrompt(A, last);
  }
  function toolPrompt(name, arg, result) {
    return 'Result of ' + name + (arg ? ' (' + arg + ')' : '') + ':\n' + result + '\n\nNow do the job.\n' + DONE + '\n';
  }
  /* after a run: the person judged it. What was missing? */
  function proposePrompt(A, run, why, mine) {
    var checks = cleanChecks(A.checks);
    return 'You are the step that improves a loop. A loop did a job for me. I read its work and I would not use it as it is.\n\n' +
      'The goal: ' + String(A.goal).trim() + '\n\n' + context(A, run.input) + '\n\n' +
      'The verification criteria the loop had:\n' + (checks.length ? checks.map(function (c) { return '- ' + (c.kind === 'rule' ? 'by rule: ' : 'by judgment: ') + checkLabel(c); }).join('\n') : '- none') + '\n\n' +
      block('the work', run.out) + '\n\n' +
      'What I would change, and why: ' + String(why || '').trim() + '\n' +
      (String(mine || '').trim() ? '\n' + block('what I would have written', mine) + '\n' : '') +
      '\nSay what was missing. Use only these two shapes, one line each, one of each at most:\n' +
      'GAP | one line for gaps.md\n' +
      'CHECK | one yes or no question\n\n' +
      'The GAP line is a fact about me, my reader or this job that my files did not say, written the way I would write it in my own notes, in the present tense. ' +
      'It has to agree with what I said I would change: read my reason twice, and never write the opposite of it. ' +
      'Good: "I do not promise a date I do not control." Bad: "I did not know that..." or "The loop should...".\n' +
      'The CHECK is a question a second reader can answer only by reading the work next to my files, where yes means the work is good. ' +
      'Ask it in the positive, so a plain yes means good: no "avoid", "leave out" or "not" in the question. ' +
      'Good: "Is every date in it one that I control?" Bad: "Does it avoid dates I do not control?", because a yes is easy to misread. Bad: "Did anyone verify...?", because a reader cannot see that in the work.\n' +
      'Both lines are used on every future input of this job, not only this one. So neither may name a person, a product, a number or a detail that comes from this input. ' +
      'Bad CHECK: "Does it say the lamp refund is on its way?" Good CHECK: "Does it say when the customer will next hear from me?" ' +
      'If the only check you can think of fits this one input, leave the CHECK line out. If one of the checks the loop already has is what is wrong, leave the CHECK line out too.\n' +
      'Write a GAP when the loop did not know something. Write a CHECK when nobody checked for it. One line of either kind is fine.\nNothing else. No note before or after.\n';
  }
  function suggestPrompt(A, input, wrong) {
    return 'I am turning one task from my job into a loop. A second reader will check the work with yes or no questions.\n\n' +
      'The goal: ' + String(A.goal).trim() + '\n\n' + block('my files', A.files) + '\n\n' + block('one input', input) + '\n\n' +
      (String(wrong || '').trim() ? 'On a first try without checks, this was wrong with the work: ' + String(wrong).trim() + '\n\n' : '') +
      'Write three yes or no questions a strict second reader could ask of the finished work. Yes must mean the work is good. ' +
      'Each question is about one thing only: no "and" joining two things. Somebody who knows my files could answer it by reading the work. Ask each in the positive: no "avoid" or "not" in the question. ' +
      'Each question has to work on every future input of this job, so it names nothing that comes from this one input. ' +
      'Do not turn the lines of my files into questions: the first chat has read those lines and will pass them. Ask about what a careless but obedient writer would still get wrong: what the reader needs next, what is promised, what is left out, whether it answers what was asked.\n\n' +
      'Reply with three lines in this shape and nothing else:\nQ | the question\n';
  }

  /* ---------- reading replies ---------- */
  function firstLines(reply) { return String(reply || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean); }
  /* a reply from the doing chat: the work, a question for me, or a tool it asks for */
  function parseDo(reply, A) {
    var lines = firstLines(reply), t = A && A.tools || {};
    if (lines.length && lines.length <= 2) {
      var c = cells(lines[0].replace(/^[-*•>]\s+/, '')), head = tidy(c[0]);
      if (/^ask$/i.test(head) && c.length >= 2) { var q = tidy(c.slice(1).join(' | ')); if (q) return { ask: q }; }
      if (/^use$/i.test(head) && c.length >= 2) {
        var name = tidy(c[1]).toLowerCase(), arg = tidy(c.slice(2).join(' '));
        if ((name === 'date' && t.date) || (name === 'brain' && t.brain && arg)) return { use: name, arg: arg };
      }
    }
    return { out: String(reply || '').trim() };
  }
  function parseJudge(reply, n) {
    var out = {};
    firstLines(reply).forEach(function (raw) {
      var c = cells(raw.replace(/^[-*•]\s+/, ''));
      if (c.length < 2) return;
      var m = tidy(c[0]).match(/^\D{0,10}(\d{1,2})(?!\d)/), v = tidy(c[1]).match(/^(yes|no)\b/i);
      if (!m || !v) return;
      var i = +m[1] - 1;
      if (i < 0 || i >= n || out[i]) return;
      out[i] = { yes: /^y/i.test(v[1]), why: soft(c.slice(2).join(' | ')) };
    });
    return out;
  }
  function parsePropose(reply) {
    var out = { gap: '', check: '' };
    firstLines(reply).forEach(function (raw) {
      var c = cells(raw.replace(/^[-*•]\s+/, '')), head = tidy(c[0]).toLowerCase(), rest = tidy(c.slice(1).join(' | '));
      if (!rest) return;
      if (head === 'gap' && !out.gap) out.gap = rest;
      if (head === 'check' && !out.check) out.check = /\?$/.test(rest) ? rest : rest.replace(/[.]$/, '') + '?';
    });
    return out;
  }
  function parseSuggest(reply) {
    var out = [];
    firstLines(reply).forEach(function (raw) {
      var c = cells(raw.replace(/^[-*•]\s+|^\d+[.)]\s+/, ''));
      if (c.length >= 2 && /^q\d?$/i.test(tidy(c[0]))) { var q = tidy(c.slice(1).join(' | ')); if (q && out.length < 3) out.push(q); }
    });
    return out;
  }

  /* ---------- the loop ----------
     io.on(event) may return a promise: the loop waits for it (the page uses that to let a person read).
     Returns {stop:'D'|'T'|'M', tries, chats, out, checks, question, record, history, input}. */
  var TOOL_ROUNDS = 2;
  async function run(A, input, io) {
    var checks = cleanChecks(A.checks), tries = Math.max(1, +A.tries || 3), record = [], history = [], chats = 0, step = 0, last = null, toolsUsed = [];
    var src = [A.files, A.gaps, input].join('\n');
    function log(verb, text) { step++; var line = 'step ' + (step < 10 ? ' ' : '') + step + '  ' + (verb + '       ').slice(0, 7) + text; record.push(line); if (io.log) io.log(line, record); }
    function head(text) { record.push(text); if (io.log) io.log(text, record); }
    async function on(ev) { if (io.on) await io.on(ev); }
    function end(stop, t, extra) {
      var w = { D: checks.length ? 'done: the work passed verification' : 'done: one answer, nothing verified it', T: 'tries used: ' + tries + ' of ' + tries, M: 'it asked me (human in the loop)' };
      head('stopped  ' + w[stop] + (extra && extra.question ? ': ' + extra.question : ''));
      var nos = {}; history.forEach(function (h) { (h.checks || []).forEach(function (c) { if (c.ok === false) nos[c.label] = 1; }); });
      var res = { stop: stop, tries: t, chats: chats, nos: Object.keys(nos), out: last ? last.out : '', checks: last ? last.checks : [], question: extra && extra.question || '', record: record, history: history, input: input, tools: toolsUsed };
      return on({ type: 'stop', result: res }).then(function () { return res; });
    }

    if (io.who) head('carried  ' + io.who);
    for (var t = 1; t <= tries; t++) {
      head('try ' + t + ' of ' + tries);
      await on({ type: 'try', t: t });
      if (t === 1) log('read', 'my files (' + words(A.files) + ' words)' + (String(A.gaps || '').trim() ? ', gaps.md (' + firstLines(A.gaps).length + ' lines)' : '') + ', the input (' + words(input) + ' words)');
      log('asked', t === 1 ? 'the first chat: do the job' : io.alone ? 'a new chat: again, with the last try and the reason' : 'the first chat: again, with the reason');
      await on({ type: 'box', box: 'does', t: t });
      var reply = await io.say({ chat: 'do', t: t, prompt: t === 1 ? doPrompt(A, input) : io.alone ? againFull(A, input, last) : againPrompt(A, last), fresh: t === 1 || !!io.alone }); chats++;
      var got = parseDo(reply, A), rounds = 0;
      while (got.use && rounds < TOOL_ROUNDS) {
        rounds++;
        log('tool', 'it asked for ' + (got.use === 'date' ? 'today\'s date' : 'the 100x brain: "' + clip(got.arg, 50) + '"') + '. The LLM decided that, not me.');
        await on({ type: 'tool', name: got.use, arg: got.arg, t: t });
        var result = ''; try { result = io.tool ? await io.tool(got.use, got.arg) : ''; } catch (e) { result = ''; }
        result = String(result || 'Nothing came back.').slice(0, 2400);
        toolsUsed.push({ name: got.use, arg: got.arg });
        log('got', clip(result, 96));
        reply = await io.say({ chat: 'do', t: t, prompt: toolPrompt(got.use, got.arg, result), fresh: false }); chats++;
        got = parseDo(reply, A);
      }
      if (got.use) got = { out: String(reply || '').trim() };
      if (got.ask) { log('got', 'a question, no work'); if (!last) { last = { t: t, out: '', checks: [] }; history.push(last); } return end('M', t, { question: got.ask }); }
      var out = got.out;
      log('got', 'the work: ' + words(out) + ' words');
      await on({ type: 'work', t: t, out: out });
      await on({ type: 'box', box: 'checks', t: t });

      var res = checks.map(function (c) { return { kind: c.kind, label: checkLabel(c), ok: null, why: '' }; });
      var rules = [], qs = [];
      checks.forEach(function (c, k) { if (c.kind === 'rule') rules.push(k); else qs.push(k); });
      if (rules.length) {
        rules.forEach(function (k) { var why = RULES[checks[k].type].test(checks[k].value, out, src); res[k].ok = !why; res[k].why = why || ''; });
        log('verify', 'by rule: ' + rules.map(function (k) { return (res[k].ok ? 'pass' : 'FAIL') + ' (' + clip(res[k].label, 40) + ')'; }).join(' · '));
        rules.forEach(function (k) { if (!res[k].ok) head('           ' + clip(res[k].why, 220)); });
      }
      await on({ type: 'rules', t: t, checks: res });
      if (qs.length) {
        log('asked', 'a second chat, new: ' + qs.length + (qs.length === 1 ? ' question' : ' questions') + ' about the work');
        var jr = await io.say({ chat: 'check', t: t, prompt: judgePrompt(A, input, out, qs.map(function (k) { return checks[k]; })), fresh: true, n: qs.length }); chats++;
        var v = parseJudge(jr, qs.length);
        qs.forEach(function (k, j) { var x = v[j]; res[k].ok = !!(x && x.yes); res[k].why = x ? x.why : 'the second chat gave no answer to this'; });
        log('verify', 'by judgment: ' + qs.map(function (k) { return res[k].ok ? 'yes' : 'NO'; }).join(' · '));
        qs.forEach(function (k) { if (!res[k].ok) head('           no to "' + clip(res[k].label, 50) + '": ' + clip(res[k].why, 220)); });
      }
      last = { t: t, out: out, checks: res }; history.push(last);
      var pass = res.every(function (c) { return c.ok; });
      await on({ type: 'verdict', t: t, checks: res, pass: pass, more: t < tries, out: out });
      if (pass) return end('D', t);
      if (t < tries) log('again', 'not passed: go again, with the reason');
    }
    return end('T', tries);
  }

  /* ---------- writing back ---------- */
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addGap(A, line) { line = String(line || '').replace(/\s+/g, ' ').trim(); if (!line) return A.gaps || ''; return (String(A.gaps || '').trim() ? String(A.gaps).trim() + '\n' : '') + '- ' + line; }

  /* ---------- the score: how often I would use the work as it is ---------- */
  function score(runs) {
    var judged = (runs || []).filter(function (r) { return r.verdict === 'use' || r.verdict === 'change'; });
    var use = judged.filter(function (r) { return r.verdict === 'use'; }).length;
    return { runs: (runs || []).length, judged: judged.length, use: use, pct: judged.length ? Math.round(100 * use / judged.length) : null };
  }

  /* ---------- the files a person keeps ---------- */
  function stopsMd(A) { return '- Done: the work passes verification.\n- Tries used: after ' + (A.tries || 3) + ' tries.\n- It asks me (human in the loop): when it would have to guess something only I know.'; }
  function agentMd(A) {
    var checks = cleanChecks(A.checks), t = A.tools || {};
    return '# ' + (String(A.name || '').trim() || 'My agent') + '\n\nAgent = LLM + harness, in a loop. A loop = a goal, verification criteria and a stop condition.\n\n' +
      '## Goal\n' + String(A.goal).trim() + '\n\n' +
      '## Context\nMy files (below), gaps.md (below), and one input each run.\n\n' +
      '## Verification criteria\n' + (checks.length ? checks.map(function (c) { return '- ' + (c.kind === 'rule' ? 'By rule: ' : 'By judgment (a second chat, yes or no): ') + checkLabel(c); }).join('\n') : '- none yet') + '\n\n' +
      '## Stop condition\n' + stopsMd(A) + '\n\n' +
      (t.date || t.brain ? '## Tools\n' + (t.date ? '- Today\'s date\n' : '') + (t.brain ? '- A search of the 100x lecture notes\n' : '') + '\n' : '') +
      '## Self-improving\nWhen I would not use the work as it is: one line of what was missing into gaps.md, or one new criterion.\n\n---\n\n' +
      '## My files\n' + (String(A.files || '').trim() || '(nothing yet)') + '\n\n## gaps.md\n' + (String(A.gaps || '').trim() || '(nothing yet)') + '\n';
  }
  function runMd(r, n) {
    return '## Run ' + n + (r.at ? ' · ' + r.at : '') + '\n\n' + (r.verdict ? 'My verdict: ' + (r.verdict === 'use' ? 'I would use it as it is.' : 'I would change it. ' + (r.why || '')) + '\n\n' : '') +
      '```\n' + (r.record || []).join('\n') + '\n```\n\nThe work:\n\n' + (r.out || '(none)') + '\n' +
      ((r.msgs || []).length ? '\nEvery message:\n\n' + r.msgs.map(function (m, k) { return '### ' + (k + 1) + '. ' + m.to + '\n\nSent:\n\n```\n' + m.prompt + '\n```\n\nCame back:\n\n```\n' + m.reply + '\n```\n'; }).join('\n') : '');
  }
  function runsMd(A) {
    var s = score(A.runs);
    return '# run.md · ' + (A.name || 'My agent') + '\n\n' + (s.judged ? 'Used as it is: ' + s.use + ' of ' + s.judged + ' runs I judged.\n\n' : '') +
      (A.runs || []).map(function (r, k) { return runMd(r, k + 1); }).join('\n');
  }
  /* the same agent as one block to paste into a project's instructions in any chat app: no key, no page */
  function instructions(A) {
    var checks = cleanChecks(A.checks);
    return 'You are my agent for one job. Work as a loop, and show me only the result.\n\n' +
      'THE GOAL\n' + String(A.goal).trim() + '\n\n' +
      'READ THESE FIRST, EVERY TIME\n' + block('my files', A.files) + '\n' + block('gaps.md (what you got wrong before, and why)', A.gaps) + '\n\n' +
      'THE LOOP\n1. I paste one input. Do the job on it.\n2. Before you show me anything, verify your own work against every criterion below. Be strict.\n' +
      '   Read it as a strict second reader who has not seen you write it. Count the words when a check gives a number.\n3. If a criterion fails, fix the work and verify again. Stop after ' + (A.tries || 3) + ' tries.\n' +
      '4. If you would have to guess something only I know, stop and ask me one question instead.\n\n' +
      'THE VERIFICATION CRITERIA\n' + (checks.length ? checks.map(function (c) { return '- ' + checkLabel(c); }).join('\n') : '- none yet') + '\n\n' +
      'WHAT TO SHOW ME\nThe finished work. Under it, one line: which try it took, and any criterion that still fails.\n\n' +
      'WHEN I SAY I WOULD CHANGE IT\nAsk me why in one line. Then give me one line to add to gaps.md, starting with "- I", and one yes or no criterion that would have caught it. I decide what to keep.\n';
  }

  return { norm: norm, tidy: tidy, soft: soft, lines: lines, words: words, clip: clip, RULES: RULES, ruleOk: ruleOk, checkLabel: checkLabel, cleanChecks: cleanChecks,
    plainPrompt: plainPrompt, doPrompt: doPrompt, judgePrompt: judgePrompt, againPrompt: againPrompt, toolPrompt: toolPrompt, proposePrompt: proposePrompt, suggestPrompt: suggestPrompt,
    parseDo: parseDo, parseJudge: parseJudge, parsePropose: parsePropose, parseSuggest: parseSuggest,
    run: run, addGap: addGap, score: score, today: today, againFull: againFull, agentMd: agentMd, runMd: runMd, runsMd: runsMd, instructions: instructions, TOOL_ROUNDS: TOOL_ROUNDS };
});

return module.exports;
}).call({});

/* ---------- the terminal part: the same loop, with the LLM in place of copy and paste ---------- */

const [file, inputFile] = process.argv.slice(2);
const KEY = process.env.GROQ_API_KEY || '';
if (!file || !fs.existsSync(file)) { console.error('Say which agent to run:\n  GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt\nagent.json is the file you downloaded from the build page.'); process.exit(2); }
if (!/^gsk_/.test(KEY)) { console.error('Put your Groq key in front: GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt'); process.exit(2); }
const A = JSON.parse(fs.readFileSync(file, 'utf8'));
const input = inputFile ? fs.readFileSync(inputFile, 'utf8').trim() : fs.readFileSync(0, 'utf8').trim();   /* a file, or piped in */
if (!input) { console.error('The input is empty.'); process.exit(2); }

async function llm(messages) {
  for (let n = 0; n < 5; n++) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b', messages, reasoning_effort: 'low' }) });
    if (r.status === 429) { const w = Math.ceil(+r.headers.get('retry-after') || 10); console.log('         (the key is resting for ' + w + ' s)'); await new Promise(z => setTimeout(z, w * 1000 + 500)); continue; }
    const d = await r.json();
    if (!d.choices) throw new Error('Groq said: ' + JSON.stringify(d).slice(0, 300));
    return d.choices[0].message.content.trim();
  }
  throw new Error('The key stayed over its limit. Try again in a minute.');
}

const chat = [], t0 = Date.now();
const res = await G.run(A, input, {
  log: line => console.log(line),                                        /* Level 1: it shows every step */
  tool: async (name, arg) => name === 'date' ? new Date().toDateString()
    : (await (await fetch('https://100x-brain.fastmcp.app/?q=' + encodeURIComponent(arg))).text()).slice(0, 1800),
  say: async m => {
    if (m.chat === 'check') return llm([{ role: 'user', content: m.prompt }]);   /* the check is always a new chat */
    if (m.fresh) chat.length = 0;
    chat.push({ role: 'user', content: m.prompt });
    const reply = await llm(chat); chat.push({ role: 'assistant', content: reply }); return reply;
  }
});
console.log('\n' + ({ D: 'DONE', T: 'TRIES USED', M: 'IT ASKED ME' })[res.stop] + ' · ' + res.tries + (res.tries === 1 ? ' try' : ' tries') + ' · ' + res.chats + ' messages · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s\n');
if (res.stop !== 'M') console.log('--- the work\n' + res.out + '\n--- end of the work\n');

/* writes back: you judge, it proposes, you decide. Skipped when nobody is at the keyboard. */
const run = { at: G.today(), input, stop: res.stop, tries: res.tries, out: res.out, record: res.record, verdict: '', why: '' };
if (process.stdin.isTTY && inputFile) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout }), yes = s => /^y/i.test(s.trim());
  if (res.stop === 'M') {
    const ans = (await rl.question('It asked: ' + res.question + '\nYour answer, in one line: ')).trim();
    if (ans) { A.gaps = G.addGap(A, 'It asked: "' + res.question + '" My answer: ' + ans); console.log('Written to gaps.md. Run it again.'); }
  } else if (yes(await rl.question('Would you use this as it is? (y/n) '))) run.verdict = 'use';
  else {
    run.verdict = 'change';
    run.why = (await rl.question('What would you change, and why? ')).trim();
    const p = G.parsePropose(await llm([{ role: 'user', content: G.proposePrompt(A, run, run.why, '') }]));
    if (p.gap && yes(await rl.question('\nIt proposes for gaps.md:\n  ' + p.gap + '\nKeep it? (y/n) '))) A.gaps = G.addGap(A, p.gap);
    if (p.check && yes(await rl.question('\nIt proposes a new verification criterion:\n  ' + p.check + '\nKeep it? (y/n) '))) (A.checks = A.checks || []).push({ kind: 'llm', q: p.check });
  }
  rl.close();
  fs.writeFileSync(file, JSON.stringify(A, null, 1));                    /* the agent file changes: that is the improvement */
}
fs.appendFileSync('run.md', G.runMd(run, new Date().toISOString().slice(0, 16).replace('T', ' ')) + '\n');
console.log('Saved: ' + file + ' (the agent) and run.md (the record).');
