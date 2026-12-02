#!/usr/bin/env python3
"""Builds /office-hour/second-brain/tutorial.html from body.tpl.html and the recorded runs
(runs.json, summary.json, written by run.py). Every reply on the page is shown word for word,
and every prompt shown is checked against the prompt that was really sent.
Run from the repo root: python3 _plan/office-hour-second-brain/tutorial/build.py"""
import html, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import chrome  # noqa: E402
from prompts import P_NORTH, P_LIST, P_ROUND, P_JUDGE, P_BLIND, P_USE  # noqa: E402

runs = json.loads((HERE / "runs.json").read_text())
S = json.loads((HERE / "summary.json").read_text())
R = S["rounds"]
LABEL = S["labels"]
WORD = {"acted": "used it", "should have": "did not, wish I had", "noise": "never used"}
VAL = {"acted": 10, "should have": 5, "noise": 0}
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
items1 = "\n".join(f"{k + 1}. {t}" for k, t in enumerate(R[0]["lines"]))
assert runs["r1.grown.0"]["prompt"] == P_ROUND.format(learn="", me=R[0]["me_used"].strip(), items=items1)
items2 = "\n".join(f"{k + 1}. {t}" for k, t in enumerate(R[1]["lines"]))
assert runs["r2.grown.0"]["prompt"] == P_ROUND.format(learn=LEARN, me=R[1]["me_used"].strip(), items=items2)
assert runs["judge1"]["prompt"].startswith(P_JUDGE.split("{me}")[0])
assert runs["use.0"]["prompt"].startswith("Here is my me.md, my second brain.")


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


def reply(key):
    return f'<div class="aireply"><p class="aiwho">Claude\'s reply, word for word</p>\n{md(runs[key]["reply"])}\n</div>'


def code(text):
    return f'<pre class="code"><code>{html.escape(text.strip(), quote=False)}</code></pre>'


def lines_table(lines, rows):
    body = "".join(f"<tr><td>{k + 1}</td><td>{html.escape(t)}</td><td>{WORD[LABEL[str(i)]]}</td><td>{VAL[LABEL[str(i)]]}</td></tr>"
                   for k, (t, i) in enumerate(zip(lines, rows)))
    return ('<table class="dials lines"><tr><th></th><th>Claude\'s line, word for word</th><th>What happened</th><th>Score</th></tr>'
            + body + "</table>")


def use_table():
    u = S["use"]
    body = "".join(f"<tr><td>{k + 1}</td><td>{html.escape(t)}</td><td>{WORD[l]}</td><td>{VAL[l]}</td></tr>"
                   for k, (t, l) in enumerate(zip(u["lines"], u["labels"])))
    return ('<table class="dials lines"><tr><th></th><th>The line it wrote</th><th>What happened</th><th>Score</th></tr>'
            + body + "</table>")


def judge_block(n):
    return code("## How I judge what is worth my time\n" + R[n - 1]["judge_lines"])


def record(n):
    fm = S["final_me"]
    a = fm.index(R[n - 1]["round"] + " · saved")
    b = fm.find("\n\nRound ", a + 1)
    return code("## My records, scored\n10 = I used it · 5 = I did not, and wish I had · 0 = I never used it\n"
                "In a round, a pick I never used costs 1 point.\n\n" + fm[a: b if b > 0 else None])


def scores(n, arm):
    xs = [str(x["score"]).replace("-", "−") for x in R[n - 1][arm]]
    return ", ".join(xs[:-1]) + " and " + xs[-1]


def wrong(n, arm):
    rows = R[n - 1]["rows"]
    c = sum(1 for x in R[n - 1][arm] for p in x["picks"] if LABEL[str(rows[p - 1])] == "noise")
    return "none" if c == 0 else f"{c} in three runs"


def results():
    def cell(n, arm):
        r = R[n - 1]
        xs = ", ".join(str(x["score"]).replace("-", "−") for x in r[arm])
        return f'{xs} <span class="of">of {r[arm][0]["max"]}</span>'
    rows = [("1", "23 to 24 Oct", cell(1, "grown"), "the same file: nothing learned yet"),
            ("2", "19 to 23 Oct", cell(2, "bare"), cell(2, "grown")),
            ("3", "16 to 19 Oct", cell(3, "bare"), cell(3, "grown"))]
    return ('<table class="dials"><tr><th>Round</th><th>Saved</th><th>My North Star alone</th><th>With what me.md learned</th></tr>'
            + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for a, b, c, d in rows) + "</table>")


def fold(summary, inner):
    return f'<details class="acc"><summary>{summary}</summary><div class="b">{inner}</div></details>'


t = (HERE / "body.tpl.html").read_text()


def first_line(n):
    return R[n - 1]["judge_lines"].splitlines()[0].lstrip("- ").strip()


# the prose states these; fail the build if the runs ever say otherwise
assert runs["r1.grown.0"]["reply"].replace(" ", "") == "3,5" and all(x["score"] == -2 for x in R[0]["grown"])
assert wrong(2, "grown") == "none" and wrong(2, "bare") == "2 in three runs"
assert all(5 not in x["picks"] for x in R[1]["grown"]) and LABEL[str(R[1]["rows"][4])] == "acted"
assert all(x["score"] == 9 for x in R[2]["grown"]) and all(x["score"] == 0 for x in R[2]["bare"])
assert all(b["truth"] == int(re.sub(r"\D", "", r)[:2] if b["truth"] == 10 else re.sub(r"\D", "", r)[:1]) for b in S["blind"] for r in b["replies"])
assert S["use"]["labels"][4] == "acted" and all("#5" not in r.split("Passed")[0] for r in S["use"]["replies"])

fills = {
    "[[results]]": results(),
    "[[northstar]]": NS,
    "[[learn]]": LEARN.strip(),
    "[[rec:1]]": record(1),
    "[[ticks:1]]": lines_table(R[0]["lines"], R[0]["rows"]),
    "[[r1.score]]": str(R[0]["grown"][0]["score"]).replace("-", "−"),
    "[[r2.reply]]": runs["r2.grown.0"]["reply"], "[[r2.score0]]": str(R[1]["grown"][0]["score"]),
    "[[r3.reply]]": runs["r3.grown.0"]["reply"],
    "[[j1.1]]": first_line(1), "[[j2.1]]": first_line(2),
    "[[judge:3]]": judge_block(3),
    "[[fold:lines2|Round 2: my ten lines and what happened]]": fold("Round 2: my ten lines and what happened", lines_table(R[1]["lines"], R[1]["rows"])),
    "[[fold:lines3|Round 3: my ten lines and what happened]]": fold("Round 3: my ten lines and what happened", lines_table(R[2]["lines"], R[2]["rows"])),
    "[[fold:linesuse|The five lines, and what really happened]]": fold("The five lines, and what really happened", use_table()),
    "[[replyfold:judge23|Its full replies after rounds 2 and 3]]": fold("Its full replies after rounds 2 and 3",
        "<p><b>After round 2</b></p>" + reply("judge2") + "<p><b>After round 3</b></p>" + reply("judge3")),
    "[[fold:final|My whole me.md, after three rounds]]": fold("My whole me.md, after three rounds", code(S["final_me"])),
}
for k, v in GEN.items():
    fills[f"[[prompt:{k}]]"] = code(v)
for k in re.findall(r"\[\[reply:([^\]]+)\]\]", t):
    fills[f"[[reply:{k}]]"] = reply(k)
for k, v in fills.items():
    t = t.replace(k, v)
assert "[[" not in t, re.findall(r"\[\[[^\]]+\]\]", t)
(HERE / "body.html").write_text(t)

chrome.build(HERE / "meta.json", HERE / "body.html", chrome.ROOT / "office-hour/second-brain/tutorial.html",
             kicker="Tutorial · From the office hour on 2 December 2026",
             title="Teach an AI your judgment in three rounds", here=HERE)
