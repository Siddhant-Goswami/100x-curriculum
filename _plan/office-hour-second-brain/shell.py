"""The shared page shell for the second brain pages (office hour notes + tutorial): head, top bar, the first
screen with its road, footer. Look and behaviour live in office-hour/second-brain/sb.css and sb.js, which follow
the Cohort 9 page (../100x-c9-upgrade): paper, Inter 500, mono labels, coral for action, the six territory colours.
The task card is its own page at /me-md."""
import html
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "/office-hour/second-brain"
TASK = "/me-md"
V = "3"   # bump when sb.css or sb.js change, so a phone that has the old file fetches the new one

# The six territory colours of the Cohort 9 map, in the order its road uses them: line, soft fill, ink.
LAND = {
    "onb": ("#8A8478", "#EFEDE7", "#5A5650", 61),
    "diff": ("#2F7BD9", "#E3EEFB", "#1F5CA8", 7),
    "coral": ("#F2603C", "#FDE9E2", "#B8431F", 11),
    "det": ("#D98E00", "#FBF0D6", "#8A5A00", 23),
    "prob": ("#6E4BE8", "#ECE6FB", "#5332C9", 37),
    "hum": ("#1E9B57", "#E1F4E8", "#167A44", 51),
}
ORDER = ["onb", "diff", "coral", "det", "prob", "hum"]

# A stop's picture: a 24 x 24 line drawing, as on the Cohort 9 road.
ICON = {
    "tick": '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.3l2.4 2.4 4.7-5.2"/>',
    "flag": '<path d="M6 21V4"/><path d="M6 5h11.5l-2.6 3.6 2.6 3.6H6"/>',
    "page": '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5"/><path d="M10 16h5"/>',
    "bars": '<path d="M4 20h16"/><path d="M7 20v-5"/><path d="M12 20V9"/><path d="M17 20V5"/>',
    "chat": '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5z"/>',
    "loop": '<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.8 3.2v4h-4"/><path d="M6.2 20.8v-4h4"/>',
    "why": '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5z"/><path d="M10.1 8.3a2 2 0 1 1 2.8 1.8c-.6.3-.9.7-.9 1.3"/><path d="M12 13.4v.2"/>',
    "eye": '<path d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M5 19l14-14"/>',
    "spark": '<path d="M10.5 3l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L3.5 10l5.1-1.9z"/><path d="M14.5 18.5l2.2 2.2 4.3-4.9"/>',
}
STAR = '<svg viewBox="391 7 26 24.5" aria-hidden="true"><path d="M404 8l3.5 7.6 8.2.9-6.1 5.6 1.7 8.1-7.3-4.2-7.3 4.2 1.7-8.1-6.1-5.6 8.2-.9z"/></svg>'
ARROW = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v10M3.5 8.5L8 13l4.5-4.5"/></svg>'


def _rng(seed):
    """mulberry32, the seeded random the curriculum map draws its coasts with (c8/kit.js)."""
    a = seed & 0xFFFFFFFF
    imul = lambda x, y: (x * y) & 0xFFFFFFFF

    def r():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = imul(a ^ (a >> 15), 1 | a)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return r


def _blob(cx, cy, rx, ry, seed, amp):
    r = _rng(seed)
    p1, p2, p3 = r() * 6, r() * 6, r() * 6
    out = []
    for i in range(64):
        a = i / 64 * math.pi * 2
        f = 1 + amp * (.55 * math.sin(3 * a + p1) + .3 * math.sin(5 * a + p2) + .15 * math.sin(9 * a + p3))
        out.append((cx + math.cos(a) * rx * f, cy + math.sin(a) * ry * f))
    return out


def _smooth(p):
    n = len(p)
    d = f"M{p[0][0]:.1f} {p[0][1]:.1f}"
    for i in range(n):
        p0, a, b, p3 = p[(i - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]
        d += (f"C{a[0] + (b[0] - p0[0]) / 6:.1f} {a[1] + (b[1] - p0[1]) / 6:.1f} "
              f"{b[0] - (p3[0] - a[0]) / 6:.1f} {b[1] - (p3[1] - a[1]) / 6:.1f} {b[0]:.1f} {b[1]:.1f}")
    return d + "Z"


def _isle(land, icon):
    """A territory in miniature, as on the Cohort 9 road: a coast, two contour lines, and a picture on a white stop."""
    hull = _blob(50, 35, 44, 28, LAND[land][3], .09)
    ring = lambda f: _smooth([(50 + (x - 50) * f, 35 + (y - 35) * f) for x, y in hull])
    return (f'<svg class="isle" viewBox="0 0 100 70" aria-hidden="true"><path class="coast" pathLength="1" d="{_smooth(hull)}"/>'
            f'<path class="contour" d="{ring(.7)}"/><path class="contour" d="{ring(.42)}"/>'
            f'<g class="stopg"><circle class="dot" cx="50" cy="35" r="17"/><g class="ico" transform="translate(38 23)">'
            + ICON[icon].replace("/>", ' pathLength="1"/>') + "</g></g></svg>")


def hero(*, kick, h1, dek, stops, star, start, note, skip_ev, label):
    """The first screen: a mono label, the headline, one line under it, and the road. `stops` is six
    (href, icon, small label, bold line, number or ""); `star` is (href, small label, bold line); `start` is (href, words)."""
    assert len(stops) == 6
    lis = ['<li class="road" aria-hidden="true"></li>']
    for i, (href, icon, small, bold, num) in enumerate(stops):
        c, soft, ci, _ = LAND[ORDER[i]]
        n = f"<i>{num}</i>" if num else ""
        lis.append(f'<li style="--c:{c};--soft:{soft};--ci:{ci};--i:{i}"><a href="{href}" data-ev="road-{i + 1}">{_isle(ORDER[i], icon)}'
                   f"<span>{n}{html.escape(small)}</span><b>{html.escape(bold)}</b></a></li>")
    href, small, bold = star
    lis.append(f'<li class="star" style="--i:6"><a href="{href}" data-ev="road-star"><span class="sn">{STAR}</span>'
               f"<span>{html.escape(small)}</span><b>{html.escape(bold)}</b></a></li>")
    return f"""<section class="hero">
  <p class="kick">{html.escape(kick)}</p>
  <h1>{h1}</h1>
  <p class="dek">{dek}</p>
  <ol class="plan" aria-label="{html.escape(label)}">{"".join(lis)}</ol>
  <div class="hero-cta"><a class="cue" href="{start[0]}"><span class="cue-b">{html.escape(start[1])}{ARROW}</span></a><a class="quiet" href="{TASK}" data-ev="{skip_ev}">Skip to your task</a></div>
  <p class="hero-note">{html.escape(note)}</p>
</section>"""


def closer(*, sid, lede, ev, other):
    """The last screen, the same on both pages: an ink band, the task as a white card, one coral button."""
    href, words, oev = other
    return f"""<section class="beat closer" id="{sid}">
  <p class="kick">Your turn</p>
  <h2 class="rv">The 100x brain has a task for you.</h2>
  <p class="lede rv">{lede}</p>
  <a class="teaser rv" href="{TASK}" data-ev="{ev}">{STAR}<span class="tx"><span class="k">Task from the 100x brain</span><b>Write your me.md</b><span class="sub">North Star, ten saves marked, one round.</span></span><span class="go btn lg">Reveal the task</span></a>
  <p class="rv"><a class="quiet" href="{href}" data-ev="{oev}">{words}</a></p>
</section>"""


FOOT = f'<footer class="foot"><span>100xEngineers · Office hour · 2 December 2026 · Second brain</span><a href="{BASE}/">Office hour</a><a href="{BASE}/tutorial">Tutorial</a><a href="{TASK}">Your task</a></footer>'

def page(*, title, desc, data_page, active, body, out, css="sb.css", js="sb.js", head="", prog=True, foot=True):
    """css and js name this folder's look and behaviour files: the notes use sb.css and sb.js, the tutorial its own.
    head: extra lines for <head>. prog: the thin scroll bar along the top (the notes page only).
    foot: the page footer; the tutorial has its own Back/Next bar instead."""
    tabs = "".join(
        f'<a href="{href}"{" aria-current=\"page\"" if key == active else ""}>{label}</a>'
        for key, href, label in (("notes", f"{BASE}/", "Office hour"), ("tutorial", f"{BASE}/tutorial", "Tutorial")))
    t = html.escape(title)
    d = html.escape(desc)
    doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{t} | 100xEngineers</title>
<meta name="description" content="{d}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:type" content="article">
<meta name="theme-color" content="#F4F3EF">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{BASE}/{css}?v={V}">{head}
<script src="/analytics.js"></script>
</head>
<body data-page="{data_page}">
{'<div class="prog" aria-hidden="true"></div>' if prog else ''}
<header class="top"><div class="in">
  <a class="brand" href="{BASE}/">100x<b>E</b></a>
  <span class="crumb">Second brain</span>
  <nav class="tabs" aria-label="Pages">{tabs}</nav>
  <a class="btn sm gettask" href="{TASK}" data-ev="top">Your task</a>
</div></header>
<main>
{body}
</main>
{FOOT if foot else ""}
<script src="{BASE}/{js}?v={V}"></script>
</body>
</html>
"""
    for bad in ("—", "–"):
        assert bad not in doc, f"dash {bad!r} in {out}"
    for old in ("var(--cy)", "var(--vi)", "var(--gr)", "var(--am)", "var(--co)", "var(--pk)", "var(--rd)", "var(--glass", "var(--disp)", "#05070C", 'class="tag'):
        assert old not in doc, f"a leftover from the dark look, {old!r}, in {out}"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc)
    print("wrote", out.relative_to(ROOT))
