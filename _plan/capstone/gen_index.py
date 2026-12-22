#!/usr/bin/env python3
"""Builds the capstone overview page, c8/module-3/capstone/index.html.
   Run: python3 _plan/capstone/gen_index.py
   The look is the hackathon page's: its <style> block is copied from c8/module-2/hackathon/index.html,
   so a change to that look reaches this page on the next run. The words and dates are here.
   Dates must agree with c8/calendar/dates.js. No partner names, no 100x fees or sales figures."""
import os, re, json

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
HK = open(os.path.join(ROOT, 'c8', 'module-2', 'hackathon', 'index.html')).read()
STYLE = re.search(r'<style>.*?</style>', HK, re.S).group(0)
SYMS = {k: v for v, k in re.findall(r'(<symbol id="(i-[a-z]+)".*?</symbol>)', HK)}

B = '/c8/module-3/capstone/'
PROBS = [
    ('application-claims', 'i-eval', 'Which claims in this application can a judge trust?',
     'An award gets hundreds of applications. Every one says the applicant is exceptional.',
     'Anyone who screens job, grant, scholarship or award applications',
     'Problems caught, honest claims wrongly flagged, minutes per application'),
    ('after-the-reel', 'i-ask', 'After this reel, what should the student do next?',
     'A student watches ten reels in six minutes. What did they learn?',
     'A school publisher, and anyone who teaches in short lessons',
     'How often it picks the step a teacher would pick'),
    ('hand-to-ai-first', 'i-split', 'What should this team hand to AI first?',
     'Everyone has a certificate, and the work is the same.',
     'A team you know, and 100x itself',
     'Hours and errors on one task, before and after'),
    ('who-to-call', 'i-list', 'Who should we call today, and who should we leave alone?',
     '900 people asked. One person has two hours for calls today.',
     'Anyone who sells: a coach, a clinic, a small brand',
     'Replies or sales per 100 contacts, against the old order'),
    ('about-to-give-up', 'i-eye', 'Which learner is about to give up, and what would help?',
     'By day four, six of twenty have gone quiet. Could you have known on day two?',
     'A mentor with more learners than hours',
     'How many who went quiet were flagged a day earlier'),
]

L1 = '/c8/module-3/lecture-01-write-any-job-as-a-loop/notes'
L2 = '/c8/module-3/lecture-02-build-a-small-agent/build'
# the six parts of Module 3: icon, small label, name, line, link, link text (no link = the lecture has not happened yet)
PARTS = {
    1: ['The loop', 'Write the job as a goal, a way to verify it, and a stop condition. Do ten cases by hand first.', L1, 'Read the Lecture 1 notes'],
    2: ['An agent with tools', 'One line starts it, and it shows you every step it took.', L2, 'Open Build your agent'],
    3: ['The split', 'Sort every step: what a rule does, what the LLM judges, and what only a person decides.', '', 'Lecture 3, Sat 2 Jan'],
    4: ['Stop and ask', 'It prepares the one action that cannot be undone, and waits for a person to say yes.', '', 'Lecture 4, Fri 8 Jan'],
    5: ['Ten scored runs', 'Score ten runs, find the step that broke, and fix one thing.', '', 'Lecture 5, Sat 9 Jan'],
    6: ['On a schedule', 'It runs without you, and a person reviews what it did.', '', 'Lecture 6, Fri 15 Jan'],
}
PART_BTN = [(1, 'i-list', 'Lecture 1', 'The loop'), (2, 'i-db', 'Lecture 2', 'Agent with tools'), (3, 'i-split', 'Lecture 3', 'The split'),
            (4, 'i-hand', 'Lecture 4', 'Stop and ask'), (5, 'i-eval', 'Lecture 5', 'Ten scored runs'), (6, 'i-cal', 'Lecture 6', 'On a schedule')]

# the dates: t = IST time the day's deadline falls, g = what done means (keys are saved ticks), m = the parts it uses
EV = [
    {'t': '2026-12-22T09:00:00+05:30', 'nm': 'Problems out', 'lb': 'Start', 'tm': 'Tue 22 Dec', 'day': 'Tue 22 Dec 2026',
     'g': {'11': 'Read all five briefs', '12': 'Tried one case by hand', '13': 'Wrote one guess that can fail'}, 'pf': 'Your notes from one brief'},
    {'t': '2027-01-07T23:59:00+05:30', 'nm': 'Own problem', 'lb': 'Only if you bring your own', 'tm': 'Thu 7 Jan', 'day': 'Thu 7 Jan 2027',
     'g': {'21': 'One person who has the problem, named', '22': 'The problem in one line', '23': 'The number that would move'}, 'pf': 'Your problem on one page'},
    {'t': '2027-01-14T23:59:00+05:30', 'nm': 'Locked', 'lb': 'For everyone', 'tm': 'Thu 14 Jan', 'day': 'Thu 14 Jan 2027', 'm': '1',
     'g': {'31': 'One problem chosen', '32': 'Hypothesis written, all seven parts', '33': 'Five people to talk to, named'}, 'pf': 'Your hypothesis'},
    {'t': '2027-01-15T21:00:00+05:30', 'nm': 'Hackathon', 'lb': '72 hours, on your capstone', 'tm': 'Fri 15 Jan', 'day': 'Fri 15 Jan, 9 PM to Mon 18 Jan, 9 PM IST', 'm': '1 2',
     'g': {'41': 'Ten cases done by hand, timed', '42': 'Twenty test cases, answers written first', '43': 'A first agent runs on one case'}, 'pf': 'Hand-ins 1 and 2'},
    {'t': '2027-01-19T09:00:00+05:30', 'nm': 'Build', 'lb': 'No lectures', 'tm': 'From 19 Jan', 'day': 'Tue 19 Jan to Sat 20 Feb 2027', 'm': '3 4 5 6',
     'g': {'51': 'The split written down', '52': 'It stops and asks before the one action', '53': 'Ten runs scored, one thing fixed', '54': 'Two weeks of use by someone who is not you'}, 'pf': 'Hand-ins 3 to 6'},
    {'t': '2027-02-21T23:59:00+05:30', 'nm': 'Due', 'lb': 'Capstone due', 'tm': 'Sun 21 Feb', 'day': 'Sun 21 Feb 2027',
     'g': {'61': 'All seven hand-ins', '62': 'The number, before and after', '63': 'One case it got wrong, kept in'}, 'pf': 'Your submission'},
    {'t': '2027-03-07T09:00:00+05:30', 'nm': 'Demo Day', 'lb': 'Graduation', 'tm': 'Sun 7 Mar', 'day': 'Sun 7 Mar 2027, Bangalore',
     'one': 'In person, in Bangalore. A five-minute talk: one live case, one case it got wrong, and the number.'},
]

HAND = [
    ('The job on one page', 'What it reads, how it checks, when it stops. Ten cases done by hand first, with the time each took.'),
    ('Twenty test cases', 'The right answer written before you build. At least five should need no action at all.'),
    ('The split', 'What a rule does, what the LLM judges, and what only a person decides.'),
    ('The stop', 'The one action it prepares and never takes without a person\'s yes.'),
    ('Ten scored runs', 'How many were right, the step that broke, and what you fixed.'),
    ('Two weeks of real use', 'On a schedule, by someone who is not you. What broke, and what you changed.'),
    ('The result and a talk', 'Before and after, next to a plain chat on the same cases. Five minutes: one live case, one it got wrong, and the number.'),
]

def sym(*ids):
    return '\n  '.join(SYMS[i] for i in ids)

def prob(p):
    slug, ic, title, line, who, num = p
    return '''    <details class="prob" name="prob">
      <summary><span class="pi"><svg class="ic"><use href="#%s"/></svg></span><div><h3>%s</h3><p>%s</p></div><svg class="ic chev"><use href="#i-chev"/></svg></summary>
      <div class="body"><dl><dt>Who has it</dt><dd>%s</dd><dt>The number</dt><dd>%s</dd></dl><div class="acts"><a href="%s%s">Read the brief</a></div></div>
    </details>''' % (ic, title, line, who, num, B, slug)

EXTRA = '''
/* capstone: six parts on the rail where the hackathon has five moves; the hand-in list; the briefs as a plain list */
.moves{grid-template-columns:repeat(6,1fr)}
.moves::before{left:8.33%;right:8.33%}
.mvcap .nolink{display:inline-block;margin-top:10px;font:500 12px var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}
.nd{width:104px}
#own{padding:0}
.own{margin:0;padding:0 0 0 18px;font:400 14px/1.65 var(--mono);color:var(--ink2)}
.own li{padding:2px 0}
.blist{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px}
@media (max-width:860px){#own{padding:0}}
@media (max-width:720px){.moves{grid-template-columns:1fr}.moves::before{left:27px;right:auto}}
'''

JS = r'''
(function(){
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  var EV=__EV__, MV=__MV__;
  EV.forEach(function(e){e.at=Date.parse(e.t)});
  var START=EV[0].at, DUE=EV[5].at, LAST=EV.length-1;

  var ticks={};try{ticks=JSON.parse(get('c8cap-ticks')||'{}')}catch(e){}
  var track=document.getElementById('track'), det=document.getElementById('det');
  /* seven dates, evenly spaced: three of them fall inside one week, so a line drawn to scale would stack them */
  var nds=EV.map(function(e,i){
    var b=document.createElement('button');b.type='button';b.className='nd';b.setAttribute('role','tab');b.style.left=(i/LAST*100)+'%';
    b.innerHTML='<span class="nm">'+e.nm+'</span><span class="dt"></span><span class="tm">'+e.tm+'</span>';
    b.addEventListener('click',function(){show(i)});track.appendChild(b);return b});
  function show(i){
    var e=EV[i];
    nds.forEach(function(b,j){b.setAttribute('aria-selected',j===i)});
    var ms=e.m?e.m.split(' '):[];
    var mv=ms.length?'<span class="mvchip brk">'+(ms.length>1?'Parts '+ms[0]+' to '+ms[ms.length-1]:'Part '+ms[0]+', '+MV[ms[0]][0])+'</span>':'';
    var right=e.g?'<p>Done means</p><ul class="gr">'+Object.keys(e.g).map(function(k){return '<li><label><input type="checkbox" data-k="'+k+'"'+(ticks[k]?' checked':'')+'><span>'+e.g[k]+'</span></label></li>'}).join('')+'</ul><span class="pf brk"><svg class="ic"><use href="#i-clip"/></svg>You have: '+e.pf+'</span>':'<p class="one">'+e.one+'</p>';
    det.innerHTML='<div class="l"><p>'+e.lb+'</p><h3>'+e.nm+'</h3><p>'+e.day+'</p>'+mv+'</div><div class="r">'+right+'</div>';
  }
  det.addEventListener('change',function(x){var b=x.target;if(!b.dataset.k)return;ticks[b.dataset.k]=b.checked;set('c8cap-ticks',JSON.stringify(ticks))});

  /* a part shows its line and rings the dates it lands in */
  var mvs=$$('.mv'), cap=document.getElementById('mvcap');
  function pick(m){
    mvs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)});
    var x=MV[m];cap.innerHTML='<p class="cn">'+x[0]+'</p><p>'+x[1]+'</p>'+(x[2]?'<a href="'+x[2]+'">'+x[3]+'</a>':'<span class="nolink">'+x[3]+'</span>');
    nds.forEach(function(b,j){b.classList.toggle('hl',(' '+(EV[j].m||'')+' ').indexOf(' '+m+' ')>-1)});
  }
  mvs.forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.m)})});
  pick('1');

  /* the clock: a ring from the day the problems came out to the day the capstone is due, a tick per date */
  var NS='http://www.w3.org/2000/svg', C=2*Math.PI*104, arc=document.getElementById('arc'), g=document.getElementById('ticks');
  arc.style.strokeDasharray=C;
  var tks=EV.slice(1,6).map(function(e){var a=(e.at-START)/(DUE-START)*2*Math.PI-Math.PI/2,c=document.createElementNS(NS,'circle');c.setAttribute('cx',120+104*Math.cos(a));c.setAttribute('cy',120+104*Math.sin(a));c.setAttribute('r',e.at===DUE?9:7);c.setAttribute('class','tk');g.appendChild(c);return c});
  var lab=document.getElementById('clab'), num=document.getElementById('cnum'), ccap=document.getElementById('ccap');
  function pad(n){return (n<10?'0':'')+n}
  function digits(ms){var s=Math.max(0,Math.floor(ms/1e3)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);s%=60;
    var u=d?[[d,'days'],[pad(h),'hrs'],[pad(m),'min']]:[[pad(h),'hrs'],[pad(m),'min'],[pad(s),'sec']];
    return u.map(function(x){return '<span><b>'+x[0]+'</b><i>'+x[1]+'</i></span>'}).join('')}
  var first=true;
  function tick(){
    var now=Date.now(), n=-1;
    EV.forEach(function(e,i){nds[i].classList.toggle('past',e.at<=now);if(n<0&&e.at>now)n=i});
    nds.forEach(function(b,i){b.classList.toggle('next',i===n)});
    tks.forEach(function(c,i){c.classList.toggle('done',EV[i+1].at<=now);c.classList.toggle('nx',i+1===n)});
    arc.style.strokeDashoffset=C*(1-Math.min(1,Math.max(0,(now-START)/(DUE-START))));
    /* the line under the dates fills to the last date passed, then part of the way to the next */
    var k=n<0?LAST:n-1, f=k<0?0:(k+(n<0?0:(now-EV[k].at)/(EV[n].at-EV[k].at)))/LAST;
    document.getElementById('fill').style.width=(Math.min(1,Math.max(0,f))*100)+'%';
    if(n>=0){lab.textContent=EV[n].nm+' in';num.innerHTML=digits(EV[n].at-now);ccap.textContent=EV[n].tm}
    else{lab.textContent='Cohort 8';num.innerHTML='<span><b>Done</b><i>graduated</i></span>';ccap.textContent='7 Mar 2027'}
    if(first){first=false;show(n<0?LAST:n)}
  }
  tick(); setInterval(tick,1000);

  /* the glyph field behind the clock, as on 100xengineers.com */
  var G='$%1X#+-0', rows=[], q=7;
  for(var r=0;r<40;r++){var l='';for(var c=0;c<40;c++)q=(Math.imul(q,1103515245)+12345)>>>0,l+=G[(q>>>16)%G.length];rows.push(l)}
  $$('.glyph').forEach(function(g){g.textContent=rows.join('\n')});

  /* the dates: hover or focus shows them, a tap pins them */
  var wb=document.querySelector('.when');
  wb.addEventListener('click',function(){wb.setAttribute('aria-expanded',wb.getAttribute('aria-expanded')!=='true')});
  document.addEventListener('click',function(e){if(!wb.contains(e.target))wb.setAttribute('aria-expanded','false')});
})();
'''

brief_links = ''.join('<li><a href="%s%s">%s</a></li>' % (B, p[0], p[2]) for p in PROBS)

PAGE = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Capstone | 100xEngineers</title>
<meta name="description" content="Cohort 8 capstone. Raise one agent for one real problem. Five problems to pick from, the six parts it uses, the dates to Demo Day and what you hand in.">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/c8/docs.css">
<script src="/c8/docs.js"></script>
''' + STYLE.replace('</style>', EXTRA + '</style>') + '''
<script src="/analytics.js" defer></script>
</head>
<body data-page="capstone">
<header class="top"><div class="in">
  <a class="brand" href="/#cap">100x<b>·</b><span>C8 Capstone</span></a>
  <nav aria-label="Capstone sections"><a href="#problems">Problems</a><a href="#parts">Six parts</a><a href="#timeline">Dates</a><a href="#handin">Hand in</a><a href="#rules">Rules</a><a href="#own">Your own</a></nav>
  <button id="theme" class="tbtn" type="button" aria-label="Toggle dark mode"></button>
</div></header>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  ''' + sym('i-cal', 'i-eval', 'i-ask', 'i-chev', 'i-hand', 'i-list', 'i-split', 'i-db', 'i-eye', 'i-clip') + '''
</svg>

<main class="hk">

<section class="hero">
  <div class="hl">
    <h1>Raise <span>one agent</span> for <span>one real</span> problem.</h1>
    <p class="dek"><b>You pass when someone who is not you uses it for two weeks.</b></p>
    <div class="facts">
      <button class="fact when" type="button" aria-expanded="false" aria-describedby="whentip"><small>Capstone</small><b><svg class="ic"><use href="#i-cal"/></svg>22 Dec to 21 Feb</b>
        <span class="tip" id="whentip" role="tooltip">Problems out <b>Tue 22 Dec</b><br>Problem locked <b>Thu 14 Jan</b><br>Capstone due <b>Sun 21 Feb</b></span></button>
      <a class="fact" href="/c8/calendar/" title="Open the calendar"><small>Demo Day</small><b>Sun 7 Mar, Bangalore</b></a>
    </div>
  </div>
  <div class="panel">
    <pre class="glyph" id="glyph" aria-hidden="true"></pre>
    <div class="dial" role="timer" aria-live="off" aria-label="Capstone clock">
      <svg viewBox="0 0 240 240" aria-hidden="true"><circle class="bk" cx="120" cy="120" r="116"/><circle class="rim" cx="120" cy="120" r="104"/><circle class="arc" id="arc" cx="120" cy="120" r="104"/><g id="ticks"></g></svg>
      <div class="face"><p class="lab" id="clab"></p><div class="num" id="cnum"></div><p class="cap" id="ccap"></p></div>
    </div>
  </div>
</section>

<section class="sec" id="problems">
  <h2>Pick one <span>problem</span></h2>
  <p class="sub">Five problems that real people have. Lock one by Thu 14 Jan, or bring your own by Thu 7 Jan.</p>
  <div class="probs">
''' + '\n'.join(prob(p) for p in PROBS) + '''
  </div>
  <p class="foot">Each brief asks more than it tells. <b>Guess first, test the guess by hand, then build.</b> I will show the best work on each problem to people who have it. That gets you a conversation. It is not a promise of a job.</p>
</section>

<section class="sec" id="parts">
  <h2>Six <span>parts</span>, one agent</h2>
  <p class="sub">Your capstone uses all six parts of Module 3, in the order of the lectures.</p>
  <ol class="moves">
''' + '\n'.join('    <li><button class="mv" type="button" data-m="%d" aria-pressed="%s"><span class="o"><svg class="ic"><use href="#%s"/></svg></span><span class="t"><small>%s</small>%s</span></button></li>' % (m, 'true' if m == 1 else 'false', ic, sm, nm) for m, ic, sm, nm in PART_BTN) + '''
  </ol>
  <div class="mvcap" id="mvcap" aria-live="polite"></div>
</section>

<section class="sec" id="timeline">
  <h2>Nine weeks, <span>seven dates</span></h2>
  <p class="sub">Each one shows what done looks like. Your ticks stay in this browser.</p>
  <div class="track" id="track" role="tablist" aria-label="Dates"><span class="fill" id="fill"></span></div>
  <div class="det" id="det" role="tabpanel"></div>
  <p class="foot">Every date, with the lectures, is on the <a href="/c8/calendar/">calendar</a>.</p>
</section>

<section class="sec" id="handin">
  <h2>What you <span>hand in</span></h2>
  <div class="charter brk">
    <p class="pre">The same seven things for every problem. The first two can be done by the end of the hackathon. The sixth is what makes it a capstone.</p>
    <ol class="rules">
''' + '\n'.join('    <li><span class="art">%d.</span><b>%s</b><p>%s</p></li>' % (i + 1, a, b) for i, (a, b) in enumerate(HAND)) + '''
    </ol>
  </div>
</section>

<section class="sec" id="rules">
  <h2>The <span>rule book</span></h2>
  <div class="charter brk">
    <p class="pre">Six rules for every capstone, on both tracks.</p>
    <ol class="rules">
    <li><span class="art">1.</span><b>One problem</b><p>You lock one problem by Thu 14 Jan, and it does not change after that.</p></li>
    <li><span class="art">2.</span><b>By hand first</b><p>You do ten cases yourself before you build anything, and you time each one.</p></li>
    <li><span class="art">3.</span><b>Real people</b><p>Someone who is not you uses it for two weeks. Every note and number is real.</p></li>
    <li><span class="art">4.</span><b>A person's yes</b><p>Your agent prepares the action that cannot be undone. A person takes it.</p></li>
    <li><span class="art">5.</span><b>Consent</b><p>You ask before you use anyone's data, and you hide names in everything you post.</p></li>
    <li><span class="art">6.</span><b>No paid tool</b><p>You may use any AI tool. None of the five problems needs one you pay for.</p></li>
    </ol>
  </div>
</section>

<section class="sec" id="own">
  <div class="two">
    <div class="box dark"><pre class="glyph" aria-hidden="true"></pre>
      <h2>Due <span>Sun 21 Feb</span></h2>
      <ul class="three"><li>Seven hand-ins</li><li>Two weeks of real use</li><li>A five-minute talk</li></ul>
      <p>Then we review every project.</p>
      <span class="gate">Demo Day, Sun 7 Mar, Bangalore</span>
    </div>
    <div class="box">
      <h2>Bring your <span>own</span></h2>
      <p>A problem of your own is welcome. It is due <b>Thu 7 Jan</b>, and it needs:</p>
      <ul class="own"><li>One person who has it, named, who is not you.</li><li>The problem in one line.</li><li>A number that would move.</li><li>A use for all six parts.</li></ul>
      <p style="margin-top:14px">The five briefs:</p>
      <ul class="own blist">''' + brief_links + '''</ul>
    </div>
  </div>
</section>

</main>
<script>''' + JS.replace('__EV__', json.dumps(EV)).replace('__MV__', json.dumps({str(k): v for k, v in PARTS.items()})) + '''</script>
</body>
</html>
'''

assert '—' not in PAGE, 'em dash'
with open(os.path.join(ROOT, 'c8', 'module-3', 'capstone', 'index.html'), 'w') as f:
    f.write(PAGE)
print('wrote index', len(PAGE))
