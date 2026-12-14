# Synthetic patient simulator

A browser-only lab for watching one life-threatening condition at a time unfold on a clock: 103 conditions across ten body systems. Live at <https://uditpandya.github.io/projects/patient-simulator/>.

**Synthetic data for education and product testing. Not medical advice and not real patients.**

## What it does

- **Search.** Type a condition or an everyday name ("sepsis", "heart attack at 6 hours") and pick from live suggestions. A time in the text sets when treatment starts. Simple rules, no language model and no network calls.
- **One condition at a time.** The stage shows one condition: its anatomy, vital signs, lab markers, an ECG strip where the heart is involved, a timeline, the key measure over time, a cause graph, and key facts including what it is often mistaken for. Previous and next step through the library.
- **The library.** Every condition as a card, filtered by body system: heart and vessels, lungs and airway, brain and nerves, belly, infection, hormones and metabolism, poisoning and environment, pregnancy and reproductive health, children and newborns, blood and cancer. Each condition has its own link (`#c=<id>`).
- **What-if timing.** Each condition has timing scenarios, such as treatment at hour 6 or never. The question box can create a custom time.
- **Synthetic cohorts.** Seeded, rule-based patients exported as JSON shaped loosely like FHIR R4.
- **3D models.** On browsers that support WebGL, the library conditions are drawn on a whole body built from BodyParts3D (see `models/body/ATTRIBUTION.md`), with the affected organs lit by how much harm has been done and cooling as treatment works. The heart, the twisted midgut, the sigmoid loop and the telescoping bowel are shown as 3D models you can turn by dragging or with the arrow keys. The heart is a real anatomical model built from scan data (BodyParts3D, see `models/heart/ATTRIBUTION.md`). It beats at the simulated heart rate and shows the starved and dying muscle, the clot, the bulging valve leaflet, the leak and the repair, and it can be cut along the long axis to show the inside, as in an echo long-axis view. The bowel is a real anatomical model from the same source (see `models/gut/ATTRIBUTION.md`). It shows the midgut turning around its artery and vein ("Turn to the back" shows the twisted root), the sigmoid loop swelling and twisting on its base, and the ileum sliding into the colon, with the bowel darkening as it loses its blood. "Show flat diagrams" switches back to the 2D drawings, which also load on any browser without WebGL. With reduced motion on, the models hold still.
- **Prediction record.** Each run can log its forecast with a timestamp, to be scored later against a real outcome. Stored in the browser only.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `sim.css` | The page |
| `sim-core.js` | Engine: clock, random numbers, question parser, cohort generator, FHIR-shaped export |
| `conditions/*.js` | The five hand-built conditions, each with its own anatomy |
| `library.js` | Turns a short condition spec into a full model: clock, scenarios, vitals, markers, ECG, timeline and cause graph |
| `conditions/library/*.js` | The 98 library conditions, one file per body system |
| `anatomy.js` | SVG anatomy, ECG strip, charts and cause graph |
| `anatomy3d.js` | 3D models of the body, heart and bowel, built with three.js |
| `models/body/body.bin`, `body.json` | The whole-body model: BodyParts3D parts plus a few drawn organs (CC BY 4.0, see `models/body/ATTRIBUTION.md` and `models/body/LICENSE`) |
| `models/body/build_body.py` | Rebuilds the body model files from the BodyParts3D source package |
| `models/heart/heart.bin`, `heart.json` | The heart model: BodyParts3D heart parts, re-encoded for the browser (CC BY 4.0, see `models/heart/ATTRIBUTION.md` and `models/heart/LICENSE`) |
| `models/heart/build_heart.py` | Rebuilds the heart model files from the BodyParts3D source package |
| `models/gut/gut.bin`, `gut.json` | The bowel model: BodyParts3D bowel parts, re-encoded for the browser (CC BY 4.0, see `models/gut/ATTRIBUTION.md` and `models/gut/LICENSE`) |
| `models/gut/build_gut.py` | Rebuilds the bowel model files from the BodyParts3D source package |
| `vendor/three.min.js` | three.js r187, bundled into one file (MIT license, see `vendor/three.LICENSE`) |
| `app.js` | Page wiring |
| `NOTES.md` | Modeling notes and general sources |

## Adding a condition

Most conditions belong in the library: add an `S.define({...})` block to the right file in `conditions/library/`, following the others (who, where, mechanism, key facts, clock, untreated course, what treatment does, markers, ECG, timeline and cause chain). `library.js` checks each spec as it loads. A condition that needs its own anatomy goes in `conditions/` as a full model, with one `<script>` line in `index.html`. `sim-core.js` and `library.js` work in Node too, so models can be tested with `node`.

## Ideas for later

- Optional bring-your-own AI key for freer questions (the rule parser stays the default)
- Scoring predictions against shared outcome data

## License

Apache License 2.0. See `LICENSE` in this folder. The bundled copy of three.js is under the MIT license, kept in `vendor/three.LICENSE`. The body, heart and bowel models in `models/body/`, `models/heart/` and `models/gut/` are under CC BY 4.0, with their credits in each folder's `ATTRIBUTION.md`.
