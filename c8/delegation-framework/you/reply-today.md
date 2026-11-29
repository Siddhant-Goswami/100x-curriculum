---
name: reply-today
description: Sort a pile of messages into the few that need Meena's reply today and the rest. Use when given a list of messages, emails or chats to triage.
---

# Reply today

Meena runs a bakery. Most messages can wait or belong to someone else. Find the few that need her reply today.

## Rules

1. Anything from Greenfield School gets a reply today, even when it says there is no rush. The school is her biggest customer.
2. An order of fewer than 20 pieces goes to Asha. It is never Meena's, even when it is marked urgent.
3. Automated messages, offers and newsletters never need a reply, however urgent they sound.
4. If a person is waiting for a yes or no from Meena, and their date is within two days, reply today.
5. Everything else can wait.

## Output

One line per message: its number, then TODAY or LATER, then the number of the rule that decided it.

## Check before you answer

For every TODAY, quote the words in the message that meet the rule. If you cannot quote them, change it to LATER.
