/* The dates from 17 Dec 2026 to Demo Day. The calendar page (/c8/calendar) and the curriculum map both read this file: change a date here and both follow.
   Agreed with Siddhant on 17 Dec 2026 (capstone due moved to Sun 21 Feb the same day). Hand-ins sit on the day before a lecture. Not decided, so not listed: hackathon results, the Demo Day shortlist.
   kind: lec = lecture, due = hand-in or lock, out = something is released, hol = holiday, hack = hackathon, build = time to build, demo = Demo Day, soft = recommended only
   sm = the label on a phone, when the kind has none.
   t = title in the list, s = short label inside a calendar day, note = one line under the title, m = Module 3 lecture number, cap = also shown on the map's capstone stop */
var C8_DATES = [
  {date:'2026-12-17', kind:'soft', t:'First version of Assignment 2', s:'First version', note:'Recommended.'},
  {date:'2026-12-18', kind:'lec', m:1, t:'Write any job as a loop', s:'Lecture 1', note:'What it reads, how it checks, when it stops.', href:'/c8/module-3/lecture-01-write-any-job-as-a-loop/notes', link:'Read the notes'},
  {date:'2026-12-19', kind:'lec', m:2, t:'Build a small agent and run it', s:'Lecture 2', note:'One line starts it. It shows you every step it took.', href:'/c8/module-3/lecture-02-build-a-small-agent/build', link:'Build your agent'},
  {date:'2026-12-20', kind:'due', t:'Assignment 2 due', s:'Assignment 2 due', note:'On the LMS. Unlocks Module 3.', href:'/c8/module-2/lecture-16-deriving-harness-engineering/card', link:'Open Assignment 2'},
  {date:'2026-12-22', kind:'out', cap:1, t:'Capstone problems released', s:'Problems out', note:'Pick one, or bring your own.', href:'/c8/module-3/capstone', link:'Read the five problems'},
  {date:'2026-12-25', end:'2027-01-01', kind:'hol', t:'Holiday', s:'Holiday', note:'No lectures.'},
  {date:'2027-01-02', kind:'lec', m:3, t:'Say which steps stay yours', s:'Lecture 3', note:'Sort every step: rule, LLM or person.'},
  {date:'2027-01-07', kind:'due', cap:1, t:'Your own capstone problem due', s:'Own problem due', note:'Only if you bring your own.', href:'/c8/module-3/capstone/self-check', link:'Run the self-check'},
  {date:'2027-01-08', kind:'lec', m:4, t:'Make it stop and ask you', s:'Lecture 4', note:'It pauses before anything that cannot be undone.'},
  {date:'2027-01-09', kind:'lec', m:5, t:'Prove that it works', s:'Lecture 5', note:'Score ten runs, then fix one thing that failed.'},
  {date:'2027-01-14', kind:'due', cap:1, t:'Capstone problem locked', s:'Problem locked', note:'For everyone. No changes after this.'},
  {date:'2027-01-15', kind:'lec', m:6, t:'Let it run without you', s:'Lecture 6', note:'It runs on a schedule, and a person reviews.'},
  {date:'2027-01-15', end:'2027-01-18', kind:'hack', cap:1, t:'72-hour hackathon', s:'Hackathon', note:'Fri 9 PM to Mon 9 PM IST, on your capstone.'},
  {date:'2027-01-19', end:'2027-02-20', kind:'build', t:'Build your capstone', s:'Build', note:'No lectures. Ask for help on Discord.'},
  {date:'2027-02-07', kind:'soft', cap:1, t:'Your agent is in someone\'s hands', s:'In use', sm:'Use', note:'The last day to start two weeks of real use.'},
  {date:'2027-02-21', kind:'due', cap:1, t:'Capstone due', s:'Capstone due', note:'Then we review every project.'},
  {date:'2027-03-07', kind:'demo', cap:1, t:'Demo Day and graduation', s:'Demo Day', note:'In person, in Bangalore.'}
];
