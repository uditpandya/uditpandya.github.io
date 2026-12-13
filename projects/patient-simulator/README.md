# Synthetic patient simulator

A browser-only lab for comparing two conditions side by side on one clock. Live at <https://uditpandya.github.io/projects/patient-simulator/>.

**Synthetic data for education and product testing. Not medical advice and not real patients.**

## What it does

- **Question box.** Plain-language questions such as "intussusception caught at hour 6 vs hour 48" or "20 patients under 2 with intussusception" are parsed with simple rules. No language model and no network calls.
- **Side by side.** Two panes share one clock. Each pane shows animated anatomy (and an ECG strip for heart conditions), vitals, a timeline, the key measure over time, and a cause graph that explains which changes travel together and why.
- **What-if timing.** Each condition has timing scenarios, such as treatment at hour 6 or never. The question box can create a custom time.
- **Synthetic cohorts.** Seeded, rule-based patients exported as JSON shaped loosely like FHIR R4.
- **3D models.** On browsers that support WebGL, the heart, the twisted midgut, the sigmoid loop and the telescoping bowel are shown as 3D models you can turn by dragging or with the arrow keys. The heart is a real anatomical model built from scan data (BodyParts3D, see `models/heart/ATTRIBUTION.md`). It beats at the simulated heart rate and shows the starved and dying muscle, the clot, the bulging valve leaflet, the leak and the repair, and it can be cut along the long axis to show the inside, as in an echo long-axis view. The bowel is a real anatomical model from the same source (see `models/gut/ATTRIBUTION.md`). It shows the midgut turning around its artery and vein ("Turn to the back" shows the twisted root), the sigmoid loop swelling and twisting on its base, and the ileum sliding into the colon, with the bowel darkening as it loses its blood. "Show flat diagrams" switches back to the 2D drawings, which also load on any browser without WebGL. With reduced motion on, the models hold still.
- **Prediction record.** Each run can log its forecast with a timestamp, to be scored later against a real outcome. Stored in the browser only.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `sim.css` | The page |
| `sim-core.js` | Engine: clock, random numbers, question parser, cohort generator, FHIR-shaped export |
| `conditions/*.js` | One data file per condition |
| `anatomy.js` | SVG anatomy, ECG strip, charts and cause graph |
| `anatomy3d.js` | 3D models of the heart and bowel, built with three.js |
| `models/heart/heart.bin`, `heart.json` | The heart model: BodyParts3D heart parts, re-encoded for the browser (CC BY 4.0, see `models/heart/ATTRIBUTION.md` and `models/heart/LICENSE`) |
| `models/heart/build_heart.py` | Rebuilds the heart model files from the BodyParts3D source package |
| `models/gut/gut.bin`, `gut.json` | The bowel model: BodyParts3D bowel parts, re-encoded for the browser (CC BY 4.0, see `models/gut/ATTRIBUTION.md` and `models/gut/LICENSE`) |
| `models/gut/build_gut.py` | Rebuilds the bowel model files from the BodyParts3D source package |
| `vendor/three.min.js` | three.js r187, bundled into one file (MIT license, see `vendor/three.LICENSE`) |
| `app.js` | Page wiring |
| `NOTES.md` | Modeling notes and general sources |

## Adding a condition

Copy a file in `conditions/`, change its `id`, `label`, `keywords`, `diff`, `lab` (clock, scenarios, `state(t, scenario)`, `events`, `graph`) and, for cohorts, `ageBands` and `cohort()`. Then add one `<script>` line to `index.html`. `sim-core.js` works in Node too, so models can be tested with `node`.

## Ideas for later

- Congestive heart failure next to COPD
- Optional bring-your-own AI key for freer questions (the rule parser stays the default)
- Scoring predictions against shared outcome data

## License

Apache License 2.0. See `LICENSE` in this folder. The bundled copy of three.js is under the MIT license, kept in `vendor/three.LICENSE`. The heart and bowel models in `models/heart/` and `models/gut/` are under CC BY 4.0, with their credits in each folder's `ATTRIBUTION.md`.
