# Synthetic patient simulator

A browser-only simulator of more than 5,000 synthetic patients, on one screen: 538 emergencies against the clock, 284 long-term illnesses over months or years, and 4,325 rare diseases to work out. Live at <https://uditpandya.github.io/projects/patient-simulator/>.

**This is a creative project. The patients are made up, it is not medical advice, and no clinician has reviewed the content. Do not use it to make decisions about anyone's care.**

## The cost of an hour

`delay.html` asks what each hour of treatment delay costs across the library. `node tools/build_delay.js` runs the engine and writes `delay.json`. Run it again after changing any condition, its timings or `lib-engine.js`. `tests/delay.test.js` fails if the file is out of date. `tools/evidence.js` holds the published outcomes that 27 conditions are checked against, and `tests/evidence.test.js` fails if one drifts beyond a factor of two or is matched to the wrong stretch of illness.

## What it does

- **Play.** Each condition is a case against the clock: examine, send tests, confirm the finding and treat. Every action costs time while the condition keeps moving. A coach suggests the next step and a debrief compares the run with benchmark treatment times.
- **Mystery patient.** The same case with the diagnosis hidden until it is solved.
- **Explore.** Move through the course by hand and switch between treatment at different times and no treatment. Treat at any moment to make a path of your own, and pin one path to compare it with another on the chart.
- **Change the patient.** Failing kidneys or liver, anemia or low reserve. The physiology, chemistry, drug levels and disease clock follow, in Explore and in Play.
- **Body.** A whole adult body in 3D, male or female to match the patient, with the affected organs lit as harm builds. Layers can be peeled back and structures are named.
- **Physiology.** Ten circulation and gas-exchange values from a shared model, and oxygen, ventilation, fluid, a vasopressor and blood that act on it. A chemistry tab shows the blood gas and salts. A drugs tab shows the drugs in the treatment with onset, half-life, clearance and a level curve. Any value can be selected to see what drives it.
- **Cell.** Real micrographs: healthy tissue beside the lesion where an openly licensed image exists.
- **Chain.** The cause chain, with when each step is reached and which steps treatment prevents.
- **Evidence.** A reading list, research activity and recruiting trials for the condition, pulled from PubMed, Europe PMC and ClinicalTrials.gov and screened by title. The lists are for further reading. They are not the source of the simulator's numbers.
- **Search.** By name, everyday word or ICD-10 code. A wider catalogue of 22,946 disease names from the Mondo ontology is searched as well, by name only.
- **Synthetic cohorts.** Seeded, rule-based patients exported as CSV, JSON or JSON shaped loosely like FHIR R4.
- **Links.** The page address records the condition, the changed patient and, in Explore, the path, the pinned path, the moment and the view.

Nothing is sent to a server. The page makes no request to another host.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The front door: the bedside view and its styles |
| `bedside-chart.js` | The chart that opens beside the beds and shares their time line |
| `chart.html` | The data explorer: physiology, chemistry, drugs, evidence and data export, in one dashboard |
| `sim-core.js` | Engine: clock, random numbers, question parser |
| `library.js` | Turns a short condition spec into a full model: clock, scenarios, vitals, markers, ECG, timeline and cause chain |
| `conditions/*.js` | Five hand-built conditions |
| `conditions/library/*.js` | 98 library conditions, one file per body system |
| `conditions-more.js` | 137 further conditions in a compact row format, expanded into the same spec |
| `conditions-acute.js`, `conditions/acute/*.js` | 299 further emergencies in a one-line format. The words are written per condition; the vital signs come from a shared pattern for the way the body fails |
| `long.js`, `long/*.js` | 284 long-term illnesses on a slow clock: eight visits, one choice at each, treatment that works only as far as it is taken |
| `rare/*.json`, `tools/build_rare.py` | 4,325 rare diseases, built by rule from Orphadata and the Human Phenotype Ontology. No text about a disease is written here |
| `clinic.js` | Runs the rare and long-term encounters in the bedside room |
| `ward.js` | Finding someone to see: by kind, body area, age, symptom or name |
| `checked.js`, `tools/check_sources.py` | Which StatPearls article each written case was held against, and the share of its clinical words found there |
| `cohort.js` | Cohort generator and export |
| `lib-engine.js` | The case engine behind Play: actions, time costs, the coach and the debrief |
| `physio.js` | Shared circulation and gas-exchange model, in 20 families |
| `chem.js` | Blood gas and chemistry computed from the scripted values and the circulation model |
| `drugs.js` | 55 drug profiles with a level curve, an effect curve and what each drug does to the problem. Typical adult values, not doses |
| `drug-source.js` | The FDA label each profile is drawn from, that label's own half-life, adverse event report counts, shortages and identifiers |
| `lib-app.js` | Page wiring and views |
| `bedside.js`, `bedside3d.js` | The bedside view: one patient in one 3D room, run on the same engine. Touch the body to act, scan to see inside, then compare with the same patient untreated |
| `signs.js` | Splits each written exam line into findings, places them on the body, keeps late or occasional ones apart, and names the confirming test. Adds no medical content |
| `reason.js` | How sure each finding made you among the four likely diagnoses, and how many wrong treatments that spared. Teaching weights, not measured ones |
| `commons.js` | Patient of the day, addresses that hide the diagnosis, your own record on your device, and the optional shared record. With no address set, nothing is ever sent |
| `server/schema.sql` | The shared record's database: no accounts, no identifiers, day only, nothing readable until ten runs |
| `listen.js` | Heart and breath sounds made in the browser at the patient's own rates. None is a recording |
| `body3d.js` | The 3D body, built with three.js |
| `dka.html`, `dka-engine.js`, `dka-app.js` | The full physiology model for diabetic ketoacidosis, which the DKA case opens in a frame: fluids, insulin, potassium and dextrose acting on a running chemistry model |
| `micro/`, `micro-data.js` | Micrographs and their captions. Credits and licences are in `micro/ATTRIBUTION.txt` |
| `research-data.js`, `research-more.js` | Reading lists, search counts, trials and catalogue terms |
| `sources.js` | ICD-10-CM and MeSH terms, ISRCTN registry counts, and citation and open-access facts for each paper on a reading list |

Public sources used: Mondo and the ontology's disease annotations (862 genetic diseases with counted patients, CC BY 4.0 names and descriptions), Orphadata Science from Orphanet (rare diseases, (c) INSERM 1999, CC BY 4.0), the Human Phenotype Ontology (sign names, https://hpo.jax.org), StatPearls on NCBI Bookshelf (word check only, no text reused), MedlinePlus (word frequencies only), PubMed and Europe PMC (reading lists), ClinicalTrials.gov (recruiting studies), the Mondo ontology via EBI OLS (catalogue terms), openFDA labels, adverse event reports and shortages with DailyMed, RxNorm and ChEMBL (drug profiles), the Human Protein Atlas and Wikimedia Commons (micrographs), NLM Clinical Tables and MeSH, ISRCTN and OpenAlex (codes, registry counts and citation facts). Everything is pulled once and vendored, so the page makes no request off its own host.
| `catalogue.json` | Disease names from the Mondo ontology (CC BY 4.0), loaded on demand by the search |
| `fonts/` | Inter, self-hosted (SIL Open Font License, see `fonts/Inter-OFL.txt`) |
| `models/body/anatomy-male.glb`, `anatomy-female.glb` | The whole-body models from open-anatomy-3d 0.1.0, unchanged (CC BY 4.0, see `models/body/ATTRIBUTION.md` and `models/body/LICENSE`) |
| `models/heart/`, `models/gut/`, `models/env/` | The heart and bowel models and the studio lighting used by the earlier version. The current page does not load them |
| `vendor/three.min.js`, `vendor/addons/` | three.js r187 and its add-ons (MIT, see `vendor/three.LICENSE`) |
| `tests/` | Checks that run in Node |
| `NOTES.md` | Modeling notes, limits and general sources |

## Running the checks

```
node tests/engine.test.js
node tests/physio.test.js
node tests/support.test.js
node tests/chem.test.js
node tests/drugs.test.js
node tests/variant.test.js
node tests/signs.test.js
node tests/reason.test.js
node tests/commons.test.js
```

Each prints its number of checks and failures. They cover every condition: the case can be won on the reference path, earlier treatment is never worse, the physiology and chemistry stay in range and agree with each other, each drug profile is complete, and a changed patient is never better off than the typical one.

## Adding a condition

Add an `S.define({...})` block to the right file in `conditions/library/`, following the others (who, where, mechanism, key facts, clock, untreated course, what treatment does, markers, ECG, timeline and cause chain). `library.js` checks each spec as it loads. The shorter row format in `conditions-more.js` is described at the top of that file. Give the new condition a physiology family and cell type in `physio.js` (rows in `conditions-more.js` carry theirs in the `ph` field), then run the checks.

## License

Apache License 2.0. See `LICENSE` in this folder. three.js and its add-ons are under the MIT license, kept in `vendor/three.LICENSE`. The body, heart and bowel models are under CC BY 4.0, with their credits in each folder's `ATTRIBUTION.md`. Micrographs keep their own licences, listed per image in `micro/ATTRIBUTION.txt`. The Mondo catalogue is CC BY 4.0. Inter is under the SIL Open Font License 1.1. The studio lighting is CC0.
