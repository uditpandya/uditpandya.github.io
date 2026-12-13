# Synthetic patient simulator

A browser-only lab for comparing two conditions side by side on one clock. Live at <https://uditpandya.github.io/projects/patient-simulator/>.

**Synthetic data for education and product testing. Not medical advice and not real patients.**

## What it does

- **Question box.** Plain-language questions such as "intussusception caught at hour 6 vs hour 48" or "20 patients under 2 with intussusception" are parsed with simple rules. No language model and no network calls.
- **Side by side.** Two panes share one clock. Each pane shows animated anatomy (and an ECG strip for heart conditions), vitals, a timeline, the key measure over time, and a cause graph that explains which changes travel together and why.
- **What-if timing.** Each condition has timing scenarios, such as treatment at hour 6 or never. The question box can create a custom time.
- **Synthetic cohorts.** Seeded, rule-based patients exported as JSON shaped loosely like FHIR R4.
- **Prediction record.** Each run can log its forecast with a timestamp, to be scored later against a real outcome. Stored in the browser only.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `sim.css` | The page |
| `sim-core.js` | Engine: clock, random numbers, question parser, cohort generator, FHIR-shaped export |
| `conditions/*.js` | One data file per condition |
| `anatomy.js` | SVG anatomy, ECG strip, charts and cause graph |
| `app.js` | Page wiring |
| `NOTES.md` | Modeling notes and general sources |

## Adding a condition

Copy a file in `conditions/`, change its `id`, `label`, `keywords`, `diff`, `lab` (clock, scenarios, `state(t, scenario)`, `events`, `graph`) and, for cohorts, `ageBands` and `cohort()`. Then add one `<script>` line to `index.html`. `sim-core.js` works in Node too, so models can be tested with `node`.

## Ideas for later

- Congestive heart failure next to COPD
- Optional bring-your-own AI key for freer questions (the rule parser stays the default)
- Scoring predictions against shared outcome data

## License

Apache License 2.0. See `LICENSE` in this folder.
