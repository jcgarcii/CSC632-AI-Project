%% ============================================================================
%% 5 DIADNOSTIC (DEMO) TEST APPLICATIONS (Paste at bottom of agent.pl in SWISH)
%% ============================================================================

% --- Test 1: Agency Correction Override (Expected Total = $0) ---
applicant_status(app1_correction, correction).
new_units(app1_correction, 4).
mod_units(app1_correction, 2).

% --- Test 2: Filing-Fee-Only Override (Expected Total = $500) ---
% Existing major facility doing control_device + administrative (no 'other'),
% so $500 override suppresses M1/M2 and MS8 ($10k public hearing)[cite: 3, 4, 6].
applicant_status(app2_filing_only, existing).
class(app2_filing_only, major).
new_units(app2_filing_only, 0).
mod_units(app2_filing_only, 0).
permit_activities(app2_filing_only, control_device).
permit_activities(app2_filing_only, administrative).
public(app2_filing_only, true).

% --- Test 3: New Minor Small + Deduplicated Siting Review (Expected Total = $16,000) ---
% Entry ($500) + Small Base ($500) + Siting/Complex counted ONCE ($15,000)[cite: 3, 4, 5].
applicant_status(app3_minor_siting, new_minor).
new_units(app3_minor_siting, 1).
mod_units(app3_minor_siting, 1).
additional_review(app3_minor_siting, true).
complex_facility(app3_minor_siting, true).
public(app3_minor_siting, false).

% --- Test 4: Existing Major Mod Cap + MACT + Mod PSD (Expected Total = $21,000) ---
% Entry ($0) + M1 Capped Base ($5,000 for 6 mods) + MACT ($10,000) + Mod PSD ($6,000).
applicant_status(app4_major_mod_cap, existing).
class(app4_major_mod_cap, major).
new_units(app4_major_mod_cap, 0).
mod_units(app4_major_mod_cap, 6).
net_pollutants(app4_major_mod_cap, 0).
mact_units(app4_major_mod_cap, 2).
additional_review(app4_major_mod_cap, false).
complex_facility(app4_major_mod_cap, false).
new_psd(app4_major_mod_cap, false).
mod_psd(app4_major_mod_cap, true).
new_nsr(app4_major_mod_cap, false).
mod_nsr(app4_major_mod_cap, false).
public(app4_major_mod_cap, false).

% --- Test 5: Existing-to-Major Full Stack + 'other' Blocking Override (Expected Total = $79,000) ---
% Entry ($5,000) + M2 Base ($6,000) + Netting ($6,000) + Complex ($25,000)
% + New PSD ($12,000) + Mod NSR ($12,000) + MACT ($5,000) + Public ($10,000)[cite: 3, 4, 5, 6].
applicant_status(app5_existing_to_major, existing_to_major).
new_units(app5_existing_to_major, 2).
mod_units(app5_existing_to_major, 1).
net_pollutants(app5_existing_to_major, 2).
mact_units(app5_existing_to_major, 1).
permit_activities(app5_existing_to_major, control_device).
permit_activities(app5_existing_to_major, other).
additional_review(app5_existing_to_major, false).
complex_facility(app5_existing_to_major, true).
new_psd(app5_existing_to_major, true).
mod_psd(app5_existing_to_major, false).
new_nsr(app5_existing_to_major, false).
mod_nsr(app5_existing_to_major, true).
public(app5_existing_to_major, true).

total_fee(app1_correction, T1),
total_fee(app2_filing_only, T2),
total_fee(app3_minor_siting, T3),
total_fee(app4_major_mod_cap, T4),
total_fee(app5_existing_to_major, T5).