#!/usr/bin/env python3
"""The curated list: which saved posts I went on to teach. Candidates came from match.py and match2.py; this file is the reviewed result.
TAUGHT = same claim, same named thing or same practice, in a session held after the save. NEAR = same theme only.
Rules checked here: the quote is in the notes word for word, and the post is older than the session. Writes taught_final.json."""
import json, sys
sys.argv = sys.argv[:1]
import importlib.util
from pathlib import Path
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("m", HERE / "match_lib.py"); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
S = {p.split("/")[-2] + "/" + p.split("/")[-1]: (p, d, n) for p, d, n in m.SESSIONS}
L = "lecture-"
TAUGHT = {  # post row: (session key, quote from the notes)
  0: (L+"06-databases-and-domain-modelling/notes.html", "Every round you skip understanding adds to a debt"),
  11: (L+"16-deriving-harness-engineering/notes.html", "AEO (answer engine optimization, helping brands get recommended by LLMs)"),
  15: (L+"16-deriving-harness-engineering/notes.html", "In our case it made more sense to work on the harness than to build or train a model."),
  17: ("second-brain/index.html", "Build your own second brain, and your own tools on it."),
  38: ("verify-and-automate/index.html", "You can only hand over what you can check."),
  47: (L+"10-tool-calling-and-mcp/office-hour.html", "Coinbase reported doing this for fraud prevention and beating frontier models on that task at lower cost"),
  50: ("harness-engineering-2/index.html", "The optimizer may rewrite the harness because it cannot see your labels and does not decide what stays."),
  87: ("harness-engineering-2/index.html", "The loop already rewrites its prompts against your verifier. What stops it from rewriting the harness?"),
  88: (L+"16-deriving-harness-engineering/notes.html", "how an LLM can keep learning in the real world without changing its weights"),
  90: (L+"15-building-a-second-brain/notes.html", "Even the best search is still searching content it does not modify, so you hit a limit."),
  93: ("verify-and-automate/index.html", "No single rule works, but an expert knows a good one and can write down a list."),
  94: (L+"10-tool-calling-and-mcp/notes.html", "Move the decision you can't afford to get wrong to the deterministic side."),
  97: (L+"16-deriving-harness-engineering/notes.html", "Everything around the LLM that makes it usable: context, tools, verification and guardrails, feedback."),
  106: (L+"10-tool-calling-and-mcp/office-hour.html", "Expert-work listings on data platforms such as Mercor read like this, for a lawyer"),
}
NEAR = [2, 13, 16, 32, 36, 42, 52, 54, 55, 56, 57, 58, 59, 63, 64, 68, 72, 74, 77, 81, 86, 89, 91, 96, 99, 104]
# posts I never saved: found on X by working backwards from Lecture 1 (19 Sep 2026), each older than the lecture
L1 = "c8/module-2/lecture-01-orientation/notes.html"
BACK = [
  ("https://x.com/OpenAI/status/2053824997777457651", "@OpenAI", "2026-05-11", "OpenAI launches the OpenAI Deployment Company, with 19 investment firms, consultancies and system integrators", "about 150 FDEs on day one"),
  ("https://x.com/gdb/status/2053884619695730745", "@gdb", "2026-05-11", "Greg Brockman: 150 Forward Deployed Engineers and $4 billion of initial investment from 19 partners", "$4B+ from 19 investors"),
  ("https://x.com/linasbeliunas/status/2051195891655041494", "@linasbeliunas", "2026-05-04", "WSJ: Anthropic nears a $1.5B joint venture with Blackstone, Hellman & Friedman and Goldman Sachs", "Blackstone, Hellman & Friedman and Goldman Sachs"),
  ("https://x.com/MTSlive/status/2097341742395838489", "@MTSlive", "2026-09-08", "Accenture and Google Cloud will create a 1,000-person forward-deployed engineering workforce for Gemini Enterprise", "1,000 FDEs"),
  ("https://x.com/AskYoshik/status/2097308049140826133", "@AskYoshik", "2026-09-08", "Stanford's 2026 AI Index: SWE-bench from about 60% to near 100% in one year, 88% of organizations now use AI", "near 100% in a year"),
]
rows = m.rows; out = {"taught": {}, "near": NEAR, "back": []}
for i, (k, q) in TAUGHT.items():
    key = next(x for x in S if x.endswith(k)); p, d, n = S[key]
    assert m.norm(q) in m.norm(m.T[p]), ("quote not in notes", i, q)
    assert rows[i]["date"] < d, ("saved after taught", i)
    out["taught"][i] = {"page": "/" + p.replace(".html", "").replace("/index", "/"), "date": d, "session": n, "quote": q, "saved": rows[i]["date"], "label": rows[i]["label"]}
t1 = m.text(L1)
for url, who, d, line, q in BACK:
    assert d < "2026-09-19"
    ok = m.norm(q) in m.norm(t1)
    out["back"].append({"url": url, "who": who, "date": d, "line": line, "quote": q, "quote_ok": ok})
    print("L1", d, who, "quote in notes:", ok)
assert not set(NEAR) & set(TAUGHT)
(HERE / "taught_final.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
from collections import Counter
print(len(out["taught"]), "taught;", Counter(v["label"] for v in out["taught"].values()), "; near", len(NEAR))
import re
i = t1.find("Blackstone"); print(t1[i-200:i+500])
