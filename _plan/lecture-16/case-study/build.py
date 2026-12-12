#!/usr/bin/env python3
"""Builds the Assignment 2 worked example (Siddhant's own) from the runs: the page worked-example.html and the four files
in assets/example/. Every reply on the page is word for word from result.json / result2.json. Run prep.py, run.mjs, run2.mjs first."""
import html, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
L16 = ROOT / "c8/module-2/lecture-16-deriving-harness-engineering"
URL = "/c8/module-2/lecture-16-deriving-harness-engineering"
D = json.loads((HERE / "data.json").read_text()); M = json.loads((HERE / "mine.json").read_text())
R = json.loads((HERE / "result.json").read_text()); R2 = json.loads((HERE / "result2.json").read_text())
LINES = json.loads((HERE / "data.lines.json").read_text())
runs1 = json.loads((HERE / "runs.json").read_text())
e = html.escape
pct = lambda s, m: max(0, round(100 * s / m)) if m else 0
MONTH = {"09": "Sep", "10": "Oct"}
day = lambda d: f"{int(d[8:])} {MONTH[d[5:7]]}"
who = lambda i: D[str(i)]["source"].replace("X ", "")

def prompt(title, text, label="Prompt", cls=""):
    return f'<details class="pr {cls}"><summary><span><b>{label}</b>{e(title)}</span><i>See it</i></summary><pre>{e(text.strip())}</pre></details>'
reply = lambda title, text: prompt(title, text, "Reply", "rp")

def saved(rows, titles, picks=None, show=True):
    """the list of saved things: link, who, when, what I did with it, and (when scored) what the pick earned"""
    out = []
    for j, i in enumerate(rows):
        d = D[str(i)]; lab = d["label"]
        tag = '<span class="tg u">Used</span>' if lab == "acted" else '<span class="tg w">Wish I had</span>' if lab == "should have" else ""
        pt = ""
        if picks is not None:
            if j in picks: pt = '<span class="pt m">+10</span>' if lab == "acted" else '<span class="pt w">−1</span>'
            elif lab == "acted": pt = '<span class="pt x">missed</span>'
            else: pt = '<span class="pt"></span>'
        out.append(f'<li><span class="no">{j + 1}</span><span class="tx"><a href="{e(d["url"])}" target="_blank" rel="noopener">{e(titles[j])}</a><small>{e(who(i))} · saved {day(d["date"])}</small></span>'
                   f'<span class="end">{tag if show else ""}{pt}</span></li>')
    return '<ul class="sv">' + "".join(out) + "</ul>"

rounds = R["rounds"]
P = [pct(r["me"][0]["score"], r["me"][0]["max"]) for r in rounds]
B = [None] + [[pct(x["score"], x["max"]) for x in r["bare"]] for r in rounds[1:]]
assert P == [35, 90, 70] and B[1] == [100, 100, 100] and sorted(B[2]) == [60, 60, 70], (P, B)
assert all(len({tuple(x["picks"]) for x in r["me"]}) == 1 for r in (rounds[0], rounds[2]))

def round_block(r, with_list=True):
    x = r["me"][0]
    h = f'<p class="big"><b>{pct(x["score"], x["max"])}%</b> {x["score"]} of {x["max"]} · it picked {len(x["picks"])} of 10, {len(x["matched"])} right</p>'
    h += saved(r["rows"], r["titles"], x["picks"])
    return h

bars = "".join(f'<li class="on"><span class="col"><i style="height:{max(4, P[k])}%"></i></span><b>{P[k]}%</b><small>Round {k + 1}<br>{r["me"][0]["score"]} of {r["me"][0]["max"]}</small></li>' for k, r in enumerate(rounds))

# ---- Part 2 numbers
tests = R2["tests"]
allp = [p for t in tests for p in t["picks"]]
assert all(p["rule"] for p in allp) and len(allp) == 7
notused = [p for p in allp if not p["used"]]; usedp = [p for p in allp if p["used"]]
held_no = sum(1 for p in notused if not p["judge"]); held_yes = sum(1 for p in usedp if not p["judge"])
assert (len(notused), held_no, len(usedp), held_yes) == (4, 3, 3, 2)
tot = lambda v, k: (sum(t[k]["score"] for t in tests if t["v"] == v), sum(t[k]["max"] for t in tests if t["v"] == v))
T1, T2, K1, K2 = tot(1, "raw"), tot(2, "raw"), tot(1, "kept"), tot(2, "kept")
assert (T1, T2, K1, K2) == ((8, 30), (18, 30), (9, 30), (0, 30)), (T1, T2, K1, K2)
SET = {"g1": "ten saves, 12 to 14 Oct", "g2": "eight saves, 8 to 10 Oct"}
def check_rows():
    out = []
    for t in tests:
        for p in t["picks"]:
            d = D[str(t["rows"][p["i"]])]
            did = '<span class="tg u">Used</span>' if p["used"] else '<span class="tg w">Wish I had</span>' if p["label"] == "should have" else '<span class="tg n">Never used</span>'
            ok = (p["judge"] and p["used"]) or (not p["judge"] and not p["used"])
            out.append(f'<tr><td><a href="{e(d["url"])}" target="_blank" rel="noopener">{e(p["title"])}</a><small>{"Files after Part 1" if t["v"] == 1 else "With the gap fix"} · {SET[t["set"]]}</small></td>'
                       f'<td>{did}</td><td class="{"ok" if ok else "bad"}"><b>{"Yes" if p["judge"] else "No"}</b><small>{e(re.sub(r"^(yes|no)[.,:]?\s*", "", p["judgeReply"].strip(), flags=re.I))}</small></td></tr>')
    return "".join(out)

week = R2["week"]; W = week["rows"]
assert not any(p["used"] for p in week["picks"]) and not any(p["used"] for p in R2["weekOld"]["picks"])
assert sum(1 for i in W if D[str(i)]["label"] == "acted") == 1 and len(W) == 20
meng = D["69"]
for txt in (R2["useAgain"]["fixOnly"], R2["useAgain"]["fixAndLines"], R["use"]["reply"]): assert re.search(r"Pick:?\W*#?2", txt), txt[:80]

# ---- the four files
ME = R2["meV2"].strip() + "\n"
NOW = "# Now\n\n" + M["now"].strip() + "\n"
TOLD = "# Told\n\n" + M["told"].strip() + "\n"
GAPS = "# Gaps\n\nWhat it did · what I would have done · why. Then the fix, and whether it worked.\n\n" + "\n\n".join([
    "1. " + R2["gapLine"] + "\n   Fix, in me.md: \"" + R2["fixLine"] + "\"\n   Worked? On saves it had never seen, the score went from 8 to 18 of 30. On the five saves that showed the gap, it still picked number 2.",
    "2. Its one line for the Meng To post said \"reverse engineering home devices\" and left out the skill · I would have kept what the post gives me · a thing I can install is what I act on.\n   Fix, in the list prompt: each line now ends with what it gives me, in square brackets.\n   Worked? No. It still missed that post. Open.",
    "3. The second chat said no to 2 of the 3 picks I had used · I would have kept them · it reads my lines too narrowly.\n   Fix, in the check: its no is a flag for me to look at, not a stop.",
    "4. The first weekly digest named three things, and I used none of them. The one post I used that week was not in it · I would have led with the Meng To post · same reason as gap 1.\n   Fix: open. More why lines in me.md, in my own words, before round 4.",
]) + "\n"
# the files live in their own public repo, next to this one; the page links to them there
REPO = "https://github.com/Siddhant-Goswami/second-brain-example"
PAGE = "https://100x-curriculum.vercel.app" + URL + "/worked-example"
EX = ROOT.parent / "second-brain-example"; EX.mkdir(exist_ok=True)
FILES = {"me.md": ME, "now.md": NOW, "told.md": TOLD, "gaps.md": GAPS}
dl = lambda n: f'<a href="{REPO}/blob/main/{n}" target="_blank" rel="noopener">{n}</a>'
def filecard(n, job, text, open_=False):
    return f'<details class="fc"{" open" if open_ else ""}><summary><b>{n}</b><span>{job}</span><i>Open</i></summary><div class="hcard">{e(text.strip())}</div><p class="note">On GitHub: {dl(n)}</p></details>'

r1, r2, r3 = rounds
use = R["use"]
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
body.read table.ck{width:100%;border-collapse:collapse;margin:14px 0;font-size:14.5px;line-height:1.45}
body.read table.ck th{text-align:left;font-weight:600;font-size:13px;color:var(--ink3);padding:6px 10px 6px 0;border-bottom:1px solid var(--line2)}
body.read table.ck td{padding:10px 10px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}
body.read table.ck td.ok b{color:var(--hum-ink)} body.read table.ck td.bad b{color:var(--coral-ink)}
body.read table.ck td.num{font:600 20px var(--sans);color:var(--ink);white-space:nowrap}
body.read table.ck td.num small{font-weight:400}
body.read .loop li small{display:block;font-size:13px;color:var(--ink3);margin-top:4px}
@media (max-width:600px){body.read ul.sv li{grid-template-columns:20px 1fr}body.read ul.sv .end{grid-column:2}body.read .fc summary{grid-template-columns:70px 1fr}body.read .fc summary i{display:none}}
"""

body = f"""
<div class="hero">
  <p class="kick">Assignment 2 · A worked example</p>
  <h1>One Assignment 2, done: mine</h1>
  <p class="dek">My real saved posts, my real files, and every reply word for word. This is what a finished one looks like.</p>
  <div class="meta"><span>Siddhant · posts I saved on X in October 2026 · Claude Sonnet 5.5, a new chat with no memory every time</span></div>
</div>

<section class="s" id="good"><h2>What a good one has</h2>
<p>A good Assignment 2 is honest, not high. Seven things, and where to see each one in mine.</p>
<ol class="good">
  <li><b>A North Star someone else can check.</b><span>A date, a role, a number. <a href="#s01">Mine</a></span></li>
  <li><b>Three rounds, scored as they came.</b><span>Ticks before the ask. Nothing changed after. <a href="#s04">My three bars</a></span></li>
  <li><b>The why, in your own words.</b><span>A few words under what it got wrong. <a href="#s04">Mine</a></span></li>
  <li><b>Three files that each do one job.</b><span>me.md, now.md, told.md. <a href="#files">My files</a></span></li>
  <li><b>Gaps that end in a fix.</b><span>What it did, what I would have done, why, and the file to change. <a href="#s07">My first gap</a></span></li>
  <li><b>A check you tested.</b><span>On saves where you already know the answer. <a href="#p2">My check</a></span></li>
  <li><b>One thing it does for you, checked against what you really did.</b><span><a href="#p3">My weekly digest</a></span></li>
</ol>
<div class="find">My scores: <b>{P[0]}%, {P[1]}%, {P[2]}%</b>. One fix from gaps.md took it from <b>{T1[0]} to {T2[0]} of {T2[1]}</b> on saves it had never seen. Its first weekly digest missed the one post I used. All of it is on this page, the misses too.</div>
</section>

<section class="s" id="files"><h2>My four files</h2>
<p>As they stand today. They live in <a href="{REPO}" target="_blank" rel="noopener">one GitHub repository</a>, with the rounds, the prompts and the results. Copy it and put your own words in.</p>
{filecard("me.md", "My North Star, and how I judge what I save", ME)}
{filecard("now.md", "This week, and the time I have", NOW)}
{filecard("told.md", "What it must always follow", TOLD)}
{filecard("gaps.md", "What it got wrong, and the fix", GAPS)}
</section>

<div class="chap"><small><b>Part 1</b>Steps 1 to 8</small><div class="t" role="heading" aria-level="2">Teach it your judgment</div><p>The same eight steps as <a href="{URL}/card">the assignment page</a>, with the same prompts.</p></div>

<section class="s st first" id="s01"><h2><span class="n">1</span>My North Star</h2>
<p class="mine">{e(R["north_star"])}</p>
<p>I typed this live in the office hour. Then I ran the check from step 1.</p>
{reply("What the check said about my North Star", R["ns_check"])}
<div class="find"><b>What to copy:</b> run the check, and answer its questions yourself. Mine is still vague in two places, and round 1 shows what that costs.</div>
</section>

<section class="s st" id="s02"><h2><span class="n">2</span>Ten things I saved, and what I did with each</h2>
<p>Ten posts in a row from my X bookmarks, saved {r1["dates"]}. One line each. Each line opens the real post.</p>
{saved(r1["rows"], r1["titles"])}
<p><span class="you"><b>Used: 2 of 10.</b></span> I ticked before asking. "Wish I had" is not a tick: I did nothing with it.</p>
</section>

<section class="s st" id="s03"><h2><span class="n">3</span>I asked which ones I would use</h2>
<p>A new chat. It got my me.md, which held only my North Star, and the ten lines. Never my ticks.</p>
{prompt("Round 1, exactly as the page built it", r1["prompt"])}
<p>Its reply:</p>
<p class="mine" style="border-color:var(--prob)">{e(r1["reply"])}</p>
</section>

<section class="s st" id="s04"><h2><span class="n">4</span>The score, three times</h2>
<p><b>Round 1.</b> +10 for a pick I used, −1 for a pick I did not.</p>
{round_block(r1)}
<p>The page wrote the round into me.md. I added a why under the pick I wish I had used:</p>
<div class="hcard">{e((r1["note"] + r1["why"]).strip())}</div>
<p>Then I asked for my judgment in three lines. They are mine to correct before they stay:</p>
<div class="hcard">{e(r1["lines"])}</div>
<p><b>Rounds 2 and 3.</b> Ten new things each time. Same LLM, new chat. Only me.md had changed.</p>
<details class="pr"><summary><span><b>Round 2</b>saved {r2["dates"]} · {P[1]}%</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{round_block(r2)}<p class="note">The three lines after this round:</p><div class="hcard">{e(r2["lines"])}</div></div></details>
<details class="pr"><summary><span><b>Round 3</b>saved {r3["dates"]} · {P[2]}%</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{round_block(r3)}<p class="note">The three lines after this round:</p><div class="hcard">{e(r3["lines"])}</div></div></details>
<ol class="bars" aria-label="Score by round">{bars}</ol>
<div class="find"><b>My finding.</b> It climbed from {P[0]}% to {P[1]}%, then fell to {P[2]}%. So I ran one more test: the same lists with only my North Star, no rounds in the file. That scored {B[1][0]}% on round 2 and {B[2][0]}% on round 3. My me.md has not yet beaten my North Star alone. In round 2 it picked more, because the file says I wish I had used some things.</div>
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

<section class="s st" id="s07"><h2><span class="n">7</span>I used it, and wrote the first gap</h2>
<p>All three files, and five posts I saved on one day, 15 October. I picked an old day on purpose: I already know what I did with each.</p>
{saved(use["rows"], use["titles"], None, False)}
{prompt("My three files, and the ask", use["prompt"])}
{reply("What it picked, and the line that decided it", use["reply"])}
<p>It picked number 2. <span class="you"><b>I used number 5.</b></span> That is a gap. I sent this in the same chat:</p>
<div class="hcard">{e(use["gapPrompt"].strip())}</div>
{reply("The gap line, the file to fix, and the line to add", use["gapReply"])}
<p>I took both changes into me.md, and the line into gaps.md.</p>
<div class="find"><b>Did the fix work?</b> On these five, no: it picked number 2 again. On saves it had never seen, yes: see Part 2. A fix can help in general and still miss the case it came from. Both go in gaps.md.</div>
</section>

<section class="s st last" id="s08"><h2><span class="n">8</span>What I brought to the lecture</h2>
<p>Four files and three bars. Nothing else.</p>
<p>{dl("me.md")} · {dl("now.md")} · {dl("told.md")} · {dl("gaps.md")}</p>
</section>

<div class="chap" id="p2"><small><b>Part 2</b>After the lecture</small><div class="t" role="heading" aria-level="2">Put a harness on it</div><p>The LLM stays the same. I change what is around it: a check before I trust a pick, and the gaps fed back in.</p></div>

<section class="s" id="p2a"><h2>The test: saves where I know the answer</h2>
<p>Eighteen older saves that no round had used. I know what I did with each, so I can score any change.</p>
<ol class="loop">
  <li class="l"><b>LLM</b>Picks, and quotes the line from my files that decided each pick.</li>
  <li class="r"><b>Rule</b>Is that line really in my files, word for word?</li>
  <li class="l"><b>Second chat</b>Does that line support this pick? Yes or no.</li>
  <li class="y"><b>Me</b>I look only at the ones that failed.</li>
</ol>
{prompt("The ask: every pick must quote a line from my files", tests[0]["prompt"])}
{prompt("The second chat: does the line support the pick?", next(v["prompt"] for k, v in json.loads((HERE / "runs2.json").read_text()).items() if ".j" in k))}
</section>

<section class="s" id="p2b"><h2>What the checks did</h2>
<p><span class="rule"><b>The rule passed all {len(allp)} picks.</b></span> Every line it quoted was really in my files. By hand: copy the line, and search for it in your file.</p>
<p><span class="llm"><b>The second chat said no {held_no + held_yes} times.</b></span></p>
<table class="ck"><thead><tr><th>It picked</th><th>What I did</th><th>Second chat: does the line support it?</th></tr></thead><tbody>{check_rows()}</tbody></table>
<div class="find"><b>My finding.</b> It stopped {held_no} of the {len(notused)} picks I never used. It also stopped {held_yes} of the {len(usedp)} picks I did use. A check that strict throws out the signal with the noise. So I changed its job: a no is a flag for me to look at, not a stop.</div>
</section>

<section class="s" id="p2c"><h2>Feeding the gap back</h2>
<p>The same eighteen saves, before and after the one line from <a href="#s07">my first gap</a>.</p>
<table class="ck"><thead><tr><th></th><th>Picks as they came</th><th>If every no were a stop</th></tr></thead><tbody>
<tr><td>Files after Part 1</td><td class="num">{T1[0]} <small>of {T1[1]}</small></td><td class="num">{K1[0]} <small>of {K1[1]}</small></td></tr>
<tr><td>With the gap fix in me.md</td><td class="num">{T2[0]} <small>of {T2[1]}</small></td><td class="num">{K2[0]} <small>of {K2[1]}</small></td></tr>
</tbody></table>
<p>One line in me.md more than doubled the score. The strict check took all of it away again. I would not have known either without saves I had already ticked.</p>
<p><b>What to copy:</b> keep some saves aside that no round has seen. Test every change on them. One chat each here, so treat small differences as noise.</p>
</section>

<div class="chap" id="p3"><small><b>Part 3</b>After the lecture</small><div class="t" role="heading" aria-level="2">Connect it</div><p>To the 100x brain, and to one thing it does for me: a weekly digest.</p></div>

<section class="s" id="p3a"><h2>One week of saves in, three things out</h2>
<p>Twenty posts I saved on 15 and 16 October. The ask: three at most, each with the line that decided it, and words to search my course notes for.</p>
<details class="pr"><summary><span><b>The 20</b>what I saved that week</span><i>See it</i></summary><div style="padding:0 14px 6px;border-top:1px solid var(--line)">{saved(W, [R2["lines2"][str(i)] for i in W])}</div></details>
{reply("Its three picks", week["reply"])}
<p>Then I searched the 100x brain for each pick, and pasted what came back:</p>
<ul>{"".join(f'<li><a href="{e(b["url"])}" target="_blank" rel="noopener">{e(b["words"])}</a></li>' for b in R2["brain"])}</ul>
{prompt("Write my weekly digest", re.sub(r"--- search 1:.*?\n\nWrite my weekly digest", "[what the 100x brain returned for each search]\n\nWrite my weekly digest", R2["digest"]["prompt"], flags=re.S))}
<p>The digest:</p>
<div class="hcard">{e(R2["digest"]["reply"])}</div>
</section>

<section class="s" id="p3b"><h2>Checked against what I really did</h2>
<p>It follows told.md: short, a table, plain words. It fits now.md: twenty minutes.</p>
<p><span class="warn"><b>And it is wrong.</b></span> That week I used one post of the twenty: <a href="{e(meng["url"])}" target="_blank" rel="noopener">Meng To's skill for reverse engineering devices</a>. It is not in the digest. I used none of the three it chose.</p>
<div class="find"><b>What I tried.</b> Its one line for that post left out the skill. So I changed the list prompt: every line now ends with what the post gives me, like [a tool I can install]. It still missed it. That is gap 2 in my gaps.md, and it is open.</div>
<p><b>What to copy:</b> run your digest on a week that is already over. A digest that reads well can still be wrong, and only you can tell.</p>
</section>

<section class="s" id="handin"><h2>What I hand in</h2>
<ul>
  <li>Four files: {dl("me.md")}, {dl("now.md")}, {dl("told.md")}, {dl("gaps.md")}</li>
  <li>Three bars: {P[0]}%, {P[1]}%, {P[2]}%, and the North Star alone beside them</li>
  <li>One check, with what it stopped and what it should not have</li>
  <li>One digest, checked against a week I already lived</li>
  <li>Four gaps: one fixed, one changed the check, two open</li>
</ul>
<p>Your numbers will differ. What should match is what you learned, and what you changed because of it.</p>
</section>

<nav class="goon" aria-label="Go on"><h2>Go on</h2><ul>
  <li><a href="{URL}/card">Assignment 2: do yours</a></li>
  <li><a href="{REPO}" target="_blank" rel="noopener">My files on GitHub</a></li>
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
def md_saved(rows, titles, picks=None):
    out = ["| # | What I saved | What I did | It picked | Points |", "|---|---|---|---|---|"] if picks is not None else ["| # | What I saved | What I did |", "|---|---|---|"]
    for j, i in enumerate(rows):
        d = D[str(i)]; lab = {"acted": "Used", "should have": "Wish I had"}.get(d["label"], "")
        row = f'| {j + 1} | [{titles[j]}]({d["url"]}) ({who(i)}, {day(d["date"])}) | {lab} |'
        if picks is not None:
            row += f' {"yes" if j in picks else ""} | {("+10" if d["label"] == "acted" else "-1") if j in picks else ("missed" if d["label"] == "acted" else "")} |'
        out.append(row)
    return "\n".join(out)
F3 = "`" * 3
fence = lambda t: F3 + "\n" + t.strip().replace(F3, "'" * 3) + "\n" + F3
ROUNDS_MD = "# The three rounds\n\nTen things I saved, in a row. I ticked what I used before asking. The LLM got me.md and the list, never my ticks. +10 for a pick I used, -1 for a pick I did not.\n\n" + "\n\n".join(
    f'## Round {r["n"]}: saved {r["dates"]}, {P[k]}% ({r["me"][0]["score"]} of {r["me"][0]["max"]})\n\n{md_saved(r["rows"], r["titles"], r["me"][0]["picks"])}\n\nIts reply: `{r["reply"]}`\n\n'
    + (f'With only my North Star in me.md, the same list scored {B[k][0]}%.\n\n' if B[k] else "")
    + f'Written into me.md:\n\n{fence(r["note"] + r["why"])}\n\nMy judgment in three lines, after this round:\n\n{fence(r["lines"])}' for k, r in enumerate(rounds)) + "\n"
jprompt = next(v["prompt"] for k, v in json.loads((HERE / "runs2.json").read_text()).items() if ".j" in k)
dprompt = re.sub(r"--- search 1:.*?\n\nWrite my weekly digest", "[what the 100x brain returned for each search]\n\nWrite my weekly digest", R2["digest"]["prompt"], flags=re.S)
PROMPTS_MD = "# Every prompt I used\n\nPart 1 prompts come from the assignment page, which builds them from your own files. Each one went into a new chat with no memory.\n\n" + "\n\n".join(f"## {t}\n\n{fence(x)}" for t, x in [
    ("Step 1: what is my North Star missing?", runs1["ns"]["prompt"]), ("Step 3: round 1", r1["prompt"]), ("Step 3: round 3, with two rounds in me.md", r3["prompt"]),
    ("Step 4: my judgment in three lines", runs1["judge1"]["prompt"]), ("Step 7: my three files and a real ask", use["prompt"]), ("Step 7: turn the miss into a gap", use["gapPrompt"]),
    ("Part 2: every pick must quote a line from my files", tests[0]["prompt"]), ("Part 2: the second chat checks the line", jprompt),
    ("Part 3: one line per saved thing, with what it gives me", R2["list2Prompt"]), ("Part 3: the weekly digest", dprompt)]) + "\n"
def md_checks():
    out = ["| It picked | Files | What I did | Line in my files? | Second chat | Why |", "|---|---|---|---|---|---|"]
    for t in tests:
        for p in t["picks"]:
            d = D[str(t["rows"][p["i"]])]
            why = re.sub(r"^(yes|no)[.,:]?\s*", "", p["judgeReply"].strip(), flags=re.I).replace("|", "/")
            out.append(f'| [{p["title"]}]({d["url"]}) | {"after Part 1" if t["v"] == 1 else "with the gap fix"} | {"Used" if p["used"] else "Wish I had" if p["label"] == "should have" else "Never used"} | yes | {"yes" if p["judge"] else "no"} | {why} |')
    return "\n".join(out)
CHECKS_MD = f"""# Part 2: the check, tested

Eighteen older saves that no round had used. I know what I did with each, so I can score any change.

1. The LLM picks, and quotes the line from my files that decided each pick.
2. A rule: is that line really in my files, word for word? By hand: copy the line and search for it.
3. A second chat: does that line support this pick? Yes or no.
4. I look only at the ones that failed.

## What happened

The rule passed all {len(allp)} picks. The second chat said no {held_no + held_yes} times.

{md_checks()}

It stopped {held_no} of the {len(notused)} picks I never used. It also stopped {held_yes} of the {len(usedp)} picks I did use. So a no is now a flag for me to look at, not a stop.

## Feeding the gap back

| | Picks as they came | If every no were a stop |
|---|---|---|
| Files after Part 1 | {T1[0]} of {T1[1]} | {K1[0]} of {K1[1]} |
| With the gap fix in me.md | {T2[0]} of {T2[1]} | {K2[0]} of {K2[1]} |

One chat each, so small differences are noise.
"""
DIGEST_MD = f"""# Part 3: a weekly digest, checked

Twenty posts I saved on 15 and 16 October. The ask: three at most, each with the line that decided it.

{md_saved(W, [R2["lines2"][str(i)] for i in W])}

## Its three picks

{fence(week["reply"])}

## What the 100x brain returned

""" + "\n".join(f'- [{b["words"]}]({b["url"]})' for b in R2["brain"]) + f"""

## The digest

{R2["digest"]["reply"]}

## Checked against what I really did

It follows told.md and fits the time in now.md. It is also wrong: that week I used one post of the twenty, [Meng To's skill for reverse engineering devices]({meng["url"]}), and it is not here. I used none of the three it chose. That is gap 4 in gaps.md.
"""
README = f"""# A second brain, worked through once

My own Assignment 2 from 100xEngineers Cohort 8, "Signal from noise", on real data: posts I saved on X in October 2026, what I did with each one, and every reply an LLM gave.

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
| [rounds.md](rounds.md) | Part 1: three rounds of ten saved posts, my ticks, its picks, the score |
| [checks.md](checks.md) | Part 2: a check, tested on saves where I already knew the answer |
| [digest.md](digest.md) | Part 3: one weekly digest, checked against what I really did |
| [prompts.md](prompts.md) | Every prompt, to copy |
| [saved.csv](saved.csv) | The saved posts used here, with links and what I did with each |

## The numbers

- Three rounds: {P[0]}%, {P[1]}%, {P[2]}%.
- With only my North Star, the same LLM scored {B[1][0]}% on round 2 and {B[2][0]}% on round 3. My me.md has not yet beaten my North Star alone.
- One fix from gaps.md took it from {T1[0]} to {T2[0]} of {T2[1]} on saves it had never seen.
- The check stopped {held_no} of {len(notused)} picks I never used, and {held_yes} of {len(usedp)} I did use.
- The first weekly digest missed the one post I used.

A good one is honest, not high.

## Use it for your own

1. Copy this repository: press **Use this template**, or download it as a zip.
2. Replace my words in me.md, now.md and told.md with yours. Clear gaps.md.
3. Do the eight steps on the assignment page. It builds every prompt from your files and adds up the score: https://100x-curriculum.vercel.app{URL}/card
4. Keep your rounds in rounds.md, the way mine are.

No code and no paid tool: a text editor and any free chat.

## How the runs were made

The LLM is Claude Sonnet 5.5. Every chat was new, with no memory, no tools and no settings. The scripts are in the course repository under `_plan/lecture-16/case-study`.
"""
import csv, io
buf = io.StringIO(); w = csv.writer(buf); w.writerow(["date", "source", "url", "what_i_did", "one_line"])
for i in sorted(D, key=int):
    d = D[i]; ln = R2["lines2"].get(i) or LINES.get(i)
    if d["label"] and ln: w.writerow([d["date"], d["source"], d["url"], {"acted": "used", "should have": "wish I had", "noise": "never used"}[d["label"]], ln])
FILES.update({"README.md": README, "rounds.md": ROUNDS_MD, "checks.md": CHECKS_MD, "digest.md": DIGEST_MD, "prompts.md": PROMPTS_MD, "saved.csv": buf.getvalue()})
for k, v in FILES.items():
    assert "—" not in v, k
    (EX / k).write_text(v)

mine = re.sub(r"<pre>.*?</pre>|<div class=\"hcard\">.*?</div>|<small>.*?</small>", "", page, flags=re.S)
assert "—" not in mine and "–" not in mine, "dash in the page copy"
(L16 / "worked-example.html").write_text(page)
print("wrote worked-example.html", len(page), "bytes;", ", ".join(FILES))
