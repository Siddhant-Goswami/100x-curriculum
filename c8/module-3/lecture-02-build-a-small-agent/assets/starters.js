/* Tasks a learner can start from. Each one is a real kind of weekly work with a goal line to edit, a sample input for
   people who have nothing to paste right now, a sketch of the files, and one example of each kind of check.
   Nothing here is added to an agent without the learner seeing it and being able to change it. Same file in Node. */
(function (root, ex) { if (typeof module === 'object' && module.exports) module.exports = ex; else root.AgentStarters = ex; })(this, {
  scaffold: [
    '# me',
    'I am a [your role] at [where you work].',
    'The people who read this work: [who they are, what they care about].',
    '',
    '# how I judge this task',
    '- Good work on this task [what it always has].',
    '- I never [what you would not send].',
    '- [one more thing only you would notice].'
  ].join('\n'),
  list: [
    { id: 'reply', title: 'Reply to an email', sub: 'A customer, a client, a vendor. You answer a few of these every day.',
      goal: 'From one email I received, write the reply I would send.',
      inputName: 'the email', inputHint: 'Paste one real email from this week. Take out names if you need to.',
      input: 'Subject: Invoice 2291 still not corrected\n\nHi,\n\nThis is the third time I am writing about invoice 2291. You billed us for 40 seats and we have 32 since October. I was told on 2 December that a corrected invoice would come "in a day or two". It is now the 19th and our finance team is closing the year on the 23rd.\n\nCan someone tell me when we will get it? If this is not sorted before the 23rd we will have to hold the payment.\n\nRegards,\nMeera Nair\nOperations, Kestrel Logistics',
      rule: { type: 'max_words', value: '120' }, q: 'Does it give one date by which the thing will be done?' },
    { id: 'update', title: 'Write my weekly update', sub: 'Rough notes in, the update your manager or client reads out.',
      goal: 'From my rough notes of the week, write the update I send on Friday.',
      inputName: 'my notes', inputHint: 'Paste your notes from this week, as rough as they are.',
      input: 'mon - onboarding flow v2 shipped to 10% of users, drop at step 3 still 38%\ntue - call w/ Ravi (design), he wants to cut step 3 fully, eng says 2 days\nwed - sick\nthu - pricing page copy, 3 versions, legal has not replied on the refund line\nfri - step 3 experiment plan written, not started. need decision from Anita: cut it or test it?\nblocked: legal on refund copy, 4 days now\nnext week: run step 3 test if approved, pricing page live by wed',
      rule: { type: 'max_words', value: '150' }, q: 'Does it say what I need from the reader, and by when?' },
    { id: 'actions', title: 'Meeting notes to actions', sub: 'Who does what, by when. Nothing that was not said.',
      goal: 'From the raw notes of one meeting, list who does what by when.',
      inputName: 'the notes', inputHint: 'Paste the notes or the transcript of one meeting.',
      input: 'Sync, Thursday. Present: Karan, Dee, Imran, me.\nKaran: the vendor quote came in at 4.2L, we budgeted 3.5. He thinks he can get them to 3.8 if we commit for a year. Will call them tomorrow.\nDee: landing page is ready but the form does not send to the CRM. Imran said he would look at the webhook, maybe Monday.\nI said we cannot launch on the 28th without the form working.\nImran: also the analytics tag is missing on the pricing page. Nobody picked this up.\nDee asked who signs off the final copy. No answer. I think it is me.\nNext sync Tuesday.',
      rule: { type: 'has', value: 'by' }, q: 'Is every action something a person in the notes said they would do, or that the notes say is open?' },
    { id: 'post', title: 'First draft of a post', sub: 'One idea from your notes, in your voice.',
      goal: 'From one idea in my notes, write a LinkedIn post in my voice.',
      inputName: 'the idea', inputHint: 'Paste one idea, a few lines, the way you wrote it down.',
      input: 'idea: we stopped doing weekly status meetings 2 months ago. replaced with a written update every friday, 150 words max, one ask at the end. first 2 weeks people hated it. now: decisions happen in the doc comments by monday. meeting time down ~3 hrs a week per person. the thing nobody expected: juniors ask more questions in writing than they ever did on calls.',
      rule: { type: 'not', value: 'game changer' }, q: 'Does the first line say something specific that happened, not a general claim?' },
    { id: 'screen', title: 'Check something against my criteria', sub: 'A resume, a proposal, a vendor quote. Yes, no or maybe, with the reason.',
      goal: 'From one resume, say yes, no or maybe for the role in my files, with the reason.',
      inputName: 'the resume', inputHint: 'Paste one resume, proposal or quote as text.',
      input: 'Sana Qureshi\nProduct analyst, 3 years\n\nFinlo (fintech, 60 people), Jan 2024 to now\n- Own the weekly growth dashboard for the lending team (SQL, Metabase)\n- Found that 22% of loan applications dropped at the bank-statement upload step; worked with design on a fix that took it to 13%\n- Run the experiment review every other Friday\n\nBrightcart (ecommerce), 2022 to 2023\n- Reporting analyst. Built daily sales reports in Excel and Looker\n\nTools: SQL, Python (pandas, basic), Metabase, Looker, Excel\nEducation: B.Com, Pune University, 2021\nNotice period: 60 days',
      rule: { type: 'quotes', value: '' }, q: 'Does the reason point to something that is in the resume, not something assumed?' },
    { id: 'own', title: 'A task of my own', sub: 'One thing you do every week that takes more than half an hour.',
      goal: '', inputName: 'the input', inputHint: 'Paste one real thing this task starts from.', input: '',
      rule: { type: 'max_words', value: '150' }, q: '' }
  ]
});
