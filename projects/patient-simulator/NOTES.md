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

## Three kinds of patient

**Emergencies (538 playable).** A fourth pack of 299 is written one line per condition. The words are per condition. The vital signs are not: each line names a pattern (bleeding, sepsis, a closing airway and so on) and a severity, and the course is drawn from that for the patient's age. The delay analysis in `delay.html` leaves this pack out, because courses that share a pattern would not be independent evidence.

**Long-term illness (284).** Eight visits over months or years. One number is followed. Treatment closes part of the gap to target, as far as it is taken, and taking it fades unless someone asks. Harm adds up from time away from target. The strength of each step, the speed of fading and both risks are teaching settings, not trial results.

**Rare disease (4,325).** For 3,463 of them, signs, frequencies, age of onset, inheritance, genes, prevalence and definitions are Orphanet's. Sign names are the Human Phenotype Ontology's, in its own layperson's term where it has a plain one, and about a hundred of the most common are reworded more plainly here. A person is drawn by taking each sign or leaving it at its published frequency (the middle of Orphanet's band). Signs are drawn as if independent, which real signs are not, so a drawn person can hold a mix that is rarer in life. Belief among the four choices uses the same frequencies, with 2% where a disease does not list a sign. There is no clock and no treatment, because the data gives neither. Left out by rule: groups and subtypes, diseases with too few signs to see or ask about, conditions that end before or at birth, eating disorders, and signs about self-harm. Signs of the sexual organs appear only as notes, never on the body.

The other 862 are genetic diseases from the Human Phenotype Ontology's own annotations, where a sign is recorded as seen in, say, 5 of 8 published patients. A sign counts only if it was looked for in three people or more. Names and descriptions are Mondo's, genes are the ontology's. These counts are small and come from the patients doctors chose to write up, so the page gives the count and says to read the percentages loosely. Left out: any disease already in the Orphanet set or a subtype of one, all but the best described of a numbered series, and those with too few counted signs.

**The same emergency in someone less well.** 613 further patients are one of the 538 with one change: frail, anemic for months, or with failed kidneys. A failing liver was tried and dropped, because in most of these illnesses the model showed no difference. About one in four of the people who come next is one of these, and the page says so at the start. The change is offered only to adults, only where it is believable, and never where it is the illness itself (rules in `commons.js`). What it does is described under "A changed patient" below. The patient of the day is always the typical one, and a day keeps its patient when the library grows.

## Word check against a reference

`tools/check_sources.py` matched 804 of the 823 written cases to a StatPearls article and counted how many of the case's clinical words appear in it, allowing for plain English. The middle case shares 71 to 73%. The same cases against an unrelated article share 35%, and nine in ten of those share under 54%. This shows the cases talk about the right signs, tests and treatments. It does not show that each statement is right, and it is not a clinical review. Nineteen cases have no matching article and say so. Diagnosis codes for the new cases were checked against the NLM ICD-10-CM service.

## Synthetic data approach

Cohorts are rule-based, in the spirit of open synthetic data generators such as Synthea: each patient is drawn from age bands, a sex ratio, a delay before care, and branching rules for findings, treatment and outcome. A seeded random number generator means the same seed always gives the same cohort.

Exports are CSV, JSON, or JSON shaped loosely like FHIR R4. The FHIR-shaped bundle holds one Patient, one Condition (ICD-10-CM code) and a few Observations (LOINC codes for heart rate, breathing rate, systolic blood pressure, temperature, white cell count and lactate) per patient, in a collection Bundle. Every resource carries a `synthetic` meta tag, and all dates are offsets from a fixed synthetic reference date. It is not validated against a FHIR profile.

## Physiology, chemistry and drugs

Each condition belongs to one of 20 physiology families (blood loss, low volume, leaking vessels, a failing pump, an obstruction, lung that does not take up oxygen, and so on). The family sets how mean pressure, heart output, oxygen and carbon dioxide are worked out from the scripted vital signs with textbook equations, and how oxygen, ventilation, fluid, a vasopressor and blood move them. The right support slows the disease clock and the wrong one speeds it. These are computed values, not measurements.

The chemistry tab keeps any value a condition scripts (lactate, bicarbonate, potassium, sodium, glucose, osmolality, hemoglobin) and computes the rest from those and the circulation model, using the Henderson-Hasselbalch relation and the Winters formula for expected carbon dioxide.

Drug profiles are typical adult figures rounded for teaching: time to effect, half-life, the share cleared by the kidneys and the liver, and what to watch for. The level curve is a one-compartment sketch shown as a share of the peak. It is not a dose and it is not dosing guidance.

Each profile also says what the drug does to the problem. A drug that only holds the problem works while it is in the body; one that removes or reverses the cause keeps its benefit after it has gone; one that clears the cause over days of repeated doses works as a course. Where a drug's effect is known to outlast its blood level, as with adrenaline, aspirin and the steroids, the effect curve is drawn separately from the level curve, and a single dose is taken to work until its effect has fallen to half.

Ten conditions are led by a drug that only holds the problem and whose cause reliably outlasts one dose. For those, Explore can run the course with the drug not kept up: a single dose and no repeat, or an infusion stopped at the first sign of improvement. While the drug holds, the patient follows the written recovery; as the hold fades the two courses are blended and the patient slides back toward the untreated one, which then runs on from where it had been stopped. The chart draws the kept-up path alongside for comparison. This is a teaching device built from the condition's own written course, not a model of rebound pharmacology.

Every profile names the FDA label it is drawn from, pulled from openFDA in December 2026, with that label's own half-life sentence where it gives one, how many FDA adverse event reports name the drug, whether any of its products are in shortage, and its RxNorm, UNII and ChEMBL identifiers. Where a profile stands for a class, the label is one example of it. Of the 55 profiles, 54 have a label and 28 of those labels state a half-life for the ordinary patient; 24 of those 28 agree with the teaching value within a factor of three, and the four that differ describe a different formulation or a different way of giving the drug. The labels were pulled to check the profiles, not to set them: no teaching value was changed to match a label.

## A changed patient

The Patient tab changes four things, all simulator settings. Failing kidneys add fixed amounts of acid, potassium and urea to the chemistry, multiply creatinine, and lengthen the half-life of drugs the kidneys clear. A failing liver raises lactate above normal by a fixed factor and lengthens the half-life of drugs the liver clears. Anemia lowers hemoglobin by about 40%, which lowers oxygen delivery. Low reserve stands for a frail or already ill patient.

The course written for each condition is that of its typical patient and is not rewritten. A changed patient moves along the same course on a faster disease clock until the cause is treated: the extra shortfall in oxygen delivery, weighted by how much the condition's family depends on flow, plus a flat 15% for low reserve, capped at 50%. Treatment at the same time on the wall clock therefore lands later in the disease. The typical patient's clock is unchanged.

## Micrographs and reading lists

Micrographs are real images of other cases, shown for comparison: healthy tissue from the Human Protein Atlas (CC BY 4.0) and lesions from Wikimedia Commons, each with its author and licence in `micro/ATTRIBUTION.txt`. A lesion image is reused across conditions only where it shows the same lesion. Many conditions have no lesion image, and the page says why.

Reading lists, counts and trials were found by search in PubMed, Europe PMC and ClinicalTrials.gov in December 2026 and screened by title only. They point to further reading and are not the source of any number in the simulator. Catalogue terms come from the Mondo ontology (CC BY 4.0).

## Checked against published patient data

The treated outcome of 27 of the 239 playable conditions is held against published studies, 30 comparisons across 9 of the 10 body systems. Six further comparisons were found and cannot judge the model, and 17 more conditions were searched with nothing usable found; `unmatched` in the same file records each gap and why. `tools/evidence.js` lists each study, which patients it counted, and the stretch of the simulated course it is matched to. The rule: a setting changes only when the simulator is out by more than a factor of two, and then `treat.keep` moves to the nearest 0.05 that matches.

Nine conditions were out, every one because the simulator was too kind to a treated patient: septic shock, spontaneous bacterial peritonitis, tuberculous meningitis, cryptococcal meningitis, Rocky Mountain spotted fever, typhoid perforation, infective endocarditis, organophosphate poisoning and paraquat poisoning. Nothing in the set was more than twice too harsh. One septic shock study was held back from fitting and used as a test.

Paraquat was the worst of them, and it was found by reading the conditions rather than by this check, because it had no comparison until now. The model treated a swallowed mouthful as survivable: treatment at two hours left a final harm of 3 out of 100. The published cohort of 213 patients has a 60-day mortality of 75.6%, and hemoperfusion showed no survival benefit even when it was started within five hours. The harm curve now starts high, because with paraquat the dose largely decides the outcome at the moment it is swallowed, `treat.keep` is 0.9, and the treatment text no longer implies that hemoperfusion rescues the patient. This is the one case found so far where the treatment named was right and its effect was wrong, which is why the check now covers efficacy and not only choice.

A matched window has to sit inside that condition's own benchmark treatment times; an earlier version of this check used windows that ran past them, which made the model look closer to the evidence than it was. `tests/evidence.test.js` enforces the window, the factor of two, and that every treated outcome is read after recovery ends.

Six comparisons were found but cannot judge the model, and say so in the file: anaphylaxis (most admissions are not the airway-threatening case), cyanide poisoning and opioid overdose (those cohorts had already arrested), massive hemoptysis (the trials counted coughing blood of any size), surgical necrotizing enterocolitis (the sicker half of a group, not a later-treated one) and central retinal artery occlusion (the study counts whether sight improved, the model counts retina lost).

The studies were found through PubMed and read from abstracts. Matching a study's patients to a stage of a simulated course is a judgment. The other 213 conditions have no usable comparison, 22 of them because the search came back empty rather than because nobody looked.

Each condition's clock runs until recovery from the latest treatment is complete. Before, 69 conditions were read partway through recovery, which made late treatment look worse than their settings intended.

## Known limits

- Mental health is thin on purpose: eating disorders and self-harm are not simulated.
- No clinician has reviewed the conditions, the captions, the chemistry explanations or the drug profiles.
- The harm scale means different things in different conditions. Rows in `conditions-more.js` that do not name their own scale now read "Harm without care", not "Chance of death without care": the old default claimed a death rate for every condition that did not override it, including ones whose own text says most people recover. Where death is the right reading, the row says so. Giving each of the remaining rows an explicit scale, and a ceiling that matches its own description, is still to do.
- The whole body is one of two adult reference bodies, male or female, used for every patient of that sex, children and newborns included. The organs come from scan-based data (BodyParts3D, with the female organs from HuBMAP). How an organ darkens and glows is a picture of the harm score, not of what the tissue looks like.
- The five hand-built conditions are shown on the whole body like the rest. The separate heart and bowel models of the earlier version are not loaded.
- Conditions share one model shape: a harm curve and scripted vital signs. The physiology and chemistry are fitted to those values, not simulated from first principles.
- The models describe one typical course. Real patients vary far more. A changed patient is the same course on a faster clock with shifted chemistry, not a separate model, and age and pregnancy cannot be changed.
- Drugs are shown, not simulated: dose, interactions and adverse effects are not modelled.
- The cause chain shows the main textbook chain, not every pathway.
- The FHIR-shaped export is not validated against a FHIR profile.
