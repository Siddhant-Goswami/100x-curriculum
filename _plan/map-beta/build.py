#!/usr/bin/env python3
"""Builds the data behind the zoom map (c8/map-beta). Run after notes change:

  python3 _plan/map-beta/build.py

Reads   the notes pages (extract.py), keys/*.json (the one line per concept, its links), stops.json (titles and dates from the live map)
Writes  c8/map-beta/data/map.json   everything needed above the notes level
        c8/map-beta/data/<doc>.json the notes themselves, one file per lecture, loaded as you zoom in
        c8/map-beta/data/text.json  plain text of every concept, for search
        c8/map-beta/data/notes.css  the notes' own styles, scoped so they cannot touch the map
Every key line is checked word for word against the notes; a line that is not there stops the build.
"""
import hashlib, json, os, re, subprocess, sys
from urllib.parse import urljoin
from bs4 import BeautifulSoup, NavigableString
from extract import extract, words, ROOT, HERE

OUT = ROOT + '/c8/map-beta/data'; os.makedirs(OUT, exist_ok=True)
SRC = extract(); STOPS = json.load(open(HERE + '/stops.json')); RECAP = STOPS['recap']
norm = lambda t: re.sub(r'\s+([.,;:?!)])', r'\1', re.sub(r'\s+', ' ', t)).strip()

# ---------- the self-paced course: one concept per chapter, its lessons inside ----------
FPKEYS = ['In the chip, nobody does the maths. Switches open and shut, and the answer is wherever the current ends up.',
  'Fast memory forgets. Lasting memory lags.',
  'Seeing your message on screen does not mean it is safe. The saved mark does.',
  'Everything a model writes is the next token, guessed from patterns held in its dials.',
  'Listening moves information between tokens. Thinking works on each token alone, and that is where most of what the model learned is kept.',
  'A GPU is thousands of simple workers doing the same step at once.',
  'The goal, the loss and the loop never change. Only the feedback does.',
  'A machine learns the check you wrote, not the goal you meant.']
def course():
    base = f'{ROOT}/c8/module-2/first-principles/'
    s = BeautifulSoup(open(base + '01-sand-to-screen/index.html', encoding='utf-8').read(), 'lxml'); secs = []; links = {}
    for ch in s.select('ol.fp-ch>li'):
        n = int(ch['data-ch']); html = []
        for l in ch.select('ol.fp-ls>li'):
            href = l['data-href']; f = ROOT + href; f = f + '/index.html' if os.path.isdir(f) else f + '.html'
            q = BeautifulSoup(open(f, encoding='utf-8').read(), 'lxml'); found = q.select_one('.found')
            html.append(f'<h3><a href="{href}">{l.select_one(".n").get_text()} {l.select_one(".t").get_text()}</a></h3>')
            if found:
                for k in found.select('.kick'): k.decompose()
                for a in found.select('.fp-seen'):
                    k = a.select_one('.fp-seen-k a[href*="#s"]')
                    if k: links.setdefault(f's0{n}', []).append((k['href'], k.get_text().split('·')[-1].strip()))
                    a.decompose()
                html.append(found.decode_contents())
        h = '\n'.join(html)
        secs.append({'id': f's0{n}', 't': re.sub(r'\s+', ' ', str(ch.select_one('summary .t').contents[0])).strip(), 'html': h, 'text': words(BeautifulSoup(h, 'lxml')), 'figs': 0})
    return {'path': '/c8/module-2/first-principles/', 'h1': 'From sand to language models', 'dek': '', 'css': ['/c8/docs.css'], 'style': '', 'defs': [], 'secs': secs}, links
SRC['FP'], FPLINKS = course()
PATHS = {d['path'].rstrip('/'): k for k, d in SRC.items()}
def go(href):
    """A link to a notes section (or a stop on the old map) becomes a flight on this map."""
    p, _, h = href.partition('#')
    if p in ('/', '') and re.fullmatch(r'(L\d+|A2|FP|M\d|b1)', h): return h
    k = PATHS.get(p.rstrip('/'))
    if k: return f'{k}.{h}' if h in [s['id'] for s in SRC[k]['secs']] else k
    return None

# ---------- keys: the line and the links ----------
KEYS = {}
for k in SRC:
    f = f'{HERE}/keys/{k}.json'
    KEYS[k] = json.load(open(f)) if os.path.exists(f) else {'para': '', 'secs': {}}
KEYS['FP']['para'] = 'Start with a grain of sand that can act as a switch. Put switches together and a machine can add, then remember, then keep what it saved even when the power goes. Then give it dials instead of rules: it guesses the next piece of text, sees the mistake, and turns the dials a little. Do that a trillion times and you have a language model. It gets better only where its work can be checked.'
for i, line in enumerate(FPKEYS):
    sid = f's0{i+1}'; back = []
    for href, why in FPLINKS.get(sid, []):
        t = go(href)
        if t and '.' in t and t not in [b['to'] for b in back] and len(back) < 2: back.append({'to': t, 'why': why})
    KEYS['FP']['secs'][sid] = {'key': line, 'back': back}

# ---------- css: the notes' styles, scoped ----------
def rules(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); i = 0
    while i < len(css):
        j = css.find('{', i)
        if j < 0: return
        head = css[i:j].strip(); d = 1; e = j + 1
        while d and e < len(css): d += {'{': 1, '}': -1}.get(css[e], 0); e += 1
        yield head, css[j+1:e-1]; i = e
def split(sel):
    out, d, cur = [], 0, ''
    for c in sel:
        d += {'(': 1, ')': -1}.get(c, 0)
        if c == ',' and not d: out.append(cur); cur = ''
        else: cur += c
    return [x.strip() for x in out + [cur] if x.strip()]
SKIP = re.compile(r'^(html|::|#prog|footer|aside|\.(top|toc|mtoc|rail|hero|tbtn|cur|pop|wrap|grid)\b)|data-theme="dark"|not\(\[data-theme|\.(rail|mtoc|hero|top|cur|pop|toc|wrap)\b')
def scope(css, tag):
    out = []
    for head, body in rules(css):
        if head.startswith('@media') or head.startswith('@supports'):
            if 'prefers-color-scheme' in head: continue
            inner = scope(body, tag)
            if inner: out.append(f'{head}{{{inner}}}')
        elif head.startswith('@'): out.append(f'{head}{{{body}}}')
        else:
            sels = []
            for s in split(head):
                m = re.match(r'^html(\[[^\]]+\])\s+(.*)$', s)
                if m: sels.append(f'html{m[1]} .doc{tag} {m[2]}'); continue
                if s == ':root': sels.append('.doc'); continue
                if SKIP.search(s): continue
                read = s.startswith('body.read'); s = re.sub(r'^body(\.read)?\b\s*', '', s)
                if s in ('main', '*'): continue
                s = re.sub(r'^main\s+', '', s); base = f'.doc{".read" if read else ""}{tag}'
                sels.append(f'{base} {s}'.strip())
            if sels: out.append(f'{",".join(sels)}{{{body.strip()}}}')
    return '\n'.join(out)
sheets = []
for d in SRC.values():
    for c in d['css']:
        if c not in sheets: sheets.append(c)
sheets.sort(key=lambda c: c != '/c8/docs.css')
name = lambda c: 'c-' + os.path.basename(c)[:-4]
css = [scope(open(ROOT + c, encoding='utf-8').read(), '' if c.endswith('docs.css') else f':where(.{name(c)})') for c in sheets]

# ---------- shared drawing parts: same id with a different body gets its own name ----------
defs, ren = {}, {}
for k, d in SRC.items():
    ren[k] = {}
    for block in d['defs']:
        for el in BeautifulSoup(block, 'lxml').find('defs').find_all(id=True, recursive=False):
            i = el['id']; body = str(el); have = [n for n, b in defs.items() if b == body]
            if i not in defs: defs[i] = body
            elif defs[i] != body:
                new = f'{i}-{hashlib.md5(body.encode()).hexdigest()[:4]}'
                defs.setdefault(new, body.replace(f'id="{i}"', f'id="{new}"', 1)); ren[k][i] = new
def rename(t, k):
    for a, b in ren[k].items(): t = t.replace(f'url(#{a})', f'url(#{b})').replace(f'href="#{a}"', f'href="#{b}"')
    return t

# ---------- mark the key line inside the section ----------
INLINE = ('p', 'li', 'b', 'strong', 'em', 'i', 'span', 'a', 'td', 'th', 'code', 'blockquote')
def mark(soup, key, where):
    nodes = [n for n in soup.find_all(string=True) if not n.find_parent(['svg', 'style', 'script'])]
    chars = []  # (node index, char index) for every non-space character
    for ni, n in enumerate(nodes):
        for ci, c in enumerate(n):
            if not c.isspace(): chars.append((ni, ci, c))
    flat = ''.join(c for _, _, c in chars); want = re.sub(r'\s+', '', key); at = flat.find(want)
    if at < 0: sys.exit(f'{where}: this line is not in the notes: {key}')
    span = {}
    for ni, ci, _ in chars[at:at+len(want)]: lo, hi = span.get(ni, (ci, ci)); span[ni] = (min(lo, ci), max(hi, ci))
    first = min(span)
    for ni in range(first + 1, max(span)):  # a space between two marked pieces is part of the line too
        if ni not in span and str(nodes[ni]).isspace() and nodes[ni].parent.name in INLINE: span[ni] = (0, len(nodes[ni]) - 1)
    for ni, (lo, hi) in span.items():
        n = nodes[ni]; t = str(n)
        if ni != first and not t[:lo].strip(): lo = 0
        m = soup.new_tag('mark', attrs={'class': 'key'}); m.string = t[lo:hi+1]
        parts = [NavigableString(t[:lo]), m, NavigableString(t[hi+1:])]
        n.replace_with(*[x for x in parts if str(x)])

text = {}; index = {}
for k, d in SRC.items():
    css.append(scope(rename(d['style'], k), f':where(.d-{k})')) if d['style'] else None
    secs = {}; idx = []; page = d['path']
    for s in d['secs']:
        K = KEYS[k]['secs'].get(s['id'])
        soup = BeautifulSoup(rename(s['html'], k), 'lxml'); body = soup.body
        for x in body.select('script,style,nav.goon'): x.decompose()
        for x in body.find_all('details'): x['open'] = ''
        for a in body.find_all('a', href=True):
            h = a['href']; h = page + h if h.startswith('#') else urljoin('https://x' + page, h).replace('https://x', '', 1); a['href'] = h; g = go(h)
            if g: a['data-go'] = g
            else: a['target'] = '_blank'; a['rel'] = 'noopener'
        for x in body.find_all(src=True): x['src'] = urljoin('https://x' + page, x['src']).replace('https://x', '', 1)
        if K: mark(soup, K['key'], f"{k}.{s['id']}")
        secs[s['id']] = body.decode_contents().strip()
        e = {'id': s['id'], 't': s['t'], 'w': len(s['text'].split()), 'fig': bool(s['figs'])}
        if K: e['key'] = norm(K['key']); e['back'] = [[b['to'], b['why']] for b in K.get('back', [])]
        else: e['key'] = ''; e['back'] = []; print('no key yet:', k, s['id'])
        idx.append(e); text[f"{k}.{s['id']}"] = s['text']
    json.dump(secs, open(f'{OUT}/{k}.json', 'w'), ensure_ascii=False)
    index[k] = {'path': d['path'], 'h1': d['h1'], 'cls': ' '.join([f'd-{k}'] + [name(c) for c in d['css'] if 'docs.css' not in c]), 'para': KEYS[k]['para'], 'secs': idx}
for k, d in index.items():
    for s in d['secs']:
        for to, _ in s['back']:
            bd, _, bs = to.partition('.')
            if bs not in [x['id'] for x in index[bd]['secs']]: sys.exit(f"{k}.{s['id']} links to {to}, which does not exist")

# ---------- places: the other pages of each lecture ----------
A, B = '/c8/module-2/', '/c8/module-3/'
L4 = A + 'lecture-04-the-second-interface/'; L16 = A + 'lecture-16-deriving-harness-engineering/'; ML2 = B + 'lecture-02-build-a-small-agent/'
PLACES = {
 'b1': [('Worked example', "Aarav, from observation to plan", 'One full run of the Discovery to MVP coach, condensed.', A + 'what-to-build/aarav-example')],
 'b2': [('Worked example', "Aarav, from observation to plan", 'One full run of the Discovery to MVP coach, condensed. Read it, then run it on your own observation.', A + 'what-to-build/aarav-example'),
        ('Overview', 'What to build', 'The whole of Week 0 on one page.', A + 'what-to-build/')],
 'b3': [('The brief', 'First Proof', '21 days. One observation from your own life. One link a stranger can use.', A + 'what-to-build/assignment-1')],
 'L1': [('Office hour', 'Tools change. The foundation stays.', 'How office hours run, world models in depth, and a first look at the second brain.', A + 'lecture-01-orientation/office-hour')],
 'L3': [('Practice set', 'Replay before you render', 'One real user. Ten golden pairs. A chat running on your own machine.', A + 'lecture-03-building-ui/practice-set'),
        ('Office hour', 'When software stops waiting for a click', 'What an interface is for once you can say what you want.', A + 'lecture-03-building-ui/office-hour')],
 'L4': [('Bench', 'Request Builder', 'Ten short steps, all in this browser tab. Each one ends with a checkpoint.', L4 + 'playgrounds/request-builder'),
        ('Practice set', 'API as the second interface', 'Send real requests to real machines, then design every request your own app needs.', L4 + 'post-lecture/practice-set')],
 'L5': [('Practice set', 'Building APIs', 'One chat app. One raw POST request. Proof against your golden pair.', A + 'lecture-05-building-apis/practice-set'),
        ('Help', 'When the request fails', 'Status code says whose fault. The message says what.', A + 'lecture-05-building-apis/troubleshooting')],
 'L6': [('Bench', 'The Modelling Lab', 'What is worth storing? Seven levels answer it, first for Aarav and then for your app.', A + 'lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab'),
        ('Practice set', "Draw your app's HLD", 'Every box, where it lives, and the calls between them.', A + 'lecture-06-databases-and-domain-modelling/practice-set'),
        ('Office hour', 'Write the logic before the code', 'A login, a cup of coffee and a shopping cart as plain steps.', A + 'lecture-06-databases-and-domain-modelling/office-hour')],
 'L7': [('Practice set', 'Your function, live on a URL', 'Steps 01 to 04, done for your own app. The key never leaves your server.', A + 'lecture-07-connect-backend-to-the-database/practice-set')],
 'L8': [('Whiteboard', 'Lecture 8, on a whiteboard', 'A database is a machine at an address. SQL is its package.', A + 'lecture-08-end-to-end-mvp/whiteboard')],
 'HK': [('Start here', 'The hackathon', 'Build an app in 72 hours, verified by a stranger.', A + 'hackathon/'), ('Problem', 'BillShield', 'Turn a bill you don’t trust into one message worth sending.', A + 'hackathon/billshield'),
        ('Problem', 'Eval Co-pilot', 'Catch the case a friend’s AI feature gets wrong, before they ship it.', A + 'hackathon/eval-copilot'), ('Problem', 'Concept Check', 'Find where a learner stops understanding and starts reciting.', A + 'hackathon/concept-check')],
 'L9': [('Practice set', 'Verify your own job', "One real working week. Every atomic task. A verifier, or the reason there isn't one.", A + 'lecture-09-llms-from-first-principles/practice-set')],
 'L10': [('Office hour', 'Your sheet is the data', 'Why the Lecture 9 sheet is the same work AI labs now pay experts to do.', A + 'lecture-10-tool-calling-and-mcp/office-hour')],
 'P2': [('The brief', 'Write the eval', 'Turn the score you gave by feel into a check anyone could run the same way.', A + 'practice-set-2-write-the-eval/'),
        ('Exercise', 'Write it in 12 screens', 'A decision, real inputs, a definition of good, and a grader you have checked.', A + 'lecture-09-llms-from-first-principles/office-hour')],
 'L11': [('Bench', 'Tool Bench', 'Your first tool call and your first MCP server on one bench.', A + 'lecture-11-tool-calling-and-mcp/bench'),
         ('Bench', 'A second app', 'Give it an MCP address and it finds the tool and uses it.', A + 'lecture-11-tool-calling-and-mcp/second-app')],
 'L12': [('Practice set', 'Write the code behind the bench', 'One tool call, then an MCP server, in your own editor.', A + 'lecture-12-building-with-tool-calling-and-mcp/practice-set')],
 'L12n': [('Bench', 'Tool Bench', 'Your first tool call and your first MCP server on one bench.', A + 'lecture-11-tool-calling-and-mcp/bench')],
 'L13': [('Bench', 'Retrieval Bench', 'Find the right passage in our own notes and hand it to the LLM.', A + 'lecture-13-retrieval-augmented-generation/bench')],
 'L14': [('Bench', 'RAG Lab', 'Build the search behind RAG, one line at a time.', A + 'lecture-14-building-rag-apps/lab'),
         ('Office hour', 'Your RAG app, part by part', 'What each part does, and why an off-topic question still came back with sources.', A + 'lecture-14-building-rag-apps/office-hour')],
 'L14n': [('Bench', 'Retrieval Bench', 'Find the right passage in our own notes and hand it to the LLM.', A + 'lecture-13-retrieval-augmented-generation/bench'),
          ('Office hour', 'Your RAG app, part by part', 'What each part does, and why an off-topic question still came back with sources.', A + 'lecture-14-building-rag-apps/office-hour')],
 'L15': [('Bench', 'Brain Bench', 'One model, eighteen questions about our own course, asked three ways.', A + 'lecture-15-building-a-second-brain/bench'),
         ('See it', 'The 100x brain', 'Everything Cohort 8 has been taught, as one brain you can turn, open and ask.', '/c8/100x-brain/')],
 'L16': [('Bench', 'Harness Bench', 'Eighteen questions, and four parts you switch on and off around one model.', L16 + 'bench')],
 'A2': [('Assignment 2', 'Signal from noise', 'Build a second brain that knows what is worth your time. Then put a harness on it.', L16 + 'card'), ('Worked example', 'One Assignment 2, done', 'Saved posts, checked against what was taught next.', L16 + 'worked-example')],
 'M1': [('Build', 'Build your loop', 'Write one job as a loop and run it by hand in any free chat.', B + 'lecture-01-write-any-job-as-a-loop/build')],
 'M2': [('Build', 'Build your agent', 'Turn one task from your job into an agent you run, judge and keep.', ML2 + 'build'), ('Worked example', 'The coach on a real task', 'A Friday update, from one answer to an agent, in nine steps and five runs.', ML2 + 'example'),
        ('Guide', 'Run your agent in a harness', 'One folder, one message, and the harness you pick.', ML2 + 'harness')],
 'cap': [('Start here', 'Final Capstone', 'Pick one of five problems, or bring your own.', B + 'capstone/'), ('Problem', 'Which claims in this application can a judge trust?', 'An award gets hundreds of applications. Some of it is true.', B + 'capstone/application-claims'),
         ('Problem', 'After this reel, what should the student do next?', 'A student watches ten reels in six minutes. What did they learn?', B + 'capstone/after-the-reel'), ('Problem', 'What should this team hand to AI first?', 'Everyone has a certificate, and the work is the same.', B + 'capstone/hand-to-ai-first'),
         ('Problem', 'What would make a broker use it every day?', 'The search works. Very few brokers used it.', B + 'capstone/lost-in-the-group'), ('Problem', 'Who should we call today?', '900 people asked. One person has two hours for calls.', B + 'capstone/who-to-call'),
         ('Self-check', 'Can your own problem carry a capstone?', 'Proof before product.', B + 'capstone/self-check')],
}
for k, ps in PLACES.items():
    for p in ps:
        f = ROOT + p[3].rstrip('/')
        if not (os.path.exists(f + '.html') or os.path.exists(f + '/index.html')): sys.exit(f'{k}: no page at {p[3]}')

# ---------- the stops ----------
SHORT = dict(b1='Idea to App', b2='Discovery', b3='First Proof', L1='Orientation', L2='Interface', L3='Building UI', L4='API', L5='Backend', L6='Databases', L7='Backend to database', L8='End to end MVP', HK='Hackathon',
  L9='LLMs', L10='Tool calling', P2='Write the eval', FP='Sand to LLMs', L11='MCP', L12='Build with tools', L13='RAG', L14='RAG apps', L15='Second brain', L16='The harness', L17='Fine-tuning', L18='Data preparation', L19='Evaluation',
  A2='Bridge to Module 3', M1='The agent loop', M2='Building agents', M3='Task decomposition', M4='Human in the loop', M5='Agent evals', M6='Recursive self-improvement', cap='Capstone')
# Module 3 on this map only: each stop leads with the name the AI field already uses, then the lecture's own title. The current map and the calendar keep their titles.
M3T = dict(M1=('The agent loop: write any job as a loop', None), M2=('Building agents: build a small agent and run it', None),
  M3=('Task decomposition: which steps stay yours', 'Break a job into steps and sort each one: a rule, an LLM or a person.'),
  M4=('Human in the loop: make it stop and ask you', 'The agent pauses for your approval before anything that cannot be undone.'),
  M5=('Agent evals: prove that it works', 'Score ten runs of your agent, then fix one thing that failed.'),
  M6=('Recursive self-improvement: let it run without you', 'It runs on a schedule and gets better from its own results, and a person reviews.'))
LINE = dict(b1='Watch a real problem before you have an idea. Write down where you want to end up, what you saw with your own eyes, and a guess that can turn out wrong.',
  b3='21 days, one observation from your own life, one link a stranger can use.', HK='Take the deterministic app you just deployed and build on it under time pressure, then cross into Probabilistic.',
  P2='Turn the score you gave by feel into a check anyone could run the same way.', FP='From one switch made of sand to a machine that guesses the next word, eight chapters, one drawing you play per lesson.')
tidy = lambda t: re.sub(r'\s*\n+\s*', ' ', re.sub(r'(^|\n)\s*(•|\d+\.)[\s⁠]*', r'\1', t or '').replace('⁠', '')).strip()
out = []
for s in STOPS['stops']:
    i = s['id']
    if i in ('in', 'ns'): continue
    r = RECAP.get(i, {}); e = {'id': i, 'num': s['num'], 'short': SHORT[i], 't': s['t'], 'date': s.get('date'), 'by': s.get('owner'), 'kind': s['kind'], 'v': {}}
    if i in M3T: e['t'] = M3T[i][0]
    if s.get('end'): e['end'] = s['end']
    for tr, doc in (('code', i), ('nocode', i + 'n')):
        dk = doc if doc in index else i if i in index else None
        rc = r.get('all') or r.get(tr) or {}
        line = (M3T[i][1] if i in M3T else None) or rc.get('line') or KEYS.get(dk or '', {}).get('line') or LINE.get(i) or tidy(s.get('can'))
        v = {'doc': dk, 'line': line, 'para': (index[dk]['para'] if dk else tidy(s.get('lo')) if tidy(s.get('lo')) else tidy(s.get('can')) if i in LINE else ''),
             'places': [list(p) for p in PLACES.get(doc if doc in PLACES else '' if doc.endswith('n') and doc in index else i, [])]}
        if s.get('split') and tr == 'code' and s.get('tCode'): v['t'] = s['tCode']; v['by'] = s.get('codeOwner')
        e['v'][tr] = v
    if e['v']['code'] == e['v']['nocode']: e['v'] = {'all': e['v']['code']}
    out.append(e)
for d in index.values(): d.pop('para')
json.dump({'stops': out, 'docs': index}, open(OUT + '/map.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(text, open(OUT + '/text.json', 'w'), ensure_ascii=False, separators=(',', ':'))
open(OUT + '/notes.css', 'w').write('\n'.join(css))
open(OUT + '/defs.svg.html', 'w').write('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + ''.join(defs.values()) + '</defs></svg>')
print(len(out), 'stops,', sum(len(d['secs']) for d in index.values()), 'concepts,', sum(len(s['back']) for d in index.values() for s in d['secs']), 'links between lectures;', 'defs', list(defs))
