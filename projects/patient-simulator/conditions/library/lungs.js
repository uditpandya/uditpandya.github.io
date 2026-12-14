/*
 * Condition library: lungs and airway.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "tension-pneumothorax",
    label: "Tension pneumothorax",
    system: "lungs",
    region: ["lungs", "heart"],
    patient: "28-year-old man after a car crash, with broken ribs",
    keywords: ["tension pneumothorax", "pneumothorax", "collapsed lung", "air in the chest"],
    code: ["S27.0XXA", "Traumatic pneumothorax, initial encounter"],
    where: "Right side of the chest, between the lung and the chest wall",
    mechanism: "A tear in the lung lets air into the chest with every breath but not out again, like a one-way valve. Pressure builds until it collapses the lung and kinks the big veins returning blood to the heart.",
    facts: {
      who: "Chest trauma, people on a breathing machine, after chest procedures; rarely a spontaneous collapse",
      onset: "Minutes",
      symptoms: "Sudden breathlessness, chest pain, agitation, then collapse",
      exam: "No breath sounds on one side, hollow drum-like sound when tapped, low pressure, bulging neck veins; windpipe shift is a late sign",
      test: "None should delay treatment; bedside ultrasound shows no lung sliding",
      sign: "A clinical diagnosis: absent breath sounds on one side with low pressure",
      treatment: "Immediate needle or finger decompression of the chest, then a chest tube",
      clock: "Minutes: once pressure falls, arrest can follow within minutes",
      ifDelayed: "Cardiac arrest with a rhythm but no pulse (PEA), death",
      mimics: "Simple pneumothorax, asthma or cardiac tamponade. Waiting for a chest X-ray, or pushing air in with a breathing machine, speeds the collapse."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 124, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 110, sbp: 124, rr: 28, spo2: 94, temp: 36.8, harm: 5, stage: "Air leaks out of the torn lung; one-way valve" },
      { t: 0.1, hr: 124, sbp: 112, rr: 34, spo2: 89, temp: 36.8, harm: 15, stage: "Trapped air under pressure collapses the lung" },
      { t: 0.25, hr: 136, sbp: 92, rr: 38, spo2: 84, temp: 36.7, harm: 35, stage: "Pressure pushes the heart and big veins aside" },
      { t: 0.5, hr: 146, sbp: 72, rr: 40, spo2: 78, temp: 36.6, harm: 60, stage: "Blood cannot return to the heart: shock" },
      { t: 0.75, hr: 60, sbp: 48, rr: 8, spo2: 62, temp: 36.5, harm: 90, stage: "Gasping; heart rate slowing before arrest" },
      { t: 1, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.4, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [0.25, 2.5], [0.5, 4.5], [0.75, 7.0], [1, 9.0]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Chest pain and breathlessness after the crash"],
      [0.05, "test", "No breath sounds on the right; chest sounds hollow when tapped"],
      [0.15, "warning", "Neck veins bulging; windpipe shifting to the left (late sign)"],
      [0.2, "test", "Bedside ultrasound: no lung sliding on the right"],
      [0.3, "warning", "Waiting for a chest X-ray wastes the minutes that matter"],
      [0.5, "warning", "Pressure 72: blood cannot get back to the heart"],
      [0.75, "warning", "Gasping, pulse slowing"],
      [1, "warning", "Cardiac arrest with electrical activity but no pulse (PEA)"]
    ],
    treat: {
      name: "Immediate needle or finger decompression of the chest, then a chest tube",
      short: "Decompression",
      at: [0.1, 0.25, 0.5],
      default: 0,
      recover: 2 * DAY,
      keep: 0.1,
      events: [
        [0, "treatment", "Needle into the chest wall: a rush of air, pressure rises"],
        [0.2, "treatment", "Chest tube placed between the ribs"],
        [1 * DAY, "milestone", "Lung re-expanded on the chest X-ray"],
        [2 * DAY, "milestone", "Tube out once the air leak seals"]
      ],
      stages: [[0, "Pressure released; lung re-expanding"], [0.2, "Chest tube draining air"], [1 * DAY, "Lung up; tube still in"]]
    },
    chain: [
      { label: "Lung torn", at: 0 },
      { label: "One-way air leak", at: 0, why: "A flap lets air out of the lung but not back" },
      { label: "Pressure builds in the chest", at: 0.1, why: "Every breath adds air that cannot escape" },
      { label: "Lung collapses", at: 0.1, row: 3, why: "Trapped air squashes the lung, so oxygen falls" },
      { label: "Veins to the heart kinked", at: 0.25, row: 3, from: 2, why: "Pressure shoves the heart and big veins aside, blocking return" },
      { label: "Shock and arrest", at: 0.5, why: "No blood in means no blood out" }
    ]
  });

  S.define({
    id: "status-asthmaticus",
    label: "Life-threatening asthma (status asthmaticus)",
    system: "lungs",
    region: ["airway", "lungs"],
    patient: "19-year-old with asthma, three days into a cold",
    keywords: ["status asthmaticus", "severe asthma", "asthma attack", "silent chest"],
    code: ["J45.902", "Unspecified asthma with status asthmaticus"],
    where: "Small airways of both lungs",
    mechanism: "Airways tighten, swell and fill with mucus plugs, so air gets in but cannot get out. Breathing against trapped air exhausts the muscles, carbon dioxide builds up, and breathing stops.",
    facts: {
      who: "People with asthma, especially with past intensive care stays, poor control or a viral trigger",
      onset: "Hours to a day or two",
      symptoms: "Wheeze, tight chest, cannot finish sentences, inhaler not helping",
      exam: "Fast breathing and pulse, neck muscles working, pulse fades on breathing in; a quiet chest is a danger sign",
      test: "Peak flow and blood gas",
      sign: "A normal or rising carbon dioxide in a breathless asthmatic means exhaustion",
      treatment: "Repeated nebulized bronchodilators, steroids and IV magnesium; intensive care and a breathing machine if tiring",
      clock: "Hours: exhaustion can arrive suddenly after a long struggle",
      ifDelayed: "Respiratory arrest, brain injury from low oxygen, death",
      mimics: "A panic attack, or improvement. A quieter chest and a 'normal' carbon dioxide look reassuring but mean the patient is tiring; sedatives for agitation can stop breathing."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 118, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 118, sbp: 132, rr: 30, spo2: 93, temp: 37.2, harm: 5, stage: "Airways tighten, swell and clog with mucus" },
      { t: 1, hr: 126, sbp: 128, rr: 34, spo2: 91, temp: 37.2, harm: 12, stage: "Breathing hard; air trapped in the lungs" },
      { t: 3, hr: 134, sbp: 120, rr: 36, spo2: 89, temp: 37.3, harm: 25, stage: "Speaking in single words; neck muscles working" },
      { t: 6, hr: 140, sbp: 110, rr: 32, spo2: 86, temp: 37.3, harm: 45, stage: "Tiring: carbon dioxide stops falling" },
      { t: 9, hr: 146, sbp: 96, rr: 22, spo2: 80, temp: 37.2, harm: 70, stage: "Silent chest: too little air moving to wheeze" },
      { t: 11, hr: 70, sbp: 70, rr: 8, spo2: 65, temp: 37.0, harm: 92, stage: "Exhausted and drowsy; breathing slowing" },
      { t: 12, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.8, harm: 100, stage: "Breathing stopped, then circulation has stopped" }
    ],
    markers: [
      { label: "Carbon dioxide (PaCO2)", unit: "mmHg", at: [[0, 32], [3, 36], [6, 42], [9, 60], [11, 85], [12, 95]], after: 38, digits: 0 },
      { label: "Peak flow, percent of best", unit: "%", at: [[0, 45], [3, 35], [6, 28], [9, 18], [11, 10]], after: 90, digits: 0 }
    ],
    events: [
      [0, "symptom", "Wheezing and tight chest three days into a cold; inhaler not helping"],
      [0.5, "test", "Peak flow 45 percent of personal best; oxygen 93 percent"],
      [1, "test", "Pulse 126, breathing 34; neck muscles working to breathe"],
      [3, "warning", "Can only speak one or two words at a time"],
      [6, "warning", "Blood gas: carbon dioxide back to normal, a sign of tiring, not improvement"],
      [9, "warning", "Silent chest: the wheeze has gone because almost no air is moving"],
      [11, "warning", "Drowsy and confused; carbon dioxide very high"],
      [12, "warning", "Respiratory arrest, then cardiac arrest"]
    ],
    treat: {
      name: "Back-to-back nebulized albuterol and ipratropium, steroids and IV magnesium, with intensive care and a breathing machine if tiring",
      short: "Nebulizers",
      at: [1, 6, 9],
      default: 0,
      recover: 2 * DAY,
      keep: 0.05,
      events: [
        [0, "treatment", "Back-to-back albuterol and ipratropium nebulizers with oxygen"],
        [0.1, "treatment", "Steroids and IV magnesium given; intensive care alerted"],
        [2, "milestone", "Peak flow climbing; talking in full sentences"],
        [2 * DAY, "milestone", "Home with a steroid course and an asthma action plan"]
      ],
      stages: [[0, "Airways opening with treatment"], [2, "Breathing easier; watched closely"], [1 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Trigger (viral cold)", at: 0 },
      { label: "Airways narrow and clog", at: 0, why: "Inflammation, muscle spasm and mucus plugs narrow the tubes" },
      { label: "Air trapped in the lungs", at: 1, why: "Air gets in more easily than it gets out" },
      { label: "Breathing muscles tire", at: 6, why: "Each breath takes huge effort against the trapped air" },
      { label: "Carbon dioxide builds up", at: 9, why: "Tired muscles move too little air" },
      { label: "Respiratory arrest", at: 12, why: "Acid blood and low oxygen stop breathing, then the heart" }
    ]
  });

  S.define({
    id: "acute-heart-failure",
    label: "Flash pulmonary edema (acute heart failure)",
    system: "lungs",
    region: ["lungs", "heart"],
    patient: "74-year-old woman with long-standing high blood pressure",
    keywords: ["flash pulmonary edema", "acute heart failure", "pulmonary oedema", "scape"],
    code: ["I50.31", "Acute diastolic (congestive) heart failure"],
    where: "Air sacs of both lungs, flooded because a stiff left ventricle cannot fill",
    mechanism: "A surge in blood pressure hits a thick, stiff left ventricle that cannot relax to take in blood. Pressure backs up into the lungs and fluid is forced into the air sacs within minutes, which raises stress hormones and pressure further.",
    facts: {
      who: "Older adults with high blood pressure, a stiff heart, kidney artery narrowing or a heart attack",
      onset: "Minutes to an hour, often at night",
      symptoms: "Sudden severe breathlessness, must sit up, pink frothy sputum, terror",
      exam: "Very high pressure, crackles up both lungs, cold sweaty skin",
      test: "Bedside lung ultrasound; chest X-ray; ECG and troponin for a cause",
      sign: "Many B-lines on lung ultrasound; fluid in both lungs on X-ray",
      treatment: "Non-invasive breathing support (CPAP or BiPAP) with nitroglycerin to drop the pressure, then a diuretic",
      clock: "Minutes to hours: breathing muscles tire and oxygen falls fast",
      ifDelayed: "Exhaustion, need for a breathing tube, heart attack from low oxygen, arrest",
      mimics: "Pneumonia or COPD. Antibiotics or nebulizers waste time; many of these patients are not overloaded, so diuretics alone act too slowly."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 142, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 118, sbp: 210, rr: 32, spo2: 86, temp: 36.8, harm: 10, stage: "Pressure surge; fluid shifts into the lungs", ecg: "tachy" },
      { t: 0.5, hr: 124, sbp: 218, rr: 36, spo2: 82, temp: 36.8, harm: 22, stage: "Air sacs flooding; frothy sputum" },
      { t: 1, hr: 128, sbp: 212, rr: 38, spo2: 78, temp: 36.8, harm: 35, stage: "Fear and air hunger push pressure higher" },
      { t: 2, hr: 132, sbp: 190, rr: 40, spo2: 74, temp: 36.8, harm: 52, stage: "Breathing muscles tiring; carbon dioxide rising" },
      { t: 4, hr: 128, sbp: 150, rr: 30, spo2: 66, temp: 36.7, harm: 75, stage: "Exhausted, drowsy; heart short of oxygen", ecg: "std" },
      { t: 5.5, hr: 50, sbp: 80, rr: 8, spo2: 55, temp: 36.6, harm: 94, stage: "Breathing failing; heart slowing", ecg: "brady" },
      { t: 6, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Cardiac arrest; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "BNP", unit: "pg/mL", at: [[0, 1200], [2, 1500], [6, 1800]], after: 300, digits: 0 },
      { label: "Carbon dioxide (PaCO2)", unit: "mmHg", at: [[0, 38], [1, 44], [2, 52], [4, 70], [5.5, 90]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Woke at night gasping for air; must sit bolt upright"],
      [0.1, "test", "Pressure 210/120; crackles up to the top of both lungs"],
      [0.2, "test", "Pink frothy sputum; cold and sweaty"],
      [0.3, "test", "Bedside ultrasound: B-lines throughout both lungs"],
      [0.5, "test", "Chest X-ray: fluid fanning out from the center of both lungs"],
      [0.6, "test", "ECG: fast sinus rhythm with strain, no ST elevation"],
      [2, "warning", "Blood gas: carbon dioxide rising as the breathing muscles tire"],
      [5.5, "warning", "Drowsy and barely breathing"],
      [6, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Non-invasive breathing support (CPAP or BiPAP) with nitroglycerin to drop the pressure fast, then a diuretic",
      short: "CPAP",
      at: [0.5, 2, 4],
      default: 0,
      recover: 3 * DAY,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "Tight-fitting mask pushes air in under pressure (CPAP)"],
        [0, "treatment", "Nitroglycerin under the tongue, then into a vein, to drop pressure"],
        [0.5, "milestone", "Pressure falling, breathing slowing, oxygen climbing"],
        [1, "treatment", "Diuretic given once the pressure is controlled"],
        [3 * DAY, "milestone", "Home on blood pressure medicines; cause looked for"]
      ],
      stages: [[0, "Air pressure and nitrates pushing fluid back"], [1, "Breathing settling"], [1 * DAY, "On the ward"]]
    },
    chain: [
      { label: "Stiff left ventricle", at: 0 },
      { label: "Sudden pressure surge", at: 0, why: "A trigger such as salt, missed pills or ischemia tightens the arteries" },
      { label: "Pressure backs into the lungs", at: 0, why: "The stiff ventricle cannot accept blood, so pressure rises behind it" },
      { label: "Air sacs flood", at: 0.3, why: "High pressure in lung capillaries forces fluid out" },
      { label: "Low oxygen, more stress", at: 1, why: "Air hunger releases stress hormones that raise pressure again" },
      { label: "Respiratory failure, arrest", at: 4, why: "Tired muscles and flooded lungs cannot keep oxygen up" }
    ]
  });

  S.define({
    id: "copd-exacerbation",
    label: "COPD exacerbation with respiratory failure",
    system: "lungs",
    region: ["lungs", "airway"],
    patient: "68-year-old former smoker with severe COPD",
    keywords: ["copd exacerbation", "hypercapnic respiratory failure", "aecopd", "co2 retention", "emphysema flare"],
    code: ["J44.1", "Chronic obstructive pulmonary disease with (acute) exacerbation"],
    where: "Narrowed, inflamed airways and damaged air sacs of both lungs",
    mechanism: "A chest infection inflames already damaged airways, trapping air. The overworked breathing muscles cannot clear carbon dioxide, which turns the blood acidic and sedates the brain, so breathing slows further.",
    facts: {
      who: "Long-term smokers with COPD, often with a chest infection",
      onset: "Over hours to days",
      symptoms: "Worse breathlessness, more cough and colored sputum, morning headache, drowsiness",
      exam: "Wheeze, pursed lips, neck muscles working, flapping tremor of the hands, confusion",
      test: "Blood gas",
      sign: "High carbon dioxide with acidic blood on the blood gas",
      treatment: "Non-invasive ventilation (BiPAP) with oxygen kept at 88 to 92 percent, nebulizers, steroids and antibiotics",
      clock: "Hours: acid levels predict who needs breathing support",
      ifDelayed: "Coma from carbon dioxide (CO2 narcosis), respiratory arrest, need for a breathing tube",
      mimics: "Heart failure, a collapsed lung or just being tired. Drowsiness is mistaken for sleep, and high-flow oxygen or sedatives push carbon dioxide higher."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 88, sbp: 136, rr: 20, spo2: 90, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 142, rr: 28, spo2: 84, temp: 37.6, harm: 8, stage: "Chest infection tips weak lungs into failure" },
      { t: 3, hr: 110, sbp: 146, rr: 30, spo2: 83, temp: 37.8, harm: 15, stage: "Breathing harder; air trapped behind narrow airways" },
      { t: 8, hr: 114, sbp: 148, rr: 32, spo2: 82, temp: 37.9, harm: 25, stage: "Carbon dioxide rising; blood turning acidic" },
      { t: 16, hr: 118, sbp: 150, rr: 26, spo2: 80, temp: 38.0, harm: 42, stage: "Muscles tiring; drowsy and confused" },
      { t: 24, hr: 120, sbp: 140, rr: 18, spo2: 76, temp: 38.0, harm: 62, stage: "Carbon dioxide coma setting in; breathing slowing" },
      { t: 32, hr: 100, sbp: 110, rr: 10, spo2: 68, temp: 37.8, harm: 85, stage: "Unrousable; heart rhythm unstable" },
      { t: 36, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.5, harm: 100, stage: "Breathing stopped; circulation has stopped" }
    ],
    markers: [
      { label: "Carbon dioxide (PaCO2)", unit: "mmHg", at: [[0, 54], [3, 58], [8, 68], [16, 82], [24, 98], [32, 115], [36, 120]], after: 50, digits: 0 }
    ],
    events: [
      [0, "symptom", "Two days of more cough, green sputum and worse breathlessness"],
      [0.5, "test", "Wheeze, pursed lips; oxygen 84 percent"],
      [1, "test", "Blood gas: carbon dioxide 55 and blood acidic (pH 7.31)"],
      [1.5, "test", "Chest X-ray: overinflated lungs, no collapsed lung or pneumonia"],
      [3, "warning", "High-flow oxygen pushes saturation to 98 but carbon dioxide climbs: aim for 88 to 92"],
      [8, "warning", "Blood gas pH 7.25: acid building"],
      [16, "warning", "Drowsy, flapping tremor of the hands"],
      [24, "warning", "Hard to rouse; breathing slowing"],
      [36, "warning", "Respiratory arrest"]
    ],
    treat: {
      name: "Non-invasive ventilation (BiPAP) with oxygen kept at 88 to 92 percent, nebulized bronchodilators, steroids and antibiotics",
      short: "BiPAP",
      at: [2, 8, 20],
      default: 0,
      recover: 4 * DAY,
      keep: 0.1,
      events: [
        [-0.2, "treatment", "Oxygen turned down to a target of 88 to 92 percent"],
        [0, "treatment", "BiPAP mask helps each breath and blows off carbon dioxide"],
        [0.1, "treatment", "Nebulizers, steroids and antibiotics given"],
        [2, "milestone", "Repeat blood gas: acid improving"],
        [4 * DAY, "milestone", "Home with a plan to quit smoking and pulmonary rehab"]
      ],
      stages: [[0, "On BiPAP; carbon dioxide falling"], [12, "More awake, breathing easier"], [2 * DAY, "Off the mask, on the ward"]]
    },
    chain: [
      { label: "Chest infection", at: 0 },
      { label: "Air trapped behind narrow airways", at: 0, why: "Inflamed airways close early when breathing out" },
      { label: "Breathing muscles overloaded", at: 3, why: "Each breath starts against air already trapped in the chest" },
      { label: "Carbon dioxide builds up", at: 8, why: "Tiring muscles move too little air out" },
      { label: "Acid blood, drowsy brain", at: 16, why: "Carbon dioxide turns the blood acidic and sedates the brain" },
      { label: "Breathing stops", at: 32, why: "A sedated brain drives breathing less: a vicious cycle" }
    ]
  });

  S.define({
    id: "ards",
    label: "Acute respiratory distress syndrome (ARDS)",
    system: "lungs",
    region: ["lungs"],
    patient: "45-year-old man, two days into severe pancreatitis",
    keywords: ["ards", "acute respiratory distress", "shock lung", "noncardiogenic pulmonary edema"],
    code: ["J80", "Acute respiratory distress syndrome"],
    where: "Air sacs of both lungs, flooded and collapsed",
    mechanism: "Inflammation from elsewhere in the body damages the lining of the lung's tiny vessels. Protein-rich fluid floods the air sacs, the lungs stiffen, and oxygen cannot get into the blood.",
    facts: {
      who: "Sepsis, pneumonia, pancreatitis, major trauma, massive transfusion, inhaling stomach contents",
      onset: "Within a week of the trigger, usually within 1 to 3 days",
      symptoms: "Rapidly worsening breathlessness",
      exam: "Fast breathing, crackles in both lungs, low oxygen despite oxygen",
      test: "Chest X-ray or CT and blood gas; echo to rule out heart failure",
      sign: "White patches in both lungs with a normal heart and very low oxygen for the oxygen given",
      treatment: "Intensive care: lung-protective ventilation, lying face down (prone), careful fluids and treating the cause",
      clock: "Hours to days: oxygen falls steadily as more air sacs flood",
      ifDelayed: "Exhaustion, organ failure from low oxygen, death",
      mimics: "Heart failure or pneumonia alone. Diuretics or antibiotics are given without lung-protective ventilation, and large breaths on the breathing machine injure the lungs further."
    },
    clock: { max: 28 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 124, rr: 16, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 118, rr: 28, spo2: 91, temp: 38.2, harm: 10, stage: "Inflammation makes lung vessels leaky" },
      { t: 6, hr: 114, sbp: 114, rr: 32, spo2: 88, temp: 38.3, harm: 18, stage: "Protein-rich fluid floods the air sacs" },
      { t: 12, hr: 120, sbp: 110, rr: 36, spo2: 84, temp: 38.4, harm: 30, stage: "Stiff lungs; oxygen falling despite a mask" },
      { t: 24, hr: 126, sbp: 104, rr: 40, spo2: 80, temp: 38.5, harm: 48, stage: "Severe: oxygen low even on high-flow oxygen" },
      { t: 36, hr: 132, sbp: 92, rr: 42, spo2: 74, temp: 38.6, harm: 68, stage: "Breathing muscles exhausted; organs short of oxygen" },
      { t: 48, hr: 110, sbp: 76, rr: 14, spo2: 62, temp: 38.4, harm: 90, stage: "Breathing failing; heart starved of oxygen" },
      { t: 54, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.0, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "Oxygen ratio (P/F)", unit: "mmHg", at: [[0, 280], [6, 220], [12, 170], [24, 110], [36, 80], [48, 55]], after: 380, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [24, 2.6], [36, 4.0], [48, 7.0], [54, 10]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Breathing faster on day two of severe pancreatitis"],
      [2, "test", "Oxygen 90 percent on room air; crackles in both lungs"],
      [6, "test", "Chest X-ray: patchy white shadows in both lungs"],
      [8, "test", "Echo: heart pumping normally, so this is not heart failure"],
      [12, "test", "Blood gas: oxygen ratio under 200 on a high-flow mask (moderate ARDS)"],
      [24, "warning", "Oxygen ratio under 100 (severe ARDS)"],
      [36, "warning", "Lactate rising; kidneys failing"],
      [48, "warning", "Exhausted; breathing slowing"],
      [54, "warning", "Cardiac arrest from lack of oxygen"]
    ],
    treat: {
      name: "Intensive care: a breathing tube with lung-protective ventilation (small breaths, steady pressure), lying face down, careful fluids and treating the cause",
      short: "Ventilation",
      at: [6, 24, 36],
      default: 0,
      recover: 14 * DAY,
      keep: 0.35,
      events: [
        [0, "treatment", "Breathing tube; ventilator set to small, gentle breaths"],
        [2, "treatment", "Turned face down (prone) for long sessions to open the back of the lungs"],
        [3 * DAY, "milestone", "Oxygen ratio improving; prone sessions stopped"],
        [10 * DAY, "milestone", "Breathing tube out"],
        [14 * DAY, "milestone", "Leaves intensive care; weeks of rehab ahead"]
      ],
      stages: [[0, "On the ventilator with gentle breaths"], [2, "Lying face down to open the lungs"], [5 * DAY, "Lungs slowly healing"], [10 * DAY, "Off the ventilator"]]
    },
    chain: [
      { label: "Body-wide inflammation", at: 0 },
      { label: "Leaky lung vessels", at: 0, why: "Inflammatory signals damage the lining of the lung's tiny vessels" },
      { label: "Air sacs flood and collapse", at: 6, why: "Protein-rich fluid leaks in and washes out surfactant" },
      { label: "Stiff lungs, low oxygen", at: 12, why: "Flooded sacs cannot take in air, so blood passes without oxygen" },
      { label: "Exhausted breathing", at: 36, why: "Stiff lungs take huge effort to inflate" },
      { label: "Organ failure and death", at: 48, why: "Every organ is starved of oxygen" }
    ]
  });

  S.define({
    id: "massive-hemoptysis",
    label: "Massive hemoptysis",
    system: "lungs",
    region: ["lungs", "airway"],
    patient: "52-year-old man with old tuberculosis scarring",
    keywords: ["massive hemoptysis", "coughing up blood", "haemoptysis", "bronchial artery bleed"],
    code: ["R04.2", "Hemoptysis"],
    where: "An old tuberculosis cavity in the right upper lung, fed by a bronchial artery",
    mechanism: "A bronchial artery, which runs at full body pressure, erodes into the airway. The danger is drowning, not blood loss: blood fills the small airways and spills into the good lung long before the patient bleeds out.",
    facts: {
      who: "Old tuberculosis, bronchiectasis, cystic fibrosis, lung cancer, fungal balls in old cavities",
      onset: "Sudden",
      symptoms: "Coughing up large amounts of bright red, frothy blood; choking; breathlessness",
      exam: "Low oxygen, crackles, gurgling breathing",
      test: "Chest X-ray, then CT angiogram to find the bleeding vessel; bronchoscopy",
      sign: "Bright red frothy blood from the lungs, not the stomach or nose",
      treatment: "Protect the good lung, then block the bleeding artery through a catheter (bronchial artery embolization)",
      clock: "Minutes to hours: a few hundred milliliters can fill the airways",
      ifDelayed: "Suffocation from blood in the airways, cardiac arrest",
      mimics: "Vomiting blood or a nosebleed. Bleeding from the gut or nose sends the workup the wrong way while the airway floods."
    },
    clock: { max: 5 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 128, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 138, rr: 26, spo2: 93, temp: 37.0, harm: 15, stage: "Eroded artery bleeds into the airway" },
      { t: 0.25, hr: 116, sbp: 132, rr: 30, spo2: 88, temp: 37.0, harm: 25, stage: "Coughing up cupfuls of blood" },
      { t: 0.5, hr: 124, sbp: 124, rr: 34, spo2: 83, temp: 37.0, harm: 40, stage: "Blood spilling into the good lung" },
      { t: 1, hr: 132, sbp: 110, rr: 36, spo2: 76, temp: 37.0, harm: 60, stage: "Airways filling with clot; drowning in blood" },
      { t: 1.5, hr: 128, sbp: 92, rr: 30, spo2: 66, temp: 36.9, harm: 80, stage: "Oxygen critically low; heart straining" },
      { t: 2, hr: 50, sbp: 60, rr: 8, spo2: 50, temp: 36.8, harm: 94, stage: "Suffocating; pulse slowing" },
      { t: 2.25, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.7, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 12.8], [0.5, 12.2], [1, 11.2], [2, 9.8]], after: 11.5, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.8], [1, 3.5], [2, 8.0], [2.25, 10]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden coughing of bright red, frothy blood"],
      [0.1, "test", "Over a cupful of blood in minutes; oxygen 93 percent"],
      [0.2, "warning", "Lie bleeding side down so blood stays out of the good lung"],
      [0.3, "test", "Chest X-ray: old cavity in the right upper lung with blood around it"],
      [0.5, "warning", "Blood spilling across into the left lung; oxygen 83 percent"],
      [0.75, "test", "CT angiogram: enlarged bronchial artery feeding the cavity"],
      [1, "warning", "Airways clogging with clot"],
      [2, "warning", "Suffocating; pulse slowing"],
      [2.25, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Protect the good lung (bleeding side down, breathing tube placed into the good side), then block the bleeding artery through a catheter (embolization)",
      short: "Embolization",
      at: [0.5, 1],
      default: 0,
      recover: 3 * DAY,
      keep: 0.15,
      events: [
        [-0.3, "treatment", "Bleeding side down; large breathing tube guided into the good lung"],
        [0, "treatment", "Catheter through the groin blocks the bleeding bronchial artery"],
        [1, "milestone", "Bleeding stopped; oxygen recovering"],
        [3 * DAY, "milestone", "Off the ventilator; plan for the old cavity"]
      ],
      stages: [[0, "Bleeding artery blocked"], [1, "Recovering on the ventilator"], [2 * DAY, "Breathing on own, on the ward"]]
    },
    chain: [
      { label: "Old cavity erodes an artery", at: 0 },
      { label: "Bleeding into the airway", at: 0, why: "Bronchial arteries run at full body pressure" },
      { label: "Airways fill with blood", at: 0.25, why: "Small airways hold little, so they fill fast" },
      { label: "Good lung soaked too", at: 0.5, why: "Blood spills across with coughing or lying the wrong way" },
      { label: "Gas exchange fails", at: 1, why: "Clot blocks the air sacs of both lungs" },
      { label: "Suffocation and arrest", at: 2, why: "Without oxygen the heart slows and stops" }
    ]
  });

  S.define({
    id: "severe-pneumonia",
    label: "Severe pneumococcal pneumonia",
    system: "lungs",
    region: ["lungs", "whole"],
    patient: "67-year-old man with diabetes",
    keywords: ["pneumonia", "pneumococcal", "lobar pneumonia", "community acquired pneumonia", "streptococcus pneumoniae"],
    code: ["J13", "Pneumonia due to Streptococcus pneumoniae"],
    where: "Right lower lobe of the lung, then the bloodstream",
    mechanism: "Pneumococcus bacteria multiply in the air sacs of one lobe, which fills with pus. The infection spills into the blood, and the body's response widens and leaks the blood vessels, so pressure falls and organs fail (septic shock).",
    facts: {
      who: "Older adults, diabetes, heart or lung disease, no spleen, alcohol use, smokers",
      onset: "Over hours to a day or two, often after a cold",
      symptoms: "High fever, shaking chills, cough with rusty sputum, sharp chest pain on breathing in",
      exam: "Fast breathing, crackles and bronchial breathing over one lobe, confusion in older people",
      test: "Chest X-ray, blood cultures, lactate; pneumococcal urine antigen",
      sign: "A whole lobe white on the chest X-ray",
      treatment: "Antibiotics within the first hour of recognizing sepsis, with fluids and oxygen; intensive care and pressors for shock",
      clock: "Hours: each hour of delayed antibiotics in septic shock raises the risk of death",
      ifDelayed: "Septic shock, respiratory failure, kidney failure, death",
      mimics: "Flu or viral bronchitis. The patient is sent home without antibiotics, or new confusion in an older person is put down to age."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 132, rr: 16, spo2: 96, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 128, rr: 24, spo2: 93, temp: 39.2, harm: 5, stage: "Pneumococcus filling one lobe of the lung" },
      { t: 6, hr: 112, sbp: 120, rr: 26, spo2: 91, temp: 39.5, harm: 10, stage: "Shaking chills; rusty sputum; pain on breathing" },
      { t: 18, hr: 118, sbp: 108, rr: 30, spo2: 88, temp: 39.4, harm: 22, stage: "Infection spreading; bacteria in the blood" },
      { t: 30, hr: 126, sbp: 92, rr: 32, spo2: 86, temp: 39.0, harm: 40, stage: "Sepsis: confused, kidneys slowing" },
      { t: 48, hr: 134, sbp: 78, rr: 36, spo2: 82, temp: 38.6, harm: 62, stage: "Septic shock: pressure low despite fluid" },
      { t: 66, hr: 140, sbp: 64, rr: 40, spo2: 76, temp: 37.8, harm: 84, stage: "Multiple organs failing" },
      { t: 80, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [18, 2.2], [30, 3.2], [48, 5.5], [66, 9.0], [80, 12]], after: 1.1, digits: 1 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 1.0], [30, 1.6], [48, 2.6], [66, 3.6]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fever, shaking chills and cough after a week of a cold"],
      [6, "symptom", "Rusty sputum; sharp pain in the right side on breathing in"],
      [8, "test", "Crackles and bronchial breathing over the right lower lung"],
      [10, "test", "Chest X-ray: right lower lobe white with infection"],
      [18, "test", "Blood cultures grow pneumococcus; urine antigen positive"],
      [30, "warning", "Confused, breathing 32, pressure falling: high-risk score (CURB-65 of 3 or more)"],
      [48, "warning", "Low pressure despite fluids, lactate over 4: septic shock"],
      [66, "warning", "Kidneys failing; oxygen low on a mask"],
      [80, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Antibiotics within the first hour after blood cultures, with IV fluids and oxygen; intensive care and pressor drugs if shock develops",
      short: "Antibiotics",
      at: [4, 24, 48],
      default: 0,
      recover: 7 * DAY,
      keep: 0.45,
      events: [
        [-0.2, "test", "Blood cultures and lactate drawn"],
        [0, "treatment", "IV antibiotics given; fluids and oxygen started"],
        [1 * DAY, "milestone", "Fever breaking; lactate falling"],
        [3 * DAY, "milestone", "Switched to antibiotics by mouth"],
        [7 * DAY, "milestone", "Home; pneumococcal vaccine advised"]
      ],
      stages: [[0, "Antibiotics working against the infection"], [1 * DAY, "Fever settling"], [3 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Pneumococcus inhaled", at: 0 },
      { label: "Lobe fills with pus", at: 0, why: "Bacteria multiply in the air sacs and white cells pour in" },
      { label: "Low oxygen", at: 6, row: 2, why: "Blood passes through the filled lobe without picking up oxygen" },
      { label: "Bacteria in the blood", at: 18, row: 2, from: 1, why: "Infection breaks through the lung into the bloodstream" },
      { label: "Sepsis", at: 30, why: "The body's response to infection starts to harm its own organs" },
      { label: "Septic shock, organ failure", at: 48, why: "Wide, leaky vessels drop the pressure and organs starve" }
    ]
  });

  S.define({
    id: "ace-angioedema",
    label: "ACE inhibitor angioedema",
    system: "lungs",
    region: ["throat", "airway"],
    patient: "61-year-old man on an ACE inhibitor for blood pressure for three years",
    keywords: ["ace inhibitor angioedema", "angioedema", "swollen tongue", "lisinopril (swelling|angioedema)", "bradykinin"],
    code: ["T78.3XXA", "Angioneurotic edema, initial encounter"],
    where: "Lips, tongue, floor of the mouth and voice box",
    mechanism: "ACE inhibitors block the enzyme that breaks down bradykinin, a chemical that makes small vessels leak. Bradykinin builds up and the tongue and throat swell. Histamine is not involved, so allergy treatments barely help.",
    facts: {
      who: "People on ACE inhibitors (drugs ending in -pril), at any time, even after years; more common in Black patients",
      onset: "Over minutes to hours",
      symptoms: "Swelling of the lips, tongue and throat; no itch, no hives; voice change, drooling, trouble swallowing",
      exam: "Swollen tongue or floor of the mouth, muffled voice, stridor when severe",
      test: "Camera through the nose (nasal endoscopy) to see the throat and voice box",
      sign: "Tongue and throat swelling without hives or itch, with normal tryptase",
      treatment: "Secure the airway early, ideally awake with a camera; stop the ACE inhibitor for good",
      clock: "Hours: swelling can close the airway, and intubation gets harder as it grows",
      ifDelayed: "Airway closes; emergency cut through the neck (cricothyrotomy) or death",
      mimics: "Anaphylaxis. Without hives or itch this is bradykinin, not histamine; epinephrine and antihistamines barely help, and waiting to see if they work loses the time to intubate safely."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 138, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 88, sbp: 152, rr: 18, spo2: 98, temp: 36.8, harm: 3, stage: "Lips and tongue start to swell; no itch or hives" },
      { t: 1, hr: 94, sbp: 150, rr: 20, spo2: 98, temp: 36.8, harm: 8, stage: "Tongue thick; speech slurred" },
      { t: 2, hr: 102, sbp: 148, rr: 22, spo2: 97, temp: 36.8, harm: 15, stage: "Floor of the mouth swelling; drooling" },
      { t: 3.5, hr: 112, sbp: 150, rr: 24, spo2: 96, temp: 36.8, harm: 30, stage: "Voice muffled; swelling reaching the voice box" },
      { t: 5, hr: 124, sbp: 156, rr: 28, spo2: 93, temp: 36.9, harm: 50, stage: "Noisy breathing (stridor): airway narrowing" },
      { t: 6.5, hr: 138, sbp: 160, rr: 32, spo2: 84, temp: 36.9, harm: 78, stage: "Airway nearly closed; panic and air hunger" },
      { t: 7, hr: 60, sbp: 80, rr: 4, spo2: 55, temp: 36.8, harm: 95, stage: "Airway closed; no air moving" },
      { t: 7.25, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.7, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "Tryptase (stays normal)", unit: "ng/mL", at: [[0, 4.0], [7, 4.2]], after: 4.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Woke with a swollen lower lip and tongue; no rash, no itch"],
      [0.3, "test", "On lisinopril (an ACE inhibitor) for years; no new food, drug or sting"],
      [0.5, "warning", "Epinephrine, antihistamine and steroids given: little change"],
      [1, "test", "Tongue sticking out past the teeth; voice thick"],
      [2, "test", "Camera through the nose: swelling at the base of the tongue"],
      [3.5, "warning", "Muffled voice and drooling: airway at risk"],
      [5, "warning", "Stridor at rest"],
      [6.5, "warning", "Cannot lie flat; oxygen falling"],
      [7.25, "warning", "Airway closes; cardiac arrest"]
    ],
    treat: {
      name: "Secure the airway early, awake through the nose with a camera, with a surgical airway ready; stop the ACE inhibitor for good",
      short: "Airway",
      at: [2, 5],
      default: 0,
      recover: 2 * DAY,
      keep: 0.05,
      events: [
        [-0.5, "treatment", "Anesthetist and ENT surgeon at the bedside; neck marked for a surgical airway"],
        [0, "treatment", "Awake breathing tube placed through the nose with a camera"],
        [0.5, "treatment", "A bradykinin blocker or plasma may be tried; evidence is limited"],
        [1.5 * DAY, "milestone", "Swelling settling; breathing tube removed"],
        [2 * DAY, "milestone", "Home; never take an ACE inhibitor again"]
      ],
      stages: [[0, "Airway secured; swelling left to settle"], [1 * DAY, "Swelling going down"], [1.5 * DAY, "Breathing tube out"]]
    },
    chain: [
      { label: "ACE inhibitor taken", at: 0 },
      { label: "Bradykinin builds up", at: 0, why: "The drug blocks the enzyme that breaks bradykinin down" },
      { label: "Leaky vessels in mouth and throat", at: 0, why: "Bradykinin opens small vessels and fluid seeps into tissue" },
      { label: "Tongue and throat swell", at: 1, why: "Loose tissue of the tongue and floor of mouth takes up fluid" },
      { label: "Airway narrows", at: 3.5, why: "Swelling reaches the base of the tongue and voice box" },
      { label: "Suffocation", at: 7, why: "No air can pass the swollen airway" }
    ]
  });

  S.define({
    id: "ludwigs-angina",
    label: "Ludwig's angina",
    system: "lungs",
    region: ["throat", "airway"],
    patient: "34-year-old man with an infected lower back tooth",
    keywords: ["ludwig'?s angina", "floor of mouth infection", "submandibular cellulitis", "dental abscess spread"],
    code: ["K12.2", "Cellulitis and abscess of mouth"],
    where: "Spaces under the tongue and jaw on both sides (sublingual and submandibular spaces)",
    mechanism: "Infection from a lower molar spreads through the floor of the mouth on both sides. The swelling cannot expand outward, so it pushes the tongue up and back into the throat, closing the airway, while the infection can track down into the chest.",
    facts: {
      who: "Poor dental health, recent dental work, diabetes, weak immune system",
      onset: "Over one to three days",
      symptoms: "Toothache, fever, painful swollen neck, drooling, cannot swallow, muffled voice",
      exam: "Hard, woody swelling under the jaw on both sides; raised floor of the mouth; tongue pushed up",
      test: "CT of the neck with contrast, only once the airway is safe",
      sign: "Firm swelling on both sides of the floor of the mouth with the tongue raised",
      treatment: "Secure the airway early, IV antibiotics, surgical drainage and removal of the infected tooth",
      clock: "Hours to days: the airway can close suddenly",
      ifDelayed: "Airway obstruction, infection spreading to the chest (mediastinitis), sepsis, death",
      mimics: "A simple dental abscess or mumps. Sent home on tablets, or laid flat and sedated for a scan, the airway can close suddenly."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 18, spo2: 98, temp: 38.2, harm: 3, stage: "Infection from a lower molar spreads under the tongue" },
      { t: 12, hr: 104, sbp: 126, rr: 20, spo2: 98, temp: 38.8, harm: 8, stage: "Floor of the mouth swollen and woody hard" },
      { t: 24, hr: 112, sbp: 122, rr: 22, spo2: 97, temp: 39.2, harm: 15, stage: "Tongue pushed up and back; drooling, cannot swallow" },
      { t: 36, hr: 120, sbp: 116, rr: 26, spo2: 95, temp: 39.5, harm: 30, stage: "Muffled voice; neck swollen on both sides" },
      { t: 48, hr: 128, sbp: 106, rr: 30, spo2: 92, temp: 39.6, harm: 50, stage: "Stridor: airway narrowing; sepsis setting in" },
      { t: 60, hr: 138, sbp: 90, rr: 34, spo2: 86, temp: 39.4, harm: 72, stage: "Fighting to breathe; infection tracking to the chest" },
      { t: 70, hr: 60, sbp: 60, rr: 6, spo2: 60, temp: 38.8, harm: 94, stage: "Airway closing; consciousness fading" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.8, harm: 100, stage: "Cardiac arrest; circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 13], [24, 18], [48, 24], [72, 26]], after: 8, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.3], [36, 2.0], [60, 4.5], [72, 9.0]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Toothache in a lower back tooth for a week, now fever and swelling under the jaw"],
      [6, "test", "Both sides under the jaw swollen and hard; mouth hard to open"],
      [12, "test", "Floor of the mouth raised; tongue pushed up"],
      [16, "test", "CT neck: swelling and gas in the spaces under the tongue and jaw"],
      [24, "warning", "Drooling, cannot swallow saliva: airway at risk"],
      [36, "warning", "Muffled 'hot potato' voice"],
      [48, "warning", "Stridor; cannot lie flat"],
      [60, "warning", "Infection tracking down the neck toward the chest (mediastinitis)"],
      [72, "warning", "Airway obstruction and cardiac arrest"]
    ],
    treat: {
      name: "Secure the airway early (awake intubation with a camera, or a surgical airway), IV antibiotics, surgical drainage and removal of the infected tooth",
      short: "Drainage",
      at: [6, 24, 48],
      default: 0,
      recover: 7 * DAY,
      keep: 0.1,
      events: [
        [-0.5, "treatment", "IV antibiotics started; airway team and ENT surgeon called"],
        [0, "treatment", "Airway secured if needed; neck spaces drained and the tooth removed"],
        [2 * DAY, "milestone", "Swelling going down; breathing tube out if one was needed"],
        [7 * DAY, "milestone", "Home on antibiotics by mouth; dental follow-up"]
      ],
      stages: [[0, "Airway safe; infection drained"], [1 * DAY, "Recovering in intensive care"], [3 * DAY, "On the ward, swelling settling"]]
    },
    chain: [
      { label: "Infected lower molar", at: 0 },
      { label: "Spread under tongue and jaw", at: 0, why: "Lower molar roots sit below the muscle of the mouth floor (mylohyoid)" },
      { label: "Floor of mouth swells", at: 12, why: "Pus and swelling fill both spaces under the tongue" },
      { label: "Airway narrows", at: 36, row: 3, why: "The swelling pushes the tongue up and back into the throat" },
      { label: "Sepsis", at: 48, row: 3, from: 1, why: "Bacteria and toxins spread into the blood" },
      { label: "Suffocation and death", at: 70, why: "A blocked airway on top of shock stops the heart" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
