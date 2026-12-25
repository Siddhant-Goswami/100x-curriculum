#!/usr/bin/env python3
"""Every line and every link on the map must be in the notes, word for word. Prints what is not.
  python3 _plan/map-beta/check_keys.py [doc ...]"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(f'{H}/sections.json')); order = list(S)
n = lambda t: re.sub(r'\s+([.,;:?!)])', r'\1', re.sub(r'\s+', ' ', t)).strip()
bad = 0; docs = sys.argv[1:] or order
for d in docs:
    f = f'{H}/keys/{d}.json'
    if not os.path.exists(f): print(d, 'missing file'); bad += 1; continue
    K = json.load(open(f)); secs = {s['id']: n(s['text']) for s in S[d]['secs']}
    def no(m): globals().__setitem__('bad', bad + 1); print(f'{d}: {m}')
    w = len(K.get('para', '').split())
    if not 45 <= w <= 90: no(f'paragraph is {w} words')
    if '—' in json.dumps(K, ensure_ascii=False): no('has an em dash')
    for sid, txt in secs.items():
        k = K['secs'].get(sid)
        if not k: no(f'{sid} has no entry'); continue
        if n(k['key']) not in txt: no(f"{sid} key is not in the notes: {k['key'][:80]}")
        if not 4 <= len(k['key'].split()) <= 30: no(f"{sid} key is {len(k['key'].split())} words")
        for b in k.get('back', []):
            bd, _, bs = b['to'].partition('.')
            if bd not in S or bs not in [x['id'] for x in S[bd]['secs']]: no(f"{sid} links to {b['to']}, which does not exist"); continue
            if order.index(bd) >= order.index(d): no(f"{sid} links to {b['to']}, which is not earlier")
            if n(b['say']) not in txt: no(f"{sid} evidence is not in the notes: {b['say'][:80]}")
            if len(b['why'].split()) > 12: no(f"{sid} why is too long: {b['why']}")
print('problems:', bad)
sys.exit(bool(bad))
