/*
 * Condition library: poisoning and environment.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;
  var MIN = 1 / 60;

  S.define({
    id: "acetaminophen-overdose",
    label: "Acetaminophen (paracetamol) overdose",
    system: "toxic",
    region: ["liver", "kidneys", "brain"],
    patient: "19-year-old who swallowed a large number of acetaminophen tablets",
    keywords: ["acetaminophen", "paracetamol", "tylenol", "apap"],
    code: ["T39.1X2A", "Poisoning by 4-Aminophenol derivatives, intentional self-harm, initial encounter"],
    where: "The liver, where the drug is turned into a toxic byproduct",
    mechanism: "In overdose the liver's usual pathways are swamped and more of the drug becomes a toxic byproduct (NAPQI). Once the liver's defense (glutathione) runs out, liver cells die over the next two to four days.",
    facts: {
      who: "Teens and young adults after a deliberate overdose; also accidental overuse of several combination remedies",
      onset: "Silent: few or no symptoms for the first day",
      symptoms: "Mild nausea at first, then right upper belly pain, vomiting and jaundice on days 2 to 3",
      exam: "Often normal early; later tender liver, yellow skin, confusion, bruising",
      test: "Acetaminophen level at 4 hours or later, plotted on the nomogram; liver tests and INR",
      sign: "A patient who looks well despite a dangerous level",
      treatment: "N-acetylcysteine (NAC), the antidote; best within 8 hours of the overdose",
      clock: "Hours: near-complete protection if the antidote starts within 8 hours, much less by 24",
      ifDelayed: "Liver failure, bleeding, brain swelling, kidney failure, need for transplant, death",
      mimics: "A well-looking patient who denies a big dose. Without a routine acetaminophen level, the antidote window closes unnoticed."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Liver lost" },
    baseline: { hr: 76, sbp: 118, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 88, sbp: 122, rr: 16, spo2: 99, temp: 36.8, harm: 0, stage: "Tablets swallowed; looks completely well" },
      { t: 8, hr: 84, sbp: 120, rr: 16, spo2: 99, temp: 36.8, harm: 3, stage: "Liver's glutathione defense running out" },
      { t: 24, hr: 92, sbp: 118, rr: 16, spo2: 99, temp: 36.9, harm: 20, stage: "Feels better, but liver cells are dying unseen" },
      { t: 48, hr: 100, sbp: 114, rr: 18, spo2: 98, temp: 37.2, harm: 45, stage: "Right upper belly pain; liver enzymes soaring" },
      { t: 72, hr: 112, sbp: 100, rr: 22, spo2: 97, temp: 37.4, harm: 72, stage: "Liver failure: jaundice, bleeding, confusion" },
      { t: 96, hr: 124, sbp: 84, rr: 26, spo2: 95, temp: 36.8, harm: 88, stage: "Brain swelling and kidney failure" },
      { t: 132, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "ALT", unit: "IU/L", at: [[0, 25], [8, 30], [24, 400], [48, 4000], [72, 9000], [96, 7000], [132, 5000]], after: 30, digits: 0 },
      { label: "INR", unit: "", at: [[0, 1.0], [24, 1.3], [48, 2.5], [72, 5], [96, 7], [132, 8]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Swallowed a large number of acetaminophen tablets"],
      [1, "symptom", "Mild nausea; otherwise looks and feels well"],
      [4, "test", "4-hour acetaminophen level above the treatment line"],
      [24, "symptom", "Feels better: the deceptive quiet phase"],
      [36, "test", "ALT climbing into the thousands"],
      [48, "symptom", "Pain under the right ribs; vomiting returns"],
      [72, "warning", "Yellow skin, bruising and confusion: liver failure"],
      [96, "warning", "Low sugar, acid in the blood, kidneys failing; transplant team called"],
      [132, "warning", "Brain swelling; breathing stops"]
    ],
    treat: {
      name: "N-acetylcysteine (NAC), the antidote, refills the liver's defense; started at once if the timing or dose is unclear",
      short: "Antidote",
      at: [8, 24, 48],
      default: 0,
      recover: 7 * DAY,
      keep: 0.25,
      events: [
        [0, "treatment", "IV N-acetylcysteine started without waiting if timing is unclear"],
        [20, "test", "Acetaminophen level, ALT and INR rechecked before stopping"],
        [2 * DAY, "milestone", "Liver tests settling"],
        [3 * DAY, "milestone", "Medically clear; mental health team review"],
        [7 * DAY, "milestone", "Surviving liver regenerates"]
      ],
      stages: [[0, "Antidote running; liver protected"], [2 * DAY, "Liver tests settling"], [4 * DAY, "Liver healing"]]
    },
    chain: [
      { label: "Large acetaminophen dose", at: 0 },
      { label: "Toxic byproduct (NAPQI) made", at: 1, why: "Normal pathways are swamped, so more goes the toxic route" },
      { label: "Liver defense used up", at: 8, why: "Glutathione neutralizes NAPQI until it runs out" },
      { label: "Liver cells die", at: 24, why: "Unneutralized NAPQI binds and destroys liver cells" },
      { label: "Liver failure", at: 72, why: "Too few cells left to make clotting factors and clear toxins" },
      { label: "Brain swelling and death", at: 96, why: "Ammonia and toxins build up and swell the brain" }
    ]
  });

  S.define({
    id: "salicylate-overdose",
    label: "Salicylate (aspirin) overdose",
    system: "toxic",
    region: ["blood", "brain", "lungs"],
    patient: "42-year-old who swallowed a bottle of aspirin",
    keywords: ["salicylate", "aspirin overdose", "salicylism"],
    code: ["T39.012A", "Poisoning by aspirin, intentional self-harm, initial encounter"],
    where: "The whole body: blood acid balance, brain and lungs",
    mechanism: "Aspirin stimulates breathing and blocks how cells make energy. The blood first turns alkaline from fast breathing, then acidic; acid lets more salicylate cross into the brain, causing confusion, seizures and fluid in the lungs.",
    facts: {
      who: "Adults after a deliberate overdose; older adults with slow, chronic overuse",
      onset: "Over hours; levels can keep rising as tablets clump in the stomach",
      symptoms: "Ringing ears, vomiting, fast deep breathing, sweating, then confusion",
      exam: "Fast deep breathing, fever, sweating, agitation",
      test: "Salicylate level repeated every 2 hours, blood gas, glucose",
      sign: "Ringing ears with fast breathing and a mixed blood gas (low CO2 with a high anion gap acidosis)",
      treatment: "Charcoal, IV sodium bicarbonate to alkalinize blood and urine, glucose, and hemodialysis for severe poisoning",
      clock: "Hours: confusion or rising levels mean dialysis now",
      ifDelayed: "Seizures, fluid in the lungs, brain swelling, cardiac arrest",
      mimics: "Sepsis, DKA or anxiety with overbreathing. Putting the patient on a ventilator without matching their fast breathing can cause sudden collapse."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 100, sbp: 128, rr: 22, spo2: 98, temp: 37.2, harm: 3, stage: "Aspirin absorbing; ears ringing" },
      { t: 2, hr: 110, sbp: 126, rr: 28, spo2: 98, temp: 37.6, harm: 8, stage: "Fast deep breathing drives off CO2" },
      { t: 6, hr: 122, sbp: 118, rr: 32, spo2: 97, temp: 38.2, harm: 20, stage: "Acid building; sweating and vomiting" },
      { t: 12, hr: 132, sbp: 104, rr: 34, spo2: 95, temp: 38.8, harm: 40, stage: "Confused: salicylate entering the brain" },
      { t: 20, hr: 142, sbp: 86, rr: 38, spo2: 88, temp: 39.4, harm: 70, stage: "Seizures and fluid in the lungs" },
      { t: 28, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Salicylate level", unit: "mg/dL", at: [[0, 10], [2, 40], [6, 70], [12, 95], [20, 110], [28, 110]], after: 2, digits: 0 },
      { label: "Bicarbonate", unit: "mmol/L", at: [[0, 24], [2, 20], [6, 15], [12, 10], [20, 6], [28, 4]], after: 24, digits: 0 }
    ],
    events: [
      [0, "symptom", "Swallowed a bottle of aspirin tablets"],
      [1, "symptom", "Ringing in the ears (tinnitus), nausea, vomiting"],
      [2, "test", "Breathing fast and deep; blood gas shows low CO2"],
      [4, "test", "Salicylate level high and still rising: tablets absorb slowly"],
      [6, "test", "Mixed picture: low CO2 plus a high anion gap acidosis"],
      [12, "warning", "Confused and agitated: salicylate reaching the brain"],
      [18, "warning", "Fluid in the lungs; breathing tiring"],
      [20, "warning", "Seizure"],
      [28, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Activated charcoal and IV sodium bicarbonate to keep blood and urine alkaline, glucose, then emergency hemodialysis for high levels or confusion",
      short: "Bicarbonate",
      at: [2, 8, 16],
      default: 0,
      recover: 36,
      keep: 0.1,
      events: [
        [0, "treatment", "Activated charcoal and IV sodium bicarbonate"],
        [0.5, "treatment", "Glucose added; potassium kept up so the urine can turn alkaline"],
        [1, "test", "Salicylate level and blood gas every 2 hours"],
        [3, "treatment", "Hemodialysis if the level is very high or the patient is confused"],
        [24, "milestone", "Level falling into the safe range"],
        [36, "milestone", "Medically clear; mental health review"]
      ],
      stages: [[0, "Bicarbonate trapping salicylate out of the brain"], [3, "Clearing the drug"], [24, "Level safe"]]
    },
    chain: [
      { label: "Large aspirin dose", at: 0 },
      { label: "Breathing center stimulated", at: 1, why: "Salicylate directly drives faster, deeper breathing" },
      { label: "Cells cannot make energy", at: 2, row: 1, from: 0, why: "Salicylate uncouples the cell's power plants" },
      { label: "Acid builds in the blood", at: 6, row: 2, why: "Cells switch to inefficient, acid-making metabolism" },
      { label: "Salicylate enters the brain", at: 12, row: 3, why: "Acid blood lets more drug cross into tissue" },
      { label: "Seizures, lung fluid, death", at: 20, row: 4, why: "Brain and lung injury from high tissue levels" }
    ]
  });

  S.define({
    id: "serotonin-syndrome",
    label: "Serotonin syndrome",
    system: "toxic",
    region: ["brain", "muscles", "whole"],
    patient: "35-year-old on an SSRI antidepressant who was started on tramadol",
    keywords: ["serotonin syndrome", "serotonin toxicity", "ssri", "clonus"],
    code: ["G25.79", "Other drug induced movement disorders"],
    where: "The brain and spinal cord, overstimulated by serotonin, driving the muscles",
    mechanism: "Two or more drugs that raise serotonin combine and overstimulate the nervous system. Muscles twitch and stiffen, and in severe cases the heat they make drives body temperature to fatal levels.",
    facts: {
      who: "People on antidepressants given a second serotonin drug (tramadol, linezolid, triptans, MDMA, MAO inhibitors)",
      onset: "Fast: within hours of a new drug or dose",
      symptoms: "Agitation, sweating, shivering, diarrhea, muscle jerks",
      exam: "Clonus (rhythmic jerks) especially in the legs, brisk reflexes, large pupils, fever",
      test: "A clinical diagnosis (Hunter criteria); CK and kidney tests in severe cases",
      sign: "Inducible or spontaneous clonus after a new serotonin drug",
      treatment: "Stop all serotonin drugs, benzodiazepines, cooling, cyproheptadine; paralysis and ventilation if temperature keeps rising",
      clock: "Hours: severe cases with temperature over 41 C can kill within a day",
      ifDelayed: "Very high fever, muscle breakdown, kidney failure, clotting failure (DIC), death",
      mimics: "Neuroleptic malignant syndrome or sepsis. Fever drugs do nothing because the heat comes from muscles, and restraints make it worse."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 122, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 110, sbp: 150, rr: 20, spo2: 98, temp: 37.8, harm: 2, stage: "Two serotonin drugs combine", ecg: "tachy" },
      { t: 1, hr: 122, sbp: 160, rr: 22, spo2: 98, temp: 38.3, harm: 5, stage: "Agitated, sweating, muscles jerking (clonus)" },
      { t: 3, hr: 138, sbp: 170, rr: 26, spo2: 97, temp: 39.2, harm: 15, stage: "Muscles stiffening; temperature climbing" },
      { t: 6, hr: 150, sbp: 150, rr: 30, spo2: 95, temp: 40.6, harm: 35, stage: "Rigid muscles generating dangerous heat" },
      { t: 10, hr: 160, sbp: 100, rr: 34, spo2: 90, temp: 41.6, harm: 66, stage: "Organs failing; clotting breaks down" },
      { t: 16, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 41.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "CK", unit: "IU/L", at: [[0, 150], [3, 600], [6, 2500], [10, 10000], [16, 20000]], after: 200, digits: 0 }
    ],
    events: [
      [0, "symptom", "Started tramadol for back pain while taking an SSRI antidepressant"],
      [0.5, "symptom", "Restless, sweating, shivering, diarrhea"],
      [1, "test", "Exam: clonus at the ankles, brisk reflexes, big pupils (Hunter criteria)"],
      [3, "warning", "Temperature 39 C and rising; muscles stiff"],
      [6, "warning", "Temperature over 40.5 C: life-threatening"],
      [8, "test", "CK rising, acid building, kidneys straining"],
      [10, "warning", "Bleeding and clotting out of control (DIC)"],
      [16, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Stop all serotonin drugs, benzodiazepines to calm and relax muscles, active cooling and cyproheptadine, with paralysis and ventilation for severe heat",
      short: "Stop drugs",
      at: [1, 4, 8],
      default: 0,
      recover: 24,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "All serotonin drugs stopped; benzodiazepine to calm and relax muscles"],
        [0.5, "treatment", "Cooling, IV fluids and cyproheptadine (a serotonin blocker)"],
        [1, "test", "Temperature and CK watched; ICU ready to paralyze and ventilate if heat climbs"],
        [12, "milestone", "Clonus fading; temperature normal"],
        [24, "milestone", "Settled; medicine list changed to avoid the combination"]
      ],
      stages: [[0, "Drugs stopped; sedated and cooled"], [12, "Toxicity wearing off"], [24, "Recovered"]]
    },
    chain: [
      { label: "Two serotonin drugs combined", at: 0 },
      { label: "Serotonin overload in the brain", at: 0.2, why: "Each drug raises serotonin by a different route" },
      { label: "Clonus, agitation, sweating", at: 1, why: "Overstimulated nerves fire the muscles and the body's alarm system" },
      { label: "Rigid muscles make heat", at: 3, why: "Constant contraction burns fuel and releases heat" },
      { label: "Temperature over 41 C", at: 8, why: "Heat production outruns cooling" },
      { label: "Organ failure and death", at: 10, why: "Heat breaks down muscle, clotting and organs" }
    ]
  });

  S.define({
    id: "nms",
    label: "Neuroleptic malignant syndrome",
    system: "toxic",
    region: ["brain", "muscles", "kidneys"],
    patient: "40-year-old with schizophrenia after an antipsychotic dose increase",
    keywords: ["neuroleptic malignant", "nms", "antipsychotic", "haloperidol", "lead pipe"],
    code: ["G21.0", "Malignant neuroleptic syndrome"],
    where: "Dopamine pathways in the brain that control muscle tone and temperature",
    mechanism: "Antipsychotic drugs block dopamine. In a few patients this sharply disrupts temperature control and muscle tone, so muscles lock rigid, heat builds, and broken-down muscle damages the kidneys.",
    facts: {
      who: "People starting or increasing antipsychotics, especially high-potency or injected; also stopping Parkinson drugs suddenly",
      onset: "Slow: over 1 to 3 days, usually in the first weeks of a drug change",
      symptoms: "Stiffness, confusion or mutism, fever, sweating",
      exam: "Uniform 'lead pipe' rigidity, fever, swinging blood pressure; no clonus",
      test: "CK very high; white count high; kidney tests",
      sign: "Fever plus lead pipe rigidity plus confusion after an antipsychotic",
      treatment: "Stop the antipsychotic, cooling and fluids in intensive care, benzodiazepines, and dantrolene or bromocriptine for severe cases",
      clock: "Days: untreated, kidney failure and death over a week",
      ifDelayed: "Kidney failure, aspiration pneumonia, blood clots, death",
      mimics: "Serotonin syndrome, meningitis or worsening psychosis. Stiffness read as agitation leads to more antipsychotic, which deepens the crisis."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 138, rr: 18, spo2: 98, temp: 37.6, harm: 2, stage: "Dopamine blocked; muscles starting to stiffen" },
      { t: 24, hr: 108, sbp: 150, rr: 20, spo2: 97, temp: 38.4, harm: 6, stage: "Lead pipe rigidity; quiet and confused" },
      { t: 48, hr: 120, sbp: 164, rr: 22, spo2: 97, temp: 39.4, harm: 15, stage: "Fever, sweating, pressure swinging" },
      { t: 72, hr: 132, sbp: 130, rr: 26, spo2: 95, temp: 40.4, harm: 30, stage: "Muscle breaking down; kidneys at risk" },
      { t: 120, hr: 140, sbp: 96, rr: 30, spo2: 90, temp: 41.0, harm: 55, stage: "Kidney failure and aspiration pneumonia" },
      { t: 168, hr: 148, sbp: 74, rr: 34, spo2: 84, temp: 41.2, harm: 80, stage: "Multiple organs failing" },
      { t: 216, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 40.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "CK", unit: "IU/L", at: [[0, 300], [24, 1500], [48, 5000], [72, 15000], [120, 30000], [168, 40000], [216, 40000]], after: 200, digits: 0 }
    ],
    events: [
      [0, "symptom", "Antipsychotic dose raised earlier this week"],
      [12, "symptom", "Stiff, slow and barely speaking"],
      [24, "test", "Exam: uniform lead pipe rigidity, no clonus"],
      [48, "warning", "Temperature 39 C; heavy sweating; blood pressure swinging"],
      [50, "test", "CK 5,000 IU/L and rising; white count up"],
      [72, "warning", "Dark urine: muscle breakdown reaching the kidneys"],
      [120, "warning", "Kidney failure; chest infection from swallowed secretions"],
      [168, "warning", "Unresponsive and in shock"],
      [216, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Stop the antipsychotic, cool and give IV fluids in intensive care, benzodiazepines, and dantrolene or bromocriptine for severe rigidity",
      short: "Stop drug",
      at: [24, 72, 120],
      default: 0,
      recover: 10 * DAY,
      keep: 0.15,
      events: [
        [0, "treatment", "Antipsychotic stopped; cooling and IV fluids"],
        [1, "treatment", "Benzodiazepine; dantrolene or bromocriptine for severe rigidity"],
        [2 * DAY, "milestone", "Temperature normal"],
        [7 * DAY, "milestone", "Rigidity gone; CK normal"],
        [10 * DAY, "milestone", "Different medicine restarted slowly, weeks later"]
      ],
      stages: [[0, "Drug stopped; cooling in intensive care"], [2 * DAY, "Fever gone; stiffness easing"], [7 * DAY, "Recovering"]]
    },
    chain: [
      { label: "Antipsychotic blocks dopamine", at: 0 },
      { label: "Rigid muscles", at: 12, why: "Dopamine loss in movement pathways locks muscle tone" },
      { label: "Temperature control fails", at: 24, row: 1, from: 0, why: "Dopamine loss in the hypothalamus disrupts the thermostat" },
      { label: "Fever and muscle breakdown", at: 48, row: 2, why: "Rigid muscles make heat and break down" },
      { label: "Kidney failure", at: 96, row: 3, why: "Released myoglobin clogs the kidneys" },
      { label: "Organ failure and death", at: 168, row: 4, why: "Heat, kidney failure and infection overwhelm the body" }
    ]
  });

  S.define({
    id: "carbon-monoxide",
    label: "Carbon monoxide poisoning",
    system: "toxic",
    region: ["brain", "heart", "blood"],
    patient: "38-year-old woman at home in winter with a faulty furnace",
    keywords: ["carbon monoxide", "co poisoning", "carboxyhemoglobin", "furnace"],
    code: ["T58.11XA", "Toxic effect of carbon monoxide from utility gas, accidental, initial encounter"],
    where: "Red blood cells, and the brain and heart that are starved of oxygen",
    mechanism: "Carbon monoxide binds hemoglobin far more tightly than oxygen, so the blood carries little oxygen and holds on to what it has. The brain and heart are injured first, and the gas also poisons the cells' energy machinery.",
    facts: {
      who: "Households with faulty heaters or generators, fire victims, people in closed garages",
      onset: "Over hours, often several people or pets at once",
      symptoms: "Headache, nausea, dizziness, confusion; worse at home, better away",
      exam: "Often nothing specific; cherry red skin is rare and late",
      test: "Carboxyhemoglobin on a co-oximetry blood gas",
      sign: "A whole household with 'flu' and a normal pulse oximeter reading",
      treatment: "Remove from the source, 100 percent oxygen at once, hyperbaric oxygen for severe cases",
      clock: "Hours: ongoing exposure leads to coma and death; delays raise the risk of lasting brain damage",
      ifDelayed: "Coma, heart damage, death; memory and thinking problems weeks later",
      mimics: "Flu or food poisoning, since a household gets sick together. Sent home, they breathe the gas again, and a normal pulse oximeter falsely reassures."
    },
    clock: { max: 5 * DAY, log: true },
    harm: { label: "Chance of death or lasting brain injury" },
    baseline: { hr: 74, sbp: 120, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 18, spo2: 99, temp: 36.8, harm: 2, stage: "CO from the furnace binds hemoglobin", ecg: "tachy" },
      { t: 1, hr: 104, sbp: 130, rr: 20, spo2: 99, temp: 36.8, harm: 6, stage: "Headache, nausea, dizziness: 'flu' at home" },
      { t: 3, hr: 118, sbp: 124, rr: 24, spo2: 98, temp: 36.8, harm: 20, stage: "Confused and clumsy; heart short of oxygen", ecg: "std" },
      { t: 5, hr: 128, sbp: 100, rr: 28, spo2: 98, temp: 36.7, harm: 45, stage: "Collapse and seizure" },
      { t: 7, hr: 110, sbp: 76, rr: 10, spo2: 97, temp: 36.4, harm: 75, stage: "Coma; breathing slowing" },
      { t: 9, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Carboxyhemoglobin", unit: "%", at: [[0, 5], [1, 15], [3, 30], [5, 45], [7, 55], [9, 65]], after: 1, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.0], [3, 2.5], [5, 5], [7, 8], [9, 12]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Whole household has headaches; worse at home, better outside"],
      [1, "symptom", "Nausea and dizziness, blamed on a stomach bug"],
      [2.5, "test", "Pulse oximeter reads 99 percent despite the poisoning"],
      [3, "warning", "Confused and unsteady; chest tightness"],
      [3.5, "test", "Co-oximetry blood gas: carboxyhemoglobin 30 percent"],
      [5, "warning", "Collapses and seizes; ECG shows heart strain"],
      [7, "warning", "Coma"],
      [9, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Remove from the source and give 100 percent oxygen at once; hyperbaric oxygen for loss of consciousness, heart strain or pregnancy",
      short: "Oxygen",
      at: [1, 3, 6],
      default: 0,
      recover: 3 * DAY,
      keep: 0.3,
      ecg: "normal",
      events: [
        [0, "treatment", "Out of the house; high-flow oxygen by tight mask"],
        [0.5, "test", "Carboxyhemoglobin measured; ECG and troponin checked"],
        [2, "treatment", "Hyperbaric oxygen if unconscious, heart strain or pregnant"],
        [6, "milestone", "Carboxyhemoglobin back to normal"],
        [3 * DAY, "milestone", "Home with a CO alarm; follow-up for memory problems weeks later"]
      ],
      stages: [[0, "Breathing pure oxygen; CO leaving the blood"], [6, "CO cleared"], [2 * DAY, "Recovering; watched for delayed brain effects"]]
    },
    chain: [
      { label: "Breathing in carbon monoxide", at: 0 },
      { label: "CO binds hemoglobin", at: 0.1, why: "CO grips hemoglobin far tighter than oxygen" },
      { label: "Blood carries little oxygen", at: 1, why: "Bound hemoglobin cannot load or release oxygen" },
      { label: "Brain and heart starved", at: 3, why: "These organs use the most oxygen" },
      { label: "Coma and heart failure", at: 5, why: "Low oxygen plus poisoned cell energy" },
      { label: "Death or lasting brain injury", at: 7, why: "Neurons die after prolonged oxygen lack" }
    ]
  });

  S.define({
    id: "opioid-overdose",
    label: "Opioid overdose (fentanyl)",
    system: "toxic",
    region: ["brain", "lungs", "heart"],
    patient: "27-year-old who smoked a counterfeit pill that contained fentanyl",
    keywords: ["opioid overdose", "fentanyl", "heroin", "naloxone", "narcan"],
    code: ["T40.412A", "Poisoning by fentanyl or fentanyl analogs, intentional self-harm, initial encounter"],
    where: "The brain stem's breathing center",
    mechanism: "Fentanyl switches off the brain's drive to breathe within minutes. Oxygen falls and CO2 rises until the heart slows and stops.",
    facts: {
      who: "People using street drugs or counterfeit pills, often unaware they contain fentanyl",
      onset: "Within minutes",
      symptoms: "Deep sleepiness, snoring or gurgling, then no breathing",
      exam: "Unresponsive, pinpoint pupils, very slow or absent breathing, blue lips",
      test: "None needed: the bedside picture plus response to naloxone",
      sign: "Pinpoint pupils with slow or absent breathing",
      treatment: "Rescue breaths and naloxone, repeated as needed, then hours of observation",
      clock: "Minutes: brain injury starts within minutes of breathing stopping",
      ifDelayed: "Brain injury from lack of oxygen, cardiac arrest, death",
      mimics: "Drunkenness or a head injury. Leaving someone to 'sleep it off' is how most overdose deaths happen."
    },
    clock: { max: 12, log: true },
    harm: { label: "Chance of death or brain injury" },
    baseline: { hr: 76, sbp: 118, rr: 14, spo2: 98, temp: 36.7 },
    course: [
      { t: 0, hr: 88, sbp: 118, rr: 10, spo2: 94, temp: 36.6, harm: 2, stage: "Fentanyl reaches the brain's breathing center", ecg: "normal" },
      { t: 3 * MIN, hr: 80, sbp: 110, rr: 4, spo2: 82, temp: 36.6, harm: 15, stage: "Breathing slows to a few gasps; pinpoint pupils" },
      { t: 6 * MIN, hr: 64, sbp: 96, rr: 2, spo2: 62, temp: 36.6, harm: 40, stage: "Oxygen falling fast; lips blue" },
      { t: 9 * MIN, hr: 40, sbp: 70, rr: 0, spo2: 40, temp: 36.5, harm: 70, stage: "Breathing stopped; heart slowing", ecg: "brady" },
      { t: 12 * MIN, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Blood CO2 (PaCO2)", unit: "mmHg", at: [[0, 48], [3 * MIN, 60], [6 * MIN, 75], [9 * MIN, 90], [12 * MIN, 100]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Smoked a pill sold as oxycodone; it contained fentanyl"],
      [1 * MIN, "symptom", "Nods off; snoring, gurgling breaths"],
      [3 * MIN, "test", "Will not wake to a hard chest rub; pinpoint pupils; 4 breaths a minute"],
      [5 * MIN, "warning", "Lips and fingertips turning blue"],
      [6 * MIN, "test", "Pulse oximeter reads about 60 percent"],
      [9 * MIN, "warning", "Breathing stops"],
      [12 * MIN, "warning", "No pulse"]
    ],
    treat: {
      name: "Rescue breaths with a bag-mask plus naloxone into the nose or muscle, repeated as needed, then hours of observation",
      short: "Naloxone",
      at: [3 * MIN, 7 * MIN],
      default: 0,
      recover: 4,
      keep: 0.2,
      ecg: "normal",
      events: [
        [0, "treatment", "Naloxone sprayed into the nose; breaths given with a bag-mask"],
        [3 * MIN, "milestone", "Breathing on its own again"],
        [0.5, "warning", "Watched closely: sedation can return as naloxone wears off"],
        [4, "milestone", "Awake; offered addiction treatment and a naloxone kit"]
      ],
      stages: [[0, "Naloxone and rescue breaths"], [3 * MIN, "Breathing again; under observation"], [2, "Awake"]]
    },
    chain: [
      { label: "Fentanyl reaches the brain", at: 0 },
      { label: "Breathing drive switched off", at: 1 * MIN, why: "Opioids silence the brain stem's breathing center" },
      { label: "Oxygen falls, CO2 rises", at: 3 * MIN, why: "Too few breaths to exchange gas" },
      { label: "Brain starved of oxygen", at: 6 * MIN, why: "Neurons need a constant supply of oxygen" },
      { label: "Heart slows and stops", at: 9 * MIN, why: "The heart muscle runs out of oxygen too" }
    ]
  });

  S.define({
    id: "tca-overdose",
    label: "Tricyclic antidepressant overdose",
    system: "toxic",
    region: ["heart", "brain"],
    patient: "32-year-old who swallowed a month's supply of amitriptyline",
    keywords: ["tricyclic", "tca", "amitriptyline", "nortriptyline"],
    code: ["T43.012A", "Poisoning by tricyclic antidepressants, intentional self-harm, initial encounter"],
    where: "The heart's electrical system and the brain",
    mechanism: "Tricyclic drugs block sodium channels in the heart, slowing each beat's electrical spread, and also cause anticholinergic effects and seizures. Wide beats can turn into fatal rhythms within a few hours.",
    facts: {
      who: "People prescribed tricyclics for depression, pain or sleep, after an overdose",
      onset: "Fast: serious toxicity usually within 6 hours, sometimes minutes after looking well",
      symptoms: "Dry mouth, racing heart, drowsiness, confusion, seizures",
      exam: "Big pupils, flushed dry skin, fast pulse, quiet bowels, low pressure",
      test: "ECG: QRS over 100 ms and a tall R wave in lead aVR",
      sign: "A widening QRS on the ECG",
      treatment: "IV sodium bicarbonate to narrow the QRS, airway protection, benzodiazepines for seizures",
      clock: "Hours: can go from talking to seizing and arresting in under an hour",
      ifDelayed: "Seizures, low blood pressure, ventricular tachycardia, death",
      mimics: "A mild sedative overdose in someone who looks fine at first. Without an early ECG, the widening QRS is missed until the patient seizes."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 120, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 110, sbp: 128, rr: 18, spo2: 97, temp: 37.4, harm: 4, stage: "Drug absorbing; dry mouth, racing heart", ecg: "tachy" },
      { t: 1, hr: 124, sbp: 118, rr: 18, spo2: 97, temp: 37.6, harm: 10, stage: "Drowsy, big pupils, flushed and dry" },
      { t: 2, hr: 132, sbp: 100, rr: 14, spo2: 95, temp: 37.8, harm: 30, stage: "QRS widening: sodium channels blocked", ecg: "wide" },
      { t: 3, hr: 138, sbp: 80, rr: 10, spo2: 90, temp: 38.0, harm: 55, stage: "Seizure; pressure falling" },
      { t: 4, hr: 160, sbp: 60, rr: 6, spo2: 82, temp: 38.0, harm: 80, stage: "Wide-complex tachycardia", ecg: "vt" },
      { t: 5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.6, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "QRS width", unit: "ms", at: [[0, 90], [1, 100], [2, 130], [3, 160], [4, 190], [5, 200]], after: 90, digits: 0 }
    ],
    events: [
      [0, "symptom", "Swallowed a month's supply of amitriptyline"],
      [0.5, "symptom", "Dry mouth, racing heart, flushed skin"],
      [1, "test", "Pupils dilated, no bowel sounds, full bladder (anticholinergic signs)"],
      [1.5, "warning", "Suddenly drowsy; stops talking"],
      [2, "test", "ECG: QRS over 100 ms and a tall R wave in lead aVR"],
      [3, "warning", "Seizure"],
      [3.2, "warning", "Pressure falling despite IV fluids"],
      [4, "warning", "Wide-complex tachycardia"],
      [5, "warning", "Ventricular fibrillation"]
    ],
    treat: {
      name: "IV sodium bicarbonate boluses to overcome the sodium channel block, with airway protection, benzodiazepines for seizures and blood pressure support",
      short: "Bicarbonate",
      at: [1, 2.5, 4],
      default: 0,
      recover: 24,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "IV sodium bicarbonate: the QRS narrows on the monitor"],
        [0.2, "treatment", "Intubated to protect the airway; blood kept slightly alkaline"],
        [0.5, "treatment", "Benzodiazepines for any seizure; vasopressors if pressure stays low"],
        [12, "milestone", "QRS normal and steady"],
        [24, "milestone", "Medically clear; mental health review"]
      ],
      stages: [[0, "Bicarbonate narrowing the QRS"], [6, "Rhythm stable in intensive care"], [18, "Recovering"]]
    },
    chain: [
      { label: "Large tricyclic dose", at: 0 },
      { label: "Heart sodium channels blocked", at: 1, why: "The drug plugs the channels that spread each beat" },
      { label: "Seizures", at: 3, row: 1, from: 0, why: "The drug lowers the brain's seizure threshold" },
      { label: "Wide QRS, weak beats", at: 2, row: 2, from: 1, why: "Electrical spread slows and contraction weakens" },
      { label: "Low pressure, wide rhythms", at: 3, row: 3, why: "Acid from seizures worsens the channel block" },
      { label: "Ventricular fibrillation", at: 5, row: 4, why: "Slowed conduction lets chaotic rhythms take hold" }
    ]
  });

  S.define({
    id: "organophosphate",
    label: "Organophosphate pesticide poisoning",
    system: "toxic",
    region: ["lungs", "muscles", "brain", "heart"],
    patient: "45-year-old farm worker who swallowed an organophosphate insecticide",
    keywords: ["organophosphate", "pesticide", "insecticide", "cholinergic", "nerve agent"],
    code: ["T60.0X2A", "Toxic effect of organophosphate and carbamate insecticides, intentional self-harm, initial encounter"],
    where: "Nerve endings everywhere: lungs, gut, heart, muscles and brain",
    mechanism: "Organophosphates block the enzyme (acetylcholinesterase) that clears the nerve messenger acetylcholine. The messenger floods every nerve ending: lungs fill with secretions, the heart slows, and muscles twitch then fail, including those for breathing.",
    facts: {
      who: "Farm workers, people who swallow pesticide in self-harm (common worldwide), nerve agent exposure",
      onset: "Minutes to hours, depending on the route and the product",
      symptoms: "Drooling, tears, vomiting, diarrhea, sweating, breathlessness, muscle twitching",
      exam: "Pinpoint pupils, wet wheezy chest, slow pulse, twitching muscles, chemical smell",
      test: "A clinical diagnosis; red cell cholinesterase activity confirms it",
      sign: "The 'killer Bs': slow heart (bradycardia), wet lungs (bronchorrhea), tight airways (bronchospasm)",
      treatment: "Atropine repeated and escalated until the chest is dry, pralidoxime, decontamination and ventilator support",
      clock: "Minutes to hours: death is from drowning in secretions and failed breathing muscles",
      ifDelayed: "Respiratory failure, seizures, cardiac arrest, death; later 'intermediate syndrome' weakness",
      mimics: "Opioid overdose (pinpoint pupils) or pneumonia and asthma (wet wheeze). Naloxone and inhalers do nothing while secretions flood the lungs."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 90, sbp: 124, rr: 20, spo2: 97, temp: 37.0, harm: 3, stage: "Pesticide blocks the enzyme that clears acetylcholine", ecg: "normal" },
      { t: 0.5, hr: 70, sbp: 110, rr: 26, spo2: 94, temp: 37.0, harm: 12, stage: "Drooling, vomiting, diarrhea, pinpoint pupils" },
      { t: 1, hr: 52, sbp: 96, rr: 30, spo2: 86, temp: 37.1, harm: 30, stage: "Lungs flooding with secretions; airways tight", ecg: "brady" },
      { t: 2, hr: 44, sbp: 80, rr: 12, spo2: 74, temp: 37.2, harm: 55, stage: "Muscles twitch, then weaken, breathing muscles too" },
      { t: 3, hr: 36, sbp: 64, rr: 4, spo2: 60, temp: 37.4, harm: 80, stage: "Breathing failing; seizures" },
      { t: 4, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Red cell cholinesterase", unit: "% of normal", at: [[0, 80], [0.5, 40], [1, 20], [2, 10], [4, 5]], after: 60, digits: 0 }
    ],
    events: [
      [0, "symptom", "Swallowed an organophosphate insecticide"],
      [0.3, "symptom", "Garlic or solvent smell; vomiting and diarrhea"],
      [0.5, "test", "Pinpoint pupils, drooling, sweating, wet wheezy chest"],
      [1, "warning", "Heart rate 50; lungs filling with secretions (bronchorrhea)"],
      [1.2, "test", "Red cell cholinesterase activity very low"],
      [2, "warning", "Muscle twitching (fasciculations), then weakness"],
      [3, "warning", "Seizure; breathing failing"],
      [4, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Atropine repeated and escalated until the chest is dry, plus pralidoxime to reactivate the enzyme, decontamination and ventilator support",
      short: "Atropine",
      at: [0.5, 1.5, 3],
      default: 0,
      recover: 5 * DAY,
      keep: 0.3,
      ecg: "normal",
      events: [
        [-0.1, "treatment", "Clothes removed and skin washed; staff wear protection"],
        [0, "treatment", "IV atropine repeated and escalated until the chest is dry"],
        [0.3, "treatment", "Pralidoxime to reactivate the blocked enzyme"],
        [0.5, "treatment", "Intubated if breathing muscles are weak"],
        [2 * DAY, "warning", "Watched for intermediate syndrome: delayed neck and breathing weakness"],
        [5 * DAY, "milestone", "Off the ventilator; mental health review"]
      ],
      stages: [[0, "Atropine drying the lungs; antidote running"], [12, "Supported in intensive care"], [3 * DAY, "Recovering; watched for late weakness"]]
    },
    chain: [
      { label: "Pesticide absorbed", at: 0 },
      { label: "Clearing enzyme blocked", at: 0.1, why: "The pesticide binds acetylcholinesterase" },
      { label: "Acetylcholine floods nerves", at: 0.3, why: "The messenger is no longer broken down" },
      { label: "Wet lungs, slow heart", at: 1, row: 3, why: "Overstimulated glands and heart nerves" },
      { label: "Twitching, then weak muscles", at: 2, row: 3, from: 2, why: "Constant stimulation exhausts the muscle junction" },
      { label: "Breathing fails", at: 3, row: 4, why: "Flooded lungs and weak breathing muscles together" }
    ]
  });

  S.define({
    id: "ccb-overdose",
    label: "Calcium channel blocker overdose",
    system: "toxic",
    region: ["heart", "arteries", "pancreas"],
    patient: "58-year-old who swallowed a bottle of extended-release verapamil",
    keywords: ["calcium channel blocker", "verapamil", "diltiazem", "amlodipine", "ccb overdose"],
    code: ["T46.1X2A", "Poisoning by calcium-channel blockers, intentional self-harm, initial encounter"],
    where: "The heart's pacemaker and muscle, the blood vessels, and the pancreas",
    mechanism: "The drug blocks calcium entry into heart and vessel cells, so the heart beats slowly and weakly and the vessels relax. It also stops insulin release, so the heart cannot use sugar for fuel just when it needs it most.",
    facts: {
      who: "Adults on blood pressure or heart rhythm drugs, after an overdose; children who find a single pill",
      onset: "Can be delayed many hours with extended-release tablets",
      symptoms: "Dizziness, fainting, weakness; often few symptoms at first",
      exam: "Slow pulse, low blood pressure, cool skin, clear mind until late",
      test: "ECG, glucose, lactate; drug levels are not used in the moment",
      sign: "Slow heart with low pressure and a high blood sugar in a non-diabetic",
      treatment: "IV calcium, high-dose insulin with glucose, vasopressors, bowel irrigation for extended-release tablets, ECMO if needed",
      clock: "Hours: decline can start 6 to 12 hours after extended-release tablets",
      ifDelayed: "Heart block, shock, kidney and gut injury, cardiac arrest",
      mimics: "Beta blocker overdose or a heart attack with heart block. A patient who looks well 2 hours after extended-release tablets may be sent home before the crash."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 128, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 76, sbp: 128, rr: 16, spo2: 98, temp: 36.8, harm: 2, stage: "Extended-release tablets dissolving slowly", ecg: "normal" },
      { t: 2, hr: 62, sbp: 108, rr: 16, spo2: 98, temp: 36.8, harm: 8, stage: "Heart rate and pressure drifting down", ecg: "brady" },
      { t: 5, hr: 44, sbp: 84, rr: 18, spo2: 96, temp: 36.6, harm: 25, stage: "Heart block: slow, weak beats", ecg: "chb" },
      { t: 9, hr: 34, sbp: 64, rr: 22, spo2: 94, temp: 36.4, harm: 50, stage: "Shock; sugar high as insulin release is blocked" },
      { t: 14, hr: 26, sbp: 50, rr: 26, spo2: 90, temp: 36.0, harm: 78, stage: "Organs failing; acid building" },
      { t: 18, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.8, harm: 100, stage: "Asystole; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Glucose", unit: "mg/dL", at: [[0, 110], [2, 140], [5, 190], [9, 260], [14, 320], [18, 340]], after: 120, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.0], [5, 2.5], [9, 5], [14, 9], [18, 13]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Swallowed a bottle of extended-release verapamil"],
      [1, "symptom", "Feels fine; early vital signs look normal"],
      [2, "test", "Heart rate drifting into the 60s; a little dizzy"],
      [5, "test", "ECG: complete heart block, rate 44"],
      [6, "test", "High blood sugar without diabetes: a clue to this poisoning"],
      [9, "warning", "Pressure 64, cold mottled skin: shock"],
      [14, "warning", "Lungs wet, kidneys failing, lactate rising"],
      [18, "warning", "Asystole"]
    ],
    treat: {
      name: "IV calcium and high-dose insulin with glucose to fuel the heart, plus vasopressors, whole bowel irrigation and ECMO if the heart still fails",
      short: "Antidotes",
      at: [2, 6, 12],
      default: 0,
      recover: 2 * DAY,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "IV fluids and IV calcium"],
        [0.3, "treatment", "High-dose insulin with glucose helps the heart use fuel"],
        [0.5, "treatment", "Vasopressors; pacing if the rate stays very slow"],
        [1, "treatment", "Whole bowel irrigation flushes out remaining tablets"],
        [24, "milestone", "Weaned off vasopressors and insulin"],
        [2 * DAY, "milestone", "Medically clear; mental health review"]
      ],
      stages: [[0, "Calcium, insulin and pressors supporting the heart"], [12, "Stabilizing in intensive care"], [30, "Recovering"]]
    },
    chain: [
      { label: "Extended-release tablets absorbed", at: 0 },
      { label: "Calcium entry blocked", at: 1, why: "The drug plugs calcium channels in heart, vessels and pancreas" },
      { label: "Slow, weak heart", at: 2, row: 2, why: "The pacemaker and heart muscle need calcium to fire and squeeze" },
      { label: "Vessels relax; insulin blocked", at: 2, row: 2, from: 1, why: "Vessel muscle and insulin-making cells also need calcium" },
      { label: "Shock", at: 9, row: 3, why: "Weak pump, wide vessels and a heart starved of fuel" },
      { label: "Cardiac arrest", at: 18, row: 4, why: "The heart stops conducting and pumping" }
    ]
  });

  S.define({
    id: "methanol",
    label: "Methanol poisoning",
    system: "toxic",
    region: ["eyes", "brain", "blood"],
    patient: "50-year-old who drank homemade spirits",
    keywords: ["methanol", "methyl alcohol", "moonshine", "windshield washer fluid", "toxic alcohol"],
    code: ["T51.1X1A", "Toxic effect of methanol, accidental, initial encounter"],
    where: "The liver turns it into formic acid, which damages the optic nerves and brain",
    mechanism: "Methanol itself is only mildly intoxicating. Over the next 12 to 24 hours the liver turns it into formic acid, which poisons cell energy, causing severe acidosis, blindness and brain injury.",
    facts: {
      who: "People drinking illicit or homemade spirits, windshield washer fluid or some solvents; outbreaks in clusters",
      onset: "Delayed: a quiet period of 12 to 24 hours after feeling drunk",
      symptoms: "Headache, vomiting, belly pain, then blurred 'snowstorm' vision and breathlessness",
      exam: "Fast deep breathing, dilated slow pupils, swollen optic discs",
      test: "Blood gas and osmolal gap; methanol level where available",
      sign: "A high osmolal gap early, giving way to a high anion gap acidosis and vision loss",
      treatment: "Fomepizole (or ethanol) to block the liver enzyme, bicarbonate, folic acid and hemodialysis",
      clock: "Hours: the antidote works only before the methanol is converted",
      ifDelayed: "Permanent blindness, brain damage (basal ganglia), death",
      mimics: "Plain drunkenness. The patient seems fine for hours, and by the time acid and vision loss appear, much of the damage is done."
    },
    clock: { max: 8 * DAY, log: true },
    harm: { label: "Chance of death or blindness" },
    baseline: { hr: 74, sbp: 126, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 90, sbp: 130, rr: 16, spo2: 98, temp: 36.8, harm: 2, stage: "Methanol absorbed; feels only drunk" },
      { t: 6, hr: 86, sbp: 126, rr: 16, spo2: 98, temp: 36.8, harm: 4, stage: "Liver converting methanol into formic acid" },
      { t: 18, hr: 104, sbp: 122, rr: 26, spo2: 98, temp: 36.8, harm: 20, stage: "Formic acid building; breathing fast and deep" },
      { t: 30, hr: 118, sbp: 112, rr: 32, spo2: 97, temp: 36.8, harm: 45, stage: "Snowstorm vision: acid poisoning the optic nerves" },
      { t: 48, hr: 130, sbp: 88, rr: 34, spo2: 94, temp: 36.6, harm: 72, stage: "Blind; seizures and coma" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Bicarbonate", unit: "mmol/L", at: [[0, 24], [6, 22], [18, 14], [30, 8], [48, 4], [72, 3]], after: 24, digits: 0 },
      { label: "Osmolal gap", unit: "mOsm/kg", at: [[0, 60], [6, 55], [18, 40], [30, 25], [48, 15], [72, 10]], after: 5, digits: 0 }
    ],
    events: [
      [0, "symptom", "Drank homemade spirits shared at a gathering"],
      [1, "symptom", "Feels drunk, then sleeps it off"],
      [2, "test", "Blood test: large osmolal gap with normal acid levels (the early clue)"],
      [18, "symptom", "Wakes with headache, vomiting and belly pain"],
      [20, "test", "High anion gap acidosis; methanol level confirms"],
      [30, "warning", "Blurred, foggy vision 'like being in a snowstorm'"],
      [36, "test", "Pupils dilated and slow; optic discs swollen"],
      [48, "warning", "Seizure, then coma"],
      [72, "warning", "Breathing stops"]
    ],
    treat: {
      name: "Fomepizole (or ethanol) to stop methanol becoming formic acid, sodium bicarbonate, folic acid and hemodialysis to clear methanol and acid",
      short: "Antidote",
      at: [4, 20, 36],
      default: 0,
      recover: 4 * DAY,
      keep: 0.6,
      events: [
        [0, "treatment", "Fomepizole blocks the liver enzyme that makes formic acid"],
        [0.5, "treatment", "IV bicarbonate and folic acid"],
        [2, "treatment", "Hemodialysis clears methanol and acid"],
        [12, "milestone", "Acid cleared"],
        [4 * DAY, "milestone", "Vision tested: lasting damage depends on how much acid formed"]
      ],
      stages: [[0, "Antidote blocking acid formation"], [2, "On dialysis"], [12, "Acid cleared; recovering"]]
    },
    chain: [
      { label: "Methanol swallowed", at: 0 },
      { label: "Liver makes formic acid", at: 4, why: "The same enzyme that breaks down alcohol converts methanol" },
      { label: "Severe acidosis", at: 18, why: "Formic acid builds up and blocks cell energy" },
      { label: "Optic nerves poisoned", at: 30, row: 3, why: "The optic nerve is especially sensitive to formic acid" },
      { label: "Brain injury and coma", at: 48, row: 3, from: 2, why: "Acid and energy failure damage deep brain areas" },
      { label: "Death or blindness", at: 60, row: 4, why: "Unchecked acidosis stops the heart and breathing" }
    ]
  });

  S.define({
    id: "heat-stroke",
    label: "Exertional heat stroke",
    system: "toxic",
    region: ["brain", "muscles", "whole"],
    patient: "19-year-old football player at a hot preseason practice",
    keywords: ["heat stroke", "heatstroke", "hyperthermia", "exertional heat"],
    code: ["T67.01XA", "Heatstroke and sunstroke, initial encounter"],
    where: "The whole body, cooked from the inside, with the brain hit first",
    mechanism: "Hard exercise in heat makes more heat than the body can shed. Above about 40 C, proteins and cell membranes break down, the gut leaks toxins into the blood, and organs fail one after another.",
    facts: {
      who: "Athletes, soldiers and laborers in heat; older adults in heat waves (classic heat stroke)",
      onset: "Sudden collapse during exertion",
      symptoms: "Confusion, odd behavior, collapse, seizure; skin may still be sweaty",
      exam: "Core temperature over 40 C with any brain change",
      test: "Rectal temperature; oral, ear and forehead readings are falsely low",
      sign: "High core temperature plus confusion after exertion",
      treatment: "Cool first, transport second: cold-water immersion on site until core temperature is about 39 C",
      clock: "Minutes: survival is near certain if cooled within 30 minutes",
      ifDelayed: "Brain damage, muscle breakdown, liver and kidney failure, clotting failure, death",
      mimics: "Exhaustion, dehydration or a seizure disorder. A falsely low oral or forehead temperature, and waiting for an ambulance instead of cooling, waste the critical minutes."
    },
    clock: { max: 5 * DAY, log: true },
    harm: { label: "Chance of death or lasting organ damage" },
    baseline: { hr: 62, sbp: 122, rr: 14, spo2: 99, temp: 37.0 },
    course: [
      { t: 0, hr: 160, sbp: 118, rr: 28, spo2: 97, temp: 40.6, harm: 5, stage: "Core temperature passes 40 C; collapses on the field" },
      { t: 0.25, hr: 168, sbp: 104, rr: 30, spo2: 97, temp: 41.2, harm: 15, stage: "Confused and combative; skin hot" },
      { t: 0.75, hr: 172, sbp: 90, rr: 34, spo2: 95, temp: 41.8, harm: 35, stage: "Cells cooking; muscle breaking down" },
      { t: 2, hr: 165, sbp: 74, rr: 36, spo2: 92, temp: 42.2, harm: 60, stage: "Seizures; liver and kidneys injured" },
      { t: 6, hr: 150, sbp: 60, rr: 38, spo2: 86, temp: 42.4, harm: 82, stage: "Clotting failure (DIC) and shock" },
      { t: 12, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 41.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "CK", unit: "IU/L", at: [[0, 500], [0.75, 1500], [2, 5000], [6, 20000], [12, 40000]], after: 300, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 4], [0.75, 6], [2, 8], [6, 12], [12, 15]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Collapses during a hot, humid preseason practice"],
      [0.1, "test", "Rectal temperature 40.6 C; confused and slurring"],
      [0.15, "warning", "Forehead thermometer reads falsely low"],
      [0.5, "warning", "Combative, then seizes"],
      [1, "warning", "Pressure falling; breathing fast"],
      [2, "test", "CK, liver enzymes and creatinine climbing"],
      [6, "warning", "Bleeding from needle sites: clotting has failed"],
      [12, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Cool first, transport second: whole-body cold-water immersion on site until core temperature reaches about 39 C, then hospital care",
      short: "Cooling",
      at: [0.25, 1, 3],
      default: 0,
      recover: 3 * DAY,
      keep: 0.25,
      events: [
        [0, "treatment", "Into a tub of ice water up to the neck; rectal temperature watched"],
        [0.3, "milestone", "Core temperature down to about 39 C; out of the water"],
        [0.5, "treatment", "IV fluids, then transfer to hospital"],
        [24, "test", "Liver, kidney and clotting tests checked for delayed injury"],
        [3 * DAY, "milestone", "Home; gradual, supervised return to play"]
      ],
      stages: [[0, "Ice-water immersion"], [0.3, "Cooled; monitored for organ injury"], [2 * DAY, "Recovering"]]
    },
    chain: [
      { label: "Hard work in heat", at: 0 },
      { label: "Core temperature over 40 C", at: 0, why: "Muscles make heat faster than sweat can remove it" },
      { label: "Brain dysfunction", at: 0.1, why: "Brain cells are the most heat sensitive" },
      { label: "Cells and muscle break down", at: 0.75, row: 3, from: 1, why: "Heat damages proteins and cell membranes" },
      { label: "Gut leaks, clotting fails", at: 2, row: 4, why: "Heat injures gut lining and clotting system" },
      { label: "Multi-organ failure", at: 6, row: 5, why: "Shock, clotting failure and muscle breakdown together" }
    ]
  });

  S.define({
    id: "accidental-hypothermia",
    label: "Accidental hypothermia",
    system: "toxic",
    region: ["heart", "brain", "whole"],
    patient: "65-year-old found outdoors on a freezing night after drinking",
    keywords: ["hypothermia", "cold exposure", "frozen", "osborn"],
    code: ["T68.XXXA", "Hypothermia, initial encounter"],
    where: "The whole body, with the heart's rhythm most at risk as it cools",
    mechanism: "The body loses heat faster than it can make it. As the core cools below 32 C, shivering stops, the brain slows, and the cold heart becomes irritable until it fibrillates.",
    facts: {
      who: "Older adults, people who are drunk, homeless, lost or immersed in cold water",
      onset: "Over hours of exposure",
      symptoms: "Shivering, clumsiness, slurred speech, then drowsiness and coma",
      exam: "Cold skin, slow pulse and breathing, fixed pupils possible even when survivable",
      test: "Core temperature with a low-reading rectal, bladder or esophageal probe; ECG",
      sign: "Shivering stops below about 32 C; ECG J (Osborn) waves",
      treatment: "Gentle handling, active external rewarming, warmed fluids; ECMO or bypass rewarming if the heart is unstable or stopped",
      clock: "Hours: survival is possible even after cardiac arrest if rewarmed",
      ifDelayed: "Ventricular fibrillation, cardiac arrest, death",
      mimics: "Drunkenness, stroke or death itself. 'No one is dead until warm and dead', and a standard thermometer that cannot read low hides how cold the patient is."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 132, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 110, sbp: 140, rr: 22, spo2: 97, temp: 35.0, harm: 2, stage: "Losing heat faster than making it; shivering hard", ecg: "tachy" },
      { t: 1, hr: 80, sbp: 128, rr: 16, spo2: 96, temp: 33.0, harm: 8, stage: "Clumsy, slurred and apathetic" },
      { t: 3, hr: 52, sbp: 104, rr: 10, spo2: 93, temp: 30.5, harm: 25, stage: "Shivering stops; drowsy, heart irregular", ecg: "af" },
      { t: 5, hr: 36, sbp: 76, rr: 6, spo2: 85, temp: 28.0, harm: 50, stage: "Unconscious; cold heart very irritable", ecg: "brady" },
      { t: 7, hr: 24, sbp: 52, rr: 3, spo2: 75, temp: 25.5, harm: 75, stage: "Barely detectable pulse and breathing" },
      { t: 8, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 24.5, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.5], [3, 2.0], [5, 3.5], [7, 5.5], [8, 7]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fell asleep outdoors after drinking on a freezing night"],
      [1, "symptom", "Shivering, clumsy hands, slurred speech"],
      [3, "warning", "Shivering stops: the body has lost its main way to make heat"],
      [3.5, "test", "Low-reading rectal probe: core temperature 30 C"],
      [4, "test", "ECG: slow, irregular rhythm with J (Osborn) waves"],
      [5, "warning", "Unconscious; rough handling could trigger a fatal rhythm"],
      [7, "warning", "Pulse and breathing hard to find: check for a full minute"],
      [8, "warning", "Ventricular fibrillation"]
    ],
    treat: {
      name: "Gentle handling, keep flat, active external rewarming with forced warm air and warmed IV fluids, and ECMO rewarming if the heart is unstable",
      short: "Rewarming",
      at: [1, 4, 7],
      default: 0,
      recover: 24,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "Moved gently and kept flat; wet clothes cut off"],
        [0.2, "treatment", "Forced warm-air blanket and warmed IV fluids"],
        [0.5, "treatment", "If the rhythm is unstable: ECMO rewarming at a specialist center"],
        [4, "milestone", "Core temperature above 35 C"],
        [24, "milestone", "Awake; heart rhythm normal"]
      ],
      stages: [[0, "Rewarming gently"], [4, "Core temperature recovering"], [12, "Warm and stable"]]
    },
    chain: [
      { label: "Cold exposure, alcohol", at: 0 },
      { label: "Heat lost faster than made", at: 0.1, why: "Alcohol widens skin vessels and dulls the urge to find warmth" },
      { label: "Shivering stops", at: 3, why: "Below about 32 C the body can no longer shiver" },
      { label: "Brain and heart slow", at: 3.5, why: "Cold slows every chemical reaction" },
      { label: "Irritable cold heart", at: 5, why: "Cold heart muscle conducts unevenly" },
      { label: "Ventricular fibrillation", at: 8, why: "Small triggers set off a chaotic rhythm" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
