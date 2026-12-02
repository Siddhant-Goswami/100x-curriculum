"""Shared page chrome for the office hour pages (notes and tutorial): the menu holds only these two
pages, no masterclass links anywhere, plus the CSS and script both pages use (prompt copy buttons,
reply boxes, the me.md box with copy, download and send on WhatsApp)."""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / ".claude/skills/100x-postread-notes/scripts/build_notes.py"
BASE = "/office-hour/second-brain"
WA = "919880036079"   # the WhatsApp number behind the chat bubble on 100xengineers.com

CSS = """
/* prompts wrap instead of scrolling sideways, and each one has a copy button */
body.read pre.code{position:relative;background:var(--code-bg);color:var(--code-ink);border-radius:10px;margin:0 0 18px;padding:14px 16px;font:13.5px/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
body.read pre.code code{background:none;padding:0;border:0;color:inherit;font:inherit;white-space:inherit}
body.read pre.code .cp{float:right;margin:-4px -6px 6px 10px;border:1px solid rgba(255,255,255,.2);background:transparent;color:var(--code-ink);border-radius:7px;padding:3px 10px;font:500 12px var(--sans);cursor:pointer}
body.read pre.code .cp:hover{background:rgba(255,255,255,.1)}
body.read table.dials td:first-child{white-space:normal}
/* an LLM's reply, word for word */
body.read .aireply{border-left:3px solid var(--prob);background:var(--prob-soft);border-radius:0 10px 10px 0;padding:12px 16px 4px;margin:0 0 18px;font-size:15.5px;line-height:1.6}
body.read .aireply .aiwho{font-size:13px;font-weight:500;color:var(--prob-ink);margin:0 0 6px}
body.read .aireply p{margin:0 0 10px}
body.read .aireply ul,body.read .aireply ol{margin:0 0 10px;padding-left:20px}
body.read .aireply li{margin:0 0 4px}
body.read .aireply table{border-collapse:collapse;width:100%;font-size:14px;margin:4px 0 12px}
body.read .aireply th,body.read .aireply td{text-align:left;vertical-align:top;padding:6px 10px 6px 0;border-bottom:1px solid var(--line)}
body.read .aireply th{font-weight:500}
body.read p.good{color:var(--ink2)}
body.read p.good b{color:var(--ink);font-weight:500}
body.read table.lines td:first-child{color:var(--ink3);width:1.6em}
body.read table.lines td:last-child{text-align:right;white-space:nowrap}
body.read table.dials .of{color:var(--ink3)}
/* the me.md box */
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
  var WA = '%s', KEY = 'oh.sb.me';
  function ev(n, p) { if (window.posthog && posthog.capture) posthog.capture(n, p || {}); }
  /* a copy button on every prompt */
  [].forEach.call(document.querySelectorAll('pre.code'), function (pre) {
    var code = pre.querySelector('code'), b = document.createElement('button');
    b.type = 'button'; b.className = 'cp'; b.textContent = 'Copy';
    b.addEventListener('click', function () {
      var t = code.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 2000);
        ev('office_hour_prompt_copy', { at: pre.closest('section') ? pre.closest('section').id : '' });
      }, function () { var r = document.createRange(); r.selectNodeContents(code); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); });
    });
    pre.insertBefore(b, pre.firstChild);
  });
  var BLANK = '# Me\\n\\n## My North Star\\nBy [month and year], I am [what I become] doing [what I will be doing] at [a number someone else can check].\\n\\n## How I judge what is worth my time\\n- \\n\\n## My records, scored\\n10 = I used it · 5 = I did not, and wish I had · 0 = I never used it\\n\\nRound 1 · saved [dates] · it scored [score] of [most it could score]\\n- [score] · [what it is] · [what happened]\\n';
  var ta = document.getElementById('meText'), msg = document.getElementById('meMsg'), send = document.getElementById('meSend');
  if (!ta) return;
  var saved = null; try { saved = localStorage.getItem(KEY) || localStorage.getItem('w16oh.me'); } catch (e) {}
  ta.value = saved || BLANK;
  function say(t) { msg.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { msg.textContent = ''; }, 5000); }
  function ready() {
    var t = ta.value.trim();
    if (!t || t === BLANK.trim()) return 'Write your me.md first: your North Star and at least one round.';
    if (/\\[month and year\\]|\\[what I become\\]/.test(t)) return 'Your North Star still has the blanks in it. Fill them in, then send.';
    return '';
  }
  ta.addEventListener('input', function () { try { localStorage.setItem(KEY, ta.value); } catch (e) {} });
  document.getElementById('meCopy').addEventListener('click', function () {
    var done = function () { say('Copied.'); ev('office_hour_me_copy'); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); say('Press Ctrl+C or Cmd+C to copy.'); });
    else { ta.select(); say('Press Ctrl+C or Cmd+C to copy.'); }
  });
  document.getElementById('meSave').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/markdown' }));
    a.download = 'me.md'; a.click(); ev('office_hour_me_download');
  });
  document.getElementById('meReset').addEventListener('click', function () {
    if (ta.value !== BLANK && !window.confirm('Clear your me.md and start again?')) return;
    ta.value = BLANK; try { localStorage.removeItem(KEY); } catch (e) {} say('Cleared.');
  });
  send.addEventListener('click', function (e) {
    e.preventDefault();
    var why = ready();
    if (why) { say(why); ta.focus(); return; }
    ev('office_hour_me_send', { chars: ta.value.length });
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent('ME.MD\\n\\n' + ta.value.trim()), '_blank', 'noopener');
  });
})();
</script>
""" % WA


def build(meta, body, out, kicker, title, here):
    """Fill the notes template, then swap the lecture chrome for the office hour chrome."""
    raw = here / "raw.html"
    r = subprocess.run([sys.executable, str(BUILD), str(meta), str(body), "--out", str(raw), "--force"],
                       capture_output=True, text=True)
    print(r.stdout[-4000:], r.stderr[-2000:])
    s = raw.read_text()
    which = "tutorial" if out.name == "tutorial.html" else "notes"
    nav = ('<nav aria-label="Pages"><a href="%s/"%s>Office hour</a><a href="%s/tutorial"%s>Tutorial</a></nav>'
           % (BASE, ' aria-current="page"' if which == "notes" else "", BASE, ' aria-current="page"' if which == "tutorial" else ""))
    import json
    m = json.loads(Path(meta).read_text())
    swaps = [
        (f"<title>Lecture Notes: {m['title']} | 100xEngineers</title>", f"<title>{title} | 100xEngineers</title>"),
        ('data-page="l01-notes"', f'data-page="office-hour-second-brain-{which}"'),
        ('<a class="brand" href="/#L1">100x<b>·</b><span>C8 Module 2</span></a>',
         f'<a class="brand" href="{BASE}/">100x<b>·</b><span>Second brain</span></a>'),
        ('<nav aria-label="Lecture 1 pages"><a href="/c8/module-2/x/">Overview</a><a href="/c8/module-2/x/notes">Notes</a></nav>', nav),
        (f"Lecture notes · Lecture 1 · {m['date']} · {m['track']}", kicker),
        (f'<span>100xEngineers · Cohort 8 · Module 2 · Lecture 1: {m["title_sentence"]} · {m["track"]}</span><a href="/#L1">Curriculum map</a><a href="/c8/module-2/x/">All Lecture 1 pages</a>',
         f'<span>100xEngineers · Office hour · 2 December 2026 · Start your second brain</span><a href="{BASE}/">Office hour</a><a href="{BASE}/tutorial">Tutorial</a>'),
    ]
    for old, new in swaps:
        assert old in s, old
        s = s.replace(old, new)
    s = s.replace("</style>", CSS + "</style>", 1)
    s = s.replace("</body>", JS + "</body>", 1)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(s)
    raw.unlink()
    print("wrote", out)
