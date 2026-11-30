#!/usr/bin/env python3
"""Build c8/100x-brain/graph.json from the 100x-brain repo.

Run after the brain changes:  python3 _plan/100x-brain/build_graph.py
Nodes: index.md (the core), every wiki page, every raw source.
Links: index -> wiki page, wiki <-> wiki ("See also" and inline), wiki -> raw (a cited source).
Positions are laid out here (unit sphere; the page scales them into the brain shape).
"""
import json, re, sys
from pathlib import Path
import numpy as np

SITE = Path(__file__).resolve().parents[2]
BRAIN = Path(sys.argv[1]) if len(sys.argv) > 1 else SITE.parent / "100x-brain"
OUT = SITE / "c8" / "100x-brain" / "graph.json"
GH = "https://github.com/Siddhant-Goswami/100x-brain/blob/main/"
TYPES = {"lectures": "lecture", "concepts": "idea", "how-to": "howto", "threads": "thread", "course": "chapter"}
RADIUS = {"core": 0.0, "thread": 0.3, "lecture": 0.42, "idea": 0.66, "howto": 0.62, "chapter": 0.6, "source": 1.0}


def front(text):
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    out = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                out[k.strip()] = v.strip()
    return out


nodes, idx = [], {}

def add(n):
    idx[n["id"]] = len(nodes)
    nodes.append(n)

add({"id": "index.md", "t": "core", "title": "index.md",
     "sum": "One line per page. The LLM reads this first, every time, then opens only the pages it needs.",
     "url": GH + "index.md"})

for p in sorted((BRAIN / "wiki").rglob("*.md")):
    rel = p.relative_to(BRAIN).as_posix()
    folder = rel.split("/")[1]
    if folder not in TYPES:
        continue
    fm = front(p.read_text())
    n = {"id": rel, "t": TYPES[folder], "title": fm.get("title", p.stem), "sum": fm.get("summary", ""), "url": GH + rel}
    m = re.match(r"lecture-(\d+)", p.stem)
    if m:
        n["lec"] = int(m.group(1))
    add(n)

for p in sorted((BRAIN / "raw").rglob("*.md")):
    rel = p.relative_to(BRAIN).as_posix()
    if p.name == "README.md":
        continue
    fm = front(p.read_text())
    n = {"id": rel, "t": "source", "title": fm.get("title", p.stem), "sum": fm.get("about", ""),
         "url": fm.get("page") or GH + rel}
    if fm.get("lecture", "").isdigit():
        n["lec"] = int(fm["lecture"])
    add(n)

links = {}

def link(a, b, kind):
    if a == b or a not in idx or b not in idx:
        return
    key = (min(a, b), max(a, b)) if kind == "link" else (a, b)
    if key in links:
        links[key]["w"] += 1
    else:
        links[key] = {"s": idx[key[0]], "d": idx[key[1]], "k": kind, "w": 1}

for n in list(nodes):
    if n["t"] in ("core", "source"):
        continue
    link("index.md", n["id"], "index")
    p = BRAIN / n["id"]
    for href in re.findall(r"\]\(([^)\s]+)\)", p.read_text()):
        href = href.split("#")[0]
        if not href or href.startswith("http"):
            continue
        try:
            tgt = (p.parent / href).resolve().relative_to(BRAIN.resolve()).as_posix()
        except ValueError:
            continue
        link(n["id"], tgt, "cite" if tgt.startswith("raw/") else "link")

L = list(links.values())

# ---- layout: springs + repulsion + a radius per kind of page; lectures run front to back ----
rng = np.random.default_rng(7)
N = len(nodes)
pos = rng.normal(size=(N, 3))
pos /= np.linalg.norm(pos, axis=1, keepdims=True)
target = np.array([RADIUS[n["t"]] for n in nodes])
pos *= np.maximum(target, 0.05)[:, None]
lecs = [n.get("lec") for n in nodes]
maxlec = max(l for l in lecs if l)
zt = np.array([(0.85 - 1.7 * (l - 1) / (maxlec - 1)) if l else np.nan for l in lecs])
zw = np.array([0.0 if not l else (0.5 if n["t"] == "lecture" else 0.12) for l, n in zip(lecs, nodes)])
S = np.array([l["s"] for l in L]); D = np.array([l["d"] for l in L])
K = np.array([{"index": 0.0, "link": 0.5, "cite": 0.22}[l["k"]] * min(l["w"], 6) ** 0.5 for l in L])
REST = np.array([{"index": 0, "link": 0.16, "cite": 0.3}[l["k"]] for l in L])
for it in range(500):
    a = 0.08 * (1 - it / 500) + 0.004
    d = pos[:, None, :] - pos[None, :, :]
    r2 = (d ** 2).sum(-1) + 1e-4
    f = (d / r2[..., None] ** 1.5).sum(1) * 0.012          # repulsion
    dl = pos[D] - pos[S]
    ln = np.linalg.norm(dl, axis=1, keepdims=True) + 1e-6
    fs = dl / ln * (ln - REST[:, None]) * K[:, None]        # springs
    np.add.at(f, S, fs); np.add.at(f, D, -fs)
    r = np.linalg.norm(pos, axis=1, keepdims=True) + 1e-6
    f += pos / r * (target[:, None] - r) * 1.6              # radius per kind
    zf = np.where(np.isnan(zt), 0, (np.nan_to_num(zt) - pos[:, 2]) * zw)
    f[:, 2] += zf
    step = f * a
    n_ = np.linalg.norm(step, axis=1, keepdims=True)
    pos += step * np.minimum(1, 0.06 / (n_ + 1e-9))
pos[0] = 0
pos /= np.percentile(np.linalg.norm(pos, axis=1), 97)
r = np.linalg.norm(pos, axis=1, keepdims=True)
pos = np.where(r > 1, pos / np.maximum(r, 1e-9), pos)
# keep the gap between the two halves clear near the surface
r = np.linalg.norm(pos, axis=1)
near = (np.abs(pos[:, 0]) < 0.07) & (r > 0.5) & (pos[:, 1] > -0.2)
pos[near, 0] = np.where(pos[near, 0] >= 0, 0.07, -0.07)

deg = np.zeros(N, int)
for l in L:
    if l["k"] != "index":
        deg[l["s"]] += 1; deg[l["d"]] += 1
for i, n in enumerate(nodes):
    n["p"] = [round(float(v), 4) for v in pos[i]]
    n["deg"] = int(deg[i])

out = {"built": __import__("datetime").date.today().isoformat(), "nodes": nodes,
       "links": [[l["s"], l["d"], l["k"][0], l["w"]] for l in L]}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
from collections import Counter
print(OUT, OUT.stat().st_size, "bytes")
print(Counter(n["t"] for n in nodes), Counter(l["k"] for l in L))
print("radius by type:", {t: round(float(np.linalg.norm(pos[[i for i, n in enumerate(nodes) if n['t'] == t]], axis=1).mean()), 2) for t in RADIUS})
