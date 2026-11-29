---
name: tests-from-rules
description: Write tests from written rules, never from the code under test. Use when asked to write, add or review tests for a function or feature.
---

# Tests from rules

Tests written from the code agree with the code, bugs included. Write them from the rules.

1. Ask for the rules first: what the code must do, in plain numbered sentences. If there are none, write them from the ticket and ask the person to confirm them before any test.
2. Write every expected value from the rules. Never run the code to find out what to expect.
3. For every rule, test the last value before it changes and the first value after.
4. Name each test after the rule it checks.
5. If a test fails on the current code, do not change the test. Report it: the rule, the input, what the rule says, what the code returned.
6. End with a list of rules that have no test yet.
