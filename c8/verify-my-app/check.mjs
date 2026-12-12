#!/usr/bin/env node
/* Opens your app in a real browser, the way a stranger would, and says what broke.
   Nothing to install: it needs Node 22 or newer, and Chrome or Edge.

   node check.mjs https://my-app.vercel.app           look at every page
   node check.mjs checks.md                           every page, then every check in the file
   node check.mjs checks.md --at http://localhost:3000     the same checks, on another address
   node check.mjs checks.md --folder .                the same checks, on a folder of HTML pages not yet live
   More: --max 60 (pages to open), --only "text" (one check), --no-pages (skip the pages, run only the checks)

   Exit 0 = nothing broke. Exit 1 = something broke. Exit 2 = the checks could not run. Proof is saved in proof/. */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const flag = (k) => { const i = argv.indexOf(k); return i >= 0 && !!argv.splice(i, 1); };
const at = opt("--at"), folder = opt("--folder"), only = opt("--only"), max = Number(opt("--max") || (folder ? 5000 : 60)), noPages = flag("--no-pages");
const target = argv[0];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stop = (m) => { console.error(m); process.exit(2); };
if (typeof WebSocket === "undefined") stop(`This needs Node 22 or newer. You have ${process.version}. Get it from nodejs.org.`);
if (!target && !at && !folder) stop("Say what to check: node check.mjs https://my-app.vercel.app   or   node check.mjs checks.md");

/* ---------- checks.md: plain lines a person can also do by hand ---------- */
const Q = `["“]([^"”]+)["”]`;
const STEPS = [
  [/^open\s+(\S+)$/i, "open"], [new RegExp(`^press\\s+${Q}$`, "i"), "press"],
  [new RegExp(`^type\\s+${Q}\\s+in\\s+${Q}$`, "i"), "type"], [new RegExp(`^choose\\s+${Q}\\s+in\\s+${Q}$`, "i"), "choose"],
  [new RegExp(`^see\\s+${Q}$`, "i"), "see"], [new RegExp(`^(?:don['’]t|do not) see\\s+${Q}$`, "i"), "gone"],
  [new RegExp(`^goes to\\s+${Q}$`, "i"), "goes"], [/^refresh$/i, "refresh"], [/^wait\s+(\d+)$/i, "wait"],
  [/^judge:\s*(.+)$/i, "judge"], [/^you:\s*(.+)$/i, "you"]];
function readChecks(file) {
  const out = { link: "", leave: [], screens: ["phone", "computer"], checks: [], you: [] }, bad = [];
  let c = null, fence = false;
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(); let m;
    if (l.startsWith("```")) { fence = !fence; return; }
    if (fence || !l) return;
    if ((m = l.match(/^##\s+(.+)/))) { out.checks.push(c = { name: m[1], steps: [], you: 0 }); return; }
    const t = l.replace(/^([-*•]|\d+[.)])\s+/, ""), s = STEPS.find(([re]) => re.test(t));
    if (!c) {
      if ((m = l.match(/^link:\s*(\S+)/i))) out.link = m[1];
      else if ((m = l.match(/^leave alone:\s*(.+)/i))) out.leave = m[1].split(",").map((s) => s.trim()).filter(Boolean);
      else if ((m = l.match(/^screens:\s*(.+)/i))) out.screens = m[1].split(",").map((s) => s.trim().toLowerCase());
      else if (s) bad.push(`line ${i + 1}: "${t}" needs a name above it, like   ## A stranger can book`);
      return;
    }
    if (!s && t === l) return; /* a note */
    if (!s) { bad.push(`line ${i + 1}: "${t}"`); return; }
    const a = t.match(s[0]).slice(1);
    if (s[1] === "you") { out.you.push(a[0]); c.you++; } else c.steps.push({ do: s[1], a, t });
  });
  for (const k of out.checks) if (!k.steps.length && !k.you) bad.push(`"${k.name}" has no steps under it`);
  out.checks = out.checks.filter((k) => k.steps.length);
  for (const k of out.checks) if (!k.steps.some((s) => /^(see|gone|goes|judge)$/.test(s.do))) bad.push(`"${k.name}" never looks at the result: add a line like   - see "Saved"`);
  for (const s of out.screens) if (!/^(phone|computer)$/.test(s)) bad.push(`screens: "${s}" is not phone or computer`);
  if (bad.length) stop(`These lines in ${file} can't be run:\n  ${bad.join("\n  ")}\nLines start with: open, press, type, choose, see, don't see, goes to, refresh, wait, judge:, you:`);
  return out;
}
const isFile = target && !/^https?:/i.test(target);
if (isFile && !fs.existsSync(target)) stop(`There is no file called ${target}`);
const spec = isFile ? readChecks(target) : { link: target || "", leave: [], screens: ["phone", "computer"], checks: [], you: [] };
if (!spec.checks.length && (noPages || (isFile && !spec.you.length))) stop(`${isFile ? `${target} has no checks in it` : "There is nothing to check"}. A check is a name and its steps:\n  ## The app opens\n  - open /\n  - see "Welcome"`);
const PROOF = path.join(isFile ? path.dirname(path.resolve(target)) : process.cwd(), "proof");

/* ---------- a folder of pages, served the way Vercel serves it ---------- */
const TYPES = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", md: "text/markdown", txt: "text/plain", mp4: "video/mp4", pdf: "application/pdf" };
const under = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
async function serve(root) {
  const conf = under(path.join(root, "vercel.json")) ? JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8")) : {};
  const names = /:(\w+)(\([^)]*\))?(\*)?/g;
  const rule = (r) => { const keys = []; const re = new RegExp("^" + r.source.replace(/\./g, "\\.").replace(names, (_, n, p, star) => { keys.push(n); return p || (star ? "(.*)" : "([^/]+)"); }) + "$");
    return (p) => { const m = p.match(re); return m && r.destination.replace(names, (_, n) => m[1 + keys.indexOf(n)] ?? ""); }; };
  const here = (r) => !(r.has || []).some((h) => h.type === "host"); /* a rule for one named domain does not apply to this local copy */
  const red = (conf.redirects || []).filter(here).map(rule), rew = (conf.rewrites || []).filter(here).map(rule);
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const go = (to) => { res.writeHead(308, { location: to }); res.end(); };
    for (const f of red) { const to = f(p); if (to) return go(to); }
    if (conf.cleanUrls && /\.html$/.test(p) && under(path.join(root, p))) return go(p.replace(/(index)?\.html$/, "").replace(/(.)\/$/, "$1"));
    const look = (q) => [q, q.replace(/\/$/, "") + ".html", path.join(q, "index.html")].map((x) => path.join(root, x)).find(under);
    let f = look(p);
    if (!f) for (const r of rew) { const to = r(p); if (to && (f = look(to.split("?")[0]))) break; }
    if (!f) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("The page could not be found"); }
    res.writeHead(200, { "content-type": (TYPES[f.split(".").pop()] || "application/octet-stream").replace(/^(text.*|.*json)$/, "$1; charset=utf-8") }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const skip = under(path.join(root, ".vercelignore")) ? fs.readFileSync(path.join(root, ".vercelignore"), "utf8").split("\n").map((s) => s.trim().replace(/\/$/, "")).filter((s) => s && !s.startsWith("#")) : [];
  const pages = [];
  (function walk(d) { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) { const r = d + e.name;
    if (/^[._]|^node_modules$/.test(e.name) || skip.includes(r)) continue;
    if (e.isDirectory()) walk(r + "/"); else if (e.name === "index.html") pages.push("/" + d, ...(d ? ["/" + d.slice(0, -1)] : [])); else if (/\.html$/.test(e.name)) pages.push("/" + r.replace(/\.html$/, "")); } })("");
  return { base: `http://127.0.0.1:${srv.address().port}`, pages, close: () => srv.close() };
}

/* ---------- the browser ---------- */
function findBrowser() {
  const e = process.env, w = [e.ProgramFiles, e["ProgramFiles(x86)"], e.LOCALAPPDATA].filter(Boolean);
  const list = [e.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    ...w.map((d) => path.join(d, "Google/Chrome/Application/chrome.exe")), ...w.map((d) => path.join(d, "Microsoft/Edge/Application/msedge.exe")),
    ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"].flatMap((n) => (e.PATH || "").split(path.delimiter).map((d) => path.join(d, n)))];
  return list.filter(Boolean).find(under);
}
/* These would put a fake visitor in your numbers, or message a real person. They are never reached. */
const NEVER = ["posthog.com", "google-analytics.com", "googletagmanager.com", "plausible.io", "clarity.ms", "hotjar.com", "facebook.net", "mixpanel.com", "amplitude.com", "segment.io", "wa.me", "whatsapp.com"];
const LEAVE = () => ["*/_vercel/insights*", "*/_vercel/speed-insights*", ...NEVER.map((h) => `*${h}/*`), ...spec.leave.map((x) => `*${x}*`), ...(folder ? [BASE + "/api/*"] : [])]; /* a folder has pages but no server */
let chrome, profile, ws, nextId = 0; const waiting = new Map(), hear = new Map();
async function startBrowser() {
  const exe = findBrowser();
  if (!exe) stop("No Chrome or Edge found. Install Chrome, or set CHROME to where it is.");
  profile = fs.mkdtempSync(path.join(os.tmpdir(), "verify-"));
  chrome = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--mute-audio", "--hide-scrollbars", "--host-resolver-rules=" + NEVER.flatMap((h) => [`MAP ${h} ~NOTFOUND`, `MAP *.${h} ~NOTFOUND`]).join(","), ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []), "about:blank"], { stdio: "ignore" });
  const f = path.join(profile, "DevToolsActivePort"); let port;
  for (let i = 0; i < 150 && !port; i++) { await sleep(100); try { const [p, u] = fs.readFileSync(f, "utf8").trim().split("\n"); if (u) port = `ws://127.0.0.1:${p}${u}`; } catch { /* not ready */ } }
  if (!port) { stopBrowser(); stop("The browser did not start."); }
  ws = new WebSocket(port); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error("The browser did not answer.")); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w?.[1](new Error(m.error.message)) : w?.[0](m.result); } else hear.get(m.sessionId)?.(m.method, m.params); };
}
/* Only the browser this script started, and only the profile it made. Proof stays. */
function stopBrowser() { try { ws?.close(); } catch { /* closed */ } try { chrome?.kill(); } catch { /* gone */ } for (let i = 0; i < 5; i++) try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200); } }
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => { stopBrowser(); process.exit(2); });
const send = (method, params = {}, sessionId) => new Promise((r, j) => { const id = ++nextId; waiting.set(id, [r, j]); ws.send(JSON.stringify({ id, method, params, sessionId })); setTimeout(() => waiting.delete(id) && j(new Error("no answer: " + method)), 45000); });

const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const own = (u) => { try { return new URL(u).host === new URL(BASE).host; } catch { return false; } };
const seenKeys = new Set(), keyFinds = [];
async function newPage(screen, browserContextId) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const p = { errors: [], missing: [], said: [], went: [], status: 0, blocked: 0, loads: 0, send: (m, a) => send(m, a, sessionId), close: () => send("Target.closeTarget", { targetId }).catch(() => {}) };
  const urls = new Map();
  hear.set(sessionId, (m, a) => {
    if (m === "Runtime.exceptionThrown") { const d = a.exceptionDetails; p.errors.push((d.exception?.description || d.text || "").split("\n")[0].slice(0, 200)); }
    else if (m === "Page.loadEventFired") p.loads++;
    else if (m === "Page.javascriptDialogOpening") { p.said.push(a.message); p.send("Page.handleJavaScriptDialog", { accept: a.type === "alert" }).catch(() => {}); }
    else if (m === "Network.requestWillBeSent") { urls.set(a.requestId, a.request.url); if (a.type === "Document") p.went.push(a.request.url); }
    else if (m === "Fetch.requestPaused") { p.blocked++; p.send("Fetch.failRequest", { requestId: a.requestId, errorReason: "BlockedByClient" }).catch(() => {}); }
    else if (m === "Network.responseReceived") { const r = a.response, quiet = /favicon|apple-touch-icon|\.map($|\?)/.test(r.url);
      if (a.type === "Document" && a.requestId === a.loaderId) p.status = r.status;
      else if (own(r.url) && !quiet && (r.status === 404 || r.status >= 500)) p.missing.push(`${new URL(r.url).pathname} (${r.status})`); }
    else if (m === "Network.loadingFinished") { const u = urls.get(a.requestId); if (u && own(u) && !seenKeys.has(u) && !/\.(png|jpe?g|webp|gif|woff2?|mp4|svg|css|ico)($|\?)/i.test(u)) { seenKeys.add(u); p.send("Network.getResponseBody", { requestId: a.requestId }).then((b) => !b.base64Encoded && findKeys(b.body, u)).catch(() => {}); } }
  });
  await p.send("Page.enable"); await p.send("Runtime.enable"); await p.send("Network.enable");
  await p.send("Fetch.enable", { patterns: LEAVE().map((urlPattern) => ({ urlPattern })) }); /* only these are paused, and every one is refused */
  const ph = screen === "phone";
  await p.send("Emulation.setDeviceMetricsOverride", { width: ph ? 390 : 1280, height: ph ? 844 : 800, deviceScaleFactor: 1, mobile: ph });
  if (ph) { await p.send("Emulation.setUserAgentOverride", { userAgent: PHONE }); await p.send("Emulation.setTouchEmulationEnabled", { enabled: true }); }
  await p.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.open=(u)=>{if(u)location.href=u;return window}" });
  return p;
}
async function go(p, url, reload) {
  const was = p.loads; p.status = 0;
  const r = await p.send(reload ? "Page.reload" : "Page.navigate", reload ? {} : { url });
  if (r?.errorText && !/BLOCKED_BY_CLIENT|ABORTED/.test(r.errorText)) throw new Error(`the page did not open (${r.errorText})`);
  for (let i = 0; i < 300 && p.loads === was; i++) await sleep(100);
  await sleep(500);
}
async function run(p, fn, ...args) {
  const r = await p.send("Runtime.evaluate", { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}

/* ---------- secret keys: anything sent to a browser can be read by anyone ---------- */
const KEYS = [[/\bgsk_[A-Za-z0-9]{40,}/g, "a Groq key"], [/\bsk-ant-[A-Za-z0-9_-]{30,}/g, "an Anthropic key"], [/\bsk-(?!ant)(?:proj-|or-v1-)?[A-Za-z0-9_-]{40,}/g, "an OpenAI or OpenRouter key"], [/\bsb_secret_[A-Za-z0-9_-]{20,}/g, "a Supabase secret key"],
  [/\bAIza[A-Za-z0-9_-]{35}/g, "a Google key (fine only if it is a Firebase web key, never for Gemini)"], [/\b(?:ghp_|github_pat_)[A-Za-z0-9_]{30,}/g, "a GitHub key"], [/\bAKIA[A-Z0-9]{16}\b/g, "an AWS key"]];
function findKeys(body, url) {
  const add = (k, what) => keyFinds.push(`${what}, starting ${k.slice(0, 7)}…, can be read by anyone in ${new URL(url).pathname}. Delete the key, make a new one, and keep it on the server.`);
  for (const [re, what] of KEYS) for (const k of new Set(body.match(re) || [])) add(k, what);
  for (const k of new Set(body.match(/\beyJ[\w-]{10,}\.eyJ[\w-]{20,}\.[\w-]{20,}/g) || [])) try { if (JSON.parse(Buffer.from(k.split(".")[1], "base64url")).role === "service_role") add(k, "the Supabase service_role key"); } catch { /* not a key */ }
}

/* ---------- looking at one page ---------- */
const sideways = `() => { const h = document.documentElement, W = h.clientWidth, o = getComputedStyle(h).overflowX;
  if (Math.max(innerWidth, h.scrollWidth) < W + 2 || /hidden|clip/.test(o === "visible" ? getComputedStyle(document.body).overflowX : o)) return ""; /* a phone zooms out to fit, so trying to scroll proves nothing */
  const inside = (n) => { for (let q = n.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowX)) return true; };
  for (const n of document.querySelectorAll("body *")) { const r = n.getBoundingClientRect(); if (r.width && r.right > W + 2 && !inside(n) && getComputedStyle(n).position !== "absolute" && getComputedStyle(n).visibility !== "hidden") return (n.innerText || n.id || n.tagName).trim().slice(0, 40); } return "the page"; }`;
const linksOn = `() => [...document.querySelectorAll("a[href]")].map((a) => URL.parse ? URL.parse(a.getAttribute("href"), document.baseURI)?.href : String(a.href)).filter((h) => /^http/.test(h)).map((h) => h.split("#")[0])`;
/* Text nobody can read: first by its colours, then by the pixels themselves, so text on a picture is not blamed. */
const faint = `() => { const c = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }), memo = {};
  const rgb = (k) => memo[k] ||= (c.clearRect(0, 0, 1, 1), c.fillStyle = k, c.fillRect(0, 0, 1, 1), [...c.getImageData(0, 0, 1, 1).data]);
  const lum = (v) => { const [r, g, b] = v.map((x) => (x /= 255) <= .04 ? x / 12.9 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; };
  const out = []; window.__f = [];
  for (const e of document.querySelectorAll("body *")) { if (out.length > 3) break; const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("").trim(); if (t.length < 3 || e.closest("svg,canvas,video")) continue;
    if (!e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue; const s = getComputedStyle(e), f = rgb(s.color); if (f[3] < 200) continue;
    let b = null, op = 1; for (let q = e; q; q = q.parentElement) { const g = getComputedStyle(q); op *= g.opacity; if (g.backgroundImage !== "none") { b = "picture"; break; } const v = rgb(g.backgroundColor); if (v[3] > 250) { b = v; break; } if (v[3] > 5) { b = "picture"; break; } }
    if (b === "picture" || op < .9) continue; b = b || rgb("Canvas"); const x = lum(f), y = lum(b); if (Math.max(x, y) / Math.min(x, y) < 1.3) { out.push(t.slice(0, 40)); window.__f.push(e); } }
  return out; }`;
const faintBox = `(i) => { const e = window.__f[i]; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return t && (t === e || e.contains(t)) && r.width > 8 && r.height > 8 ? { x: r.left + scrollX, y: r.top + scrollY, width: Math.min(r.width, 380), height: Math.min(r.height, 200), scale: 1 } : null; }`;
const spread = `async (d) => { const m = await createImageBitmap(await (await fetch("data:image/png;base64," + d)).blob()), c = Object.assign(document.createElement("canvas"), { width: m.width, height: m.height }).getContext("2d"); c.drawImage(m, 0, 0);
  const p = c.getImageData(0, 0, m.width, m.height).data; let lo = 255, hi = 0; for (let i = 0; i < p.length; i += 4) { const v = .3 * p[i] + .6 * p[i + 1] + .1 * p[i + 2]; if (v < lo) lo = v; if (v > hi) hi = v; } return hi - lo; }`;
async function unreadable(p, ctx) {
  const out = [];
  for (const mode of ["light", "dark"]) {
    await p.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: mode }] }); await sleep(120);
    for (const [i, t] of (await run(p, faint)).entries()) { const clip = await run(p, faintBox, i); if (!clip) continue; await sleep(250);
      const pic = (await p.send("Page.captureScreenshot", { format: "png", clip })).data, blank = await newPage("computer", ctx), n = await run(blank, spread, pic); await blank.close();
      if (n < 30) out.push(`has text you can't read in ${mode} mode: "${t}"`); }
  }
  return out;
}
async function lookAt(url, ctx) {
  const p = await newPage("phone", ctx), out = { url, problems: [], links: [] };
  try {
    await go(p, url);
    if (p.status >= 400) out.problems.push(`does not open (${p.status})`);
    else {
      await run(p, `() => { for (const a of document.getAnimations()) try { a.finish(); } catch { /* it never ends */ } }`); /* a tab that isn't in front stops halfway through its opening */
      const wide = await run(p, sideways); if (wide) out.problems.push(`slides sideways on a phone, at "${wide}"`);
      out.links = await run(p, linksOn);
      out.problems.push(...await unreadable(p, ctx));
    }
    for (const e of new Set(p.errors)) if (!(p.blocked && /fetch|network|load failed/i.test(e))) out.problems.push(`has a script error: ${e}`);
    for (const m of new Set(p.missing)) out.problems.push(`asks for a file that isn't there: ${m}`);
  } catch (e) { out.problems.push(e.message); }
  await p.close(); return out;
}
async function lookAtAll(first, ctx) {
  const list = [...first], had = new Set(list), done = [], from = new Map(); let i = 0, busy = 0;
  const add = (u) => { if (!had.has(u) && had.size < max) { had.add(u); list.push(u); } };
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < list.length || busy) {
      if (i >= list.length) { await sleep(100); continue; }
      busy++; const r = await lookAt(list[i++], ctx); done.push(r); busy--;
      for (const l of r.links) if (own(l) && !spec.leave.some((s) => l.includes(s)) && !(folder && l.startsWith(BASE + "/api/"))) { if (!from.has(l)) from.set(l, r.url);
        if (!folder && !/\.(pdf|zip|png|jpe?g|mp4|md|csv|xlsx?|skill|json|txt|py)$/i.test(new URL(l).pathname)) { add(l); const bare = l.replace(/([^/])\/$/, "$1"); if (new URL(l).pathname.length > 1 && bare !== l) add(bare); } } /* people drop the last "/" when they share a link */
    }
  }));
  const dead = []; const L = [...from].filter(([l]) => !done.some((d) => d.url === l)); let j = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (j < L.length) { const [l, f] = L[j++]; try { const r = await fetch(l); if (r.status >= 400) dead.push({ url: f, problems: [`has a dead link: ${new URL(l).pathname} (${r.status})`] }); await r.body?.cancel(); } catch { dead.push({ url: f, problems: [`has a link that does not answer: ${l}`] }); } } }));
  return { count: done.length, full: had.size >= max, bad: [...done, ...dead].filter((d) => d.problems.length) };
}

/* ---------- doing one check, line by line ---------- */
const find = `(kind, want) => { const n = (s) => (s || "").replace(/[‘’]/g, "'").replace(/\\s+/g, " ").trim().toLowerCase(), w = n(want);
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !e.disabled; };
  const field = kind !== "press", sel = field ? "input:not([type=hidden]):not([type=submit]):not([type=button]),textarea,select,[contenteditable=true],[contenteditable='']" : "button,a,summary,label,[role=button],[role=link],[role=tab],[role=radio],[role=option],[role=menuitem],[role=checkbox],[role=switch],input[type=submit],input[type=button],[onclick],[tabindex]";
  const names = (e) => [e.getAttribute("aria-label"), (e.getAttribute("aria-labelledby") || "").split(" ").map((i) => i && document.getElementById(i)?.innerText).join(" "), ...(field ? [...(e.labels || [])].map((l) => l.innerText).concat(e.placeholder, e.name, e.id, e.title, e.closest("label,fieldset,div")?.querySelector("label,legend")?.innerText) : [e.innerText, e.value, e.title, e.querySelector("img")?.alt])].map(n).filter(Boolean);
  let best = null, score = 9; for (const e of document.querySelectorAll(sel)) { if (!vis(e)) continue; for (const x of names(e)) { const s = x === w ? 0 : x.startsWith(w) ? 1 + x.length / 1e4 : x.includes(w) ? 2 + x.length / 1e4 : 9; if (s < score) { score = s; best = e; } } }
  if (!best && !field) { for (const e of document.querySelectorAll("body *")) if (vis(e) && !e.children.length && n(e.textContent) === w && getComputedStyle(e).cursor === "pointer") { best = e; break; } }
  if (!best) return null; best.closest("a")?.removeAttribute("target"); best.scrollIntoView({ block: "center", behavior: "instant" });
  const r = best.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y);
  window.__v = best; return { x, y, tag: best.tagName, covered: !!top && top !== best && !best.contains(top) && !top.contains(best) && !(best.labels && [...best.labels].some((l) => l.contains(top))) }; }`;
const words = `() => document.body.innerText + "\\n" + [...document.querySelectorAll("input:not([type=password]),textarea,select")].map((e) => e.selectedOptions ? e.selectedOptions[0]?.text : e.value).join("\\n")`;
const flat = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
const pageText = async (p) => { try { return (await run(p, words)) + "\n" + p.said.join("\n"); } catch { return ""; } };
async function until(ms, f) { const t = Date.now(); for (;;) { let v = null; try { v = await f(); } catch { /* the page is changing */ } if (v || Date.now() - t > ms) return v; await sleep(250); } }
async function shot(p, name) { fs.mkdirSync(PROOF, { recursive: true }); try { const r = await p.send("Page.captureScreenshot", { format: "jpeg", quality: 70 }); fs.writeFileSync(path.join(PROOF, name), Buffer.from(r.data, "base64")); return name; } catch { return ""; } }
async function doStep(p, s) {
  const [a, b] = s.a;
  if (s.do === "open") { await go(p, new URL(a, BASE).href); if (p.status >= 400) throw new Error(`the page does not open (${p.status})`); }
  else if (s.do === "refresh") await go(p, "", true);
  else if (s.do === "wait") await sleep(a * 1000);
  else if (s.do === "press" || s.do === "type" || s.do === "choose") {
    const want = s.do === "press" ? a : b;
    let e = await until(10000, async () => { const r = await run(p, find, s.do, want); return r && !r.covered ? r : null; });
    if (!e) { e = await run(p, find, s.do, want); throw new Error(e ? `"${want}" is there, but something covers it` : `there is no ${s.do === "press" ? "button or link" : "box"} called "${want}"`); }
    p.went = [];
    if (s.do === "choose") { const ok = await run(p, `(t) => { const e = window.__v, o = [...(e.options || [])].find((o) => o.text.trim().toLowerCase().includes(t.toLowerCase())); if (!o) return false; e.value = o.value; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return true; }`, a); if (!ok) throw new Error(`"${b}" has no choice called "${a}"`); return; }
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await p.send("Input.dispatchMouseEvent", { type, x: e.x, y: e.y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 });
    if (s.do === "type") { await run(p, `() => { const e = window.__v; e.focus(); e.select ? e.select() : 0; }`); await p.send("Input.insertText", { text: a }); }
    await sleep(400);
  } else if (s.do === "see") { const ok = await until(25000, async () => flat(await pageText(p)).includes(flat(a))); if (!ok) throw new Error(`"${a}" never showed up`); }
  else if (s.do === "gone") { await sleep(1000); if (flat(await pageText(p)).includes(flat(a))) throw new Error(`"${a}" is on the screen`); }
  else if (s.do === "goes") { const ok = await until(8000, async () => p.went.some((u) => u.includes(a))); if (!ok) throw new Error(`it went to ${p.went.at(-1) || "nowhere"}`); }
}
async function doCheck(c, n, screen) {
  const { browserContextId } = await send("Target.createBrowserContext"), p = await newPage(screen, browserContextId);
  const id = `${String(n).padStart(2, "0")}-${screen}`, r = { name: c.name, screen, ok: true, steps: [], judge: [] };
  if (c.steps[0].do !== "open") await go(p, BASE);
  for (const s of c.steps) {
    if (s.do === "judge") { const f = `${id}-judge${r.judge.length + 1}`; await shot(p, f + ".jpg"); fs.writeFileSync(path.join(PROOF, f + ".txt"), await pageText(p)); r.judge.push({ ask: s.a[0], see: f }); r.steps.push(`  ?  ${s.t}`); continue; }
    try { await doStep(p, s); r.steps.push(`  ok ${s.t}`); }
    catch (e) { r.ok = false; r.why = `"${s.t}": ${e.message}`; r.screenSaid = (await pageText(p)).replace(/\s+/g, " ").trim().slice(0, 240); r.steps.push(`  X  ${s.t}   (${e.message})`); break; }
  }
  r.errors = [...new Set(p.errors)].filter((e) => !(p.blocked && /fetch|network|load failed/i.test(e))); r.proof = await shot(p, `${id}-${r.ok ? "end" : "broke"}.jpg`);
  await p.close(); await send("Target.disposeBrowserContext", { browserContextId }).catch(() => {}); return r;
}

/* ---------- run ---------- */
let site = null, BASE = at || spec.link;
if (folder) { site = await serve(path.resolve(folder)); BASE = site.base; }
if (!BASE) stop(`Add your app's address to the top of ${target}, like this:\n  link: https://my-app.vercel.app`);
if (!/^https?:/i.test(BASE)) BASE = "https://" + BASE;
try { await fetch(BASE); } catch { stop(`${BASE} does not answer. Is the app running?`); }
if (fs.existsSync(PROOF)) for (const f of fs.readdirSync(PROOF)) if (/^\d\d-(phone|computer)-.*\.(jpg|txt)$|^report\.md$/.test(f)) fs.rmSync(path.join(PROOF, f)); /* only its own old files */
const t0 = Date.now(), L = []; const say = (s = "") => { L.push(s); console.log(s); };
let broke = 0;
try {
  await startBrowser();
  say(`Checking ${folder ? path.resolve(folder) : BASE}`);
  if (!noPages && !only) {
    const { browserContextId } = await send("Target.createBrowserContext");
    const r = await lookAtAll((site ? site.pages : [""]).map((x) => new URL(x, BASE).href), browserContextId);
    await sleep(300);
    say(`\nEvery page (${r.count} opened on a phone${r.full ? `, stopped at ${max}: use --max for more` : ""})`);
    const by = new Map(); for (const b of r.bad) for (const x of b.problems) { const k = x; if (!by.has(k)) by.set(k, []); by.get(k).push(new URL(b.url).pathname); }
    for (const [x, where] of by) { broke++; const w = [...new Set(where)]; say(`  X  ${w.slice(0, 3).join(", ")}${w.length > 3 ? ` and ${w.length - 3} more` : ""} ${x}`); }
    if (!by.size) say("  ok they open, nothing is missing, no dead links, no script errors, no sideways sliding, all text can be read");
  }
  const results = [];
  for (const [i, c] of spec.checks.entries()) { if (only && !c.name.toLowerCase().includes(only.toLowerCase())) continue;
    for (const s of spec.screens) { const r = await doCheck(c, i + 1, s); results.push(r); if (!r.ok) broke++;
      say(`\n${c.name} (${s})`); r.steps.forEach((x) => say(x)); if (!r.ok) say(`     the screen said: ${r.screenSaid || "nothing"}`); for (const e of r.errors) say(`     script error on the way: ${e}`); if (r.proof) say(`     picture: proof/${r.proof}`); } }
  if (only && !results.length) { say(`\nNo check has "${only}" in its name.`); broke++; }
  const k = [...new Set(keyFinds)]; broke += k.length; say(`\nSecret keys`); k.length ? k.forEach((x) => say("  X  " + x)) : say("  ok none of the kinds it knows was sent to the browser");
  const judge = results.flatMap((r) => r.judge.map((j) => `${j.ask}   (look at proof/${j.see}.jpg)`));
  if (judge.length) { say("\nNot decided here: needs judgment"); judge.forEach((x) => say("  ?  " + x)); }
  if (spec.you.length) { say("\nNot decided here: only you can say"); spec.you.forEach((x) => say("  ?  " + x)); }
  say(`\n${broke ? `${broke} broke` : "Nothing broke"} (${Math.round((Date.now() - t0) / 1000)} seconds)`);
  fs.mkdirSync(PROOF, { recursive: true }); fs.writeFileSync(path.join(PROOF, "report.md"), "```\n" + L.join("\n") + "\n```\n");
} catch (e) { console.error("The checks could not finish: " + e.message); stopBrowser(); site?.close(); process.exit(2); }
stopBrowser(); site?.close(); process.exit(broke ? 1 : 0);
