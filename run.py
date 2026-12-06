"""
    @Author: Jose Carlos Garcia-Alvarado

    Illinois EPA Construction Permit Fee Agent (Head-to-Head Comparison)
    CSC 632: AI Final Project
    Date: 2026-12-06

    Background Information: Runs the same applications through the Prolog
    backward chainer (agent.pl, via swipl) and the Python forward chainer
    (f_agent.py), compares the totals, and prints results. Option 1 runs the
    10 canonical cases; Option 2 runs a seeded random suite (optionally
    focused on edge cases) and prints a summary.
"""

"""
    Libraries/Modules
"""
import csv
import random
import re
import subprocess
from collections import Counter

import f_agent as fc
from canon_run import build_test_cases

"""
    Constants
"""
PROLOG_FILE = "agent.pl"
SWIPL_TIMEOUT = 30
STATUSES = ["existing", "existing_to_major", "new_major", "new_minor", "correction"]
QUALIFYING = ["control_device", "pilot_project", "test_revision", "land_remediation", "administrative"]
SHOW_ROWS = 10

"""
    @ SECTION: Control Functions
"""

def main():
    print("Illinois EPA Permit Fee Agent: Prolog (backward) vs. Python (forward)")

    selection = ask_int("Enter: \n1 for Canonical Cases (10)\n2 for Random Test Suite\n", [1, 2])

    # Defaults
    count = 0
    seed = 632
    edge = 0
    save = 0

    # Random suite options
    if selection == 2:
        count = ask_int("How many random applications? ")
        seed = ask_int("Starting seed: ")
        edge = ask_int("Focus on edge cases? (1 for Yes, 0 for No): ", [0, 1])
        save = ask_int("Save results to out.csv? (1 for Yes, 0 for No): ", [0, 1])

    runner(selection, count, seed, edge, save)


# Input for menu options;
def ask_int(prompt, allowed=None):
    while True:
        try:
            value = int(input(prompt))
            if allowed is None or value in allowed:
                return value
            print(f"Please enter one of {allowed}.")
        except ValueError:
            print("Please enter a valid integer.")

# Runner; runs selection and prints results
def runner(selection, count, seed, edge, save):
    # Canonical Cases
    if selection == 1:
        rows = [run_both(app_id, facts, expected) for app_id, expected, facts in build_test_cases()]
        print_table(rows, canonical=True)

    # Random Test Suite
    elif selection == 2:
        rng = random.Random(seed)
        rows = []
        for k in range(count):
            facts = edge_application(rng) if edge else random_application(rng)
            rows.append(run_both(f"rand{k:04d}", facts, None))
        print_suite(rows, count, seed, edge)

        if save:
            write_csv(rows, "out.csv")

"""
    @ SECTION: Both-Agent Handlers
"""
# Runs one application through both agents; Returns a row dict
def run_both(app_id, facts, expected):
    p_total, p_inf = run_backward_chainer(app_id, facts)
    f_total, f_rules, _, _ = fc.run_forward_chainer(app_id, facts)
    agree = (p_total == f_total) if expected is None else (p_total == f_total == expected)
    return {
        "app": app_id, "status": facts["applicant_status"], "expected": expected,
        "prolog": p_total, "python": f_total, "inferences": p_inf,
        "rules": f_rules, "agree": agree,
    }

# Runs the backward chainer for one application; Returns [total or None, inferences]
def run_backward_chainer(app_id, facts):
    asserts = ", ".join(pl_facts(app_id, facts))
    goal = (
        f"use_module(library(lists)), {asserts}, statistics(inferences,I0), "
        f"(once(total_fee({app_id},T)) -> true ; T=none), "
        f"statistics(inferences,I1), I is I1-I0, "
        f"format('RESULT ~w ~w~n',[T,I])"
    )
    out = subprocess.run(
        ["swipl", "-q", "-g", goal, "-t", "halt", PROLOG_FILE],
        capture_output=True, text=True, timeout=SWIPL_TIMEOUT, stdin=subprocess.DEVNULL,
    ).stdout
    m = re.search(r"RESULT (\S+) (\d+)", out)
    if not m:
        return [None, None]
    return [None if m.group(1) == "none" else int(m.group(1)), int(m.group(2))]

# Builds assertz goals for one application's facts
def pl_facts(app_id, facts):
    goals = []
    for pred, val in facts.items():
        for v in (val if isinstance(val, list) else [val]):
            goals.append(f"assertz(({pred}({app_id},{pl_val(v)})))")
    return goals

# Renders one Python fact value as a Prolog term
def pl_val(v):
    if v is True:
        return "true"
    if v is False:
        return "false"
    return str(v)

"""
    @ SECTION: Application Generators
"""
# Random, schema-valid application
def random_application(rng):
    status = rng.choice(STATUSES)
    facts = {
        "applicant_status": status,
        "new_units": rng.randint(0, 4),
        "mod_units": rng.randint(0, 6),
        "net_pollutants": rng.randint(0, 3),
        "mact_units": rng.randint(0, 3),
        "additional_review": rng.random() < 0.3,
        "complex_facility": rng.random() < 0.3,
        "new_psd": rng.random() < 0.3,
        "mod_psd": rng.random() < 0.3,
        "new_nsr": rng.random() < 0.3,
        "mod_nsr": rng.random() < 0.3,
        "public": rng.random() < 0.3,
    }
    if status == "existing":
        facts["class"] = rng.choice(["major", "minor"])
    acts = rng.sample(QUALIFYING + ["other"], rng.randint(0, 3))
    if acts:
        facts["permit_activities"] = acts
    return facts

# Edge-case application: boundary unit counts, caps, equal-amount supplements, override combinations
def edge_application(rng):
    status = rng.choice(STATUSES)
    facts = random_application(rng)
    facts["applicant_status"] = status
    facts.pop("class", None)
    facts.pop("permit_activities", None)

    if status == "existing":
        facts["class"] = rng.choice(["major", "minor"])

    # Boundary unit counts: zero units, small-project edges, and both base-fee caps
    pick = rng.random()
    if pick < 0.10:
        facts["new_units"], facts["mod_units"] = 0, 0
    elif pick < 0.40:
        n, m = rng.choice([(0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2), (2, 0), (2, 1)])
        facts["new_units"], facts["mod_units"] = n, m
    elif pick < 0.70:
        facts["new_units"], facts["mod_units"] = 0, rng.choice([4, 5, 6])
    else:
        n = rng.choice([1, 2, 3])
        facts["new_units"], facts["mod_units"] = n, rng.choice([6 - n, 7 - n, 8 - n])

    # Equal-amount supplements (new PSD and mod NSR are both $12,000)
    if rng.random() < 0.25:
        facts["new_psd"], facts["mod_nsr"] = True, True

    # Siting and complex both true (counted once)
    if rng.random() < 0.25:
        facts["additional_review"], facts["complex_facility"] = True, True

    # Netting and MACT boundaries
    facts["net_pollutants"] = rng.choice([0, 1, 2, 3, 5])
    facts["mact_units"] = rng.choice([0, 1, 2, 5])

    # Filing-fee override combinations: qualifying only, qualifying + other, other only
    mix = rng.random()
    if mix < 0.35:
        facts["permit_activities"] = rng.sample(QUALIFYING, rng.randint(1, 3))
    elif mix < 0.55:
        facts["permit_activities"] = rng.sample(QUALIFYING, rng.randint(1, 2)) + ["other"]
    elif mix < 0.65:
        facts["permit_activities"] = ["other"]

    return facts

"""
    @ SECTION: Output
"""
# Prints a per-application table
def print_table(rows, canonical=False):
    print(f"{'Application':<24} | {'Expected':>9} | {'Prolog':>9} | {'Python':>9} | {'Inf.':>5} | {'Rules':>5} | Agree")
    print("-" * 85)
    for r in rows:
        exp = f"${r['expected']:>8,}" if r["expected"] is not None else f"{'-':>9}"
        print(f"{r['app']:<24} | {exp} | {fmt(r['prolog'])} | {fmt(r['python'])} | {r['inferences']:>5} | {r['rules']:>5} | {'PASS' if r['agree'] else 'FAIL'}")

# Prints the random suite summary
def print_suite(rows, count, seed, edge):
    mism = [r for r in rows if not r["agree"]]
    none = [r for r in rows if r["prolog"] is None and r["python"] is None]
    totals = [r["prolog"] for r in rows if r["prolog"] is not None]
    by_status = Counter(r["status"] for r in rows)

    print(f"\nRandom suite: n={count}, seed={seed}, edge-case focus={'yes' if edge else 'no'}")
    print(f"Agreed: {len(rows) - len(mism)}/{len(rows)}  |  Mismatches: {len(mism)}  |  No total (both agents): {len(none)}")
    if totals:
        print(f"Total fee range: ${min(totals):,} to ${max(totals):,}, mean ${sum(totals) / len(totals):,.0f}")
    print("By status: " + ", ".join(f"{s}={by_status[s]}" for s in STATUSES))

    print(f"\nFirst {SHOW_ROWS} applications:")
    print_table(rows[:SHOW_ROWS])

    for r in mism[:SHOW_ROWS]:
        print("MISMATCH:", r)

# Formats a total or a dash when no fee was derived
def fmt(v):
    return f"${v:>8,}" if v is not None else f"{'none':>9}"

# Writes rows to a CSV file
def write_csv(rows, path):
    with open(path, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print(f"\nWrote {path}")


if __name__ == "__main__":
    main()