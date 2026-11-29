"""Do your AI-written tests catch real bugs?

1. Save the tests the AI wrote as tests.py, next to this file.
2. Run:  python check.py

How it scores
- A test counts only if it passes on the correct code.
  A test that fails there is wrong: it expects what a bug does.
- A bug is caught when at least one counted test fails on it.
"""


def shipped(days_late, member):
    # The code as it was shipped. It has three bugs. This is what the AI saw.
    if days_late <= 0:
        return 0
    fee = min(days_late, 6) * 5 + max(days_late - 6, 0) * 10
    if member:
        fee = (fee + 1) // 2
    return min(fee, 200)


def correct(days_late, member):
    # What the library's rules say.
    if days_late <= 0:
        return 0
    fee = min(days_late, 7) * 5 + max(days_late - 7, 0) * 10
    fee = min(fee, 200)
    if member:
        fee = fee // 2
    return fee


def bug_1(days_late, member):
    if days_late <= 0:
        return 0
    fee = min(days_late, 6) * 5 + max(days_late - 6, 0) * 10
    fee = min(fee, 200)
    if member:
        fee = fee // 2
    return fee


def bug_2(days_late, member):
    if days_late <= 0:
        return 0
    fee = min(days_late, 7) * 5 + max(days_late - 7, 0) * 10
    fee = min(fee, 200)
    if member:
        fee = (fee + 1) // 2
    return fee


def bug_3(days_late, member):
    if days_late <= 0:
        return 0
    fee = min(days_late, 7) * 5 + max(days_late - 7, 0) * 10
    if member:
        fee = fee // 2
    return min(fee, 200)


BUGS = [
    (bug_1, "day 7 is charged 10, the rule says 5"),
    (bug_2, "the member half is rounded up, the rule says down"),
    (bug_3, "a member can pay up to 200, the rule says half of the cap"),
]


def load(source):
    space = {}
    exec(source, space)
    return {n: f for n, f in space.items() if n.startswith("test") and callable(f)}, space


def failing(tests, space, fn):
    space["late_fee"] = fn
    out = []
    for name, test in tests.items():
        try:
            test()
        except Exception:
            out.append(name)
    return out


if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else "tests.py"
    tests, space = load(open(path).read())
    print(f"{len(tests)} tests in {path}")

    on_shipped = failing(tests, space, shipped)
    print(f"On the shipped code, bugs and all: {len(tests) - len(on_shipped)} pass, {len(on_shipped)} fail.")

    wrong = failing(tests, space, correct)
    for name in wrong:
        tests.pop(name)
    if wrong:
        print(f"\n{len(wrong)} tests are wrong. They expect what a bug does:")
        for name in wrong:
            print("   ", name)

    print()
    caught = 0
    for fn, what in BUGS:
        hit = failing(tests, space, fn)
        caught += bool(hit)
        print("  CAUGHT" if hit else "  MISSED", "|", what)
    print(f"\nScore: {caught} of {len(BUGS)} bugs caught.")
