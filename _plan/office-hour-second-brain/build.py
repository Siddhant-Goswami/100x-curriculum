#!/usr/bin/env python3
"""Builds /office-hour/second-brain/index.html: the notes from the 2 Dec 2026 office hour, as a visual,
interactive page (shared look in office-hour/second-brain/sb.css + sb.js). Edit notes.html, then run
from the repo root: python3 _plan/office-hour-second-brain/build.py
The tutorial is tutorial/build.py; the task card is /me-md."""
from pathlib import Path
import shell

HERE = Path(__file__).resolve().parent
shell.page(title="Your judgment is the asset: office hour notes",
           desc="Notes from the 2 December 2026 office hour: count what you saved against what you used, write your North Star, score real examples, and start a second brain with one file, me.md.",
           data_page="office-hour-second-brain-notes", active="notes",
           body=(HERE / "notes.html").read_text(), out=shell.ROOT / "office-hour/second-brain/index.html")
