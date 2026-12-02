#!/usr/bin/env python3
"""Runs the tutorial's prompts on Siddhant's real saved posts, in fresh Claude chats with no memory,
and records every reply in runs.json. The tutorial page shows these replies word for word.

  python3 _plan/office-hour-second-brain/tutorial/run.py            # runs what is missing
  python3 _plan/office-hour-second-brain/tutorial/run.py --redo     # runs everything again

Data: ../100x-harness-2/examples/x-bookmarks.csv (109 posts saved on X, 25 Sep to 24 Oct 2026,
labelled by him: acted = used it, should have = did not and wishes he had, noise = never used).
Rounds use his last 30 saves, ten at a time, newest first. Each chat: claude -p, Sonnet, no tools,
no settings, no MCP, no saved session, a plain system prompt. Like a temporary chat."""
import csv, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
CSV = HERE.parents[3] / "100x-harness-2" / "examples" / "x-bookmarks.csv"
OUT = HERE / "runs.json"
MODEL = "sonnet"
RUNS = 3

NORTH_STAR = ("By June 2027, I want to become a founder of an AI company, helping one million students "
              "apply AI and earn more than they earn now.")
ROUNDS = [("Round 1", "23 to 24 October", range(99, 109)),
          ("Round 2", "19 to 23 October", range(89, 99)),
          ("Round 3", "16 to 19 October", range(79, 89))]
USE_ONCE = range(65, 70)          # five saves from one day, 15 October
VALUE = {"acted": 10, "should have": 5, "noise": 0}
WORD = {"acted": "used it", "should have": "did not use it, wish I had", "noise": "never used"}

rows = list(csv.DictReader(open(CSV)))
runs = json.loads(OUT.read_text()) if OUT.exists() else {}
redo = "--redo" in sys.argv


def ask(prompt):
    r = subprocess.run(["claude", "-p", "--model", MODEL, "--tools", "", "--system-prompt", "You are a helpful assistant.",
                        "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence", "--output-format", "json"],
                       input=prompt, capture_output=True, text=True, cwd="/tmp")
    d = json.loads(r.stdout)
    return {"reply": d["result"].strip(), "model": next(iter(d.get("modelUsage") or {"?": 0}))}


def run_many(jobs):
    """jobs: {key: prompt}; runs the missing ones in parallel and saves after each."""
    todo = {k: p for k, p in jobs.items() if redo or k not in runs}
    with ThreadPoolExecutor(5) as ex:
        for k, res in zip(todo, ex.map(ask, todo.values())):
            runs[k] = {"prompt": todo[k], **res}
            OUT.write_text(json.dumps(runs, indent=1, ensure_ascii=False))
            print("ran", k)
    return {k: runs[k] for k in jobs}


from prompts import P_NORTH, P_LIST, P_ROUND, P_JUDGE, P_BLIND, P_USE  # noqa: E402
P_NORTH = P_NORTH.replace("[paste your draft]", NORTH_STAR)


def paste(ix):
    return "\n\n---\n\n".join(rows[i]["text"].strip() for i in ix)


def lines_of(reply, n):
    out = [l.strip(" -•*\t") for l in reply.splitlines() if l.strip()]
    assert len(out) == n, (n, out)
    return out


def picks(reply, n):
    if re.fullmatch(r"\W*none\W*", reply.strip(), flags=re.I):
        return []
    nums = [int(x) - 1 for x in re.findall(r"\d+", reply)]
    return sorted({k for k in nums if 0 <= k < n})


def score(ix, picked):
    labels = [rows[i]["label"] for i in ix]
    s = sum(VALUE[labels[k]] if labels[k] != "noise" else -1 for k in picked)
    mx = sum(VALUE[l] for l in labels)
    return s, mx


def me_md(judge, records):
    return ("# Me\n\n## My North Star\n" + NORTH_STAR + "\n\n## How I judge what is worth my time\n" +
            (judge.strip() or "(nothing yet)") + "\n\n## My records, scored\n" +
            ("10 = I used it · 5 = I did not, and wish I had · 0 = I never used it\n" +
             "In a round, a pick I never used costs 1 point.\n\n" + records.strip() if records.strip() else "(nothing yet)") + "\n")


def record_block(name, dates, ix, lines, picked, s, mx):
    out = [f"{name} · saved {dates} · it scored {s} of {mx}"]
    for k, i in enumerate(ix):
        lab = rows[i]["label"]
        mark = " · it picked this" if k in picked else ""
        out.append(f"- {VALUE[lab]} · {lines[k]} · {WORD[lab]}{mark}")
    return "\n".join(out)


def strip_evidence(reply):
    """keep the judgment lines, drop the 'records that show it' under each one"""
    keep = []
    for l in reply.splitlines():
        t = l.strip()
        if not t:
            continue
        if re.match(r"^(\*\*)?\d+[.)]", t):
            keep.append("- " + re.sub(r"^(\*\*)?\d+[.)]\s*", "", t).replace("**", "").strip())
    return "\n".join(keep)


# --- 1. North Star ------------------------------------------------------------------------------
run_many({"north": P_NORTH})

# --- 2. one line per saved post, per round ----------------------------------------------------
listed = run_many({f"list{n}": P_LIST + paste(ix) for n, (_, _, ix) in enumerate(ROUNDS, 1)})
listed["use"] = run_many({"listuse": P_LIST + paste(USE_ONCE)})["listuse"]
LINES = {n: lines_of(listed[f"list{n}"]["reply"], 10) for n in (1, 2, 3)}
LINES["use"] = lines_of(listed["use"]["reply"], 5)

# --- 3. rounds: the growing me.md against the North Star alone -----------------------------------
judge, records, summary = "", "", []
for n, (name, dates, ix) in enumerate(ROUNDS, 1):
    items = "\n".join(f"{k + 1}. {t}" for k, t in enumerate(LINES[n]))
    me_now = me_md(judge, records)
    me_bare = me_md("", "")
    jobs = {f"r{n}.grown.{j}": P_ROUND.format(learn=" me.md ends with how you did in earlier rounds: learn from it." if n > 1 else "",
                                               me=me_now.strip(), items=items) for j in range(RUNS)}
    if n > 1:
        jobs.update({f"r{n}.bare.{j}": P_ROUND.format(learn="", me=me_bare.strip(), items=items) for j in range(RUNS)})
    got = run_many(jobs)
    res = {}
    for arm in ("grown", "bare"):
        ks = [k for k in got if f".{arm}." in k]
        if not ks:
            continue
        res[arm] = [dict(zip(("score", "max"), score(ix, picks(got[k]["reply"], 10))), picks=[p + 1 for p in picks(got[k]["reply"], 10)]) for k in ks]
    first = picks(got[f"r{n}.grown.0"]["reply"], 10)
    s, mx = score(ix, first)
    summary.append({"round": name, "dates": dates, "rows": list(ix), "lines": LINES[n], "me_used": me_now, **res})
    records = (records + "\n\n" + record_block(name, dates, ix, LINES[n], first, s, mx)).strip()
    me_after = me_md(judge, records)
    j = run_many({f"judge{n}": P_JUDGE.format(me=me_after.strip())})[f"judge{n}"]
    judge = strip_evidence(j["reply"])
    summary[-1]["judge_reply"] = j["reply"]
    summary[-1]["judge_lines"] = judge

FINAL = me_md(judge, records)

# --- 4. blind test: one record taken out ------------------------------------------------------
blind = []
for n, k in ((2, 0), (2, 7)):                    # "Learn to build evals" (used) and one never used, from round 2
    line = LINES[n][k]
    rec = [l for l in FINAL.splitlines() if line in l][0]
    me_minus = FINAL.replace(rec + "\n", "")
    got = run_many({f"blind{n}.{k}.{j}": P_BLIND.format(me=me_minus.strip(), item=line) for j in range(RUNS)})
    blind.append({"line": line, "truth": VALUE[rows[ROUNDS[n - 1][2][k]]["label"]], "replies": [v["reply"] for v in got.values()]})

# --- 5. use it once, on five saves from one day -------------------------------------------------
items = "\n".join(f"{k + 1}. {t}" for k, t in enumerate(LINES["use"]))
use = run_many({f"use.{j}": P_USE.format(me=FINAL.strip(), items=items) for j in range(RUNS)})

(HERE / "summary.json").write_text(json.dumps({
    "model": runs["north"]["model"], "north": runs["north"]["reply"], "final_me": FINAL, "rounds": summary,
    "blind": blind, "use": {"rows": list(USE_ONCE), "lines": LINES["use"], "labels": [rows[i]["label"] for i in USE_ONCE],
                            "replies": [v["reply"] for v in use.values()]},
    "labels": {str(i): rows[i]["label"] for r in ROUNDS for i in r[2]},
}, indent=1, ensure_ascii=False))
for r in summary:
    print(r["round"], "grown", [x["score"] for x in r["grown"]], "of", r["grown"][0]["max"],
          "| bare", [x["score"] for x in r.get("bare", [])])
print("blind", [(b["truth"], [x[:3] for x in b["replies"]]) for b in blind])
