"""Presenter's local server for the signal-from-noise demo (Webinar 16, demo 2).

    python3 _plan/webinar-16/signal/server.py        then open http://localhost:8016/c8/delegation-framework/signal

Serves the site, plus POST /api/rule-test {"rule": "..."}: his three hand-written rules plus the new one label
weeks 1 to 3 blind (3 runs, `claude -p --model sonnet`), and plain code compares with the three alone.
Score per run = signal found - 0.5 x noise called signal, the repo's weights. Kept only if the mean rises by MARGIN or more.
"""
import csv, io, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
LINKS = json.load(open(os.path.join(HERE, "links.json")))
RULES = [f"{r['text']} ({r['tag']})" for r in json.load(open(os.path.join(HERE, "rules.json")))][:3]   # the three he wrote by hand
MARGIN = 0.5   # two runs of the same rules differ by about this much
BASE = os.path.join(HERE, "baseline.json")
MODEL, RUNS, WEEKS = os.environ.get("MODEL", "sonnet"), 3, (1, 2, 3)


def label(rules, weeks=WEEKS):
    links = [r for r in LINKS if r["week"] in weeks]
    buf = io.StringIO(); w = csv.writer(buf)
    w.writerow(["id", "date", "source", "title", "label", "text"])
    for r in links:
        w.writerow([r["id"], r["date"], r["source"], r["title"], "", r["text"]])
    p = ("Below is a CSV of links one reader saved. For each one, guess whether this reader would\n"
         "find it worth acting on, and fill the label column with signal (worth acting on) or noise\n"
         "(not worth their time). You cannot know for sure: give your best guess for every row.\n"
         + ("\nWhat this reader has told you about how they judge links:\n\n" + "\n\n".join(rules) + "\n" if rules else "")
         + "\nReply with a CSV of two columns, id and label: the header row `id,label`, then one row"
           " per link. No code fences, nothing before or after.\n\n" + buf.getvalue())
    out = subprocess.run(["claude", "-p", "--model", MODEL], input=p, capture_output=True, text=True,
                         cwd="/tmp", timeout=120).stdout
    got = dict(re.findall(r"(L\d{3})\s*,\s*(signal|noise)", out))
    if len(got) < len(links) * 0.9:
        raise RuntimeError("the model did not label every link")
    sig = {r["id"] for r in links if r["label"] in ("acted", "should_have")}
    noise = {r["id"] for r in links if r["label"] == "noise"}
    picked = {i for i, l in got.items() if l == "signal"}
    return {"found": len(picked & sig), "noise": len(picked & noise), "picked": sorted(picked)}


def runs(rules, n=RUNS):
    with ThreadPoolExecutor(n) as ex:
        rs = list(ex.map(lambda _: label(rules), range(n)))
    f = sum(r["found"] for r in rs) / n
    z = sum(r["noise"] for r in rs) / n
    return {"found": round(f, 1), "noise": round(z, 1), "score": round(f - 0.5 * z, 2), "runs": rs}


def baseline():
    if os.path.exists(BASE):
        return json.load(open(BASE))
    b = runs(RULES, 6)
    json.dump(b, open(BASE, "w"))
    return b


def test(rule):
    t = time.time()
    base = baseline()
    new = runs(RULES + [rule.strip() + " (room)"])
    ids = {r["id"]: r for r in LINKS}
    bp = set().union(*[set(r["picked"]) for r in base["runs"]])
    np_ = [set(r["picked"]) for r in new["runs"]]
    always = set.intersection(*np_)
    anyp = set().union(*np_)
    brief = lambda i: {"id": i, "source": ids[i]["source"], "title": ids[i]["title"][:90],
                       "used": ids[i]["label"] in ("acted", "should_have")}
    return {"rule": rule, "base": {k: base[k] for k in ("found", "noise", "score")},
            "new": {k: new[k] for k in ("found", "noise", "score")},
            "kept": new["score"] >= base["score"] + MARGIN, "signal": 13, "noiseTotal": 63,
            "added": [brief(i) for i in sorted(always - bp)],
            "dropped": [brief(i) for i in sorted(i for i in bp if i not in anyp)],
            "secs": round(time.time() - t, 1)}


class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def translate_path(self, path):
        p = super().translate_path(path)
        if not os.path.exists(p) and os.path.exists(p + ".html"):
            return p + ".html"
        return p

    def do_POST(self):
        if self.path != "/api/rule-test":
            return self.send_error(404)
        try:
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            out, code = test(body["rule"]), 200
        except Exception as e:
            out, code = {"error": str(e)}, 500
        b = json.dumps(out).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "record":      # python3 server.py record "rule one" "rule two"
        out = [test(r) for r in sys.argv[2:]]
        print(json.dumps(out, indent=1, ensure_ascii=False))
    else:
        print("baseline:", {k: baseline()[k] for k in ("found", "noise", "score")})
        print("open http://localhost:8016/c8/delegation-framework/signal")
        ThreadingHTTPServer(("127.0.0.1", 8016), H).serve_forever()
