#!/usr/bin/env python3
"""Which saved posts did I go on to teach? Stage 1: an LLM lists the field ideas in each session's notes, each with an exact quote.
Stage 2: for every saved post, an LLM names the idea (from sessions held AFTER the save date) that the post is about, or none.
Rules then check the quote is really in the notes and the dates. Output: taught.json. Replies cached in match_runs.json."""
import csv, html, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
M = "c8/module-2/"
SESSIONS = [  # page, date, name
 (M+"lecture-01-orientation/notes.html", "2026-09-19", "Lecture 1: Orientation and State of AI 2026"),
 (M+"lecture-01-orientation/office-hour.html", "2026-09-22", "Office hour, 22 Sep"),
 (M+"lecture-02-what-is-an-interface/notes.html", "2026-09-25", "Lecture 2: What is an interface"),
 (M+"lecture-03-building-ui/notes.html", "2026-09-26", "Lecture 3: Building UI"),
 (M+"lecture-03-building-ui/office-hour.html", "2026-10-01", "Office hour, 1 Oct"),
 (M+"lecture-05-building-apis/notes.html", "2026-10-09", "Lecture 5: Building APIs"),
 (M+"lecture-06-databases-and-domain-modelling/notes.html", "2026-10-10", "Lecture 6: Databases and domain modelling"),
 (M+"lecture-06-databases-and-domain-modelling/office-hour.html", "2026-10-15", "Office hour, 15 Oct"),
 (M+"lecture-07-connect-backend-to-the-database/notes.html", "2026-10-16", "Lecture 7: Connect backend to the database"),
 (M+"lecture-08-end-to-end-mvp/notes.html", "2026-10-17", "Lecture 8: End to end MVP"),
 (M+"lecture-09-llms-from-first-principles/notes.html", "2026-10-30", "Lecture 9: LLMs from first principles"),
 (M+"lecture-10-tool-calling-and-mcp/notes.html", "2026-10-31", "Lecture 10: Tool calling and MCP"),
 (M+"lecture-10-tool-calling-and-mcp/office-hour.html", "2026-11-03", "Office hour, 3 Nov: Your sheet is the data"),
 (M+"lecture-11-tool-calling-and-mcp/notes.html", "2026-11-13", "Lecture 11: Tool calling and MCP, part 2"),
 (M+"lecture-12-building-with-tool-calling-and-mcp/notes.html", "2026-11-14", "Lecture 12: Building with tool calling and MCP"),
 (M+"lecture-13-retrieval-augmented-generation/notes.html", "2026-11-20", "Lecture 13: Retrieval-augmented generation"),
 (M+"lecture-14-building-rag-apps/notes.html", "2026-11-21", "Lecture 14: Building RAG apps"),
 (M+"lecture-14-building-rag-apps/office-hour.html", "2026-11-24", "Office hour, 24 Nov"),
 ("harness-engineering-2/index.html", "2026-11-22", "Masterclass: Harness Engineering 2.0"),
 (M+"lecture-15-building-a-second-brain/notes.html", "2026-11-27", "Lecture 15: Building a second brain"),
 (M+"lecture-16-deriving-harness-engineering/notes.html", "2026-11-28", "Lecture 16: Deriving harness engineering"),
 ("verify-and-automate/index.html", "2026-11-29", "Masterclass: Verify and automate"),
 ("office-hour/second-brain/index.html", "2026-12-02", "Office hour, 2 Dec: Your judgment is the asset"),
]
def text(p):
    s = (ROOT / p).read_text(errors="ignore"); s = re.sub(r"<script.*?</script>|<style.*?</style>|<nav.*?</nav>", "", s, flags=re.S)
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s))).strip()
OUT = HERE / "match_runs.json"; runs = json.loads(OUT.read_text()) if OUT.exists() else {}
def ask(prompt):
    r = subprocess.run(["claude", "-p", "--model", "sonnet", "--tools", "", "--system-prompt", "You are a careful research assistant.", "--strict-mcp-config",
                        "--setting-sources", "", "--no-session-persistence", "--output-format", "json"], input=prompt, capture_output=True, text=True, cwd="/tmp")
    return json.loads(r.stdout)["result"].strip()
def many(jobs):
    todo = {k: p for k, p in jobs.items() if k not in runs or runs[k]["prompt"] != p}
    with ThreadPoolExecutor(6) as ex:
        for k, rep in zip(todo, ex.map(ask, todo.values())):
            runs[k] = {"prompt": todo[k], "reply": rep}; OUT.write_text(json.dumps(runs, indent=1, ensure_ascii=False)); print("ran", k, file=sys.stderr)
    return {k: runs[k]["reply"] for k in jobs}
def js(reply):
    m = re.search(r"\[.*\]", reply, re.S); return json.loads(m.group(0)) if m else []

T = {p: text(p) for p, _, _ in SESSIONS}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
rows = list(csv.DictReader(open(ROOT.parent / "100x-harness-2" / "examples" / "x-bookmarks.csv")))
