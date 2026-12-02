#!/usr/bin/env python3
"""Builds /office-hour/second-brain/index.html: the notes from the 2 Dec 2026 office hour, as a visual,
interactive page (shared look in office-hour/second-brain/sb.css + sb.js). Edit notes.html, then run
from the repo root: python3 _plan/office-hour-second-brain/build.py
The tutorial is tutorial/build.py; the task card is /me-md."""
from pathlib import Path
import shell

HERE = Path(__file__).resolve().parent
# The first screen's road: six of the twelve moments, the ones that are the method, each with its own number.
HERO = shell.hero(
    kick="Office hour · 2 December 2026",
    h1='Your judgment is <span class="grad">the asset.</span> <br class="wide">Write it down.',
    dek="My bet: people who work with two brains, their own and one an AI can read, beat people with one. Today we started yours.",
    stops=[("#s01", "tick", "The task", "Start from a task", "01"),
           ("#s04", "flag", "Line one", "Write your North Star", "04"),
           ("#s06", "page", "The record", "Keep real records", "06"),
           ("#s07", "bars", "The number", "Score each record", "07"),
           ("#s08", "chat", "Simulate", "Ask before the meeting", "08"),
           ("#s09", "loop", "The loop", "Don't stop until 10", "09")],
    star=("#s13", "Your turn", "Write your me.md"),
    start=("#s01", "Start"), note="12 moments from the room", skip_ev="hero", label="The session, in six stops")
CLOSER = shell.closer(
    sid="s13", ev="notes-end",
    lede="Write your me.md and send it by Saturday 5 December. You get my feedback, and access to the 100x second brain.",
    other=(f"{shell.BASE}/tutorial", "See how I did mine →", "notes-end-tutorial"))
body = (HERE / "notes.html").read_text()
for k, v in (("{{hero}}", HERO), ("{{closer}}", CLOSER)):
    assert body.count(k) == 1, k
    body = body.replace(k, v)
shell.page(title="Your judgment is the asset: office hour notes",
           desc="Notes from the 2 December 2026 office hour: count what you saved against what you used, write your North Star, score real examples, and start a second brain with one file, me.md.",
           data_page="office-hour-second-brain-notes", active="notes",
           body=body, out=shell.ROOT / "office-hour/second-brain/index.html")
