/*
 * Condition library: heart and vessels.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;
  S.define({
    id: "aortic-dissection",
    label: "Aortic dissection",
    system: "heart",
    region: ["aorta", "heart"],
    patient: "62-year-old man with long-standing high blood pressure",
    sex: "m",
    keywords: ["aortic dissection", "dissection", "tearing (chest|back) pain"],
    code: ["I71.010", "Dissection of ascending aorta"],
    where: "Ascending aorta, tearing down toward the arch and beyond",
    mechanism: "A tear in the inner lining lets blood force the layers of the aortic wall apart. The false channel can rupture, block branch arteries, or tear back into the heart.",
    facts: {
      who: "Older adults with high blood pressure; younger people with Marfan syndrome or cocaine use",
      onset: "Sudden, worst at the start",
      symptoms: "Tearing pain in the chest that moves to the back, fainting, stroke-like weakness",
      exam: "Blood pressure differs between the arms; new murmur of a leaking aortic valve",
      test: "CT angiogram of the chest, or bedside echo when unstable",
      sign: "Widened mediastinum on chest X-ray; a flap inside the aorta on CT",
      treatment: "Lower heart rate and pressure at once, then emergency surgery to replace the ascending aorta",
      clock: "Hours: without surgery, risk of death climbs about 1 to 2 percent an hour early on",
      ifDelayed: "Rupture into the sac around the heart, stroke, heart attack, death",
      mimics: "Heart attack. Clot-busting drugs given for a mistaken heart attack can be fatal."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 182, rr: 22, spo2: 97, temp: 36.8, harm: 1, stage: "The inner lining tears; blood splits the wall", ecg: "tachy" },
      { t: 1, hr: 108, sbp: 176, rr: 22, spo2: 97, temp: 36.8, harm: 4, stage: "False channel spreading along the aorta" },
      { t: 6, hr: 112, sbp: 150, rr: 24, spo2: 96, temp: 37.0, harm: 12, stage: "Branch arteries starting to be squeezed" },
      { t: 24, hr: 124, sbp: 118, rr: 26, spo2: 95, temp: 37.4, harm: 30, stage: "Blood leaking toward the sac around the heart" },
      { t: 48, hr: 136, sbp: 82, rr: 30, spo2: 92, temp: 37.4, harm: 50, stage: "Tamponade: the heart is squeezed and failing", ecg: "low" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Rupture; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.1], [6, 1.8], [24, 3.2], [48, 6.5], [72, 11]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden tearing pain in the chest, moving to the back"],
      [0.3, "test", "Blood pressure 30 points lower in the left arm than the right"],
      [0.6, "test", "ECG shows no ST elevation"],
      [1, "test", "CT angiogram: flap in the ascending aorta (Stanford type A)"],
      [6, "warning", "Weak pulse in one leg as the flap closes off its artery"],
      [24, "warning", "New diastolic murmur: the aortic valve is leaking"],
      [48, "warning", "Muffled heart sounds and low pressure: blood around the heart"],
      [72, "warning", "Rupture"]
    ],
    treat: {
      name: "Emergency surgery to replace the ascending aorta, after beta blockers lower heart rate and pressure",
      short: "Surgery",
      at: [3, 12, 36],
      default: 0,
      recover: 5 * DAY,
      keep: 0.25,
      ecg: "normal",
      events: [
        [-0.5, "treatment", "IV beta blocker brings heart rate under 60 and pressure down"],
        [0, "treatment", "Surgery: torn segment replaced with a graft"],
        [12, "milestone", "Off the ventilator in intensive care"],
        [5 * DAY, "milestone", "Home soon; blood pressure control for life, yearly scans"]
      ],
      stages: [[0, "In surgery: graft replacing the torn aorta"], [12, "Recovering in intensive care"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Tear in the inner lining", at: 0 },
      { label: "Blood splits the wall layers", at: 0.05, why: "High pressure drives blood into the wall" },
      { label: "Branch arteries squeezed", at: 6, why: "The false channel presses on the arteries it passes" },
      { label: "Stroke, kidney or gut damage", at: 12, row: 3, why: "Organs downstream lose their blood supply" },
      { label: "Blood around the heart", at: 24, row: 3, from: 1, why: "The tear runs back toward the heart" },
      { label: "Shock and death", at: 48, why: "A squeezed heart cannot fill" }
    ]
  });

  S.define({
    id: "pulmonary-embolism",
    label: "Massive pulmonary embolism",
    system: "heart",
    region: ["pulmonary", "heart", "lungs", "veins"],
    patient: "58-year-old woman, five days after a hip replacement",
    keywords: ["pulmonary embolism", "massive pe", "saddle (embolus|clot)", "clot (in|to) the lungs?"],
    code: ["I26.09", "Other pulmonary embolism with acute cor pulmonale"],
    where: "Main pulmonary arteries, with the clot coming from the deep veins of the leg",
    mechanism: "A large clot from the leg veins lodges across the main lung arteries. The right ventricle cannot push blood past it, so it stretches and fails, the left heart is left nearly empty, and blood pressure falls.",
    facts: {
      who: "Recent surgery or immobility, cancer, pregnancy, estrogen pills, a past clot",
      onset: "Sudden, often on first getting up to walk",
      symptoms: "Sudden breathlessness, fainting, chest pain on breathing in, sometimes a swollen calf",
      exam: "Fast pulse and breathing, low oxygen with clear lungs, bulging neck veins, low blood pressure",
      test: "CT pulmonary angiogram; bedside echo when too unstable to move",
      sign: "Low oxygen with a clear chest X-ray; right ventricle bigger than the left on echo",
      treatment: "Clot-busting drug into a vein (systemic thrombolysis) with heparin; catheter or surgical clot removal if bleeding risk is too high",
      clock: "Minutes to hours: most deaths from massive PE happen within the first one to two hours",
      ifDelayed: "Right heart failure, cardiac arrest with a rhythm but no pulse (PEA), death",
      mimics: "Panic attack or heart attack. Calling it anxiety sends the patient home; large fluid boluses for the shock can overstretch the failing right ventricle."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 126, rr: 16, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 118, sbp: 96, rr: 28, spo2: 88, temp: 37.0, harm: 15, stage: "Large clot lodges in the main lung arteries", ecg: "tachy" },
      { t: 0.25, hr: 128, sbp: 88, rr: 32, spo2: 86, temp: 37.0, harm: 25, stage: "Right ventricle straining and stretching", ecg: "tinv" },
      { t: 1, hr: 134, sbp: 78, rr: 34, spo2: 84, temp: 37.0, harm: 40, stage: "Shock: the left heart is starved of blood" },
      { t: 2, hr: 140, sbp: 68, rr: 36, spo2: 80, temp: 36.9, harm: 58, stage: "Right ventricle tiring and short of oxygen" },
      { t: 3.5, hr: 122, sbp: 54, rr: 38, spo2: 74, temp: 36.7, harm: 78, stage: "Pressure falling; cold, grey and confused" },
      { t: 4.5, hr: 50, sbp: 40, rr: 8, spo2: 60, temp: 36.5, harm: 92, stage: "Collapse: rhythm slowing, pulse barely felt", ecg: "brady" },
      { t: 5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.2, harm: 100, stage: "Cardiac arrest; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 8], [1, 40], [3, 120], [5, 200]], after: 10, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 2.2], [1, 3.5], [3, 6.0], [4.5, 9.0], [5, 12]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden breathlessness and fainting on getting up to walk"],
      [0.1, "test", "Oxygen 88 percent with clear lungs; neck veins bulging"],
      [0.2, "test", "ECG: fast rhythm, T waves inverted over the right heart leads"],
      [0.4, "test", "Bedside echo: right ventricle larger than the left, barely moving"],
      [0.7, "test", "CT angiogram: saddle clot across both main lung arteries"],
      [1, "warning", "Pressure under 90 despite a small fluid bolus: high-risk (massive) PE"],
      [2, "warning", "Lactate rising; skin cold and mottled, confused"],
      [4.5, "warning", "Cardiac arrest with electrical activity but no pulse (PEA)"]
    ],
    treat: {
      name: "Clot-busting drug into a vein (systemic thrombolysis) with heparin; catheter or surgical clot removal if bleeding risk is too high",
      short: "Clot-buster",
      at: [0.75, 2, 3.5],
      default: 0,
      recover: 4 * DAY,
      keep: 0.15,
      ecg: "normal",
      events: [
        [-0.2, "treatment", "Heparin started; a pressor drug holds the pressure, fluids kept small"],
        [0, "treatment", "Clot-busting drug given into a vein"],
        [0.5, "milestone", "Oxygen and pressure climbing as the clot breaks up"],
        [1 * DAY, "milestone", "Echo: right ventricle shrinking back toward normal"],
        [4 * DAY, "milestone", "Home on blood thinners for at least three months"]
      ],
      stages: [[0, "Clot breaking up; right heart unloading"], [2, "Recovering in intensive care"], [2 * DAY, "On the ward on blood thinners"]]
    },
    chain: [
      { label: "Clot in the leg veins (DVT)", at: 0 },
      { label: "Main lung arteries blocked", at: 0, why: "The clot breaks free and travels through the right heart" },
      { label: "Right ventricle stretches", at: 0.25, why: "It cannot push blood past the blockage" },
      { label: "Left heart underfilled, shock", at: 1, why: "Little blood gets through the lungs to the left side" },
      { label: "Right ventricle starved", at: 2, why: "Low pressure cuts flow to the overworked right heart muscle" },
      { label: "Cardiac arrest", at: 4.5, why: "A failing right ventricle pumps less, so pressure falls further" }
    ]
  });

  S.define({
    id: "cardiac-tamponade",
    label: "Cardiac tamponade",
    system: "heart",
    region: ["heart"],
    patient: "60-year-old woman with lung cancer, breathless for two days",
    keywords: ["tamponade", "pericardial effusion", "fluid around the heart", "beck'?s triad"],
    code: ["I31.4", "Cardiac tamponade"],
    where: "The sac around the heart (pericardium), filled with fluid from cancer",
    mechanism: "Fluid builds up in the closed sac around the heart until the pressure inside the sac exceeds the pressure that fills the heart. The right side collapses as it tries to fill, so less blood goes in and less comes out.",
    facts: {
      who: "Cancer, kidney failure, recent heart surgery or procedures, chest trauma, infection",
      onset: "Over hours to days with cancer; minutes after a stab wound or heart procedure",
      symptoms: "Breathlessness, cannot lie flat, light-headed, fast heartbeat, chest fullness",
      exam: "Low pressure, bulging neck veins, muffled heart sounds (Beck triad); pulse fades on breathing in",
      test: "Bedside echo",
      sign: "Right heart chambers collapsing during filling on echo; small, alternating QRS complexes on ECG",
      treatment: "Drain the fluid with a needle under ultrasound (pericardiocentesis) or surgically",
      clock: "Hours once pressure starts to fall: decompensation can be sudden",
      ifDelayed: "Shock, organ failure, cardiac arrest with a rhythm but no pulse (PEA)",
      mimics: "Heart failure or pulmonary embolism. Diuretics, nitrates or sedation for intubation cut the heart's filling and can trigger arrest."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 84, sbp: 122, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 118, rr: 22, spo2: 96, temp: 37.0, harm: 5, stage: "Fluid in the sac starts to squeeze the heart", ecg: "low" },
      { t: 4, hr: 112, sbp: 108, rr: 24, spo2: 95, temp: 37.0, harm: 10, stage: "Heart filling less; pulse rising to compensate" },
      { t: 12, hr: 122, sbp: 96, rr: 26, spo2: 94, temp: 37.0, harm: 20, stage: "Pulse fades on breathing in (pulsus paradoxus)" },
      { t: 24, hr: 132, sbp: 84, rr: 30, spo2: 93, temp: 36.9, harm: 40, stage: "Pressure falling; kidneys and brain short of blood" },
      { t: 36, hr: 140, sbp: 70, rr: 32, spo2: 90, temp: 36.7, harm: 65, stage: "Shock: the squeezed heart can barely fill" },
      { t: 44, hr: 60, sbp: 40, rr: 8, spo2: 72, temp: 36.4, harm: 92, stage: "Rhythm on the monitor, but almost no pulse", ecg: "brady" },
      { t: 46, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Cardiac arrest; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [12, 2.0], [24, 3.4], [36, 6.0], [46, 11]], after: 1.2, digits: 1 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.9], [24, 1.4], [36, 2.1], [46, 2.5]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Breathless lying flat for two days, now light-headed on standing"],
      [2, "test", "Neck veins bulging, heart sounds muffled, lungs clear"],
      [3, "test", "ECG: fast, small complexes whose height alternates beat to beat"],
      [4, "test", "Bedside echo: large fluid ring; right heart collapses as it fills"],
      [12, "warning", "Systolic pressure drops over 10 points with each breath in"],
      [24, "warning", "Urine output falling; lactate rising"],
      [36, "warning", "Shock: a diuretic or sedation for intubation now could cause arrest"],
      [44, "warning", "Cardiac arrest with electrical activity but no pulse (PEA)"]
    ],
    treat: {
      name: "Needle drainage of the fluid under ultrasound (pericardiocentesis), with IV fluid to support filling until it is done",
      short: "Drainage",
      at: [4, 24, 36],
      default: 0,
      recover: 3 * DAY,
      keep: 0.15,
      ecg: "normal",
      events: [
        [-0.3, "treatment", "IV fluid given to help the heart fill; diuretics and nitrates avoided"],
        [0, "treatment", "Needle drains the sac under ultrasound; pressure rises within minutes"],
        [1, "milestone", "Drain left in place; fluid sent to look for cancer cells"],
        [2 * DAY, "milestone", "Plan to stop the fluid coming back (pericardial window)"]
      ],
      stages: [[0, "Sac drained; heart filling again"], [2, "Recovering with a drain in place"], [2 * DAY, "On the ward, drain out"]]
    },
    chain: [
      { label: "Fluid collects in the sac", at: 0 },
      { label: "Pressure in the sac rises", at: 0, why: "Once the sac is stretched to its limit, each extra drop raises pressure sharply" },
      { label: "Right heart cannot fill", at: 4, why: "Sac pressure beats the low pressure that fills the right side" },
      { label: "Less blood pumped out", at: 12, why: "A heart that cannot fill cannot eject" },
      { label: "Shock and organ failure", at: 24, why: "Brain, kidneys and gut get too little blood" },
      { label: "Cardiac arrest", at: 44, why: "The heart is squeezed until it cannot fill at all" }
    ]
  });

  S.define({
    id: "ruptured-aaa",
    label: "Ruptured abdominal aortic aneurysm",
    system: "heart",
    region: ["aorta"],
    patient: "72-year-old man who smokes, with an aneurysm never found",
    keywords: ["ruptured aaa", "abdominal aortic aneurysm", "aaa rupture", "triple a"],
    code: ["I71.30", "Abdominal aortic aneurysm, ruptured, unspecified"],
    where: "Abdominal aorta below the kidney arteries, bleeding into the back of the belly",
    mechanism: "A ballooned section of the abdominal aorta tears. Tissue at the back of the belly briefly holds the bleeding in, until the clot gives way and the patient bleeds freely into the belly.",
    facts: {
      who: "Men over 65, smokers, high blood pressure, family history of aneurysm",
      onset: "Sudden",
      symptoms: "Severe back, flank or belly pain, fainting, sweating",
      exam: "Pulsing mass above the belly button, low pressure, sometimes bruising in the flank",
      test: "Bedside ultrasound of the aorta; CT angiogram if stable enough",
      sign: "Aorta over 5 cm with blood around it, behind the gut (retroperitoneal)",
      treatment: "Emergency repair with a stent graft through the groin (EVAR) or open surgery",
      clock: "Minutes to hours: a contained leak can become a free rupture at any time",
      ifDelayed: "Free rupture, bleeding to death; after late repair, kidney failure and gut damage",
      mimics: "Kidney stone or back strain. A first 'kidney stone' in an older man needs the aorta checked; pushing large fluid volumes to a normal pressure can blow out the clot."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 134, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 98, rr: 22, spo2: 97, temp: 36.6, harm: 20, stage: "Aneurysm wall tears; blood leaks behind the gut" },
      { t: 0.5, hr: 116, sbp: 88, rr: 24, spo2: 96, temp: 36.5, harm: 30, stage: "Bleeding held in by tissue at the back of the belly" },
      { t: 2, hr: 124, sbp: 80, rr: 26, spo2: 95, temp: 36.2, harm: 45, stage: "Contained bleed still oozing; pressure falling" },
      { t: 4, hr: 132, sbp: 72, rr: 28, spo2: 94, temp: 35.9, harm: 60, stage: "Losing blood faster than the body can compensate" },
      { t: 6, hr: 145, sbp: 52, rr: 34, spo2: 90, temp: 35.5, harm: 88, stage: "Free rupture into the belly; massive bleeding" },
      { t: 6.5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.2, harm: 100, stage: "Bled out; circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 13.8], [1, 12.8], [3, 10.5], [5, 8.2], [6.5, 6.0]], after: 11.0, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 2.0], [2, 3.5], [4, 5.5], [6, 9.0], [6.5, 12]], after: 1.3, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden severe pain in the back and left flank; collapsed at home"],
      [0.3, "test", "Pulsing mass above the belly button; pressure 98"],
      [0.5, "test", "Bedside ultrasound: aorta 7 cm wide"],
      [1, "test", "CT angiogram: blood leaking behind the gut from the aneurysm"],
      [1.2, "warning", "Large fluid boluses to push pressure up can dislodge the clot"],
      [3, "warning", "Bruising spreading in the flank (Grey Turner sign)"],
      [4, "warning", "Hemoglobin falling; needs massive transfusion"],
      [6, "warning", "Free rupture into the belly cavity"],
      [6.5, "warning", "Cardiac arrest from blood loss"]
    ],
    treat: {
      name: "Emergency repair: a stent graft placed through the groin arteries (EVAR) or open surgery to sew in a graft",
      short: "Repair",
      at: [1.5, 4],
      default: 0,
      recover: 6 * DAY,
      keep: 0.45,
      events: [
        [-0.5, "treatment", "Blood transfused; pressure kept just high enough for the brain (permissive hypotension)"],
        [0, "treatment", "Stent graft placed through the groin; leak sealed"],
        [6, "milestone", "In intensive care, watched for kidney injury and gut damage"],
        [6 * DAY, "milestone", "Home; scans of the graft for life"]
      ],
      stages: [[0, "Leak sealed with a graft"], [6, "Recovering in intensive care"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Widened, weak aorta (aneurysm)", at: 0 },
      { label: "Wall tears", at: 0, why: "Wall stress rises with diameter until the wall gives way" },
      { label: "Contained bleed behind the gut", at: 0.05, why: "Tissue at the back of the belly holds the blood in for a while" },
      { label: "Blood loss and shock", at: 2, why: "The leak keeps oozing faster than the body can make up" },
      { label: "Free rupture", at: 6, why: "The clot gives way, often when pressure is pushed up" },
      { label: "Death from blood loss", at: 6.5, why: "Bleeding into the open belly is massive and fast" }
    ]
  });

  S.define({
    id: "ventricular-tachycardia",
    label: "Sustained ventricular tachycardia",
    system: "heart",
    region: ["heart"],
    patient: "68-year-old man with a heart attack ten years ago",
    keywords: ["ventricular tachycardia", "\\bvt\\b", "wide complex tachycardia", "v ?tach"],
    code: ["I47.20", "Ventricular tachycardia, unspecified"],
    where: "Scar in the wall of the left ventricle from an old heart attack",
    mechanism: "Electrical current loops around the edge of an old scar (re-entry), firing the ventricles about 180 times a minute. The heart has too little time to fill, output falls, and the starved muscle can slip into ventricular fibrillation.",
    facts: {
      who: "People with an old heart attack scar or a weak heart (cardiomyopathy)",
      onset: "Sudden",
      symptoms: "Pounding heartbeat, light-headed, chest pain, breathless; some feel surprisingly well at first",
      exam: "Fast regular pulse; pressure may be normal early, which falsely reassures",
      test: "12-lead ECG",
      sign: "Wide, regular, fast complexes on the ECG",
      treatment: "Synchronized electrical cardioversion if unstable; an IV rhythm drug or cardioversion if stable; then a defibrillator (ICD)",
      clock: "Minutes to hours: a stable patient can collapse without warning",
      ifDelayed: "Heart failure, shock, ventricular fibrillation and death",
      mimics: "A fast upper-chamber rhythm with a wide pattern (SVT with aberrancy). Treating it as SVT with verapamil can cause collapse; in a scarred heart, assume VT."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 124, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 180, sbp: 104, rr: 22, spo2: 96, temp: 36.8, harm: 10, stage: "Fast rhythm from the old scar takes over", ecg: "vt" },
      { t: 0.5, hr: 180, sbp: 96, rr: 24, spo2: 95, temp: 36.8, harm: 18, stage: "Heart pumping poorly at this speed" },
      { t: 2, hr: 182, sbp: 86, rr: 26, spo2: 94, temp: 36.8, harm: 30, stage: "Pressure sagging; heart muscle short of oxygen" },
      { t: 4, hr: 185, sbp: 74, rr: 30, spo2: 91, temp: 36.7, harm: 50, stage: "Lungs filling with fluid; shock developing" },
      { t: 6, hr: 190, sbp: 60, rr: 34, spo2: 86, temp: 36.6, harm: 72, stage: "Failing heart; rhythm becoming unstable" },
      { t: 6.5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" },
      { t: 7, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.3, harm: 100, stage: "No electrical activity left (asystole)", ecg: "flat" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 15], [2, 60], [4, 180], [6, 400]], after: 20, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [2, 2.4], [4, 4.0], [6, 7.0], [6.5, 9.0]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Pounding heartbeat and light-headed while watching TV"],
      [0.3, "test", "Pulse 180, pressure 104, awake and talking"],
      [0.4, "test", "ECG: wide, regular, fast rhythm (ventricular tachycardia)"],
      [0.6, "warning", "Wide fast rhythm in a scarred heart is VT until proven otherwise"],
      [1, "test", "Bedside echo: old scar in the front wall, weak pumping"],
      [4, "warning", "Crackles in both lungs; pressure 74; confused"],
      [6, "warning", "Rhythm getting faster and less regular"],
      [6.5, "warning", "Ventricular fibrillation: no pulse"]
    ],
    treat: {
      name: "Synchronized electrical cardioversion under sedation (or an IV rhythm drug if stable), then an implanted defibrillator (ICD)",
      short: "Cardioversion",
      at: [0.5, 2, 5],
      default: 0,
      recover: 3 * DAY,
      keep: 0.2,
      ecg: "q-tinv",
      events: [
        [-0.2, "treatment", "Sedation given; pads on the chest"],
        [0, "treatment", "Synchronized shock restores a normal rhythm"],
        [1, "milestone", "Rhythm drug such as amiodarone started to stop it coming back"],
        [2 * DAY, "milestone", "Defibrillator (ICD) implanted before going home"]
      ],
      stages: [[0, "Normal rhythm restored"], [1, "Watched on the monitor"], [2 * DAY, "Defibrillator in; going home soon"]]
    },
    chain: [
      { label: "Old heart attack scar", at: 0 },
      { label: "Current loops around the scar", at: 0, why: "Scar edges conduct slowly, letting a loop of current spin (re-entry)" },
      { label: "Ventricles beat 180 a minute", at: 0, why: "Each lap of the loop fires the ventricles" },
      { label: "Too little time to fill", at: 0.5, why: "Filling happens between beats, and there is almost no gap" },
      { label: "Low output, starved muscle", at: 2, why: "Low pressure and a racing heart starve the heart muscle itself" },
      { label: "Ventricular fibrillation", at: 6.5, why: "Starved, stretched muscle becomes electrically chaotic" }
    ]
  });

  S.define({
    id: "takotsubo",
    label: "Takotsubo (stress) cardiomyopathy",
    system: "heart",
    region: ["heart"],
    patient: "66-year-old woman, hours after sudden bad news",
    keywords: ["takotsubo", "stress cardiomyopathy", "broken heart syndrome", "apical ballooning"],
    code: ["I51.81", "Takotsubo syndrome"],
    where: "Tip (apex) of the left ventricle, which balloons while the base squeezes hard",
    mechanism: "A surge of stress hormones stuns the heart muscle, hitting the tip of the heart hardest. The muscle is stunned, not dead, so it usually recovers over days to weeks.",
    facts: {
      who: "Mostly women after menopause, after emotional or physical stress",
      onset: "Sudden, hours after the trigger",
      symptoms: "Chest pain and breathlessness exactly like a heart attack",
      exam: "Often normal; sometimes low pressure, a new murmur or crackles",
      test: "Emergency coronary angiogram, then echo or a contrast picture of the left ventricle",
      sign: "Open coronary arteries with a ballooned heart tip (like a Japanese octopus pot)",
      treatment: "Angiogram to rule out a blocked artery, then supportive heart failure care while the muscle recovers",
      clock: "The angiogram is urgent because it cannot be told apart from a heart attack; the muscle itself heals over weeks",
      ifDelayed: "Heart failure, shock, dangerous rhythms from a long QT, clot in the ballooned tip",
      mimics: "Heart attack (STEMI). Calling it stress without an angiogram can miss a blocked artery; adrenaline-type drugs for low pressure can worsen a narrowed heart outflow."
    },
    clock: { max: 60 * DAY, log: true },
    harm: { label: "Heart pumping lost" },
    baseline: { hr: 76, sbp: 128, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 98, sbp: 142, rr: 20, spo2: 97, temp: 36.8, harm: 10, stage: "Stress hormone surge stuns the heart tip", ecg: "ste" },
      { t: 1, hr: 104, sbp: 128, rr: 22, spo2: 96, temp: 36.8, harm: 35, stage: "Tip of the heart balloons and stops squeezing" },
      { t: 6, hr: 110, sbp: 110, rr: 24, spo2: 94, temp: 37.0, harm: 50, stage: "Pumping about half of normal; lungs congested" },
      { t: 24, hr: 106, sbp: 104, rr: 22, spo2: 95, temp: 37.2, harm: 50, stage: "T waves deeply inverted; QT long", ecg: "tinv" },
      { t: 3 * DAY, hr: 96, sbp: 112, rr: 20, spo2: 96, temp: 36.9, harm: 42, stage: "Stunned muscle starting to wake up" },
      { t: 14 * DAY, hr: 84, sbp: 120, rr: 16, spo2: 97, temp: 36.8, harm: 15, stage: "Most of the wall moving again" },
      { t: 42 * DAY, hr: 76, sbp: 126, rr: 14, spo2: 98, temp: 36.8, harm: 3, stage: "Pumping back to normal within weeks" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 20], [6, 600], [24, 900], [72, 300], [336, 15]], after: 10, digits: 0 },
      { label: "BNP", unit: "pg/mL", at: [[0, 80], [24, 1800], [72, 1200], [336, 200], [1008, 60]], after: 50, digits: 0 }
    ],
    events: [
      [0, "symptom", "Crushing chest pain and breathlessness hours after sudden bad news"],
      [0.3, "test", "ECG: ST elevation across the front leads, like a major heart attack"],
      [0.5, "test", "Troponin raised, but less than the ECG would suggest"],
      [1, "test", "Echo: tip of the heart ballooned and still, base squeezing hard"],
      [6, "warning", "Lungs congested; echo checks for outflow narrowing before any pressor"],
      [24, "warning", "Long QT: risk of a twisting fast rhythm (torsades)"],
      [3 * DAY, "milestone", "Echo: the ballooned tip starting to move again"],
      [42 * DAY, "milestone", "Echo: pumping back to normal"]
    ],
    treat: {
      name: "Emergency angiogram to rule out a blocked artery, then supportive heart failure care while the stunned muscle recovers",
      short: "Angiogram",
      at: [1, 6],
      default: 0,
      recover: 21 * DAY,
      keep: 0.1,
      ecg: "tinv",
      events: [
        [0, "test", "Angiogram: coronary arteries open, no blockage"],
        [0.2, "test", "Contrast picture of the ventricle: tip ballooned (takotsubo shape)"],
        [1, "treatment", "Heart failure medicines; QT-lengthening drugs avoided"],
        [4 * DAY, "milestone", "Home; repeat echo in a few weeks"],
        [21 * DAY, "milestone", "Echo: pumping back to normal"]
      ],
      stages: [[0, "Arteries open: takotsubo confirmed"], [1, "Watched on the monitor"], [4 * DAY, "Home, muscle recovering"], [14 * DAY, "Nearly recovered"]]
    },
    chain: [
      { label: "Sudden emotional or physical stress", at: 0 },
      { label: "Stress hormone surge", at: 0, why: "The brain triggers a flood of adrenaline" },
      { label: "Heart tip stunned", at: 0.2, why: "The tip has the most adrenaline receptors and is hit hardest" },
      { label: "Pumping falls, lungs congest", at: 6, why: "A large part of the ventricle stops squeezing" },
      { label: "Muscle recovers over weeks", at: 3 * DAY, why: "Stunned muscle is not dead, so it wakes up again" }
    ]
  });

  S.define({
    id: "rv-infarction",
    label: "Right ventricular infarction",
    system: "heart",
    region: ["heart"],
    patient: "63-year-old man with an inferior heart attack",
    keywords: ["right ventricular infarct", "rv infarct", "inferior (mi|stemi)", "right coronary"],
    code: ["I21.11", "ST elevation myocardial infarction involving right coronary artery"],
    where: "Right ventricle and the bottom (inferior) wall of the left ventricle, fed by the right coronary artery",
    mechanism: "A clot blocks the right coronary artery high up, starving the right ventricle as well as the bottom wall. A weak right ventricle depends on full veins to keep pumping, so anything that drops filling, like nitrates, crashes the pressure.",
    facts: {
      who: "Older adults with heart risk factors; present in up to half of inferior heart attacks",
      onset: "Sudden",
      symptoms: "Heavy chest pain, sweating, nausea, fainting",
      exam: "Low pressure, bulging neck veins, clear lungs (the classic triad); often a slow pulse",
      test: "ECG with a right-sided lead (V4R); echo",
      sign: "ST elevation in the inferior leads and in V4R",
      treatment: "Emergency angioplasty and stent to open the right coronary artery, with IV fluid and no nitrates",
      clock: "Hours: heart muscle dies steadily, most of it within about 6 hours",
      ifDelayed: "Shock, heart block, a large scar, right heart failure",
      mimics: "An ordinary heart attack treated with nitroglycerin. Nitrates pool blood in the veins and can drop the pressure sharply; it is easy to miss without a right-sided ECG lead."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Heart muscle lost" },
    baseline: { hr: 72, sbp: 122, rr: 16, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 58, sbp: 104, rr: 20, spo2: 96, temp: 36.8, harm: 2, stage: "Right coronary blocked; right and bottom walls starved", ecg: "ste" },
      { t: 0.5, hr: 52, sbp: 96, rr: 20, spo2: 96, temp: 36.8, harm: 15, stage: "Right ventricle stiff and weak; slow pulse" },
      { t: 0.75, hr: 50, sbp: 72, rr: 22, spo2: 95, temp: 36.8, harm: 22, stage: "Nitrate given: right heart underfills, pressure crashes" },
      { t: 1.5, hr: 42, sbp: 80, rr: 22, spo2: 95, temp: 36.8, harm: 38, stage: "Complete heart block from a starved conduction node", ecg: "chb" },
      { t: 3, hr: 42, sbp: 82, rr: 22, spo2: 95, temp: 37.0, harm: 60, stage: "Shock with clear lungs; muscle dying" },
      { t: 6, hr: 48, sbp: 86, rr: 22, spo2: 95, temp: 37.2, harm: 80, stage: "Most of the starved muscle has died", ecg: "ste-q" },
      { t: 24, hr: 68, sbp: 98, rr: 18, spo2: 96, temp: 37.6, harm: 90, stage: "Scar forming; heart block easing", ecg: "q-tinv" },
      { t: 7 * DAY, hr: 76, sbp: 108, rr: 16, spo2: 97, temp: 36.8, harm: 90, stage: "Stunned right ventricle partly recovers; scar remains" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 10], [3, 2000], [12, 15000], [24, 20000], [96, 5000], [240, 600]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Heavy chest pain, sweating and nausea"],
      [0.2, "test", "ECG: ST elevation in the bottom (inferior) leads"],
      [0.3, "test", "Right-sided lead V4R: ST elevation, the right ventricle is involved"],
      [0.5, "test", "Pressure low, neck veins full, lungs clear"],
      [0.75, "warning", "Nitrate spray for the pain drops pressure from 96 to 72"],
      [1.5, "warning", "Complete heart block, pulse 42"],
      [3, "test", "Echo: right ventricle enlarged and barely moving"],
      [6, "warning", "Q waves forming: the muscle has died"]
    ],
    treat: {
      name: "Emergency angioplasty and stent to open the right coronary artery, with IV fluid to fill the right heart and no nitrates",
      short: "Stent",
      at: [1, 3, 6],
      default: 0,
      recover: 5 * DAY,
      keep: 0.7,
      ecg: "tinv",
      events: [
        [-0.4, "treatment", "Aspirin and a blood thinner given; nitrates stopped"],
        [-0.3, "treatment", "IV fluid bolus fills the right heart and lifts the pressure"],
        [0, "treatment", "Angioplasty opens the right coronary artery; stent placed"],
        [0.5, "milestone", "Heart block clears as blood returns to the conduction node"],
        [5 * DAY, "milestone", "Home on two antiplatelet drugs and a statin"]
      ],
      stages: [[0, "Artery open; blood back to the right heart"], [1, "Recovering in the cardiac unit"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Clot in the right coronary artery", at: 0 },
      { label: "Right and bottom walls starved", at: 0.05, why: "This artery feeds the right ventricle and bottom wall" },
      { label: "Weak right ventricle", at: 0.5, why: "A starved right ventricle depends on full veins (preload) to pump" },
      { label: "Nitrate cuts filling: shock", at: 0.75, row: 3, why: "Nitrates pool blood in the veins, so the right heart underfills" },
      { label: "Heart block, slow pulse", at: 1.5, row: 3, from: 1, why: "The same artery feeds the conduction node (AV node)" },
      { label: "Low output, clear lungs", at: 1.5, why: "Poor filling plus a slow rate leaves little blood for the left heart" },
      { label: "Starved muscle dies", at: 3, row: 5, from: 1, why: "Every hour without flow turns stunned muscle into scar" }
    ]
  });

  S.define({
    id: "myocarditis",
    label: "Fulminant myocarditis",
    system: "heart",
    region: ["heart"],
    patient: "22-year-old man, a week after a flu-like illness",
    keywords: ["myocarditis", "fulminant myocarditis", "viral myocarditis", "inflamed heart"],
    code: ["B33.22", "Viral myocarditis"],
    where: "Heart muscle of both ventricles, swollen with inflammation",
    mechanism: "A virus, and the immune attack against it, inflames the heart muscle. The swollen muscle pumps weakly and fires dangerous rhythms; if the heart can be supported for a week or two, it often recovers fully.",
    facts: {
      who: "Young, previously healthy adults, often after a viral illness",
      onset: "Over hours to a few days",
      symptoms: "Breathlessness, exhaustion, chest pain, palpitations, fainting",
      exam: "Fast pulse, low pressure, cool hands and feet, crackles, extra heart sound",
      test: "Echo, troponin, ECG; heart MRI or biopsy when stable enough",
      sign: "Weak, thick-walled heart on echo with normal coronary arteries",
      treatment: "Mechanical heart support (VA ECMO or a pump such as Impella) in a specialist center while the heart heals",
      clock: "Hours to days: shock can deepen fast, and support must start before organs fail",
      ifDelayed: "Cardiogenic shock, organ failure, fatal rhythms, death or a transplant",
      mimics: "Viral illness, anxiety or asthma. A young adult with a racing pulse is sent home, then collapses."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 120, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 112, sbp: 112, rr: 22, spo2: 96, temp: 38.0, harm: 5, stage: "Inflammation floods the heart muscle", ecg: "tachy" },
      { t: 6, hr: 124, sbp: 100, rr: 26, spo2: 94, temp: 38.2, harm: 15, stage: "Pumping weakening; lungs starting to congest" },
      { t: 18, hr: 132, sbp: 88, rr: 30, spo2: 92, temp: 38.1, harm: 30, stage: "Swollen, stiff heart; pressure falling", ecg: "low" },
      { t: 36, hr: 140, sbp: 74, rr: 34, spo2: 88, temp: 38.0, harm: 55, stage: "Cardiogenic shock: organs failing", ecg: "wide" },
      { t: 54, hr: 160, sbp: 60, rr: 38, spo2: 84, temp: 37.8, harm: 80, stage: "Runs of a dangerous fast rhythm", ecg: "vt" },
      { t: 60, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 300], [18, 3000], [36, 8000], [60, 12000]], after: 15, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [18, 2.8], [36, 6.0], [54, 10], [60, 13]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Breathless and exhausted a week after a cold with fever"],
      [2, "test", "Pulse 115, cool hands, faint extra heart sound"],
      [3, "test", "Troponin high; ECG changes do not fit one blocked artery"],
      [5, "test", "Echo: whole heart weak and thickened by swelling"],
      [18, "warning", "Lactate rising, urine output falling: cardiogenic shock"],
      [24, "test", "Angiogram: coronary arteries normal"],
      [36, "warning", "QRS widening on the ECG: a bad sign"],
      [54, "warning", "Runs of ventricular tachycardia"],
      [60, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Mechanical circulatory support (VA ECMO or an Impella pump) in a specialist center to carry the heart while it heals",
      short: "ECMO",
      at: [12, 36, 50],
      default: 0,
      recover: 14 * DAY,
      keep: 0.2,
      ecg: "normal",
      events: [
        [-2, "treatment", "Transferred to a center that can provide heart support"],
        [0, "treatment", "VA ECMO started: a machine pumps and oxygenates the blood"],
        [1, "milestone", "Lactate clearing as organs get blood again"],
        [6 * DAY, "milestone", "Heart pumping again; machine removed"],
        [14 * DAY, "milestone", "Home; no competitive sport for 3 to 6 months"]
      ],
      stages: [[0, "On ECMO: the machine carries the circulation"], [3 * DAY, "Heart starting to recover"], [6 * DAY, "Off the machine, on the ward"]]
    },
    chain: [
      { label: "Virus infects the heart", at: 0 },
      { label: "Immune attack inflames muscle", at: 0, why: "Immune cells and swelling injure the heart muscle cells" },
      { label: "Pump weakens", at: 6, why: "Swollen, injured muscle cannot contract well" },
      { label: "Cardiogenic shock", at: 18, why: "Too little blood is pumped to meet the body's needs" },
      { label: "Organ failure", at: 36, row: 4, why: "Kidneys, liver and gut starve for blood" },
      { label: "Fatal rhythms", at: 54, row: 4, from: 2, why: "Inflamed, irritable muscle fires chaotic rhythms" }
    ]
  });

  S.define({
    id: "acute-limb-ischemia",
    label: "Acute limb ischemia",
    system: "heart",
    region: ["legs", "arteries"],
    patient: "74-year-old woman with atrial fibrillation, not on a blood thinner",
    keywords: ["acute limb ischemia", "limb ischaemia", "arterial embolus", "cold (white )?leg", "six p"],
    code: ["I74.3", "Embolism and thrombosis of arteries of the lower extremities"],
    where: "Common femoral artery at the top of the right thigh",
    mechanism: "A clot formed in the quivering upper chamber of the heart breaks free and lodges in the main leg artery. Below it, nerves stop working within hours and muscle starts to die after about 6 hours.",
    facts: {
      who: "Atrial fibrillation, recent heart attack, known artery disease",
      onset: "Sudden with a clot from the heart; slower with a clot on a narrowed artery",
      symptoms: "Sudden severe leg pain, cold, pale, numb, weak leg",
      exam: "The six Ps: pain, pallor, pulselessness, cold (poikilothermia), numbness (paresthesia), paralysis",
      test: "Handheld Doppler at the ankle; CT angiogram",
      sign: "No pulse or Doppler signal below the blockage",
      treatment: "Heparin at once, then surgical or catheter clot removal",
      clock: "About 6 hours before muscle death becomes permanent",
      ifDelayed: "Dead muscle, amputation, kidney injury from muscle breakdown",
      mimics: "Sciatica, a pulled muscle or a vein clot (DVT). The pain is blamed on the back and nobody checks the pulses while the 6-hour window closes."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Leg muscle lost" },
    baseline: { hr: 82, sbp: 138, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 150, rr: 18, spo2: 96, temp: 36.8, harm: 0, stage: "Clot from the heart lodges in the thigh artery", ecg: "af" },
      { t: 1, hr: 100, sbp: 152, rr: 18, spo2: 96, temp: 36.8, harm: 5, stage: "Leg cold, pale and painful; pulses gone" },
      { t: 3, hr: 104, sbp: 148, rr: 20, spo2: 96, temp: 36.9, harm: 15, stage: "Numbness spreading: nerves starve first" },
      { t: 6, hr: 108, sbp: 144, rr: 20, spo2: 96, temp: 37.0, harm: 40, stage: "Foot weak: muscle starting to die" },
      { t: 12, hr: 112, sbp: 138, rr: 22, spo2: 95, temp: 37.4, harm: 70, stage: "Calf hard and paralysed; damage turning permanent" },
      { t: 24, hr: 116, sbp: 132, rr: 22, spo2: 95, temp: 37.8, harm: 90, stage: "Fixed mottling: the leg cannot be saved" },
      { t: 72, hr: 112, sbp: 128, rr: 22, spo2: 95, temp: 38.2, harm: 100, stage: "Dead leg (gangrene); amputation needed" }
    ],
    markers: [
      { label: "CK", unit: "IU/L", at: [[0, 100], [3, 300], [6, 1500], [12, 8000], [24, 25000], [72, 40000]], after: 150, digits: 0 },
      { label: "Potassium", unit: "mmol/L", at: [[0, 4.1], [12, 4.6], [24, 5.2], [72, 5.6]], after: 4.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden severe pain in the right leg while sitting"],
      [0.3, "test", "Leg cold and white; no pulse at the groin or foot; heartbeat irregular"],
      [0.5, "test", "Handheld Doppler: no arterial signal at the ankle"],
      [1, "test", "CT angiogram: clot blocking the common femoral artery"],
      [3, "warning", "Numb foot: nerves are the first to suffer"],
      [6, "warning", "Cannot wiggle the toes: muscle is dying"],
      [12, "warning", "Calf rock-hard and tender"],
      [24, "warning", "Mottling that does not blanch: the leg cannot be saved"],
      [72, "milestone", "Gangrene; amputation is the only option"]
    ],
    treat: {
      name: "Heparin at once, then surgery to pull the clot out (embolectomy) or catheter clot removal, opening the calf compartments if they swell",
      short: "Clot removal",
      at: [2, 6, 12],
      default: 0,
      recover: 5 * DAY,
      keep: 0.9,
      ecg: "af",
      events: [
        [-1, "treatment", "Heparin started into a vein to stop the clot growing"],
        [0, "treatment", "Surgery through the groin pulls the clot out; pulses return"],
        [1, "warning", "Watch for calf swelling (compartment syndrome) as blood returns"],
        [3 * DAY, "milestone", "Long-term blood thinner started for the atrial fibrillation"]
      ],
      stages: [[0, "Clot removed; blood back in the leg"], [1, "Watched for calf swelling"], [2 * DAY, "On the ward, leg healing"]]
    },
    chain: [
      { label: "Atrial fibrillation", at: 0 },
      { label: "Clot in the upper heart chamber", at: 0, why: "Blood pools and clots in the quivering left atrium" },
      { label: "Clot blocks the leg artery", at: 0, why: "The clot breaks free and travels down the aorta" },
      { label: "Nerves starve", at: 3, why: "Nerves are the tissue most sensitive to lost blood flow" },
      { label: "Muscle dies", at: 6, why: "After about 6 hours without flow, muscle death becomes permanent" },
      { label: "Leg lost", at: 24, why: "Dead muscle and skin cannot recover" }
    ]
  });

  S.define({
    id: "complete-heart-block",
    label: "Complete heart block",
    system: "heart",
    region: ["heart"],
    patient: "78-year-old man with dizzy spells for a week",
    keywords: ["complete heart block", "third degree (av )?block", "chb", "stokes.adams"],
    code: ["I44.2", "Atrioventricular block, complete"],
    where: "The heart's wiring between the upper and lower chambers (AV node and bundle branches)",
    mechanism: "Scarring of the conduction system with age stops every signal from the upper chambers reaching the lower chambers. A slow backup pacemaker in the ventricles takes over, which can pause or stop without warning.",
    facts: {
      who: "Older adults with wear and scarring of the conduction system; also heart attack, Lyme disease, some drugs",
      onset: "Sudden or over days",
      symptoms: "Dizziness, fainting without warning (Stokes-Adams attacks), tiredness, breathlessness",
      exam: "Slow regular pulse around 30 to 40; pressure can look normal",
      test: "12-lead ECG; check potassium and rate-slowing drugs",
      sign: "P waves and QRS complexes beating independently on the ECG",
      treatment: "Temporary pacing through the skin or a vein, then a permanent pacemaker",
      clock: "Hours to days: any pause in the backup rhythm can be fatal",
      ifDelayed: "Falls and injuries from fainting, heart failure, sudden death",
      mimics: "A simple faint or old age. If nobody counts the pulse, the patient goes home and the next pause can be fatal."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 132, rr: 16, spo2: 96, temp: 36.7 },
    course: [
      { t: 0, hr: 36, sbp: 138, rr: 18, spo2: 96, temp: 36.7, harm: 8, stage: "Signals no longer cross from upper to lower chambers", ecg: "chb" },
      { t: 6, hr: 35, sbp: 132, rr: 18, spo2: 96, temp: 36.7, harm: 12, stage: "Slow backup rhythm; dizzy, tired, breathless on effort" },
      { t: 24, hr: 34, sbp: 122, rr: 20, spo2: 95, temp: 36.7, harm: 20, stage: "Fainting spells as the backup rhythm pauses" },
      { t: 3 * DAY, hr: 32, sbp: 108, rr: 22, spo2: 94, temp: 36.7, harm: 30, stage: "Heart failure: fluid in the lungs and legs" },
      { t: 7 * DAY, hr: 30, sbp: 96, rr: 24, spo2: 92, temp: 36.6, harm: 42, stage: "Kidneys failing from low output" },
      { t: 14 * DAY, hr: 28, sbp: 88, rr: 24, spo2: 91, temp: 36.6, harm: 55, stage: "Long pauses; any one could be fatal" }
    ],
    markers: [
      { label: "Creatinine", unit: "mg/dL", at: [[0, 1.1], [72, 1.5], [168, 2.2], [336, 2.8]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Dizzy spells and tiredness for a week; fainted in the kitchen"],
      [0.3, "test", "Pulse 36 and regular; pressure normal"],
      [0.5, "test", "ECG: P waves and QRS complexes march independently (complete heart block)"],
      [1, "test", "Potassium normal; no rate-slowing drugs or digoxin to blame"],
      [1.5, "test", "No ST elevation: not caused by a heart attack"],
      [24, "warning", "Faints on the monitor: 8-second pause"],
      [3 * DAY, "warning", "Breathless lying flat; ankles swollen"],
      [7 * DAY, "warning", "Creatinine rising: kidneys short of blood"],
      [14 * DAY, "warning", "Backup rhythm slowing toward 28"]
    ],
    treat: {
      name: "Temporary pacing through the skin or a vein, then a permanent pacemaker",
      short: "Pacemaker",
      at: [2, 24, 7 * DAY],
      default: 0,
      recover: 2 * DAY,
      keep: 0.05,
      ecg: "wide",
      events: [
        [-0.3, "treatment", "Atropine does little; pacing pads on the chest take over the rate"],
        [0, "treatment", "Temporary pacing wire passed through a neck vein"],
        [1 * DAY, "treatment", "Permanent pacemaker implanted under the collarbone"],
        [2 * DAY, "milestone", "Home; pacemaker checks every few months"]
      ],
      stages: [[0, "Paced at a steady rate"], [1 * DAY, "Permanent pacemaker in"], [2 * DAY, "Home"]]
    },
    chain: [
      { label: "Scarring of the heart's wiring", at: 0 },
      { label: "Upper and lower chambers cut off", at: 0, why: "Fibrosis breaks the path through the AV node and bundles" },
      { label: "Slow backup rhythm", at: 0, why: "The ventricles fire on their own at 30 to 40 a minute" },
      { label: "Pauses and faints", at: 24, row: 3, why: "The backup rhythm is unreliable; pauses starve the brain" },
      { label: "Heart failure", at: 3 * DAY, row: 3, from: 2, why: "Too few beats to meet the body's needs; fluid backs up" },
      { label: "Kidney failure, sudden death", at: 7 * DAY, why: "Low output starves the organs, and any pause can be the last" }
    ]
  });

  S.define({
    id: "scad",
    label: "Spontaneous coronary artery dissection",
    system: "heart",
    region: ["heart"],
    patient: "38-year-old woman, three weeks after giving birth",
    sex: "f",
    keywords: ["scad", "spontaneous coronary artery dissection", "coronary dissection", "postpartum heart attack"],
    code: ["I25.42", "Coronary artery dissection"],
    where: "Front coronary artery (LAD), where blood tracks into the artery wall",
    mechanism: "A tear or bleed inside the wall of a heart artery forms a pocket of blood that pinches the artery closed. It is not caused by cholesterol plaque, and the wall usually heals by itself over weeks.",
    facts: {
      who: "Young and middle-aged women, often around pregnancy, with fibromuscular dysplasia or after intense stress or exertion",
      onset: "Sudden",
      symptoms: "Chest pain or pressure, arm or jaw pain, breathlessness, sweating",
      exam: "Often normal",
      test: "ECG and troponin, then a careful coronary angiogram",
      sign: "Long, smooth narrowing of an artery on angiogram with no plaque",
      treatment: "Angiogram, then mostly medicine while the tear heals; a stent or bypass only if flow stays blocked",
      clock: "Hours: heart muscle dies while the artery is pinched shut",
      ifDelayed: "Heart attack with permanent scar, heart failure, dangerous rhythms",
      mimics: "Anxiety, reflux or a panic attack. Young women without risk factors are sent home; clot-busters or forceful stenting can extend the tear."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Heart muscle lost" },
    baseline: { hr: 76, sbp: 118, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 20, spo2: 98, temp: 36.8, harm: 2, stage: "Heart artery wall tears; blood pools inside it", ecg: "std" },
      { t: 1, hr: 104, sbp: 122, rr: 22, spo2: 97, temp: 36.8, harm: 12, stage: "Blood in the wall pinches the artery shut", ecg: "ste" },
      { t: 3, hr: 108, sbp: 116, rr: 22, spo2: 96, temp: 36.9, harm: 35, stage: "Front wall of the heart starved and dying" },
      { t: 6, hr: 110, sbp: 110, rr: 24, spo2: 95, temp: 37.2, harm: 60, stage: "Most of the starved muscle has died", ecg: "ste-q" },
      { t: 24, hr: 98, sbp: 108, rr: 20, spo2: 95, temp: 37.6, harm: 70, stage: "Heart weakened; risk of rhythm problems" },
      { t: 7 * DAY, hr: 86, sbp: 112, rr: 18, spo2: 96, temp: 36.8, harm: 70, stage: "Artery heals, but the dead muscle is now scar", ecg: "q-tinv" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 8], [3, 1500], [12, 12000], [24, 15000], [168, 800]], after: 30, digits: 0 }
    ],
    events: [
      [0, "symptom", "Chest pressure and arm ache while feeding the baby"],
      [0.5, "warning", "Put down to anxiety or reflux; no ECG done yet"],
      [1, "test", "ECG: ST elevation across the front leads"],
      [1.5, "test", "Troponin raised"],
      [3, "test", "Echo: front wall and tip of the heart not moving"],
      [6, "warning", "Q waves: front wall muscle has died"],
      [24, "warning", "Runs of ventricular tachycardia on the monitor"],
      [7 * DAY, "milestone", "Torn artery heals by itself over weeks; the scar does not"]
    ],
    treat: {
      name: "Urgent coronary angiogram, then aspirin and a beta blocker while the tear heals; a stent or bypass only if the artery stays blocked",
      short: "Angiogram",
      at: [1, 4],
      default: 0,
      recover: 5 * DAY,
      keep: 0.7,
      ecg: "tinv",
      events: [
        [0, "test", "Angiogram: long smooth narrowing of the front artery, no plaque (SCAD)"],
        [0.3, "treatment", "Flow blocked with ongoing pain: artery carefully reopened"],
        [0.5, "milestone", "Clot-busters and routine stenting avoided: they can extend the tear"],
        [5 * DAY, "milestone", "Home on a beta blocker; scans for fibromuscular dysplasia"]
      ],
      stages: [[0, "Angiogram confirms the tear"], [1, "Watched in the cardiac unit"], [3 * DAY, "On the ward; artery healing"]]
    },
    chain: [
      { label: "Artery wall weakened", at: 0 },
      { label: "Tear or bleed inside the wall", at: 0, why: "Hormone changes around pregnancy and stress strain the wall" },
      { label: "Artery pinched shut", at: 1, why: "Blood trapped in the wall (intramural hematoma) bulges inward" },
      { label: "Front wall of the heart starved", at: 1, why: "No blood gets past the pinched segment" },
      { label: "Heart muscle dies", at: 3, why: "Muscle dies within hours without flow" },
      { label: "Weak heart, dangerous rhythms", at: 24, why: "Scarred muscle pumps less and can fire chaotic rhythms" }
    ]
  });

  S.define({
    id: "papillary-muscle-rupture",
    label: "Papillary muscle rupture",
    system: "heart",
    region: ["heart", "lungs"],
    patient: "70-year-old man, four days after chest pain he ignored",
    keywords: ["papillary muscle rupture", "acute mitral regurgitation", "flail mitral", "mechanical complication"],
    code: ["I23.5", "Rupture of papillary muscle as current complication following acute myocardial infarction"],
    where: "Muscle that anchors the mitral valve inside the left ventricle, usually the one at the back (posteromedial)",
    mechanism: "Days after a heart attack, the dead papillary muscle tears and the mitral valve flails open. With each beat, much of the blood goes backward into the lungs instead of forward to the body.",
    facts: {
      who: "Two to seven days after a heart attack, often an inferior one, especially if it was never treated",
      onset: "Sudden",
      symptoms: "Sudden severe breathlessness, frothy sputum, collapse",
      exam: "Crackles in both lungs, low pressure; the new murmur can be soft or silent",
      test: "Bedside echo",
      sign: "Flail mitral leaflet with a torn muscle head and severe leak on echo",
      treatment: "Emergency mitral valve surgery, bridged with a breathing machine and a balloon pump or other heart support",
      clock: "Hours: most untreated patients die within a day",
      ifDelayed: "Cardiogenic shock, organ failure, death",
      mimics: "Pneumonia or ordinary heart failure. Diuretics on the ward buy little time while a surgical emergency progresses; the murmur may be soft or absent."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 118, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 118, sbp: 92, rr: 30, spo2: 88, temp: 37.4, harm: 20, stage: "Valve anchor muscle snaps; mitral valve flails", ecg: "q-tinv" },
      { t: 0.5, hr: 126, sbp: 84, rr: 34, spo2: 84, temp: 37.4, harm: 35, stage: "Blood floods back into the lungs (flash pulmonary edema)", ecg: "tachy" },
      { t: 2, hr: 132, sbp: 76, rr: 36, spo2: 80, temp: 37.3, harm: 50, stage: "Cardiogenic shock; frothy pink sputum" },
      { t: 6, hr: 138, sbp: 68, rr: 38, spo2: 78, temp: 37.0, harm: 68, stage: "Organs failing; lactate climbing" },
      { t: 12, hr: 140, sbp: 58, rr: 40, spo2: 72, temp: 36.8, harm: 85, stage: "Heart exhausted; breathing failing" },
      { t: 18, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.4, harm: 100, stage: "Cardiac arrest; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 2.5], [2, 4.0], [6, 6.5], [12, 10], [18, 14]], after: 1.2, digits: 1 },
      { label: "Troponin", unit: "ng/L", at: [[0, 6000], [6, 6500], [18, 7000]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Sudden severe breathlessness four days after ignored chest pain"],
      [0.2, "test", "New murmur, soft and short because pressures equalize fast"],
      [0.3, "test", "Crackles throughout both lungs; oxygen 88 percent"],
      [0.5, "test", "Chest X-ray: both lungs white with fluid"],
      [1, "test", "Echo: flail mitral leaflet with a torn muscle head; severe leak"],
      [2, "warning", "Pressure 76 and falling: cardiogenic shock"],
      [6, "warning", "Lactate over 6; kidneys shutting down"],
      [12, "warning", "Exhausted; breathing failing"],
      [18, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Emergency mitral valve repair or replacement, bridged with a breathing machine and a balloon pump or other heart support",
      short: "Surgery",
      at: [2, 8],
      default: 0,
      recover: 10 * DAY,
      keep: 0.4,
      ecg: "q-tinv",
      events: [
        [-1, "treatment", "Breathing machine; a balloon pump in the aorta pushes blood forward"],
        [0, "treatment", "Emergency surgery: mitral valve replaced, often with bypass grafts"],
        [2 * DAY, "milestone", "Off the breathing machine"],
        [10 * DAY, "milestone", "Home after a long intensive care stay"]
      ],
      stages: [[0, "New valve in; heart supported"], [1 * DAY, "Recovering in intensive care"], [5 * DAY, "On the ward"]]
    },
    chain: [
      { label: "Heart attack days earlier", at: 0 },
      { label: "Papillary muscle tears", at: 0, why: "Dead muscle softens over two to seven days, then gives way" },
      { label: "Mitral valve flails open", at: 0, why: "The valve loses its anchor" },
      { label: "Lungs flood with blood", at: 0.5, row: 3, why: "Each beat sends blood backward into a small, stiff left atrium" },
      { label: "Forward flow falls: shock", at: 2, row: 3, from: 2, why: "Much of each beat goes backward instead of to the body" },
      { label: "Organ failure and death", at: 6, why: "Low oxygen and low pressure starve every organ" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
