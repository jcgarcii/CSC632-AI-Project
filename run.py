"""
    @Author: Jose Carlos Garcia-Alvarado
    
    Illinois EPA Construction Permit Fee Agent (Forward Chainer Runner)
    CSC 632: AI Final Project
    Date: 2026-12-02

    Background Information: Runs the 5 canonical test applications through
    forward_chainer.py, prints the exact Horn clause rule-firing path and derived
    working memory facts for each case, and outputs a summary table.
"""

import f_agent as fc


def build_test_cases():
    return [
        (
            "app1_correction",
            0,
            {
                "applicant_status": "correction",
                "new_units": 4,
                "mod_units": 2,
            },
        ),
        (
            "app2_filing_only",
            500,
            {
                "applicant_status": "existing",
                "class": "major",
                "new_units": 0,
                "mod_units": 0,
                "permit_activities": ["control_device", "administrative"],
                "public": True,
            },
        ),
        (
            "app3_minor_siting",
            16000,
            {
                "applicant_status": "new_minor",
                "new_units": 1,
                "mod_units": 1,
                "additional_review": True,
                "complex_facility": True,
                "public": False,
            },
        ),
        (
            "app4_major_mod_cap",
            21000,
            {
                "applicant_status": "existing",
                "class": "major",
                "new_units": 0,
                "mod_units": 6,
                "net_pollutants": 0,
                "mact_units": 2,
                "additional_review": False,
                "complex_facility": False,
                "new_psd": False,
                "mod_psd": True,
                "new_nsr": False,
                "mod_nsr": False,
                "public": False,
            },
        ),
        (
            "app5_existing_to_major",
            81000,
            {
                "applicant_status": "existing_to_major",
                "new_units": 2,
                "mod_units": 1,
                "net_pollutants": 2,
                "mact_units": 1,
                "permit_activities": ["control_device", "other"],
                "additional_review": False,
                "complex_facility": True,
                "new_psd": True,
                "mod_psd": False,
                "new_nsr": False,
                "mod_nsr": True,
                "public": True,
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