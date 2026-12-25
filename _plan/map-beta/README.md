# The zoom map (beta)

Page: `c8/map-beta/` (`index.html`, `map.css`, `map.js`). Everything in `c8/map-beta/data/` and `thumbs/` is built; do not edit it by hand.

Rebuild after a lecture's notes, a title or a date changes (needs a local server, `python3 _plan/serve.py 8093`, and playwright-core in `$PW`):

1. `python3 _plan/map-beta/extract.py` cuts the notes into concepts (add a new lecture to `DOCS` first).
2. `keys/<lecture>.json` holds, per concept, the exact line from the notes and its links to earlier concepts. `python3 _plan/map-beta/check_keys.py` proves each line is word for word in the notes.
3. `node _plan/map-beta/stops.mjs http://localhost:8093` reads titles, dates and one-liners from the current map.
4. `python3 _plan/map-beta/build.py`, then `node _plan/map-beta/thumbs.mjs http://localhost:8093` and `python3 _plan/map-beta/thumbs.py`.
5. `node _plan/map-beta/check.mjs http://localhost:8093` walks it (add `WEBKIT=1` for the iPhone engine).
