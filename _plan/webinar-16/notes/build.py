#!/usr/bin/env python3
"""Builds /verify-and-automate/index.html: the post-read notes for Webinar 16 (29 Nov 2026),
the C8 notes template with the lecture chrome swapped for a standalone masterclass page.
Run from the repo root: python3 _plan/webinar-16/notes/build.py"""
import subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
raw = HERE / "raw.html"
r = subprocess.run([sys.executable, str(ROOT / ".claude/skills/100x-postread-notes/scripts/build_notes.py"),
                    str(HERE / "meta.json"), str(HERE / "body.html"), "--out", str(raw), "--force"],
                   capture_output=True, text=True)
print(r.stdout[-3000:], r.stderr[-2000:])
s = raw.read_text()
swaps = [
    ("<title>Lecture Notes: Verify and automate your work | 100xEngineers</title>",
     "<title>Verify and Automate Your Work: session notes | 100xEngineers</title>"),
    ('data-page="l01-notes"', 'data-page="w16-notes"'),
    ('<a class="brand" href="/#L1">100x<b>·</b><span>C8 Module 2</span></a>',
     '<a class="brand" href="/verify-and-automate/">100x<b>·</b><span>Masterclass</span></a>'),
    ('<nav aria-label="Lecture 1 pages"><a href="/c8/module-2/x/">Overview</a><a href="/c8/module-2/x/notes">Notes</a></nav>',
     '<nav aria-label="Session pages"><a href="/verify-and-automate/" aria-current="page">Notes</a><a href="/verify-and-automate/office-hour/">Office hour</a><a href="/w16">Your map</a><a href="/harness-engineering-2/tutorial/">Tutorial</a></nav>'),
    ("Lecture notes · Lecture 1 · 29 November 2026 · Masterclass",
     "Session notes · Masterclass · 29 November 2026"),
    ('<span>100xEngineers · Cohort 8 · Module 2 · Lecture 1: Verify and automate your work · Masterclass</span><a href="/#L1">Curriculum map</a><a href="/c8/module-2/x/">All Lecture 1 pages</a>',
     '<span>100xEngineers · Masterclass · Verify and Automate Your Work</span><a href="/w16">Your map</a>'),
]
for old, new in swaps:
    assert old in s, old
    s = s.replace(old, new)
out = ROOT / "verify-and-automate" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(s)
raw.unlink()
print("wrote", out)
