#!/usr/bin/env python3
"""Builds the Assignment 2 worked example (Siddhant's own): the page worked-example.html, and the files in the public repo
../second-brain-example. "Used" means "I went on to teach it" (taught_final.json). Every reply shown is word for word from
result.json / result2.json. Order: prep.py, match.py, match2.py, taught_final.py, run.mjs, run2.mjs, then this."""
import csv, html, io, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
L16 = ROOT / "c8/module-2/lecture-16-deriving-harness-engineering"
URL = "/c8/module-2/lecture-16-deriving-harness-engineering"
SITE = "https://100x-curriculum.vercel.app"
REPO = "https://github.com/Siddhant-Goswami/second-brain-example"
PAGE = SITE + URL + "/worked-example"
EX = ROOT.parent / "second-brain-example"; EX.mkdir(exist_ok=True)
D = json.loads((HERE / "data.json").read_text()); M = json.loads((HERE / "mine.json").read_text())
R = json.loads((HERE / "result.json").read_text()); R2 = json.loads((HERE / "result2.json").read_text())
LINES = json.loads((HERE / "data.lines.json").read_text())
runs1 = json.loads((HERE / "runs.json").read_text()); runs2 = json.loads((HERE / "runs2.json").read_text())
TF = json.loads((HERE / "taught_final.json").read_text()); TAUGHT = {int(k): v for k, v in TF["taught"].items()}; NEAR = set(TF["near"])
e = html.escape
pct = lambda s, m: max(0, round(100 * s / m)) if m else 0
MONTH = {"05": "May", "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec"}
day = lambda d: f"{int(d[8:])} {MONTH[d[5:7]]}"
who = lambda i: D[str(i)]["source"].replace("X ", "")
kind = lambda i: "taught" if int(i) in TAUGHT else "near" if int(i) in NEAR else "no"
TAG = {"taught": '<span class="tg u">Taught</span>', "near": '<span class="tg w">Near</span>', "no": ""}
ext = lambda url, text: f'<a href="{e(url)}" target="_blank" rel="noopener">{e(text)}</a>'
dl = lambda n: ext(f"{REPO}/blob/main/{n}", n)

def prompt(title, text, label="Prompt", cls=""):
    return f'<details class="pr {cls}"><summary><span><b>{label}</b>{e(title)}</span><i>See it</i></summary><pre>{e(text.strip())}</pre></details>'
reply = lambda title, text: prompt(title, text, "Reply", "rp")

def saved(rows, titles, picks=None, show=True):
    """the list of saved things: link, who, when, whether I went on to teach it, and (when scored) what the pick earned"""
    out = []
    for j, i in enumerate(rows):
        d = D[str(i)]; k = kind(i); pt = ""
        if picks is not None:
            if j in picks: pt = {"taught": '<span class="pt m">+10</span>', "near": '<span class="pt x">0</span>', "no": '<span class="pt w">−1</span>'}[k]
            else: pt = '<span class="pt x">missed</span>' if k == "taught" else '<span class="pt"></span>'
        out.append(f'<li><span class="no">{j + 1}</span><span class="tx">{ext(d["url"], titles[j])}<small>{e(who(i))} · saved {day(d["date"])}</small></span>'
                   f'<span class="end">{TAG[k] if show else ""}{pt}</span></li>')
    return '<ul class="sv">' + "".join(out) + "</ul>"

rounds = R["rounds"]; r1, r2, r3 = rounds
P = [pct(r["me"][0]["score"], r["me"][0]["max"]) for r in rounds]
B = [None] + [[pct(x["score"], x["max"]) for x in r["bare"]] for r in rounds[1:]]
assert P == [0, 25, 100] and B[1] == [50, 50, 50] and sorted(B[2]) == [95, 95, 100], (P, B)
assert [(r["me"][0]["score"], r["me"][0]["max"]) for r in rounds] == [(-2, 10), (10, 40), (20, 20)]
def round_block(r):
    x = r["me"][0]
    return f'<p class="big"><b>{pct(x["score"], x["max"])}%</b> {str(x["score"]).replace("-", "−")} of {x["max"]} points · it picked {len(x["picks"])} of 10, {len(x["matched"])} taught</p>' + saved(r["rows"], r["titles"], x["picks"])
bars = "".join(f'<li class="on"><span class="col"><i style="height:{max(4, P[k])}%"></i></span><b>{P[k]}%</b><small>Round {k + 1}<br>10 posts, {r["me"][0]["max"] // 10} taught<br>{str(r["me"][0]["score"]).replace("-", "−")} of {r["me"][0]["max"]} points</small></li>' for k, r in enumerate(rounds))

# ---- what "used" means: the evidence
old = [v["label"] for v in TAUGHT.values()]
N_T, N_USED, N_WISH, N_NEVER = len(TAUGHT), old.count("acted"), old.count("should have"), old.count("noise")
assert (N_T, N_USED, N_WISH, N_NEVER, len(NEAR)) == (14, 4, 4, 6, 26)
OLD = {"acted": "used", "should have": "wish I had", "noise": "never used"}
def evidence():
    out = []
    for i in sorted(TAUGHT):
        t = TAUGHT[i]; d = D[str(i)]
        out.append(f'<tr><td>{ext(d["url"], LINES[str(i)])}<small>{e(who(i))} · saved {day(d["date"])} · I had ticked: {OLD[d["label"]]}</small></td>'
                   f'<td><a href="{e(t["page"])}">{e(t["session"])}</a><small>{day(t["date"])}</small></td><td class="qt">"{e(t["quote"])}"</td></tr>')
    return "".join(out)
back = "".join(f'<tr><td>{ext(b["url"], b["line"])}<small>{e(b["who"])} · posted {day(b["date"])}</small></td><td class="qt">"{e(b["quote"])}"</td></tr>' for b in TF["back"])
assert all(b["quote_ok"] for b in TF["back"]) and len(TF["back"]) == 5

# ---- step 7
use = R["use"]; assert use["right"]
up = use["rows"][use["pick"]]; ut = TAUGHT[up]

# ---- Part 2
t1, t1b, (g2a, g2b), week = R2["t1"], R2["t1again"], R2["tests"], R2["week"]
sc = lambda t: (t["raw"]["score"], t["raw"]["max"])
assert (sc(t1), sc(t1b), sc(g2a), sc(g2b)) == ((0, 20), (10, 20), (10, 10), (10, 10))
testp = [p for t in (t1, t1b, g2a, g2b) for p in t["picks"]]
assert all(p["rule"] for p in testp) and len(testp) == 7
nos = [p for p in testp + week["picks"] if not p["judge"]]
assert len(nos) == 2 and all(p["near"] for p in nos) and not any(not p["used"] and not p["near"] for p in testp + week["picks"])
assert len(t1["missed"]) == 2 and len(t1b["missed"]) == 1 and not g2a["missed"] and not g2b["missed"]
wp = week["picks"]; assert len(wp) == 2 and wp[0]["used"] and wp[0]["judge"] and wp[1]["near"] and not wp[1]["judge"] and len(week["missed"]) == 1
wt = TAUGHT[wp[0]["row"]]; wm = week["rows"][week["missed"][0]]; wmt = TAUGHT[wm]
g2hit = next(p for p in g2a["picks"] if p["used"]); g2t = TAUGHT[g2hit["row"]]
t1m = t1b["rows"][t1b["missed"][0]]; t1mt = TAUGHT[t1m]
def check_rows(ts):
    out = []
    for name, t in ts:
        for p in t["picks"]:
            d = D[str(p["row"])]; k = kind(p["row"])
            did = TAG[k] or '<span class="tg n">Not taught</span>'
            ok = p["judge"] == (k != "no")
            out.append(f'<tr><td>{ext(d["url"], p["title"])}<small>{name}</small></td><td>{did}</td>'
                       f'<td class="{"ok" if ok else "bad"}"><b>{"Yes" if p["judge"] else "No"}</b><small>{e(re.sub(r"^(yes|no)[.,:]?\s*", "", p["judgeReply"].strip(), flags=re.I))}</small></td></tr>')
    return "".join(out)
minus = lambda n: str(n).replace("-", "−")

# ---- the four files
ME = R2["meV2"].strip() + "\n"
NOW = "# Now\n\n" + M["now"].strip() + "\n"
TOLD = "# Told\n\n" + M["told"].strip() + "\n"
GAPS = "# Gaps\n\nWhat it did · what I would have done · why. Then the fix, and whether it worked.\n\n" + "\n\n".join([
    "1. " + R2["gapLine"] + "\n   Fix, in me.md: \"" + R2["fixLine"] + "\"\n   Worked? On the fourteen saves it came from: 0 to 10 of 20. Ten saves it had never seen were already at 10 of 10, before and after.",
    f'2. It skipped {LINES[str(t1m)].rstrip(".")}, even after the fix · I would have picked it · I taught it on {day(t1mt["date"])} in {t1mt["session"]}: "{t1mt["quote"]}"\n   Fix: open.',
    f'3. The weekly digest left out {LINES[str(wm)].rstrip(".")} · I would have led with it · I taught it on {day(wmt["date"])} in {wmt["session"]}: "{wmt["quote"]}"\n   Fix: open.',
    "4. Every point I lost was on a post it never picked · I would have picked them · a check on picks cannot see what was never picked.\n   Fix, in the check: keep it for picks, where its two no's were both right. Misses come here instead.",
]) + "\n"
FILES = {"me.md": ME, "now.md": NOW, "told.md": TOLD, "gaps.md": GAPS}
def filecard(n, job, text):
    return f'<details class="fc"><summary><b>{n}</b><span>{job}</span><i>Open</i></summary><div class="hcard">{e(text.strip())}</div><p class="note">On GitHub: {dl(n)}</p></details>'

css = re.search(r"<style>(.*?)</style>", (L16 / "card.html").read_text(), re.S).group(1)
EXTRA = """
body.read section.s ul.sv{list-style:none;padding:0;margin:12px 0 16px}
body.read ul.sv li{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:start;margin:0;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.45}
body.read ul.sv .no{color:var(--ink3);font-variant-numeric:tabular-nums}
body.read ul.sv small,body.read table.ck small{display:block;font-size:13px;color:var(--ink3);margin-top:1px}
body.read ul.sv .end{display:flex;gap:8px;align-items:center;white-space:nowrap}
body.read .tg{font-size:12.5px;font-weight:600;border-radius:99px;padding:2px 9px;white-space:nowrap}
body.read .tg.u{background:var(--hum-soft);color:var(--hum-ink)} body.read .tg.w{background:var(--bg2);color:var(--ink2)} body.read .tg.n{background:none;color:var(--ink3);padding:2px 0;font-weight:500}
body.read ul.sv .pt{width:48px;text-align:right;font:600 13.5px var(--mono)}
body.read ul.sv .pt.m{color:var(--hum-ink)} body.read ul.sv .pt.w{color:var(--coral-ink)} body.read ul.sv .pt.x{color:var(--ink3);font-weight:500}
body.read .pr.rp summary b{color:var(--ink)}
body.read .pr pre{max-height:340px}
body.read .mine{font-size:1.1875rem;line-height:1.45;color:var(--ink);border-left:3px solid var(--hum);padding:2px 0 2px 16px;margin:14px 0}
body.read .find{background:var(--bg2);border-radius:12px;padding:14px 16px;margin:16px 0;font-size:15.5px;line-height:1.5;color:var(--ink)}
body.read .find b{font-weight:600}
body.read .fc{border:1px solid var(--line);border-radius:12px;background:var(--card);margin:8px 0;overflow:hidden}
body.read .fc summary{display:grid;grid-template-columns:86px 1fr auto;gap:12px;align-items:center;padding:12px 14px;cursor:pointer;list-style:none;font-size:15px;color:var(--ink2)}
body.read .fc summary::-webkit-details-marker{display:none}
body.read .fc summary b{font:600 14px var(--mono);color:var(--ink)}
body.read .fc summary i{font-style:normal;font-size:13px;color:var(--ink3)}
body.read .fc[open] summary i{display:none}
body.read .fc .hcard{margin:0 14px 6px;max-height:420px;overflow:auto}
body.read .fc .note{margin:6px 14px 12px}
body.read section.s ol.good{list-style:none;padding:0;margin:16px 0;counter-reset:g}
body.read ol.good li{counter-increment:g;display:grid;grid-template-columns:30px 1fr;gap:2px 10px;margin:0;padding:12px 0;border-bottom:1px solid var(--line);font-size:15.5px;line-height:1.5;color:var(--ink2)}
body.read ol.good li::before{content:counter(g);grid-row:span 2;font:600 13px var(--sans);color:var(--hum-ink);background:var(--hum-soft);border-radius:50%;width:24px;height:24px;display:grid;place-items:center;margin-top:1px}
body.read ol.good b{font-weight:600;color:var(--ink)}
body.read ol.good span{grid-column:2}
body.read .bars li{width:124px} body.read .bars small{white-space:nowrap}
body.read table.ck{width:100%;border-collapse:collapse;margin:14px 0;font-size:14.5px;line-height:1.45}
body.read table.ck th{text-align:left;font-weight:600;font-size:13px;color:var(--ink3);padding:11px 8px;border-bottom:1px solid var(--line2)}
body.read table.ck td{padding:14px 8px;border-bottom:1px solid var(--line);vertical-align:top}
body.read table.ck :is(th,td):first-child{padding-left:18px} body.read table.ck :is(th,td):last-child{padding-right:18px}
body.read table.ck tbody tr:last-child td{border-bottom:0}
body.read table.ck td.ok b{color:var(--hum-ink)} body.read table.ck td.bad b{color:var(--coral-ink)}
body.read table.ck td.num{font:600 20px var(--sans);color:var(--ink);white-space:nowrap}
body.read table.ck td.num small{font-weight:400}
body.read table.ck td.qt{font-size:14px;color:var(--ink2);font-style:italic}
body.read table.ck td.num.neg{color:var(--coral-ink)}
body.read .loop li small{display:block;font-size:13px;color:var(--ink3);margin-top:4px}
@media (max-width:600px){body.read ul.sv li{grid-template-columns:20px 1fr}body.read ul.sv .end{grid-column:2}body.read .fc summary{grid-template-columns:70px 1fr}body.read .fc summary i{display:none}}
@media (max-width:600px){body.read .bars{gap:10px}body.read .bars li{width:auto;flex:1 1 0}body.read .bars small{font-size:12px}}
@media (max-width:600px){body.read table.ck.stack thead{display:none}body.read table.ck.stack tr{display:block;padding:14px 16px;border-bottom:1px solid var(--line)}body.read table.ck.stack tr:last-child{border-bottom:0}body.read table.ck.stack td,body.read table.ck.stack td:is(:first-child,:last-child){display:block;padding:0;border:0}body.read table.ck.stack td+td{margin-top:9px}
body.read table.ck.stack td::before{display:block;font:500 12px/1.5 var(--sans);color:var(--ink3)}body.read table.ck.s1 td:nth-child(2)::before{content:"Where I taught it"}body.read table.ck.s1 td:nth-child(3)::before{content:"From the notes"}body.read table.ck.s2 td:nth-child(2)::before{content:"In my Lecture 1 notes"}body.read table.ck.s3 td:nth-child(3)::before{content:"Second chat: does the line support it?"}}
"""

body = f"""
<div class="hero">
  <p class="kick">Assignment 2 · A worked example</p>
  <h1>One Assignment 2, done: mine</h1>
  <p class="dek">Posts I saved on X, checked against what I went on to teach. Could a second brain have picked my lectures before I gave them?</p>
  <div class="meta"><span>Siddhant · 109 posts saved 25 Sep to 24 Oct 2026 · Claude Sonnet 5.5, a new chat with no memory every time</span></div>
</div>

<section class="s" id="good"><h2>What a good one has</h2>
<p>A good Assignment 2 is honest, not high. Seven things, and where to see each one in mine.</p>
<ol class="good">
  <li><b>A North Star someone else can check.</b><span>A date, a role, a number. <a href="#s01">Mine</a></span></li>
  <li><b>A tick anyone can check.</b><span>Used means something happened later that you can point to. <a href="#used">My test</a></span></li>
  <li><b>Three rounds, scored as they came.</b><span>Nothing changed after. <a href="#s04">My three bars</a></span></li>
  <li><b>Three files that each do one job.</b><span>me.md, now.md, told.md. <a href="#files">My files</a></span></li>
  <li><b>Gaps that end in a fix.</b><span>What it did, what I would have done, why, and the file to change. <a href="#p2b">My first gap</a></span></li>
  <li><b>A check you tested.</b><span>On saves where you already know the answer. <a href="#p2c">My check</a></span></li>
  <li><b>One thing it does for you, checked against what you really did.</b><span><a href="#p3">My weekly digest</a></span></li>
</ol>
<div class="find">My scores: <b>{P[0]}%, {P[1]}%, {P[2]}%</b>. One fix from gaps.md took it from <b>{sc(t1)[0]} to {sc(t1b)[0]} of {sc(t1b)[1]} points</b> on the saves it came from. New saves were already right. Its first digest found one of the two posts I went on to teach. All of it is on this page, the misses too.</div>
</section>

<section class="s" id="used"><h2>What "used" means here</h2>
<p>A lot of what I teach comes from what I read that week. So my tick has a test anyone can run:</p>
<p class="mine">Did the idea in the post show up in a session I taught <b>after</b> I saved it?</p>
<p>I checked all 109 saved posts against the notes of 23 sessions. <b>{N_T} passed.</b> Each one has the post, the session, both dates, and the words from the notes.</p>
<table class="ck stack s1"><thead><tr><th>The post I saved</th><th>Where I taught it</th><th>From the notes</th></tr></thead><tbody>{evidence()}</tbody></table>
<div class="find"><b>My memory was a poor judge.</b> Before this check I had ticked these from memory. Of the {N_T}, I had marked {N_USED} as used, {N_WISH} as "wish I had", and {N_NEVER} as never used. I taught all {N_T}.</div>
<p>{len(NEAR)} more were <b>near</b>: the same theme as a session, not the same idea. A pick there scores 0. Everything else costs −1.</p>
<p><b>What to copy:</b> pick a test for "used" that leaves a trace. A commit, a sent email, a slide, a line in your notes. Then check the dates.</p>
</section>

<section class="s" id="back"><h2>No saved posts? Work backwards</h2>
<p>My saves start on 25 Sep. Lecture 1, the State of AI, was on 19 Sep. So I went the other way: I took what I taught, and searched X for who had said it before that day.</p>
<table class="ck stack s2"><thead><tr><th>Posted before 19 Sep</th><th>In my Lecture 1 notes</th></tr></thead><tbody>{back}</tbody></table>
<p><b>What to copy:</b> take one thing you used last month. Search for the post that said it, with a date before you used it. Five of these and you have a first round.</p>
</section>

<section class="s" id="files"><h2>My four files</h2>
<p>As they stand today. They live in {ext(REPO, "one GitHub repository")}, with the rounds, the prompts and the results. Copy it and put your own words in.</p>
{filecard("me.md", "My North Star, and how I judge what I save", ME)}
{filecard("now.md", "This week, and the time I have", NOW)}
{filecard("told.md", "What it must always follow", TOLD)}
{filecard("gaps.md", "What it got wrong, and the fix", GAPS)}
</section>

<div class="chap"><small><b>Part 1</b>Steps 1 to 8</small><div class="t" role="heading" aria-level="2">Teach it your judgment</div><p>The same eight steps as <a href="{URL}/card">the assignment page</a>, with the same prompts.</p></div>

<section class="s st first" id="s01"><h2><span class="n">1</span>My North Star</h2>
<p class="mine">{e(R["north_star"])}</p>
<p>Then I ran the check from step 1.</p>
{reply("What the check said about my North Star", R["ns_check"])}
<div class="find"><b>What to copy:</b> run the check, and answer its questions yourself. Mine has a date, a role and what I do. It still has no number, so nobody else can check it yet.</div>
</section>

<section class="s st" id="s02"><h2><span class="n">2</span>Ten things I saved, and what happened to each</h2>
<p>Ten posts in a row from my X bookmarks, saved {r1["dates"]}. One line each. Each line opens the real post.</p>
{saved(r1["rows"], r1["titles"])}
<p><span class="you"><b>Taught: 1 of 10.</b></span> Two more were near.</p>
</section>

<section class="s st" id="s03"><h2><span class="n">3</span>I asked which ones I would use</h2>
<p>A new chat. It got my me.md, which held only my North Star, and the ten lines. Never my ticks.</p>
{prompt("Round 1, exactly as the page built it", r1["prompt"])}
<p>Its reply:</p>
<p class="mine" style="border-color:var(--prob)">{e(r1["reply"])}</p>
</section>

<section class="s st" id="s04"><h2><span class="n">4</span>The score, three times</h2>
<p><b>Round 1.</b> +10 for a pick I taught. −1 for a pick I did not. 0 for a near one.</p>
{round_block(r1)}
<p>The round went into me.md. Under each post I taught, the why is where and when:</p>
<div class="hcard">{e((r1["note"] + r1["why"]).strip())}</div>
<p>Then I asked for my judgment in three lines. They are mine to correct before they stay:</p>
<div class="hcard">{e(r1["lines"])}</div>
<p><b>Rounds 2 and 3.</b> Ten new things each time. Same LLM, new chat. Only me.md had changed.</p>
<details class="pr"><summary><span><b>Round 2</b>saved {r2["dates"]} · {P[1]}%</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{round_block(r2)}<p class="note">The three lines after this round:</p><div class="hcard">{e(r2["lines"])}</div></div></details>
<details class="pr"><summary><span><b>Round 3</b>saved {r3["dates"]} · {P[2]}%</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{round_block(r3)}<p class="note">The three lines after this round:</p><div class="hcard">{e(r3["lines"])}</div></div></details>
<ol class="bars" aria-label="Score by round">{bars}</ol>
<p>Every round has ten posts. The top score is 10 points for each one I went on to teach, so it changes from round to round.</p>
<div class="find"><b>My finding.</b> The bars climbed: {P[0]}%, {P[1]}%, {P[2]}%. Then I ran the same lists with only my North Star in the file. Round 2: {B[1][0]}%, better than my me.md. Round 3: {min(B[2])}% twice and {max(B[2])}% once, against {P[2]}% with my me.md. So the rounds in the file hurt in round 2 and added almost nothing in round 3. Most of the climb came from the list getting easier, and from the North Star.</div>
<p><b>What to copy:</b> report the bars as they came. If you can, run the North Star alone on the same list. That is how you know what your file added.</p>
</section>

<section class="s st" id="s05"><h2><span class="n">5</span>My now.md</h2>
<div class="hcard">{e(M["now"])}</div>
<p>Three lines. The last one matters most: it is why the brain should hand me one thing, not ten.</p>
</section>

<section class="s st" id="s06"><h2><span class="n">6</span>My told.md</h2>
<p>I asked Claude, the app I use most, what it remembers about how I want things. I kept ten lines and deleted the rest.</p>
<div class="hcard">{e(M["told"])}</div>
<p><b>What to copy:</b> every line is something I would send an answer back for.</p>
</section>

<section class="s st" id="s07"><h2><span class="n">7</span>I used it</h2>
<p>All three files, and five posts I saved between 29 Sep and 1 Oct. Old ones on purpose: I already know what became of each.</p>
{saved(use["rows"], use["titles"], None, False)}
{prompt("My three files, and the ask", use["prompt"])}
{reply("What it picked, and the line that decided it", use["reply"])}
<p>It picked number {use["pick"] + 1}. <span class="you"><b>I taught that one</b></span> on {day(ut["date"])}, in <a href="{e(ut["page"])}">{e(ut["session"])}</a>. No gap here. My first gap came in Part 2, on a bigger list.</p>
</section>

<section class="s st last" id="s08"><h2><span class="n">8</span>What I brought to the lecture</h2>
<p>Three files and three bars. Nothing else.</p>
<p>{dl("me.md")} · {dl("now.md")} · {dl("told.md")}</p>
</section>

<div class="chap" id="p2"><small><b>Part 2</b>After the lecture</small><div class="t" role="heading" aria-level="2">Put a harness on it</div><p>The LLM stays the same. I change what is around it: a check before I trust a pick, and the gaps fed back in.</p></div>

<section class="s" id="p2a"><h2>The test: saves where I know the answer</h2>
<p>Twenty-four older saves that no round had used. I know which ones I went on to teach, so I can score any change.</p>
<ol class="loop">
  <li class="l"><b>LLM</b>Picks, and quotes the line from my files that decided each pick.</li>
  <li class="r"><b>Rule</b>Is that line really in my files, word for word?</li>
  <li class="l"><b>Second chat</b>Does that line support this pick? Yes or no.</li>
  <li class="y"><b>Me</b>I look at what failed, and at what it never picked.</li>
</ol>
{prompt("The ask: every pick must quote a line from my files", t1["prompt"])}
{prompt("The second chat: does the line support the pick?", runs2[t1["key"] + ".j" + str(t1["picks"][0]["i"])]["prompt"])}
</section>

<section class="s" id="p2b"><h2>The first gap, fed back</h2>
<p>Fourteen saves from late September. I taught two of them. It picked neither, and scored <b>{sc(t1)[0]} of {sc(t1)[1]} points</b>.</p>
{saved(t1["rows"], t1["titles"], [p["i"] for p in t1["picks"]])}
<p>I sent this in the same chat:</p>
<div class="hcard">{e(R2["gapPrompt"].strip())}</div>
{reply("The gap line, the file to fix, and the line to add", R2["gapReply"])}
<p>I put its line into me.md and ran both tests again.</p>
<table class="ck"><thead><tr><th></th><th>Files after Part 1</th><th>With the fix in me.md</th></tr></thead><tbody>
<tr><td>The fourteen saves the gap came from</td><td class="num">{sc(t1)[0]} <small>of {sc(t1)[1]} points</small></td><td class="num">{sc(t1b)[0]} <small>of {sc(t1b)[1]} points</small></td></tr>
<tr><td>Ten saves it had never seen</td><td class="num">{sc(g2a)[0]} <small>of {sc(g2a)[1]} points</small></td><td class="num">{sc(g2b)[0]} <small>of {sc(g2b)[1]} points</small></td></tr>
</tbody></table>
<div class="find"><b>My finding.</b> The fix found the post it came from. The new ten needed no fix: it picked {ext(D[str(g2hit["row"])]["url"], g2hit["title"].rstrip("."))} both times, which I taught on {day(g2t["date"])}: "{e(g2t["quote"])}" One post it still skips, even after the fix: {ext(D[str(t1m)]["url"], LINES[str(t1m)].rstrip("."))}. That is gap 2, and it is open.</div>
<p><b>What to copy:</b> keep some saves aside that nothing has seen. They tell you whether a fix was needed at all, and whether it broke anything.</p>
</section>

<section class="s" id="p2c"><h2>What the checks did</h2>
<p><span class="rule"><b>The rule passed all {len(testp)} picks.</b></span> Every line it quoted was really in my files. By hand: copy the line, and search for it in your file.</p>
<p><span class="llm"><b>The second chat said no twice.</b></span> Six picks, from the tests and from Part 3:</p>
<table class="ck stack s3"><thead><tr><th>It picked</th><th>Outcome</th><th>Second chat: does the line support it?</th></tr></thead><tbody>{check_rows([("Fourteen saves, after the fix", t1b), ("Ten new saves, after the fix", g2b), ("Part 3, the week", week)])}</tbody></table>
<div class="find"><b>My finding.</b> Both no's landed on near picks: the same theme as a session, not what I taught. It never stopped a pick I taught. But every point I lost was on a post it <b>never picked</b>, and a check on picks cannot see those. So the check stays, and the misses go to gaps.md.</div>
</section>

<div class="chap" id="p3"><small><b>Part 3</b>After the lecture</small><div class="t" role="heading" aria-level="2">Connect it</div><p>To the 100x brain, and to one thing it does for me: a weekly digest.</p></div>

<section class="s" id="p3a"><h2>One week of saves in, a digest out</h2>
<p>Twenty posts I saved from 10 to 15 October. The ask: three at most, each with the line that decided it, and words to search my course notes for.</p>
<details class="pr"><summary><span><b>The 20</b>what I saved that week</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{saved(week["rows"], week["titles"], [p["i"] for p in wp])}</div></details>
{reply("Its picks", week["reply"])}
<p>Then I searched the 100x brain for each pick, and pasted what came back:</p>
<ul>{"".join(f'<li>{ext(b["url"], b["words"])}</li>' for b in R2["brain"])}</ul>
{prompt("Write my weekly digest", re.sub(r"--- search 1:.*?\n\nWrite my weekly digest", "[what the 100x brain returned for each search]\n\nWrite my weekly digest", R2["digest"]["prompt"], flags=re.S))}
<p>The digest:</p>
<div class="hcard">{e(R2["digest"]["reply"])}</div>
</section>

<section class="s" id="p3b"><h2>Checked against what I really did</h2>
<p>It follows told.md: short, a table, plain words. It fits now.md: twenty minutes.</p>
<p><span class="you"><b>Its first pick is right.</b></span> I taught that idea on {day(wt["date"])}, in <a href="{e(wt["page"])}">{e(wt["session"])}</a>. The brain tied it to Lecture 16, which came six days later and used the same idea.</p>
<p><span class="warn"><b>And it left one out.</b></span> That week I also saved {ext(D[str(wm)]["url"], LINES[str(wm)].rstrip("."))}. I taught it on {day(wmt["date"])}: "{e(wmt["quote"])}" That is gap 3.</p>
<p><b>What to copy:</b> run your digest on a week that is already over. One right and one missed tells you more than a digest that only reads well.</p>
</section>

<section class="s" id="handin"><h2>What I hand in</h2>
<ul>
  <li>Four files: {dl("me.md")}, {dl("now.md")}, {dl("told.md")}, {dl("gaps.md")}</li>
  <li>My test for "used", with the {N_T} posts that passed</li>
  <li>Three bars: {P[0]}%, {P[1]}%, {P[2]}%, and the North Star alone beside them</li>
  <li>One fix and one check, tested on old saves and new ones</li>
  <li>One digest, checked against a week I already lived</li>
  <li>Four gaps: one fixed, two open, one about what a check cannot see</li>
</ul>
<p>Your numbers will differ. What should match is what you learned, and what you changed because of it.</p>
</section>

<nav class="goon" aria-label="Go on"><h2>Go on</h2><ul>
  <li><a href="{URL}/card">Assignment 2: do yours</a></li>
  <li>{ext(REPO, "My files on GitHub")}</li>
  <li><a href="/c8/100x-brain/">The 100x brain</a></li>
  <li><a href="{URL}/notes">Lecture 16 notes: connecting the dots</a></li>
</ul></nav>
"""

page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Assignment 2, a worked example | 100xEngineers</title>
<meta name="description" content="Cohort 8 Module 2, Assignment 2, done once on real data: Siddhant's saved posts, his four files, three scored rounds, a tested check and a weekly digest. What a good submission looks like.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/c8/docs.css">
<script src="/c8/docs.js"></script>
<style>{css}{EXTRA}</style>
<script src="/analytics.js" defer></script>
</head>
<body data-page="l16-worked-example" class="read">
<header class="top"><div class="in">
  <a class="brand" href="/#A2">100x<b>·</b><span>C8 Module 2</span></a>
  <nav aria-label="Assignment 2 pages"><a href="{URL}/card">Assignment 2</a><a href="{URL}/worked-example">Worked example</a><a href="/c8/100x-brain/">The 100x brain</a><a href="{URL}/notes">Notes</a></nav>
  <button id="theme" class="tbtn" type="button" aria-label="Toggle dark mode"></button>
</div></header>
<div class="wrap">
  <main>
<details class="mtoc"><summary>Contents</summary><div class="l" id="mtoc"></div></details>
{body}
  </main>
</div>
<footer><div class="wrap"><span>100xEngineers · Cohort 8 · Module 2 · Assignment 2</span><a href="/#A2">Curriculum map</a></div></footer>
</body>
</html>
"""

# ---- the repo: four files, and how they were made
ab = lambda p: SITE + p
def md_saved(rows, titles, picks=None):
    out = ["| # | What I saved | Did I teach it? | It picked | Points |", "|---|---|---|---|---|"] if picks is not None else ["| # | What I saved | Did I teach it? |", "|---|---|---|"]
    for j, i in enumerate(rows):
        d = D[str(i)]; k = kind(i); lab = {"taught": "Taught", "near": "Near", "no": ""}[k]
        row = f'| {j + 1} | [{titles[j]}]({d["url"]}) ({who(i)}, {day(d["date"])}) | {lab} |'
        if picks is not None:
            row += f' {"yes" if j in picks else ""} | {({"taught": "+10", "near": "0", "no": "-1"}[k]) if j in picks else ("missed" if k == "taught" else "")} |'
        out.append(row)
    return "\n".join(out)
F3 = "`" * 3
fence = lambda t: F3 + "\n" + t.strip().replace(F3, "'" * 3) + "\n" + F3
USED_MD = f"""# What "used" means here

A lot of what I teach comes from what I read that week. So my tick has a test anyone can run:

**Did the idea in the post show up in a session I taught after I saved it?**

I checked all 109 saved posts against the notes of 23 sessions. {N_T} passed. Each has the post, the session, both dates, and the words from the notes.

| The post I saved | Saved | I had ticked | Where I taught it | Taught | From the notes |
|---|---|---|---|---|---|
""" + "\n".join(f'| [{LINES[str(i)]}]({D[str(i)]["url"]}) | {day(D[str(i)]["date"])} | {OLD[D[str(i)]["label"]]} | [{t["session"]}]({ab(t["page"])}) | {day(t["date"])} | "{t["quote"]}" |' for i, t in sorted(TAUGHT.items())) + f"""

Before this check I had ticked from memory: of these {N_T}, {N_USED} as used, {N_WISH} as "wish I had", {N_NEVER} as never used. I taught all {N_T}.

{len(NEAR)} more were near: the same theme as a session, not the same idea. A pick there scores 0. Everything else costs -1.

## No saved posts? Work backwards

My saves start on 25 Sep. [Lecture 1]({ab("/c8/module-2/lecture-01-orientation/notes")}) was on 19 Sep. So I took what I taught and searched X for who had said it before that day.

| Posted before 19 Sep | Posted | In my Lecture 1 notes |
|---|---|---|
""" + "\n".join(f'| [{b["line"]}]({b["url"]}) ({b["who"]}) | {day(b["date"])} | "{b["quote"]}" |' for b in TF["back"]) + "\n"
ROUNDS_MD = "# The three rounds\n\nTen things I saved, in a row. The LLM got me.md and the list, never my ticks. +10 for a pick I went on to teach, -1 for a pick I did not, 0 for a near one.\n\n" + "\n\n".join(
    f'## Round {r["n"]}: saved {r["dates"]}, {P[k]}% ({r["me"][0]["score"]} of {r["me"][0]["max"]})\n\n{md_saved(r["rows"], r["titles"], r["me"][0]["picks"])}\n\nIts reply: `{r["reply"]}`\n\n'
    + (f'With only my North Star in me.md, the same list scored {B[k][0]}%.\n\n' if B[k] else "")
    + f'Written into me.md:\n\n{fence(r["note"] + r["why"])}\n\nMy judgment in three lines, after this round:\n\n{fence(r["lines"])}' for k, r in enumerate(rounds)) + "\n"
jprompt = runs2[t1["key"] + ".j" + str(t1["picks"][0]["i"])]["prompt"]
dprompt = re.sub(r"--- search 1:.*?\n\nWrite my weekly digest", "[what the 100x brain returned for each search]\n\nWrite my weekly digest", R2["digest"]["prompt"], flags=re.S)
PROMPTS_MD = "# Every prompt I used\n\nPart 1 prompts come from the assignment page, which builds them from your own files. Each one went into a new chat with no memory.\n\n" + "\n\n".join(f"## {t}\n\n{fence(x)}" for t, x in [
    ("Step 1: what is my North Star missing?", runs1["ns"]["prompt"]), ("Step 3: round 1", r1["prompt"]), ("Step 3: round 3, with two rounds in me.md", r3["prompt"]),
    ("Step 4: my judgment in three lines", runs1["judge1"]["prompt"]), ("Step 7: my three files and a real ask", use["prompt"]),
    ("Part 2: every pick must quote a line from my files", t1["prompt"]), ("Part 2: the second chat checks the line", jprompt), ("Part 2: turn the miss into a gap", R2["gapPrompt"]),
    ("Part 3: the weekly digest", dprompt)]) + "\n"
def md_checks():
    out = ["| It picked | Test | Did I teach it? | Line in my files? | Second chat | Why |", "|---|---|---|---|---|---|"]
    for name, t in [("14 saves, before the fix", t1), ("14 saves, after the fix", t1b), ("10 new saves, before the fix", g2a), ("10 new saves, after the fix", g2b), ("Part 3, the week", week)]:
        for p in t["picks"]:
            d = D[str(p["row"])]; why = re.sub(r"^(yes|no)[.,:]?\s*", "", p["judgeReply"].strip(), flags=re.I).replace("|", "/")
            out.append(f'| [{p["title"]}]({d["url"]}) | {name} | {{"taught": "Taught", "near": "Near", "no": "No"}}[kind(p["row"])] | yes | {"yes" if p["judge"] else "no"} | {why} |'.replace('{"taught": "Taught", "near": "Near", "no": "No"}[kind(p["row"])]', {"taught": "Taught", "near": "Near", "no": "No"}[kind(p["row"])]))
    return "\n".join(out)
CHECKS_MD = f"""# Part 2: the check and the gap, tested

Twenty-four older saves that no round had used. I know which ones I went on to teach, so I can score any change.

1. The LLM picks, and quotes the line from my files that decided each pick.
2. A rule: is that line really in my files, word for word? By hand: copy the line and search for it.
3. A second chat: does that line support this pick? Yes or no.
4. I look at what failed, and at what it never picked.

## The first gap, fed back

{md_saved(t1["rows"], t1["titles"], [p["i"] for p in t1["picks"]])}

What I sent in the same chat:

{fence(R2["gapPrompt"])}

Its reply:

{fence(R2["gapReply"])}

| | Files after Part 1 | With the fix in me.md |
|---|---|---|
| The fourteen saves the gap came from | {sc(t1)[0]} of {sc(t1)[1]} | {sc(t1b)[0]} of {sc(t1b)[1]} |
| Ten saves it had never seen | {sc(g2a)[0]} of {sc(g2a)[1]} | {sc(g2b)[0]} of {sc(g2b)[1]} |

The fix found the post it came from. The new ten were already right, before and after.

## What the checks did

The rule passed every pick. The second chat said no twice, both times on a near pick. It never stopped a pick I taught.

{md_checks()}

Every post I lost points on was one it never picked. A check on picks cannot see those, so they go to gaps.md.

One chat each, so small differences are noise.
"""
DIGEST_MD = f"""# Part 3: a weekly digest, checked

Twenty posts I saved from 10 to 15 October. The ask: three at most, each with the line that decided it.

{md_saved(week["rows"], week["titles"], [p["i"] for p in wp])}

## Its picks

{fence(week["reply"])}

## What the 100x brain returned

""" + "\n".join(f'- [{b["words"]}]({b["url"]})' for b in R2["brain"]) + f"""

## The digest

{R2["digest"]["reply"]}

## Checked against what I really did

Its first pick is right: I taught that idea on {day(wt["date"])}, in [{wt["session"]}]({ab(wt["page"])}).

It left one out: [{LINES[str(wm)].rstrip(".")}]({D[str(wm)]["url"]}). I taught it on {day(wmt["date"])} in [{wmt["session"]}]({ab(wmt["page"])}): "{wmt["quote"]}" That is gap 3 in gaps.md.
"""
README = f"""# A second brain, worked through once

My own Assignment 2 from 100xEngineers Cohort 8, "Signal from noise", on real data: 109 posts I saved on X, checked against what I went on to teach, and every reply an LLM gave.

The question: could a second brain have picked my lectures before I gave them?

Read it as a page: {PAGE}

## The four files

| File | Its job |
|---|---|
| [me.md](me.md) | My North Star, and how I judge what I save |
| [now.md](now.md) | This week, and the time I have |
| [told.md](told.md) | What it must always follow |
| [gaps.md](gaps.md) | What it got wrong, and the fix |

## How they were made

| File | What is in it |
|---|---|
| [used.md](used.md) | What "used" means: the {N_T} saved posts I went on to teach, each with the session, the dates and the words from the notes |
| [rounds.md](rounds.md) | Part 1: three rounds of ten saved posts, its picks, the score |
| [checks.md](checks.md) | Part 2: a check and a fix, tested on saves where I already knew the answer |
| [digest.md](digest.md) | Part 3: one weekly digest, checked against what I really did |
| [prompts.md](prompts.md) | Every prompt, to copy |
| [saved.csv](saved.csv) | All 109 saved posts, with links and what became of each |

## The numbers

- {N_T} of 109 saved posts carried an idea I taught later. From memory I had ticked only {N_USED} of those as used.
- Three rounds: {P[0]}%, {P[1]}%, {P[2]}%.
- With only my North Star, the same LLM scored {B[1][0]}% on round 2, better than my me.md, and {min(B[2])}% to {max(B[2])}% on round 3.
- One fix from gaps.md: {sc(t1)[0]} to {sc(t1b)[0]} of {sc(t1b)[1]} on the saves it came from. New saves were already at {sc(g2a)[0]} of {sc(g2a)[1]}.
- The second chat said no twice, both times on a near pick.
- The first weekly digest found one of the two posts I went on to teach.

A good one is honest, not high.

## Use it for your own

1. Copy this repository: press **Use this template**, or download it as a zip.
2. Replace my words in me.md, now.md and told.md with yours. Clear gaps.md.
3. Decide what "used" means for you, with a test that leaves a trace. See [used.md](used.md).
4. Do the eight steps on the assignment page. It builds every prompt from your files and adds up the score: {SITE}{URL}/card
5. Keep your rounds in rounds.md, the way mine are.

No code and no paid tool: a text editor and any free chat.

## How the runs were made

The LLM is Claude Sonnet 5.5. Every chat was new, with no memory, no tools and no settings. Matching posts to sessions was done by an LLM in two passes, then reviewed by hand; a rule then checked that every quote is in the notes word for word and that every post is older than its session. The scripts are in the course repository under `_plan/lecture-16/case-study`.
"""
buf = io.StringIO(); w = csv.writer(buf); w.writerow(["date", "source", "url", "taught", "session", "session_date", "one_line"])
for i in sorted(D, key=int):
    d = D[i]; t = TAUGHT.get(int(i), {})
    w.writerow([d["date"], d["source"], d["url"], kind(i), t.get("session", ""), t.get("date", ""), LINES.get(i) or ""])
FILES.update({"README.md": README, "used.md": USED_MD, "rounds.md": ROUNDS_MD, "checks.md": CHECKS_MD, "digest.md": DIGEST_MD, "prompts.md": PROMPTS_MD, "saved.csv": buf.getvalue()})
for k, v in FILES.items():
    assert "—" not in v, k
    (EX / k).write_text(v)

mine = re.sub(r"<pre>.*?</pre>|<div class=\"hcard\">.*?</div>|<small>.*?</small>|<td class=\"qt\">.*?</td>", "", page, flags=re.S)
assert "—" not in mine and "–" not in mine, "dash in the page copy"
(L16 / "worked-example.html").write_text(page)
print("wrote worked-example.html", len(page), "bytes;", ", ".join(FILES))
