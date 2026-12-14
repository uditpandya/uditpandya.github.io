# Modeling notes and sources

The simulator is a teaching and product-testing tool. It is not medical advice and it does not describe real patients.

## How the numbers were chosen

Every condition model is built from textbook-level descriptions of the disease: who it usually affects, how it starts, the classic signs, the first-line test and treatment, and what happens when care is late. Where a textbook gives a range or a qualitative course ("hours to days", "within minutes"), the model turns it into a smooth curve over time. Those curves, thresholds and timings are **simulator settings**, chosen to make the teaching point visible. They are not published estimates and should not be quoted as statistics. Where a number is uncertain, the model uses a range and the cohort generator draws from it.

Vital signs use broad age-normal bands (newborn, infant, child, adult) and shift them with the simulated stress of the illness. Lab values (white cell count, lactate, troponin as a multiple of the upper limit) move in the direction textbooks describe, not to exact published values.

## Conditions in this version

| Condition | What the model shows | General references |
| --- | --- | --- |
| Intussusception (ileocolic) | Telescoping, venous congestion, then ischemia; ultrasound target sign; air enema when caught early, surgery when late | Nelson Textbook of Pediatrics (intussusception chapter); StatPearls, "Intussusception" |
| Midgut volvulus with malrotation | Twist around the superior mesenteric vessels; bilious vomiting in a newborn; whirlpool sign; emergency Ladd procedure; a much faster clock than intussusception | Nelson Textbook of Pediatrics (malrotation and volvulus); Sabiston Textbook of Surgery (pediatric surgery); StatPearls, "Midgut Volvulus" |
| Sigmoid volvulus | Closed-loop distension in an older adult; coffee bean sign on x-ray; endoscopic untwisting first, surgery if the bowel is not viable | Sabiston Textbook of Surgery (colon and rectum); StatPearls, "Sigmoid Volvulus" |
| LAD occlusion (anterior STEMI) | Ischemia within minutes, cell death spreading over hours ("time is muscle"), ST elevation then Q waves, troponin rise, stunned muscle recovering after reperfusion | Reimer and Jennings, the wavefront phenomenon of ischemic cell death (Circulation, 1977); ACC/AHA guidance on STEMI management; Braunwald's Heart Disease |
| Mitral valve prolapse | Billowing leaflets and a click; in a minority, a leak that grows over decades, left atrial enlargement, atrial fibrillation; repair stops the leak | Braunwald's Heart Disease (mitral valve disease); ACC/AHA valvular heart disease guidance; StatPearls, "Mitral Valve Prolapse" |

The library adds 98 more conditions, chosen because each can kill and each has a window where timely care changes the outcome. Each file in `conditions/library/` lists, per condition, who it affects, the classic signs, the first test and treatment, the clock, and the usual mimic. The content is textbook-level and is not cited line by line. General references for further reading: Tintinalli's Emergency Medicine, Rosen's Emergency Medicine, Harrison's Principles of Internal Medicine, Nelson Textbook of Pediatrics, Williams Obstetrics, Goldfrank's Toxicologic Emergencies, and StatPearls entries for each condition. The library uses one shared model shape: a harm curve that grows untreated, slows or reverses once treatment starts, and drives vitals, markers and the ECG.

Most people with mitral valve prolapse never progress. The progressive course is shown because it is the one that needs a decision.

## Synthetic data approach

Cohorts are rule-based, in the spirit of open synthetic data generators such as Synthea: each patient is drawn from age bands, a sex ratio, a delay before care, and branching rules for findings, treatment and outcome. A seeded random number generator means the same seed always gives the same cohort.

The export is JSON shaped loosely like FHIR R4: one Patient, one Condition (ICD-10-CM code) and a few Observations (LOINC codes for heart rate, breathing rate, systolic blood pressure, temperature, white cell count and lactate) per patient, in a collection Bundle. Every resource carries a `synthetic` meta tag, and all dates are offsets from a fixed synthetic reference date. It is not validated against a FHIR profile.

## Known limits

- The 3D heart is built from BodyParts3D, a model made from scans of one adult body, so its shapes and sizes are real. The disease on top of it is drawn by rules: the starved and dead muscle follows the LAD territory, and the leaflet bulge, the leak and the beat are simplified motions, not a simulation of blood flow or tissue mechanics.
- The 3D bowel is also built from BodyParts3D. The twist, the swelling and the telescoping are drawn on top by rules: the amount of turn, how far the loop swells and how far the ileum slides in are set by the scenario, not worked out from tissue mechanics.
- The whole body is one of two adult reference bodies, male or female, used for every patient of that sex, children and newborns included. The organs come from scan-based data (BodyParts3D, with the female organs from HuBMAP). The source has no thyroid, so the thyroid is a small marker drawn by the simulator. How an organ darkens and glows is a picture of the harm score, not of what the tissue looks like.
- Library conditions share one model shape, so their curves are simpler than the five hand-built ones.
- The flat drawings are teaching models, not to scale and not built from imaging. They show where things sit and how they move relative to each other, such as the bowel turning around its blood supply.
- The models describe one typical course. Real patients vary far more.
- The cause graph shows the main textbook chain, not every pathway.
- The prediction record stays in the browser and is scored by hand.
