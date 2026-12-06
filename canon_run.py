"""
    @Author: Jose Carlos Garcia-Alvarado
    
    Illinois EPA Construction Permit Fee Agent (Forward Chainer Runner)
    CSC 632: AI Final Project
    Date: 2026-12-06

    Background Information: Runs the 10 canonical test applications through
    f_agent.py, prints the exact Horn clause rule-firing path and derived
    working memory facts for each case, and outputs a summary table.
"""

import f_agent as fc


def build_test_cases():
    return [
        # Test 1: Agency Correction (Expected Total = $0)
        (
            "app1_correction",
            0,
            {
                "applicant_status": "correction",
                "new_units": 1,
                "mod_units": 0,
            },
        ),
        # Test 2: Unpermitted New Non-Major Source + New Unit (Expected Total = $1,000)
        # Entry ($500) + Small Base ($500)
        (
            "app2_new_minor",
            1000,
            {
                "applicant_status": "new_minor",
                "new_units": 1,
                "mod_units": 0,
                "public": False,
            },
        ),
        # Test 3: Unpermitted Modification by a PSD Source (Expected Total = $9,000)
        # Entry ($0) + M1 Base ($3,000) + Mod PSD ($6,000)
        (
            "app3_psd_mod",
            9000,
            {
                "applicant_status": "existing",
                "class": "major",
                "new_units": 0,
                "mod_units": 2,
                "mod_psd": True,
                "public": False,
            },
        ),
        # Test 4: New Major Subject to NSR Review (Expected Total = $30,000)
        # Entry ($5,000) + M2 Base ($5,000) + New NSR ($20,000)
        (
            "app4_nsr_major",
            30000,
            {
                "applicant_status": "new_major",
                "new_units": 2,
                "mod_units": 0,
                "new_nsr": True,
                "public": False,
            },
        ),
        # Test 5: New Minor Project Requiring Siting (Expected Total = $16,000)
        # Entry ($500) + Small Base ($500) + Siting ($15,000)
        (
            "app5_minor_siting",
            16000,
            {
                "applicant_status": "new_minor",
                "new_units": 1,
                "mod_units": 0,
                "additional_review": True,
                "public": False,
            },
        ),
        # Test 6: Control Device Only (Expected Total = $500)
        # Filing-fee-only override on an existing minor facility
        (
            "app6_control_device",
            500,
            {
                "applicant_status": "existing",
                "class": "minor",
                "new_units": 0,
                "mod_units": 0,
                "permit_activities": ["control_device"],
                "public": False,
            },
        ),
        # Test 7: Unpermitted Waste-Tire Incinerator (Expected Total = $34,000)
        # Entry ($5,000) + M2 Base ($4,000) + Siting ($25,000)
        (
            "app7_tire_incinerator",
            34000,
            {
                "applicant_status": "new_major",
                "new_units": 1,
                "mod_units": 0,
                "additional_review": True,
                "public": False,
            },
        ),
        # Test 8: MACT Units + Public Hearing at a Complex Source (Expected Total = $44,000)
        # Entry ($0) + M2 Base ($4,000) + Complex ($25,000) + MACT ($5,000) + Public ($10,000)
        (
            "app8_mact_complex",
            44000,
            {
                "applicant_status": "existing",
                "class": "major",
                "new_units": 1,
                "mod_units": 0,
                "mact_units": 1,
                "complex_facility": True,
                "public": True,
            },
        ),
        # Test 9: Existing Non-Major, 2 Modified Units + 1 New Unit (Expected Total = $1,000)
        # Entry ($0) + Other-Project Base ($1,000)
        (
            "app9_minor_mix",
            1000,
            {
                "applicant_status": "existing",
                "class": "minor",
                "new_units": 1,
                "mod_units": 2,
                "public": False,
            },
        ),
        # Test 10: Full-Stack Major, PSD + MACT, No Exempt Activity (Expected Total = $33,000)
        # Entry ($5,000) + M2 Base ($6,000) + New PSD ($12,000) + MACT ($10,000)
        (
            "app10_full_stack",
            33000,
            {
                "applicant_status": "new_major",
                "new_units": 2,
                "mod_units": 1,
                "mact_units": 2,
                "new_psd": True,
                "permit_activities": ["other"],
                "public": False,
            },
        ),
    ]


def main():
    cases = build_test_cases()
    summary_rows = []

    print("=" * 80)
    print("ILLINOIS EPA PERMIT FEE AGENT — FORWARD CHAINING EXECUTION PATHS")
    print("=" * 80)

    for app_id, expected, facts in cases:
        total, rule_count, elapsed_sec, trace = fc.run_forward_chainer(app_id, facts)
        status = "PASS" if total == expected else f"FAIL (expected ${expected:,})"
        rule_path = " -> ".join(rule_id for rule_id, _ in trace)

        print(f"\nApplication : {app_id}")
        print(f"Result      : ${total:,} [{status}] | Rules Fired: {rule_count} | Time: {elapsed_sec * 1000:.4f} ms")
        print(f"Rule Path   : {rule_path}")
        print("Derived Facts:")
        for step, (rule_id, fact) in enumerate(trace, start=1):
            print(f"  {step:02d}. [{rule_id:<9}] {fc.format_fact(fact)}")

        summary_rows.append((app_id, total, rule_count, elapsed_sec * 1000, status, rule_path))

    print("\n" + "=" * 80)
    print("SUMMARY TABLE")
    print("=" * 80)
    print(f"{'Application':<24} | {'Total Fee':>10} | {'Rules':>5} | {'Time (ms)':>9} | {'Status':<6} | Path")
    print("-" * 105)
    for app_id, total, rule_count, ms, status, rule_path in summary_rows:
        print(f"{app_id:<24} | ${total:>9,} | {rule_count:>5} | {ms:>9.4f} | {status:<6} | {rule_path}")


if __name__ == "__main__":
    main()