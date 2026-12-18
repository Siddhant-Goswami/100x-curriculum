/* The example a learner can start from: a short copy of the instructor's own four files (github.com/Siddhant-Goswami/second-brain-example)
   and ten things he saved in one week of October. Same file in the browser and in Node. */
(function (root, ex) { if (typeof module === 'object' && module.exports) module.exports = ex; else root.LoopExample = ex; })(this, {
  job: 'From my list, pick the things that are worth my time this week.',
  about: [
    '# me.md',
    'My North Star: By June 2027, I am the co-founder of 100xEngineers who teaches its live classes, taking C8 students from a written North Star to one AI system they ship and verify themselves by demo day, each one creating real-world impact.',
    '',
    'How I judge what I save:',
    '- I save things that connect to what I am teaching C8 right now, like harnesses, evals, agent memory, and data.',
    '- I use papers, benchmarks, and explainers that give me a clear idea to hand students, not product launches or marketplace news.',
    '- I skip design tools, subagent advice, and general productivity tips that don\'t tie to a lesson.',
    '- I save posts about reading and checking AI-written code myself, because I teach that skipping understanding builds debt.',
    '',
    '# now.md',
    'This week I am working on: the first two lectures of Module 3 for Cohort 8.',
    'Time I have each day: 20 minutes to read.',
    '',
    '# told.md',
    'Say it the shortest, simplest way. I do not read long answers.',
    'Use the source I give you. Do not go searching somewhere else.',
    '',
    '# gaps.md',
    'It left out a post about founders building specialized models on company data. I would have led with it, because I teach that your own data is the source of truth.'
  ].join('\n'),
  list: [
    'Tobi Lutke endorses Patrick Collison\'s thoughts on personal agents subsidizing product quality',
    'Alok fine-tuned Qwen3.5-4B into a decision model, reaching 80% accuracy',
    'Aaron Levie says Prime Agent\'s 2,000-agent Rust rewrite shows where tokens go',
    'Levelsio says helping real-world businesses automate with AI is a lucrative opportunity',
    'Chris Saum wants to fund founders building specialized models on company data',
    'DHH says agents make obsessive performance tuning nearly free',
    'Aaron Levie says agents should eventually choose their own harness',
    'Felix Rieseberg shares a tutorial on being more ambitious when working with AI models',
    'Greg Isenberg recounts SF observations, including data brokers earning millions weekly selling company data to labs',
    'Ben Holmes muses about a closed-loop software factory where agents decide what to build'
  ].join('\n'),
  most: 3, rule: true, second: true, tries: 3,
  /* one real run of this example without a person (Groq, 18 Dec 2026), for a learner who has no key: _plan/module-3/lectures-1-2/trial.mjs */
  recorded: {"stop": "T", "tries": 3, "chats": 6, "secs": 7, "question": "", "record": ["try 1 of 3", "step  1  read   my files (215 words), my list (10 things)", "step  2  asked  the first chat: pick 3 at most", "step  3  got    3 picks: 5, 2, 9", "           5 | It left out a post about founders building specialized models on company data. I would have led…", "           2 | - I save things that connect to what I am teaching C8 right now, like harnesses, evals, agent m…", "           9 | - I save things that connect to what I am teaching C8 right now, like harnesses, evals, agent m…", "step  4  check  rule: 5 in my files · 2 in my files · 9 in my files", "step  5  asked  a second chat: does the line support the pick?", "step  6  check  second chat: 5 yes · 2 no · 9 no", "           2 no: line lists saving criteria, not specific relevance to fine‑tuned Qwen3.5 decision model", "           9 no: line is generic saving rule, not evidence of relevance to data‑broker observation", "step  7  again  not passed: go again, with the reason", "try 2 of 3", "step  8  asked  the first chat: again, with the reason", "step  9  got    3 picks: 5, 7, 9", "           5 | It left out a post about founders building specialized models on company data. I would have led…", "           7 | - I save things that connect to what I am teaching C8 right now, like harnesses, evals, agent m…", "           9 | - I save things that connect to what I am teaching C8 right now, like harnesses, evals, agent m…", "step 10  check  rule: 5 in my files · 7 in my files · 9 in my files", "step 11  asked  a second chat: does the line support the pick?", "step 12  check  second chat: 5 yes · 7 yes · 9 no", "           9 no: data broker story not directly tied to taught topics, only loosely related", "step 13  again  not passed: go again, with the reason", "try 3 of 3", "step 14  asked  the first chat: again, with the reason", "step 15  got    1 pick: 5", "           5 | It left out a post about founders building specialized models on company data. I would have led…", "step 16  check  rule: 5 in my files", "step 17  asked  a second chat: does the line support the pick?", "step 18  check  second chat: 5 no", "           5 no: line just notes a missing post, not a supporting reason", "stopped  tries used: 3 of 3"], "picks": [{"i": 4, "title": "Chris Saum wants to fund founders building specialized models on company data", "line": "It left out a post about founders building specialized models on company data. I would have led with it, because I teach that your own data is the source of truth", "rule": true, "judge": false, "why": "line just notes a missing post, not a supporting reason", "ok": false}]}
});
