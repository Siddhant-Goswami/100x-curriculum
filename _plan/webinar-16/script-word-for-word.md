# Webinar 16: Verify and Automate Your Own Work, word for word

Sunday 29 Nov 2026, 2 PM IST. **Say** is what you say. **How** is the delivery note. Generated from the film script (video-test/webinar16-teaching/film/lib/vo.js), so the two always match.

Things to confirm before saying them: the two proof stories (from the web15 deck; swap in C8 stories), "join by Thursday", "notes for every class", "your work is reviewed against your North Star", the free map review for students, and the room numbers (live, not the illustrative ones).

## 0:00 Open

**Say:** Good afternoon, everyone. Before we start, scan the code on your screen, or open the link in the chat. Keep it open. You'll need it in ten minutes.

**How:** _Start on time. Keep the code up all hour, because people will keep joining for the first ten minutes._

**Say:** You're here because of a reel that said: AI won't take your whole job. It will take every part of it that can be checked. So here's my promise for today. In thirty minutes, you'll have a number: the hours of your week that AI can do, and that you can check. After that, I'll show you the half that's hard. And at the end, I'll tell you about Cohort Nine, for those who want to build it with us.

**How:** _That's the contract. Naming the cohort now means the pitch is expected, not sprung._

**Say:** Type your role in the chat. Just the role. Product manager, founder, accountant, developer, student. Let me see who's here.

**How:** _Read five out loud, with names. Every role you read is a person who now knows this session is for them._


## 0:04 Derive

**Say:** Let's take one job. Mine. I teach AI, so I read about it all day. Three tasks from my week. One: turn the posts I saved into a sheet: date, who posted it, the link. Two: turn that sheet into the five posts worth my time this week. Three: decide what I teach next month. Now, don't tell me what AI can do. Tell me this: who could check that each one was done right? Type the number, and who.

**How:** _Wait for the chat. Don't name anything yet. Read two answers that get it right, and one that doesn't._

**Say:** Task one: anyone can check it. Every saved post is a row in the sheet, or it isn't. Task two: only I can check it. I know a post worth my time when I see one, and if I can write down how I know, a machine can apply that too. Task three: nobody can write the check. It's judgment, and it's mine.

**Say:** So there are three types. Rule-checked: a rule decides. Criteria-checked: an expert decides, with a list they can write down. Judgment: nobody can write the check. And here's the one line to remember from today. You can only hand over what you can check. Keep task two in mind. It is today's demo.

**How:** _Say that line slowly, then say it again. Everything after this hangs on it._


## 0:10 Map your week

**Say:** Now your turn. Open the page. First, your North Star: where you want to be in six months, in one sentence. By a month and a year, I am a role, doing a specific thing, at a number someone else could check. I'll fill one in for a delivery manager. By June twenty twenty-seven, I run two client accounts with AI doing the weekly reporting, and zero missed status reports. Here's a weak one: I want to get better at AI. Nobody can check that. You have three minutes.

**How:** _Talk while they type. Read one good North Star from the chat, and fix one weak one, out loud, kindly._

**Say:** Now your tasks. Write each one as: turn something into something. Turn sprint data into the weekly status report. Not, reporting. Then how many times a week, and how many minutes. Three tasks is enough to get your number. Eight is better. And if you don't have a job right now, log the tasks your North Star needs. Eight minutes.

**How:** _Do yours on screen while they work, and keep talking. Read good tasks from the room, and call out the counter as it climbs._


## 0:22 Reveal

**Say:** Everyone, tap Sort my week. Now type your hours number in the chat. Just the number.

**How:** _Let the chat flood, and read numbers out: fourteen, six, twenty-two, nine. That wall of numbers is your social proof. Then put up the room's split._

**Say:** This is all of you, together. Look at how much of this room's week a rule can check, and how much an expert can.

**Say:** Now find yourself. If your map is mostly rule-checked, you have a quick win this week, and it's on your page for tonight. If it's mostly criteria-checked, your experience is the asset. That's the hard half, and it's where people like you win. If it's mostly judgment, your job is safest today. Use AI as a drafter, and watch which tasks turn checkable. Whichever you are, look at the task marked Your gap. Remember it. We'll come back to it.


## 0:28 The demo: signal from noise

Screen: your laptop on `http://localhost:8016/c8/delegation-framework/signal` (start it with `python3 _plan/webinar-16/signal/server.py`). The room opens "The demo" card on their page, or 100x-curriculum.vercel.app/signal. Seven screens, fifteen minutes, the only demo. If you are late, test two rules, not three.

**Say:** Now the demo. Remember my task two: the five posts worth my time. It is the half that's hard, and I do it every week. A guess first. I saved a hundred and nine posts in one month. How many do you think mattered a month later? Type your guess.

**How:** _Read five numbers out. Then tap Show the count._

**Say:** Twenty-two. A month later, twenty-two of the hundred and nine mattered. Which ones matter is my taste. Nobody can write that check. So it stays with me forever. Right?

**Say:** Let's test that. Open The demo on your page. These are thirty-two posts from the last week of that month. Nine mattered to me. Tap the nine. You have ninety seconds.

**How:** _Tap Now you guess his. Stay quiet while they pick. Then: "Lock your picks."_

**Say:** You're locked in. Now an LLM that has never met me. More picks than you, or fewer? It picked fifteen. Now an LLM with six plain sentences about how I judge a link. More, or fewer? Ten. Now let's open what I really did.

**How:** _One tap per reveal, and wait for the chat before each. This is the peak: go slowly._

**Say:** With no rules it found all nine, and six I never used. With six sentences: all nine, and one I never used. Type your own score in the chat.

**Say:** Nobody wrote code. This is everything it knows about me. The first three I wrote, each after one mistake I saw. The rest an LLM proposed. Two of its ideas made the count worse, and plain code threw them out. Nobody argued. And the check is not my opinion today. It's what I really did, a month later.

**How:** _Point at the two dashed rows. Then tap Try to teach it._

**Say:** Now you teach it. This is where I was after three rules: all thirteen found, six noise posts still getting through. Type one sentence in the chat that would make it better. A post that does something is signal, or noise.

**How:** _Pick three from the chat and read each with the person's name. Type it, press Test it, and keep talking for the fifteen seconds it takes: ask the room to vote kept or refused. If the live check stalls, tap a recorded rule below the box._

**Say:** Refused. It let in two posts I never used. Kept. One noise post fewer. Now mine. Refused. It just said no to me. I wrote the check, so the check is the boss. Not me today, and not the LLM.

**How:** _Say only what the screen shows; the lines above are the pattern, not the result. Have one weak rule of your own ready, such as "A post about evals is always signal."_

**Say:** Look at what just happened to one job. Collecting the posts and counting the result: a rule decides, so code does it. Is this post worth my time: I decide, with six sentences, so an LLM applies them. Which posts mattered a month later: nobody can write that check. I label my own past, once. The judgment did not go away. It became the check.

**How:** _Screen six. Point at each colour as you say it. These are the same three colours as their map._

**Say:** Now swap the pile. Nothing here was about links. Resumes you shortlisted: six months later, who stayed? Leads you called first: which closed? Reports you sent: which line did someone act on? Your past is the answer key. Type your pile in the chat, and your "a month later".

**Say:** A map is not a system. Getting to those six sentences took me twenty-three rounds by hand before I trusted it. That's the part that takes six months, not a prompt.

**How:** _This is the conversion moment. Read three piles from the chat with names, by role._

**Say:** One thing for tonight. Your page marks one task as your quick win, with a prompt, one tap to copy. Run it on made-up data, not a client's. It's free, and you don't need me for it.

**How:** _Give it away on purpose. That's what earns trust for the next part._


## 0:43 Proof

**Say:** Two people who did this. Yatin had already built India's largest podcast network. He came for the AI layer, not the fundamentals. The task: music that fits a brand, in every store. The build: Brandbeat, which reads a brand's logo, tone, customers and time of day, and composes a licensed playlist. The outcome: it plays in Bata stores across India.

**Say:** Amit spent nine years directing for Netflix, Amazon and MTV. He didn't restart. He retooled. The cohort put AI workflows on top of a craft he'd built for a decade. The outcome: T-Series created a role that didn't exist, to hire him.

**How:** _Ninety seconds each: the task, the build, the outcome. Swap in C8 stories when you have them: one code, one no-code, at least one senior expert._


## 0:47 Cohort 9

**Say:** So, Cohort Nine. Who it's for: people with a job, a team or a business, who want their expertise to run as systems. The median learner has eight years of experience, and more than half don't write code. Who should not join yet: if you're a student, or early in your career, and this fee would hurt, don't pay us yet. Run tonight's quick win on your own tasks, and send us your map. We'll review it, free.

**Say:** And your gap task? In the first weeks, you write its check, the way I just did: your pile, and what happened later. Then you build it, in code or low-code, and your work is reviewed against your North Star. By the end, it runs, and you can prove it works.

**Say:** The cost in time: about ten hours a week. Live classes on Friday and Saturday evenings from six, two office hours a week, and notes for every class. Two tracks, code and low-code, with the same rigour.

**Say:** What you get: over a hundred hours live, weekly office hours, two hundred hours of GPU credits, the community for life, and your map turned into running systems. The regular price is one lakh seventy-nine thousand. For this cohort, it's one lakh fifty-nine thousand four hundred and ninety, including GST, with no-cost EMI. We start this Friday, the fifth of December. Join by Thursday, so your first week starts with your map, not with catching up.

**Say:** On your page, tap Send CHECK on WhatsApp. Your hours, your role and your map are already in the message. You get one message back, and no calls unless you ask. Or join directly.

**How:** _Value first, then the price, then the deadline with its reason. Never the price first._


## 0:55 Q&A

**Say:** Four questions I always get, so let me answer them before you ask. Is this too technical for me? More than half the current cohort don't write code, and the low-code track has the same rigour. I can learn this for free. You can learn the tools for free. What you saw in the demo, six sentences that know which links I will use, comes from weeks of reviewed attempts. That's what you pay for.

**Say:** I don't have the time. It's about ten hours a week, and your first project is your own gap task, so the hours go into your real work. Will this be outdated in six months? The tools will change. What can be checked won't. A check written in December still catches the wrong answer in June. The code is on your screen. Review your map with us, or join us on Friday.

**How:** _Answer all four unprompted. Then leave the code up and take live questions until the hour._


## Why this order

**How:** _One promise, kept by minute twenty-eight. One demo, from my own job, that the room bets on and then tries to teach. And the pitch at minute forty-seven, while the room is still full._

