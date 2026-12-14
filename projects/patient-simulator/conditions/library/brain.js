/*
 * Condition library: brain and nerves.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "ischemic-stroke",
    label: "Ischemic stroke (large vessel occlusion)",
    system: "brain",
    region: ["brain"],
    patient: "68-year-old man with atrial fibrillation, not on a blood thinner",
    keywords: ["stroke", "ischemic stroke", "large vessel occlusion", "lvo", "middle cerebral artery", "mca", "thrombectomy", "facial droop"],
    code: ["I63.512", "Cerebral infarction due to unspecified occlusion or stenosis of left middle cerebral artery"],
    where: "Left middle cerebral artery, the main supply to the side of the brain that controls speech and the right side of the body",
    mechanism: "A clot thrown from the fibrillating heart lodges in the middle cerebral artery. A core of brain dies within minutes; the larger rim around it (the penumbra) lives on side branches for a few hours, then dies too unless flow returns.",
    facts: {
      who: "Older adults with atrial fibrillation, high blood pressure, diabetes or smoking",
      onset: "Sudden, at a moment the patient or a witness can name (last known well)",
      symptoms: "Face droops on one side, arm and leg weak, speech garbled or lost",
      exam: "Right face, arm and leg weak, cannot speak or understand (aphasia), eyes pulled to the left",
      test: "CT to rule out bleeding, then CT angiogram to find the blocked artery",
      sign: "Abrupt cutoff of the middle cerebral artery on CT angiogram",
      treatment: "Clot-busting drug if within 4.5 hours, and clot removal through a catheter (thrombectomy) for a large artery blockage",
      clock: "Minutes: roughly 2 million brain cells die every minute the artery stays blocked",
      ifDelayed: "Permanent paralysis, loss of speech, brain swelling that can be fatal",
      mimics: "Low blood sugar, a seizure with weakness afterward, or migraine. A fingerstick glucose takes seconds and must come first."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Brain tissue lost" },
    baseline: { hr: 76, sbp: 138, rr: 15, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 186, rr: 18, spo2: 97, temp: 36.8, harm: 3, stage: "Clot blocks the artery; the core starts to die", ecg: "af" },
      { t: 0.5, hr: 90, sbp: 184, rr: 18, spo2: 96, temp: 36.8, harm: 12, stage: "Penumbra alive on side branches, but failing" },
      { t: 2, hr: 88, sbp: 180, rr: 18, spo2: 96, temp: 36.9, harm: 30, stage: "Dead core growing into the penumbra" },
      { t: 6, hr: 86, sbp: 176, rr: 18, spo2: 95, temp: 37.1, harm: 55, stage: "Most of the territory at risk now lost" },
      { t: 24, hr: 84, sbp: 170, rr: 20, spo2: 94, temp: 37.6, harm: 85, stage: "Infarct nearly complete; swelling begins" },
      { t: 72, hr: 70, sbp: 178, rr: 16, spo2: 94, temp: 37.8, harm: 96, stage: "Brain swelling at its peak; very drowsy" },
      { t: 7 * DAY, hr: 80, sbp: 150, rr: 16, spo2: 95, temp: 37.2, harm: 98, stage: "Survives with paralysis and lost speech" }
    ],
    markers: [
      { label: "Glucose", unit: "mg/dL", at: [[0, 142], [24, 168], [72, 155], [7 * DAY, 130]], after: 115, digits: 0 }
    ],
    events: [
      [0, "symptom", "Right face droops, right arm drops, words come out garbled"],
      [0.3, "test", "Fingerstick glucose 142: low sugar ruled out"],
      [0.5, "test", "CT head: no bleeding, brain still looks normal"],
      [0.7, "test", "CT angiogram: clot blocking the left middle cerebral artery (M1)"],
      [6, "warning", "Repeat scan: large area of dead brain now visible"],
      [48, "warning", "Brain swelling pushes on the midline; harder to rouse"],
      [72, "warning", "Swelling peaks; at risk of herniation"],
      [7 * DAY, "milestone", "Survives with right-sided paralysis and loss of language"]
    ],
    treat: {
      name: "Clot removal through a catheter (mechanical thrombectomy), with a clot-busting drug first if within 4.5 hours of onset",
      short: "Clot removal",
      at: [2, 6, 18],
      default: 0,
      recover: 3 * DAY,
      keep: 0.9,
      ecg: "af",
      events: [
        [-0.3, "treatment", "Straight from scanner to the angiography suite"],
        [0, "treatment", "Catheter from the groin pulls the clot out of the artery"],
        [0.1, "milestone", "Blood flow restored to the whole territory"],
        [24, "test", "Repeat scan: damage limited to what died before the clot came out"],
        [3 * DAY, "milestone", "Rehab starts; blood thinner to stop the next clot from the heart"]
      ],
      stages: [[0, "Clot removed; flow restored"], [1, "Saved brain recovering in the stroke unit"], [2 * DAY, "Rehab; deficits match tissue lost before flow returned"]]
    },
    chain: [
      { label: "Clot forms in fibrillating heart", at: 0 },
      { label: "Middle cerebral artery blocked", at: 0, why: "The clot travels up the carotid into the brain" },
      { label: "Core of brain dies", at: 0.02, why: "No blood flow: cells run out of energy in minutes" },
      { label: "Penumbra dies hour by hour", at: 1, why: "Side branches cannot keep the rim alive for long" },
      { label: "Brain swelling", at: 24, why: "Dead tissue soaks up water" },
      { label: "Lasting paralysis and aphasia", at: 24, why: "Dead brain does not grow back" }
    ]
  });

  S.define({
    id: "intracerebral-hemorrhage",
    label: "Intracerebral hemorrhage",
    system: "brain",
    region: ["brain"],
    patient: "72-year-old woman with high blood pressure, on warfarin",
    keywords: ["intracerebral hemorrhage", "brain bleed", "hemorrhagic stroke", "ich", "hematoma expansion"],
    code: ["I61.9", "Nontraumatic intracerebral hemorrhage, unspecified"],
    where: "Deep right side of the brain (basal ganglia), where small arteries are worn by years of high pressure",
    mechanism: "A small artery weakened by high blood pressure bursts and blood pools inside the brain. On a blood thinner the bleed keeps growing for hours, then swelling around it raises pressure inside the skull.",
    facts: {
      who: "Older adults with high blood pressure, especially on blood thinners",
      onset: "Sudden, often worsening over the first hours",
      symptoms: "Sudden weakness on one side, headache, vomiting, growing drowsiness",
      exam: "Very high blood pressure, left-sided weakness, falling level of consciousness",
      test: "CT head without contrast shows the blood at once",
      sign: "Bright white blood in the brain on CT; a spot sign on CT angiogram predicts growth",
      treatment: "Reverse the blood thinner, lower systolic pressure toward 140, and surgery for selected large or cerebellar bleeds",
      clock: "Hours: most bleed growth happens in the first 3 to 6 hours",
      ifDelayed: "Bleed doubles, swelling, brain herniation, death",
      mimics: "Ischemic stroke. They look identical at the bedside; a clot-busting drug given before the CT turns a bleed catastrophic."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Brain injury from the bleed" },
    baseline: { hr: 74, sbp: 140, rr: 15, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 205, rr: 18, spo2: 97, temp: 36.8, harm: 15, stage: "Artery bursts; blood pools in the deep brain" },
      { t: 1, hr: 90, sbp: 210, rr: 18, spo2: 96, temp: 36.8, harm: 25, stage: "Bleed still growing on the blood thinner" },
      { t: 4, hr: 84, sbp: 215, rr: 16, spo2: 95, temp: 37.0, harm: 45, stage: "Bleed has grown by half; drowsy and weaker" },
      { t: 12, hr: 70, sbp: 220, rr: 14, spo2: 94, temp: 37.4, harm: 65, stage: "Swelling around the clot; hard to rouse" },
      { t: 24, hr: 56, sbp: 228, rr: 10, spo2: 91, temp: 38.0, harm: 82, stage: "Brain shifting: slow pulse, high pressure (Cushing)" },
      { t: 36, hr: 46, sbp: 150, rr: 6, spo2: 80, temp: 38.3, harm: 94, stage: "Brainstem compressed; breathing failing" },
      { t: 48, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Herniation; circulation has stopped" }
    ],
    markers: [
      { label: "INR", unit: "", at: [[0, 3.2], [48, 3.4]], after: 1.2, digits: 1 },
      { label: "Bleed volume", unit: "mL", at: [[0, 20], [1, 26], [4, 34], [12, 40], [24, 44]], digits: 0 }
    ],
    events: [
      [0, "symptom", "Sudden left arm and leg weakness, headache and vomiting"],
      [0.3, "test", "Blood pressure 205 systolic"],
      [0.5, "test", "CT head: 20 mL bleed in the right basal ganglia"],
      [0.6, "test", "INR 3.2 on warfarin: blood is not clotting"],
      [4, "warning", "Repeat CT: bleed has grown to 34 mL (hematoma expansion)"],
      [12, "warning", "Only opens eyes to pain"],
      [24, "warning", "Slow pulse, very high pressure, irregular breathing (Cushing)"],
      [36, "warning", "Right pupil large and fixed: brain herniating"],
      [48, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Reverse the blood thinner with clotting factor concentrate (PCC) and vitamin K, and lower systolic pressure toward 140, with surgery if the bleed is large",
      short: "Reversal",
      at: [1, 6, 18],
      default: 0,
      recover: 5 * DAY,
      keep: 0.85,
      events: [
        [0, "treatment", "Clotting factor concentrate and vitamin K reverse the warfarin"],
        [0.2, "treatment", "IV drip brings systolic pressure down toward 140"],
        [6, "test", "Repeat CT: bleed has stopped growing"],
        [3 * DAY, "milestone", "Swelling peaks and settles in the neuro ICU"],
        [5 * DAY, "milestone", "To rehab; weakness from the bleed already done remains"]
      ],
      stages: [[0, "Thinner reversed, pressure coming down"], [6, "Bleed stable; watched in the neuro ICU"], [3 * DAY, "Swelling easing; rehab begins"]]
    },
    chain: [
      { label: "Small artery worn by high pressure", at: 0 },
      { label: "Artery bursts into the brain", at: 0, why: "Pressure finally breaks the weakened wall" },
      { label: "Bleed keeps growing", at: 0.5, why: "Warfarin stops the blood from clotting" },
      { label: "Swelling raises skull pressure", at: 12, why: "Blood and swollen tissue fill a closed box" },
      { label: "Brain herniates", at: 24, why: "Pressure pushes brain through the skull's openings" },
      { label: "Death", at: 48, why: "The brainstem stops breathing and circulation" }
    ]
  });

  S.define({
    id: "subarachnoid-hemorrhage",
    label: "Subarachnoid hemorrhage",
    system: "brain",
    region: ["brain", "arteries"],
    patient: "52-year-old woman who smokes, with high blood pressure",
    keywords: ["subarachnoid hemorrhage", "sah", "aneurysm", "thunderclap headache", "worst headache"],
    code: ["I60.9", "Nontraumatic subarachnoid hemorrhage, unspecified"],
    where: "An aneurysm on the anterior communicating artery at the base of the brain",
    mechanism: "A berry-shaped bulge in an artery at the base of the brain bursts, spraying blood over the brain's surface. A fragile clot plugs the hole; until the aneurysm is sealed it can bleed again, and the second bleed is often fatal.",
    facts: {
      who: "Adults 40 to 60, more often women, smokers, high blood pressure, family history",
      onset: "Thunderclap: the worst headache of life, peaking within a minute",
      symptoms: "Explosive headache, vomiting, stiff neck, brief collapse",
      exam: "Stiff neck, may be fully alert; sometimes a drooping eyelid from a third nerve palsy",
      test: "CT head (nearly always positive in the first 6 hours); if a later CT is negative, lumbar puncture for blood breakdown (xanthochromia); CT angiogram finds the aneurysm",
      sign: "Blood filling the spaces around the base of the brain on CT",
      treatment: "Seal the aneurysm within 24 hours by coiling through a catheter or surgical clipping, with nimodipine",
      clock: "Hours: the risk of a second bleed is highest in the first day",
      ifDelayed: "Rebleed, hydrocephalus, vasospasm stroke in days 3 to 14, death",
      mimics: "Migraine. Sent home with painkillers, the patient may rebleed before coming back. A small warning leak (sentinel headache) is the one to catch."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 132, rr: 15, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 98, sbp: 178, rr: 20, spo2: 98, temp: 36.9, harm: 10, stage: "Aneurysm bursts; blood over the brain surface" },
      { t: 1, hr: 92, sbp: 170, rr: 18, spo2: 98, temp: 37.0, harm: 12, stage: "Fragile clot plugs the hole; awake, headache" },
      { t: 6, hr: 90, sbp: 168, rr: 18, spo2: 97, temp: 37.6, harm: 16, stage: "Blood irritating the lining of the brain" },
      { t: 24, hr: 86, sbp: 165, rr: 16, spo2: 96, temp: 37.8, harm: 24, stage: "Fluid backing up (hydrocephalus); drowsier" },
      { t: 40, hr: 54, sbp: 210, rr: 8, spo2: 86, temp: 38.0, harm: 75, stage: "Aneurysm bleeds again; coma" },
      { t: 44, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.5, harm: 100, stage: "Brain herniates; circulation has stopped" }
    ],
    markers: [
      { label: "Troponin (high sensitivity)", unit: "ng/L", at: [[0, 6], [6, 40], [24, 70], [40, 300]], after: 8, digits: 0 }
    ],
    events: [
      [0, "symptom", "Worst headache of her life, peaking within a minute, during exercise"],
      [0.2, "symptom", "Vomits, neck stiff, light hurts her eyes"],
      [1, "test", "CT head: blood in the spaces around the base of the brain"],
      [1.5, "test", "CT angiogram: 7 mm aneurysm on the anterior communicating artery"],
      [6, "test", "ECG T wave changes and raised troponin: the stressed heart, not a heart attack"],
      [24, "warning", "Drowsier: blood clogging the brain's fluid drains (hydrocephalus)"],
      [40, "warning", "Sudden worse headache, then coma: the aneurysm bleeds again"],
      [44, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Seal the aneurysm by coiling through a catheter or surgical clipping, with nimodipine to protect against vasospasm and a drain if fluid backs up",
      short: "Coiling",
      at: [3, 12, 30],
      default: 0,
      recover: 14 * DAY,
      keep: 0.3,
      events: [
        [-0.5, "treatment", "Blood pressure lowered; nimodipine started"],
        [0, "treatment", "Aneurysm packed with platinum coils through a catheter"],
        [3 * DAY, "warning", "Daily Doppler scans watch for vasospasm"],
        [7 * DAY, "milestone", "Through the worst of the vasospasm window without a stroke"],
        [14 * DAY, "milestone", "Home; headaches easing"]
      ],
      stages: [[0, "Aneurysm sealed; rebleed prevented"], [3 * DAY, "Watching for vasospasm in the neuro ICU"], [10 * DAY, "Spasm window passing; recovering"]]
    },
    chain: [
      { label: "Weak bulge in an artery wall", at: 0 },
      { label: "Aneurysm bursts", at: 0, why: "Pressure stretches the thin wall until it tears" },
      { label: "Blood around the brain", at: 0.01, why: "Arterial blood sprays into the fluid spaces" },
      { label: "Fluid drains clogged", at: 24, why: "Blood blocks the channels that drain brain fluid" },
      { label: "Second bleed", at: 40, row: 3, from: 1, why: "The fragile clot over the unsealed aneurysm breaks down" },
      { label: "Coma and death", at: 44, row: 4, why: "A second burst floods the brain under high pressure" }
    ]
  });

  S.define({
    id: "bacterial-meningitis",
    label: "Bacterial meningitis",
    system: "brain",
    region: ["brain", "spine", "blood"],
    patient: "19-year-old college student living in a dorm",
    keywords: ["meningitis", "bacterial meningitis", "meningococcal", "stiff neck", "purpura", "non-blanching rash"],
    code: ["A39.0", "Meningococcal meningitis"],
    where: "The membranes around the brain and spinal cord, and the bloodstream",
    mechanism: "Meningococcus bacteria pass from the throat into the blood and the fluid around the brain. Inflammation swells the brain, and the same bacteria in the blood cause septic shock and clotting failure.",
    facts: {
      who: "Teens and young adults in close quarters, infants, older adults, people without a spleen",
      onset: "Hours: flu-like illness turning severe the same day",
      symptoms: "Fever, severe headache, stiff neck, vomiting, light hurts the eyes, confusion",
      exam: "Stiff neck, purple spots that do not fade when pressed (purpura), cold hands",
      test: "Blood cultures, then lumbar puncture: cloudy fluid, many white cells, low glucose",
      sign: "Non-blanching purple rash with fever",
      treatment: "IV antibiotics (ceftriaxone plus vancomycin) and dexamethasone at once, before any scan or lumbar puncture",
      clock: "Hours: a well teenager in the morning can be in shock by night",
      ifDelayed: "Septic shock, brain swelling, deafness, limb loss, death",
      mimics: "Flu or a viral illness. Sent home, the patient can be in shock within hours; waiting for a CT or lumbar puncture before antibiotics costs time."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 118, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 105, sbp: 122, rr: 20, spo2: 98, temp: 38.9, harm: 3, stage: "Bacteria in the blood; fever and headache" },
      { t: 4, hr: 118, sbp: 115, rr: 22, spo2: 98, temp: 39.6, harm: 10, stage: "Membranes around the brain inflamed" },
      { t: 8, hr: 128, sbp: 100, rr: 24, spo2: 97, temp: 40.0, harm: 25, stage: "Confused; purple rash spreading" },
      { t: 14, hr: 140, sbp: 80, rr: 30, spo2: 93, temp: 39.5, harm: 45, stage: "Septic shock: vessels leaking and clotting" },
      { t: 20, hr: 150, sbp: 62, rr: 36, spo2: 86, temp: 38.5, harm: 72, stage: "Brain swelling, seizures, coma" },
      { t: 28, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [8, 2.6], [14, 5.0], [20, 9.0], [28, 14]], after: 1.0, digits: 1 },
      { label: "Platelets", unit: "x10^9/L", at: [[0, 230], [8, 180], [14, 90], [20, 40]], after: 250, digits: 0 }
    ],
    events: [
      [0, "symptom", "Fever and a severe headache; feels like flu"],
      [3, "symptom", "Stiff neck, vomiting, light hurts the eyes"],
      [6, "warning", "Confused; purple spots that do not fade under a pressed glass"],
      [7, "test", "Lumbar puncture: cloudy fluid, high white cells, low glucose"],
      [8, "test", "Gram stain: gram-negative diplococci (meningococcus)"],
      [14, "warning", "Septic shock: cold hands, low blood pressure"],
      [20, "warning", "Seizures and coma; bleeding from drip sites (DIC)"],
      [28, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "IV ceftriaxone plus vancomycin with dexamethasone, given at once without waiting for a scan or lumbar puncture, and fluids for shock",
      short: "Antibiotics",
      at: [1, 6, 12],
      default: 0,
      recover: 7 * DAY,
      keep: 0.25,
      events: [
        [-0.2, "test", "Blood cultures drawn first, in minutes"],
        [0, "treatment", "IV antibiotics, with dexamethasone just before or with the first dose"],
        [1, "treatment", "IV fluids; close contacts offered preventive antibiotics"],
        [12, "test", "Blood culture grows meningococcus, sensitive to ceftriaxone"],
        [2 * DAY, "milestone", "Fever settling; alert and talking"],
        [7 * DAY, "milestone", "Antibiotic course done; hearing test before going home"]
      ],
      stages: [[0, "Antibiotics killing the bacteria"], [12, "Shock easing in intensive care"], [2 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Bacteria living in the throat", at: 0 },
      { label: "Bacteria in the bloodstream", at: 0, why: "They cross the throat lining" },
      { label: "Membranes around the brain inflamed", at: 3, why: "Bacteria cross into the spinal fluid" },
      { label: "Brain swelling", at: 14, why: "Inflammation leaks fluid into the brain" },
      { label: "Septic shock and clotting failure", at: 14, row: 3, from: 1, why: "Bacterial toxins open and clog blood vessels" },
      { label: "Death", at: 28, row: 4, why: "Swollen brain and failing circulation" }
    ]
  });

  S.define({
    id: "epidural-hematoma",
    label: "Epidural hematoma",
    system: "brain",
    region: ["brain"],
    patient: "22-year-old man struck on the side of the head",
    sex: "m",
    keywords: ["epidural hematoma", "extradural", "lucid interval", "middle meningeal artery", "head injury"],
    code: ["S06.4X1A", "Epidural hemorrhage with loss of consciousness of 30 minutes or less, initial encounter"],
    where: "Between the skull and its tough lining (dura), over the right temple",
    mechanism: "A fracture of the thin temple bone tears the middle meningeal artery. Arterial blood peels the dura off the skull and the clot grows fast, pressing the brain until it herniates.",
    facts: {
      who: "Young adults after a blow to the side of the head: falls, assaults, sports",
      onset: "Knocked out briefly, then wakes and seems fine (lucid interval), then crashes within hours",
      symptoms: "Worsening headache, vomiting, drowsiness after a period of feeling normal",
      exam: "Falling consciousness, one pupil large on the side of the bleed, weakness on the other side",
      test: "CT head without contrast",
      sign: "Lens-shaped (biconvex) bright clot that does not cross skull suture lines",
      treatment: "Emergency craniotomy to drain the clot and seal the artery",
      clock: "Hours: arterial bleeding can kill within a few hours of the lucid interval ending",
      ifDelayed: "Brain herniation, permanent brain damage, death",
      mimics: "A simple concussion or being drunk. The lucid interval sends people home shortly before they collapse."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 124, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 136, rr: 18, spo2: 98, temp: 36.8, harm: 2, stage: "Skull cracks; artery tears; knocked out" },
      { t: 0.5, hr: 84, sbp: 130, rr: 16, spo2: 98, temp: 36.8, harm: 5, stage: "Awake and talking: the lucid interval" },
      { t: 2, hr: 80, sbp: 140, rr: 16, spo2: 98, temp: 36.8, harm: 15, stage: "Clot growing; headache and vomiting" },
      { t: 3.5, hr: 66, sbp: 160, rr: 14, spo2: 96, temp: 36.9, harm: 35, stage: "Drowsy and confused; left side weak" },
      { t: 4.5, hr: 52, sbp: 190, rr: 9, spo2: 92, temp: 37.0, harm: 65, stage: "Right pupil blown: brain herniating" },
      { t: 5.5, hr: 44, sbp: 210, rr: 6, spo2: 80, temp: 37.0, harm: 88, stage: "Brainstem crushed: slow pulse, gasping" },
      { t: 6.5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.8, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Glasgow coma score", unit: "", at: [[0, 12], [0.5, 15], [2, 14], [3.5, 10], [4.5, 6], [5.5, 4], [6.5, 3]], after: 15, digits: 0 }
    ],
    events: [
      [0, "symptom", "Struck on the right temple; knocked out for about a minute"],
      [0.3, "symptom", "Wakes, talks normally and wants to go home (lucid interval)"],
      [1, "test", "CT head: lens-shaped clot over the right temple and a skull fracture"],
      [2, "symptom", "Headache worsening; vomiting"],
      [3.5, "warning", "Drowsy and confused; left arm weaker"],
      [4.5, "warning", "Right pupil large and fixed: brain herniating"],
      [5.5, "warning", "Slow pulse, high pressure, irregular breathing (Cushing)"],
      [6.5, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Emergency craniotomy to drain the clot and seal the torn artery",
      short: "Surgery",
      at: [1, 3.5, 5],
      default: 0,
      recover: 4 * DAY,
      keep: 0.3,
      events: [
        [-0.3, "treatment", "Breathing tube, head raised, hypertonic saline to buy time"],
        [0, "treatment", "Craniotomy: clot removed, middle meningeal artery sealed"],
        [6, "milestone", "Waking up in intensive care"],
        [3 * DAY, "milestone", "Up and walking; the earlier the surgery, the fuller the recovery"]
      ],
      stages: [[0, "In surgery: clot out, pressure off the brain"], [6, "Waking in intensive care"], [2 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Blow to the temple", at: 0 },
      { label: "Middle meningeal artery torn", at: 0, why: "The fracture line cuts across the artery" },
      { label: "Clot peels dura off the skull", at: 0.2, why: "Arterial pressure pumps blood between bone and dura" },
      { label: "Brain squeezed and shifted", at: 3, why: "The growing clot takes up room in a closed skull" },
      { label: "Brain herniates", at: 4.5, why: "The temporal lobe is forced down onto the brainstem" },
      { label: "Death", at: 6.5, why: "The crushed brainstem stops breathing" }
    ]
  });

  S.define({
    id: "subdural-hematoma",
    label: "Acute subdural hematoma",
    system: "brain",
    region: ["brain"],
    patient: "78-year-old woman on apixaban who fell at home",
    keywords: ["subdural hematoma", "subdural", "fall on blood thinner", "head injury elderly"],
    code: ["S06.5X0A", "Traumatic subdural hemorrhage without loss of consciousness, initial encounter"],
    where: "Between the dura and the brain surface, spreading over the right side of the brain",
    mechanism: "A minor fall tears small veins bridging from the brain to the dura. Venous blood seeps out slowly, and on a blood thinner it keeps seeping, so the clot grows over hours before the shrunken older brain runs out of room.",
    facts: {
      who: "Older adults on blood thinners or antiplatelet drugs, people with frequent falls or heavy drinking",
      onset: "Hours after a fall that seemed minor, often with no loss of consciousness",
      symptoms: "Headache, confusion, sleepiness, new weakness on one side",
      exam: "Slowly falling consciousness, weakness opposite the bleed, later a large pupil",
      test: "CT head without contrast, for every older adult on a blood thinner who hits their head",
      sign: "Crescent-shaped bright clot that follows the curve of the skull and crosses suture lines",
      treatment: "Reverse the blood thinner, then surgery to remove the clot (craniotomy)",
      clock: "Hours: slower than an epidural bleed, but the thinner keeps it growing",
      ifDelayed: "Brain herniation, permanent disability, death",
      mimics: "Dementia, a urine infection or a small stroke. Blaming new confusion on age delays the scan."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 138, rr: 16, spo2: 96, temp: 36.7 },
    course: [
      { t: 0, hr: 82, sbp: 150, rr: 16, spo2: 96, temp: 36.7, harm: 3, stage: "Bridging veins tear in the fall" },
      { t: 2, hr: 80, sbp: 152, rr: 16, spo2: 96, temp: 36.7, harm: 8, stage: "Blood seeping; still seems herself" },
      { t: 6, hr: 78, sbp: 160, rr: 16, spo2: 95, temp: 36.8, harm: 20, stage: "Confused and sleepy as the clot grows" },
      { t: 12, hr: 72, sbp: 170, rr: 15, spo2: 94, temp: 37.0, harm: 38, stage: "Left side weak; brain pushed sideways" },
      { t: 20, hr: 60, sbp: 190, rr: 12, spo2: 92, temp: 37.4, harm: 65, stage: "Right pupil enlarging: herniation starting" },
      { t: 28, hr: 48, sbp: 205, rr: 7, spo2: 82, temp: 37.6, harm: 88, stage: "Slow pulse, high pressure, gasping breaths" },
      { t: 34, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Glasgow coma score", unit: "", at: [[0, 15], [6, 14], [12, 12], [20, 8], [28, 4], [34, 3]], after: 14, digits: 0 }
    ],
    events: [
      [0, "symptom", "Trips on a rug and hits her head; never knocked out"],
      [1, "symptom", "Says she feels fine; family not worried"],
      [4, "symptom", "Headache; asking the same questions over and over"],
      [6, "test", "CT head: crescent-shaped bleed over the right side of the brain"],
      [12, "warning", "Left arm and leg weaker; very hard to keep awake"],
      [20, "warning", "Right pupil enlarging: brain shifting under pressure"],
      [28, "warning", "Slow pulse, high pressure, irregular breathing (Cushing)"],
      [34, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Reverse the blood thinner with its antidote or clotting factor concentrate, then craniotomy to remove the clot",
      short: "Surgery",
      at: [3, 10, 22],
      default: 0,
      recover: 7 * DAY,
      keep: 0.35,
      events: [
        [-1, "treatment", "Blood thinner reversed with a specific antidote or clotting factor concentrate"],
        [0, "treatment", "Craniotomy: clot washed out, pressure on the brain relieved"],
        [2 * DAY, "milestone", "More alert; weakness improving"],
        [7 * DAY, "milestone", "To rehab; restarting the blood thinner weighed against stroke risk"]
      ],
      stages: [[0, "In surgery: clot removed"], [12, "Recovering in intensive care"], [3 * DAY, "On the ward, regaining strength"]]
    },
    chain: [
      { label: "Fall with a knock to the head", at: 0 },
      { label: "Bridging veins tear", at: 0, why: "A shrunken older brain moves more inside the skull, stretching the veins" },
      { label: "Clot keeps growing", at: 1, why: "The blood thinner stops the seep from sealing" },
      { label: "Brain squeezed and shifted", at: 6, why: "The spare room in the skull fills up" },
      { label: "Brain herniates", at: 20, why: "Pressure forces brain onto the brainstem" },
      { label: "Death", at: 34, why: "The brainstem stops breathing" }
    ]
  });

  S.define({
    id: "status-epilepticus",
    label: "Status epilepticus",
    system: "brain",
    region: ["brain", "muscles"],
    patient: "35-year-old man with epilepsy who ran out of his medicine",
    sex: "m",
    keywords: ["status epilepticus", "seizure", "seizure won't stop", "convulsion", "fit"],
    code: ["G40.901", "Epilepsy, unspecified, not intractable, with status epilepticus"],
    where: "Both halves of the brain, firing together without stopping",
    mechanism: "The brain's braking system fails and a seizure keeps itself going. The longer it runs, the more the brain pulls its drug targets (GABA receptors) inside the cells, so medicines work less, while overworked neurons and muscles burn out.",
    facts: {
      who: "People with epilepsy who miss medicine, alcohol withdrawal, brain injury or infection, low sodium or sugar",
      onset: "A seizure lasting more than 5 minutes, or seizures back to back without waking",
      symptoms: "Stiffening and rhythmic jerking of all limbs, no response, tongue bitten, incontinence",
      exam: "Unresponsive, eyes deviated, low oxygen; later only subtle twitching while the brain still seizes",
      test: "Fingerstick glucose first; EEG to prove seizures have stopped once jerking ends",
      sign: "Seizure still running at 5 minutes",
      treatment: "Benzodiazepine (midazolam or lorazepam) at 5 minutes, then a second IV drug (levetiracetam, fosphenytoin or valproate), then anesthesia",
      clock: "Minutes: brain injury starts around 30 minutes and drugs work less every minute",
      ifDelayed: "Drug-resistant seizures, brain damage, muscle breakdown, kidney failure, death",
      mimics: "A seizure that seems to be winding down, a faint or a nonepileptic attack. Waiting lets it turn drug-resistant; and when the jerking stops but the patient does not wake, the seizure may be continuing unseen."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Brain injury from seizures" },
    baseline: { hr: 72, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 125, sbp: 165, rr: 10, spo2: 90, temp: 37.2, harm: 0, stage: "Seizure starts: stiffening, then jerking" },
      { t: 0.083, hr: 140, sbp: 175, rr: 10, spo2: 84, temp: 37.5, harm: 2, stage: "Still seizing at 5 minutes: status epilepticus" },
      { t: 0.5, hr: 148, sbp: 160, rr: 8, spo2: 80, temp: 38.6, harm: 15, stage: "30 minutes: brain cells start to die" },
      { t: 1, hr: 145, sbp: 140, rr: 10, spo2: 82, temp: 39.2, harm: 30, stage: "Drugs now work far less well" },
      { t: 2, hr: 140, sbp: 115, rr: 12, spo2: 85, temp: 40.0, harm: 50, stage: "Jerking fades; the brain is still seizing" },
      { t: 6, hr: 150, sbp: 85, rr: 14, spo2: 84, temp: 40.8, harm: 75, stage: "Overheated; muscle breakdown; acid blood" },
      { t: 10, hr: 160, sbp: 60, rr: 8, spo2: 75, temp: 41.0, harm: 92, stage: "Heart failing under the strain" },
      { t: 12, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 40.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.2], [0.083, 4], [0.5, 10], [2, 12], [6, 14], [10, 18]], after: 1.1, digits: 1 },
      { label: "CK", unit: "IU/L", at: [[0, 150], [2, 800], [6, 6000], [10, 15000]], after: 400, digits: 0 }
    ],
    events: [
      [0, "symptom", "Collapses, stiffens, then jerks all four limbs"],
      [0.083, "warning", "Still seizing at 5 minutes: status epilepticus"],
      [0.15, "test", "Fingerstick glucose normal: low sugar not the cause"],
      [0.5, "warning", "30 minutes: lasting brain injury begins"],
      [1, "test", "Blood gas: lactate 10, very acidic blood from muscle work"],
      [2, "warning", "Jerks fade but eyes twitch; EEG shows the seizure continuing"],
      [6, "warning", "Temperature 40.8; dark urine from muscle breakdown"],
      [10, "warning", "Blood pressure collapsing"],
      [12, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Benzodiazepine at once, then a second-line IV antiseizure drug, then anesthesia on a ventilator if seizures continue, with EEG to confirm they have stopped",
      short: "Seizure drugs",
      at: [0.1, 0.75, 3],
      default: 0,
      recover: 2 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Midazolam into the muscle, or lorazepam IV"],
        [0.1, "treatment", "Second-line IV drug (levetiracetam) loaded"],
        [0.5, "test", "EEG confirms the seizures have stopped"],
        [1, "milestone", "Breathing steadily; starting to wake"],
        [1 * DAY, "milestone", "Awake; back on regular antiseizure medicine"]
      ],
      stages: [[0, "Drugs given; seizure stopping"], [0.5, "Seizure over; brain recovering"], [12, "Awake and recovering"]]
    },
    chain: [
      { label: "Missed antiseizure medicine", at: 0 },
      { label: "Seizure that will not stop", at: 0.083, why: "The brain's braking signals (GABA) fail" },
      { label: "Drugs work less and less", at: 0.5, why: "Brain cells pull their GABA receptors inside" },
      { label: "Brain cells burn out and die", at: 0.5, row: 2, from: 1, why: "Nonstop firing outruns oxygen and fuel" },
      { label: "Overheating, muscle breakdown, acid", at: 6, row: 3, from: 1, why: "Hours of muscle work and failing control" },
      { label: "Heart collapse and death", at: 10, row: 4, why: "Acid, heat and potassium poison the heart" }
    ]
  });

  S.define({
    id: "basilar-artery-occlusion",
    label: "Basilar artery occlusion",
    system: "brain",
    region: ["brain", "arteries"],
    patient: "58-year-old man with high blood pressure and diabetes",
    sex: "m",
    keywords: ["basilar artery occlusion", "basilar", "posterior circulation stroke", "brainstem stroke", "locked-in"],
    code: ["I63.22", "Cerebral infarction due to unspecified occlusion or stenosis of basilar arteries"],
    where: "The basilar artery, the single trunk at the back of the brain that feeds the brainstem",
    mechanism: "A clot blocks the basilar artery, cutting supply to the brainstem, which runs consciousness, breathing, swallowing and eye movement. Without reopening, most patients die or are left locked in.",
    facts: {
      who: "Older adults with atherosclerosis, diabetes, high blood pressure or atrial fibrillation",
      onset: "Sudden, or stuttering over hours with warning spells",
      symptoms: "Spinning dizziness, double vision, slurred speech, trouble swallowing, then coma",
      exam: "Weakness on both sides, abnormal eye movements, pinpoint pupils, falling consciousness",
      test: "CT angiogram of the head and neck; plain CT is often normal early",
      sign: "No contrast in the basilar artery on CT angiogram",
      treatment: "Clot removal through a catheter (thrombectomy), with a clot-busting drug first if within 4.5 hours",
      clock: "Hours: benefit shown out to about 12 hours, and later in selected patients",
      ifDelayed: "Brainstem infarct, locked-in syndrome, death",
      mimics: "Inner ear vertigo, migraine or intoxication. CT often looks normal early, so the clot is missed without an angiogram."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Brainstem tissue lost" },
    baseline: { hr: 74, sbp: 140, rr: 15, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 84, sbp: 180, rr: 16, spo2: 97, temp: 36.8, harm: 3, stage: "Clot lodges in the basilar artery" },
      { t: 2, hr: 82, sbp: 185, rr: 16, spo2: 96, temp: 36.8, harm: 15, stage: "Double vision, slurred speech, unsteady" },
      { t: 6, hr: 78, sbp: 190, rr: 14, spo2: 95, temp: 37.0, harm: 35, stage: "Weak on both sides; cannot swallow" },
      { t: 12, hr: 70, sbp: 195, rr: 12, spo2: 91, temp: 37.6, harm: 55, stage: "Coma with pinpoint pupils" },
      { t: 24, hr: 64, sbp: 175, rr: 8, spo2: 86, temp: 38.3, harm: 75, stage: "Breathing irregular; aspirating" },
      { t: 48, hr: 50, sbp: 120, rr: 6, spo2: 78, temp: 38.8, harm: 90, stage: "Brainstem infarct complete" },
      { t: 60, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.5, harm: 100, stage: "Breathing stops; circulation has stopped" }
    ],
    markers: [
      { label: "Glasgow coma score", unit: "", at: [[0, 15], [2, 14], [6, 11], [12, 6], [24, 4], [48, 3]], digits: 0 }
    ],
    events: [
      [0, "symptom", "Spinning dizziness, slurred speech, vomiting"],
      [1, "symptom", "Double vision; staggering walk"],
      [2, "test", "CT head normal; CT angiogram: basilar artery blocked"],
      [6, "warning", "Weak on both sides; cannot swallow saliva"],
      [12, "warning", "Coma with pinpoint pupils"],
      [24, "warning", "Breathing irregular; needs a breathing tube"],
      [48, "warning", "Brainstem infarct complete; aspiration pneumonia"],
      [60, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Clot removal through a catheter (mechanical thrombectomy), with a clot-busting drug first if within 4.5 hours of onset",
      short: "Clot removal",
      at: [3, 12, 24],
      default: 0,
      recover: 5 * DAY,
      keep: 0.9,
      events: [
        [-0.3, "treatment", "Breathing tube to protect the airway"],
        [0, "treatment", "Catheter pulls the clot out of the basilar artery"],
        [0.1, "milestone", "Flow restored to the brainstem"],
        [1 * DAY, "test", "MRI: damage limited to what died before the artery reopened"],
        [5 * DAY, "milestone", "Rehab; recovery depends on brainstem tissue saved"]
      ],
      stages: [[0, "Artery reopened"], [1 * DAY, "Recovering in the neuro ICU"], [3 * DAY, "Weaning from support; rehab ahead"]]
    },
    chain: [
      { label: "Hardened artery or clot from heart", at: 0 },
      { label: "Basilar artery blocked", at: 0, why: "A clot forms on plaque or travels in from the heart" },
      { label: "Brainstem starved", at: 0.05, why: "One trunk feeds both sides; there is no backup" },
      { label: "Coma, swallowing lost", at: 12, why: "Centers for waking and swallowing die" },
      { label: "Breathing fails", at: 24, why: "The breathing center in the brainstem dies" },
      { label: "Death", at: 60, why: "Without breathing drive the heart stops" }
    ]
  });

  S.define({
    id: "hsv-encephalitis",
    label: "Herpes simplex encephalitis",
    system: "brain",
    region: ["brain"],
    patient: "45-year-old woman with fever and strange behavior",
    keywords: ["encephalitis", "herpes encephalitis", "hsv", "acyclovir", "temporal lobe"],
    code: ["B00.4", "Herpesviral encephalitis"],
    where: "The temporal lobes and the underside of the frontal lobes, which handle memory, smell and language",
    mechanism: "Herpes simplex virus, dormant in a nerve, travels into the temporal lobes and destroys brain tissue as it spreads. The inflamed, bleeding lobes swell over days.",
    facts: {
      who: "Any age; the most common cause of severe sporadic viral encephalitis",
      onset: "Over days: fever and headache, then confusion",
      symptoms: "Fever, headache, confusion, personality change, smell hallucinations, word-finding trouble, seizures",
      exam: "Fever with confusion or abnormal behavior; may have no cold sores",
      test: "Lumbar puncture with HSV PCR; MRI showing temporal lobe swelling",
      sign: "Bright temporal lobe on MRI with fever and confusion",
      treatment: "IV acyclovir started on suspicion, before results, for 14 to 21 days",
      clock: "Days: every day of delay before acyclovir worsens death and memory loss",
      ifDelayed: "Permanent memory loss, seizures, coma, death",
      mimics: "A psychiatric illness, drugs or delirium from a urine infection. Waiting for the PCR result before acyclovir costs brain tissue."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Brain tissue damaged" },
    baseline: { hr: 74, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 18, spo2: 98, temp: 38.4, harm: 2, stage: "Virus reaches the temporal lobe; fever" },
      { t: 24, hr: 104, sbp: 130, rr: 18, spo2: 98, temp: 38.9, harm: 8, stage: "Confused and acting out of character" },
      { t: 48, hr: 108, sbp: 132, rr: 20, spo2: 98, temp: 39.2, harm: 18, stage: "Temporal lobe inflamed and bleeding" },
      { t: 72, hr: 112, sbp: 135, rr: 20, spo2: 97, temp: 39.0, harm: 30, stage: "Seizures start" },
      { t: 5 * DAY, hr: 110, sbp: 140, rr: 18, spo2: 95, temp: 39.0, harm: 50, stage: "Both temporal lobes involved; drowsy" },
      { t: 8 * DAY, hr: 90, sbp: 160, rr: 14, spo2: 92, temp: 39.2, harm: 70, stage: "Brain swelling; coma" },
      { t: 12 * DAY, hr: 58, sbp: 190, rr: 8, spo2: 84, temp: 39.5, harm: 90, stage: "Brain herniating" },
      { t: 14 * DAY, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Spinal fluid white cells", unit: "cells/uL", at: [[0, 10], [24, 60], [72, 150], [5 * DAY, 200]], after: 5, digits: 0 }
    ],
    events: [
      [0, "symptom", "Fever and headache"],
      [24, "symptom", "Confused, irritable, acting out of character"],
      [40, "symptom", "Smells burning rubber that is not there; trouble finding words"],
      [48, "test", "Lumbar puncture: raised lymphocytes, red cells, normal glucose"],
      [60, "warning", "First seizure"],
      [72, "test", "MRI: swelling of the left temporal lobe"],
      [96, "test", "Spinal fluid PCR positive for herpes simplex type 1"],
      [8 * DAY, "warning", "Coma"],
      [12 * DAY, "warning", "Pupil enlarging: brain herniating"],
      [14 * DAY, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "IV acyclovir started on suspicion, before test results, continued for 14 to 21 days, with seizure control",
      short: "Acyclovir",
      at: [12, 2 * DAY, 5 * DAY],
      default: 0,
      recover: 14 * DAY,
      keep: 0.6,
      events: [
        [0, "treatment", "IV acyclovir started, with fluids to protect the kidneys"],
        [1, "treatment", "Seizure medicine started"],
        [3 * DAY, "milestone", "Fever gone; more alert"],
        [14 * DAY, "milestone", "Acyclovir course complete; memory problems may linger"]
      ],
      stages: [[0, "Acyclovir stopping the virus"], [3 * DAY, "Inflammation settling"], [10 * DAY, "Recovering; memory and language being assessed"]]
    },
    chain: [
      { label: "Dormant herpes virus in a nerve", at: 0 },
      { label: "Virus enters the temporal lobe", at: 0, why: "It reactivates and climbs the nerves to the brain" },
      { label: "Brain tissue inflamed and dying", at: 24, why: "The virus destroys the cells it infects" },
      { label: "Seizures", at: 60, why: "Damaged temporal lobe fires abnormally" },
      { label: "Brain swelling", at: 8 * DAY, row: 4, from: 2, why: "Inflamed, bleeding tissue swells" },
      { label: "Herniation and death", at: 12 * DAY, why: "Swollen lobes push down on the brainstem" }
    ]
  });

  S.define({
    id: "cerebral-venous-thrombosis",
    label: "Cerebral venous thrombosis",
    system: "brain",
    region: ["brain", "veins"],
    patient: "29-year-old woman on the combined birth control pill",
    sex: "f",
    keywords: ["cerebral venous thrombosis", "cvt", "venous sinus thrombosis", "sagittal sinus", "headache on the pill"],
    code: ["I67.6", "Nonpyogenic thrombosis of intracranial venous system"],
    where: "The superior sagittal sinus, the main vein draining the top of the brain",
    mechanism: "A clot blocks a large vein draining the brain. Blood backs up, pressure in the skull rises, and the congested brain tissue swells and bleeds (a venous infarct).",
    facts: {
      who: "Young women, especially on estrogen, pregnant or just after birth; clotting disorders; dehydration",
      onset: "Days: a headache that steadily worsens",
      symptoms: "Headache worse lying down or straining, vomiting, blurred vision, seizures, weakness",
      exam: "Swollen optic discs (papilledema), seizures, weakness on one or both sides",
      test: "MR or CT venogram showing the clotted sinus",
      sign: "Empty delta sign: a clot outlined in the sinus on contrast CT",
      treatment: "Heparin started at once, even if the scan shows bleeding, then oral anticoagulation for months",
      clock: "Days: most damage comes as the clot spreads before treatment",
      ifDelayed: "Venous infarcts with bleeding, seizures, vision loss, coma",
      mimics: "Migraine, or a bleeding stroke. Seeing blood on the scan tempts doctors to withhold the blood thinner that is the actual treatment."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Brain tissue damaged" },
    baseline: { hr: 72, sbp: 118, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 78, sbp: 122, rr: 14, spo2: 99, temp: 36.8, harm: 1, stage: "Clot forming in the sagittal sinus" },
      { t: 48, hr: 80, sbp: 128, rr: 14, spo2: 99, temp: 36.8, harm: 5, stage: "Blood backing up; headache worse lying down" },
      { t: 96, hr: 76, sbp: 135, rr: 14, spo2: 99, temp: 36.9, harm: 15, stage: "Pressure rising; optic discs swelling" },
      { t: 120, hr: 92, sbp: 140, rr: 18, spo2: 97, temp: 37.3, harm: 25, stage: "Seizure from congested brain" },
      { t: 144, hr: 84, sbp: 145, rr: 16, spo2: 97, temp: 37.5, harm: 40, stage: "Venous infarct with bleeding; weak on one side" },
      { t: 9 * DAY, hr: 70, sbp: 150, rr: 14, spo2: 96, temp: 37.4, harm: 55, stage: "Drowsy; pressure in the skull high" },
      { t: 21 * DAY, hr: 76, sbp: 130, rr: 15, spo2: 97, temp: 37.0, harm: 60, stage: "Clot slowly reopening; lasting weakness" }
    ],
    markers: [
      { label: "D-dimer", unit: "mg/L FEU", at: [[0, 0.4], [48, 1.8], [144, 2.6], [14 * DAY, 1.5]], after: 0.3, digits: 1 }
    ],
    events: [
      [0, "symptom", "Headache that steadily worsens over days"],
      [48, "symptom", "Headache worse lying down and on straining; vomiting"],
      [96, "test", "Eye exam: swollen optic discs (papilledema)"],
      [120, "warning", "Seizure"],
      [126, "test", "CT: small bleed near the top of the brain; CT venogram: clotted sagittal sinus"],
      [144, "warning", "Right-sided weakness as a venous infarct forms"],
      [9 * DAY, "warning", "Drowsy; pressure in the skull rising"],
      [21 * DAY, "milestone", "Survives with weakness and a risk of seizures"]
    ],
    treat: {
      name: "Heparin started at once, even when the scan shows bleeding, then an oral blood thinner for months; stop the pill",
      short: "Heparin",
      at: [48, 6 * DAY, 10 * DAY],
      default: 0,
      recover: 14 * DAY,
      keep: 0.4,
      events: [
        [0, "treatment", "Heparin started despite the bleed on the scan"],
        [0.5, "treatment", "Seizure medicine; birth control pill stopped"],
        [3 * DAY, "milestone", "Headache easing"],
        [14 * DAY, "milestone", "Home on an oral blood thinner for 3 to 12 months"]
      ],
      stages: [[0, "Heparin stops the clot spreading"], [3 * DAY, "Vein reopening; pressure falling"], [10 * DAY, "Recovering; vision and strength improving"]]
    },
    chain: [
      { label: "Estrogen makes blood clot easily", at: 0 },
      { label: "Clot blocks a brain sinus", at: 0, why: "A clot forms where blood flow is slow" },
      { label: "Blood backs up in brain veins", at: 24, why: "Blood cannot drain out of the brain" },
      { label: "Pressure rises in the skull", at: 96, why: "Fluid cannot be reabsorbed into the blocked sinus" },
      { label: "Venous infarct with bleeding", at: 144, row: 3, from: 2, why: "Congested veins burst and tissue starves" },
      { label: "Seizures and weakness", at: 144, row: 4, why: "Damaged cortex misfires and loses function" }
    ]
  });

  S.define({
    id: "myasthenic-crisis",
    label: "Myasthenic crisis",
    system: "brain",
    region: ["brain", "lungs"],
    patient: "62-year-old woman with myasthenia gravis and a chest infection",
    keywords: ["myasthenic crisis", "myasthenia gravis", "mg crisis", "ptosis", "neuromuscular respiratory failure"],
    code: ["G70.01", "Myasthenia gravis with (acute) exacerbation"],
    where: "The junctions where nerves signal muscles, failing first in the eyes and throat, then the breathing muscles",
    mechanism: "Antibodies block the muscle's receptors for the nerve signal (acetylcholine). An infection tips the balance and the breathing muscles tire until they cannot move enough air; carbon dioxide builds up and breathing stops.",
    facts: {
      who: "People with myasthenia gravis after an infection, surgery, or a drug that worsens it",
      onset: "Over a day or two: weakness climbing from eyes and throat to breathing",
      symptoms: "Drooping eyelids, double vision, choking on drinks, weak neck, breathlessness",
      exam: "Cannot count to 20 in one breath, weak cough, belly moves in on breathing in",
      test: "Bedside breathing strength (vital capacity and negative inspiratory force)",
      sign: "Vital capacity falling below about 20 mL/kg",
      treatment: "Breathing tube and ventilator before exhaustion, then plasma exchange or IV immunoglobulin",
      clock: "Hours: breathing strength can fall from adequate to failing within a day",
      ifDelayed: "Sudden respiratory arrest, aspiration, death",
      mimics: "Pneumonia or anxiety. Oxygen saturation stays normal until the very end, so a reassuring pulse oximeter hides failing breathing muscles."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 126, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 128, rr: 20, spo2: 96, temp: 38.0, harm: 2, stage: "Chest infection; weakness flaring" },
      { t: 12, hr: 96, sbp: 130, rr: 22, spo2: 96, temp: 38.2, harm: 8, stage: "Eyelids droop; double vision" },
      { t: 24, hr: 104, sbp: 132, rr: 24, spo2: 95, temp: 38.0, harm: 18, stage: "Throat muscles failing; choking on drinks" },
      { t: 36, hr: 112, sbp: 136, rr: 28, spo2: 94, temp: 37.9, harm: 30, stage: "Breathing muscles tiring; weak cough" },
      { t: 48, hr: 120, sbp: 140, rr: 34, spo2: 93, temp: 37.9, harm: 50, stage: "Fast shallow breaths; oxygen still looks fine" },
      { t: 56, hr: 128, sbp: 150, rr: 38, spo2: 88, temp: 37.8, harm: 70, stage: "Carbon dioxide building up" },
      { t: 62, hr: 60, sbp: 90, rr: 6, spo2: 60, temp: 37.6, harm: 90, stage: "Exhausted; breathing stops" },
      { t: 66, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Vital capacity", unit: "mL/kg", at: [[0, 40], [24, 26], [36, 19], [48, 15], [56, 10], [62, 5]], after: 40, digits: 0 },
      { label: "PaCO2", unit: "mmHg", at: [[0, 36], [24, 38], [48, 44], [56, 58], [62, 90]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Cough and fever from a chest infection"],
      [12, "symptom", "Eyelids droop; double vision"],
      [24, "symptom", "Choking on drinks; nasal voice; head drops forward"],
      [36, "test", "Bedside spirometry: vital capacity under 20 mL/kg"],
      [40, "warning", "Cannot count to 20 in one breath"],
      [48, "test", "Oxygen saturation still 93 percent: the trap"],
      [56, "test", "Blood gas: carbon dioxide rising (respiratory acidosis)"],
      [62, "warning", "Breathing stops from exhaustion"],
      [66, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Breathing tube and ventilator before exhaustion, then plasma exchange or IV immunoglobulin, and treatment of the infection",
      short: "Intubation",
      at: [24, 40, 54],
      default: 0,
      recover: 10 * DAY,
      keep: 0.15,
      events: [
        [0, "treatment", "Breathing tube placed calmly, before exhaustion"],
        [2, "treatment", "First plasma exchange session; antibiotics for the chest infection"],
        [5 * DAY, "milestone", "Breathing strength recovering"],
        [8 * DAY, "milestone", "Off the ventilator"],
        [10 * DAY, "milestone", "Long-term immune treatment adjusted"]
      ],
      stages: [[0, "On the ventilator; muscles resting"], [2, "Plasma exchange clearing the antibodies"], [8 * DAY, "Breathing on her own again"]]
    },
    chain: [
      { label: "Antibodies block nerve signals", at: 0 },
      { label: "Infection deepens the weakness", at: 0, why: "Fever and inflammation worsen the blockade" },
      { label: "Throat muscles fail", at: 24, why: "Small, busy muscles fatigue first" },
      { label: "Breathing muscles tire", at: 36, why: "The diaphragm cannot keep up the work" },
      { label: "Carbon dioxide builds up", at: 56, why: "Shallow breaths no longer clear CO2" },
      { label: "Respiratory arrest", at: 62, why: "Exhausted muscles stop moving air" }
    ]
  });

  S.define({
    id: "guillain-barre",
    label: "Guillain-Barre syndrome",
    system: "brain",
    region: ["spine", "lungs"],
    patient: "40-year-old man, two weeks after a bout of food poisoning",
    sex: "m",
    keywords: ["guillain-barre", "guillain barre", "gbs", "ascending paralysis", "ascending weakness", "areflexia"],
    code: ["G61.0", "Guillain-Barre syndrome"],
    where: "The nerve roots and peripheral nerves leaving the spinal cord, including the nerves to the breathing muscles",
    mechanism: "Antibodies made against a gut infection (often Campylobacter) mistake the coating of the body's own nerves for the germ and strip it off. Weakness climbs from the legs to the arms, face and diaphragm.",
    facts: {
      who: "Adults of any age, often 1 to 4 weeks after a gut or chest infection",
      onset: "Days: tingling feet, then weakness climbing up the body over 1 to 4 weeks",
      symptoms: "Tingling, weakness rising from the legs, back pain, trouble swallowing, breathlessness",
      exam: "Weakness on both sides with reflexes lost; swings in pulse and blood pressure",
      test: "Spinal fluid with high protein but normal cell count; nerve conduction studies",
      sign: "Ascending weakness with absent reflexes",
      treatment: "IV immunoglobulin or plasma exchange, with ICU monitoring of breathing strength and a ventilator when needed",
      clock: "Days: about a quarter of patients need a ventilator, often within the first week",
      ifDelayed: "Respiratory failure, heart rhythm collapse from nerve damage, death; slower recovery",
      mimics: "Anxiety, a back problem or low potassium. Normal oxygen readings hide failing breathing muscles; spinal cord compression must be ruled out with MRI."
    },
    clock: { max: 45 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 78, sbp: 126, rr: 14, spo2: 98, temp: 36.8, harm: 1, stage: "Tingling in toes and fingertips" },
      { t: 24, hr: 82, sbp: 130, rr: 14, spo2: 98, temp: 36.8, harm: 4, stage: "Legs weak; stairs are hard" },
      { t: 72, hr: 90, sbp: 145, rr: 16, spo2: 98, temp: 36.8, harm: 12, stage: "Cannot walk unaided; reflexes gone" },
      { t: 5 * DAY, hr: 104, sbp: 160, rr: 20, spo2: 97, temp: 36.9, harm: 25, stage: "Arms weak; face droops on both sides" },
      { t: 7 * DAY, hr: 118, sbp: 170, rr: 26, spo2: 95, temp: 37.0, harm: 45, stage: "Breathing muscles weakening; pulse swinging" },
      { t: 9 * DAY, hr: 125, sbp: 100, rr: 34, spo2: 91, temp: 37.4, harm: 70, stage: "Shallow fast breaths; CO2 rising" },
      { t: 10.5 * DAY, hr: 50, sbp: 80, rr: 6, spo2: 65, temp: 37.4, harm: 92, stage: "Breathing fails" },
      { t: 11 * DAY, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Vital capacity", unit: "mL/kg", at: [[0, 60], [72, 50], [5 * DAY, 35], [7 * DAY, 22], [9 * DAY, 14], [10.5 * DAY, 6]], after: 55, digits: 0 },
      { label: "Spinal fluid protein", unit: "mg/dL", at: [[0, 40], [72, 60], [7 * DAY, 150], [10 * DAY, 180]], after: 60, digits: 0 }
    ],
    events: [
      [0, "symptom", "Tingling in feet and hands, two weeks after food poisoning"],
      [48, "symptom", "Legs weak; aching low back"],
      [72, "test", "Knee and ankle reflexes absent"],
      [96, "test", "Spinal fluid: high protein, normal white cell count"],
      [5 * DAY, "symptom", "Arms weak; both sides of the face droop"],
      [6 * DAY, "test", "Nerve conduction studies: nerve coating damaged (demyelination)"],
      [7 * DAY, "warning", "Vital capacity near 20 mL/kg; pulse and pressure swinging"],
      [9 * DAY, "warning", "Breathing shallow and fast; cough too weak to clear phlegm"],
      [10.5 * DAY, "warning", "Breathing fails"],
      [11 * DAY, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "IV immunoglobulin or plasma exchange within the first two weeks, with ICU monitoring of breathing strength and a ventilator when it falls too low",
      short: "IVIG",
      at: [48, 6 * DAY, 9 * DAY],
      default: 0,
      recover: 30 * DAY,
      keep: 0.2,
      events: [
        [0, "treatment", "IV immunoglobulin course started; breathing strength checked every few hours"],
        [0.5, "treatment", "Breathing tube and ventilator if vital capacity falls too low"],
        [1 * DAY, "treatment", "Blood thinner injections to prevent leg clots while immobile"],
        [7 * DAY, "milestone", "Weakness stops spreading (plateau)"],
        [21 * DAY, "milestone", "Strength returning"],
        [30 * DAY, "milestone", "To rehab; most walk again within months"]
      ],
      stages: [[0, "Immune attack being dampened"], [7 * DAY, "Plateau; nerves start to repair"], [21 * DAY, "Slow recovery; rehab"]]
    },
    chain: [
      { label: "Gut infection (Campylobacter)", at: 0 },
      { label: "Antibodies mistake nerves for germ", at: 0, why: "The germ's surface looks like the nerve coating" },
      { label: "Nerve coating stripped", at: 24, why: "Antibodies and immune cells attack the coating" },
      { label: "Weakness climbs up the body", at: 72, why: "Longest nerves fail first, then shorter ones" },
      { label: "Pulse and pressure swings", at: 7 * DAY, row: 4, from: 2, why: "Automatic nerves to the heart and vessels are hit" },
      { label: "Breathing muscles fail", at: 9 * DAY, row: 4, from: 3, why: "Nerves to the diaphragm stop working" },
      { label: "Death", at: 11 * DAY, row: 5, why: "No breathing without a ventilator" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
