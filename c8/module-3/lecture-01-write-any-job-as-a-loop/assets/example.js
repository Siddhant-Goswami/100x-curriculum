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
  most: 3, rule: true, second: true, tries: 3
});
