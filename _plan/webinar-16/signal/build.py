"""Fill template.html with the data and write c8/delegation-framework/signal.html."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(f"{H}/links.json"))
BARE = set("L080 L081 L086 L087 L089 L090 L091 L092 L094 L095 L098 L100 L103 L105 L106".split())   # one Sonnet run, no rules
SYS = set("L089 L090 L091 L092 L094 L095 L098 L100 L105 L106".split())   # recorded brief, real-month traces/final/after-run, runs 2 and 3
clean = lambda s: s.replace("Holy shit", "Holy sh*t")
W4 = [dict(id=r["id"], s=r["source"], t=clean(r["title"][:110]), m=int(r["label"] in ("acted", "should_have")),
           bare=int(r["id"] in BARE), sys=int(r["id"] in SYS)) for r in L if r["week"] == 4]
RULES = [
 dict(tag="1", by="me", kept=1, short="A demo of what an LLM can make (a video, a design, a landing page) is noise, however impressive.", saw="He saw: 15 of 63 noise posts let through.", res="15 → 4 noise"),
 dict(tag="2", by="me", kept=1, short="A hype repost of someone else’s work is noise. Read the original.", saw="He saw: “this is pure treasure” posts let through.", res="4 → 1 noise"),
 dict(tag="3", by="me", kept=1, short="Something he can use in his own setup is signal, whatever it is shown working on.", saw="He saw: rule 1 threw out three posts he had used.", res="10 → 13 found"),
 dict(tag="4", by="llm", kept=1, short="News about an LLM itself is noise, unless it changes how he builds or checks.", saw="", res="kept"),
 dict(tag="5", by="llm", kept=1, short="A product launch is not a tool for his setup.", saw="", res="kept"),
 dict(tag="6", by="llm", kept=0, short="A short teaser with an article attached counts as signal.", saw="The count got worse. Code undid it.", res="refused"),
 dict(tag="7", by="llm", kept=0, short="The same, but not when it comments on someone else’s result.", saw="Worse again. Code undid it.", res="refused"),
 dict(tag="8", by="llm", kept=1, short="Judge a post by the author’s own words, not by what it attaches.", saw="", res="kept"),
]
REC = json.load(open(f"{H}/recorded.json"))
order = [0, 2, 1, 3, 4, 5]
REC = [{k: REC[i][k] for k in ("rule", "base", "new", "kept", "added", "dropped")} for i in order]
for r in REC:
    if not r["kept"]: r["dropped"] = []
B = json.load(open(f"{H}/baseline.json"))
t = open(f"{H}/template.html").read()
for k, v in (("W4", W4), ("RULES", RULES), ("REC", REC), ("BASE", {x: B[x] for x in ("found", "noise", "score")})):
    a = f"/*{k}*/" + ("[]" if k != "BASE" else "{}")
    assert a in t, k
    t = t.replace(a, json.dumps(v, ensure_ascii=False))
open(f"{H}/../../../c8/delegation-framework/signal.html", "w").write(t)
print(len(t), sum(l["m"] for l in W4), len(W4))
