#!/usr/bin/env python3
"""Step 1 of the zoom map (c8/map-beta): cut every C8 notes page into its sections.

  python3 _plan/map-beta/extract.py     writes _plan/map-beta/sections.json (gitignored-size: read by build.py)

A section of a notes page is one concept on the map. Nothing is rewritten here: the text on the map is the text of the notes.
"""
import json, os, re
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
M2, M3 = 'c8/module-2/', 'c8/module-3/'
# doc id -> notes page. A lecture whose two tracks were taught apart has two docs: L3 (code) and L3n (no-code).
DOCS = [
  ('b1',  M2+'what-to-build/idea-to-app-notes'),
  ('L1',  M2+'lecture-01-orientation/notes'),
  ('L2',  M2+'lecture-02-what-is-an-interface/notes'),
  ('L3',  M2+'lecture-03-building-ui/notes'),
  ('L3n', M2+'lecture-03-building-ui/notes-no-code'),
  ('L4',  M2+'lecture-04-the-second-interface/post-lecture/notes'),
  ('L5',  M2+'lecture-05-building-apis/notes'),
  ('L5n', M2+'lecture-05-building-apis/notes-no-code'),
  ('L6',  M2+'lecture-06-databases-and-domain-modelling/notes'),
  ('L7',  M2+'lecture-07-connect-backend-to-the-database/notes'),
  ('L7n', M2+'lecture-07-connect-backend-to-the-database/notes-no-code'),
  ('L8',  M2+'lecture-08-end-to-end-mvp/notes'),
  ('L8n', M2+'lecture-08-end-to-end-mvp/notes-no-code'),
  ('L9',  M2+'lecture-09-llms-from-first-principles/notes'),
  ('L10', M2+'lecture-10-tool-calling-and-mcp/notes'),
  ('L11', M2+'lecture-11-tool-calling-and-mcp/notes'),
  ('L12', M2+'lecture-12-building-with-tool-calling-and-mcp/notes'),
  ('L12n',M2+'lecture-12-building-with-tool-calling-and-mcp/notes-no-code'),
  ('L13', M2+'lecture-13-retrieval-augmented-generation/notes'),
  ('L14', M2+'lecture-14-building-rag-apps/notes'),
  ('L14n',M2+'lecture-14-building-rag-apps/notes-no-code'),
  ('L15', M2+'lecture-15-building-a-second-brain/notes'),
  ('L16', M2+'lecture-16-deriving-harness-engineering/notes'),
  ('A2',  M2+'bridge-to-module-3/notes'),
  ('M1',  M3+'lecture-01-write-any-job-as-a-loop/notes'),
  ('M2',  M3+'lecture-02-build-a-small-agent/notes'),
]

def words(el):
    c = BeautifulSoup(str(el), 'lxml')
    for x in c.select('svg,style,script'): x.decompose()
    return re.sub(r'\s+', ' ', c.get_text(' ')).strip()

def extract():
    out = {}
    for did, path in DOCS:
        soup = BeautifulSoup(open(f'{ROOT}/{path}.html', encoding='utf-8').read(), 'lxml')
        secs = []
        for s in soup.select('main section.s'):
            h2 = s.find('h2')
            if not h2: continue
            for x in h2.select('.n,.pill,.ready'): x.decompose()
            title = re.sub(r'\s+', ' ', h2.get_text(' ')).strip()
            h2.decompose()
            secs.append({'id': s.get('id'), 't': title, 'html': s.decode_contents().strip(), 'text': words(s), 'figs': len(s.select('svg'))})
        out[did] = {'path': '/' + path, 'h1': words(soup.select_one('.hero h1') or soup.h1), 'dek': words(soup.select_one('.hero .dek') or soup.h1),
                    'css': [l['href'] for l in soup.select('link[rel=stylesheet]') if l['href'].startswith('/')],
                    'style': '\n'.join(x.get_text() for x in soup.select('style')),
                    'defs': [str(d) for d in soup.select('defs')], 'secs': secs}
    return out

if __name__ == '__main__':
    o = extract()
    json.dump(o, open(f'{HERE}/sections.json', 'w'), ensure_ascii=False)
    for k, d in o.items():
        print(f"{k}  [{d['h1']}]  {len(d['secs'])} concepts, {sum(len(s['text'].split()) for s in d['secs'])} words")
        print('   ' + ' · '.join(f"{s['id']} {s['t']}({len(s['text'].split())}{'*' if s['figs'] else ''})" for s in d['secs']))
