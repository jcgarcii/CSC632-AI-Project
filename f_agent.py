"""
    @Author: Jose Carlos Garcia-Alvarado
    
    Illinois EPA Construction Permit Fee Agent (Forward Chaining Engine)
    CSC 632: AI Final Project
    Date: 2026-12-02

    Black-box contract:
      input : facts about ONE application (A), using the input-table predicates
      output: total_fee(App, Total)
    
    Background Information: Rule IDs (i.e., R1, E1, E2, etc.) match the Horn clause
    table in the accompanying FOL, Horn, and Rules document. Implemented in Python
    using a stratified, data-driven forward-chaining fixpoint algorithm to derive
    the total fee for a given application based on its attributes and activities.
    Additional information can be found on the Illinois EPA website:
    https://epa.illinois.gov/topics/forms/fees/construction.html
"""

"""
    Libraries/Modules
"""
import time

"""
    Constants
"""
QUALIFYING_ACTIVITIES = {
    "control_device": "F0a",
    "pilot_project": "F0b",
    "test_revision": "F0c",
    "land_remediation": "F0d",
    "administrative": "F0e",
}

"""
    @ SECTION: Forward Chaining Engine Handlers
"""

# Runs forward chaining search; Returns [total, rules_fired_count, seconds, trace]
def run_forward_chainer(app_id, app_data):
    start = time.perf_counter()
    state = new_state(app_id)
    load_facts(state, app_id, app_data)

    # Execute stratified fixpoint loop across dependency tiers (0 -> 4)
    rules = build_rules(app_id)
    for tier in range(5):
        tier_rules = [r for r in rules if r["tier"] == tier]
        fixpoint_tier(state, tier_rules)

    elapsed = time.perf_counter() - start
    total = get_value(state, "total_fee", app_id)
    return [total, state["iteration_count"], elapsed, state["trace"]]


# Runs one dependency stratum until no new facts can be asserted into Working Memory
def fixpoint_tier(state, tier_rules):
    changed = True
    while changed:
        changed = False
        for rule in tier_rules:
            if rule["condition"](state):
                derived = rule["action"](state)
                facts = derived if isinstance(derived, list) else [derived]
                for fact in facts:
                    if fact is not None and assert_fact(state, fact, rule["id"]):
                        changed = True


"""
    @ SECTION: Horn Clause Knowledge Base Formulation
"""

# Builds the declarative Horn clause table (R1-T5) stratified into 5 dependency tiers
def build_rules(A):
    return [
        # --- Tier 0: Routing (R1-R5), Entry Fees (E1-E5), Base Qualifiers (F0a-F1b, SN1a-b) ---
        {
            "id": "R1", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "existing_to_major")),
            "action": lambda s: ("schedule", A, "major"),
        },
        {
            "id": "R2", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "new_major")),
            "action": lambda s: ("schedule", A, "major"),
        },
        {
            "id": "R3", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "existing")) and has_fact(s, ("class", A, "minor")),
            "action": lambda s: ("schedule", A, "minor"),
        },
        {
            "id": "R4", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "existing")) and has_fact(s, ("class", A, "major")),
            "action": lambda s: ("schedule", A, "major"),
        },
        {
            "id": "R5", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "new_minor")),
            "action": lambda s: ("schedule", A, "minor"),
        },
        {
            "id": "E1", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "existing")),
            "action": lambda s: ("entry_fee", A, 0),
        },
        {
            "id": "E2", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "existing_to_major")),
            "action": lambda s: ("entry_fee", A, 5000),
        },
        {
            "id": "E3", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "new_major")),
            "action": lambda s: ("entry_fee", A, 5000),
        },
        {
            "id": "E4", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "new_minor")),
            "action": lambda s: ("entry_fee", A, 500),
        },
        {
            "id": "E5", "tier": 0,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "correction")),
            "action": lambda s: ("entry_fee", A, 0),
        },
        {
            "id": "F0a-F0e", "tier": 0,
            "condition": lambda s: any(
                f[0] == "permit_activities" and f[1] == A and f[2] in QUALIFYING_ACTIVITIES
                for f in get_wm(s)
            ),
            "action": lambda s: [
                ("qualifying_activity", f[2])
                for f in get_wm(s)
                if f[0] == "permit_activities" and f[1] == A and f[2] in QUALIFYING_ACTIVITIES
            ],
        },
        {
            "id": "F1b", "tier": 0,
            "condition": lambda s: has_fact(s, ("permit_activities", A, "other")),
            "action": lambda s: ("has_other", A),
        },
        {
            "id": "SN1a/MS2a", "tier": 0,
            "condition": lambda s: has_fact(s, ("additional_review", A, True)),
            "action": lambda s: ("needs_review", A),
        },
        {
            "id": "SN1b/MS2b", "tier": 0,
            "condition": lambda s: has_fact(s, ("complex_facility", A, True)),
            "action": lambda s: ("needs_review", A),
        },

        # --- Tier 1: Activity Check (F1a), Project Size (N1a-N2b), Major Base (M1-M2), Supp Fees ---
        {
            "id": "F1a", "tier": 1,
            "condition": lambda s: any(
                f[0] == "permit_activities" and f[1] == A and has_fact(s, ("qualifying_activity", f[2]))
                for f in get_wm(s)
            ),
            "action": lambda s: ("has_activity", A),
        },
        {
            "id": "N1a", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "minor"))
                and get_value(s, "new_units", A) is not None
                and get_value(s, "mod_units", A) is not None
                and get_value(s, "new_units", A) <= 1
                and get_value(s, "mod_units", A) <= 1
            ),
            "action": lambda s: ("small", A),
        },
        {
            "id": "N1b", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "minor"))
                and has_fact(s, ("new_units", A, 0))
                and get_value(s, "mod_units", A) is not None
                and get_value(s, "mod_units", A) <= 2
            ),
            "action": lambda s: ("small", A),
        },
        {
            "id": "N2a", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "minor"))
                and get_value(s, "new_units", A) is not None
                and get_value(s, "new_units", A) > 1
            ),
            "action": lambda s: ("other", A),
        },
        {
            "id": "N2b", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "minor"))
                and get_value(s, "new_units", A) is not None
                and get_value(s, "mod_units", A) is not None
                and (get_value(s, "new_units", A) + get_value(s, "mod_units", A)) > 2
            ),
            "action": lambda s: ("other", A),
        },
        {
            "id": "M1", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "major"))
                and has_fact(s, ("new_units", A, 0))
                and get_value(s, "mod_units", A) is not None
                and get_value(s, "mod_units", A) >= 1
            ),
            "action": lambda s: ("base_fee", A, min(2000 + 1000 * (get_value(s, "mod_units", A) - 1), 5000)),
        },
        {
            "id": "M2", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "major"))
                and get_value(s, "new_units", A) is not None
                and get_value(s, "mod_units", A) is not None
                and get_value(s, "new_units", A) >= 1
            ),
            "action": lambda s: (
                "base_fee",
                A,
                min(4000 + 1000 * (get_value(s, "new_units", A) + get_value(s, "mod_units", A) - 1), 10000),
            ),
        },
        {
            "id": "SN1c", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "minor")) and has_fact(s, ("needs_review", A)),
            "action": lambda s: ("supp_fee", A, "siting", 15000),
        },
        {
            "id": "SN2", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "minor")) and has_fact(s, ("public", A, True)),
            "action": lambda s: ("supp_fee", A, "public", 10000),
        },
        {
            "id": "MS1", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "major"))
                and get_value(s, "net_pollutants", A) is not None
                and get_value(s, "net_pollutants", A) > 0
            ),
            "action": lambda s: ("supp_fee", A, "net_pollutants", 3000 * get_value(s, "net_pollutants", A)),
        },
        {
            "id": "MS2c", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("needs_review", A)),
            "action": lambda s: ("supp_fee", A, "siting", 25000),
        },
        {
            "id": "MS3", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("new_psd", A, True)),
            "action": lambda s: ("supp_fee", A, "new_psd", 12000),
        },
        {
            "id": "MS4", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("mod_psd", A, True)),
            "action": lambda s: ("supp_fee", A, "mod_psd", 6000),
        },
        {
            "id": "MS5", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("new_nsr", A, True)),
            "action": lambda s: ("supp_fee", A, "new_nsr", 20000),
        },
        {
            "id": "MS6", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("mod_nsr", A, True)),
            "action": lambda s: ("supp_fee", A, "mod_nsr", 12000),
        },
        {
            "id": "MS7", "tier": 1,
            "condition": lambda s: (
                has_fact(s, ("schedule", A, "major"))
                and get_value(s, "mact_units", A) is not None
                and get_value(s, "mact_units", A) > 0
            ),
            "action": lambda s: ("supp_fee", A, "mact_units", 5000 * get_value(s, "mact_units", A)),
        },
        {
            "id": "MS8", "tier": 1,
            "condition": lambda s: has_fact(s, ("schedule", A, "major")) and has_fact(s, ("public", A, True)),
            "action": lambda s: ("supp_fee", A, "public", 10000),
        },

        # --- Tier 2: Negation-as-Failure Override (F1c) & Non-Major Base Fees (B1, B2) ---
        {
            "id": "F1c", "tier": 2,
            "condition": lambda s: has_fact(s, ("has_activity", A)) and not has_fact(s, ("has_other", A)),
            "action": lambda s: ("filing_only", A),
        },
        {
            "id": "B1", "tier": 2,
            "condition": lambda s: has_fact(s, ("small", A)),
            "action": lambda s: ("base_fee", A, 500),
        },
        {
            "id": "B2", "tier": 2,
            "condition": lambda s: has_fact(s, ("other", A)),
            "action": lambda s: ("base_fee", A, 1000),
        },

        # --- Tier 3: Schedule Fee Aggregation (T1-T3) ---
        {
            "id": "T1", "tier": 3,
            "condition": lambda s: has_fact(s, ("filing_only", A)),
            "action": lambda s: ("schedule_fee", A, 500),
        },
        {
            "id": "T2", "tier": 3,
            "condition": lambda s: (
                not has_fact(s, ("filing_only", A))
                and has_fact(s, ("schedule", A, "minor"))
                and get_value(s, "base_fee", A) is not None
            ),
            "action": lambda s: ("schedule_fee", A, get_value(s, "base_fee", A) + get_supp_sum(s, A)),
        },
        {
            "id": "T3", "tier": 3,
            "condition": lambda s: (
                not has_fact(s, ("filing_only", A))
                and has_fact(s, ("schedule", A, "major"))
                and get_value(s, "base_fee", A) is not None
            ),
            "action": lambda s: ("schedule_fee", A, get_value(s, "base_fee", A) + get_supp_sum(s, A)),
        },

        # --- Tier 4: Grand Total (T4-T5) ---
        {
            "id": "T4", "tier": 4,
            "condition": lambda s: has_fact(s, ("applicant_status", A, "correction")),
            "action": lambda s: ("total_fee", A, 0),
        },
        {
            "id": "T5", "tier": 4,
            "condition": lambda s: (
                not has_fact(s, ("applicant_status", A, "correction"))
                and get_value(s, "entry_fee", A) is not None
                and get_value(s, "schedule_fee", A) is not None
            ),
            "action": lambda s: ("total_fee", A, get_value(s, "entry_fee", A) + get_value(s, "schedule_fee", A)),
        },
    ]


"""
    @ SECTION: Utility Functions
"""

# ========================== 1. State Utility Functions ==========================
# Creates new state set of working memory, trace log, and rule firing count
def new_state(app_id):
    return {
        "app_id": app_id,
        "iteration_count": 0,
        "wm": set(),
        "trace": [],
    }


# Loads initial ground input facts into Working Memory
def load_facts(state, app_id, app_data):
    for pred, val in app_data.items():
        if isinstance(val, list):
            for item in val:
                state["wm"].add((pred, app_id, item))
        else:
            state["wm"].add((pred, app_id, val))


# Asserts a newly derived fact into Working Memory; increments iteration count
def assert_fact(state, fact, rule_id):
    if fact not in state["wm"]:
        state["wm"].add(fact)
        state["trace"].append((rule_id, fact))
        state["iteration_count"] += 1
        return True
    return False


# True iff exact fact tuple exists in Working Memory
def has_fact(state, fact):
    return fact in state["wm"]


# ========================== 2. Get Utility Functions ==========================
# Returns the Working Memory set
def get_wm(state):
    return state["wm"]


# Returns the bound value for a binary predicate pred(app_id, Val) in Working Memory
def get_value(state, pred, app_id):
    for fact in state["wm"]:
        if len(fact) == 3 and fact[0] == pred and fact[1] == app_id:
            return fact[2]
    return None


# Sums all distinct supplemental fee items supp_fee(app_id, Item, Amount) in Working Memory
def get_supp_sum(state, app_id):
    return sum(
        fact[3]
        for fact in state["wm"]
        if len(fact) == 4 and fact[0] == "supp_fee" and fact[1] == app_id
    )


# ========================== 3. Formatting Helpers ==========================
# Formats a Python fact tuple as a readable Prolog-style term
def format_fact(fact):
    pred = fact[0]
    args = ", ".join(str(x) for x in fact[1:])
    return f"{pred}({args})"