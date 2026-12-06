%% ============================================================================
%% AGENCY TEST APPLICATIOCONDITIONSNS (Paste at bottom of agent.pl in SWISH)
%% ============================================================================

% --- Test 1: Agency Correction (Expected Total = $0) ---
% Error by Illinois EPA: the correction override zeroes the fee regardless of units.
applicant_status(app1_correction, correction).
new_units(app1_correction, 1).
mod_units(app1_correction, 0).

% --- Test 2: Unpermitted New Non-Major Source + New Unit (Expected Total = $1,000) ---
% Entry ($500) + Small Base ($500).
applicant_status(app2_new_minor, new_minor).
new_units(app2_new_minor, 1).
mod_units(app2_new_minor, 0).
public(app2_new_minor, false).

% --- Test 3: Unpermitted Modification by a PSD Source (Expected Total = $9,000) ---
% Entry ($0) + M1 Base ($2,000 + $1,000 for 2 mods = $3,000) + Mod PSD ($6,000).
applicant_status(app3_psd_mod, existing).
class(app3_psd_mod, major).
new_units(app3_psd_mod, 0).
mod_units(app3_psd_mod, 2).
mod_psd(app3_psd_mod, true).
public(app3_psd_mod, false).

% --- Test 4: New Major Subject to NSR Review (Expected Total = $30,000) ---
% Entry ($5,000) + M2 Base ($4,000 + $1,000 for 2 new units = $5,000) + New NSR ($20,000).
applicant_status(app4_nsr_major, new_major).
new_units(app4_nsr_major, 2).
mod_units(app4_nsr_major, 0).
new_nsr(app4_nsr_major, true).
public(app4_nsr_major, false).

% --- Test 5: New Minor Project Requiring Siting (Expected Total = $16,000) ---
% Entry ($500) + Small Base ($500) + Siting ($15,000).
applicant_status(app5_minor_siting, new_minor).
new_units(app5_minor_siting, 1).
mod_units(app5_minor_siting, 0).
additional_review(app5_minor_siting, true).
public(app5_minor_siting, false).

% --- Test 6: Control Device Only (Expected Total = $500) ---
% Existing minor facility, one qualifying activity and no 'other': filing-fee-only.
applicant_status(app6_control_device, existing).
class(app6_control_device, minor).
new_units(app6_control_device, 0).
mod_units(app6_control_device, 0).
permit_activities(app6_control_device, control_device).
public(app6_control_device, false).

% --- Test 7: Unpermitted Waste-Tire Incinerator (Expected Total = $34,000) ---
% New major source requiring siting review.
% Entry ($5,000) + M2 Base ($4,000) + Siting ($25,000).
applicant_status(app7_tire_incinerator, new_major).
new_units(app7_tire_incinerator, 1).
mod_units(app7_tire_incinerator, 0).
additional_review(app7_tire_incinerator, true).
public(app7_tire_incinerator, false).

% --- Test 8: MACT Units + Public Hearing at a Complex Source (Expected Total = $44,000) ---
% Entry ($0) + M2 Base ($4,000) + Complex ($25,000) + MACT ($5,000) + Public ($10,000).
applicant_status(app8_mact_complex, existing).
class(app8_mact_complex, major).
new_units(app8_mact_complex, 1).
mod_units(app8_mact_complex, 0).
mact_units(app8_mact_complex, 1).
complex_facility(app8_mact_complex, true).
public(app8_mact_complex, true).

% --- Test 9: Existing Non-Major, 2 Modified Units + 1 New Unit (Expected Total = $1,000) ---
% Entry ($0) + Other-Project Base ($1,000), since new + modified units exceed 2.
applicant_status(app9_minor_mix, existing).
class(app9_minor_mix, minor).
new_units(app9_minor_mix, 1).
mod_units(app9_minor_mix, 2).
public(app9_minor_mix, false).

% --- Test 10: Full-Stack Major, PSD + MACT, No Exempt Activity (Expected Total = $33,000) ---
% Activity 'other' blocks the filing-fee-only override.
% Entry ($5,000) + M2 Base ($4,000 + $2,000 for 3 units = $6,000) + New PSD ($12,000) + MACT ($10,000).
applicant_status(app10_full_stack, new_major).
new_units(app10_full_stack, 2).
mod_units(app10_full_stack, 1).
mact_units(app10_full_stack, 2).
new_psd(app10_full_stack, true).
permit_activities(app10_full_stack, other).
public(app10_full_stack, false).

% Query (run in the SWISH query box):
% total_fee(app1_correction, T1),
% total_fee(app2_new_minor, T2),
% total_fee(app3_psd_mod, T3),
% total_fee(app4_nsr_major, T4),
% total_fee(app5_minor_siting, T5),
% total_fee(app6_control_device, T6),
% total_fee(app7_tire_incinerator, T7),
% total_fee(app8_mact_complex, T8),
% total_fee(app9_minor_mix, T9),
% total_fee(app10_full_stack, T10).