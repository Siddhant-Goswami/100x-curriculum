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
P1 = ('Below are the notes of one teaching session from an AI course. List the ideas in it that are about the AI field as it is right now: a trend, a claim about where AI or AI work is going, '
      'a named company, product, paper, person or number, a new term or practice. Leave out timeless basics (what an API is, how a database works) and course logistics. At most 14, the most specific first.\n'
      'Reply with JSON only: [{"idea": "one plain sentence", "quote": "an exact run of 6 to 20 words copied from the notes"}]\n\nNotes:\n')
rep = many({"ideas." + p: P1 + T[p][:60000] for p in T})
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
IDEAS = []
for p, d, name in SESSIONS:
    for it in js(rep["ideas." + p]):
        if norm(it.get("quote", ""))[:60] and norm(it["quote"]) in norm(T[p]):      # rule: the quote is really in the notes
            IDEAS.append({"id": len(IDEAS), "page": p, "date": d, "session": name, "idea": it["idea"], "quote": it["quote"]})
print(len(IDEAS), "ideas with a real quote", file=sys.stderr)

rows = list(csv.DictReader(open(ROOT.parent / "100x-harness-2" / "examples" / "x-bookmarks.csv")))
P2 = ('Below is a list of ideas I taught, each with an id, and then posts I saved on X before teaching them.\n'
      'For each post, decide whether it is about the same specific idea as one of the taught ideas: the same claim, the same named thing, or the same practice. '
      'Sharing a broad topic (both are "about AI", "about agents", "about evals") is NOT a match. Most posts match nothing. Be strict.\n'
      'Reply with JSON only, one object per post: [{"post": number, "idea": id or null, "strength": "strong" | "loose" | null, "why": "under 20 words"}]\n\nIdeas I taught:\n')
jobs = {}
for a in range(0, len(rows), 10):
    ix = list(range(a, min(a + 10, len(rows)))); first = min(rows[i]["date"] for i in ix)
    ideas = [x for x in IDEAS if x["date"] > first]
    jobs["match.%d" % a] = P2 + "\n".join(f'{x["id"]}. [{x["session"]}, {x["date"]}] {x["idea"]}' for x in ideas) + "\n\nPosts:\n" + \
        "\n\n".join(f'POST {i} (saved {rows[i]["date"]}, {rows[i]["source"]}):\n{rows[i]["text"].strip()[:1500]}' for i in ix)
rep2 = many(jobs)
taught = {}
for k, r in rep2.items():
    for m in js(r):
        i, idea = m.get("post"), m.get("idea")
        if idea is None or not (0 <= int(idea) < len(IDEAS)): continue
        x = IDEAS[int(idea)]
        if rows[i]["date"] >= x["date"]: continue                                   # rule: saved before it was taught
        taught[i] = {"strength": m["strength"], "why": m["why"], **x, "saved": rows[i]["date"], "source": rows[i]["source"], "label": rows[i]["label"], "url": rows[i]["url"]}
(HERE / "taught.json").write_text(json.dumps({"ideas": IDEAS, "taught": taught}, indent=1, ensure_ascii=False))
for i in sorted(taught):
    t = taught[i]; print(f'{i:3} {t["saved"][5:]} {t["label"][:5]:5} {t["strength"]:6} {rows[i]["source"][2:18]:16} -> {t["session"][:34]:34} | {t["idea"][:90]} | {t["why"]}')
