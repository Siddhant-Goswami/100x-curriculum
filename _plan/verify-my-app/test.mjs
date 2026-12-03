/* Proves c8/verify-my-app/check.mjs can fail. A small booking app that works must pass; the same app broken in one
   way at a time must be caught, for the right reason.   node _plan/verify-my-app/test.mjs [name of one fault] */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
const CHECK = new URL("../../c8/verify-my-app/check.mjs", import.meta.url).pathname;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vtest-"));
const GSK = "gsk_" + "a1B2".repeat(13), ROLE = "eyJhbGciOiJIUzI1NiJ9." + Buffer.from(JSON.stringify({ iss: "supabase", role: "service_role" })).toString("base64url") + ".c2lnbmF0dXJlc2lnbmF0dXJl", ANON = ROLE.replace(/\.[^.]+\./, "." + Buffer.from(JSON.stringify({ iss: "supabase", role: "anon" })).toString("base64url") + ".");
let fault = "", db = [], leaked = 0;
const page = () => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Salon</title><link rel="icon" href="data:,">
<style>:root{color-scheme:light dark}body{font:16px sans-serif;background:#fff;color:#111}.hero{position:relative;height:90px}.hero div{position:absolute;inset:0;background:#222}.hero p{position:relative;color:#fff}.grad{background:linear-gradient(90deg,#f40,#08f);-webkit-background-clip:text;color:transparent}
@media(prefers-color-scheme:dark){body{background:#111;color:${fault === "dark" ? "#111" : "#eee"}}}.x{width:900px;background:#eee;color:#111}</style>
<div class="hero"><div></div><p>White words on a dark picture are fine</p></div><h1 class="grad">Salon bookings</h1>${fault === "white" ? '<p style="background:#fff;color:#fff">Closed on Mondays</p>' : ""}
<form><label>Your name <input name="n"></label><label for="s">Service</label><select id="s"><option>Pick one</option><option>Haircut</option><option>Beard trim</option></select><button>Book</button></form>
<p id="out"></p><ul id="list"></ul><a href="/about" target="_blank">About us</a> <a href="https://wa.me/910000000000?text=hi">Ask on WhatsApp</a><svg width="20" height="20"><a href="#x"><text y="9">i</text></a></svg>
${fault === "wide" ? '<div class="x">a very wide table</div>' : ""}${fault === "cover" ? '<div style="position:fixed;inset:0;z-index:9"></div>' : ""}${fault === "dead" ? '<a href="/prices">Prices</a>' : ""}${fault === "file" ? '<img src="/logo.png" alt="">' : ""}
<script src="/app.js"></script></html>`;
const js = () => `const anon="${ANON}";${fault === "key" ? `const k="${GSK}";` : ""}${fault === "role" ? `const k="${ROLE}";` : ""}${fault === "error" ? "undefinedThing();" : ""}
fetch("/track",{method:"POST"});navigator.sendBeacon("/track","x");fetch("https://us.i.posthog.com/e/",{method:"POST"}).then(()=>fetch("/track2"));
const show=async()=>{const r=await(await fetch("/api/b")).json();list.innerHTML=r.map(x=>"<li>"+x+"</li>").join("")};show();
document.querySelector("form").onsubmit=async(e)=>{e.preventDefault();const r=await fetch("/api/b",{method:"POST",body:document.querySelector("[name=n]").value+", "+s.value});out.textContent=r.ok?"You’re booked":"Something went wrong";${fault === "nosave" ? "" : "show()"}};`;
const srv = http.createServer(async (q, r) => { const u = q.url.split("?")[0]; if (u.startsWith("/track")) leaked++; const send = (c, t, b) => { r.writeHead(c, { "content-type": t + "; charset=utf-8" }); r.end(b); };
  if (u === "/") return send(200, "text/html", page()); if (u === "/app.js") return send(200, "text/javascript", js()); if (u === "/about") return send(200, "text/html", '<meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><h1>About the salon</h1>');
  if (u === "/api/b") { if (q.method === "POST") { let b = ""; for await (const c of q) b += c; if (fault === "server") return send(500, "text/plain", "no"); if (fault !== "nosave") db.push(b); return send(200, "text/plain", "ok"); } return send(200, "application/json", JSON.stringify(db)); }
  send(404, "text/html", "not found"); });
await new Promise((r) => srv.listen(0, r)); const at = `http://localhost:${srv.address().port}`;
const GOOD = `# Verify: Salon
link: ${at}
leave alone: /track

## A stranger can book, and it stays booked
- type "TEST Riya" in "Your name"
- choose "Haircut" in "Service"
- press "Book"
- see "You're booked"
- refresh
- see "TEST Riya, Haircut"
- don't see "Something went wrong"
- judge: a first-time visitor knows their slot is booked

## The links go where they say
- press "About us"
- see "About the salon"
- open /
- press "Ask on WhatsApp"
- goes to "wa.me/910000000000"

## Taste
- you: does it feel like your salon?
`;
const go = (text, ...args) => new Promise((done) => { const f = path.join(dir, "checks.md"); fs.writeFileSync(f, text); const c = spawn("node", [CHECK, f, ...args]); let o = ""; c.stdout.on("data", (d) => o += d); c.stderr.on("data", (d) => o += d); c.on("close", (code) => done({ code, o })); });
const CASES = [
  ["", 0, /Nothing broke/], ["nosave", 1, /TEST Riya, Haircut" never showed up/], ["server", 1, /booked" never showed up[\s\S]*the screen said: .*something went wrong/i], ["cover", 1, /something covers it/], ["key", 1, /a Groq key, starting gsk_a1B/], ["role", 1, /service_role/],
  ["wide", 1, /slides sideways on a phone, at "a very wide table"/], ["error", 1, /undefinedThing is not defined/], ["dead", 1, /dead link: \/prices|\/prices does not open/], ["file", 1, /logo\.png \(404\)/], ["white", 1, /can't read in light mode: "Closed on Mondays"/], ["dark", 1, /can't read in dark mode/]];
let bad = 0; const tell = (ok, n, o) => { console.log((ok ? "ok   " : "FAIL ") + n); if (!ok) { bad++; console.log(o); } };
for (const [f, code, re] of CASES) { if (process.argv[2] && process.argv[2] !== (f || "good")) continue; fault = f; db = []; const r = await go(GOOD); tell(r.code === code && re.test(r.o) && !r.o.includes(GSK), f ? `broken on purpose: ${f}` : "the working app passes", r.o); if (!f) { console.log(r.o); tell(leaked === 0, "no test visit reached the numbers (" + leaked + ")", ""); tell(fs.existsSync(path.join(dir, "proof/01-phone-judge1.jpg")) && fs.existsSync(path.join(dir, "proof/report.md")), "proof is still there afterwards", fs.readdirSync(dir).join()); } }
if (!process.argv[2]) { fault = "";
  let r = await go(GOOD.replace('- press "Book"', "- tap Book")); tell(r.code === 2 && /line 8: "tap Book"/.test(r.o), "a line it can't run stops it, and is named", r.o);
  r = await go(`link: ${at}\n\n## Opens\n- open /\n`); tell(r.code === 2 && /never looks at the result/.test(r.o), "a check that looks at nothing is refused", r.o);
  r = await go(`link: ${at}\n\n# Opens\nopen /\nsee "zzz"\n`); tell(r.code === 2 && /needs a name above it/.test(r.o), "steps with no ## name are refused", r.o);
  r = await go(`link: ${at}\n`, "--no-pages"); tell(r.code === 2 && /no checks in it/.test(r.o), "a file with no checks is refused", r.o);
  r = await go(`link: ${at}\n\n## Opens\nSee below.\n`); tell(r.code === 2 && /has no steps under it/.test(r.o), "a check with no steps is refused", r.o);
  for (const [n, f] of [["numbered", (x, i) => `${i + 1}. ${x}`], ["plain", (x) => x]]) { r = await go(`link: ${at}\n\n## Opens\n${["open /", 'see "not on this page"'].map(f).join("\n")}\n`, "--no-pages"); tell(r.code === 1 && /not on this page" never showed up/.test(r.o), `${n} steps are run`, r.o); }
  srv.close(); srv.closeAllConnections(); r = await go(GOOD); tell(r.code === 2 && /does not answer/.test(r.o), "an app that is off is not called passing", r.o); }
fs.rmSync(dir, { recursive: true, force: true }); console.log(bad ? `\n${bad} failed` : "\nall good"); process.exit(bad ? 1 : 0);
