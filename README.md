## Requirements

- Machine with Python installed
- [SWI-Prolog](https://www.swi-prolog.org/Download.html)
- Alternatively, use online prolog SWISH [SWISH](https://swish.swi-prolog.org/)

## Agents

| File | Purpose |
|---|---|
| `agent.pl` | Backward-chaining agent (Prolog). Query: `total_fee(App, Total)` |
| `f_agent.py` | Forward-chaining agent (Python), tiers 0 to 4 with a rule trace |
| `run.py` | Runs both agents on the same applications and compares totals (requires Prolog and Python install) |

## How to Run

### Compare both agents

```
python run.py
```

Choose an option at the prompt:

1. **Canonical cases:** runs the 10 canonical applications and prints the expected total, the Prolog total, the Python total, Prolog inferences, Python rules fired, and PASS or FAIL.

2. **Random test suite:** asks for the number of applications, the starting seed, whether to focus on edge cases (1 or 0), and whether to save `out.csv`. Prints a summary and the first 10 applications.

Both options end with a verdict line (`ALL PASS` or the list of failing applications). The report and demo used randomized run with 300 applications, seed 632, with edge-case focus.

### Forward chainer only

```
python canon_run.py
```

Prints the rule-firing path and the derived facts for each canonical application, followed by a summary table.

### Backward chainer only (Prolog)

Online: open [SWISH](https://swish.swi-prolog.org/), paste `agent.pl` into a new program, then add an application's facts at the bottom, for example:

```prolog
applicant_status(app1, existing).
class(app1, minor).
new_units(app1, 0).
mod_units(app1, 0).
permit_activities(app1, control_device).
public(app1, false).
```

and run the query in the query box:

```prolog
?- total_fee(app1, T).
```

(This example returns `T = 500`.)

Locally:

```
swipl agent.pl
?- total_fee(app1, T).
```

### Input predicates

Each application is described with facts such as `applicant_status/2`, `class/2`, `new_units/2`, `mod_units/2`, `net_pollutants/2`, `mact_units/2`, `permit_activities/2`, `additional_review/2`, `complex_facility/2`, `new_psd/2`, `mod_psd/2`, `new_nsr/2`, `mod_nsr/2`, and `public/2`. The full definitions are in Attachment A of the report. Facts that are not stated default are assumed to be false or zero (closed-world)
