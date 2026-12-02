#!/usr/bin/env python3
"""Builds /office-hour/second-brain/tutorial.html: the worked example as a game, from the recorded runs
(runs.json, summary.json, written by run.py). Every Claude reply on the page is word for word; every prompt
shown is checked against the prompt that was really sent; every fact the copy states is asserted here.
Edit page.html, then run from the repo root: python3 _plan/office-hour-second-brain/tutorial/build.py"""
import html, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import shell  # noqa: E402
from prompts import P_NORTH, P_LIST, P_ROUND, P_JUDGE, P_BLIND, P_USE  # noqa: E402

runs = json.loads((HERE / "runs.json").read_text())
S = json.loads((HERE / "summary.json").read_text())
R = S["rounds"]
LABEL = S["labels"]
NS = "By June 2027, I want to become a founder of an AI company, helping one million students apply AI and earn more than they earn now."
LEARN = " me.md ends with how you did in earlier rounds: learn from it."
GEN = {
    "north": P_NORTH,
    "list": P_LIST + "[paste your saves here]",
    "round1": P_ROUND.format(learn="", me="[paste your me.md]", items="[your ten lines, numbered 1 to 10]"),
    "roundN": P_ROUND.format(learn=LEARN, me="[paste your me.md]", items="[your ten lines, numbered 1 to 10]"),
    "judge": P_JUDGE.format(me="[paste your me.md]"),
    "blind": P_BLIND.format(me="[paste your me.md, with one record taken out]", item="[that record's line, without its score]"),
    "use": P_USE.format(me="[paste your me.md]", items="[five things you saved today, numbered 1 to 5]"),
}

# every prompt on the page is the one that was sent, with only the learner's parts swapped back in
assert runs["north"]["prompt"] == P_NORTH.replace("[paste your draft]", NS)
assert runs["list1"]["prompt"].startswith(P_LIST)
items = lambda n: "\n".join(f"{k + 1}. {t}" for k, t in enumerate(R[n]["lines"]))
assert runs["r1.grown.0"]["prompt"] == P_ROUND.format(learn="", me=R[0]["me_used"].strip(), items=items(0))
assert runs["r2.grown.0"]["prompt"] == P_ROUND.format(learn=LEARN, me=R[1]["me_used"].strip(), items=items(1))
pre, post = P_JUDGE.split("{me}")
assert runs["judge1"]["prompt"].startswith(pre) and runs["judge1"]["prompt"].endswith(post)
ME1 = runs["judge1"]["prompt"][len(pre):len(runs["judge1"]["prompt"]) - len(post)]

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    return t


def md(text):
    """A small Markdown renderer for chat replies: paragraphs, bullet and numbered lists, tables."""
    out, lines, i = [], text.strip().splitlines(), 0
    while i < len(lines):
        l = lines[i].rstrip()
        if not l.strip():
            i += 1
            continue
        if l.lstrip().startswith("|"):
            rows = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            head, body = rows[0], rows[1:]
            out.append("<table><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr>" +
                       "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</table>")
            continue
        m = re.match(r"^\s*([-*•]|\d+[.)])\s+", l)
        if m:
            tag = "ol" if m.group(1)[0].isdigit() else "ul"
            items = []
            while i < len(lines) and re.match(r"^\s*([-*•]|\d+[.)])\s+", lines[i]):
                items.append(re.sub(r"^\s*([-*•]|\d+[.)])\s+", "", lines[i]))
                i += 1
                while i < len(lines) and lines[i].strip() and not re.match(r"^\s*([-*•]|\d+[.)])\s+", lines[i]) \
                        and not lines[i].lstrip().startswith("|") and lines[i].startswith(" "):
                    items[-1] += " " + lines[i].strip()
                    i += 1
            start = ""
            if tag == "ol":
                n0 = int(re.match(r"^\s*(\d+)", l).group(1))
                start = f' start="{n0}"' if n0 != 1 else ""
            out.append(f"<{tag}{start}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>")
            continue
        para = [l.strip()]
        i += 1
        while i < len(lines) and lines[i].strip() and not lines[i].lstrip().startswith("|") \
                and not re.match(r"^\s*([-*•]|\d+[.)])\s+", lines[i]):
            para.append(lines[i].strip())
            i += 1
        out.append("<p>" + "<br>".join(inline(p) for p in para) + "</p>")
    return "\n".join(out)




def labels(n):
    return [LABEL[str(i)] for i in R[n]["rows"]]


def jl(n):   # the judgment lines after round n, as they sit in me.md
    return R[n - 1]["judge_lines"].splitlines() if n else []


def wrong(n, arm):
    return sum(1 for x in R[n][arm] for p in x["picks"] if labels(n)[p - 1] == "noise")


# the facts the copy states: fail the build if the runs ever say otherwise
assert runs["r1.grown.0"]["reply"].replace(" ", "") == "3,5" and all(x["score"] == -2 for x in R[0]["grown"])
assert wrong(1, "grown") == 0 and wrong(1, "bare") == 2
assert all(5 not in x["picks"] for x in R[1]["grown"]) and labels(1)[4] == "acted"
assert all(x["score"] == 9 for x in R[2]["grown"]) and all(x["score"] == 0 for x in R[2]["bare"])
assert S["use"]["labels"].index("acted") == 4 and all("#5" not in r.split("Passed")[0] for r in S["use"]["replies"])

# the North Star reply: its table, row by row, word for word
north = runs["north"]["reply"]
KEY = {"Date": "date", "What I become": "become", "What I will be doing": "doing", "Number": "number"}
rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in north.splitlines() if l.strip().startswith("|")]
north_rows = [{"k": KEY[r[0].strip("*")], "part": r[0].strip("*"), "status": r[1], "why": inline(r[2])} for r in rows[2:]]
assert "or how to test AI" in R[1]["judge_lines"] and "test AI" not in R[0]["judge_lines"]
assert [r["k"] for r in north_rows] == ["date", "become", "doing", "number"]
north_q = [l for l in north.splitlines() if l.strip()][-1]
assert north_q.startswith("**") and north_q.rstrip().endswith("**")


def blind(b, j):
    rep = b["replies"][j].strip()
    first, rest = rep.split("\n", 1)
    ai = int(re.search(r"\d+", first).group())
    assert ai == b["truth"]
    return {"line": b["line"], "truth": b["truth"], "ai": ai, "reason": inline(rest.strip())}


use_reply = S["use"]["replies"][1]
use_ai = int(re.search(r"#(\d)", use_reply).group(1))
caps = [
    "−2 of 25. It picked startup ideas and a landing page post. With only a North Star, both rows are the same file.",
    "Mixed. It stopped picking posts I never used, but missed Cameron Wolfe's evals roadmap every time. So line 1 learned to say \"test AI\".",
    "9 of 10, every run. My North Star alone picked nothing at all: 0.",
]
data = {
    "r1": {"lines": R[0]["lines"], "labels": labels(0), "ai": [p - 1 for p in R[0]["grown"][0]["picks"]], "aiScore": R[0]["grown"][0]["score"], "max": R[0]["grown"][0]["max"]},
    "north": north_rows,
    "me1": ME1,
    "rounds": [{"dates": R[n]["dates"], "lines": R[n]["lines"], "labels": labels(n), "max": R[n]["grown"][0]["max"],
                "judgeBefore": [l.lstrip("- ").strip() for l in jl(n)], "judgeAfter": jl(n + 1), "cap": caps[n],
                "hl": ["or how to test AI"] if n == 2 else [],
                "grown": [{"score": x["score"], "picks": [p - 1 for p in x["picks"]]} for x in R[n]["grown"]],
                "bare": [{"score": x["score"], "picks": [p - 1 for p in x["picks"]]} for x in (R[n].get("bare") or R[n]["grown"])]}
               for n in range(3)],
    "blind": [blind(S["blind"][0], 1), blind(S["blind"][1], 0)],
    "use": {"lines": S["use"]["lines"], "labels": S["use"]["labels"], "ai": use_ai},
    "final": S["final_me"],
}
esc = lambda s: html.escape(s.strip(), quote=False)
fills = {
    "{{r1max}}": str(data["r1"]["max"]),
    "{{r1reply}}": md(runs["r1.grown.0"]["reply"]),
    "{{north_q}}": "<p>" + inline(north_q) + "</p>",
    "{{north_reply}}": md(north),
    "{{judge1}}": md(runs["judge1"]["reply"]),
    "{{judge2}}": md(runs["judge2"]["reply"]),
    "{{judge3}}": md(runs["judge3"]["reply"]),
    "{{use_ai}}": str(use_ai), "{{use_used}}": str(S["use"]["labels"].index("acted") + 1),
    "{{use_reply}}": md(use_reply),
    "{{final_attr}}": html.escape(S["final_me"].strip(), quote=True),
    "{{data}}": json.dumps(data, ensure_ascii=False).replace("</", "<\\/"),
}
for k, v in GEN.items():
    fills["{{p_" + k + "}}"] = esc(v)
# the first screen's road walks the steps below; the last screen is the same task on both pages
fills["{{hero}}"] = shell.hero(
    kick="Tutorial · real saves, real AI replies",
    h1='Teach an AI your judgment in <span class="grad">three rounds.</span>',
    dek="Same AI. One file. It went from <b>−2 of 25</b> to <b>9 of 10</b>, because only the file changed.",
    stops=[("#t1", "tick", "Round 1", "Guess what I used", ""),
           ("#t2", "flag", "Step 1", "Check the North Star", ""),
           ("#t3", "why", "Step 2", "Ask why", ""),
           ("#t4", "loop", "Rounds 2 and 3", "Watch the file learn", ""),
           ("#t5", "eye", "Step 3", "Blind test", ""),
           ("#t6", "spark", "Step 4", "Use it once", "")],
    star=("#t7", "The result", "My me.md"),
    start=("#t1", "Play round 1"), note="7 steps, about 5 minutes", skip_ev="tut-hero", label="The tutorial, in six stops")
fills["{{closer}}"] = shell.closer(
    sid="t8", ev="tut-end",
    lede="Write your me.md and send it by Saturday 5 December. You get my feedback, and access to the 100x second brain.",
    other=(f"{shell.BASE}/", "Read the office hour notes →", "tut-end-notes"))
t = (HERE / "page.html").read_text()
for k, v in fills.items():
    assert k in t, k
    t = t.replace(k, v)
assert "{{" not in t, re.findall(r"\{\{[^}]+\}\}", t)
shell.page(title="Teach an AI your judgment in three rounds",
           desc="A worked example you can play: my real saved posts, real Claude replies word for word, and a me.md that took the same AI from -2 of 25 to 9 of 10 in three rounds.",
           data_page="office-hour-second-brain-tutorial", active="tutorial", body=t,
           out=shell.ROOT / "office-hour/second-brain/tutorial.html")
