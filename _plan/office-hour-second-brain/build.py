#!/usr/bin/env python3
"""Builds /office-hour/second-brain/index.html: the notes from the 2 Dec 2026 office hour.
The tutorial is its own page: python3 _plan/office-hour-second-brain/tutorial/build.py
Run from the repo root: python3 _plan/office-hour-second-brain/build.py"""
from pathlib import Path
import chrome

HERE = Path(__file__).resolve().parent
chrome.build(HERE / "meta.json", HERE / "body.html", chrome.ROOT / "office-hour/second-brain/index.html",
             kicker="Office hour notes · 2 December 2026", title="Your judgment is the asset: office hour notes", here=HERE)
