#!/usr/bin/env python3
"""Builds the capstone overview page, c8/module-3/capstone/index.html.
   Run: python3 _plan/capstone/gen_index.py
   A reading page, in the same quiet layout as the five briefs. It is written as the questions a learner
   has on opening it, in the order they have them: why this counts, what the problems are, can I do this,
   what will I have, what do I do this week, when, the rules, a problem of my own. The questions sit at the
   end, closed, one line each. A link to one (#q-...) opens it.
   The North Star shares come from reading the 204 statements in cohort-8-north-stars.csv (22 Dec 2026), sorted by hand into four groups: rough shares only, nobody's words. "111 had never coded" is from the Launch Pad form.
   Dates must agree with c8/calendar/dates.js. No partner names except PropAI (its story is public), no 100x fees or sales figures. Only problem 3 is 100x's own."""
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
B = '/c8/module-3/capstone/'
L1 = '/c8/module-3/lecture-01-write-any-job-as-a-loop/notes'
L2 = '/c8/module-3/lecture-02-build-a-small-agent/build'
FILES = '/c8/module-2/lecture-16-deriving-harness-engineering/card'
CAL = '/c8/calendar/'

# slug, title, the scene in two lines, whose problem, what you can show at the end, who it suits
PROBS = [
    ('application-claims', 'Which claims in this application can a judge trust?',
     'An award gets hundreds of applications. Every one says the applicant is exceptional. Some of it is true, and a small team has to find out which part.',
     'A team that runs a yearly award for business leaders. The same work is done by anyone who screens job, grant, scholarship or vendor applications.',
     'How many problems your agent caught, how many honest claims it wrongly flagged, and the minutes saved on each application.',
     'You have hired, audited, reviewed or approved anything, and you know what a claim that does not add up looks like.'),
    ('after-the-reel', 'After this reel, what should the student do next?',
     'A chapter becomes ten short reels. A student watches all ten in six minutes. Nobody knows what they learned, or what they should see next.',
     'A school publisher that is thinking about its learning app. The same idea fits any short lesson, for children or adults.',
     'How often your agent picks the next step a teacher would pick, and whether students remember more the next day.',
     'You teach, train, coach or make content, and you can tell when someone has understood and when they are repeating.'),
    ('hand-to-ai-first', 'What should this team hand to AI first?',
     'A company books two days of AI training. Three weeks later everyone has a certificate, and the work is the same.',
     '100x has this problem with every company that asks us for training. Your own team at work has it too, and you can do this capstone there.',
     'One task your team really does, with the hours and the errors before and after, and how many people still use it two weeks later.',
     'You work in a team and want to be the person it turns to for AI. This is that job, done once, with a number at the end.'),
    ('who-to-call', 'Who should we call today, and who should we leave alone?',
     '900 people have asked about what you sell. One person has two hours for calls today. They start at the top of the sheet.',
     'Anyone who sells: a coach, a clinic, a consultant, a small brand. We have partners who have it today. You bring your own list, or your employer\'s with a written yes.',
     'Replies or sales for every 100 people contacted, next to the old order, and how many good people it wrongly skipped.',
     'You run a business, freelance or sell, and you have a list of people you have not followed up with.'),
    ('lost-in-the-group', 'The search works. What would make a broker use it every day?',
     'PropAI built a search over the WhatsApp groups that property brokers live in. It works, and the code is open. Very few brokers used it.',
     'PropAI, started by a Mumbai property broker. You start from its code and solve the part it did not. Car dealers, builders and recruiters who work from chat groups have the same problem.',
     'How many days out of fourteen a broker acted on it without a reminder, the calls they made from it, and how that compares with the search alone.',
     'You know a trade that runs on WhatsApp groups, such as property, cars, hiring or wholesale, or you like finding out why people do not use a thing that works.'),
]


def card(i, p):
    slug, title, scene, who, show, fit = p
    return '''<article class="pc" id="p%d">
  <p class="kick">Problem %d</p>
  <h3><a href="%s%s">%s</a></h3>
  <p>%s</p>
  <dl>
    <div><dt>Whose problem it is</dt><dd>%s</dd></div>
    <div><dt>What you will be able to show</dt><dd>%s</dd></div>
    <div><dt>A good fit if</dt><dd>%s</dd></div>
  </dl>
  <p class="go"><a href="%s%s">Read the brief</a></p>
</article>''' % (i, i, B, slug, title, scene, who, show, fit, B, slug)


def sec(n, title, body):
    return '<section class="s" id="s%02d"><h2><span class="n">%02d</span>%s</h2>\n%s\n</section>\n' % (n, n, title, body)


S1 = '''<p>Until now, everything had a safety net. The analyst in the lectures was made up. The hackathon problems were ours. Your first proof started from your own life.</p>
<p>The capstone is the first time the problem belongs to somebody else. At the end, a real person either uses what you built, or they do not.</p>
<p>That is also what you came here for. We went back to all 204 of your North Stars. They sound very different, but they fall into four groups of about the same size:</p>
<ul>
  <li><b>My own business, with paying clients.</b> The largest group, a little over a quarter of you.</li>
  <li><b>A product that real people use.</b> About a quarter.</li>
  <li><b>The go-to AI person where I work.</b> About a quarter.</li>
  <li><b>A new role in AI.</b> About a fifth.</li>
</ul>
<p>So a little over half of you want to build something of your own, and the rest want a better place inside a company.</p>
<p>Read your own North Star again. Then ask one question: what would make a stranger believe it?</p>
<p>A certificate says you attended. It does not say you can do the work. What a stranger believes is this: a real person used what you built, and something changed that you can count.</p>
<p>That is the one thing all your North Stars need, and it is the one thing the capstone is built to give you.</p>
<div class="scroll"><table class="ns">
  <tr><th>If your North Star is</th><th>What is missing today</th><th>What the capstone gives you</th></tr>
  <tr><td>My own business, with paying clients</td><td>You have not yet sold a result to someone who had the problem.</td><td>A real case with a real number, to show the next client.</td></tr>
  <tr><td>A product that real people use</td><td>Nobody outside your circle has used something you built for more than a day.</td><td>Someone who is not you, using it for two weeks, and a list of what broke.</td></tr>
  <tr><td>The go-to AI person where I work</td><td>Your team has seen demos. It has not seen a result.</td><td>One task from your own team, with the hours before and after.</td></tr>
  <tr><td>A new role in AI</td><td>A hiring manager cannot tell what you can do from a course name.</td><td>One page they can check: the problem, your test cases, what failed, the number.</td></tr>
</table></div>'''

S2 = '''<p>None of these is a made-up exercise. Four belong to people outside 100x. One, the third, is our own. In every one, a real person is doing this work by hand today, and it goes wrong in ways that cost them.</p>
<p>They are also open. I do not have a clean answer to any of them. That is why they are worth your two months.</p>
''' + '\n'.join(card(i + 1, p) for i, p in enumerate(PROBS)) + '''
<p>Read all five before you choose. Each brief asks you to try one case by hand before it tells you anything, so reading one is already the start of the work.</p>
<p><b>What happens to good work.</b> I will show the best work on each problem to people who have that problem. That gets you a conversation with them. It is not a promise of a job.</p>'''

S4 = '''<p>Seven things. Each one answers a question that someone who was not in the room would ask you.</p>
<div class="scroll"><table class="ns">
  <tr><th>What you hand in</th><th>What it tells a stranger</th></tr>
  <tr><td><b>1. The job on one page.</b> What it reads, how it checks, when it stops. Ten cases done by hand first, with the time each took.</td><td>You understood the work before you automated it.</td></tr>
  <tr><td><b>2. Twenty test cases,</b> with the right answer written before you build. At least five should need no action at all.</td><td>You decided what "right" means before the AI could persuade you.</td></tr>
  <tr><td><b>3. The split.</b> What a rule does, what the LLM judges, and what only a person decides.</td><td>You know what AI should not be trusted with.</td></tr>
  <tr><td><b>4. The stop.</b> The one action it prepares and never takes without a person's yes.</td><td>It cannot do damage on its own.</td></tr>
  <tr><td><b>5. Ten scored runs.</b> How many were right, the step that broke, and what you fixed.</td><td>You measure your own work, and you fix what the numbers show.</td></tr>
  <tr><td><b>6. Two weeks of real use,</b> on a schedule, by someone who is not you. What broke, and what you changed.</td><td>Someone else found it worth coming back to.</td></tr>
  <tr><td><b>7. The result and a five-minute talk.</b> Before and after, next to a plain chat on the same cases. One live case, one it got wrong, and the number.</td><td>You can explain it, including where it fails.</td></tr>
</table></div>
<p>The first two can be finished by the end of the hackathon. The sixth is what makes it a capstone and not a demo.</p>
<p>Put those seven on one page and you have what your North Star was missing: proof that a person outside this cohort can check.</p>'''

S5 = '''<p>Five steps. A free chat is the only tool you need.</p>
<ol>
  <li><b>Read all five briefs.</b> Do not choose yet.</li>
  <li><b>Pick the two that pull you.</b> In each, do the part called "Try it once, with nothing". Write your answer by hand before you open anything.</li>
  <li><b>Name one real person</b> who has the problem and whom you can reach this week. If you cannot name anyone, try the other one, or see <a href="#q-nobody">who to ask</a>.</li>
  <li><b>Talk to that person</b> before lectures start again on 2 January. Ask how they do the work today. Do not pitch anything.</li>
  <li><b>Write one guess that can fail:</b> who, what goes wrong, why, what you would change, the number, the date, and what would prove you wrong.</li>
</ol>
<p>If you do only these five by 14 January, locking your problem will take you one minute.</p>
<div class="call"><p class="kick">A message you can send for step 4</p><p>Hi [name], I am studying how people [read applications / choose who to call / find the right flat]. You do this for real, so I would like to hear about the last time it was hard. Can we talk for ten minutes on [day] or [day]? I am not selling anything.</p></div>
<p>Send it to three people, not one. If someone has not replied in two days, ask the next person.</p>'''

S6 = '''<table class="dates">
  <tr><td>Tue 22 Dec</td><td>The five problems are out.</td></tr>
  <tr><td>25 Dec to 1 Jan</td><td>Holiday. No lectures. A good week to talk to people.</td></tr>
  <tr><td>2 to 15 Jan</td><td>Lectures 3 to 6: the split, stop and ask, ten scored runs, running on a schedule.</td></tr>
  <tr><td>Thu 7 Jan</td><td>Your own problem is due, only if you are bringing one.</td></tr>
  <tr><td>Thu 14 Jan</td><td>You lock one problem. It does not change after this.</td></tr>
  <tr><td>Fri 15 to Mon 18 Jan</td><td>The 72-hour hackathon, on your capstone. 9 PM to 9 PM IST.</td></tr>
  <tr><td>19 Jan to 20 Feb</td><td>You build. No lectures. Ask for help on Discord: the mentors and the 100x team are there.</td></tr>
  <tr><td>Sun 7 Feb</td><td>Your agent is in someone's hands. Two weeks of use start here at the latest.</td></tr>
  <tr><td>Sun 21 Feb</td><td>Capstone due. Then we review every project.</td></tr>
  <tr><td>Sun 7 Mar</td><td>Demo Day and graduation, in person, in Bangalore.</td></tr>
</table>
<p>Every date, with the lectures, is on the <a href="''' + CAL + '''">calendar</a>.</p>'''

S7 = '''<ol>
  <li><b>One problem.</b> You lock it by Thu 14 Jan and it does not change.</li>
  <li><b>By hand first.</b> You do ten cases yourself, and time them, before you build anything.</li>
  <li><b>Real people, real numbers.</b> Someone who is not you uses it for two weeks. Every note and number in your hand-in is real.</li>
  <li><b>A person's yes.</b> Your agent prepares the action that cannot be undone. A person takes it.</li>
  <li><b>Consent.</b> You ask before you use anyone's data, and you take out names and personal details before anything is posted or handed in.</li>
</ol>'''

S8 = '''<p>The five above are the ones we chose and checked, and the ones whose best work we can show to people who have the problem. You may also bring a problem of your own, if it can carry a capstone.</p>
<p>Find out before you send it. The <a href="''' + B + '''self-check"><b>self-check</b></a> has eight checks, from "did I see this happen?" to "does it fit the month?". It tells you whether to build it, test it, narrow it or drop it. We mark what you send with the same eight.</p>
<table class="dates">
  <tr><td>Thu 7 Jan</td><td>Your nine boxes and a 60-second video, sent. Checks 1 to 5 are green.</td></tr>
  <tr><td>Thu 14 Jan</td><td>All eight checks are green, or you take one of the five.</td></tr>
</table>
<p>From there it is the same capstone: the same seven things to hand in, using all six parts of Module 3.</p>'''

FAQ = '''<p>Find yours, and open it.</p>
<div class="faq">
<details class="acc" id="q-nocode"><summary>I am on the no-code track.</summary><div class="b">
<p>The problems and what you hand in are the same on both tracks. The hard part of each problem is not code. It is deciding what a right answer looks like, what a rule can check, and where a person must say yes. You start from the agent you built after Lecture 2, on either track.</p>
</div></details>
<details class="acc" id="q-nontech"><summary>I am not technical.</summary><div class="b">
<p>111 of you had never written code when you joined. Look at what the problems need: someone who knows what a weak application looks like, what a stuck student looks like, what a wasted sales call looks like. That is your years of work, and it is the part an engineer does not have. The first two things you hand in need no tool at all.</p>
</div></details>
<details class="acc" id="q-missed"><summary>I missed a lot of classes.</summary><div class="b">
<p>You do not need all of them to start. You need three things, in this order:</p>
<ol>
  <li><b>Read three short sections of Lecture 1</b>, from <a href="''' + L1 + '''#s10">How will it know?</a> to "Try one, by hand". About 5 minutes.</li>
  <li><b>Read one section on the files</b> <a href="''' + FILES + '''#files">your agent reads first</a>. About 1 minute.</li>
  <li><b>Do one page:</b> <a href="''' + L2 + '''">build your agent</a>. It takes you one step at a time.</li>
</ol>
<p>Lectures 3 to 6 run from 2 to 15 January. Each one adds one part to your capstone, so come to those live.</p>
</div></details>
<details class="acc" id="q-a2"><summary>I did not hand in Assignment 2.</summary><div class="b">
<p>You can still build the capstone. For the A+ certificate, we recommend all three: Assignment 1, Assignment 2 and the capstone.</p>
</div></details>
<details class="acc" id="q-private"><summary>The data I would use is private.</summary><div class="b">
<p>Mask it first: take out everything that says who a person is. Masked data counts as real. We do not judge the data. We judge the outcome you can prove, and we do not want to see anyone's personal details.</p>
</div></details>
<details class="acc" id="q-time"><summary>I do not have much time.</summary><div class="b">
<p>Then make the problem smaller, not the standard lower. One person, one task, twenty cases. A narrow thing that one person really uses is worth more than a wide thing nobody has tried. There are no lectures from 19 January to 20 February, so those weeks are yours to build. Plan backwards from Sun 7 Feb, the last day someone can start and still use it for two weeks.</p>
</div></details>
<details class="acc" id="q-start"><summary>I do not know where to start.</summary><div class="b">
<p>Nobody does on the first day. Go to <a href="#s04">what to do this week</a>. It has five steps, and the first one is reading.</p>
</div></details>
<details class="acc" id="q-nobody"><summary>I do not know anyone who has these problems.</summary><div class="b">
<p>You are closer than you think. One idea for each:</p>
<ul>
  <li><b>Problem 1:</b> your college's placement or admissions office, or anyone who hires.</li>
  <li><b>Problem 2:</b> a teacher who taught you, and five adults who will try a chapter.</li>
  <li><b>Problem 3:</b> a relative's or friend's office, or a college club that runs events.</li>
  <li><b>Problem 4:</b> a coaching centre, clinic or shop near you.</li>
  <li><b>Problem 5:</b> the broker who found a flat for someone you know.</li>
</ul>
<p>Then send the message in <a href="#s04">what to do this week</a>.</p>
</div></details>
<details class="acc" id="q-job"><summary>I want this to lead to a job.</summary><div class="b">
<p>Then choose the problem closest to the work you want to be hired for, and treat the person who has it as your first client. What makes work worth showing is the same every time: a real user, a number that moved, and one failure you were honest about.</p>
<p>Several of you wrote "Forward Deployed Engineer" in your North Star. Look at what that job is: go to someone who has a problem, build the agent with them, and stay until they use it. That is this capstone.</p>
</div></details>
<details class="acc" id="q-own"><summary>I already have my own idea.</summary><div class="b">
<p>Good. Read the five anyway, because the bar is the same. Then put yours through the <a href="''' + B + '''self-check">self-check</a>.</p>
</div></details>
<details class="acc" id="q-tool"><summary>Do I need to pay for a tool?</summary><div class="b">
<p>No. A free chat is enough for all five problems.</p>
</div></details>
</div>'''

CSS = '''
body.read .pc{border-top:1px solid var(--line);padding:22px 0 6px;margin:0}
body.read .pc:last-of-type{border-bottom:1px solid var(--line);margin-bottom:1.6em}
body.read .pc .kick{margin:0 0 2px;color:var(--ink3)}
body.read .pc h3{font:500 1.25rem/1.3 var(--sans);letter-spacing:-.01em;margin:0 0 .5em;text-wrap:balance}
body.read .pc h3 a{color:var(--ink);text-decoration:none}
body.read .pc h3 a:hover{text-decoration:underline}
body.read .pc dl{margin:0 0 .8em}
body.read .pc dl>div{display:grid;grid-template-columns:190px 1fr;gap:4px 16px;padding:8px 0;border-top:1px solid var(--line);font-size:15.5px;line-height:1.55}
body.read .pc dt{color:var(--ink2)}
body.read .pc dd{margin:0}
body.read .pc .go{margin:0 0 1em}
body.read .pc .go a{font-weight:500}
body.read .faq{border-top:1px solid var(--line)}
body.read .faq details.acc{border-bottom:1px solid var(--line);border-radius:0;margin:0;scroll-margin-top:76px}
body.read .faq details.acc summary{padding:13px 0}
body.read .faq details.acc .b{padding:0 0 14px}
body.read table.ns{width:100%;border-collapse:collapse;font-size:15.5px;line-height:1.5;margin:.4em 0 1.4em}
body.read table.ns th{text-align:left;font-weight:500;color:var(--ink2);padding:8px 14px 8px 0;border-bottom:1px solid var(--line2);vertical-align:bottom}
body.read table.ns td{padding:10px 14px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}
body.read table.ns td:last-child,body.read table.ns th:last-child{padding-right:0}
@media (max-width:640px){
  body.read .pc dl>div{grid-template-columns:1fr}
  body.read table.ns{min-width:520px}
}
'''

PAGE = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Capstone | 100xEngineers</title>
<meta name="description" content="Cohort 8 capstone. Five real problems, one agent, one person who uses it. Why it counts for your North Star, which problem suits you, what you will have at the end and what to do this week.">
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
<body data-page="capstone" class="read">
<header class="top"><div class="in">
  <a class="brand" href="/#cap">100x<b>·</b><span>C8 Capstone</span></a>
  <nav aria-label="This page"><a href="#s02">Problems</a><a href="#s04">This week</a><a href="#s05">Dates</a><a href="#s08">Questions</a></nav>
  <button id="theme" class="tbtn" type="button" aria-label="Toggle dark mode"></button>
</div></header>
<div class="wrap">
  <main>
<details class="mtoc"><summary>Contents</summary><div class="l" id="mtoc"></div></details>
<div class="hero">
  <p class="kick">Cohort 8 · Capstone · Both tracks</p>
  <h1>One real problem. One agent. One person who uses it.</h1>
  <p class="dek">Five months of practice end here. The five problems on this page are not exercises. Each one belongs to people who have it today.</p>
</div>
<div class="call"><p class="kick">The capstone in one line</p><p>Pick one of five real problems, build one agent for it, and get someone who is not you to use it for two weeks. You lock your problem by Thu 14 Jan. Your agent is in their hands by Sun 7 Feb. The capstone is due on Sun 21 Feb.</p></div>
''' + sec(1, 'Why This Is the Part That Counts', S1) \
    + sec(2, 'The Five Problems', S2) \
    + sec(3, 'What You Will Have at the End', S4) \
    + sec(4, 'What to Do This Week', S5) \
    + sec(5, 'The Dates', S6) \
    + sec(6, 'The Rules', S7) \
    + sec(7, 'A Problem of Your Own', S8) \
    + sec(8, 'Questions', FAQ) + '''<nav class="goon" aria-label="Go on"><h2>Go on</h2><ul>
''' + ''.join('  <li><a href="%s%s">Problem %d: %s</a></li>\n' % (B, p[0], i + 1, p[1]) for i, p in enumerate(PROBS)) + '''  <li><a href="''' + CAL + '''">The calendar, to Demo Day</a></li>
  <li><a href="/">Curriculum map</a></li>
</ul></nav>
  </main>
</div>
<footer><div class="wrap"><span>100xEngineers · Cohort 8 · Capstone · Both tracks</span><a href="/">Curriculum map</a></div></footer>
<script>
/* a link to one question opens it */
(function(){function go(){var d=/^#q-[a-z0-9]+$/.test(location.hash)&&document.querySelector(location.hash);if(d){d.open=true;d.scrollIntoView({block:'start'})}}
addEventListener('hashchange',go);go()})();
</script>
</body>
</html>
'''

assert '—' not in PAGE, 'em dash'
with open(os.path.join(ROOT, 'c8', 'module-3', 'capstone', 'index.html'), 'w') as f:
    f.write(PAGE)
print('wrote index', len(PAGE))
