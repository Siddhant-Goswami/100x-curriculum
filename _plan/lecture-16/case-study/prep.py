#!/usr/bin/env python3
"""Writes data.json: Siddhant's real saved posts (rows 29 to 108 of the X bookmarks file) with his labels,
and the one-line descriptions already made for the office hour tutorial."""
import csv, json
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
rows = list(csv.DictReader(open(ROOT.parent / "100x-harness-2" / "examples" / "x-bookmarks.csv")))
s = json.loads((ROOT / "_plan/office-hour-second-brain/tutorial/summary.json").read_text())
line = {}
for r in s["rounds"]:
    line.update(dict(zip(r["rows"], r["lines"])))
line.update(dict(zip(s["use"]["rows"], s["use"]["lines"])))
out = {str(i): {"date": rows[i]["date"], "source": rows[i]["source"], "url": rows[i]["url"], "label": rows[i]["label"],
                "text": rows[i]["text"].strip(), "line": line.get(i)} for i in range(29, 109)}
(HERE / "data.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(len(out), "rows,", sum(1 for v in out.values() if v["line"]), "with a line")
