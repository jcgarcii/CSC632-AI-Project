/*
    @Author: Jose Carlos Garcia-Alvarado
    
    Illinois EPA Construction Permit Fee Agent (Backward Chaining Rules)
    CSC 632: AI
    Date: 2026-12-02

    Black-box contract:
      input : facts about ONE application (A), using the input-table predicates
      output: total_fee(App, Total)
    
    Background Information: Rule IDs (i.e., R1, E1, E2, etc.) match the Horn clause table in the accompanying FOL, Horn, and Rules document. The rules are implemented in Prolog, using backward chaining to derive the total fee for a given application based on its attributes and activities.
    Additional information can be found on the Illinois EPA website: https://epa.illinois.gov/topics/forms/fees/construction.html
*/

%% Input predicates: 
:- dynamic applicant_status/2, class/2, new_units/2, mod_units/2,
           net_pollutants/2, mact_units/2, permit_activities/2,
           additional_review/2, complex_facility/2,
           new_psd/2, mod_psd/2, new_nsr/2, mod_nsr/2, (public)/2.

:- discontiguous schedule/2, entry_fee/2, base_fee/2, supp_fee/3,
                 schedule_fee/2, total_fee/2.

%% --- Routing (R1-R5) ---
schedule(A, major) :- applicant_status(A, existing_to_major).       % R1
schedule(A, major) :- applicant_status(A, new_major).               % R2
schedule(A, minor) :- applicant_status(A, existing), class(A, minor). % R3
schedule(A, major) :- applicant_status(A, existing), class(A, major). % R4
schedule(A, minor) :- applicant_status(A, new_minor).               % R5

%% --- Entry fee (E1-E5) ---
entry_fee(A, 0)    :- applicant_status(A, existing).                % E1
entry_fee(A, 5000) :- applicant_status(A, existing_to_major).       % E2
entry_fee(A, 5000) :- applicant_status(A, new_major).               % E3
entry_fee(A, 500)  :- applicant_status(A, new_minor).               % E4
entry_fee(A, 0)    :- applicant_status(A, correction).              % E5

%% --- Filing-fee-only override (F0a-F1c) ---
qualifying_activity(control_device).                                % F0a
qualifying_activity(pilot_project).                                 % F0b
qualifying_activity(test_revision).                                 % F0c
qualifying_activity(land_remediation).                              % F0d
qualifying_activity(administrative).                                % F0e

has_activity(A) :- permit_activities(A, K), qualifying_activity(K). % F1a
has_other(A)    :- permit_activities(A, other).                     % F1b
filing_only(A)  :- has_activity(A), \+ has_other(A).                % F1c

%% --- Non-Major base (N1a-B2) ---
small(A) :- schedule(A, minor), new_units(A, N), mod_units(A, M),
            N =< 1, M =< 1.                                         % N1a
small(A) :- schedule(A, minor), new_units(A, 0), mod_units(A, M),
            M =< 2.                                                 % N1b

other(A) :- schedule(A, minor), new_units(A, N), N > 1.             % N2a
other(A) :- schedule(A, minor), new_units(A, N), mod_units(A, M),
            N + M > 2.                                              % N2b

base_fee(A, 500)  :- small(A).                                      % B1
base_fee(A, 1000) :- other(A).                                      % B2

%% --- Major base (M1, M2) ---
base_fee(A, F) :-                                                   % M1
    schedule(A, major),
    new_units(A, 0),
    mod_units(A, M),
    M >= 1,
    F is min(2000 + 1000 * (M - 1), 5000).

base_fee(A, F) :-                                                   % M2
    schedule(A, major),
    new_units(A, N),
    mod_units(A, M),
    N >= 1,
    F is min(4000 + 1000 * (N + M - 1), 10000).

%% --- Supplemental fees: supp_fee(Application, Item, Amount) ---
% Item keeps equal amounts distinct (needed by the forward chainer).
needs_review(A) :- additional_review(A, true).                      % SN1a / MS2a
needs_review(A) :- complex_facility(A, true).                       % SN1b / MS2b

% Non-Major supplemental fees (SN1c-SN2)
supp_fee(A, siting, 15000) :- schedule(A, minor), once(needs_review(A)).  % SN1c
supp_fee(A, public, 10000) :- schedule(A, minor), public(A, true).  % SN2

% Major/Synthetic Minor supplemental fees (MS1-MS8)
supp_fee(A, net_pollutants, Fee) :-                                 % MS1
    schedule(A, major),
    net_pollutants(A, P),
    P > 0,
    Fee is 3000 * P.

supp_fee(A, siting, 25000)  :- schedule(A, major), once(needs_review(A)). % MS2c
supp_fee(A, new_psd, 12000) :- schedule(A, major), new_psd(A, true).% MS3
supp_fee(A, mod_psd, 6000)  :- schedule(A, major), mod_psd(A, true).% MS4
supp_fee(A, new_nsr, 20000) :- schedule(A, major), new_nsr(A, true).% MS5
supp_fee(A, mod_nsr, 12000) :- schedule(A, major), mod_nsr(A, true).% MS6

supp_fee(A, mact_units, Fee) :-                                     % MS7
    schedule(A, major),
    mact_units(A, N),
    N > 0,
    Fee is 5000 * N.

supp_fee(A, public, 10000)  :- schedule(A, major), public(A, true). % MS8

%% --- Totals (T1-T5) ---
schedule_fee(A, 500) :- filing_only(A).                             % T1

schedule_fee(A, F) :-                                               % T2
    \+ filing_only(A),
    schedule(A, minor),
    base_fee(A, B),
    findall(X, supp_fee(A, _, X), Xs),
    sum_list(Xs, S),
    F is B + S.

schedule_fee(A, F) :-                                               % T3
    \+ filing_only(A),
    schedule(A, major),
    base_fee(A, B),
    findall(X, supp_fee(A, _, X), Xs),
    sum_list(Xs, S),
    F is B + S.

total_fee(A, 0) :- applicant_status(A, correction).                 % T4

total_fee(A, T) :-                                                  % T5
    \+ applicant_status(A, correction),
    entry_fee(A, E),
    schedule_fee(A, F),
    T is E + F.


%% ======== FORWARD CHAINER (reads the rules above with clause/2) ========

%% DOES NOT WORK : please refer to pythhon version of the forward chainer in the accompanying files. 