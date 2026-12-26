# Program V2: improvements to compare with the first plan

Additions only. `README.md`, `delivery.md` and `route-study.html` in `_plan/program-v2` stay as they are.
Approved on 25 Dec 2026. Saved beside them as `improvements.md`. The build is in `../100x-LMS`, branch `program-v2`.

## What you decided on 25 Dec

- Beta with C8 learners you pick. C9 only after the beta passes. The C9 sprint is not part of this version.
- One codebase runs a cohort: learner app, LMS and admin. Sprint-type things plug in later (V3).
- A clear six-month goal stays a gate, with human coaching. Some vague learners are in the beta on purpose.
- Earlier opinions do not bind. Evidence does.

So I withdraw two points from my review: "it gates vague learners" and "it rebuilds what you rejected".

## What I found in the other repos

- `100x-LMS`: roles, cohorts, units per track, attempts, rework, facilitator rosters, risk, nudges, admin.
- It checks work three ways: by rule, by an LLM first pass, by a person. A full round trip passed on 22 Jul.
- Its `.env.local` named the old database, which is gone.
- The new one (made 25 Dec, shared with the C9 sprint) already has every LMS table, all empty.
- `100x-level-1`: 204 C8 Launchpad profiles matched and 66 First Proof reviews loaded.
- It also has a rule-based next step, the Today card, a UX standard with sources, and a simulator (209 profiles, 6 personas).
- It sits on a branch with one pilot learner. The first plan never mentions it.
- `100x-c9-sprint` and `100x-sprint`: each has "one next step" rules and a "who needs someone today" desk.
- All four are Next.js 16 with Supabase, so they can become one app.

## Improvements

### 1. One codebase, three layers

- Home: the `100x-LMS` repo. It already has roles, admin and cohort setup without code.
- Core, shared by everything: people, cohorts, enrollment, units, attempts, reviews, goal, evidence, next step, help, team desk.
- Experiences plug into the core. Each is one folder: its screens, its step rules, its desk panel, switched on per cohort.
- The beta's experience is "capstone route". Later ones: Level 1 lessons, C9 sprint, Elite 30, papers.
- Every experience answers the same two questions: what is this learner's one next step, and who needs a person today.
- Level 1's engine and both sprints already have that shape, so they move in without a redesign.
- The curriculum repo stays the public content source: notes, map, calendar. No learner data lives there.
- Order of moving in: Level 1 now, C9 sprint after the beta, Elite 30 last because it has live applicants.

### 2. Reuse, do not rebuild

- Import and matching: use Level 1's finished work in place of the five import steps in `delivery.md`.
- Milestones: use the LMS's units and their checks. Add only a link from a unit to map sections.
- Drop the separate capability catalogue for the beta. Add it when a second cohort needs it.
- New tables for the beta: goal versions, evidence, and a log of why each next step was chosen.
- Every V2 screen must pass Level 1's UX standard, the simulator and the phone walk-through before a learner sees it.

### 3. Anchor the beta on the capstone

- The route is what C8 learners owe now, not Lecture 10.
- Stops: problem locked (14 Jan), by-hand run, the six Module 3 parts, in someone's hands (7 Feb), two weeks of use, hand in (21 Feb).
- Window: the build weeks, 19 Jan to 20 Feb. There are no lectures then, so a next step matters most.
- People: 10 to 12. Both tracks, 3 with a vague goal, 2 who skipped Assignment 2, 2 on their own problem.
- The interaction study's example changes from the missing refund to a capstone step.

### 4. The goal gate, with coaching

- Step 1, alone: the four elements and the stranger test, as the first plan has it.
- Step 2: still unclear after two tries, so the app offers one 30-minute session with a mentor or counsellor.
- Step 3: the counsellor follows a one-page guide: six months only, two paths, one number. I draft it, you train them.
- Step 4: still unclear, so it is flagged to you. The course stays open. There is no personal route.
- Record three counts: clear alone, clear after coaching, not clear.
- Those counts tell you whether the gate can move to admission for C9.

### 5. Choose the home screen by test

- One next-step object, shown two ways: the card (built in Level 1) and a pin on the map (new).
- Half the beta opens on each.
- Compare three things: names their next step in 60 seconds, returns within 7 days, adds evidence.
- The thresholds in `delivery.md` stay.

### 6. Review that fits the people you have

- Use the LMS's three levels: rule, LLM first pass, mentor accepts or corrects.
- Each beta learner gets one named mentor. The LMS already requires it.
- Set a spend cap per learner. The LMS logs the cost of every LLM call.
- Promise a reply time only after week one shows the real load.

### 7. Difficult week

- Keep it as designed. Start from the hours on their form.
- After three sittings, switch to the minutes they actually spend (Level 1's rule).

## Order of work

- Stage 0, before any code: LMS keys point at the live database and one test learner does the round trip.
- Also Stage 0: you name the beta people and their mentors. Proposed: by Mon 4 Jan.
- The LMS repo asks for a written plan in its tasks folder before any change, so this plan is copied there.
- Stage 1: Level 1's profile, engine and checks move into the LMS repo. The capstone route is written and simulated.
- Stage 2: the coached gate, the mentor desk and the evidence record.
- Stage 3: the beta, 19 Jan to 20 Feb, with at least one feedback cycle per learner.
- Stage 4: decide on C9 from the beta's numbers.

## Decided on your go-ahead (both were my recommendation)

1. `100x-LMS` is the one codebase. Everything else moves into it.
2. Beta learners hand in the capstone in this app. Everyone else hands in as today.

## What is built now, and what waits

- Built now, without real learners: Stages 0 to 2, on invented people, with checks.
- Three new tables are needed. The SQL is ready; it goes in through the SQL editor.
- The LLM first pass stays off in the beta build. Rule checks and the mentor do the review.
- Waits for you: the names of the beta people and mentors, and training the counsellors.
- Waits for the calendar: Stage 3 (19 Jan to 20 Feb) and Stage 4.

## Status on 25 Dec 2026: Stages 0 to 2 are built

Where: `../100x-LMS`, branch `program-v2`. Nothing is committed, pushed or deployed.

- Built: the goal gate with coaching, the one-next-step rules, the capstone route (eight stops), the learner app (Today, Route, My work, Help), the team desk (Today, People, Numbers, Guide, Setup), the card and map home screens, and a practice copy with twelve invented learners.
- Checked: 21 unit tests, a 50-day simulation of 12 invented learners on three seeds, type check, lint, production build, and two browser walks (learner on a phone screen, desk on a computer screen). All pass.
- Online: the LMS now points at the new Supabase project. A round trip with TEST rows passed there (sign-in link, hand in, sent back, hand in again, accepted, old LMS reads the same record). The TEST rows were removed.
- One step left for a person: the three new tables. Run `npm run db:sql` in `../100x-LMS`, paste into the SQL editor, press Run. Then `npm run round-trip` should pass with nothing skipped.
- Changed from the plan while building: the result stop opens only after two weeks of use is handed in. Four dates between 14 Jan and 7 Feb are this route's own pacing ("aim for"), not programme deadlines. The goal check uses the four taught elements (who, one thing, date, a number) in plain words.
- Still waiting for you: the names of the beta learners and mentors, the counsellor walk-through (the Guide page is ready), and a deploy.

## Status on 26 Dec 2026: merged and live

- `100x-LMS` `main` holds all of it, and a push to `main` goes live at https://100x-lms.vercel.app.
- The beta is the 66 learners with a reviewed Assignment 1, enrolled with one mentor. Nobody has been sent a link yet.
- Six numbers are counted from day one: opened their link, clear goal alone, needed coaching, did a first thing, came back with no reminder, handed in work within 7 days.
- Still open: sending the links, more mentors, and what counts as the beta passing.
