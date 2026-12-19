/* The server behind the Module 3 live builds: Lecture 1 (/loop, room 'l1') and Lecture 2 (/agent, room 'l2').

     POST /api/loop  {op:'ask', messages:[{role, content}]}   -> {text, ms}   one message to the LLM (reasoning effort low, so a free key lasts)
     POST /api/loop  {op:'step', id, step}                    -> {ok}         this browser reached that step of the build
     POST /api/loop  {op:'stop', id, stop:'D'|'T'|'M'}        -> {ok}         how this browser's by-hand run stopped
     POST /api/loop  {op:'forget', id}                        -> {ok}         drop this id from every count (test runs)
     POST /api/loop  {op:'judge', id, v:'use'|'change'}       -> {ok}         this browser's verdict on its last run (room 'l2')
     GET  /api/loop                                           -> {steps:[n...], stops:{D,T,M}, at}   counts for the room page
     step, stop, judge, forget and GET take room:'l2' (GET: ?room=l2) for the Lecture 2 page. No room means Lecture 1.

   The loop itself runs in the page (assets/loop-core.js). 'ask' only carries one message to Groq and the reply back,
   so "without you" is the same loop with this call in place of copy and paste.
   Every learner brings their own Groq key (header x-groq-key), used for that request only, never stored or logged.
   Counts are anonymous: id is the random string the checklist already keeps in localStorage (c8.ckid). Nothing typed is
   counted or logged. Storage is the Upstash Redis the checklist uses. No dependencies, like toolcall.mjs. */

const GROQ = process.env.GROQ_URL || 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const KEY_RE = /^gsk_[A-Za-z0-9]{20,}$/;
const MAX = { messages: 15, content: 24000 };
export const STEPS = 9;   /* Lecture 1: 1 job, 2 reads, 3 checks, 4 stops, 5 try 1, 6 first verdict, 7 stopped, 8 wrote back, 9 kept the page */
/* Lecture 2: 1 picked a task, 2 got one answer, 3 gave it files, 4 wrote a check, 5 started the loop, 6 it stopped, 7 judged it, 8 kept a gap or a check, 9 ran again, 10 kept the agent */
const ROOMS = { l1: { pre: 'loop:m3l1b:', steps: STEPS }, l2: { pre: 'loop:m3l2:', steps: 10 } };
const VERDICTS = ['use', 'change'];
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const HEAD = {
  'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store',
  'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, x-groq-key'
};
const reply = (status, body, extra) => new Response(JSON.stringify(body), { status, headers: Object.assign({}, HEAD, extra || {}) });

async function redis(cmds) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 3000);
  try {
    const r = await fetch(R_URL + '/pipeline', { method: 'POST', signal: ctl.signal, headers: { authorization: 'Bearer ' + R_TOKEN }, body: JSON.stringify(cmds) });
    const d = await r.json();
    if (!Array.isArray(d)) throw new Error(d && d.error || 'redis');
    return d.map(x => x.result);
  } finally { clearTimeout(timer); }
}

function waitWords(wait) {
  if (wait <= 90) return 'Your key hit its limit for this minute. Try again in ' + wait + ' seconds.';
  const m = Math.round(wait / 60);
  return 'Your key hit its limit for today. It frees up in about ' + (m < 90 ? m + ' minutes' : Math.round(m / 60) + ' hours') + '.';
}
export function cleanMessages(list) {
  if (!Array.isArray(list) || !list.length || list.length > MAX.messages) return null;
  const out = [];
  for (const m of list) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string' || !m.content.trim() || m.content.length > MAX.content) return null;
    out.push({ role: m.role, content: m.content });
  }
  return out[out.length - 1].role === 'user' ? out : null;
}
async function ask(key, messages) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 40000), t0 = Date.now();
  let res, data = null;
  try {
    res = await fetch(GROQ, { method: 'POST', signal: ctl.signal, headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ model: MODEL, messages, reasoning_effort: 'low' }) });
    try { data = await res.json(); } catch (e) { /* handled by status below */ }
  } catch (e) { return reply(504, { error: 'model_down', message: 'The LLM did not answer in time. Try again.' }); }
  finally { clearTimeout(timer); }
  const ms = Date.now() - t0;
  console.log(JSON.stringify({ op: 'ask', status: res.status, ms, messages: messages.length }));
  if (res.status === 401) return reply(401, { error: 'need_key', message: 'Groq did not accept that key. Copy it again from console.groq.com/keys.' });
  if (res.status === 429) { const wait = Math.ceil(+res.headers.get('retry-after') || 10); return reply(429, { error: 'slow_down', message: waitWords(wait), wait }, { 'retry-after': String(wait) }); }
  if (res.status === 413) return reply(413, { error: 'too_long', message: 'Your files and list are too long for a free Groq key. Shorten them and run again.' });
  const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (res.status !== 200 || typeof text !== 'string') return reply(502, { error: 'model_down', message: 'The LLM returned an error. Try again.' });
  return reply(200, { text: text.trim(), ms, model: MODEL });
}

export async function handle(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD });
  try {
    if (request.method === 'GET') {
      if (!R_URL || !R_TOKEN) return reply(503, { error: 'no_store', message: 'Counting is not set up.' });
      const room = ROOMS[new URL(request.url, 'http://x').searchParams.get('room') || 'l1'];
      if (!room) return reply(400, { error: 'bad_request', message: 'Unknown room.' });
      const N = room.steps, k = part => room.pre + part;
      const cmds = Array.from({ length: N }, (_, n) => ['SCARD', k('s:' + (n + 1))]).concat(['D', 'T', 'M'].map(s => ['SCARD', k('stop:' + s)]), VERDICTS.map(v => ['SCARD', k('judge:' + v)]));
      const r = await redis(cmds);
      return reply(200, { steps: r.slice(0, N), stops: { D: r[N], T: r[N + 1], M: r[N + 2] }, judged: { use: r[N + 3], change: r[N + 4] }, at: Date.now() });
    }
    if (request.method !== 'POST') return reply(405, { error: 'post_only', message: 'Send a POST.' });
    let b;
    try { b = JSON.parse(await request.text()); } catch (e) { return reply(400, { error: 'bad_request', message: 'The body is not JSON.' }); }
    const op = b && b.op;
    if (op === 'ask') {
      const key = (request.headers.get('x-groq-key') || '').trim();
      if (!KEY_RE.test(key)) return reply(401, { error: 'need_key', message: 'A Groq key starts with gsk_. Copy the whole key.' });
      const messages = cleanMessages(b.messages);
      if (!messages) return reply(400, { error: 'bad_request', message: 'The message is missing or too long.' });
      return await ask(key, messages);
    }
    if (op === 'step' || op === 'stop' || op === 'judge' || op === 'forget') {
      if (typeof b.id !== 'string' || !/^[a-z0-9]{6,40}$/i.test(b.id)) return reply(400, { error: 'bad_request', message: 'Bad id.' });
      const room = ROOMS[b.room == null ? 'l1' : b.room];
      if (!room) return reply(400, { error: 'bad_request', message: 'Unknown room.' });
      const STEPS = room.steps, k = part => room.pre + part;
      const n = Math.floor(+b.step);
      if (op === 'step' && !(n >= 1 && n <= STEPS)) return reply(400, { error: 'bad_request', message: 'Unknown step.' });
      if (op === 'judge' && VERDICTS.indexOf(b.v) < 0) return reply(400, { error: 'bad_request', message: 'Unknown verdict.' });
      if (op === 'stop' && ['D', 'T', 'M'].indexOf(b.stop) < 0) return reply(400, { error: 'bad_request', message: 'Unknown stop.' });
      if (!R_URL || !R_TOKEN) return reply(200, { ok: false });
      if (op === 'step') {
        await redis([['SADD', k('s:' + n), b.id]]);
      } else if (op === 'stop') {
        await redis(['D', 'T', 'M'].map(s => [s === b.stop ? 'SADD' : 'SREM', k('stop:' + s), b.id]));
      } else if (op === 'judge') {
        await redis(VERDICTS.map(v => [v === b.v ? 'SADD' : 'SREM', k('judge:' + v), b.id]));
      } else {
        await redis(Array.from({ length: STEPS }, (_, n) => ['SREM', k('s:' + (n + 1)), b.id]).concat(['D', 'T', 'M'].map(s => ['SREM', k('stop:' + s), b.id]), VERDICTS.map(v => ['SREM', k('judge:' + v), b.id])));
      }
      return reply(200, { ok: true });
    }
    return reply(400, { error: 'bad_request', message: 'Unknown op.' });
  } catch (e) {
    console.error('loop', e && e.message);
    return reply(500, { error: 'server', message: 'The server failed. Try again.' });
  }
}

export const GET = handle, POST = handle, OPTIONS = handle;
