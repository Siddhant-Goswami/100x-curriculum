#!/usr/bin/env python3
"""Builds /verify-and-automate/office-hour/index.html: notes and a tutorial from the office hour
after Webinar 16 (2 Dec 2026). The C8 notes template with the lecture chrome swapped for the
masterclass pages, plus the me.md box at the end (copy, download, send on WhatsApp).
Run from the repo root: python3 _plan/webinar-16/office-hour-notes/build.py"""
import subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
raw = HERE / "raw.html"
r = subprocess.run([sys.executable, str(ROOT / ".claude/skills/100x-postread-notes/scripts/build_notes.py"),
                    str(HERE / "meta.json"), str(HERE / "body.html"), "--out", str(raw), "--force"],
                   capture_output=True, text=True)
print(r.stdout[-4000:], r.stderr[-2000:])
s = raw.read_text()

# The WhatsApp number behind the chat bubble on 100xengineers.com, the same one /w16 sends CHECK to.
WA = "919880036079"

CSS = """
/* the tutorial chapter, and the me.md box at the end */
body.read .chap{margin:72px 0 30px;padding-top:30px;border-top:1px solid var(--line)}
body.read .chap .cl{font-size:15px;font-weight:500;color:var(--coral-ink);margin:0 0 6px}
body.read .chap .ct{font-size:34px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:var(--ink);margin:0 0 10px}
body.read .chap .cs{color:var(--ink3);margin:0}
@media (max-width:640px){body.read .chap .ct{font-size:27px}}
/* prompts wrap instead of scrolling sideways, and each one has a copy button */
body.read pre.code{position:relative;background:var(--code-bg);color:var(--code-ink);border-radius:10px;margin:0 0 18px;padding:14px 16px 14px;font:13.5px/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
body.read pre.code code{background:none;padding:0;border:0;color:inherit;font:inherit;white-space:inherit}
body.read pre.code .cp{float:right;margin:-4px -6px 6px 10px;border:1px solid rgba(255,255,255,.2);background:transparent;color:var(--code-ink);border-radius:7px;padding:3px 10px;font:500 12px var(--sans);cursor:pointer}
body.read pre.code .cp:hover{background:rgba(255,255,255,.1)}
body.read table.dials td:first-child{white-space:normal}
.mebox{margin:14px 0 18px}
.mebox label{display:block;font-size:14px;color:var(--ink2);margin:0 0 6px}
.mebox textarea{display:block;width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--bg2);color:var(--ink);border-radius:10px;padding:12px 14px;font:13.5px/1.55 var(--mono);resize:vertical;min-height:300px}
.mebox textarea:focus{outline:none;border-color:var(--line2)}
.mebox .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.gbtn{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:9px;padding:8px 14px;font:500 14px var(--sans);cursor:pointer}
.gbtn:hover{border-color:var(--line2)}
.mebox .msg{font-size:14px;color:var(--ink3);min-height:1.3em;margin:8px 0 0}
"""

JS = """<script>
(function () {
  var WA = '%s', KEY = 'w16oh.me';
  function ev(n, p) { if (window.posthog && posthog.capture) posthog.capture(n, p || {}); }
  var BLANK = '# Me\\n\\n## My North Star\\nBy [month and year], I am [what I become] doing [what I will be doing] at [a number someone else can check].\\n\\n## How I judge what is worth my time\\n- \\n\\n## My records, scored\\nTask: \\n10 = \\n0 = \\n-1 = \\n\\n1. [what I did] · [what happened later] · [score]\\n2. \\n3. \\n4. \\n5. \\n';
  /* a copy button on every prompt */
  [].forEach.call(document.querySelectorAll('pre.code'), function (pre) {
    var code = pre.querySelector('code'), b = document.createElement('button');
    b.type = 'button'; b.className = 'cp'; b.textContent = 'Copy';
    b.addEventListener('click', function () {
      var t = code.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 2000);
        ev('w16oh_prompt_copy', { at: pre.closest('section') ? pre.closest('section').id : '' });
      }, function () { var r = document.createRange(); r.selectNodeContents(code); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); });
    });
    pre.insertBefore(b, pre.firstChild);
  });
  var ta = document.getElementById('meText'), msg = document.getElementById('meMsg'), send = document.getElementById('meSend');
  if (!ta) return;
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  ta.value = saved || BLANK;
  function say(t) { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ''; }, 5000); }
  function ready() {
    var t = ta.value.trim();
    if (!t || t === BLANK.trim()) return 'Write your me.md first: your North Star and a few scored records.';
    if (/\\[month and year\\]|\\[what I become\\]/.test(t)) return 'Your North Star still has the blanks in it. Fill them in, then send.';
    return '';
  }
  ta.addEventListener('input', function () { try { localStorage.setItem(KEY, ta.value); } catch (e) {} });
  document.getElementById('meCopy').addEventListener('click', function () {
    var done = function () { say('Copied.'); ev('w16oh_me_copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); say('Press Ctrl+C or Cmd+C to copy.'); });
    else { ta.select(); say('Press Ctrl+C or Cmd+C to copy.'); }
  });
  document.getElementById('meSave').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/markdown' }));
    a.download = 'me.md'; a.click(); ev('w16oh_me_download');
  });
  document.getElementById('meReset').addEventListener('click', function () {
    if (ta.value !== BLANK && !window.confirm('Clear your me.md and start again?')) return;
    ta.value = BLANK; try { localStorage.removeItem(KEY); } catch (e) {} say('Cleared.');
  });
  send.addEventListener('click', function (e) {
    e.preventDefault();
    var why = ready();
    if (why) { say(why); ta.focus(); return; }
    ev('w16oh_me_send', { chars: ta.value.length });
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent('ME.MD\\n\\n' + ta.value.trim()), '_blank', 'noopener');
  });
})();
</script>
""" % WA

swaps = [
    ("<title>Lecture Notes: Start your second brain | 100xEngineers</title>",
     "<title>Start your second brain: office hour notes | 100xEngineers</title>"),
    ('data-page="l01-notes"', 'data-page="w16-office-hour"'),
    ('<a class="brand" href="/#L1">100x<b>·</b><span>C8 Module 2</span></a>',
     '<a class="brand" href="/verify-and-automate/">100x<b>·</b><span>Masterclass</span></a>'),
    ('<nav aria-label="Lecture 1 pages"><a href="/c8/module-2/x/">Overview</a><a href="/c8/module-2/x/notes">Notes</a></nav>',
     '<nav aria-label="Session pages"><a href="/verify-and-automate/">Masterclass</a>'
     '<a href="/verify-and-automate/office-hour/" aria-current="page">Office hour</a>'
     '<a href="#tutorial">Tutorial</a></nav>'),
    ("Lecture notes · Lecture 1 · 2 December 2026 · Office hour",
     "Office hour notes · After the masterclass · 2 December 2026"),
    ('<span>100xEngineers · Cohort 8 · Module 2 · Lecture 1: Start your second brain · Office hour</span><a href="/#L1">Curriculum map</a><a href="/c8/module-2/x/">All Lecture 1 pages</a>',
     '<span>100xEngineers · Masterclass office hour · Start your second brain</span><a href="/verify-and-automate/">Masterclass notes</a><a href="/w16">Your map</a>'),
]
for old, new in swaps:
    assert old in s, old
    s = s.replace(old, new)
assert s.count("</style>") >= 1 and "</body>" in s
s = s.replace("</style>", CSS + "</style>", 1)
s = s.replace("</body>", JS + "</body>", 1)
out = ROOT / "verify-and-automate" / "office-hour" / "index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(s)
raw.unlink()
print("wrote", out)
