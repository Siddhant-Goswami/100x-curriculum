"""The tutorial prompts, word for word. run.py sends them; build.py shows them."""

P_NORTH = ('I am writing my North Star: one sentence, about six months out, in this shape:\n'
           '"By [month and year], I am [what I become] doing [what I will be doing] at [a number someone else can check]."\n\n'
           'My draft: [paste your draft]\n\n'
           'Do not write it for me. Tell me which part is missing or vague: the date, what I become, what I will be doing, '
           'or the number. Then ask me one question at a time until all four are clear. I write the final sentence myself.\n')
P_LIST = ('Below is a rough paste of things I saved about a month ago. Turn each one into a single line that says what it is, '
          'in under twelve words. Keep my order. Do not drop, rank or judge any of them. Reply with the lines only: '
          'no numbers, no bullets, no extra words.\n\n')
P_ROUND = ('Below is my me.md, then ten things I saved about a month ago. Based on my North Star and how I judge, '
           'which of these would I actually end up using?{learn} Reply with the numbers only, separated by commas. '
           'If none, reply: none\n\nme.md:\n{me}\n\nThings I saved:\n{items}\n')
P_JUDGE = ('Below is my me.md. My records show what I saved, what happened later, and how you did when you guessed.\n\n'
           'Look at what I used and what I never used. Write three lines or fewer on how I seem to judge what is worth my '
           'time. Under each line, name the records that show it. Plain words. I will correct the lines before they go '
           'into me.md.\n\nme.md:\n{me}\n')
P_BLIND = ('Below is my me.md. Then one more thing I saved, without its score.\n\n'
           'Going by my records and how I judge, what score would I give it: 10 (I used it), 5 (I did not, and wish I had) '
           'or 0 (I never used it)? Reply with the number, then one line of why.\n\nme.md:\n{me}\n\nThe thing I saved: {item}\n')
P_USE = ('Here is my me.md, my second brain. Use it to judge.\n\n{me}\n\nHere are five things I saved today:\n{items}\n\n'
         'Which ones are worth my time, given my North Star? For each one you pick, name the line in my me.md that '
         'decided it. If none is worth it, say none.\n')


