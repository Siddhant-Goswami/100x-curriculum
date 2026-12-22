#!/usr/bin/env python3
"""Builds the five C8 capstone problem briefs into c8/module-3/capstone/<slug>.html.
   Run: python3 _plan/capstone/gen_briefs.py
   Edit the words here, not the HTML. Each page stands alone: nothing links to it yet.
   Rules for the words: the question comes before the answer, the learner writes a guess before
   opening anything, and no page gives the solution. No 100x fees or sales figures.
   No partner names, with one exception: PropAI (problem 5), whose code and story are public.
   Problem 4 comes from partners who are not named yet. Problems 4 and 5 are not 100x's own, so do not tie them to 100x."""
import os, html

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'c8', 'module-3', 'capstone')

L1 = '/c8/module-3/lecture-01-write-any-job-as-a-loop/notes'
L2 = '/c8/module-3/lecture-02-build-a-small-agent/notes'
BUILD = '/c8/module-3/lecture-02-build-a-small-agent/build'
FIRST = '/c8/module-2/what-to-build/assignment-1'
FILES = '/c8/module-2/lecture-16-deriving-harness-engineering/card'
FRAME = '/c8/delegation-framework/'
CAL = '/c8/calendar/'


def ta(key, prompt, rows=3):
    return '<label class="w"><span>%s</span><textarea data-k="%s" rows="%d"></textarea></label>' % (prompt, key, rows)


def reveal(summary, body):
    return '<details class="acc"><summary>%s</summary><div class="b">%s</div></details>' % (summary, body)


def pts(items):
    return '<ul class="pt">' + ''.join('<li>%s</li>' % i for i in items) + '</ul>'


def qs(items):
    return '<ol class="qs">' + ''.join('<li>%s</li>' % i for i in items) + '</ol>'


def case(kick, body):
    return '<div class="case"><p class="kick">%s</p>%s</div>' % (kick, body)


HYP = '''<p>Now write yours. It needs seven parts, the same seven you used for your <a href="%s">first proof</a>:</p>
<ul class="pt">
  <li><b>Who.</b> One kind of person, narrow enough that you can find five of them.</li>
  <li><b>The problem.</b> What goes wrong for them, in their words.</li>
  <li><b>The cause.</b> Why it goes wrong. This is the part you are guessing.</li>
  <li><b>What you change.</b> One thing.</li>
  <li><b>A number.</b> What moves, from what to what.</li>
  <li><b>A date.</b></li>
  <li><b>What would prove you wrong.</b> If nothing could, it is not a hypothesis yet.</li>
</ul>''' % FIRST

HANDIN = '''<p>The same seven things for every capstone problem, in the order of the Module 3 lectures.</p>
<ol class="qs">
  <li><b>The job on one page:</b> what it reads, how it checks, when it stops. Ten cases done by hand first, with the time each took.</li>
  <li><b>Twenty test cases,</b> with the right answer written before you build. At least five should need no action at all.</li>
  <li><b>The split:</b> what a rule does, what the LLM judges, and what only a person decides.</li>
  <li><b>The stop:</b> the one action it prepares and never takes without a person's yes.</li>
  <li><b>Ten scored runs:</b> how many were right, the step that broke, and what you fixed.</li>
  <li><b>Two weeks of real use,</b> on a schedule, by someone who is not you. What broke, and what you changed.</li>
  <li><b>The result and a five-minute talk:</b> before and after, next to a plain chat on the same cases. One live case, one case it got wrong, and the number.</li>
</ol>
<table class="dates">
  <tr><td>Thu 14 Jan</td><td>You lock one problem. It does not change after this.</td></tr>
  <tr><td>Fri 15 to Mon 18 Jan</td><td>The 72-hour hackathon, on this problem. Items 1 and 2 can be done by Monday night.</td></tr>
  <tr><td>Sun 7 Feb</td><td>Your agent is in someone's hands, so two weeks of use fit before the end.</td></tr>
  <tr><td>Sun 21 Feb</td><td>Capstone due.</td></tr>
  <tr><td>Sun 7 Mar</td><td>Demo Day, Bangalore.</td></tr>
</table>
<p>Stuck while you build? Ask on Discord: the mentors and the 100x team are there. All the dates are on the <a href="%s">calendar</a>.</p>''' % CAL

P = []

# ---------------------------------------------------------------- 1
P.append(dict(
    slug='application-claims', n=1,
    title='Which claims in this application can a judge trust?',
    dek='An award gets hundreds of applications. Every one of them says the applicant is exceptional. Some of it is true.',
    desc='C8 capstone problem: help the people who review award applications find what is missing, what disagrees and what cannot be confirmed, without deciding who wins.',
    one='A small team reviews every application for a yearly award. Build what helps them find what is missing, what disagrees and what cannot be confirmed. A person still decides who wins.',
    who='This came from a team that runs a yearly award for business leaders. The same work is done by anyone who screens job, grant, scholarship or vendor applications.',
    scene='''<p>It is July. A small team gives an award to business leaders every year, and for weeks they stop all their other work.</p>
<p>One reviewer opens one long application. The revenue on one page is not the revenue on another. She writes to the applicant and waits. The applicant says they were the first in the country to do something. She searches, and finds nothing that says yes and nothing that says no. Then she cuts the whole thing down to about four pages for the judges, trying not to change how the person sounds.</p>
<p>Then she opens the next one. By the fourth week, everybody is skimming.</p>
<p class="pull">Where in that story is the time going? You do not know yet. Neither do I.</p>''',
    know=pts([
        '<b>A claim is a sentence that could be false.</b> "We care about farmers" is not a claim. "We raised farmer income by 40%" is.',
        '<b>Three kinds of trouble.</b> Something is missing. Two parts disagree. A claim has nothing behind it.',
        '<b>A check has three results, not two.</b> Confirmed, contradicted, and could not confirm. Which do you think is the most common?',
        '<b>Not every source counts the same.</b> A company\'s own website repeats the company.',
        '<b>The tidy-up is part of the job.</b> Twelve pages become four. The voice has to stay the applicant\'s.',
        '<b>One rule from the team: the tool never decides who wins.</b> People do. Why would they insist on that?',
    ]),
    tryit='''<p>Here is part of an application. The company is made up.</p>''' + case('Application, part', '''<p><b>Q3. Describe your impact.</b> GreenLoop is India's first compostable packaging company. Since 2019 we have replaced 40 million plastic bags and we work with over 300 brands. Our revenue grew to ₹18 crore last year.</p>
<p><b>Q7. Financials.</b> FY2025 revenue: ₹12.4 crore. Team size: 85.</p>
<p><b>Q9. Community.</b> We train women in rural Maharashtra. Thousands have benefited.</p>''') + '''<p>Before you open any chat, be the reviewer.</p>''' + ta('try-hand', 'What would you ask this applicant? List every question.', 4) + '''<p>Now paste the same text into any free chat with one line: "Review this application." Read what comes back.</p>''' + ta('try-chat', 'What did the chat find that you missed? What did it say that it could not possibly know?', 3) + reveal('Open this after you have written both', '''<p>Compare your answer with the chat's:</p><ul class="pt"><li>It probably found the two revenue figures. So did you.</li><li>Did it review the application for a judge, or help the applicant write a better one?</li><li>What did it say about "India's first"? Did it say true, false, or that it could not tell? This company does not exist.</li></ul><p>Stay with that last one. Why could neither you nor the chat check that claim? And what does that tell you about the test cases you will need?</p>'''),
    assume=qs([
        'Reviewers lose most of their time to checking claims. Or is it chasing replies? Or cutting twelve pages to four?',
        'A wrong claim changes who wins. Does it?',
        'The claims that matter can be checked in public. Even for a small firm in a small town?',
        'A flag from a tool will be trusted enough to act on, and doubted enough to check.',
        'Flagging more is the safe choice. What does it cost an honest applicant to be flagged?',
        'An applicant answers a follow-up question honestly.',
    ]),
    broken='An AI tool will make application review faster and more accurate.',
    hand='''<p>Two things, and the first one is not optional.</p>
<p><b>Find one person who reads applications.</b> Hiring, grants, scholarships, college admissions, vendor selection, an award. Ask about what happened, not what they think:</p>''' + qs([
        'Tell me about the last application you doubted. What made you doubt it?',
        'What did you do next? How long did it take?',
        'When did you last find out, later, that something in an application was not true? How did you find out?',
        'Which part of this work would you never hand to someone new?',
    ]) + '''<p><b>Then review ten by hand.</b> You saw why made-up companies will not do. So what will? Work out how to get ten applications where the truth can be looked up, and where somebody other than you knows what is wrong with each one. A classmate can help you with that second part. Time every review.</p>
<p>Write the card: what goes in, each step you took, what comes out, the minutes before and after.</p>''' + ta('hand', 'Who will you talk to this week? Where will your ten applications come from?', 3),
    loop=qs([
        'Write the goal as what goes in and what comes out. One sentence.',
        'Which checks can a rule do? Which need judgment? Which are only for a person?',
        '"Is this claim big enough to be worth checking?" Is that a rule or a judgment? Whose?',
        'When does it stop: done, tries used, or it asks? What does it do with "could not confirm"?',
        'What is the one thing it must never do without a yes?',
        'Your reviewer has a way of judging that is written nowhere. You once put your own judgment into a <a href="%s">file</a>: you marked ten things first, the LLM guessed without seeing your marks, and the misses went back into the file. Could you do that with the reviewer\'s judgment?' % FILES,
    ]),
    nottold=pts([
        'How big a claim has to be before it is worth a check.',
        'How to shorten an application without making it sound like every other one.',
        'How you will know it missed a problem that nobody planted.',
        'What the reviewer does when the tool is wrong twice in a row.',
    ]),
    number='Problems caught. Honest claims wrongly flagged. Minutes per application.',
    care='Never use a real person\'s private application. For the two weeks of use, your reviewer works on applications that are already public, or on masked ones, with their team\'s yes. Masked means nothing in it says who the person is. Anything you write as a test stays marked as a test and is never published.',
))

# ---------------------------------------------------------------- 2
P.append(dict(
    slug='after-the-reel', n=2,
    title='After this reel, what should the student do next?',
    dek='A chapter becomes ten short reels. A student watches all ten in six minutes. What did they learn?',
    desc='C8 capstone problem: a chapter taught as short reels, where the student explains each idea back. Decide what should happen next: go on, ask again, explain another way, or go back.',
    one='A chapter is taught as 30 to 45 second reels. After each one the student explains the idea back. Build what decides the next step, across the whole chapter.',
    who='This came from a school publisher that is thinking about its learning app. The same idea fits any short lesson for adults, including AI basics.',
    scene='''<p>9:40 PM. A Class 8 student has a test on Thursday. She is on reel 4 of 10.</p>
<p>The reel ends. The app asks her to explain the idea back. She says something that sounds right. The app says "Great job!" and plays reel 5.</p>
<p>Reel 5 builds on reel 4. She did not get reel 4.</p>
<p class="pull">Nobody in this story did anything wrong. So where did it go wrong?</p>''',
    know=pts([
        '<b>You have met half of this.</b> In the October hackathon, <a href="/c8/module-2/hackathon/concept-check">Concept Check</a> asked whether one answer shows understanding or only recites. This problem starts where that one stopped: now what?',
        '<b>Ideas in a chapter lean on each other.</b> A wrong answer on idea 6 can be a gap in idea 3.',
        '<b>There are at least four next steps.</b> Go on. Ask again in a different way. Explain it another way. Go back. Is there a fifth?',
        '<b>Feedback can end the thinking.</b> "Correct" teaches nothing. Giving the answer stops the student working it out.',
        '<b>Watching feels like learning.</b> The honest test is tomorrow, on a case the reel never showed.',
        '<b>These are children.</b> No child\'s voice or answers without a parent\'s consent. Test with adults.',
    ]),
    tryit='''<p>Here is one reel, as a script, and three students who just watched it.</p>''' + case('Reel 3 of 8: why we have seasons', '''<p>The Earth is tilted. In June the top half leans toward the Sun, so sunlight hits it more directly and the days are longer. That is summer in the north. In December it leans away, and that is winter. The distance to the Sun hardly matters.</p>''') + case('Three answers', '''<p><b>Student A.</b> "The Earth is tilted, so in June the north leans to the Sun and gets direct light and long days, and in December it leans away."</p>
<p><b>Student B.</b> "So when it is summer in Delhi it must be winter in Sydney, because the bottom half is leaning away then."</p>
<p><b>Student C.</b> "It is hotter in summer because the tilt brings us closer to the Sun."</p>''') + ta('try-hand', 'For each student, what should happen next? Write the reason too.', 4) + '''<p>Now give the reel and the three answers to any free chat and ask it for the next step for each.</p>''' + ta('try-chat', 'Where did the chat agree with you? Where did it not?', 3) + reveal('Open this after you have written both', '''<p>What I have seen:</p><ul class="pt"><li>Student A is often praised. Look again at A's words and the reel's words.</li><li>Student C used the new word and kept the old belief. Would playing the same reel again help?</li><li>Student B never repeated the reel. What did B do that the others did not?</li></ul><p>You just made three decisions about one reel. A chapter has eight to ten, and each depends on the ones before. What changes when the decision is about a path?</p>'''),
    assume=qs([
        'Students will explain back when nobody is watching. Or will they type "idk" and tap next?',
        'Explaining back makes them remember more tomorrow. Or does it only slow them down?',
        'A wrong answer means this reel failed. Or was it an earlier one?',
        'Voice is better than typing. For whom? In a shared room at 9:40 PM?',
        'A student believes feedback from an app the way they believe a teacher.',
        'The student is the one who chooses this app. Who pays for it?',
    ]),
    broken='Students will learn better with short reels and AI feedback.',
    hand='''<p><b>Talk to two teachers.</b> About what happened, not what they think:</p>''' + qs([
        'Tell me about the last time a student said they understood, and had not. How did you find out?',
        'What did you do next? Did it work?',
        'When do you go back to an earlier topic instead of explaining again?',
    ]) + '''<p><b>Then be the app.</b> Take one chapter: a school subject you know well, or a chapter on AI basics for adults. Split it into eight to ten ideas and write each as a script of 60 to 80 words. You do not need to make a single video. Read it out, or send it as a message.</p>
<p>Sit with five adults, one at a time. After each idea they explain it back, and you choose the next step. Write down every choice and why. The next day, ask each of them three questions on cases the scripts never showed.</p>
<p>Ask your two teachers to mark the same twenty answers, apart from each other. Where do they disagree? That is worth more than where they agree.</p>''' + ta('hand', 'Which chapter? Which five people? Which two teachers?', 3),
    loop=qs([
        'Write the goal as what goes in and what comes out. Is the input one answer, or everything so far?',
        'Which checks can a rule do? Think of an empty answer, or one copied word for word.',
        'Which need judgment? Which are only for a teacher or a parent?',
        'When does it stop trying with a student? After how many tries does asking again become punishment?',
        'What must it never do without a person\'s yes? Think about what a parent or teacher gets told.',
        'What should it know about this student before it starts: her test is on Thursday and she has ten minutes. You once wrote a short <a href="%s">file about your own week</a>. Would one help here?' % FILES,
        'A teacher\'s judgment is written nowhere. How would you get it into a file and test it, before the LLM sees a single marked answer?',
    ]),
    nottold=pts([
        'How to find out which idea leans on which.',
        'What to do when a student is right for the wrong reason.',
        'How to tell a real next-day gain from luck. With twenty people you have a first sign, not proof.',
        'Whether the reel is the problem, and not the student.',
    ]),
    number='How often it picks the step the teachers would pick. Next-day scores with and without explaining back. How many people stopped halfway.',
    care='Adults only until a parent has agreed in writing. You do not need video or voice: scripts and typed answers are enough to test the idea.',
))

# ---------------------------------------------------------------- 3
P.append(dict(
    slug='hand-to-ai-first', n=3,
    title='What should this team hand to AI first?',
    dek='A company books two days of AI training. Three weeks later everyone has a certificate, and the work is the same.',
    desc='C8 capstone problem: take one real team, find the one task worth handing over first, build the agent for it, and measure what changed after two weeks of use.',
    one='Take one real team. Find the one task worth handing over first, build the agent for that task, and show what changed after the team has used it for two weeks.',
    who='This is 100x\'s own problem. Companies ask us for AI training before they know what the training should change. Most of you have a team of your own to try this on.',
    scene='''<p>A team of six runs operations at a mid-size company. Their manager says, "We need to start using AI."</p>
<p>A two-day workshop is booked. Everyone learns to write better prompts. On Monday it is the same spreadsheet, the same sixty emails, and the same weekly report that takes one person half a day.</p>
<p class="pull">The training happened. What was it supposed to change? Nobody chose.</p>''',
    know=pts([
        '<b>A job is a list of tasks.</b> In <a href="%s">Lecture 2</a> you sorted tasks by how you would verify the result: by rule, by judgment, or not verifiable. The <a href="%s">delegation framework</a> does that sorting for you.' % (L2, FRAME),
        '<b>Sorting is not choosing.</b> The page gives you three piles. Which one task goes first is still open.',
        '<b>The biggest task is not always the best first one.</b> How often does it happen? How long does it take? What does a mistake cost? Who checks it today?',
        '<b>Some tasks should be left alone.</b> Too rare, too risky, or already quick. Saying no is part of the answer.',
        '<b>People describe their job title, not their week.</b> Ask to see last Tuesday.',
        '<b>You need a yes.</b> The manager\'s yes, in writing. No customer data and no private files leave the company.',
    ]),
    tryit='''<p>Here is one team's week. It is made up.</p>''' + case('Operations team, six people', '''<div class="scroll"><table>
<tr><th>Task</th><th>Time</th><th>How often</th><th>If it goes wrong</th></tr>
<tr><td>1. Weekly sales report from three sheets</td><td>4 hours</td><td>Weekly</td><td>Leadership sees a wrong number</td></tr>
<tr><td>2. Replies to delivery questions</td><td>5 minutes</td><td>60 a day</td><td>An angry customer</td></tr>
<tr><td>3. Matching invoices to orders</td><td>3 minutes</td><td>200 a month</td><td>A bill is paid twice</td></tr>
<tr><td>4. Monthly board deck</td><td>10 hours</td><td>Monthly</td><td>Serious</td></tr>
<tr><td>5. Meeting notes and action items</td><td>20 minutes</td><td>8 a week</td><td>A task is forgotten</td></tr>
<tr><td>6. Screening CVs</td><td>2 hours</td><td>Twice a year</td><td>A good person is missed</td></tr>
<tr><td>7. Renaming and filing scans</td><td>1 minute</td><td>100 a week</td><td>A file cannot be found</td></tr>
<tr><td>8. Salary corrections</td><td>30 minutes</td><td>5 a month</td><td>Someone is paid wrong</td></tr>
</table></div>''') + ta('try-hand', 'Which one first? Which would you leave alone? Give the reason for each.', 4) + '''<p>Now give the table to any free chat and ask the same two questions.</p>''' + ta('try-chat', 'What did the chat pick? Did it leave anything alone?', 3) + reveal('Open this after you have written both', '''<p>Compare your answer with the chat's:</p><ul class="pt"><li>Did it pick one task, or give you a list?</li><li>It probably left salary corrections alone, as you may have. That is the easy one. Did you agree on the others?</li><li>Did you multiply? One of these tasks takes more hours a week than all the others together.</li><li>One of them does not need an LLM at all.</li></ul><p>Now the real question: what is missing from this table that you would need before you could choose? Write the columns you wish it had. Those columns are your interview.</p>'''),
    assume=qs([
        'The team knows where its time goes.',
        'The manager wants the work to change, and not only the training to be done.',
        'Saved time is what they want. Or is it fewer mistakes? Or less dull work?',
        'The person who owns the task will feel helped. Or replaced?',
        'People will still use it two weeks after you leave.',
        'You will be allowed to see the real work.',
    ]),
    broken='AI training tied to real tasks will improve the team\'s productivity.',
    hand='''<p><b>Talk to five people on one team.</b> Yours, or one you know well.</p>''' + qs([
        'Walk me through last Tuesday, from when you sat down.',
        'Show me the last one you made. How long did it take? Who looked at it after you?',
        'When did this last go wrong? What happened then?',
        'Which part of your week would you give away tomorrow? Which part would you never give away?',
    ]) + '''<p><b>Then choose one task, and do it yourself.</b> Three times to begin with, by hand, with a timer. They count towards the ten you hand in. Then once more with a plain chat helping you, and write down every prompt you used.</p>
<p>Write the card: what goes in, each step, what comes out, the minutes before and after. Only then build the agent, the way you did in <a href="%s">Build your agent</a>.</p>''' % BUILD + ta('hand', 'Which team? Who gives the written yes? Which five people?', 3),
    loop=qs([
        'Write the goal for the one task as what goes in and what comes out.',
        'How is the result verified today? By a rule, by someone\'s judgment, or not at all?',
        'Who is the person in the loop? What leaves the team only after their yes?',
        'The task owner knows what a good one looks like, and has never written it down. How do you get that into a file, and how do you test the file?',
        'When does the task happen? What would "it runs without you" mean for this team?',
        'What do the people need to learn to run it? Write that as the smallest lesson that works, not a two-day workshop.',
    ]),
    nottold=pts([
        'How to choose when the manager and the team want different tasks.',
        'How to measure "before" honestly when nobody ever timed it.',
        'What to do when the best task needs data you are not allowed to see.',
        'What to say when the honest answer is "none of these, yet".',
    ]),
    number='Hours on that task before and after. Errors before and after. How many people still use it after two weeks.',
    care='A written yes from the manager before you start. No customer data, salaries or private files in any chat. Masked data is fine, and it counts as real.',
))

# ---------------------------------------------------------------- 4
P.append(dict(
    slug='who-to-call', n=4,
    title='Who should we call today, and who should we leave alone?',
    dek='900 people have asked about what you sell. One person has two hours for calls today.',
    desc='C8 capstone problem: from a list of people who showed interest, decide who to contact today, why, and who should not be contacted at all. Use your own leads.',
    one='From a list of people who once showed interest, build what picks who to contact today, gives the reason, and says who to leave alone.',
    who='Anyone who sells has this problem: a coach, a clinic, a consultant, a small brand. We have partners who have it today. Bring your own list, or your employer\'s with a written yes.',
    scene='''<p>There is a sheet. Each row is a person who filled a form, or walked into the shop, or asked the price on WhatsApp and then went silent.</p>
<p>The caller starts at the top, because the top is newest, and gets through fifteen rows. The person who would have said yes today was on row 412. The person on row 3 has now been called three times and has blocked the number.</p>
<p>All of us have been a row in a sheet like this. You know what the wrong call feels like.</p>
<p class="pull">The caller worked hard all day. What was the mistake?</p>''',
    know=pts([
        '<b>A lead is a person who showed some interest.</b> A signal is one thing they said or did.',
        '<b>What people say and what people do are different signals.</b> Which would you trust more?',
        '<b>Interest is not fit.</b> Fit means the thing would truly help them. Timing is a third question.',
        '<b>There are two ways to be wrong.</b> You call someone you should not have. Or you skip someone who would have said yes. Only one of these shows up anywhere.',
        '<b>You learn the result only for the people you called.</b> Nobody records what the skipped ones would have done. Hold on to that when someone says "it works".',
        '<b>A number was given for one reason.</b> Real names and numbers never go into a public tool, a shared sheet or your code.',
    ]),
    tryit='''<p>Six people have asked about a weekend baking course. All made up.</p>''' + case('Six rows', '''<p><b>A.</b> Signed up two days ago. Came to the open day and stayed to the end. Asked "what is the price?" twice. A student, 19.</p>
<p><b>B.</b> Signed up five months ago. Has opened every email and never replied. Runs a bakery from home.</p>
<p><b>C.</b> Has come to three open days and asks many questions. Has said "next month" four times.</p>
<p><b>D.</b> Signed up yesterday from a friend's link. Wrote: "My café opens in March. I need to learn bread."</p>
<p><b>E.</b> Asked to be taken off the list in August. Signed up again last week.</p>
<p><b>F.</b> Nothing for a year. Job: pastry chef at a hotel.</p>''') + ta('try-hand', 'You can call two today. Which two? Who do you leave alone? What is your first sentence to each?', 4) + '''<p>Now ask any free chat to rank the six.</p>''' + ta('try-chat', 'How sure did the chat sound? What was it sure about?', 3) + reveal('Open this after you have written both', '''<p>Compare your answer with the chat's:</p><ul class="pt"><li>It gave you an order. Did it say how sure it was, or what would change its mind?</li><li>There is no right answer on this page. Nobody knows who bought.</li><li>Look at your own order. Which rows did you pick for interest, and which for fit?</li><li>What did you do with E?</li></ul><p>If nobody knows who bought, how would you ever score a ranking? Work out what you would need to have, and where you could get it.</p>'''),
    assume=qs([
        'The newest lead is the best lead.',
        'Someone who asks the price is close to buying.',
        'The caller\'s time is what is scarce. Or is it a good reason to call?',
        'A call is the right way to reach them. For everyone?',
        'The next buyers will look like the last buyers.',
        'The caller will follow the list.',
    ]),
    broken='AI lead scoring will increase conversions.',
    hand='''<p><b>You need real leads, with a real result.</b> Your own business, a friend's shop, or your employer's with a written yes. If you cannot get any, pick another problem: this one cannot be solved on made-up people. You have just seen why.</p>
<p><b>Talk to the person who makes the calls.</b></p>''' + qs([
        'Tell me about the last call that went badly. What did you know about them before you dialled?',
        'Tell me about the last sale. What did you know about that person?',
        'Who do you never call? How did you learn that?',
        'What do you do with the rows you never reach?',
    ]) + '''<p><b>Then rank by hand.</b> Take fifty past leads where you know how it ended. Have someone hide the ending. Rank them, write one reason each, then look. Time yourself.</p>
<p>Write the card: what goes in, each step, what comes out. Then use your daily list for two weeks, on your own calls or messages. This part is still you, by hand. Once the agent is built, someone who is not you uses it for two weeks.</p>''' + ta('hand', 'Whose leads? Who can hide the ending for you? Who makes the calls?', 3),
    loop=qs([
        'Write the goal as what goes in and what comes out. Is the output a list, a reason, a first sentence, or all three?',
        'Which checks are rules with no exceptions? You already keep a file for <a href="%s">rules like that</a>.' % FILES,
        'Which need judgment? Whose judgment is "this would truly help them"?',
        'Can you get that judgment into a file, and test it on past leads before the LLM sees how any of them ended?',
        'Who says yes to the day\'s list? What must it never send by itself?',
        'A call goes badly. What is the one line that goes into the file of gaps?',
        'When should it run, and what should be waiting for the caller in the morning?',
    ]),
    nottold=pts([
        'How to count the good people you skipped.',
        'Whether "leave alone" means never, or not now.',
        'How to stop it from only finding more people like the ones already called.',
        'What a good reason to call sounds like, for a lead that is eight months old.',
    ]),
    number='Replies or sales per 100 contacts, against the old order. Good people wrongly skipped. Complaints.',
    care='Real names and numbers stay with their owner. Test on a copy with names removed. "Take me off the list" has no exceptions.',
))

# ---------------------------------------------------------------- 5
# Direction from Siddhant, 22 Dec 2026: the code is open, so asking for the same thing again is not a capstone. Start from
# what PropAI built, and solve what it says it did not. Facts come from its public repository, read 22 Dec 2026: README.md
# ("Status"), docs/TECHNICAL_DEBT.md (TD-001 same flat, TD-004 matching) and docs/BROKER_AGENT_KNOWLEDGE.md (availability, shorthand).
PROPAI = 'https://github.com/vishalgojha/propai-open-source'
KNOWS = PROPAI + '/blob/main/docs/BROKER_AGENT_KNOWLEDGE.md'
IMPORT = PROPAI + '#import-a-group-export-instead-of-pairing'
P.append(dict(
    slug='lost-in-the-group', n=5,
    title='The search works. What would make a broker use it every day?',
    dek='PropAI built a search over the WhatsApp groups that property brokers live in. It works, and the code is open. Very few brokers used it.',
    desc='C8 capstone problem, from PropAI: start from its open code, which already reads and searches brokers\' WhatsApp groups, and solve what it did not: one broker who acts on it every day for two weeks.',
    one='Start where PropAI stopped. The search over the groups is already built. Build the part that was missing, so that one broker acts on what it gives them, day after day, for two weeks.',
    who='PropAI was started by a Mumbai property broker and ran from July to December 2026. Its <a href="%s">code is open</a>, and you may build on it. Any trade that runs on chat groups has the same problem: car dealers, builders, recruiters.' % PROPAI,
    scene='''<p>10:15 AM. A client calls a broker in Mumbai. Two bedrooms, on rent, in Bandra West, and they have a dog.</p>
<p>The broker has dozens of WhatsApp groups, and every one has new messages. The flat that fits was posted at 9:40, in a group the broker did not open.</p>
<p>PropAI was built for this moment. It reads the messages, turns them into rows, and finds the flat when you search for it. It was shortlisted in the top 25 at India PropTech Demo Day 2026. In December it closed. Its own page says why:</p>
<blockquote class="q9">It works. What it never had was distribution: a handful of brokers connected, most never captured a message, and the selling sat on one person who was also the one building it.</blockquote>
<p class="pull">The flat was there. The search could find it. So why did the broker not open it?</p>
<p><b>What is already built.</b> Reading a chat export, turning messages into rows, and searching the rows. Building this again is not a capstone. Use it.</p>
<p><b>What is still open.</b> PropAI's own pages name these:</p>''' + pts([
        '<b>Use.</b> A handful of brokers connected, and most never got as far as a first message.',
        '<b>The match.</b> It could match a client\'s request to new flats, but its own list of open work, in September, says this was not yet proven from start to end.',
        '<b>Is it still there?</b> A post seen twice tells you a broker sent it again. It does not tell you the flat is free.',
        '<b>Is it the same flat?</b> Two brokers, two prices, maybe one home.',
    ]) + '''<p>The first one is your capstone. Any of the other three may be the reason for it, or none of them. Finding out is your first job.</p>''',
    know=pts([
        '<b>There are two ways to start, and both count the same.</b> Code: run PropAI on your laptop and <a href="%s">give it a chat export</a>. No-code: give the export to a free chat, with names and numbers taken out, and ask for one row per flat in a sheet.' % IMPORT,
        '<b>Check the rows before you trust them.</b> PropAI\'s free setup reads by rules, with no LLM, and it can miss a loosely written post. Compare ten rows with their messages. How many are right?',
        '<b>A post is a claim, not a fact.</b> It says what a broker wrote, at the time they wrote it. A flat can be gone within hours.',
        '<b>What is not said matters.</b> The post does not mention pets. Is that a yes, a no, or a question to ask?',
        '<b>The shorthand is already written down.</b> "(+1)" after a flat means it comes through another broker. PropAI keeps what brokers taught it in <a href="%s">one open file</a>. What would your broker add to it, or cross out?' % KNOWS,
        '<b>A tool that works and a tool that is used are different things.</b> Think of an app you installed, liked, and never opened again. What did you go back to doing?',
    ]),
    tryit='''<p>One client and six messages. All made up.</p>''' + case('The client', '''<p>"2 BHK on rent in Bandra West. Up to ₹1.2 lakh a month. Family of three with a dog. One car. Moving in on 1 February."</p>''') + case('From the groups', '''<p><b>1.</b> Nine days ago, Broker P: "Direct. 2 BHK, Sea Pearl, Bandra W, 750 carpet, semi furnished, 1.15 L, 1 parking, avl 1 Feb"</p>
<p><b>2.</b> Today, Broker Q: "2 bhk Bandra West, high floor, 1.1 L, 1 parking, family only, no pets"</p>
<p><b>3.</b> Today, Broker R: "Need 2 BHK Bandra West, budget 1.2 L, family, 1 parking, urgent"</p>
<p><b>4.</b> Today, Broker S: "Avl on rent. A) Palm Court, Khar W, 2 BHK, 95k. B) Palm Court, 3 BHK, 1.6 L. C) Rosewood, Bandra W, 2 BHK, 1.3 L nego, 2 parking, pets ok"</p>
<p><b>5.</b> Today, Broker T: "2 BHK Sea Pearl Bandra W, 750 cpt, semi furn, 1.2 L, parking (+1)"</p>
<p><b>6.</b> Today, Broker U: "Bandra W 2 BHK, sea facing, 1.2, call for details"</p>''') + '''<p>L is lakh, "avl" is available, "nego" is negotiable, and carpet is the floor area you can use.</p>''' + ta('try-hand', 'You have time for two calls. Which two, and what is your first question on each? Which messages do you drop, and why?', 4) + '''<p>Now say a good search hands you messages 1, 2, 4 and 5 in a second.</p>''' + ta('try-left', 'You have that list. What do you still have to do yourself before you can call the client back?', 3) + reveal('Open this after you have written both', '''<p>Look at your second answer. Was any of it on the list?</p><ul class="pt"><li>Message 1 is nine days old. Who checks if the flat is still there?</li><li>Are 1 and 5 the same flat? If they are, who do you call, and at which price?</li><li>4C is over the budget, and is the only one that says yes to the dog. Is it a match? Who decides?</li><li>To use the search, the broker first has to remember that it is there. Would you, at 10:15, with a client on the phone?</li></ul><p>The search saved the scrolling. How much of the work was scrolling?</p>'''),
    assume=qs([
        'The broker\'s trouble is finding the message. Or is it knowing whether the flat is still there?',
        'PropAI had few users because of selling. Or was something missing in what it gave a broker?',
        'A broker will open a new app for this. Or does the answer have to reach them where they already are?',
        'A broker who says "very nice" will use it tomorrow.',
        'More matches are better. Or does a broker want two good ones?',
        'The group will be fine with a tool reading what they post.',
    ]),
    broken='A better search will make brokers use PropAI.',
    hand='''<p><b>Find one person whose work runs on chat groups.</b> A property broker is the closest. A recruiter, a car dealer or a wholesaler works too. PropAI's code reads property posts only, so for another trade use the no-code start. Ask about what happened, not what they think:</p>''' + qs([
        'Tell me about the last request a client gave you. What did you do in the next ten minutes?',
        'When did you last find out about the right one too late? Where had it been posted?',
        'Tell me about a post you called on that wasted your time. Could you have known from the message?',
        'Which tool did you try for this and stop using? What happened on the day you stopped?',
        'What do you open first in the morning, and what do you do with it?',
    ]) + '''<p><b>Then be the missing part for one week, by hand.</b> Ask them for real requests, and for the chat export of one group, with the group told and in agreement. Find the messages any way you like: PropAI, a chat, or your own eyes. That is not what you are testing.</p>
<p>You are testing what you give them, when, and where. Each day, write down three things: what you gave, what they did with it, and whether you had to remind them. Change one thing at a time. What made them act?</p>
<p>Keep at least ten requests with the messages they would have called about. These are your first test cases. Keep the requests where nothing fits: you need at least five.</p>
<p>Write the card: what goes in, each step, what comes out, the minutes before and after.</p>''' + ta('hand', 'Who is the person? Which group, and who will you ask for a yes? What will you give them on day one?', 3),
    loop=qs([
        'PropAI\'s search waits for a question and gives back rows. Where does your loop start, and what does it hand over that a search does not?',
        'What is your goal: a match, a call made, or a broker who comes back? How would you verify the one you chose?',
        'Which checks can a rule do? Think of price, area and the date of the post.',
        'Which need judgment? "₹1.3 L, negotiable" against a budget of ₹1.2 L: is that a rule or a judgment? Whose?',
        'What does it do when a message does not say? What does it say on a day when nothing fits?',
        'What must it never do without a yes? Think about messages to another broker, and about telling a client a flat is available.',
        'PropAI wrote down the shorthand. Your broker\'s taste is written nowhere. How do you get it into a <a href="%s">file</a>, and test the file before the LLM sees a single marked answer?' % FILES,
        'The broker ignores it for two days. How would you know, and what should change?',
    ]),
    nottold=pts([
        'Why a search that works was not enough.',
        'What makes a broker come back on day two, and what makes them come back on day ten.',
        'How old a post can be before it stops being worth a call.',
        'How to tell that two posts are the same flat.',
        'How to count the good flats it missed.',
    ]),
    number='Days out of fourteen that the broker acted on it, without a reminder. Calls made from it, and how many were worth making. Then the same requests with the search alone, next to yours.',
    care='Use chat exports only, and only when the group has agreed. Do not connect a tool to a live WhatsApp account: the live reader in PropAI\'s code is an unofficial one, and that is against WhatsApp\'s terms. Take out names and phone numbers before anything goes into a chat. In your hand-in, say which part is PropAI\'s and which part is yours.',
))


HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title_t} | Capstone problem | 100xEngineers</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/c8/docs.css">
<link rel="stylesheet" href="/c8/module-3/capstone/brief.css">
<script src="/c8/docs.js"></script>
<script src="/analytics.js" defer></script>
</head>
<body data-page="capstone-{slug}" class="read">
<header class="top"><div class="in">
  <a class="brand" href="/c8/module-3/capstone/">100x<b>·</b><span>C8 Capstone</span></a>
  <nav aria-label="This brief"><a href="#s01">The problem</a><a href="#s04">Start</a><a href="#s08">Hand in</a></nav>
  <button id="theme" class="tbtn" type="button" aria-label="Toggle dark mode"></button>
</div></header>
<div class="wrap">
  <main>
<details class="mtoc"><summary>Contents</summary><div class="l" id="mtoc"></div></details>
'''


def sec(n, title, body):
    return '<section class="s" id="s%02d"><h2><span class="n">%02d</span>%s</h2>\n%s\n</section>\n' % (n, n, title, body)


def page(p):
    e = html.escape
    o = HEAD.format(title_t=e(p['title']), desc=e(p['desc'], quote=True), slug=p['slug'])
    o += '''<div class="hero">
  <p class="kick">Capstone problem %d of 5 · Cohort 8 · Both tracks</p>
  <h1>%s</h1>
  <p class="dek">%s</p>
</div>
<div class="call"><p class="kick">The problem in one line</p><p>%s</p></div>
<p><b>Who has this problem.</b> %s</p>
<p><b>How to read this page.</b> It asks more than it tells. Write your answer in each box before you open what is under it. Your words stay in this browser, and the last section copies them out for you.</p>
''' % (p['n'], p['title'], p['dek'], p['one'], p['who'])
    o += sec(1, 'The Scene', p['scene'])
    o += sec(2, 'What You Need to Know First', '<p>Six things about this kind of work. Some end in a question. Do not skip those.</p>' + p['know'])
    o += sec(3, 'Try It Once, With Nothing', p['tryit'])
    o += sec(4, 'What Are You Assuming?', '<p>Every sentence above hides a guess. Here are six. Each one may be false.</p>' + p['assume'] + '<p>Add the ones I missed. Then choose the one that, if it is false, ends the whole idea. That is the one to test first.</p>' + ta('assume', 'The assumption I would test first, and how I could test it this week without building anything:', 3))
    o += sec(5, 'Write a Hypothesis That Can Fail', '<p>Here is one that cannot:</p><blockquote class="q9">%s</blockquote><p>What is wrong with it? Who is it about? By how much? By when? What result would make you say "I was wrong"?</p>' % p['broken'] + HYP + ta('hyp', 'My hypothesis, with all seven parts:', 5))
    o += sec(6, 'Do It by Hand, With Real People', p['hand'])
    o += sec(7, 'Then Think About the Loop', '<p>Only after you have done it by hand. A loop is a goal, a way to verify it, and a stop condition (<a href="%s">Lecture 1</a>). I am not going to draw this one for you. These are the questions I would ask you in the room.</p>' % L1 + p['loop'] + ta('loop', 'The goal, how I would verify it, and when it stops:', 4))
    o += sec(8, 'What You Hand In', HANDIN + '<p><b>The number to bring for this problem.</b> %s</p><p><b>Take care.</b> %s</p>' % (p['number'], p['care']))
    o += sec(9, 'What I Am Not Telling You', '<p>These are open. I do not have a clean answer to any of them, and your capstone is partly your answer.</p>' + p['nottold'] + '<p>I will show the best work on this problem to people who have it. That gets you a conversation. It is not a promise of a job.</p><div class="copyrow"><button class="btn" id="copyall" type="button">Copy what I wrote</button><small>Paste it into your notes, or into a chat when you start building.</small></div><p><i>Guess first. Test the guess by hand. Then build.</i></p>')
    o += '''<nav class="goon" aria-label="Go on"><h2>Go on</h2><ul>
  <li><a href="/c8/module-3/capstone/">The capstone: all five problems, the dates and what you hand in</a></li>
  <li><a href="%s">Build your agent: the page from Lecture 2</a></li>
  <li><a href="%s">Lecture 1 notes: write any job as a loop</a></li>
  <li><a href="%s">First Proof: observation, hypothesis, by hand</a></li>
  <li><a href="%s">The calendar, to Demo Day</a></li>
  <li><a href="/">Curriculum map</a></li>
</ul></nav>
  </main>
</div>
<footer><div class="wrap"><span>100xEngineers · Cohort 8 · Capstone problem %d of 5 · Both tracks</span><a href="/">Curriculum map</a></div></footer>
<script src="/c8/module-3/capstone/brief.js"></script>
</body>
</html>
''' % (BUILD, L1, FIRST, CAL, p['n'])
    return o


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for p in P:
        h = page(p)
        assert '—' not in h, 'em dash in ' + p['slug']
        with open(os.path.join(OUT, p['slug'] + '.html'), 'w') as f:
            f.write(h)
        print('wrote', p['slug'], len(h))
