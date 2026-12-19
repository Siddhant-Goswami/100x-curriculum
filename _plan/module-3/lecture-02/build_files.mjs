#!/usr/bin/env node
/* Builds files/agent.mjs for the Lecture 2 page: the loop core and the terminal part in one file a learner can read
   and run with nothing to install.   node _plan/module-3/lecture-02/build_files.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), L = path.resolve(HERE, '../../../c8/module-3/lecture-02-build-a-small-agent');
const core = fs.readFileSync(path.join(L, 'assets/agent-core.js'), 'utf8'), cli = fs.readFileSync(path.join(HERE, 'cli.mjs'), 'utf8');
const imports = cli.split('\n').filter(l => /^import /.test(l)).join('\n'), rest = cli.split('\n').filter(l => !/^import /.test(l)).join('\n');
const out = `#!/usr/bin/env node
/* Your agent, in a terminal. One file, nothing to install. Needs Node 18 or newer and a Groq key.

     GROQ_API_KEY=gsk_... node agent.mjs agent.json input.txt

   agent.json is your agent, downloaded from the build page: the job, your files, gaps.md, the checks, the tries.
   input.txt is the one thing to work on this time.
   It prints every step, then the work. Then it asks if you would use the work as it is. If not, it proposes one line
   for gaps.md and one check, and writes what you keep back into agent.json. Every run is added to run.md.

   The first half of this file is the loop, the same code the page runs. The second half, about 60 lines, is the terminal. */
${imports}

/* ================= the loop (assets/agent-core.js) ================= */
const G = (function () {
const module = { exports: {} };
${core}
return module.exports;
}).call({});

${rest}`;
fs.writeFileSync(path.join(L, 'files/agent.mjs'), out);
console.log('wrote files/agent.mjs', out.split('\n').length, 'lines');
