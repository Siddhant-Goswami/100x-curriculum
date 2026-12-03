---
name: verify-my-app
description: "Proves a web app or site works for a stranger, with evidence, before anyone else finds the bug. Opens every page on a phone-sized screen, does the few things the app must always do, looks for leaked secret keys, and says what only a person can judge. Use before sharing or deploying an app, before saying a page or UI change is done, and when someone says 'verify my app', 'test this end to end', 'check it on phone', 'is it working', 'a user says it's broken', 'this bug came back' or 'write a test so this never happens again'. Not for judging an idea, marking written work, or sites the person doesn't own."
license: "MIT. Idea from create-verification-skill by Lauren Tan (github.com/cursor/plugins), rewritten for 100xEngineers."
---

# Verify my app

Find what breaks before a user does. "It should work now" is a guess. A check that ran is proof.

Every check is one of three kinds. Say which is which.

- **By rule.** Same answer every time, so a script decides. The page opens. The booking is still there after a refresh.
- **By judgment.** No rule can say it. A fresh reader looks at the screen and quotes what they saw.
- **By you.** Taste. Only the person who owns the app can say. Never more than three.

Talk in plain words and short messages. The person may never have written code.

## 1. See what you can do here

- **You can run commands:** use the script. Go to step 2.
- **You can only open web pages:** do the checks yourself in the browser, line by line.
- **You can only chat:** go to "By hand" below.

## 2. Write down what must always work

Look for `verify/checks.md` (or another `checks.md`) in the project. If it exists, use it.

If not, read the project or open the link, and draft 2 to 5 checks. Find the address yourself. Then show the list in plain words and ask one question: "Is this what a stranger must be able to do? Tell me what's wrong or missing." What counts as "it worked" is the person's decision, so wait for the answer, unless they told you to just go ahead.

The file is plain lines, so a person can follow it by hand too:

```
# Verify: Salon bookings
link: https://my-salon.vercel.app
leave alone: /api/pay

## A stranger can book, and it stays booked
- open /
- type "TEST Riya" in "Your name"
- choose "Haircut" in "Service"
- press "Book"
- see "You're booked"
- refresh
- see "TEST Riya"
- judge: a first-time visitor knows what happens next

## Taste
- you: does it feel like your salon?
```

Lines start with `open`, `press`, `type … in`, `choose … in`, `see`, `don't see`, `goes to`, `refresh`, `wait` (seconds), `judge:` or `you:`. Use the words on the screen, exactly. Each check runs on a phone and on a computer; add `screens: phone` at the top for one only. `see` waits up to 25 seconds. If an LLM writes the answer, its words change each time: `see` a heading that doesn't, and `judge:` the answer.

If the app saves anything, one check must refresh and look again. "Saved" on the screen proves nothing.

## 3. Run it

`check.mjs` sits next to this file. If you don't have it, put it in `verify/`:

```
node -e "fetch('https://100x-curriculum.vercel.app/c8/verify-my-app/check.mjs').then(r=>r.text()).then(t=>require('fs').writeFileSync('verify/check.mjs',t))"
node verify/check.mjs verify/checks.md
```

It needs Node 22 and Chrome or Edge. Nothing else to install. It also opens every page it can find and looks for dead links, missing files, script errors, text nobody can read, pages that slide sideways on a phone, and secret keys.

- On your computer, before it's live: add `--at http://localhost:3000`. A folder of plain HTML pages: add `--folder .`
- After it's live, run it again on the live address. Some bugs only exist there.
- `--only "book"` runs one check.
- Exit 0: nothing broke. Exit 1: something did. Exit 2: the checks couldn't run, which is not a pass.

Pictures and a report are saved in `verify/proof/`. Keep `verify/` off the live site: add it to `.vercelignore`.

## 4. Judge what a rule can't

For each `?  judge` line, open the picture in `proof/`. Use a fresh reader: a new chat or a helper that gets only the picture and the question, not how the app was built. It answers yes or no and quotes the words on the screen. If it can't quote anything, the answer is no.

## 5. Tell them

In this order, ten lines at most:

1. **Broke:** what a visitor does, what they see instead, the fix in one line. Worst first.
2. **Works:** the names of the checks that passed.
3. **Only you can say:** the `you:` lines, and anything you could not check, with the reason.

Then offer to fix the first one. Fix one thing at a time and run the same check again. It's fixed when the check that failed passes.

## When someone reports a bug

1. Add a line to `checks.md` that shows the bug. Run it. **It must fail.** If it passes, you haven't found the bug yet.
2. Fix it. Run it again. It must pass.
3. Keep the line, so the same bug can't come back quietly.

## By hand

For a plain chat, or an app behind a sign-in. Ask two things only: the link, and what the app does. Then write the same 2 to 5 checks. Give them one at a time: "Open your app on your phone. Type TEST Riya and press Book. What do you see?" Wait for the answer. Say what it means, then give the next one. Always include these four:

- Refresh. Is it still there?
- Open the link in a private window, on a phone that isn't yours. Does it still work?
- On a computer, right-click, Inspect, Network, then refresh. Search for the first 6 letters of your API key. You should find nothing.
- Send the link to one person with no explanation. What did they press first?

## Never

- Change a check so that it passes. Change the app.
- Call something checked when it was skipped.
- Check a site the person doesn't own.
- Press anything that pays, messages a real person, or deletes. Put those addresses in `leave alone:`.
- Type real people's details. Start test names with TEST, and say what test data you left behind.
- Show a whole secret key. If one leaked, it has to be deleted and made again. Hiding it is not enough.
