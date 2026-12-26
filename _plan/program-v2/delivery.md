# Applied AI V2 · Delivery and validation

[Product plan](./README.md) · [Interactive study](./route-study.html)

This is a proposed implementation contract. The current repository and adjacent codebases establish what has been built locally. They do not establish which services are live, current, staffed or connected. No deployment, student import or database change is part of this plan.

## 1 · Decide ownership before writing another student record

**Recommended starting architecture.** Keep the open curriculum and stable links here. Put the signed-in program experience and its private API in the existing LMS if its enrollment and review records are authoritative. Package the map renderer so the authenticated application can render public tiles and a private overlay together. Open course links still work without an account. Avoid embedding the personal journey in an analytics-enabled public page.

A first engineering check must walk an authorized test enrollment from login through submission and review, verify the cohort roster, check facilitator access and identify the operator of each source. If the LMS is dormant or covers another cohort, run the study on fictional data first. For the real pilot, use the confirmed enrollment provider and a small instructor-managed review queue behind sign-in. Do not introduce a second live gradebook. Record the choice before building write paths.

| Fact | Proposed authority | Adapter and conflict behaviour |
|---|---|---|
| Identity, cohort and facilitator | Active enrollment roster | Resolve on the server. A submitted email by itself grants no access. Scope by enrollment, including returning students. |
| Background, constraints and draft goal | Launchpad submission plus student corrections | Begin with a restricted operator import. Later accept authenticated form events using the same validation and deduplication. |
| Current North Star | Version explicitly selected by the learner, with clarity and review status | Keep submission, confirmation, review and supersession separate. Reimport never overwrites it. |
| Confirmed execution path | Cohort decision and learner selection | Launchpad preference is tentative. If unsure, show common material and both options. Preserve evidence on switch. |
| Learning content and dependencies | Versioned curriculum manifest produced here | Fail publication on missing required sources, prerequisite cycles or ambiguous mappings. |
| Class time, joining link and recording | Cohort schedule owner | Use one event ID across calendar and map, with timezone, cancellation, last sync and fallback snapshot. Never invent a recording. |
| Attempt and assessment | Existing unit submission and verifier or assigned reviewer | Link by enrollment, cohort unit and attempt ID. Reviewer decisions take precedence over generated hints. Preserve past attempts. |
| Support status | Actual ticket provider or facilitator record | Without an integration, store only draft, learner-reported follow-up and resolution. No inferred ticket state. |
| Career result | Learner’s dated outcome evidence and optional review | Record source, measure and observer. Never derive income, employment, adoption or mastery from visits. |

### Launchpad reconciliation

A read-only check of the larger C8 Sheet1 export found **231 submissions, 204 distinct non-empty emails after trimming and lowercasing, and three blank emails**. Of the 204 email groups, 22 occur more than once across 46 rows. Each of those groups contains different North Star text after trimming. This does not establish how many students are enrolled or whether the edits are substantive. Treat repeat rows as potentially meaningful revisions. Never add the older export to these counts.

45 submissions say “Not sure yet” on track. Among 227 submissions with whole-number text in both time fields, median normal capacity is 10 hours and median difficult-week capacity is 5 hours. 212 of those 227 report fewer hours in a difficult week. These are submission-level observations for design, not estimates of unique learners or defaults for an individual.

| Launchpad source | Use | Exclude or qualify |
|---|---|---|
| Submission ID, respondent ID, submitted time, enrollment contact | Reconciliation and revision history | Keep contact in the matching service. Respondent ID is not a login. |
| Q6–12 and follow-ups | Current context, work history, founder experience, coding familiarity and tentative path | Years of work never grant a skill automatically. Use industry for vocabulary only when relevant. |
| Q15–17 | Learner-selected weekly time and constraints | Keep unknowns unknown. Permit zero, ranges and corrections. Calendar includes lectures. |
| Q18–21 | Motivation, direction, desired result, underlying reason | Private by default. Do not assign a career category from the two standard answers. |
| Q22 | Verbatim draft plus editable structured fields | Review the actual statement. Filled does not mean clear. |
| Q23 | Offer relevant support when wanted | Avoid permanent risk labels or automatic disclosures. |
| Personal and sensitive fields outside this purpose | Leave in the source system | Do not import birth date, phone, funding or sacrifice narrative into route generation. |

1. **Stage.** Validate a versioned header mapping and cohort assignment. Use source form plus submission ID for idempotency. Quarantine unknown columns or missing required fields. Keep an import receipt with counts and errors, never response bodies in logs.
2. **Match.** Compare conservative normalized email with verified enrollment in that cohort. No fuzzy name matches, alias stripping or cross-cohort joins. Blank, ambiguous or unmatched cases go to an operator. Show no candidate details before identity is resolved.
3. **Resolve.** For repeat matches, establish ownership before exposing versions. Offer dated verified drafts privately and let the learner choose or rewrite. Preserve the original. Keep existing confirmed answers when a new draft arrives. Retry an identical import without creating duplicates.
4. **Recover old work.** The C9 map stores a goal, observation, notes and flags on the device. Offer an explicit preview and selected import on the original origin where accessible, or paste privately. Require ownership confirmation on shared devices. Never silently ingest local storage. Treat flags as self-report. Do not identify anonymous C8 checklist users by matching analytics.
5. **Confirm.** Show source, date and edit controls. Ask for the next missing fact only. Where a learner has no usable submission, offer the correct cohort form or the same minimal private prompts. A missing integration must not erase their work.

## 2 · Represent knowledge and progress separately

**Public content.** Build a cohort-independent capability catalogue and versioned cohort mappings. The C8 beta snapshot contains 27 note documents and 327 sections, including track variants. These are source sections, not 327 independent competencies. Group them by demonstrable ability. Start with the pilot only.

| Proposed object | Minimum fields |
|---|---|
| Capability | Stable ID, plain-language action, principle, failure prevented, rubric version, acceptable demonstration |
| Concept | Stable ID, source section and revision, track variants, summary, exercise and resource IDs |
| Milestone | Capability requirements, evidence definition, mandatory/optional status for this cohort, permitted alternatives |
| Relationship | From, to, kind, reason and author. Kinds include requires, teaches, practises, demonstrates, reuses and related. Only requires blocks a route. |
| Offering | Cohort, version, milestone, existing unit ID, concept refs, approved variants, session and support refs, publication state |
| Resource | Source URL, audience, track, status, owner and last check. Distinguish note, recording, exercise, template, office hour and submission. |

Use the beta’s generated IDs as locators, never as the only durable identity. Examples include b1/s02 for the four elements, L3/s05 for the dataset and L10/s06 for diagnosis. A lecture renumbering needs an alias. A new teaching standard needs a new version. An editor explicitly maps equivalence between code and no-code material and across cohorts. Never assume equivalent lecture numbers.

**Private state.** Extend existing records only for missing facts. All private records are bound to an enrollment and checked on the server.

- Profile version stores selected fields, provenance, effective date, confirmed changes and weekly override.
- Goal version stores original wording, target date, identity, specific work, measure, baseline if relative, proposed evidence, confirmation and reviewer decision. Keep clarity independent from whether a reviewer has seen it.
- Work item stores a claim, source attempt, evidence reference, redacted excerpt if permitted, scope, check result, assessor, rubric version and date. One artifact can support several claims, each checked independently.
- Route decision stores active goal version, current milestone, next action, supporting facts, reason, rule version, prior decision and overrides. Keep an audit trail of why a recommendation changed.
- Help request stores selected context, channel, owner when assigned, status and return location. Keep private feedback separate from channel drafts.
- Outcome observation stores target, actual value if known, measurement window, source and confidence or review state. Never treat a missing value as zero.

Prefer existing LMS tables for enrollment, cohort units, attempts and verification. In the local sibling repository inspect README.md, supabase/migrations/*initial_schema.sql, src/app/student/units/[cohortShipId]/page.tsx and the student submit and self-mark routes. The schema requires an execution path and a broad career track. Resolve that mismatch with undecided learners before import. Keep provisional preferences separate. Never silently choose Code or employment to satisfy a database constraint.

## 3 · Choose the next move

Define “shortest” as the least avoidable effort to reach the **next defensible proof**, subject to required program work and the learner’s constraints. No reliable basis exists yet for predicting time to a job or revenue. Keep later steps provisional.

1. If identity is unresolved, return a private matching action and public browsing. If the goal is missing, vague, expired without an outcome check or rejected on review, return the single relevant clarification or outcome check. Never generate discovery tasks in this state.
2. For a clear, confirmed goal, determine the next relevant capability and what would count as evidence with the learner. Keep mandatory program requirements explicit. Instructor review is needed for ambiguous mappings or contested equivalences, not every form edit.
3. Work backwards through authored prerequisites and eliminate only requirements already demonstrated at the right scope and rubric. A prior example can justify a check, not automatic credit. A prerequisite link in the beta is a teaching reference until an author confirms its meaning.
4. If an active attempt needs revision, surface its first unresolved check. If review is pending, preserve its status and offer at most one independent action. If blocked, show the appropriate help path. If no safe next step exists, explain what is pending.
5. Rank eligible actions by what unblocks the active proof, then required due dates, reuse of existing work, fit with today’s capacity and stable authored order. Fit the work around fixed class time. When capacity is exhausted, offer a pause, reschedule or private support. Keep real deadlines unchanged.
6. Present one action with the evidence behind it. Offer **Why this?**, **Already done**, **Doesn’t fit** and **Get help**. Recompute only on relevant changes. Preserve a started task unless invalidated. Explain any change with a before/after preview.

| Learner event | Expected consequence |
|---|---|
| “Already done” | Attach prior evidence or request a small check. Bypass redundant practice only after equivalence is established. Mandatory deliverables remain visible. |
| “Wrong example” | Remove the assumption, ask for the relevant context and allow a neutral example. Never infer a project from industry. |
| “Difficult week” | Offer a smaller saved part of the same evidence, for example one comparison today. Do not lower the rubric or promise the whole task fits. |
| Goal changes from promotion to consulting | Keep verified diagnostic skill. Re-examine audience, evidence and result. Team adoption cannot count as a paying client. |
| Track changes | Preserve common verified outcomes and drafts. Preview equivalent resources and missing checks. |
| Contributor edits the curriculum | Preserve pinned source versions for open attempts, display updated material and review changed standards before invalidating credit. |

**Generation boundary.** The pilot can use instructor-written explanations and deterministic rules. If a model is added, give it approved sources, a minimal confirmed context and the current evidence gap. It may paraphrase or ask one question. It may not create facts, pick a project, override assessment, infer a job offer or send messages. If grounding fails, show the original source and ask for review. Provide a link to the exact source and an editable reason for disagreement.

### One example of the private response

Illustrative contract, not an existing endpoint. The server derives enrollment from the session. The same object powers map, list and help return.

```json
{
  "goalVersion": "g3",
  "capability": "diagnose-output-failure",
  "milestone": "reliable-report",
  "state": "needs-rework",
  "why": "The team still checks every row because refunds disappear.",
  "reasonCodes": ["review_gap", "reuses_existing_case"],
  "action": "Compare the refund in the source, expected report and actual report.",
  "doneWhen": "Show where the values first diverge and the evidence for that claim.",
  "source": "/c8/map-beta#L10/s06",
  "resume": "attempt-2",
  "help": "technical-track",
  "nextClass": null
}
```

### Implementation seams

- Extend the [existing build](../map-beta/README.md) with validated capability and offering files beside authoring inputs. Generate a public manifest. Keep the existing exact-quote checks. Never hand-edit generated map data or emit any private data into static files.
- Separate camera, selected concept and active personal route in [map.js](../../c8/map-beta/map.js). Keep the bounded wayTo trail for “How do I learn this concept?” only. Render a separate ordered route from the private response. Test old hashes, reading depth and Back. Add an accessible list with the same actions.
- Read the schedule through one adapter. C9 currently has a module sheet, a fallback snapshot and a separate sprint list. Reconcile by event ID, never title alone. Mark stale or unavailable links. Assign an operations owner to repair them.
- Add private reads for current journey and work history. Use version-checked writes for goal selection, saved attempts and reviews. Route submission to the existing unit endpoint where available. Prevent repeated clicks creating duplicate attempts. If a write fails, show unsaved status, preserve local edits in memory and offer retry. A stale tab must compare revisions before overwriting.
- Give learners access to their own records, assigned reviewers only the context needed for their roster, and operators the minimum matching information. Test denied access across enrollments. No private data in URLs, public JSON, session replay, analytics, search logs or error reports. In particular, remove raw query capture inherited from beta search in private mode. Restrict artifact access, preview sharing, log administrative actions, and agree deletion, export and retention rules before using real data.

## 4 · Work sequence and release gates

The order below expresses dependencies. Staffing, live service status and review capacity are unknown, so these are deliverable gates rather than calendar promises.

| Stage | Lead and work | Exit condition |
|---|---|---|
| 0 · Verify | Program lead and engineering confirm roster, Launchpad version, active LMS, review owners, help destinations, deadlines and privacy boundaries. Capture the current usability baseline. | A test account completes a round trip. Each source has an owner and fallback. |
| 1 · Author | Instructor and designer map the two pilot journeys, checks, actual resources, goal examples and required versus optional work. Test the study with fictional profiles. | Two different goals explain one lesson differently. One unclear goal produces only a clarification. Instructor approves the reasons. |
| 2 · Connect | Engineering adds the restricted import, reconciliation report, confirmed goal and versioned content mapping. Test synthetic duplicates and permission failures. | Reruns are idempotent. No student can see a different person’s goal. Every mapping resolves or fails visibly. |
| 3 · Close the loop | Engineering and facilitator deliver a signed-in route, work record, note return, help draft, review and rework. | Student resumes from a second device, acts on one review and sees a changed next step. Reviewer can correct a bad recommendation. |
| 4 · Pilot | Research and operations observe a small opt-in cohort over two weeks, including at least one feedback cycle. | Pass the gates below or revise the failed interaction before expanding. |
| 5 · Expand | Content owners map additional high-use milestones one at a time, then more cohorts. | Each new stop has a reason, source, action, done check, fallback and accountable reviewer. Unmapped content remains searchable. |

**Operational guardrail.** Before opening seats, estimate weekly review load as participants × expected weekly submissions × median review minutes, plus resubmissions and private tickets. Measure the first week. Reduce pilot size or add owner coverage before promising a response time. Use a cohort feature flag. On rollback, keep submissions, disable new recommendations, and preserve access to the regular course, calendar and support.

### Pilot test and decision

Proposed targets, not observed results. Recruit 12 volunteers covering the four broad outcomes, mixed experience, undecided and confirmed tracks, phone use, limited time and at least two unclear goals. Include later-stage learners with prior work. Compare equivalent tasks on the existing experience and V2, alternating which comes first. Ask participants to explain decisions without prompting. Report raw counts and disagreements, not statistical claims from a small sample.

| Question | Measure and proposed go/no-go threshold |
|---|---|
| Can I orient myself? | At least 10/12 name their personal next action and why within 60 seconds of opening a prepared account. The right answer may be a goal clarification. |
| Is it personal? | At least 8 of 10 clear-goal participants connect the same lesson to their own proof in their own words. Use a denominator of eligible participants if the mix changes and retain the 80% target. |
| Can I act and recover? | At least 10/12 can save, leave, resume and locate the relevant support route without staff intervention. |
| Does the guidance hold up? | A facilitator independently agrees with at least 80% of proposed steps. Inspect every disagreement and any suggestion to skip required work. |
| Does it produce progress? | Track eligible students who return with new or improved checkable evidence within seven days, time to resolution, and review minutes. Compare against the baseline and interview those who stopped. Do not scale on clicks alone. |
| Is it safe to expand? | Zero cross-student disclosures, invented evidence, false passes or project recommendations while the goal is unclear. Any failure pauses rollout. |

Use an allowlist of events such as route opened, reason viewed, action resumed, draft saved, help opened, attempt submitted, review returned and evidence accepted. Record coarse identifiers, route version and durations only. Read activity is diagnostic. Use verified attempts for claims of progress. Revisit career outcomes separately on each goal’s target date.

### Regression scenarios before every release

- Blank email, shared address, two different drafts, a returning student in two cohorts, stale import and sign-out on a shared device.
- Vague or expired North Star, relative goal without baseline, confirmed goal with changed measure, disputed review and no mapping.
- Uncertain track, prior evidence, blocked prerequisite, review pending, a missed class and a zero-hour week.
- Broken link, renamed concept, unavailable schedule, failed save, conflicting edit, duplicate submit and Back from full notes.
- Keyboard-only route, reduced motion, narrow phone, large text, offline return, inaccessible artifact and a public link opened while signed out.
- Learner can browse while blocked, private help stays private, and course completion never fabricates a career outcome.

**First backlog item.** Put the same reviewed failure in front of two learners with different goals. Ask each what the lesson is for, what they would do next and what they would show someone afterwards. If the answers are interchangeable, fix the connection between goal and evidence before converting more content.
