"""The shared page shell for the second brain pages (office hour notes + tutorial): head, top bar, footer.
Look and behaviour live in office-hour/second-brain/sb.css and sb.js. The task card is its own page at /me-md."""
import html
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "/office-hour/second-brain"
TASK = "/me-md"


def page(*, title, desc, data_page, active, body, out):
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
<meta name="theme-color" content="#05070C">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
<link rel="stylesheet" href="{BASE}/sb.css">
<script src="/analytics.js"></script>
</head>
<body data-page="{data_page}">
<div class="prog" aria-hidden="true"></div>
<header class="top">
  <a class="brand" href="{BASE}/">100x<b>·</b><span>Second brain</span></a>
  <nav class="tabs" aria-label="Pages">{tabs}</nav>
  <a class="gettask" href="{TASK}" data-ev="top">Your task</a>
</header>
<main>
{body}
</main>
<footer class="foot"><span>100xEngineers · Office hour · 2 December 2026 · Second brain</span><a href="{BASE}/">Office hour</a><a href="{BASE}/tutorial">Tutorial</a><a href="{TASK}">Your task</a></footer>
<script src="{BASE}/sb.js"></script>
</body>
</html>
"""
    for bad in ("—", "–"):
        assert bad not in doc, f"dash {bad!r} in {out}"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(doc)
    print("wrote", out.relative_to(ROOT))
