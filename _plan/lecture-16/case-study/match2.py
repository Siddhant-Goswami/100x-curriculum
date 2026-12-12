#!/usr/bin/env python3
"""Second pass, the other way round: each session's full notes, and every post saved before it. Which posts' idea is in the notes? Quote required."""
import json, re, sys, csv
sys.argv = sys.argv[:1]
import importlib.util
spec = importlib.util.spec_from_file_location("m", __file__.replace("match2.py", "match_lib.py")); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
rows = m.rows
def short(i):
    t = re.sub(r"^Topic:.*?\n\nPosted by.*?\n\n", "", rows[i]["text"], flags=re.S); return re.sub(r"\s+", " ", t)[:420]
P = ('Below are the notes of one session I taught, then posts I had saved on X before it.\nWhich posts carry an idea that is also in the notes: the same claim, the same named company, product, paper or person, or the same practice? '
     'Sharing only a broad topic ("about AI", "about agents") is not enough. Many sessions match no post.\n'
     'Reply with JSON only: [{"post": number, "strength": "strong" (same claim or named thing) or "loose" (same theme), "quote": "an exact run of 6 to 25 words copied from the notes that shows it", "why": "under 20 words"}]. If none: []\n\nNotes:\n')
jobs = {}
for p, d, name in m.SESSIONS:
    ix = [i for i in range(len(rows)) if rows[i]["date"] < d]
    if ix: jobs["b." + p] = P + m.T[p][:60000] + "\n\nPosts I saved before this session:\n" + "\n".join(f'POST {i} ({rows[i]["source"]}): {short(i)}' for i in ix)
rep = m.many(jobs)
out = []
for p, d, name in m.SESSIONS:
    if "b." + p not in rep: continue
    for x in m.js(rep["b." + p]):
        i = x.get("post")
        if not isinstance(i, int) or not (0 <= i < len(rows)) or rows[i]["date"] >= d: continue
        ok = m.norm(x.get("quote", "")) and m.norm(x["quote"]) in m.norm(m.T[p])
        out.append({"post": i, "page": p, "date": d, "session": name, "strength": x["strength"], "quote": x["quote"], "quote_ok": bool(ok), "why": x["why"], "saved": rows[i]["date"], "label": rows[i]["label"], "source": rows[i]["source"]})
json.dump(out, open(__file__.replace("match2.py", "taught2.json"), "w"), indent=1, ensure_ascii=False)
for o in sorted(out, key=lambda o: o["post"]):
    print(f'{o["post"]:3} {o["saved"][5:]} {o["label"][:5]:5} {o["strength"]:6} {"Q" if o["quote_ok"] else "-"} {o["source"][2:16]:14} -> {o["session"][:30]:30} | {o["quote"][:110]} | {o["why"][:90]}')
