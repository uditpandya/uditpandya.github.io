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

The library adds 98 more conditions, chosen because each can kill and each has a window where timely care changes the outcome. Each file in `conditions/library/` lists, per condition, who it affects, the classic signs, the first test and treatment, the clock, and the usual mimic. A further 137 conditions are written in a shorter row format in `conditions-more.js` and expanded into the same spec. They were drafted in one pass and have not been reviewed by a clinician. The content is textbook-level and is not cited line by line. General references for further reading: Tintinalli's Emergency Medicine, Rosen's Emergency Medicine, Harrison's Principles of Internal Medicine, Nelson Textbook of Pediatrics, Williams Obstetrics, Goldfrank's Toxicologic Emergencies, and StatPearls entries for each condition. The library uses one shared model shape: a harm curve that grows untreated, slows or reverses once treatment starts, and drives vitals, markers and the ECG.

Most people with mitral valve prolapse never progress. The progressive course is shown because it is the one that needs a decision.

## Synthetic data approach

Cohorts are rule-based, in the spirit of open synthetic data generators such as Synthea: each patient is drawn from age bands, a sex ratio, a delay before care, and branching rules for findings, treatment and outcome. A seeded random number generator means the same seed always gives the same cohort.

Exports are CSV, JSON, or JSON shaped loosely like FHIR R4. The FHIR-shaped bundle holds one Patient, one Condition (ICD-10-CM code) and a few Observations (LOINC codes for heart rate, breathing rate, systolic blood pressure, temperature, white cell count and lactate) per patient, in a collection Bundle. Every resource carries a `synthetic` meta tag, and all dates are offsets from a fixed synthetic reference date. It is not validated against a FHIR profile.

## Physiology, chemistry and drugs

Each condition belongs to one of 20 physiology families (blood loss, low volume, leaking vessels, a failing pump, an obstruction, lung that does not take up oxygen, and so on). The family sets how mean pressure, heart output, oxygen and carbon dioxide are worked out from the scripted vital signs with textbook equations, and how oxygen, ventilation, fluid, a vasopressor and blood move them. The right support slows the disease clock and the wrong one speeds it. These are computed values, not measurements.

The chemistry tab keeps any value a condition scripts (lactate, bicarbonate, potassium, sodium, glucose, osmolality, hemoglobin) and computes the rest from those and the circulation model, using the Henderson-Hasselbalch relation and the Winters formula for expected carbon dioxide.

Drug profiles are typical adult figures rounded for teaching: time to effect, half-life, the share cleared by the kidneys and the liver, and what to watch for. The level curve is a one-compartment sketch shown as a share of the peak. It is not a dose, it is not dosing guidance, and it does not change the patient's course in the simulator.

## A changed patient

The Patient tab changes four things, all simulator settings. Failing kidneys add fixed amounts of acid, potassium and urea to the chemistry, multiply creatinine, and lengthen the half-life of drugs the kidneys clear. A failing liver raises lactate above normal by a fixed factor and lengthens the half-life of drugs the liver clears. Anemia lowers hemoglobin by about 40%, which lowers oxygen delivery. Low reserve stands for a frail or already ill patient.

The course written for each condition is that of its typical patient and is not rewritten. A changed patient moves along the same course on a faster disease clock until the cause is treated: the extra shortfall in oxygen delivery, weighted by how much the condition's family depends on flow, plus a flat 15% for low reserve, capped at 50%. Treatment at the same time on the wall clock therefore lands later in the disease. The typical patient's clock is unchanged.

## Micrographs and reading lists

Micrographs are real images of other cases, shown for comparison: healthy tissue from the Human Protein Atlas (CC BY 4.0) and lesions from Wikimedia Commons, each with its author and licence in `micro/ATTRIBUTION.txt`. A lesion image is reused across conditions only where it shows the same lesion. Many conditions have no lesion image, and the page says why.

Reading lists, counts and trials were found by search in PubMed, Europe PMC and ClinicalTrials.gov in December 2026 and screened by title only. They point to further reading and are not the source of any number in the simulator. Catalogue terms come from the Mondo ontology (CC BY 4.0).

## Known limits

- No clinician has reviewed the conditions, the captions, the chemistry explanations or the drug profiles.
- The whole body is one of two adult reference bodies, male or female, used for every patient of that sex, children and newborns included. The organs come from scan-based data (BodyParts3D, with the female organs from HuBMAP). How an organ darkens and glows is a picture of the harm score, not of what the tissue looks like.
- The five hand-built conditions are shown on the whole body like the rest. The separate heart and bowel models of the earlier version are not loaded.
- Conditions share one model shape: a harm curve and scripted vital signs. The physiology and chemistry are fitted to those values, not simulated from first principles.
- The models describe one typical course. Real patients vary far more. A changed patient is the same course on a faster clock with shifted chemistry, not a separate model, and age and pregnancy cannot be changed.
- Drugs are shown, not simulated: dose, interactions and adverse effects are not modelled.
- The cause chain shows the main textbook chain, not every pathway.
- The FHIR-shaped export is not validated against a FHIR profile.
