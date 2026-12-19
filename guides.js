/* Worksheets that sit on a stop of the Module 2 map.
   Keyed by stop id, then by track ('code', 'nocode', or 'all'). The map renders whatever is here;
   lecture titles, tools and outcomes still come from the Google Sheet. Edit text here, not in the HTML.
   Source: the Office Hour Guide, Checklist, Beginner Resources, Practice Set and Post-Read Notes for
   Building UI (code track, 1 October 2026). */
var GUIDE_LINKS = {
  /* Fill these in when the links exist. Empty means the item renders as plain text. */
  discordCode: '',       /* the code track channel on Discord */
  discordSupport: '',    /* a support ticket on Discord */
  submitForm: '',        /* the Assignment 1 submission form */
  lmsFirstInterface: '/c8/module-2/lecture-02-what-is-an-interface/notes', /* Lecture 2 post-read notes */
  essay: '',             /* Siddhant's essay on language as the interface, when ready */
  webinar: '',           /* Sridev's webinar recording, when uploaded */
  /* Known links */
  postRead: '/c8/module-2/lecture-03-building-ui/notes',  /* Lecture 3 code track post-read notes */
  practiceSet: '/c8/module-2/lecture-03-building-ui/practice-set',
  aarav: 'https://docs.google.com/document/d/1hmt3C81bok7wzrSx2nn1xEvJleeBbumnyQugXcklETg/edit?tab=t.1k1ewmgjta8l',
  wtbExample: '/c8/module-2/what-to-build/aarav-example',  /* What to build: Aarav's Discovery to MVP, worked example */
  wtbHub: '/c8/module-2/what-to-build/',
  wtbNotes: '/c8/module-2/what-to-build/idea-to-app-notes',  /* Week 0 Idea to App workshop, post-read notes */
  l01Hub: '/c8/module-2/lecture-01-orientation/',
  l01Notes: '/c8/module-2/lecture-01-orientation/notes',  /* Lecture 1 Orientation and State of AI 2026, post-read notes */
  l02Hub: '/c8/module-2/lecture-02-what-is-an-interface/',
  l02Notes: '/c8/module-2/lecture-02-what-is-an-interface/notes',  /* Lecture 2 What is an interface, post-read notes */
  l03Hub: '/c8/module-2/lecture-03-building-ui/',  /* Lecture 3 Building UI, code track */
  l03Notes: '/c8/module-2/lecture-03-building-ui/notes',
  l03Practice: '/c8/module-2/lecture-03-building-ui/practice-set',
  wtbA1: '/c8/module-2/what-to-build/assignment-1',  /* Assignment 1: First Proof brief */
  hackathon: '/c8/module-2/hackathon/',  /* the hackathon page: problems, five moves, rules, schedule, submit */
  golden: 'https://docs.google.com/document/d/1qg8zt7yHflGM7ojtnUBSPj2e_I3ACYapztGZQnzJa_c/edit?tab=t.0',
  python: 'https://www.python.org/downloads/',
  vscode: 'https://code.visualstudio.com/download',
  antigravity: 'https://antigravity.google/download',
  cursor: 'https://cursor.com/download',
  gradioDocs: 'https://gradio.app/docs',
  gradioQuick: 'https://www.gradio.app/guides/quickstart',
  gradioChat: 'https://www.gradio.app/guides/creating-a-chatbot-fast',
  bigbinaryPython: 'https://courses.bigbinaryacademy.com/learn-python/',
  hfJoin: 'https://huggingface.co/join',
  hfNewSpace: 'https://huggingface.co/new-space',
  hfGradioDocs: 'https://huggingface.co/docs/hub/spaces-sdks-gradio',
  dhh: 'https://www.youtube.com/watch?v=vDjW_dRyKXY',
  /* Lecture 4 · API as the second interface (pages live in c8/module-2/lecture-04-the-second-interface) */
  l04Hub: '/c8/module-2/lecture-04-the-second-interface/',
  l04Builder: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder',
  l04Groq: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s8',
  l04Aarav: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s4',
  l04Codes: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s6',
  l04Wire: '/c8/module-2/lecture-04-the-second-interface/playgrounds/the-wire',
  l04Notes: '/c8/module-2/lecture-04-the-second-interface/post-lecture/notes',
  l04Practice: '/c8/module-2/lecture-04-the-second-interface/post-lecture/practice-set',
  l04Network: '/c8/module-2/lecture-04-the-second-interface/post-lecture/network-tab',
  l04Keys: '/c8/module-2/lecture-04-the-second-interface/post-lecture/key-safety',
  l04Trouble: '/c8/module-2/lecture-04-the-second-interface/post-lecture/troubleshooting',
  l04Get: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s2',
  l04Traffic: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s7',
  l04KeyStep: '/c8/module-2/lecture-04-the-second-interface/playgrounds/request-builder#s9',
  l04Kit: '/c8/module-2/lecture-04-the-second-interface/post-lecture/kit',
  aaravApi: 'https://100x-curriculum.vercel.app/aarav',
  groqKeys: 'https://console.groq.com/keys',
  groqModels: 'https://console.groq.com/docs/models',
  groqLimits: 'https://console.groq.com/docs/rate-limits',
  /* Lecture 5 · Building APIs and backend (code track; pages live in c8/module-2/lecture-05-building-apis) */
  l05Hub: '/c8/module-2/lecture-05-building-apis/',
  l05Notes: '/c8/module-2/lecture-05-building-apis/notes',
  l05Trouble: '/c8/module-2/lecture-05-building-apis/troubleshooting',
  l05Practice: '/c8/module-2/lecture-05-building-apis/practice-set',
  l05Steps: '/c8/module-2/lecture-05-building-apis/practice-set#s02',
  l05Raw: '/c8/module-2/lecture-05-building-apis/practice-set#hld',
  l05Log: '/c8/module-2/lecture-05-building-apis/practice-set#s03',
  l05Verify: '/c8/module-2/lecture-05-building-apis/practice-set#s05',
  l05Submit: '/c8/module-2/lecture-05-building-apis/practice-set#s07',
  l05Stretch: '/c8/module-2/lecture-05-building-apis/practice-set#s08',
  httpie: 'https://httpie.io/app',
  publicApis: 'https://github.com/public-apis/public-apis',
  /* Lecture 6 · Databases and domain modelling (both tracks; pages live in c8/module-2/lecture-06-databases-and-domain-modelling) */
  l06Hub: '/c8/module-2/lecture-06-databases-and-domain-modelling/',
  l06Notes: '/c8/module-2/lecture-06-databases-and-domain-modelling/notes',
  l06Practice: '/c8/module-2/lecture-06-databases-and-domain-modelling/practice-set',
  l06Board: '/c8/module-2/lecture-06-databases-and-domain-modelling/practice-set#hld',
  l06Submit: '/c8/module-2/lecture-06-databases-and-domain-modelling/practice-set#s03',
  l06Trouble: '/c8/module-2/lecture-06-databases-and-domain-modelling/troubleshooting',
  l06Lab: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab',
  l06Things: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s1',
  l06Facts: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s2',
  l06Links: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s3',
  l06Files: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s4',
  l06Model: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s5',
  l06Arena: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s6',
  l06Yours: '/c8/module-2/lecture-06-databases-and-domain-modelling/playgrounds/modelling-lab#s7',
  l04ApiTable: '/c8/module-2/lecture-04-the-second-interface/post-lecture/practice-set#s04',
  /* Lecture 7 · Connect backend to the database (code track; pages live in c8/module-2/lecture-07-connect-backend-to-the-database) */
  l07Hub: '/c8/module-2/lecture-07-connect-backend-to-the-database/',
  l07Notes: '/c8/module-2/lecture-07-connect-backend-to-the-database/notes',
  l07Practice: '/c8/module-2/lecture-07-connect-backend-to-the-database/practice-set',
  l07Submit: '/c8/module-2/lecture-07-connect-backend-to-the-database/practice-set#s01',
  l07Setup: '/c8/module-2/lecture-07-connect-backend-to-the-database/practice-set#s02',
  l07Steps: '/c8/module-2/lecture-07-connect-backend-to-the-database/practice-set#s03',
  l07Errors: '/c8/module-2/lecture-07-connect-backend-to-the-database/practice-set#s04',
  l07Repo: 'https://github.com/Siddhant-Goswami/c8-db',
  /* Lecture 8 · End to end MVP (code track; pages live in c8/module-2/lecture-08-end-to-end-mvp) */
  l08Hub: '/c8/module-2/lecture-08-end-to-end-mvp/',
  l08Notes: '/c8/module-2/lecture-08-end-to-end-mvp/notes',
  l08Board: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard',
  l08File: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard#s06',
  l08Schema: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard#s12',
  l08Remember: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard#s15',
  l08Proof: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard#s18',
  l08Turn: '/c8/module-2/lecture-08-end-to-end-mvp/whiteboard#s20',
  fastapiTutorial: 'https://fastapi.tiangolo.com/tutorial/',
  /* Lecture 9 · LLMs from first principles (both tracks, pages in c8/module-2/lecture-09-llms-from-first-principles) */
  l09Hub: '/c8/module-2/lecture-09-llms-from-first-principles/',
  l09Notes: '/c8/module-2/lecture-09-llms-from-first-principles/notes',
  l09Practice: '/c8/module-2/lecture-09-llms-from-first-principles/practice-set',
  l09Line: '/c8/module-2/lecture-09-llms-from-first-principles/notes#s05',
  l09Rule: '/c8/module-2/lecture-09-llms-from-first-principles/notes#s09',
  l09Aarav: '/c8/module-2/lecture-09-llms-from-first-principles/notes#s10',
  l09TrackA: '/c8/module-2/lecture-09-llms-from-first-principles/practice-set#s02',
  l09Submit: '/c8/module-2/lecture-09-llms-from-first-principles/practice-set#s06',
  l09OfficeHour: '/c8/module-2/lecture-09-llms-from-first-principles/office-hour',  /* the Write the eval exercise, used by Practice set 2 */
  fpHub: '/c8/module-2/first-principles/',  /* self-paced course, eight chapters, one lesson per page; map stop FP before Lecture 11 */
  fpStart: '/c8/module-2/first-principles/01-sand-to-screen',
  ps2: '/c8/module-2/practice-set-2-write-the-eval/',  /* Practice set 2 brief: write the eval for the row tested in PS1 s04 */
  jasonWei: 'https://www.jasonwei.net/blog/asymmetry-of-verification-and-verifiers-law',
  delegation: '/c8/delegation-framework/',
  /* Lecture 10 · Tool calling and MCP (both tracks, pages in c8/module-2/lecture-10-tool-calling-and-mcp) */
  l10Hub: '/c8/module-2/lecture-10-tool-calling-and-mcp/',
  l10Notes: '/c8/module-2/lecture-10-tool-calling-and-mcp/notes',
  l10Practice: '/c8/module-2/lecture-09-llms-from-first-principles/practice-set#s04',  /* L10 adds one step to the L9 practice set */
  l10Golden: '/c8/module-2/lecture-10-tool-calling-and-mcp/notes#s06',
  l10Formula: '/c8/module-2/lecture-10-tool-calling-and-mcp/notes#s04',
  l10Proposals: '/c8/module-2/lecture-10-tool-calling-and-mcp/notes#s05',
  l10Reverse: '/c8/module-2/lecture-10-tool-calling-and-mcp/notes#s12',
  l10OfficeHour: '/c8/module-2/lecture-10-tool-calling-and-mcp/office-hour',  /* recap of the Tue 3 Nov office hour, bridges the sheet to Write the eval */
  /* Lecture 11 · Tool calling and MCP, part 2 (both tracks together, pages in c8/module-2/lecture-11-tool-calling-and-mcp) */
  l11Hub: '/c8/module-2/lecture-11-tool-calling-and-mcp/',
  l11Notes: '/c8/module-2/lecture-11-tool-calling-and-mcp/notes',
  l11Bench: '/c8/module-2/lecture-11-tool-calling-and-mcp/bench',
  l11BenchNotes: '/c8/module-2/lecture-11-tool-calling-and-mcp/bench-notes',  /* the Tool Bench walkthrough, written before the lecture; /notes is the post-read */
  l11SecondApp: '/c8/module-2/lecture-11-tool-calling-and-mcp/second-app',
  l12Hub: '/c8/module-2/lecture-12-building-with-tool-calling-and-mcp/',
  l12Notes: '/c8/module-2/lecture-12-building-with-tool-calling-and-mcp/notes',
  l12Practice: '/c8/module-2/lecture-12-building-with-tool-calling-and-mcp/practice-set',
  l12Code: 'https://github.com/Siddhant-Goswami/c8-tools',
  l13Hub: '/c8/module-2/lecture-13-retrieval-augmented-generation/',
  l13Notes: '/c8/module-2/lecture-13-retrieval-augmented-generation/notes',  /* notes with the whiteboard sketches inline; /whiteboard redirects here */
  l13Bench: '/c8/module-2/lecture-13-retrieval-augmented-generation/bench',
  l13Practice: '/c8/module-2/lecture-13-retrieval-augmented-generation/notes#s09',  /* Practice set 4 (the nine-line design card) is ON HOLD since 20 Nov 2026: the notes cover Q1 and Q2 only, s09 is gone; not linked from the card */  /* the Retrieval Bench: five questions about our notes, seven stations */
  l14Hub: '/c8/module-2/lecture-14-building-rag-apps/',
  l14Notes: '/c8/module-2/lecture-14-building-rag-apps/notes',  /* post-read of the 21 Nov code-track lecture: RAG Lab levels 1 to 4, whiteboard inline */
  l14Lab: '/c8/module-2/lecture-14-building-rag-apps/lab',
  l03NotesNoCode: '/c8/module-2/lecture-03-building-ui/notes-no-code',  /* no-code track post-read of the 26 Sep practical */
  l05NotesNoCode: '/c8/module-2/lecture-05-building-apis/notes-no-code',  /* no-code track post-read of the 9 Oct practical */
  l07NotesNoCode: '/c8/module-2/lecture-07-connect-backend-to-the-database/notes-no-code',  /* no-code track post-read of the 16 Oct practical */
  l08NotesNoCode: '/c8/module-2/lecture-08-end-to-end-mvp/notes-no-code',  /* no-code track post-read of the 17 Oct practical */
  l12NotesNoCode: '/c8/module-2/lecture-12-building-with-tool-calling-and-mcp/notes-no-code',  /* no-code track post-read of the 14 Nov practical */
  l14NotesNoCode: '/c8/module-2/lecture-14-building-rag-apps/notes-no-code',  /* no-code track post-read of the 21 Nov practical */
  l01OfficeHour: '/c8/module-2/lecture-01-orientation/office-hour',  /* recap of the 22 Sep office hour */
  l03OfficeHour: '/c8/module-2/lecture-03-building-ui/office-hour',  /* recap of the 1 Oct office hour */
  l06OfficeHour: '/c8/module-2/lecture-06-databases-and-domain-modelling/office-hour',  /* recap of the 15 Oct office hour */
  l14OfficeHour: '/c8/module-2/lecture-14-building-rag-apps/office-hour',  /* recap of the 24 Nov office hour */
  l15Hub: '/c8/module-2/lecture-15-building-a-second-brain/',
  l15Brief: '/c8/module-2/lecture-15-building-a-second-brain/your-brain',  /* the practice set started in the lecture; template repo Siddhant-Goswami/my-brain, zip in assets/ */
  l15Notes: '/c8/module-2/lecture-15-building-a-second-brain/notes',  /* post-read of the 27 Nov lecture, the instructor's own copy, whiteboard inline */
  l15Bench: '/c8/module-2/lecture-15-building-a-second-brain/bench',  /* the first three steps of the Lecture 16 bench (same script and runs, data-upto="3") */
  l15Brain: 'https://github.com/Siddhant-Goswami/100x-brain',  /* the 100x brain: raw/ sources, wiki/ pages, served at https://100x-brain.fastmcp.app/mcp by its server.py (FastMCP Gateway, redeploys on push to main); /api/brain forwards there */
  l16Hub: '/c8/module-2/lecture-16-deriving-harness-engineering/',
  l16Bench: '/c8/module-2/lecture-16-deriving-harness-engineering/bench',  /* replays recorded real-model runs (assets/runs/, built by _plan/lecture-16/record2.mjs); calls no model */
  l16Card: '/c8/module-2/lecture-16-deriving-harness-engineering/card',  /* Assignment 2 */
  l15Brain3d: '/c8/100x-brain/',  /* the 3D map of the 100x brain */
  l16Notes: '/c8/module-2/lecture-16-deriving-harness-engineering/notes',
  m1Notes: '/c8/module-3/lecture-01-write-any-job-as-a-loop/notes',  /* Module 3, Lecture 1 (Fri 18 Dec 2026): post-read notes in the instructor's voice, four sketches */
  m1Build: '/c8/module-3/lecture-01-write-any-job-as-a-loop/build',  /* the live build page, also at /loop */
  m2Notes: '/c8/module-3/lecture-02-build-a-small-agent/notes',  /* Module 3, Lecture 2: post-read notes from the 19 Dec transcript, in the instructor's voice */
  m2Example: '/c8/module-3/lecture-02-build-a-small-agent/example',  /* a full conversation with the coach skill: a Friday update, nine steps, five runs */
  m2Harness: '/c8/module-3/lecture-02-build-a-small-agent/harness',  /* tutorial: the same agent folder in Claude Code, Codex, Antigravity and Freehand */
  m2Skill: '/c8/module-3/lecture-02-build-a-small-agent/files/build-your-agent-coach.skill',  /* the same nine steps as a skill for a chat; SKILL.md sits in the folder beside it */
  m2Build: '/c8/module-3/lecture-02-build-a-small-agent/build',  /* Module 3, Lecture 2 (Sat 19 Dec 2026): the agent a learner builds on a task from their own job and keeps, also at /agent */
  bridgeNotes: '/c8/module-2/bridge-to-module-3/notes',  /* post-read of the Sat 12 Dec bridge lecture, the instructor's own copy, whiteboard inline */
  l11Checklist: '/c8/module-2/checklist/',  /* Before Lecture 11: everything from the probabilistic half so far, as ticks */
  groqPlay: 'https://console.groq.com/playground',
  l02Bridge: '/c8/module-2/lecture-02-what-is-an-interface/notes#s05',
  l07Police: '/c8/module-2/lecture-07-connect-backend-to-the-database/notes#s07',
  mcpSite: 'https://modelcontextprotocol.io/'
};

var HELLO_WORLD = [
  'import gradio as gr',
  'def greet(name):',
  '    return "Hello " + name',
  'demo = gr.Interface(fn=greet, inputs="text", outputs="text")',
  'demo.launch()'
].join('\n');

var CHAT_TEMPLATE = [
  'import gradio as gr',
  '',
  'GOLDEN_INPUT = (',
  '    "Every Monday I open Jira to check my weekly to-dos. "',
  '    "I pick the high-priority ones, pull the numbers from our dashboard, "',
  '    "write a short report for each, and send it to my manager on Slack."',
  ')',
  '',
  'GOLDEN_OUTPUT = """Repeatable steps I found:',
  "1. Open Jira and list this week's to-dos (every Monday)",
  '2. Pick the high-priority tasks (every Monday)',
  '3. Pull numbers from the dashboard (per task)',
  '4. Write a short report (per task)',
  '5. Send the report to your manager on Slack (per task)',
  '',
  'What to do with each step:',
  '1. Automate: a saved Jira filter lists them for you',
  '2. Keep human: you decide what matters this week',
  '3. Automate: export the same dashboard view each time',
  '4. Automate a first draft, keep human for the final edit',
  '5. Keep human until the draft is trusted',
  '',
  'This week: save one Jira filter for your high-priority to-dos."""',
  '',
  'def respond(message, history):',
  '    if "jira" in message.lower():',
  '        return GOLDEN_OUTPUT',
  '    return ("Tell me your weekly workflow step by step: "',
  '            "what you open first, what you do next, and who gets the result.")',
  '',
  'demo = gr.ChatInterface(',
  '    fn=respond,',
  '    examples=[GOLDEN_INPUT],',
  '    title="Aarav\'s Workflow Planner",',
  ')',
  'demo.launch()'
].join('\n');


var GUIDES = {};

GUIDES.L3 = { code: {
  hub: {link:'l03Hub', title:'Open the Lecture 3 pages', sub:'The notes with the whiteboard, and the practice set', more:[['l03Notes','Notes'],['l03Practice','Practice set'],['l03OfficeHour','Office hour, 1 Oct']]},
  name: 'Spec first, then forty lines',
  sub: 'Office hour companion · 1 October 2026',
  keep: 'Implementation is the last step. Write the spec (North Star, observation, hypothesis, one user, golden input and output pairs, a verifier) before you open an editor. Once the spec exists, the first version of your app is a template: the golden input and golden output pasted in as text, a four-line function that returns one or the other, and a chat interface Gradio gives you for free. Intelligence comes next week. The interface does not care where the answer comes from.',
  ideas: [
    ['You derive the interface. You do not choose it.', 'Write the ideal input and the ideal output first, replay what your user will do with that output, and the interface falls out of the replay. The room voted 17 to 13 for a search box; one follow-up question overturned the vote.'],
    ['Ten golden pairs before one line of code.', 'One input and one output is an example. Ten to twenty pairs, gathered from real users, is something to build against. The same dataset returns in Probabilistic for evals.'],
    ['The verifier is a threshold, worked in minutes.', 'A good output clears a number you wrote down before you built anything. Without a threshold it is a demo, not impact.'],
    ['Vibe code or first principles: the difference is control.', 'Build the same chat twice, one prompt to a builder and once in Python where you can point at the input, the process and the output in every line. Write a three-line review.'],
    ['Gradio is a learning medium, not a production tool.', 'The point of a terrible-looking UI in Python is to understand how a machine takes instructions. Streamlit, for data-heavy fronts, comes next.']
  ],
  rule: 'Spec before setup. Setup before template. Template on localhost before any link. Do not skip ahead; each stage is how you find out the previous one actually worked.',
  stages: [
    {id:'spec', name:'The spec', short:'Spec', sub:'Do this first', visual:'vote',
     intro:'One page, written before you open an editor. Track A: your own user. Track B: take the Aarav discovery document, replace Aarav with yourself, and write your own weekly workflow as the observation. Track B is not a lesser option; it is the fastest way to have a spec tonight.',
     ticks:[
       {id:'ns', t:'North Star written', how:'Timeline, role, scale, specific thing. Someone outside the cohort could verify it.'},
       {id:'obs', t:'Observation from lived experience', how:'Something you watched happen, or do yourself every week (Track B).'},
       {id:'hyp', t:'Hypothesis', how:'One sentence that can fail. If automated X, then user gets Y.'},
       {id:'user', t:'One named user', how:'A real person, or you (Track B). Not a segment.'},
       {id:'pair', t:'At least one golden input and output pair', how:'Produced by doing the task manually. Both written out in full.'},
       {id:'verif', t:'Verifier', how:'Written criteria for what makes the output good. Who or what checks it.'}
     ]},
    {id:'setup', name:'Setup', short:'Setup', sub:'Six ticks tonight', visual:'hello',
     intro:'Four things stand between you and a working app: a language the machine understands, a place to write it, one folder with one file, and two commands. Install only what is listed here, and nothing else tonight.',
     ticks:[
       {id:'py', t:'Python installed', how:'python --version (or python3 --version on Mac) prints a number. Windows: tick "Add Python to PATH" on the first installer screen.', cmd:'python --version', link:'python', linkLabel:'python.org/downloads'},
       {id:'ide', t:'An IDE installed', how:'VS Code, Antigravity or Cursor opened once. Unsure: take VS Code. Do not spend tonight comparing them.', links:[['vscode','VS Code'],['antigravity','Antigravity'],['cursor','Cursor']]},
       {id:'file', t:'Folder + app.py', how:'Folder open in the IDE (File, Open Folder), app.py visible in the sidebar. The .py tells the machine this is Python.'},
       {id:'pip', t:'pip install gradio', how:'In the IDE terminal (View, Terminal). Ends with "Successfully installed gradio". Mac: pip3 if pip is not found.', cmd:'pip install gradio'},
       {id:'run', t:'python app.py runs', how:'Terminal prints http://127.0.0.1:7860 and the browser shows the app.', cmd:'python app.py'},
       {id:'log', t:'Error log started', how:'A text file with three columns: error text, what you tried, what fixed it. The office hour reviews the log, not the screenshot of success.'}
     ]},
    {id:'template', name:'The template', short:'Template', sub:'Forty lines, four that matter', visual:'template',
     intro:'The file Siddhant ran live. Everything in it is either the interface or text you already wrote on your whiteboard. There is no intelligence yet; that is deliberate. The app mocks the intelligence with the golden pair so you can test the whole loop before any model is involved.',
     ticks:[
       {id:'hello', t:'Hello World ran', how:'Type a name, get "Hello name" back. Do this first, so the first thing you debug is your setup and not your logic.'},
       {id:'chat', t:'Chat template ran unchanged', how:"Click the example, get Aarav's plan back; type hi, get the follow-up question."},
       {id:'gin', t:'Your golden input pasted in', how:'GOLDEN_INPUT is your text.'},
       {id:'gout', t:'Your golden output pasted in', how:'GOLDEN_OUTPUT is your text.'},
       {id:'trig', t:'Trigger word changed', how:'The if statement looks for a word that always appears in your golden input.'},
       {id:'shot', t:'Screenshot taken', how:'Browser showing your golden output in the chat.'}
     ]},
    {id:'link', name:'The link', short:'Link', sub:'Optional this week', optional:true, visual:'deploy',
     intro:'Build and test locally first. Everything you do online is the same file; the only difference is a link other people can open. The link is for your 2 to 5 users. It is not the assignment.',
     ticks:[
       {id:'hf', t:'Hugging Face account created today', how:'Required for everyone. New accounts must be 30 days old before they can use a free Space, so the clock starts now.', link:'hfJoin', linkLabel:'huggingface.co/join'},
       {id:'space', t:'Space created (if the account is 30+ days old)', how:'New Space: Gradio SDK, start blank, ZeroGPU hardware, paste your tested app.py, commit. "Embed this Space" gives the link.', link:'hfNewSpace', linkLabel:'huggingface.co/new-space'},
       {id:'phone', t:'Link opened on your phone', how:'If it opens on a different device, it is live.'}
     ]}
  ],
  actions: [
    {id:'spec', t:'Post your one-page spec in the code track channel', how:'Deadline: before the next code lecture. Track B counts.'},
    {id:'shot', t:'Post a localhost screenshot and your error log in the same thread'},
    {id:'hf', t:'Create a Hugging Face account today'},
    {id:'manual', t:'Run the task manually for 2 to 5 real users', how:'Or for yourself, five times, if Track B. Write down the inputs and outputs you produced; those are your golden pairs.'},
    {id:'python', t:'Finish the Big Binary Python prerequisite', how:'If any line of the template was unreadable to you. The lectures will not teach Python syntax.', link:'bigbinaryPython', linkLabel:'Learn Python'}
  ],
  next: 'Next code lecture: the body of respond becomes an LLM API call, so the app answers anything your user types and not just the word jira. Then Streamlit as a second interface, then the database so conversations are stored, then the hackathon.',
  errors: [
    ['python is not recognised / command not found', 'PATH not set during install (Windows), or Mac uses python3', 'Windows: reinstall and tick Add Python to PATH. Mac: use python3 and pip3'],
    ['No module named gradio', 'pip installed into a different Python than the one running', 'python -m pip install gradio (so pip and python match), then run again'],
    ['Address already in use / port 7860', 'The previous app is still running', 'Close the old terminal or press Ctrl+C in it, then run again'],
    ['IndentationError / SyntaxError', 'A line was pasted with wrong spacing or a missing quote or bracket', 'Re-copy the template exactly; Python counts the spaces at the start of a line'],
    ['Browser shows nothing', 'The URL was retyped wrong, or the terminal was closed', 'Click the link the terminal printed; keep that terminal open while you test']
  ],
  commands: [
    ['python --version', 'Prints the installed Python version', 'Tick 1. Mac: python3 --version'],
    ['pip install gradio', 'Downloads Gradio and what it depends on', 'Tick 4. Mac: pip3 if pip is not found'],
    ['python -m pip install gradio', 'Same install, forced to use the Python you run', 'When you see No module named gradio'],
    ['python app.py', 'Runs your file and prints the local URL', 'Tick 5, and every time you change the file'],
    ['Ctrl+C', 'Stops the running app (in the terminal)', 'Before running again, and when you see Address already in use']
  ],
  install: [
    ['Python 3', 'python', 'python.org/downloads', 'The language. The official page detects your OS. Windows: tick Add Python to PATH.'],
    ['VS Code', 'vscode', 'code.visualstudio.com', 'Free IDE. The default if unsure.'],
    ['Google Antigravity', 'antigravity', 'antigravity.google', 'Alternative. Free with generous limits. Pick one IDE only.'],
    ['Cursor', 'cursor', 'cursor.com', 'Alternative. Paid plan needed for its models. Fine if you already have it.'],
    ['Gradio', 'gradioDocs', 'pip install gradio', 'The library that draws the chat or form interface. Installed from the terminal, not downloaded.']
  ],
  read: [
    ['Post-read notes: Building UI, Design to Code', 'postRead', "The derivation of Aarav's interface and the first Gradio code. Sections 12, 13 and 15 are the setup sections."],
    ['Practice set: Replay Before You Render', 'practiceSet', 'The exercise this office hour was built on. Track A and Track B are defined here.'],
    ['Aarav discovery document', 'aarav', 'The Track B starting point. Replace Aarav with yourself.'],
    ['Golden pair template', 'golden', 'The format for input, output and verification plan.'],
    ['Post-read notes: The First Interface', 'lmsFirstInterface', 'Why an interface exists, and the input, process, output frame every later lecture reuses.'],
    ['Big Binary Python prerequisite', 'bigbinaryPython', 'Python syntax: variables, functions, if, return. Do it if the template was hard to read.'],
    ['Gradio quickstart', 'gradioQuick', 'The official two-minute version of Hello World with gr.Interface.'],
    ['Gradio chatbot guide', 'gradioChat', 'gr.ChatInterface explained: the interface the template uses.']
  ],
  words: [
    ['Terminal', 'Where you type commands: Command Prompt or PowerShell on Windows, Terminal on Mac, or View, Terminal inside your IDE.'],
    ['IDE', 'A notepad for code that can also run it and show errors. VS Code is one.'],
    ['pip', "Python's installer. pip install X fetches library X from the internet."],
    ['Library', 'Code someone else wrote that you import. Gradio is a library.'],
    ['import', 'The line at the top of a file that loads a library. import gradio as gr lets you write gr.ChatInterface.'],
    ['def', 'Defines a function: a named block of code that takes inputs and returns an output.'],
    ['return', 'Hands the output back. The function stops at the first return it reaches.'],
    ['if', 'Runs the next indented lines only when the condition is true.'],
    ['String', 'Text inside quotes. GOLDEN_INPUT is a string.'],
    ['Variable', 'A name that holds a value. GOLDEN_OUTPUT is a variable holding a string.'],
    ['localhost', 'Your own computer, as a web address: http://127.0.0.1:7860. Nobody else can open it.'],
    ['Port', "The number after the colon. 7860 is Gradio's default."],
    ['PATH', 'The list of places your operating system looks for programs. If Python is not on it, the terminal cannot find it.'],
    ['Traceback', "Python's error report. Read the last line first; it names the error."],
    ['Spec', 'One page: North Star, observation, hypothesis, one user, golden pairs, verifier. Written before any code.'],
    ['Golden pair', 'One real input and the output you would be proud to return for it, produced by doing the task manually.'],
    ['Verifier', 'Written criteria for what makes an output good, from domain expertise. Can be scored by a person or a model.'],
    ['Mocked intelligence', 'Returning the golden output from a stored string so the whole loop can be tested before any model is involved.'],
    ['ZeroGPU', 'The only free hardware on Hugging Face Spaces now. Two Spaces per account, after the account is 30 days old.']
  ],
  deploy: [
    ['Hugging Face Spaces', [['hfJoin','Sign up'],['hfNewSpace','New Space'],['hfGradioDocs','Gradio on Spaces docs']], 'Shown in the office hour. Free ZeroGPU, two Spaces, account must be 30 days old. Create the account today.']
  ],
  unstuck: [
    ['Setup or template error, under 20 minutes in', 'Read the last line of the traceback, check the errors table above, try the fix once.'],
    ['Same error after 20 minutes', 'Post in the code track channel: exact error, what you tried, screenshot. Pair with another first-time coder; swap screens.'],
    ['Not sure if your spec is right', 'Post it in the code track channel; Siddhant picks examples from there.'],
    ['North Star or observation question', 'Support ticket on Discord, so it can be tracked.'],
    ['You fixed something', "Reply in the thread. Your fix is someone else's blocker."]
  ],
  post: [
    ['Spec, template screenshot, error log, setup questions', 'Discord, code track channel', 'discordCode'],
    ['North Star or observation feedback', 'Discord, support ticket', 'discordSupport'],
    ['Assignment 1 submission (due Fri 9 Oct)', 'The submission form, plus the assignments channel', 'submitForm']
  ],
  helpPost: ['Error (exact text):\n  ModuleNotFoundError: No module named \'gradio\'', 'What I tried:\n  pip install gradio (said already installed), restarted the IDE', 'Screenshot:\n  [attached: terminal + the line in app.py]'],
  submit: [
    ['Spec', 'Observation, North Star, hypothesis with a number and a stop rule, one named user with designation, input, output.'],
    ['Golden dataset', 'At least 10 input and output pairs, each input written as the user would type it. Track B: 3 new pairs of your own.'],
    ['Verifier', 'Baseline, threshold, the arithmetic, and one example of an output that fails it.'],
    ['Replay note', 'Your pre-replay pick, the follow-up question, the final interface, and the one-line reason.'],
    ['Screenshots', 'Hello World and your chosen interface, both running on localhost on your machine.'],
    ['Code', 'Your app.py, with a comment marking input, process and output.'],
    ['Error log', 'Every error hit, with cause and fix.'],
    ['Three-line review', 'Vibe coded versus first principles: what each gave you, and the difference.']
  ],
  optional: [
    ['DHH, Rails World 2026 opening keynote', 'dhh', 'Why the person who built Ruby on Rails now writes 3% Ruby and the rest in English.'],
    ["Sridev's webinar on video generation with Opus 5.5", 'webinar', 'Optional. Relevant if your output is video. Recording to be uploaded.'],
    ["Siddhant's essay on language as the interface", 'essay', 'The 2023 thesis the chat-versus-form debate keeps landing on. To be shared when ready.']
  ],
  kw: 'checklist spec setup template link gradio python pip localhost hugging face spaces hello world golden pair verifier error log ide vs code antigravity cursor office hour worksheet deploy'
}};

/* Lecture 4 · API as the second interface · combined, both tracks (3 October 2026).
   Source: c8/module-2/lecture-04-the-second-interface/_plan/lecture-plan-v2.md */
GUIDES.L4 = { all: {
  hub: {link:'l04Hub', title:'Open the Lecture 4 pages', sub:'Request Builder, practice set, notes and troubleshooting', more:[['l04Builder','Request Builder'],['l04Practice','Practice set'],['l04Notes','Notes']]},
  name: 'Four things in, two things out',
  sub: 'After the lecture · 3 October 2026 · both tracks',
  deadline: 'Practice set',
  keep: 'Every request between two machines carries four things: an address, an action, a key, and a package in a format both sides agree on. Every reply carries two: a code and a package. You did not memorise these; the machine taught them to you in Round Three, one error at a time. This week you send real requests with them, from the Request Builder, ending with a model behind your request.',
  ideas: [
    ['4xx is yours, 5xx is theirs.', 'The machine does not guess. A 400, 401, 404 or 405 means one part of your request was wrong, and the code tells you which.'],
    ['Create, Read, Update, Delete.', 'What you want is a CRUD action. The HTTP method is how it is spelled on the wire: POST, GET, PUT or PATCH, DELETE. A Google search is a GET, but asking an LLM is a POST: a Create, because a new reply is added to your conversation.'],
    ['The door is deterministic. What comes through it is probabilistic.', 'Aarav\'s service returns the same diagnosis twice. A model on Groq returns different words to the same request. Which one is right, and who decides? That is the verifier.'],
    ['The key and the data live in a backend.', 'A key in a web page ships to every visitor, and a page forgets everything on refresh. UI, then backend, then the model. That backend is what both tracks build in the Lecture 5 practical.']
  ],
  rule: 'Do the Request Builder steps in order. Before every Send, predict the status code. Pick your track at the top of the page for the Python or no-code version of each step.',
  stages: [
    {id:'lecture', name:'In the lecture', short:'Lecture', sub:'Done in class',
     intro:'Round Three, the six parts, the CRUD quiz and Aarav\'s workflow. Tick these if you can do them without looking; if not, read the notes first.',
     ticks:[
       {id:'four', t:'I can name the four parts of a request', how:'Address, action, key, package.'},
       {id:'two', t:'I can name the two parts of a reply', how:'Code and package.'},
       {id:'crud', t:'I can match each CRUD action to its method', how:'Create POST, Read GET, Update PUT or PATCH, Delete DELETE.', link:'l04Notes', linkLabel:'Lecture notes'}
     ]},
    {id:'requests', name:'Real requests', short:'Requests', sub:'Request Builder steps 1 to 6',
     intro:'All in the browser. Nothing to install.',
     ticks:[
       {id:'get', t:'A 200 from a Read, and a space turned into %20', how:'Step 2.', link:'l04Get', linkLabel:'Step 2'},
       {id:'post', t:'A 200 from a Create, with my text at json.text', how:'Step 3.'},
       {id:'aarav', t:'A 201 key and a 201 diagnosis from Aarav\'s real service', how:'Step 4. Send twice: identical.', link:'l04Aarav', linkLabel:'Step 4'},
       {id:'break', t:'Caused a 400, 401, 404 and 405 on purpose', how:'Step 5. Predict each code first.'},
       {id:'codes', t:'Sent all eight whose-fault cards', how:'Step 6.', link:'l04Codes', linkLabel:'Step 6'}
     ]},
    {id:'model', name:'Traffic and a model', short:'Model', sub:'Request Builder steps 7 to 9',
     intro:'Read your own requests in DevTools, then put a model behind one. Model: openai/gpt-oss-120b. Use your own free Groq account; limits are per account.',
     ticks:[
       {id:'devtools', t:'Found all five parts of my request in DevTools', how:'Step 7.', link:'l04Traffic', linkLabel:'Step 7'},
       {id:'key', t:'Groq key created', how:'console.groq.com/keys. Copy it once. Never paste it in Discord.', link:'groqKeys', linkLabel:'console.groq.com/keys'},
       {id:'ok', t:'A 200 from Groq, sent twice, two different answers', how:'Step 8. Write one line on which you would trust.', link:'l04Groq', linkLabel:'Step 8'},
       {id:'where', t:'Found my key in DevTools and know which box it belongs in', how:'Step 9: UI, backend, model. The backend holds it.', link:'l04KeyStep', linkLabel:'Step 9'}
     ]},
    {id:'submit', name:'Practice set', short:'Submit', sub:'Before the Lecture 5 practical',
     intro:'Five items, posted in the Discord channel. Step 10 of the Request Builder leads into it.',
     ticks:[
       {id:'design', t:'Designed my API', how:'Every request: CRUD action, method, address, package in, reply with codes. At least one model call. Every key marked with its box.', link:'l04Practice', linkLabel:'Practice set'},
       {id:'posted', t:'All five items posted in the Discord channel'}
     ]}
  ],
  actions: [
    {id:'a1', t:'Keep going on Assignment 1', how:'Due Fri 9 Oct, on its own track.'},
    {id:'oh', t:'Office hour, Thu 8 Oct, 8:30 pm IST: steps 1 to 8 done and a draft API table', how:'Bring one question in the template, and any request that would not work, with its status code.', link:'l04Trouble', linkLabel:'Office hour'},
    {id:'wire', t:'Optional: The Wire', how:'Why a request has exactly these parts, from Morse code to JSON.', link:'l04Wire', linkLabel:'The Wire'}
  ],
  next: 'Next: Lecture 5 practical, Fri 9 Oct. The code track sends a raw request from the Gradio chat to the model in Python; the no-code track builds it in Antigravity. The backend holds the Groq key and sits between your UI and the model. Lecture 6, Sat 10 Oct: where should the diagnoses live?',
  errors: [
    ['401 from Groq', 'Key missing or mistyped, a space copied with it, or Bearer missing', 'Paste the key again. The header is Authorization: Bearer <key>'],
    ['404 from Groq', 'Model name typo, or a retired model (Llama 3.3 70B was retired on 16 Aug 2026)', 'Pick openai/gpt-oss-120b from the dropdown'],
    ['400 from Groq or Aarav', 'Broken JSON, usually a missing quote or comma, or the wrong field name', 'Use the pre-filled package; check the hint in the reply'],
    ['429', 'Too many requests this minute on your account, often from a shared key', 'Wait for the retry-after seconds; use your own key'],
    ['405 from Aarav', 'The right address with an action that door does not take', 'Same address, different action. The reply lists the allowed ones'],
    ['No reply at all', 'Offline, wrong host, or the browser blocked the request', 'Check the address letter for letter; try the other echo machine']
  ],
  read: [
    ['Lecture hub', 'l04Hub', 'What we did, your path this week, and the dates.'],
    ['Request Builder', 'l04Builder', 'The practice lab: ten steps, code and no-code.'],
    ['Practice set', 'l04Practice', 'The five things to submit.'],
    ['Lecture notes', 'l04Notes', 'Round Three, the six parts, the CRUD quiz, Aarav\'s workflow.'],
    ['Troubleshooting', 'l04Trouble', 'Search an error; see the part it points to and the fix.'],
    ['Reading the Network tab', 'l04Network', 'Your own requests, then ChatGPT\'s, part by part.'],
    ['Keys', 'l04Keys', 'Bearer, where keys live, and what to do when one leaks.'],
    ['Kit', 'l04Kit', 'Every link and command, the Python bridge and the no-code mapping.'],
    ['The Wire', 'l04Wire', 'Optional: six problems from Morse code to JSON, and the part each became.'],
    ['Aarav\'s Diagnosis Service', 'aaravApi', 'The real machine from Round Three. Open it: the reply lists its doors.']
  ],
  words: [
    ['API', 'The interface between two machines: requests in, replies out.'],
    ['Endpoint', 'One address on an API, like /aarav/diagnoses.'],
    ['Method', 'How HTTP spells the action: GET, POST, PUT, PATCH, DELETE.'],
    ['CRUD', 'Create, Read, Update, Delete. The four things you can want.'],
    ['Header', 'A line written on the envelope, read without opening the letter. The key travels in one.'],
    ['Bearer', 'Whoever bears this key gets in. That is why a leaked key is revoked.'],
    ['Body', 'The package inside the request or reply.'],
    ['JSON', 'A text format, not a language. Keys and values in curly braces.'],
    ['Status code', 'The number on every reply. 2xx worked, 4xx yours, 5xx theirs.'],
    ['Rate limit', 'How many requests you may send in a window. Past it, 429.']
  ],
  kw: 'api http https rest json crud create read update delete get post put patch status code 200 201 400 401 404 405 429 500 header authorization bearer key groq gpt-oss network tab devtools request builder practice lab practice set aarav diagnosis troubleshooting'
}};

/* Lecture 5 · Building APIs and backend · code track practical (9 October 2026).
   Source: the practice set Google Doc "100x_C8_PracticeSet_No_Cushions" (it calls this Live Lecture 06; the map numbers it 5). */
GUIDES.L5 = { code: {
  hub: {link:'l05Hub', title:'Open the Lecture 5 pages', sub:'Practice set with the live request, prediction log and verification note', more:[['l05Notes','Notes'],['l05Practice','Practice set'],['l05Trouble','Troubleshooting']]},
  name: 'No cushions',
  sub: 'After the practical · 9 October 2026 · code track',
  deadline: 'Practice set',
  due: 'Due date to be announced',
  keep: 'Connect your Gradio app to an LLM with a raw requests.post, and prove the reply helps by checking it against your golden pair. A 200 means the machine understood you, not that you helped anyone.',
  ideas: [
    ['Four questions read any machine.', 'Address, action, key, package. Answer them and you can wire any API into an app without leaning on someone else\'s code.'],
    ['A passenger enjoys the comfort of a car. A driver understands its controls and knows what to do when things go wrong.', 'Comfort without understanding comes at the cost of control. In software, SDKs, libraries, no-code/vibe-coding tools are like comfortable passenger seats. They make the journey easier by hiding the machinery underneath. But hidden machinery doesn\'t disappear. When something breaks, what you understand determines what you can fix. To drive software machines, understand its controls: APIs, endpoints, authentication, requests, and responses. Use abstractions for comfort. Build understanding for control.'],
    ['A 200 is not a verdict.', 'A working answer still failed because it did not solve the problem. The status code proves the call worked. Only your verifier proves the reply helps.'],
    ['Minimum path.', 'No extra parameters, no chat history handling, no changed interface, no renamed functions. The diff from the echo app is the process and nothing else.']
  ],
  rule: 'Predict the status code before every request. Track A uses your own observation (preferred); Track B uses Aarav\'s workflow diagnoser if your Assignment 1 is not finished. Same five steps either way.',
  stages: [
    {id:'machine', name:'Test the machine', short:'Machine', sub:'Steps 1 to 3 · before any code',
     intro:'Start from what you have, then talk to the model in the browser before writing Python.',
     ticks:[
       {id:'echo', t:'My Lecture 3 Gradio chat runs and echoes my input unchanged', how:'Step 1. No process yet.', link:'l05Steps', linkLabel:'Step 1'},
       {id:'raw', t:'A POST to Groq from httpie.io/app, with my prediction written first', how:'Step 2. https://api.groq.com/openai/v1/chat/completions, model openai/gpt-oss-20b, key in the Authorization header.', links:[['httpie','httpie.io/app'],['l05Raw','Practise on the page']]},
       {id:'prompt', t:'My prompt plus my user\'s real input sent in the browser, reply read as my user would', how:'Step 3. Track B: start from the lecture\'s prompt for Aarav.', link:'l05Raw', linkLabel:'The raw request'}
     ]},
    {id:'cushion', name:'Rip off the cushion', short:'Code', sub:'Step 4 · Python',
     intro:'Same address, action, key and package, now in Python. Write it yourself: the code is short enough that writing it is the learning.',
     ticks:[
       {id:'post', t:'The echo replaced with requests.post, returning only the content field', how:'No Groq or OpenAI SDK in the final file. The address, action, key and package all in one file.', link:'l05Steps', linkLabel:'The shape of the change'},
       {id:'env', t:'The key read from an environment variable, never written in the file', how:'Set it in the terminal. Blur the key in every image you post.', cmd:'export GROQ_API_KEY=gsk_your_key_here'},
       {id:'fails', t:'Two deliberate failures logged: a wrong model name and a missing or wrong key', how:'Predicted code, actual code and the error message for each.', link:'l05Log', linkLabel:'Prediction log'}
     ]},
    {id:'verify', name:'Verify', short:'Verify', sub:'Step 5 · your golden pair',
     intro:'Track B: the target is the jargon in the plan. Fix it with a prompt: no jargon, one step at a time, the minimum action needed now.',
     ticks:[
       {id:'golden', t:'My golden input run through the app, reply beside my golden output', link:'l05Verify', linkLabel:'Verification note'},
       {id:'verdict', t:'A one-line verdict, one prompt change, and the reply after the change'}
     ]},
    {id:'submit', name:'Practice set', short:'Submit', sub:'Six deliverables',
     intro:'Post everything on the Discord code channel. Reviews go to the earliest submissions first.',
     ticks:[
       {id:'shots', t:'App screenshot and raw request screenshot, key not visible', how:'The Gradio chat with your user\'s real input and the reply; httpie.io/app showing POST, the full endpoint and a 200.'},
       {id:'files', t:'Code file, prediction log and verification note', link:'l05Submit', linkLabel:'What to submit'},
       {id:'q201', t:'Two sentences: why did the chat completions call return 200 and not 201?'},
       {id:'posted', t:'All six posted on the Discord code channel', link:'discordCode', linkLabel:'Discord code channel'}
     ]}
  ],
  actions: [
    {id:'stretch', t:'Stretch: any machine, four lines', how:'Pick a free API from the public-apis repository, answer the four questions in writing, call it with requests and print one field.', links:[['publicApis','public-apis'],['l05Stretch','Stretch']]},
    {id:'swap', t:'Optional swap test', how:'Point your chat app at another OpenAI-compatible endpoint by changing only the URL, key and model name. Note what else had to change.'},
    {id:'oh', t:'Bring anything still stuck to next week\'s office hour', how:'We run this exercise together there. Questions go on the channel, not in DMs; Monday and Tuesday are the reply slots.'}
  ],
  next: 'Next: building your own API, and how much protection it actually needs.',
  errors: [
    ['401', 'Key missing, mistyped, a space copied with it, or Bearer missing', 'The header is Authorization: Bearer <key>. Check the environment variable is set in the same terminal that runs the app'],
    ['404', 'Model name typo or a retired model, or a wrong address', 'Read the message: it says which. The model is openai/gpt-oss-20b'],
    ['400', 'Broken package: a missing field or the wrong shape for messages', 'Compare your json= with the package shown on the practice set page'],
    ['429', 'More than 30 requests in a minute on your Groq account', 'Wait a minute. You will not need more'],
    ['KeyError: \'choices\'', 'The request failed, so the reply has error instead of choices', 'Print r.status_code and r.json() first. Status code says whose fault; the message says what']
  ],
  read: [
    ['Lecture 5 overview', 'l05Hub', 'Passenger or driver, your path this week.'],
    ['Notes', 'l05Notes', 'The lecture, section by section.'],
    ['Practice set', 'l05Practice', 'The live request, prediction log, verification note and the six deliverables.'],
    ['httpie.io/app', 'httpie', 'Where the raw request screenshot comes from.'],
    ['Lecture 4 Groq step', 'l04Groq', 'Refresher: your first keyed request to Groq.'],
    ['Troubleshooting', 'l05Trouble', 'Search an error; see the part it points to and the fix.'],
    ['Keys', 'l04Keys', 'Where a key lives, and what to do when one leaks.']
  ],
  words: [
    ['SDK', 'Someone else\'s code wrapped around an API: comfort that hides how things work.'],
    ['requests.post', 'The Python call that sends a POST: address, headers with the key, and a JSON package.'],
    ['Environment variable', 'A value set outside your code, read with os.environ. Where the key lives.'],
    ['Content field', 'choices[0].message.content: the model\'s reply inside the package Groq sends back.'],
    ['Golden pair', 'One real input and the output you wrote by hand. The verifier for every reply.'],
    ['OpenAI-compatible', 'An API that takes the same package at the same path, so a swap is a new URL, key and model.']
  ],
  kw: 'building apis backend requests post raw request sdk cushion groq gpt-oss-20b httpie gradio echo golden pair verify verifier prediction log 200 201 401 404 environment variable env key practice set track b aarav jargon public apis stretch'
}};

/* Lecture 6 · Databases and domain modelling · combined session (10 October 2026).
   Source: the lecture transcript, the Modelling Lab (forked from the C7 memory-lab) and the Lecture 6 row of the sheet. */
GUIDES.L6 = { all: {
  hub: {link:'l06Hub', title:'Open the Lecture 6 pages', sub:'The Modelling Lab, practice set, notes and troubleshooting', more:[['l06Lab','The Modelling Lab'],['l06Practice','Practice set'],['l06Notes','Notes'],['l06OfficeHour','Office hour, 15 Oct']]},
  name: 'What is worth storing?',
  sub: 'After the lecture · 10 October 2026',
  deadline: 'Practice set',
  due: 'Before the office hour, Thu 15 Oct, 8:30 pm IST',
  keep: 'Aarav\'s app can think but cannot remember. Storage fixes that: start with a file, keep it on your server, and store only what your app\'s questions need. The lab turns "what is worth storing?" into three questions: what are the things, what does each have, how do they connect. Things become tables, facts become columns, links become pointers on the many side. Next week the same tables go into Supabase.',
  ideas: [
    ['It can think. It cannot remember.', 'Every request starts from nothing. The class fixed it without saying database: a memory.txt with who said what and when, sent back with the next prompt. That is storage.'],
    ['Storage lives on your server.', 'The user can wipe anything on their machine, and anyone can read it. Keys and stored data stay on a machine you control. Size decides where a piece lives; so do privacy and security.'],
    ['Your questions decide what is worth storing.', 'The least you need to carry on next time. Write the questions your app must answer, then store what they need and nothing else.'],
    ['The Create, Read, Update, Delete test.', 'A noun is a thing if the app can create, find, change and delete one on its own, and can have many. "High-priority" fails. A conversation passes.'],
    ['The many side points back.', 'One-to-many is most of every model. The pointer sits on the many side: conversation_id on messages. Many-to-many needs a third table, one row per pairing, and the facts of the pairing live there.'],
    ['History is a row. Files hold bytes.', 'A diagnosis is its own table so a new plan never erases the old one. A screenshot goes in file storage, and a row keeps its link.']
  ],
  rule: 'Write before you reveal: every Pause and think needs a line from you. Do not open Supabase this week; the model is a paper exercise on purpose.',
  stages: [
    {id:'board', name:'Your HLD', short:'HLD', sub:'Top of the practice set',
     intro:'The high-level design from class, drawn for your Assignment 1 app (no app yet? Aarav\'s, from memory), with storage drawn as a file on the server.',
     ticks:[
       {id:'io', t:'The user, with input and output marked', link:'l06Board', linkLabel:'Your HLD'},
       {id:'calls', t:'Numbered, nested boxes, and every API call drawn with its address and where the key lives'},
       {id:'store', t:'Storage drawn as a file on the server'},
       {id:'where', t:'A dashed zone per machine, and why each box lives there'}
     ]},
    {id:'aarav', name:'Aarav\'s model', short:'Aarav', sub:'Lab levels 1 to 5',
     intro:'The student is the builder; Aarav is the user. Five levels: call the things in his chat, stick on the facts, link every pair with its pointer, sort rows from files, then beat the boss level on the board you built.',
     ticks:[
       {id:'things', t:'Six things found in Aarav\'s chat', how:'users, conversations, messages, workflows, diagnoses, tools. And a reason why "high-priority" is not one.', link:'l06Things', linkLabel:'Level 1'},
       {id:'facts', t:'Every fact placed on its table, the screenshot held back', link:'l06Facts', linkLabel:'Level 2'},
       {id:'links', t:'Five pairs shaped and their pointers placed; the trace lights up end to end', how:'workflow and tools is the many-to-many: a third table, workflow_tools.', link:'l06Links', linkLabel:'Level 3'},
       {id:'files', t:'Eight cards sorted into rows or files', link:'l06Files', linkLabel:'Level 4'},
       {id:'model', t:'Boss level beaten: three product questions answered on your board, four API addresses landed', how:'The board has no dashed pieces.', link:'l06Model', linkLabel:'Level 5'}
     ]},
    {id:'arena', name:'The Arena', short:'Arena', sub:'Lab level 6',
     intro:'Six briefs, one move each. Done means every structural check is a tick; suggestions do not count.',
     ticks:[
       {id:'b1', t:'Aarav\'s workflow diagnoser, from a blank page', how:'The canonical model. These are the Lecture 7 tables.', link:'l06Arena', linkLabel:'The Arena'},
       {id:'b2', t:'Pet clinic, music library, corner bakery', how:'One-to-many; thing or fact; many-to-many with a quantity on the pairing.'},
       {id:'b3', t:'University grades, hospital assignments', how:'The fact of a pairing; history as a row.'}
     ]},
    {id:'yours', name:'Your model', short:'Yours', sub:'Lab level 7',
     intro:'Your Assignment 1 app. No app yet? Load Aarav\'s model and add one table of your own.',
     ticks:[
       {id:'q3', t:'Three questions my data must answer, written first', link:'l06Yours', linkLabel:'Level 7'},
       {id:'tables', t:'My tables drawn, every pointer on the many side'},
       {id:'self', t:'Five self-checks ticked, including one wrong state the model refuses'},
       {id:'files2', t:'Files my app stores, and the column with each link ("none" is fine)'},
       {id:'bridge', t:'My Lecture 4 API table with a table name beside every address', link:'l04ApiTable', linkLabel:'Your API table'},
       {id:'fill', t:'My HLD\'s storage box filled with my tables', link:'l06Board', linkLabel:'Your HLD'}
     ]},
    {id:'submit', name:'Practice set', short:'Submit', sub:'Before Thu 15 Oct, 8:30 pm IST',
     intro:'Four items, posted in the Discord assignments channel. Earliest posts are reviewed first.',
     ticks:[
       {id:'d1', t:'My HLD, storage box filled', link:'l06Submit', linkLabel:'What to submit'},
       {id:'d2', t:'Screenshot of Aarav\'s model with no dashed pieces'},
       {id:'d3', t:'Screenshot of the Arena at 6 / 6'},
       {id:'d4', t:'My model: picture, blueprint as text, files and bridge'},
       {id:'posted', t:'All four posted in the Discord assignments channel'}
     ]}
  ],
  actions: [
    {id:'oh', t:'Office hour, Thu 15 Oct, 8:30 pm IST', how:'Bring your HLD and the one pair you were unsure about. We walk through the models people posted.'},
    {id:'stretch', t:'Stretch: LinkedIn post automation', how:'A status cell and a one-to-one with a unique pointer.', link:'l06Arena', linkLabel:'The Arena'}
  ],
  next: 'Next: Lecture 7, Fri 16 Oct. The same tables, typed into Supabase, and a row that survives a refresh.',
  errors: [
    ['No table for …', 'The brief names a thing you have not given a table, or the name is too far from the brief\'s noun', 'Add it, or rename yours to the noun the brief uses'],
    ['… has no pointer to …', 'The link is in the brief but not in your tables', 'On the many side, add <other table>_id, tick points to, pick the table'],
    ['… points the wrong way', 'The one side carries a pointer to its many side', 'Remove it. One cell cannot hold many; the many side already has the link'],
    ['… must be marked unique', 'The brief says one row per parent and a plain pointer allows many', 'Tick unique on the pointer'],
    ['… is missing …, and that is the point of this brief', 'The column the brief is about is not on the row it describes', 'Re-read the brief\'s last line; usually it belongs on the pairing row'],
    ['Level 5 shows dashed boxes', 'Level 5 only draws what you placed', 'Click "place it" on the dashed piece']
  ],
  read: [
    ['Lecture 6 overview', 'l06Hub', 'The lecture in one line and your path this week.'],
    ['The Modelling Lab', 'l06Lab', 'Seven levels. Everything happens here.'],
    ['Notes', 'l06Notes', 'The lecture, from the whiteboard to what is worth storing.'],
    ['Practice set', 'l06Practice', 'Your HLD and the four deliverables.'],
    ['Troubleshooting', 'l06Trouble', 'Every cross the checker can show, and the fix.'],
    ['Lecture 4 practice set, your API table', 'l04ApiTable', 'The addresses that become tables.']
  ],
  words: [
    ['Storage', 'Anything that keeps things and gives them back: a file, a sheet, a database.'],
    ['Domain model', 'The smallest description of your user\'s world that still answers the product\'s questions.'],
    ['Thing', 'Created, read, updated and deleted on its own; many of them. Gets a table. The formal word is entity.'],
    ['Fact', 'What you need to recreate one of the thing. Gets a column. The formal word is attribute.'],
    ['Key', 'The row\'s address, usually id. Never repeats.'],
    ['Pointer', 'A column on the many side holding another row\'s key. The formal word is foreign key.'],
    ['Third table', 'One row per pairing when both sides are many. The facts of the pairing live there.'],
    ['Unique', 'No two rows share the value. A unique pointer makes a one-to-one.'],
    ['File storage', 'Where bytes live. The row keeps the link.']
  ],
  kw: 'database domain modelling modeling entities entity attribute attributes relationships relationship one-to-many many-to-many one-to-one primary key foreign key pointer join table third table supabase memory storage persistence rows files storage bucket er diagram modelling lab arena aarav practice set whiteboard high-level design hld memory.txt file client side server side worth storing api key gpt-oss'
}};

/* Lecture 7 · Connect backend to the database (Fri 16 October 2026). Storage is Lecture 8.
   Source: the Friday transcript, the c8-db repository (steps 01 to 04) and the Lecture 7 pages. */
GUIDES.L7 = { code: {
  hub: {link:'l07Hub', title:'Open the Lecture 7 pages', sub:'Notes with the whiteboard sketches, and the practice set', more:[['l07Notes','Notes'],['l07Practice','Practice set']]},
  name: 'The key leaves the browser',
  sub: 'After the lecture · 16 October 2026 · code track',
  deadline: 'Practice set',
  due: 'Before Lecture 8, Sat 17 Oct, 6 pm IST',
  keep: 'Three machines: the user\'s, yours, and the one you pay for. Strip your app to one function, put it behind a FastAPI route with Pydantic at the door, deploy it to Vercel, and keep the key in an environment variable on the only machine you control. In Lecture 8, that machine learns to remember.',
  ideas: [
    ['The hardest bugs are components on the wrong machine.', 'Nothing errors. Someone just spends your credits or your data vanishes. An LLM will make that decision for you if you do not. Decide where each piece lives before you type.'],
    ['Strip it to the function.', 'Remove every cushion and one function is left: input in, output out. That is what you deploy first. The UI can call it from anywhere once it has an address.'],
    ['Rent the machine.', 'Your laptop is personal: it sleeps, and it serves one person. Your own server is an independent house with its own locks and power backup. Vercel is the Airbnb. Free to start.'],
    ['Pydantic is the traffic police.', 'A route is a promise to the whole internet. Policy is "send me text". Enforcement is the two lines that reject anything else and name the rule. The same layer sits between an agent and your software.'],
    ['Read the status before you ask.', '401 is the key, 404 is the address, 500 is the server itself, and the fix for a 500 on Vercel is the Logs tab and then the environment variable, never a hardcoded key.'],
    ['Commit is a save. Push sends it up.', 'The repository keeps a change log of what you got wrong and how it improved. Keep the hackathon repository public.']
  ],
  rule: 'Keys live in environment variables: the terminal on your laptop, the dashboard on Vercel. Never in the file, never in a screenshot. Predict the status code before every call.',
  stages: [
    {id:'setup', name:'Before you start', short:'Setup', sub:'Practice set, section 02',
     intro:'The five things every step from here depends on. One LLM desktop app, not four.',
     ticks:[
       {id:'py', t:'Python locally and an IDE', link:'l07Setup', linkLabel:'Before you start'},
       {id:'gh', t:'A GitHub account and one public repository', how:'Repository is the project. Commit is a save. Push sends the saves up.'},
       {id:'vc', t:'A Vercel account, the CLI installed and logged in', how:'npm i -g vercel, then vercel login.'},
       {id:'llm', t:'One LLM desktop app that can see the project folder', how:'Codex, Claude Code, Hermes or OpenCode. Read every command it runs.'},
       {id:'key', t:'The Groq key set in the terminal', how:'export on Mac, $env: on Windows. Not in a file you will share.'}
     ]},
    {id:'steps', name:'The four steps', short:'Steps', sub:'Practice set, section 03',
     intro:'Steps 01 to 04 of the lecture, for your own app. No app yet? Do them for Aarav\'s diagnoser, then change the workflow to one you actually do.',
     ticks:[
       {id:'leak', t:'Witnessed the leak, then stripped my app to one function that runs from the terminal', how:'Input, output, process, in English first. Then the Python.', link:'l07Steps', linkLabel:'The four steps'},
       {id:'api', t:'The function behind a FastAPI route with a Pydantic input model; /docs shows it', how:'Fill the four dials before any code. uvicorn api.index:app --reload from inside the folder.'},
       {id:'deploy', t:'Deployed with vercel --prod, key added as an environment variable, a 200 from the full address', how:'New terminal, inside the API folder. The address needs /api/… on the end.'},
       {id:'client', t:'Gradio posts to the live URL, with no key and no Groq address in the file'}
     ]},
    {id:'submit', name:'Practice set', short:'Submit', sub:'Before Sat 17 Oct, 6 pm IST',
     intro:'Five items, posted in the Discord code channel. Earliest posts are reviewed first.',
     ticks:[
       {id:'d1', t:'My function in English and in Python', link:'l07Submit', linkLabel:'What to submit'},
       {id:'d2', t:'A /docs screenshot of my API'},
       {id:'d3', t:'My live URL and an httpie screenshot of a 200'},
       {id:'d4', t:'Gradio calling the live URL, and the file it runs from'},
       {id:'d5', t:'My error log: status, meaning, fix', link:'l07Errors', linkLabel:'Your error log'}
     ]}
  ],
  actions: [
    {id:'sat', t:'Lecture 8, Sat 17 Oct, 6 pm IST', how:'Bring the live URL and your Modelling Lab tables. The file dies, Supabase, end to end.', link:'l08Hub', linkLabel:'Lecture 8'},
    {id:'pyd', t:'Read about Pydantic beyond type checks', how:'The lecture\'s homework. It is the bridge between probabilistic and deterministic systems.', link:'fastapiTutorial', linkLabel:'FastAPI tutorial'},
    {id:'hack', t:'The hackathon starts after Lecture 8', link:'hackathon', linkLabel:'The hackathon page', how:'Sat 17 Oct, 9:00 PM IST to Tue 20 Oct, 9:00 PM IST. Six mandatory check-ins, graded on the attempt. A public repository.'}
  ],
  next: 'Next: Lecture 8, Saturday 6 pm. The same server gets memory: memory.txt dies on Vercel, the Lecture 6 tables become a Supabase schema, and the app goes live end to end.',
  errors: [
    ['401 from the leak page', 'No key in the request', 'That is the point. The key moves to the server, never into this file'],
    ['Model error from diagnose.py', 'A retired model name', 'Check the model name on the day and change one string'],
    ['404 from the deploy URL', 'The URL alone is not the route', 'POST to <url>/api/diagnose'],
    ['500 from /api/diagnose', 'The server failed, usually because the key is not on that machine', 'Read the Logs tab on the deployment, add GROQ_API_KEY under Environment Variables with the exact name, redeploy'],
    ['vercel asks about the wrong folder', 'It was run from the repository root', 'New terminal, cd into the step folder, run vercel again'],
    ['422 from your route', 'Pydantic rejected the package', 'Read the message: it names the missing or mistyped field. The body field must match the model'],
    ['Nobody can open my localhost link', 'It only exists on your machine', 'Send a screenshot, or deploy and send the vercel.app URL']
  ],
  read: [
    ['Lecture 7 overview', 'l07Hub', 'The lecture, step by step.'],
    ['Notes', 'l07Notes', 'What was said, in order, with the whiteboard sketches.'],
    ['Practice set', 'l07Practice', 'Setup, the four steps, the error log, five things to post.'],
    ['The lecture repository', 'l07Repo', 'Every step as a folder. Replace the function with yours.'],
    ['FastAPI tutorial', 'fastapiTutorial', 'Read it before asking an LLM to write the route.']
  ],
  words: [
    ['Repository', 'A project on GitHub: all its files and every save you made.'],
    ['Commit', 'A save of your progress with a one-line reason. Local until you push.'],
    ['Push', 'Send your commits from the laptop to the repository on the internet.'],
    ['Deploy', 'Put your code on a rented machine with a URL. vercel --prod is the production one.'],
    ['Environment variable', 'A named value the machine holds outside the code. Where keys live.'],
    ['Endpoint', 'One address on your API with one action, such as POST /api/diagnose.'],
    ['FastAPI', 'The Python framework that turns a function into an endpoint in four lines and documents it at /docs.'],
    ['Pydantic', 'The data validation library FastAPI uses. The traffic police for everything that arrives.'],
    ['Business logic', 'The one function that takes the input and makes the output. Everything else is around it.'],
    ['CLI', 'Command line interface. The Vercel and GitHub CLIs let your terminal, or your LLM desktop app, talk to those machines.']
  ],
  kw: 'connect backend database deploy vercel github commit push repository fastapi pydantic validation traffic police environment variable env var groq key leak 401 404 500 httpie uvicorn docs gradio client api/diagnose business logic codex claude code hermes opencode hackathon practice set'
}};

/* Lecture 8 · End to end MVP (Sat 17 October 2026, 6 pm IST). The storage half that was planned as Lecture 7 Part 2.
   Source: the c8-db repository (steps 01 to 08) and the Lecture 8 whiteboard. Notes and a practice set follow the session. */
GUIDES.L8 = { code: {
  hub: {link:'l08Hub', title:'Open the Lecture 8 pages', sub:'The overview, the notes and the whiteboard', more:[['l08Notes','Notes'],['l08Board','Whiteboard']]},
  name: 'The server remembers',
  sub: 'Lecture 8 · 17 October 2026 · code track',
  deadline: 'Done equals',
  due: 'A classmate posts "verified" next to your URL',
  keep: 'A database is a machine at an address, and SQL is its package. The file on your server dies with the machine, so storage moves to Supabase, reached with the same four dials as Groq. The key stays on your server, and the UI is one fetch.',
  ideas: [
    ['The file is memory too.', 'On Vercel the machine is thrown away after every answer. memory.txt works on your laptop and returns a 500 live. Two writers at once lose a plan even locally.'],
    ['Call it before it has a shape.', 'Fill the four dials and POST with httpie before any table exists. The error says the machine does not know what a diagnosis is.'],
    ['SQL is the paper model, typed.', 'A thing is a create table, a fact is a line in it, a link is references on the many side. The Lecture 6 question is the last line of the schema.'],
    ['Raw call first, then the cushion.', 'The SDK hides the address and the headers. Make the httpie call first so you know what is under an error.'],
    ['Gradio was hiding three things.', 'A text box, a button, one fetch. Same Vercel project as the API, so CORS never comes up.']
  ],
  rule: 'The secret key lives only in your server\'s environment variables, next to the Groq key. httpie before the SDK. No key in the HTML, no key in a screenshot.',
  stages: [
    {id:'build', name:'Your app, steps 05 to 08', short:'Build', sub:'Whiteboard, scene 20',
     intro:'The Lecture 7 route, now with memory. Your own app, or Aarav\'s diagnoser from the repository.',
     ticks:[
       {id:'model', t:'Typed my Modelling Lab tables into Supabase, references on every _id', link:'l08Schema', linkLabel:'SQL is the package'},
       {id:'verbs', t:'Two verbs: one insert route, one select with where and order by', link:'l08Remember', linkLabel:'The server remembers'},
       {id:'strip', t:'Gradio replaced by public/index.html with one fetch, in the same Vercel project'},
       {id:'verified', t:'A classmate opened my URL, refreshed, found no key, and posted "verified"', link:'l08Proof', linkLabel:'Five checks'}
     ]}
  ],
  actions: [
    {id:'hack', t:'The hackathon starts after Lecture 8', link:'hackathon', linkLabel:'The hackathon page', how:'Sat 17 Oct, 9:00 PM IST to Tue 20 Oct, 9:00 PM IST. Six mandatory check-ins, graded on the attempt. Run the same trace on a new problem.'}
  ],
  next: 'Next: the hackathon. Then whose row is this: every plan is still filed under workflow 1, and anyone with the URL can read it.',
  read: [
    ['Lecture 8 overview', 'l08Hub', 'What to bring, the lecture, done equals.'],
    ['Notes', 'l08Notes', 'What was said, in order: the file, why it breaks, Supabase, whose row.'],
    ['The lecture on a whiteboard', 'l08Board', 'Twenty scenes: local first, what to store, the file, another machine, ship it.'],
    ['The lecture repository', 'l07Repo', 'Steps 01 to 08. Replace the function with yours.'],
    ['The hackathon', 'hackathon', 'Pick a problem, run the five moves, earn the verdict.']
  ],
  kw: 'end to end mvp deploy live url supabase database sql schema create table references memory.txt read-only file system two writers insert select sdk create_client service key secret key publishable key row level security fetch index.html gradio cors verified hackathon'
}};

/* Lecture 9 · LLMs from first principles (Fri 30 October 2026, both tracks). First session of the probabilistic half.
   Source: the Lecture 9 Post-Read Notes and Practice Set 1, Verify Your Own Job. */
GUIDES.L9 = { all: {
  hub: {link:'l09Hub', title:'Open the Lecture 9 pages', sub:'The overview, the notes with the whiteboard, and the practice set', more:[['l09Notes','Notes'],['l09Practice','Practice set']]},
  name: 'Verify your own job',
  sub: 'Lecture 9 · 30 October 2026 · both tracks',
  due: false,  /* no deadline row until the date is set */
  keep: 'An LLM earns its place only where the output cannot be checked by a rule and needs judgment. Whether a machine can learn that judgment depends on two things, in order: can you verify the output, and do you have the data.',
  ideas: [
    ['Text in, text out.', 'The bare model, checked live in the Groq playground. Build from what you can verify.'],
    ['Right template, wrong data.', 'Asked which 100x track to pick, GPT OSS gave a good framework for seven tracks that do not exist. That is hallucination.'],
    ['Place every step on one side of the line.', 'Scraping and storing are orange. A system prompt only means something to an LLM, so that step is purple, and so is the system.'],
    ['Rule or judgment.', '1 + 2 = 3 is checked by a rule. A refund decision or "when will I get a job?" needs judgment, and that is where a probabilistic system belongs.'],
    ['Verification first, data second.', 'The Verifier\'s Rule: the easier a task is to verify, the easier it is to train AI on.']
  ],
  rule: 'Start left of the line. Your task list comes from your own calendar and tools, not from an LLM. "It\'s subjective" is not a verifier.',
  stages: [
    {id:'sheet', name:'Your sheet', short:'Sheet', sub:'Practice set, sections 01 and 02',
     intro:'Your North Star first, then last week in the template. Aarav\'s week is the first tab.',
     ticks:[
       {id:'ns', t:'North Star written: by a date, a role, a specific thing, at a level', link:'l09Practice', linkLabel:'Practice set'},
       {id:'log', t:'Listed every atomic task from last week, from my calendar, mail and Slack', link:'l09TrackA', linkLabel:'Fill the sheet'},
       {id:'verify', t:'Success criteria, North Star, verifier and data on every row', link:'l09Aarav', linkLabel:'Aarav\'s Monday'},
       {id:'judge', t:'Showed the sheet to my judge and fixed what they corrected'}
     ]},
    {id:'test', name:'After Lecture 10: test one task', short:'Test', sub:'Practice set, section 04',
     intro:'One Automate or Augment row, bare and then with context, scored against its golden pair.',
     ticks:[
       {id:'tested', t:'Two scores and what was missing, beside the row', link:'l10Practice', linkLabel:'Section 04'}
     ]},
    {id:'sub', name:'What to submit', short:'Submit', sub:'Practice set, section 05',
     intro:'The sheet, shared, with the tested row, and one line on what surprised you. Practice set 2 adds the eval.',
     ticks:[
       {id:'shared', t:'Shared my sheet on the Discord', link:'l09Submit', linkLabel:'Share it'},
       {id:'surprise', t:'One line on the verdict that surprised me'}
     ]}
  ],
  actions: [
    {id:'sat', t:'Lecture 10, Sat 31 Oct', how:'Tool calling and MCP: the model asks for an action, it does not take it.'},
    {id:'wei', t:'Read Jason Wei on the asymmetry of verification', how:'The one rule the probabilistic half is built on.', link:'jasonWei', linkLabel:'The essay'}
  ],
  next: 'Next: Lecture 10, tool calling and MCP. Your candidate task is what the rest of the module is built around.',
  read: [
    ['Lecture 9 overview', 'l09Hub', 'The lecture, in order, and done equals.'],
    ['Notes', 'l09Notes', 'What was said, with the whiteboard: the hallucinated tracks, the line, the Verifier\'s Rule, Aarav\'s Monday.'],
    ['Practice set', 'l09Practice', 'Verify your own job: your North Star, every atomic task of last week with its verifier and data, then, after Lecture 10, one task tested on the model.'],
    ['The delegation framework', 'delegation', 'A second opinion on your buckets: automate, augment, human.']
  ],
  words: [
    ['Deterministic system', 'Rule-based. The same input always gives the same output. The orange box.'],
    ['Probabilistic system', 'Prediction-based. The same input can give different outputs. The purple box.'],
    ['Hallucination', 'A response with the right shape and the wrong data.'],
    ['Verifier\'s Rule', 'How easy a task is to train AI on is proportional to how verifiable it is.'],
    ['Atomic task', 'A unit of work specific enough that you can be held accountable for it.'],
    ['Jagged edge', 'AI capability rises unevenly, fastest where outputs are easiest to verify.']
  ],
  kw: 'llm language model first principles probabilistic deterministic orange purple hallucination system prompt verifier verifiers rule jason wei asymmetry of verification rule judgment atomic task north star aarav monday jagged edge nurse automate augment human fineweb tokens qwen ollama practice set verify your own job'
}};

GUIDES.L10 = { all: {
  hub: {link:'l10Hub', title:'Open the Lecture 10 pages', sub:'The overview, the notes with the whiteboard, and the practice set', more:[['l10Notes','Notes'],['l10Practice','Practice set 1, step 04'],['l10OfficeHour','Office hour recap'],['ps2','Practice set 2']]},
  name: 'Test one task from your sheet',
  sub: 'Lecture 10 · 31 October 2026 · both tracks · one step added to the Lecture 9 practice set',
  due: false,  /* submitted with the L9 sheet */
  keep: 'More data shrinks hallucination but does not cure it. The bridge to a data source is a deterministic server that speaks JSON and runs requests for the model: function calling.',
  ideas: [
    ['Data is not a cure.', 'Same query, more context: 1, then 5, then 7 out of 10. It still named Zapier.'],
    ['The formula.', 'Hallucination = missing context + a trained habit of never saying no.'],
    ['Diagnose each case.', 'Ideal input, ideal output, actual output. The difference names the cause.'],
    ['An API alone is not the bridge.', 'A file speaks no language, and a model cannot make requests. The server is the bridge: JSON plus the API rules you know.'],
    ['The reverse call.', 'The model asks the server to act. The server runs it and returns the result.']
  ],
  rule: 'Write the golden pair before any run, and score every attempt against it.',
  stages: [
    {id:'test', name:'Test one task from your Lecture 9 sheet', short:'Test', sub:'Lecture 9 practice set, section 04',
     intro:'One row you bucketed Automate or Augment, on GPT-OSS 120B in the Groq playground: bare, then with context. Same sheet, same submission.',
     ticks:[
       {id:'pair', t:'Wrote its golden pair before running anything', link:'l10Golden', linkLabel:'The golden pair'},
       {id:'bare', t:'Ran it bare and scored it out of 10', link:'groqPlay', linkLabel:'Groq playground'},
       {id:'ctx', t:'Ran it with context and scored it again', link:'l10Practice', linkLabel:'Section 04'},
       {id:'cause', t:'Wrote what was missing beside the row', link:'l10Formula', linkLabel:'The formula'}
     ]}
  ],
  actions: [
    {id:'eval', t:'Then Practice set 2: write the eval for that row', how:'Turn your score by feel into a check anyone could run. A new tab in the same sheet.', link:'ps2', linkLabel:'Practice set 2'}
  ],
  next: 'Next week we build the reverse call live, for both tracks.',
  read: [
    ['Lecture 10 overview', 'l10Hub', 'The lecture, in order.'],
    ['Notes', 'l10Notes', 'The post-read, with the whiteboard: three rounds of context, why models hallucinate, the bridge, JSON, the server, and function calling.'],
    ['Practice set', 'l10Practice', 'One step added to the Lecture 9 practice set: test one task bare and with context, and write what was missing.'],
    ['Lecture 2, section 05', 'l02Bridge', 'An interface is a common language plus rules.']
  ],
  words: [
    ['Hallucination', 'A confident answer that lands in factually wrong territory.'],
    ['Missing context', 'Data the answer needs that never reached the context window.'],
    ['Golden dataset', 'Ideal input and output pairs. Used to diagnose, evaluate and later fine-tune.'],
    ['Temperature', 'Controls randomness. Lowering it does not supply missing context.'],
    ['Interface', 'A common language plus a set of rules.'],
    ['Function calling', 'The model asks a deterministic server to run a request for it and return the result.'],
    ['Tool call', 'The model\'s JSON naming the function and its arguments.'],
    ['Execution environment', 'Your backend: runs the tool call and returns the raw result.']
  ],
  kw: 'tool calling function calling hallucination missing context never says no openorca karpathy temperature golden pair golden dataset data source bridge interface json crud server execution environment reverse call curriculum csv groq gpt-oss playground indexing routing keywords practice set break it build the bridge'
}};

/* Lecture 11: only the pages link for now. The card shows it before the lecture too (upcoming cards show the hub). */
GUIDES.L11 = { all: {
  hub: {link:'l11Hub', title:'Open the Lecture 11 pages', sub:'The overview, the notes and the Tool Bench', more:[['l11Notes','Notes'],['l11Bench','Tool Bench'],['l11BenchNotes','Tool Bench notes'],['l11SecondApp','Second app'],['l11Checklist','Before Lecture 11 checklist']]}
}};

/* Lecture 12, code track only: 'Which track should I choose?' answered in Python, from one function to an MCP server. */
GUIDES.L12 = { code: {
  hub: {link:'l12Hub', title:'Open the Lecture 12 pages', sub:'The overview, the notes and Practice set 3', more:[['l11Bench','Tool Bench'],['l12Practice','Practice set 3'],['l12Notes','Notes'],['l12Code','The code']]}
}};

/* Lecture 13, both tracks: the overview, the notes (whiteboard inline) and the Retrieval Bench. */
GUIDES.L13 = { all: {
  hub: {link:'l13Hub', title:'Open the Lecture 13 pages', sub:'The overview, the notes and the Retrieval Bench', more:[['l13Notes','Notes'],['l13Bench','Retrieval Bench']]}
}};

/* Lecture 14, code track: the overview, the notes and the RAG Lab. */
GUIDES.L14 = { code: {
  hub: {link:'l14Hub', title:'Open the Lecture 14 pages', sub:'The overview, the notes and the RAG Lab', more:[['l14Notes','Notes'],['l14Lab','RAG Lab'],['l14OfficeHour','Office hour, 24 Nov']]}
}};

/* Lectures held back (27 Nov): the map card shows Coming soon even on or after the day, and the overview, brief and
   Lecture 16 pages redirect to the map (vercel.json). Only the Brain Bench is open. To bring them back: delete COMING_SOON
   and the five redirects, and restore the two hubs kept in the comments below. */
var COMING_SOON = {};

/* Lecture 15, both tracks: the notes (28 Nov) and the Brain Bench. The overview and the Your brain brief stay held back
   (their redirects are still in vercel.json), because the lecture did not run the by-hand brief.
   Full hub: {link:'l15Hub', title:'Open the Lecture 15 pages', sub:'The overview, the Brain Bench and the Your brain brief', more:[['l15Bench','Brain Bench'],['l15Brief','Your brain'],['l15Brain','The 100x brain']]} */
GUIDES.L15 = { all: {
  hub: {link:'l15Notes', title:'Open the Lecture 15 notes', sub:'From search to understanding, with the whiteboard', more:[['l15Bench','Brain Bench'],['l15Brain','The 100x brain']]}
}};

/* Lecture 16, both tracks: the overview, the Harness Bench and the harness card. Notes follow the lecture. */
/* Held back. Full hub: {link:'l16Hub', title:'Open the Lecture 16 pages', sub:'The overview, the Harness Bench and the harness card', more:[['l16Bench','Harness Bench'],['l16Card','Harness card']]} */
/* 29 Nov: notes live (the user's own post-read, word for word, with sketches); the card page is Assignment 2: one exercise for everyone, the signal-from-noise harness (from Harness Engineering 2.0, not linked); the overview is still held back. */
GUIDES.L16 = { all: {
  hub: {link:'l16Notes', title:'Open the Lecture 16 notes', sub:'The LLM never changed: the harness, with the whiteboard', more:[['l16Bench','Harness Bench'],['l16Card','Assignment 2: signal from noise']]}
}};

/* Lecture 20 (Sat 12 Dec 2026, both tracks), the bridge to Module 3, and Assignment 2 on the same stop: released after Lecture 16 (29 Nov), due Sun 20 Dec 2026 (three weeks, one part a week; was 13 Dec until the user changed it on 1 Dec). Since 1 Dec (office hour): one page, Part 1 = three files and the bookmark scoring rounds (+10/-1); Parts 2 and 3 are steps 9 to 14 since the 12 Dec lecture; deadline Sun 20 Dec, a first version by Thu 17 Dec is only recommended. Script assets/a2.js, guide assets/a2-guide.md. */
/* Module 3, Lecture 1 (Fri 18 Dec 2026, both tracks): the notes and the live build page. */
GUIDES.M1 = { all: {
  hub: {link:'m1Notes', title:'Open the Lecture 1 notes', sub:'From prompts to the loop, with the whiteboard', more:[['m1Build','Build your loop']]}
}};

/* Module 3, Lecture 2 (Sat 19 Dec 2026, both tracks): the live build page. The notes follow the lecture. */
GUIDES.M2 = { all: {
  hub: {link:'m2Build', title:'Build your agent', sub:'One task from your job, as a loop you run, judge and keep', more:[['m2Notes','Read the Lecture 2 notes'],['m2Skill','Get the Build Your Agent Coach skill'],['m2Example','See the coach on a real task'],['m2Harness','Run your agent in a harness']]}
}};

GUIDES.A2 = { all: {
  hub: {link:'bridgeNotes', title:'Open the Lecture 20 notes', sub:'The bridge to Module 3, with the whiteboard'} /* Assignment 2 and the 100x brain follow from a2HTML in the map */
}};

/* No-code side of the separate practicals: each card opens that track's own notes page (notes-no-code, beside the code notes). */
GUIDES.L3.nocode = {
  hub: {link:'l03NotesNoCode', title:'Open the Lecture 3 notes', sub:'No-code track: Decide what it does, then draw it', more:[['l03OfficeHour','Office hour, 1 Oct']]}
};
GUIDES.L5.nocode = {
  hub: {link:'l05NotesNoCode', title:'Open the Lecture 5 notes', sub:'No-code track: Open the project, read before you approve', more:[]}
};
GUIDES.L7.nocode = {
  hub: {link:'l07NotesNoCode', title:'Open the Lecture 7 notes', sub:'No-code track: Make the app remember', more:[]}
};
GUIDES.L8.nocode = {
  hub: {link:'l08NotesNoCode', title:'Open the Lecture 8 notes', sub:'No-code track: From localhost to a live link', more:[]}
};
GUIDES.L12.nocode = {
  hub: {link:'l12NotesNoCode', title:'Open the Lecture 12 notes', sub:'No-code track: Design the tools first, then connect one', more:[['l11Bench','Tool Bench']]}
};
GUIDES.L14.nocode = {
  hub: {link:'l14NotesNoCode', title:'Open the Lecture 14 notes', sub:'No-code track: From one right answer to a dependable app', more:[['l13Bench','Retrieval Bench'],['l14OfficeHour','Office hour, 24 Nov']]}
};

/* What the map card shows for a lecture that has happened: one line and four key points, taken from
   that lecture's notes page. Keyed by stop id, then 'all' or a track. A lecture with no entry here
   (upcoming, or the no-code side of a practical) shows the sheet's plan instead. Keep each point to one line. */
var RECAP = {
  L1: { all: {
    line: 'The gap between what models can do and what businesses earn is a verifier gap. Know how you will verify an output before you build.',
    points: [
      'A newsroom project saved 2% against a 10% bar: nobody had written down what good meant.',
      'A better model, better prompts, more data and more time did not fix it.',
      "The Verifier's Law: if you cannot write the verifier, you cannot build the system.",
      'Three boxes organise the module: verifiable by a rule, by judgment, or not at all.'
    ]}},
  L2: { all: {
    line: 'An interface lets two systems that do not understand each other communicate. You build it from a common language and a protocol.',
    points: [
      'The smiley game failed twice: first no shared language, then no rules for the humans.',
      'Phone call, letter, meme, ChatGPT: name the two systems before naming the interface.',
      'The UI is the first interface. The machine, the operating system and the browser sit beneath it.',
      "Between your machine and the company's sits the second interface: the API, over HTTP."
    ]}},
  L3: { code: {
    line: 'You do not choose an interface. You derive it from the output your user needs, and in Gradio it is then four lines.',
    points: [
      'Solve for one named user. Write 10 golden pairs and a verifier with a number before any code.',
      'The room voted 17 for a search box; one follow-up question made chat the answer.',
      'gr.Interface and gr.ChatInterface: input, process and output in Python.',
      'Run it on localhost and log every error you hit.'
    ]}},
  L4: { all: {
    line: 'Every request between two machines carries an address, an action, a key and a package. Every reply carries a code and a package.',
    points: [
      'A UI alone is a face with no brain. The work happens on another machine.',
      'Round Three: a machine that answers only in status codes.',
      'The six parts of a request and a reply, named.',
      'CRUD maps to methods: POST, GET, PUT or PATCH, DELETE.'
    ]}},
  L5: { code: {
    line: 'An LLM is a machine at an address, reached like any API. The process is your prompt plus your user\'s input, sent there.',
    points: [
      'The empty process in the chat became one line: a call to the Groq API.',
      'Working is not the same as useful. The verifier decides, not the code.',
      'Prompt plus input is the package. When it fails, go to the source and read the 404.',
      'requests.post shows the URL and the POST that the library was hiding.'
    ]}},
  L6: { all: {
    line: 'Storage is a way to remember. Keep it on your server, and store only what the app needs to answer next time.',
    points: [
      "Aarav's app forgets everything once the conversation ends.",
      'Three questions give the shape: what are the things, what does each have, how do they connect.',
      'History is a row, not a cell. Rows for facts, files for bytes.',
      'The Modelling Lab turns it into seven levels you play.'
    ]}},
  L7: { code: {
    line: "Three machines: the user's, yours, and the one you pay for. Keep the key on the only one you control.",
    points: [
      'A key in the browser is a key for everyone: the leak.',
      'Strip the app to one function and put it behind an API.',
      'Deploy it and read the status codes.',
      'Gradio becomes a client of your own API.'
    ]}},
  L8: { code: {
    line: 'Decide what is worth storing before you store it, then let the server remember.',
    points: [
      'Local first, then production. Read the logs on someone else\'s machine.',
      'memory.txt works for one user and breaks once many people write.',
      'Postgres on Supabase: one more machine at an address, with the same four dials.',
      'Every row knows whose it is.'
    ]}},
  L9: { all: {
    line: 'An LLM earns its place only where the output needs judgment. Ask two things: can you verify it, and do you have the data?',
    points: [
      'The bare model is text in, text out. One query was enough to break it.',
      "Aarav's Monday, task by task: verified by a rule, by judgment, or not at all.",
      'Verifiable tasks wait only on data. Find the part of your work that is not verifiable.',
      'Data is bigger than you think. A verifier does not mean automation next quarter.'
    ]}},
  L10: { all: {
    line: 'More data shrinks hallucination but does not cure it. The bridge to a data source is a deterministic server that speaks JSON and runs requests for the model: function calling.',
    points: [
      'Same query, more context: 1, then 5, then 7 out of 10. It still named Zapier.',
      'Hallucination = missing context + a trained habit of never saying no.',
      'An API alone cannot be the bridge: a file speaks no language, and a model cannot make requests.',
      'The reverse call: the model asks the server to act, the server runs it and returns the result.'
    ]}},
  L11: { all: {
    line: 'The model asks for an action, a deterministic server executes it, and the verifier proves what happened. MCP is the standard way for any AI app to find and reach those tools.',
    points: [
      'Priya pasted her sheet into a chat every morning: slow, stale, and row 41 goes missing.',
      'A tool schema has five parts: name, description, parameters, required fields, types.',
      'An empty result is not an error. A real error is better than an invented answer.',
      'MCP replaces neither APIs nor function calling. Host, client and server carry the request.'
    ]}},
  L13: { all: {
    line: 'RAG is a tool call in three steps: retrieve, augment, generate. When the data is too big or too costly to paste, cut it into chunks and label them so you can filter.',
    points: [
      'You named the three steps of a tool call yourselves: retrieval, augmentation, generation.',
      '"Which lecture teaches Verifier\'s Law?" has no number, so retrieval failed and the LLM guessed.',
      'Pasting it all works until about 128,000 tokens. Chunks fit, but every question pays for all of them.',
      'Label the chunks, then filter. To label well, know the domain; if the data has structure, let the LLM write SQL.'
    ]}},
  L14: { code: {
    line: 'The token budget, not the window, decides how much you send. Find the few passages that matter by words or by meaning, and score every change on a golden set.',
    points: [
      'Our notes are 28,801 tokens. They fit the window, but a free Groq key takes 8,000 a minute.',
      'Counting shared words found 5 of 10 questions. Making rare words count more found 6.',
      'Search by meaning with gte-small (384 numbers a text) found 8, but lost two that words found.',
      'Do you need a vector database? 183 passages fit in a 281 KB file. It depends on your data.'
    ]}},
  L15: { all: {
    line: 'RAG is search: it finds what is already written and never changes the source. Some answers live in a head as judgment, so you capture the reasoning and let a second brain synthesize it and get corrected.',
    points: [
      'Tool call or RAG? Count the tokens, price input and output, and compare with your budget.',
      '"How much do I understand acceleration?" has no source to search. The answer is only in a head.',
      'Four steps to capture a judgment: frequent queries, sort by verifiable, reasoning trace, rubric.',
      'Same 18 questions: the LLM alone got 3, search 4 with 5 wrong, the 100x brain 15 (marks corrected after class).'
    ]}},
  L16: { all: {
    line: 'The LLM never changed: 3 right out of 18 became 17 because of everything around it, the context, the checks and the feedback. That system around the LLM is the harness.',
    points: [
      'The brain could not answer three questions about the asker. A second user, the student, needs a brain too.',
      'Three files, me.md, told.md and now.md, took the 100x brain from 15 to 17 of 18.',
      'Context is the input to the LLM. Verification by rule is orange; verification by judgment is purple.',
      'One wrong answer passed the rule, failed the judgment and was held back: 17 right, 0 wrong.'
    ]}},
  M1: { all: {
    line: 'An agent is an LLM plus a harness, running in a loop. A loop has a goal, a way to verify it and a stop condition; what stays with you is defining those and capturing your judgment.',
    points: [
      'From 2023 to now: I wrote the prompts, then supplied the context, then built the harness. Each time I was still the bottleneck.',
      'One level up: you define the goal and how to verify it, and an LLM writes the prompts. Then it maintains the harness too.',
      'Work a rule can check gets automated first. Work that needs judgment waits until you capture that judgment.',
      'The first loop, by hand: picks 5 and 7 passed both checks and 1 of 2 was right. The miss went into gaps.md. Without me, it ran in 6 seconds.'
    ]}},
  A2: { all: {
    line: 'Module 3 is about the third box: the work neither a rule nor a judgment can verify, where a human still has to spend time. Assignment 2 is how you start to shrink it.',
    points: [
      'The same 2023 editor, with the lens on: define the output, find the atomic tasks, ask how each is verified.',
      'Start from what good looks like and derive backwards. The technique comes last.',
      'Four files hold your judgment: me.md, now.md, told.md and gaps.md. The LLM never changes.',
      'Some of what you call unverifiable is only a belief. Write it down, score it, and try to prove it wrong.'
    ]}}
};

/* No-code recaps for the separate practicals, from each notes-no-code page. */
RECAP.L3 = RECAP.L3 || {};
RECAP.L3.nocode = {
  line: "Decide what happens before what it looks like, write it into a PRD and design.md, let Stitch draw the screens, then let AI Studio make them work.",
  points: [
    "One salon problem: nobody sees the haircut before the cut.",
    "Flow first, then screens, and four states for every screen.",
    "A Claude skill turns your First Proof files into a PRD and design.md.",
    "Stitch draws the screens; AI Studio makes them an Android app on your phone."
  ]};
RECAP.L5 = RECAP.L5 || {};
RECAP.L5.nocode = {
  line: "A prototype becomes a product when you open its files in Antigravity, ask for a map first, read each plan before you approve it, and keep every key in the backend.",
  points: [
    "AI Studio gives a prototype; export it to Antigravity to take control of the files.",
    "Ask for a map of the project, then read and change the code as plain English.",
    "Read, predict, question, then approve. Keys live in the backend, never the front end.",
    "Trace one click on Groq, then wire an image API yourself."
  ]};
RECAP.L7 = RECAP.L7 || {};
RECAP.L7.nocode = {
  line: "A screen that says \"saved\" has saved nothing until a database says so. Check the table, not the screen.",
  points: [
    "Know the name of each part of a full app; Antigravity writes the code.",
    "A prototype forgets a booking on refresh, because nothing was sent to a database.",
    "The salon needs four tables, and appointments store IDs, not names.",
    "Connect a to-do app to Supabase with a URL, a key and pasted SQL, then test from both sides."
  ]};
RECAP.L8 = RECAP.L8 || {};
RECAP.L8.nocode = {
  line: "GitHub stores the code, Vercel runs the app and Supabase stores the data. A live link counts only when a row made on it shows up in Supabase.",
  points: [
    "Logging in says who you are; row level security says which rows you may touch.",
    "Create, read, update, delete: check every one in the Supabase table, not on the screen.",
    "Commit records the change, push uploads it to GitHub, Vercel deploys it.",
    "Add the Supabase URL and publishable key in Vercel, redeploy, then test the live link."
  ]};
RECAP.L12 = RECAP.L12 || {};
RECAP.L12.nocode = {
  line: "Give each tool one job and a card that says exactly what may be asked. The LLM asks; your app decides whether it is allowed, in what order, and when to stop.",
  points: [
    "An AI employee gets one tool per job; drafting and sending are separate.",
    "The card checks a request's shape; the server checks whether it is true.",
    "Calls that need another's result wait; the rest run together.",
    "Connect Google Sheets in Antigravity, then change the sheet by asking."
  ]};
RECAP.L14 = RECAP.L14 || {};
RECAP.L14.nocode = {
  line: "One right answer is a demo. A dependable RAG app cuts chunks by meaning, labels them, filters before it searches, shows its source, and is checked against a fixed set of questions.",
  points: [
    "On the Retrieval Bench each way of searching wins one more question, and the nearest chunk is not always right.",
    "When an answer is wrong, read what was retrieved before changing the LLM.",
    "Cut chunks where the meaning ends, label them, then filter by topic, version and access.",
    "Build it with prompts: Antigravity writes the app, Supabase keeps the chunks, Groq serves the LLM."
  ]};
