# 100xEngineers Applied AI · Program V2
### A student’s route from where they are to something they can prove

Product and delivery plan · 25 December 2026 · Proposal for a first cohort pilot  
[Try the interaction study](./route-study.html) · [Implementation and acceptance plan](./delivery.md)

**The product decision.** Give each student one place to pick up their work. Show their own destination, the last thing they have demonstrated, and one next action they understand. The cohort learns common principles. The people they apply them with, the evidence they collect, the pace and the reason to care can differ.

A student should be able to close the app and finish this sentence in their own words.

> I’m working towards ___. I know I’m here because ___. Today I’ll ___ because ___. I’ll know it worked when ___. If I’m stuck, I know who can help.

## 1 · What changes on Monday morning

Imagine a fictional operations analyst, Mira. Her confirmed North Star is “By June 2027, I lead AI operations for my team, cutting weekly report preparation from four hours to two across three analysts.” Her team needs accurate reports. She has already observed the workflow, delivered it by hand, documented the baseline and gathered representative cases. Her last run quietly dropped a refund. These facts come from her work, not a guess about her job.

**When she returns**, the map opens at a marker labelled “Refund missing from your report”. Behind it is the short route from her last checked result to the next one. The destination remains visible. The next class appears separately, even if it is already teaching something else.

**When she asks why**, the app explains “You want to save two hours per report. If a refund goes missing, your team still checks every row. Compare the report you expected with what the tool returned before you change it.” It opens [Diagnose with a golden pair](https://100x-curriculum.vercel.app/c8/map-beta#L10/s06) at the relevant passage.

**When she acts**, the missing-refund case is already there, linked from her earlier work. She adds the actual result beside the expected result and identifies where they first diverged. She can save a partial attempt. If the input is confidential, she can keep it in its approved location and use a redacted case or a reviewer’s attestation.

**When she comes back**, she sees the result of the check. If the source omitted the refund, the next step is to check the source, not rewrite a prompt. If the evidence is inconclusive, the app asks for the missing comparison. If the fix holds on the agreed cases, she can measure the time on a real run. A passing test and a two-hour saving are two separate claims.

This is the essential loop to build first. Every link from class, calendar, search, feedback or support should bring the learner back to it.

## 2 · Where the current pieces fit

| Existing piece | Keep | Change in V2 |
|---|---|---|
| [C9 public explanation](https://100x-c9-upgrade.vercel.app/?from=new) | The same six stages take on different meanings for different goals | After sign-in, use the learner’s own words and work. Public examples never become a profile. |
| Launchpad | Existing onboarding questions, including constraints and draft goal | Import once, resolve identity, ask for corrections only. |
| [C9 directions and North Star](../../c9-map.html) | Four elements, stranger test, notes and checkpoints | Separate career starting point from lived observation. Move confirmed work beyond one browser. |
| [C8 beta](../../c8/map-beta/map.js) | Spatial zoom, notes, search, concept links and “How do I get here?” | Distinguish exploring a prerequisite trail from following a personal route. |
| [C9 calendar](../../c9-sheet.js) | Shared schedule, live sessions, sprint dates and fallback snapshot | Connect each event to preparation, work and a return link. A date changes the calendar, never someone’s mastery. |
| [First Proof](../first-proof-review/STANDARD.md) and [Capstone](../../c8/module-3/capstone/index.html) | Evidence standards and the question of what a stranger would believe | Surface the next unmet check during the work. Reuse evidence at later milestones with its original limits. |
| Student LMS in the sibling 100x-LMS repository | Enrollment, assigned facilitator, unit, submission, verification and rework models | Proposed private home for V2. Confirm active use and data coverage before depending on it. |
| [100x Tutor](../../c8/100x-tutor/SKILL.md), [Beginner Kit](../../c8/beginner-kit.html#s07) and [help-post builder](../../c8/tick-list.html#s06) | Source-backed teaching and existing channels | Offer help from the exact step with context the learner chooses to share. |

**Three meanings of “here” must never collapse into one.** Launchpad tells us what the learner brings. Checked work tells us what they can demonstrate now. The camera shows what they are looking at. Reading an advanced note, missing a class or panning across the map never moves the learner’s marker.

## 3 · What the student sees

Use one map with a persistent route summary. Keep three visible destinations in the interface, **My route**, **Explore** and **My work**. A calendar shortcut and **Get help** remain available at every stop. The goal and profile open from their respective pins.

### First visit

1. **Recognise me.** After sign-in, show the Launchpad draft in the learner’s words. “Is this still where you want to be?” Show a discreet source and date. A confirmed student sees Continue. No data means a Launchpad link or private matching help, with the course still browsable.
2. **Make the destination checkable.** Ask for only the next missing element among timeline, role or identity, specific work, and level, income or scale. Ask what an outsider could check on that date. A relative claim needs a baseline. Do not manufacture one. Offer the [lesson](https://100x-curriculum.vercel.app/c8/map-beta#b1/s02), a private review request and a way to revise. Until clear, this is the next step. Do not generate project, observation or pilot suggestions.
3. **Confirm where I stand.** Show a short editable summary of role, experience, industry, technical comfort, existing work, weekly capacity and track preference. Ask about only gaps that affect the next decision. Treat self-report as context. A learner can offer prior work for review.
4. **Reveal my route.** Show the goal, current position, one upcoming proof, and later milestones in lighter detail. Explain why the first stop was chosen and what could change it. Keep “This doesn’t fit” visible.
5. **Start.** Open one useful action. When discovery is due and the goal is clear, ask for one lived incident from the last seven days. Who tried to do what, where did it get difficult, and what happened? Leave the answer to the student. The rest unfolds as evidence arrives.

The program can collect background before the North Star exercise. The prerequisite applies to personalized advice. Existing scheduled teaching stays available throughout.

### Returning visit

| Situation | Primary action | What stays visible |
|---|---|---|
| Started a task | Resume the saved attempt at its last unfinished field | Why it matters and the definition of done |
| Class starts soon | Keep the personal step. Offer Join class beside it | Session time in local time, preparation and recording when available |
| Reviewed work needs another pass | Show one specific gap and reopen that attempt | Original evidence and reviewer’s exact feedback |
| Waiting for review | Show the status and a safe independent task if one exists | Who is reviewing, submission time and how to follow up |
| Bad week | Let the learner choose a smaller part of the same task | Original standard, real deadlines and what remains |
| Returning after an absence | Summarise what changed and offer one recovery action | Missed sessions grouped by relevance, with recordings |
| Goal or track changes | Preview what carries forward and what needs review | Previous route and evidence history |
| Program finished | Open a private proof record and next outcome check | What was demonstrated, what is still unknown, and when to revisit |

### The map at different scales

| Scale | Student question | Visible detail |
|---|---|---|
| Whole journey | Where am I going? | Personal destination, current pin, major proof milestones, optional branches |
| Territory | Why is this part here? | Capability in plain language, then its technical name. Show which later proof depends on it. |
| Route segment | How do I get there? | Previous checked work, next stop and the dependency between them |
| Stop | What do I do now? | One action, reason, time range if known, example of acceptable evidence and help |
| Concept | Why this lesson? | Relevant passage, linked prerequisite, worked example, student’s own prior artifact |
| Practice and notes | Can I do it? | Full source, exercise, saved attempt, submission and return to route |

Reuse the beta’s seven reading depths inside this hierarchy. Keep zoom continuous. Tapping a stop or searching can jump directly to the relevant level. Preserve the camera position, note scroll and draft on Back. A visible **Recenter** always returns to the next action. Exploring a future stop explains what it depends on without replacing the active route.

Retain the existing terrain colours. Use a blue location marker, coral route, distinct check shapes and a star for the goal. Dim unrelated roads. Give scheduled sessions a calendar icon. Keep label collisions away from the active stop. On phones, centre that stop above a collapsible sheet, with an equivalent ordered list, large tap targets, keyboard access, visible focus and reduced motion. No critical action depends on pinch, hover or canvas.

## 4 · How the same concept becomes personally useful

Start with the four outcomes identified in the C8 Capstone material. They are starting points for writing examples. Let a learner correct the interpretation, combine outcomes or choose their own. Do not infer these categories from Launchpad’s binary question.

**Shared concept** — Diagnose a failure by comparing input, expected output and actual output, then identifying the cause. The lesson and correctness standard are identical. These fictional examples assume a clear goal and a real failure the learner already brought.

| Intended outcome | Why the failure matters | What the learner could show |
|---|---|---|
| Win paying clients | A wrong quote makes a prospective client redo the work | Redacted quote, expected amount, source of the discrepancy and corrected rerun. A sale needs separate proof. |
| Build a product people keep using | The second visit fails to recover saved work | Reproducible returning-user case, fix and retest. Check actual return usage later. |
| Lead AI adoption at work | Missing refunds force a full manual check | Matched report cases, failure cause and real before/after time under the same quality checks |
| Move into an AI role | An interviewer needs to see how the candidate made a decision | Failure trace, competing explanations, test that separated them and remaining limits. An offer is separate. |

### The rule for every concept page

A curriculum author writes the capability, why it matters, a failure it prevents, required prior knowledge, where it is reused, the source passage, the exercise and an observable check **once**. Link it to one or more program milestones. The app combines those facts with a confirmed outcome and relevant prior work.

- **Why for me?** Name a concrete risk to the student’s outcome. Never paste their job title into generic prose and call it personal.
- **Why now?** Point to the actual failed check or next milestone. If there is no connection, label this optional or say the link is unknown.
- **What do I bring?** Reopen the input, decision or example they already produced. Let them replace it.
- **What do I leave with?** Name the smallest new piece of evidence and the check that will be applied.
- **Where does it go next?** Show which later exercise will reuse it. The earlier [golden dataset lesson](https://100x-curriculum.vercel.app/c8/map-beta#L3/s05) feeds diagnosis, then evaluation and the final case study.

Show two sentences and one action by default. Expand the reasoning on demand. The student can challenge a recommendation with “Already done”, “Wrong example”, “Goal changed” or “I’m blocked”. Each has a concrete resolution in the [delivery rules](./delivery.md).

## 5 · One program across the whole journey

The following is a proposed capability sequence. Each cohort maps its actual sessions and requirements to it. C8 and C9 have different structures. Do not copy C8 assignments or dates into C9 without an instructor mapping.

| Program moment | What changes for the learner | What carries forward |
|---|---|---|
| Launchpad and North Star | Make the destination verifiable and confirm starting constraints | Versioned goal, source, baseline if applicable and realistic capacity |
| Orientation and first build | Learn to put something real in another person’s hands | Link, audience, what they could actually do, first feedback |
| Images, video and creative workflows | Communicate a result to the relevant person and repeat the process | Brief, asset and feedback, reused in a demo, pitch or handoff where relevant |
| Mid-capstone and critique | Explain a complete piece of work and respond to critique | Revision and the decision behind it |
| What to build and First Proof | Move from a lived incident to evidence of a cause, access, manual value and a testable claim | Observation, hypothesis, disconfirming result, manual runs, baseline and input/process/output record |
| Interfaces, APIs and storage | Turn a demonstrated process into a repeatable workflow | Usable link, real inputs, saved state and deterministic checks |
| LLMs, retrieval and evals | Identify where judgement is needed and measure failure | Expected outputs, actual outputs, test set and known limits |
| Agents and human oversight | Decide what can run independently and where someone must intervene | Decision boundaries, failure log and escalation example |
| Sprint, hackathon or capstone | Put the work in real hands, see what breaks and make a measured change | Usage evidence, before/after result, failures, revisions and a concise case |
| After the program | Revisit the original claim on its target date | Outcome reached, partially evidenced, changed or unverified, with a dated reason |

**My work** organises this material by claim and dates it. A student can trace a final result back to their original incident. Offer a selected, redacted case for a manager, hiring team or client. Default to private. A project can fail and still demonstrate excellent reasoning. A completed capstone never automatically marks the North Star reached.

## 6 · How students get help

**Get help** opens at the current stop. First ask “What’s getting in the way?” Keep the student’s existing attempt intact.

| Need | First response | Escalation |
|---|---|---|
| Goal or observation unclear | Ask for just the missing detail. Reopen their words. | Private support ticket or assigned reviewer, following cohort policy |
| Concept unclear | Open one source passage and one diagnostic question | Tutor or relevant office hour with a saved question |
| Setup or code failure | Link the exact troubleshooting entry and capture the attempted fix | For the C8 code guide, after 20 minutes, open the track channel with an editable draft |
| Submission or rubric dispute | Show the check, evidence and reviewer comment together | Request a second look on that attempt |
| Workload, access or personal constraint | Offer a smaller step or private support | Assigned facilitator or cohort operations |

Example draft for a technical channel, based on Mira’s fictional case.

> I’m working on the golden-pair exercise. I expected the refund to appear in the weekly total. The output omits it. I checked the original record, but I can’t tell whether it disappears during retrieval or summarisation. What should I inspect next?

Show recipient, privacy level and included fields before handoff. Never include private goals, employer data, raw logs or files by default. Let the student edit and copy the draft or open the approved channel. Opening Discord is not proof a question was sent. On return, ask whether the issue was resolved and let them save the fix next to the attempt.

**Facilitators** need a queue of students requesting help, unresolved reviews and repeated blockers. Each row opens the relevant attempt, permitted goal context and one decision. A reply should change what the learner sees on return. **Instructors** need aggregated confusing stops, recurring questions and broken resource links. **Operations** owns roster mismatches, channel destinations, ownership and schedule corrections. Keep these views separate from the student map.

## 7 · What to build first

Prove that one real student can go from a confirmed goal to one useful action and back after feedback. Build two connected examples, one early and one later, to test whether an artifact actually travels.

1. **Entry and direction.** Launchpad match, North Star clarification, starting profile, route overview, first relevant lived incident and a private help request.
2. **Work and return.** An existing manual case becomes a golden pair. Open the relevant lesson, revise an attempt, get a review, return to the exact missing check and show where the result is reused.

Use fictional profiles first, then a small opt-in group with existing work for the later example. Keep the public course intact. Defer full-program automatic routing, general chat, precise arrival forecasts, public portfolios, automatic messaging and broad content conversion until the pilot demonstrates value.

**Decision to expand.** A student can explain why the same lesson matters to them, do the next piece of work without staff translating the syllabus, find help, and return to improved evidence. The [delivery plan](./delivery.md) specifies how to build and test that claim.
