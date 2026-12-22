#!/usr/bin/env python3
"""Builds the self-check for a capstone problem of your own, c8/module-3/capstone/self-check.html.
   Run: python3 _plan/capstone/gen_selfcheck.py
   Source: Siddhant's Claude Doc "C8 custom capstone self-check" (22 Dec 2026). The checks, the colours, the four
   endings, the made-up example and the dates are his. The page only joins his tables: for each check, the colour
   you are at, how to run it, and the box you send.
   A green with an empty box counts as yellow, because "a yes does not count".
   Dates must agree with c8/calendar/dates.js."""
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
B = '/c8/module-3/capstone/'
L9 = '/c8/module-2/lecture-09-llms-from-first-principles/practice-set'
A2 = '/c8/module-2/lecture-16-deriving-harness-engineering/card'

# name, question, green, yellow, red, ending on red, what that red means, how to run it, what to write, made-up example
CHECKS = [
    ('Seen', 'Did I see this happen in my own work or life?',
     'I can name the day, the person and what went wrong. There is no product in my sentence.',
     'I know it happens, but have not watched it this month. Or I keep describing what I want to build.',
     'I read about it, or picked it because it sounds good.',
     'drop', 'It is not your problem yet.',
     '<p>If you have no problem yet, look in your own files first: your <a href="' + L9 + '">Verify Your Own Job sheet</a> from Lecture 9, and from <a href="' + A2 + '">Assignment 2</a> your gaps.md and your list of things only a human can judge.</p>',
     'On [day], [who] did [job]. It took [time]. [What went wrong.]',
     'On 3 December our site coordinator read 90 WhatsApp messages from four sites and wrote the client\'s daily report. It took 70 minutes. One message about late tiles never reached the report, and the client found out on a visit.'),
    ('One job', 'Is it one kind of person doing one job?',
     'One kind of person, one job they repeat, and someone I can message this week.',
     'One kind of person, but two or three jobs.',
     '"Creators", "small businesses", or an operating system for anything.',
     'narrow', 'Pick one person and one job.',
     '',
     '[Kind of person] doing [one job]. This week I can message [who].',
     'Coordinators at small interiors firms, writing the daily site report. I sit next to one.'),
    ('Unsolved', 'Do today\'s tools get it wrong?',
     'I gave a chat assistant five real cases, with a skill and a connector. It fails the same way more than once, and the failure matters.',
     'I tried one or two cases, or a single prompt.',
     'It already gets them right.',
     'drop', 'It is already solved.',
     '<p>Give five real cases to Claude, ChatGPT or Codex, with the skill and connector you would set up anyway. Beside each one, write right or wrong, and why.</p><p>Using these tools inside your capstone is fine. Rebuilding what they already do well is not. In C7, four of the six pitches we turned down stopped here.</p>',
     'I gave [tool] five real cases. It got [n] right. It keeps failing when [what].',
     'I gave Claude five evenings of messages and a skill for the report format. The writing was good. It missed 4 of 11 delays, each time because nobody used the word "delay". One message said "tiles kal dekhte hain".'),
    ('Checkable', 'Can someone tell a right answer from a wrong one?',
     'I have a rule, or a judgment I wrote down. Two people who know the job mark the same answers and mostly agree.',
     'Only I have marked answers so far.',
     '"Right" depends on how each person feels.',
     'narrow', 'Keep the part you can mark.',
     '<p>Take five answers, some good and some poor. Mark them. Then ask someone who does the job to mark them without seeing yours. Where you disagree, write down the rule each of you used.</p><p>"A great experience" can\'t be marked until you do this.</p>',
     'An answer is right when [rule or written judgment]. [Who] can mark it.',
     'A delay is real if a message moves a date in the site schedule. The coordinator and I marked the same five evenings separately and agreed on 10 of 11.'),
    ('Counted', 'What is the number today, and when would I stop?',
     'I have today\'s number, timed or taken from records. I have the number I want, and the result that would make me stop.',
     'I guessed the number, or I have no stopping point.',
     'I have an adjective: faster, easier, better.',
     'narrow', 'Find a job you can count.',
     '<p>Time the job with a clock on three different days. Then finish this sentence before you test anything: "I stop if …". Writing it first keeps you honest when the result comes in.</p>',
     'Today [number]. Target [number]. I stop if [result].',
     'Today 70 minutes, and 2 delays missed last month. Target 20 minutes, and none missed. I stop if it still misses more than 1 delay in 10 after ten evenings.'),
    ('Shared', 'Do other people have it too?',
     'Five people told me what they did about it last time. Or one of them already uses my by-hand version every week.',
     'Fewer than five, or they only said "nice idea".',
     'I asked, and nobody has ever tried to fix it.',
     'drop', 'Nobody else needs it.',
     '<p><b>Who counts:</b> not friends, family or cohort-mates. If you are building for your own team, colleagues who do the job count. At least one of the five must be able to say yes to using it.</p><p><b>Ask about last time, not about your idea.</b> When did this last happen? What did you do? What did it cost you? What have you already tried?</p><p>Then give them the best answer from check 3 and ask them to use it. If they are happy with it, check 3 is red. People who have never seen today\'s tools say yes to anything that fixes an annoyance.</p>',
     'Five people, their role, and what each did about it last time.',
     'Five coordinators at other firms. Four keep a second list in Excel because reports miss things. One asked me to do hers this week.'),
    ('By hand', 'Have I done it once without building an app?',
     'One real case, done for one real person, who used the result.',
     'Done, but on made-up input, or nobody used it.',
     'I tried, and could not get from the input to the result.',
     'narrow', 'Keep the part you can do.',
     '<p>Do the job for one person. Write down what came in, each step you took, what you gave back and how long it took. Use any AI tool you like, but build no app.</p><p>That page is your process. If you can\'t write it, what you don\'t know is the real problem.</p>',
     'I did it for [who]. Steps, time taken, and what they did with it.',
     'I wrote three evenings for her: read, compare with the schedule, list delays, write. About 50 minutes each. She sent two unchanged and fixed one date in the third.'),
    ('Finishable', 'Does it fit the month?',
     'User, data and permission are in hand. A first version takes two weeks, then someone who is not me uses it for two.',
     'One of the three is promised, not in hand.',
     'It needs data I can\'t get, or an approval that takes months.',
     'narrow', 'Cut until it fits.',
     '',
     '[Who] uses it for two weeks. Data from [where]. [Who] said yes. My riskiest guess is [guess].',
     'She uses it from 1 February. The firm\'s owner agreed in writing to share chat exports. My riskiest guess is that short site messages say enough to spot a delay.'),
]


def q(s):
    """Straight quotes in the lists above become curly ones on the page."""
    out, open_ = [], True
    intag = False
    for ch in s:
        if ch == '<':
            intag = True
        if ch == '"' and not intag:
            out.append('\u201c' if open_ else '\u201d')
            open_ = not open_
        elif ch == "'" and not intag:
            out.append('\u2019')
        else:
            out.append(ch)
        if ch == '>':
            intag = False
    return ''.join(out)


def check(i, c):
    name, ask, g, y, r, end, why, how, write, ex = c
    opt = lambda v, word, t: ('<label class="o %s"><input type="radio" name="c%d" value="%s"><span><b>%s</b> %s</span></label>' % (v, i, v, word, q(t)))
    return '''<details class="chk" id="c%d" data-n="%d" data-name="%s" data-end="%s" data-why="%s">
<summary><i class="dot" aria-hidden="true"></i><span><b>%d. %s</b><em>%s</em></span><small class="st"></small></summary>
<div class="b">
<fieldset><legend>Which is true today?</legend>
%s
%s
%s
</fieldset>
<p class="red" role="status" hidden></p>
%s<label class="w"><span>Your proof: %s</span><textarea data-k="b%d" rows="3"></textarea></label>
<details class="acc"><summary>See a made-up example</summary><div class="b"><p>%s</p></div></details>
%s</div>
</details>''' % (i, i, name, end, q(why), i, name, q(ask),
                 opt('g', 'Green.', g), opt('y', 'Yellow.', y), opt('r', 'Red.', r),
                 '<details class="acc"><summary>How to run this check</summary><div class="b">%s</div></details>\n' % q(how) if how else '',
                 q(write), i, q(ex),
                 '<p class="nx"><button type="button" class="btn ghost next">Next check</button></p>\n' if i < 8 else '<p class="nx"><a class="btn ghost" href="#s03">See your answer</a></p>\n')


def sec(n, title, body):
    return '<section class="s" id="s%02d"><h2><span class="n">%02d</span>%s</h2>\n%s\n</section>\n' % (n, n, title, body)


S1 = '<p>Checks 1 to 5 mostly need only you, so they fit the break from 25 December to 1 January. They must be green by Thu 7 Jan.</p>\n' + '\n'.join(check(i + 1, c) for i, c in enumerate(CHECKS[:5]))
S2 = '<p>These three need other people. They can still be yellow on Thu 7 Jan. They must be green by Thu 14 Jan.</p>\n' + '\n'.join(check(i + 6, c) for i, c in enumerate(CHECKS[5:]))

S3 = '''<div class="call" id="answer" aria-live="polite"><p class="kick" id="akick">Not started</p><p id="atext">Start with <a href="#c1">check 1</a>. Your answer appears here.</p></div>
<table class="dates">
  <tr><td><b>Build</b></td><td>All green. Send it.</td></tr>
  <tr><td><b>Test</b></td><td>No red, some yellow. This is not a no. Take the first yellow and run the cheapest test that could turn it green or red.</td></tr>
  <tr><td><b>Narrow</b></td><td>First red on 2, 4, 5, 7 or 8. The problem may be real, but this version is too big, too vague or out of reach. Cut it smaller and start again from check 2.</td></tr>
  <tr><td><b>Drop</b></td><td>First red on 1, 3 or 6. Good result: you saved a month. Take your next observation, or <a href="''' + B + '''#s02">one of the five problems</a>.</td></tr>
</table>
<p>Narrow is not a rejection. In C7, one pitch turned down as too broad was accepted a week later, on the condition that it picked one kind of business.</p>'''

S4 = '''<p>Nine boxes and one short video. You have written eight of the boxes above. Give each a link or a photo as proof, with names and private details hidden.</p>
<label class="w"><span>Box 9, what I will build. One line: what it does, when it runs, and where it waits for a person.</span><textarea data-k="b9" rows="3"></textarea></label>
<details class="acc"><summary>See a made-up example</summary><div class="b"><p>At 7 PM it reads the day’s messages, lists likely delays against the schedule, drafts the report, and waits for her yes before anything goes to a client.</p></div></details>
<p>Your solution comes last, in one line, on purpose. Almost every C7 pitch opened with the product.</p>
<div class="copyrow"><button class="btn" id="copy" type="button">Copy my nine boxes</button><button class="btn ghost" id="clear" type="button">Clear and check another problem</button></div>
<p><b>Then record 60 seconds of video.</b> Read boxes 1, 2, 3 and 5 aloud. If you run over, cut the problem, not the words.</p>
<table class="dates">
  <tr><td>Thu 7 Jan</td><td>Your nine boxes and your video, sent. Checks 1 to 5 are green. Checks 6, 7 and 8 can still be yellow.</td></tr>
  <tr><td>Thu 14 Jan</td><td>Locked. All eight are green, or you take one of the five problems.</td></tr>
</table>
<p>We give feedback from 2 January, so sending early leaves you time to fix a yellow. The hackathon starts on 15 January: use it to build, not to look for a problem.</p>
<p>Where to send it is still being settled. The <a href="''' + B + '''#s09">capstone page</a> will say.</p>'''

CSS = '''
body.read{--g:#17794A;--y:#8A5F00;--r:#BF3226}
:root[data-theme="dark"] body.read{--g:#57C486;--y:#E8B44D;--r:#F0796C}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) body.read{--g:#57C486;--y:#E8B44D;--r:#F0796C}}
body.read details.chk{border:0;border-top:1px solid var(--line);background:none;border-radius:0;margin:0;padding:0;scroll-margin-top:76px}
body.read details.chk:last-of-type{border-bottom:1px solid var(--line)}
body.read details.chk>summary{display:grid;grid-template-columns:16px 1fr auto;gap:0 14px;align-items:start;cursor:pointer;list-style:none;padding:16px 0;margin:0}
body.read details.chk>summary::-webkit-details-marker{display:none}
body.read details.chk>summary::before,body.read details.chk>summary::after{content:none}
body.read .chk .dot{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--ink3);margin-top:6px;box-sizing:border-box}
body.read .chk>summary b{display:block;font-weight:600}
body.read .chk>summary em{display:block;font-style:normal;color:var(--ink2)}
body.read .chk>summary .st{font-size:14px;color:var(--ink2);padding-top:3px;white-space:nowrap}
body.read .chk[data-c="g"] .dot{background:var(--g);border-color:var(--g)}
body.read .chk[data-c="p"] .dot{border:3px solid var(--g)}
body.read .chk[data-c="y"] .dot{background:var(--y);border-color:var(--y)}
body.read .chk[data-c="r"] .dot{background:var(--r);border-color:var(--r)}
body.read .chk>.b{padding:0 0 18px 30px}
body.read .chk fieldset{border:0;margin:0 0 12px;padding:0;min-width:0}
body.read .chk legend{padding:0;margin:0 0 6px;color:var(--ink2);font-size:15.5px}
body.read .chk .o{display:grid;grid-template-columns:20px 1fr;gap:0 12px;align-items:start;padding:11px 14px;margin:0 0 8px;border:1px solid var(--line);border-radius:10px;cursor:pointer;line-height:1.5}
body.read .chk .o:hover{border-color:var(--line2)}
body.read .chk .o input{width:18px;height:18px;margin:3px 0 0}
body.read .chk .o.g{--k:var(--g)}body.read .chk .o.y{--k:var(--y)}body.read .chk .o.r{--k:var(--r)}
body.read .chk .o input{accent-color:var(--k)}
body.read .chk .o b{font-weight:600;color:var(--k)}
body.read .chk .o:has(input:checked){border-color:var(--k);box-shadow:inset 0 0 0 1px var(--k)}
body.read .chk .o:focus-within{outline:2px solid var(--coral);outline-offset:2px}
body.read .chk .red{border-left:3px solid var(--r);padding:2px 0 2px 14px;margin:14px 0}
body.read .chk .red[hidden]{display:none}
body.read .chk .nx{margin:14px 0 0}
body.read .chk[data-c="r"] .nx{display:none}
body.read .copyrow{margin-bottom:1.4em}
body.read #answer.done{box-shadow:inset 3px 0 0 var(--k,var(--line2))}
@media (max-width:640px){body.read .chk>.b{padding-left:0}}
'''

JS = r'''
(function(){
  var K='capstone-self-check:', $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var get=function(k){try{return localStorage.getItem(K+k)||''}catch(e){return ''}}, set=function(k,v){try{v?localStorage.setItem(K+k,v):localStorage.removeItem(K+k)}catch(e){}};
  var checks=$$('.chk'), boxes=$$('textarea[data-k]');
  var WORD={g:'Green',y:'Yellow',r:'Red',p:'Add proof'}, END={drop:'Drop',narrow:'Narrow'};
  var NEXT={drop:'Good result: you saved a month. Take your next observation, or <a href="/c8/module-3/capstone/#s02">one of the five problems</a>.',narrow:'The problem may be real. Cut it smaller and start again from <a href="#c2">check 2</a>.'};
  /* g, y, r, or p: green picked, but nothing written to show for it */
  function state(d){var r=$('input:checked',d);if(!r)return '';return r.value==='g'&&!$('textarea',d).value.trim()?'p':r.value}
  function link(d){return '<a href="#'+d.id+'">check '+d.dataset.n+', '+d.dataset.name+'</a>'}
  function answer(){
    var s=checks.map(state), n=s.filter(Boolean).length, i=s.indexOf('r'), d;
    if(i>=0){d=checks[i];return {t:END[d.dataset.end],c:'r',h:'Your first red is '+link(d)+'. '+d.dataset.why+' '+NEXT[d.dataset.end]}}
    var five=s.slice(0,5).every(function(x){return x==='g'}), ok=five?' Checks 1 to 5 are green, so you can already send this.':'';
    if(!n)return {t:'Not started',h:'Start with <a href="#c1">check 1</a>. Your answer appears here.'};
    if(n<8)return {t:n+' of 8 checked',h:'No red so far. Next is '+link(checks[s.indexOf('')])+'.'+ok};
    i=s.findIndex(function(x){return x!=='g'});
    if(i<0)return {t:'Build',c:'g',h:'All eight are green. Send it. You are ready.'};
    d=checks[i];
    return {t:'Test',c:'y',h:(s[i]==='p'?'You marked '+link(d)+' green, with nothing to show yet. Write its proof.':'This is not a no. Take '+link(d)+', and run the cheapest test that could turn it green or red.')+ok};
  }
  function draw(){
    checks.forEach(function(d){
      var c=state(d), p=$('.red',d);
      if(c)d.dataset.c=c;else delete d.dataset.c;
      $('.st',d).textContent=WORD[c]||'';
      p.hidden=c!=='r';
      p.innerHTML=c==='r'?'<b>Stop here: '+END[d.dataset.end].toLowerCase()+'.</b> '+d.dataset.why+' '+(d.id==='c2'?'The problem may be real. Cut it smaller, then answer this check again.':NEXT[d.dataset.end]):'';
    });
    var a=answer(), box=$('#answer');
    $('#akick').textContent=a.c?'Your answer: '+a.t:a.t; $('#atext').innerHTML=a.h;
    box.classList.toggle('done',!!a.c); box.style.setProperty('--k',a.c?'var(--'+a.c+')':'');
  }
  function open(d,go){checks.forEach(function(x){x.open=x===d});if(go){d.scrollIntoView({block:'start'});$('summary',d).focus({preventScroll:true})}}
  function start(){open(checks.filter(function(d){return state(d)!=='g'})[0]||checks[0])}
  checks.forEach(function(d,i){
    var v=get('c'+d.dataset.n), r=v&&$('input[value="'+v+'"]',d); if(r)r.checked=true;
    $$('input',d).forEach(function(x){x.addEventListener('change',function(){set('c'+d.dataset.n,x.value);draw()})});
    var b=$('.next',d); if(b)b.addEventListener('click',function(){open(checks[i+1],true)});
  });
  boxes.forEach(function(t){t.value=get(t.dataset.k);t.addEventListener('input',function(){set(t.dataset.k,t.value);draw()})});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#c"]');if(!a)return;var d=$(a.getAttribute('href'));if(d&&d.classList.contains('chk')){e.preventDefault();open(d,true)}});
  $('#copy').addEventListener('click',function(){
    var b=this, out=['My own capstone problem: self-check','Answer: '+answer().t,''];
    checks.forEach(function(d){out.push(d.dataset.n+'. '+d.dataset.name+' ('+(WORD[state(d)]||'Not checked').toLowerCase()+')',$('textarea',d).value.trim()||'(not written yet)','')});
    out.push('9. What I will build',$('textarea[data-k="b9"]').value.trim()||'(not written yet)');
    var s=out.join('\n');
    function done(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy my nine boxes'},1600)}
    function old(){var a=document.createElement('textarea');a.value=s;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove();done()}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(done,old);else old();
  });
  var sure=0;
  $('#clear').addEventListener('click',function(){
    var b=this, t='Clear and check another problem';
    if(!sure){b.textContent='Press again to clear all nine boxes';sure=setTimeout(function(){sure=0;b.textContent=t},4000);return}
    clearTimeout(sure);sure=0;b.textContent=t;
    $$('.chk input').forEach(function(x){x.checked=false;set(x.name,'')});
    boxes.forEach(function(x){x.value='';set(x.dataset.k,'')});
    draw();open(checks[0],true);
  });
  draw();
  var h=/^#c[1-8]$/.test(location.hash)&&$(location.hash); if(h)open(h,true);else start();
})();
'''

PAGE = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Self-check for your own capstone problem | 100xEngineers</title>
<meta name="description" content="Bringing your own problem to the Cohort 8 capstone? Eight checks that tell you whether to build it, test it, narrow it or drop it.">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/c8/docs.css">
<link rel="stylesheet" href="/c8/module-3/capstone/brief.css">
<style>''' + CSS + '''</style>
<script src="/c8/docs.js"></script>
<script src="/analytics.js" defer></script>
</head>
<body data-page="capstone-self-check" class="read">
<header class="top"><div class="in">
  <a class="brand" href="/c8/module-3/capstone/">100x<b>·</b><span>C8 Capstone</span></a>
  <nav aria-label="This page"><a href="#s01">Checks</a><a href="#s03">Answer</a><a href="#s04">Send</a></nav>
  <button id="theme" class="tbtn" type="button" aria-label="Toggle dark mode"></button>
</div></header>
<div class="wrap">
  <main>
<details class="mtoc"><summary>Contents</summary><div class="l" id="mtoc"></div></details>
<div class="hero">
  <p class="kick">Cohort 8 · Capstone · Your own problem</p>
  <h1>Can your own problem carry a capstone?</h1>
  <p class="dek">Proof before product. Do not automate what you cannot do by hand.</p>
</div>
<p>Eight checks. Go in order, pick what is true today, and stop at the first red. We mark your submission with the same checks.</p>
<div class="call"><p class="kick">What passes a check</p><p>Something another person can look at. A “yes” does not count, so a green with no proof stays open.</p></div>
<p>What you write stays in this browser.</p>
''' + sec(1, 'On Your Own', S1) \
    + sec(2, 'With Others', S2) \
    + sec(3, 'Your Answer', S3) \
    + sec(4, 'What You Send Us', S4) + '''<nav class="goon" aria-label="Go on"><h2>Go on</h2><ul>
  <li><a href="/c8/module-3/capstone/">The capstone: the five problems, the dates and what you hand in</a></li>
  <li><a href="/c8/calendar/">The calendar, to Demo Day</a></li>
  <li><a href="/">Curriculum map</a></li>
</ul></nav>
  </main>
</div>
<footer><div class="wrap"><span>100xEngineers · Cohort 8 · Capstone · Your own problem</span><a href="/">Curriculum map</a></div></footer>
<script>''' + JS + '''</script>
</body>
</html>
'''

assert '\u2014' not in PAGE, 'em dash'
with open(os.path.join(ROOT, 'c8', 'module-3', 'capstone', 'self-check.html'), 'w') as f:
    f.write(PAGE)
print('wrote self-check', len(PAGE))
