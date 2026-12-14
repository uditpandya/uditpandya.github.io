/*
 * Condition library: hormones and metabolism.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "dka",
    label: "Diabetic ketoacidosis",
    system: "metabolic",
    region: ["blood", "kidneys", "brain"],
    patient: "19-year-old with type 1 diabetes who missed insulin during a stomach bug",
    keywords: ["diabetic ketoacidosis", "dka", "ketoacidosis", "ketones"],
    code: ["E10.10", "Type 1 diabetes mellitus with ketoacidosis without coma"],
    where: "The whole body: blood chemistry, kidneys and brain",
    mechanism: "Without insulin, cells cannot use sugar, so the body burns fat into acidic ketones. Sugar spills into the urine and drags water with it, causing severe dehydration while the blood turns acidic.",
    facts: {
      who: "People with type 1 diabetes, often the first sign of it; some with type 2 on SGLT2 inhibitor drugs",
      onset: "Over hours to a day, often after missed insulin or an infection",
      symptoms: "Thirst, heavy urination, vomiting, belly pain, deep fast breathing, drowsiness",
      exam: "Dry mouth, fast pulse, deep sighing breaths (Kussmaul breathing), fruity breath",
      test: "Blood glucose, blood gas and ketones: high sugar, low pH and bicarbonate, high anion gap",
      sign: "High sugar plus ketones plus a high anion gap acidosis",
      treatment: "IV fluids, then an insulin infusion once potassium is known to be safe, with potassium replacement and close lab checks",
      clock: "Hours: the acid deepens through the day; untreated, death in a day or two",
      ifDelayed: "Shock, dangerous potassium swings, coma, brain swelling (mostly in children), death",
      mimics: "Stomach bug or appendicitis, because vomiting and belly pain dominate. Sent home with anti-nausea drugs, the acidosis keeps deepening."
    },
    clock: { max: 5 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 116, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 100, sbp: 118, rr: 20, spo2: 98, temp: 37.0, harm: 2, stage: "Insulin runs out; sugar and ketones start rising", ecg: "tachy" },
      { t: 6, hr: 112, sbp: 112, rr: 24, spo2: 98, temp: 37.0, harm: 5, stage: "Thirst, heavy urination, vomiting" },
      { t: 12, hr: 122, sbp: 104, rr: 28, spo2: 98, temp: 36.9, harm: 12, stage: "Deep, fast breathing to blow off acid" },
      { t: 24, hr: 132, sbp: 92, rr: 32, spo2: 97, temp: 36.7, harm: 30, stage: "Severe dehydration; drowsy and confused" },
      { t: 36, hr: 140, sbp: 76, rr: 34, spo2: 96, temp: 36.4, harm: 58, stage: "Shock; potassium shifts strain the heart", ecg: "peaked" },
      { t: 60, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.8, harm: 100, stage: "Cardiac arrest; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Glucose", unit: "mg/dL", at: [[0, 260], [6, 360], [12, 460], [24, 560], [36, 650], [60, 750]], after: 140, digits: 0 },
      { label: "Bicarbonate", unit: "mmol/L", at: [[0, 21], [6, 17], [12, 13], [24, 8], [36, 5], [60, 3]], after: 24, digits: 0 }
    ],
    events: [
      [0, "symptom", "Thirsty and urinating constantly after skipping insulin while vomiting"],
      [6, "symptom", "Vomiting and cramping belly pain"],
      [10, "test", "Fingerstick glucose over 400 mg/dL"],
      [12, "warning", "Deep, sighing breaths (Kussmaul breathing) and fruity breath"],
      [14, "test", "Blood gas: pH 7.15, low bicarbonate, high anion gap, ketones present"],
      [24, "warning", "Drowsy and confused; very dry mouth, little urine"],
      [36, "warning", "Low blood pressure; peaked T waves as potassium leaves the cells"],
      [60, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "IV fluids first, then a continuous insulin infusion once potassium is checked, with potassium added as it falls",
      short: "Insulin",
      at: [6, 24],
      default: 0,
      recover: 3 * DAY,
      keep: 0.1,
      ecg: "normal",
      events: [
        [0, "treatment", "IV fluids started; potassium checked before any insulin"],
        [1, "treatment", "Insulin infusion started; potassium added to the drip as it drops"],
        [6, "test", "Glucose falling; dextrose added so insulin can keep clearing ketones"],
        [16, "milestone", "Acid cleared (anion gap closed); switched to insulin under the skin"],
        [2 * DAY, "milestone", "Eating and drinking; home with a sick-day insulin plan"]
      ],
      stages: [[0, "Fluids and insulin running; acid clearing"], [16, "Ketoacidosis resolved; back on usual insulin"], [2 * DAY, "Recovered"]]
    },
    chain: [
      { label: "Too little insulin", at: 0, row: 0 },
      { label: "Sugar pours into the urine", at: 1, row: 1, why: "Cells cannot take up sugar, so it overflows what the kidneys can hold back" },
      { label: "Fat burned into ketone acids", at: 2, row: 1, from: 0, why: "Starved of sugar, the body breaks down fat for fuel" },
      { label: "Severe dehydration", at: 12, row: 2, from: 1, why: "Sugar drags water out in the urine; vomiting adds to the loss" },
      { label: "Blood turns acidic", at: 12, row: 2, from: 2, why: "Ketones pile up faster than the body can buffer them" },
      { label: "Shock and heart rhythm danger", at: 36, row: 3, why: "Low blood volume, acid and potassium shifts overwhelm the heart" }
    ]
  });

  S.define({
    id: "hhs",
    label: "Hyperosmolar hyperglycemic state",
    system: "metabolic",
    region: ["blood", "brain", "kidneys"],
    patient: "74-year-old with type 2 diabetes living alone, with a urinary infection",
    keywords: ["hyperosmolar", "hhs", "hhns", "hyperglycemic hyperosmolar"],
    code: ["E11.00", "Type 2 diabetes mellitus with hyperosmolarity without coma"],
    where: "The whole body: blood, brain and kidneys",
    mechanism: "A trigger such as infection pushes blood sugar very high. Enough insulin remains to block ketones, so there is little acid, but days of sugar-driven urination dry the body out until the blood is so concentrated that brain cells shrink.",
    facts: {
      who: "Older adults with type 2 diabetes, often living alone or unable to drink freely",
      onset: "Slow, over days to a week",
      symptoms: "Heavy urination, thirst, weakness, then confusion and drowsiness",
      exam: "Very dry, confused, sometimes one-sided weakness or seizures",
      test: "Glucose usually over 600 mg/dL, serum osmolality over 320, little or no ketones, near-normal pH",
      sign: "Extreme glucose with a concentrated blood (high osmolality) and no major acidosis",
      treatment: "Large volumes of IV fluid over a day or two, then insulin, potassium, treating the trigger and preventing clots",
      clock: "Days: it builds slowly, and death is more common than in DKA",
      ifDelayed: "Coma, kidney failure, blood clots and strokes, death",
      mimics: "Stroke or worsening dementia. One-sided weakness or a seizure from HHS sends the patient for a brain scan while the sugar goes unchecked."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 134, rr: 16, spo2: 96, temp: 36.7 },
    course: [
      { t: 0, hr: 92, sbp: 138, rr: 18, spo2: 96, temp: 37.8, harm: 2, stage: "Infection pushes sugar up; drinking too little" },
      { t: 24, hr: 100, sbp: 128, rr: 18, spo2: 96, temp: 38.0, harm: 6, stage: "Heavy urination; quietly drying out" },
      { t: 72, hr: 112, sbp: 112, rr: 20, spo2: 95, temp: 38.0, harm: 18, stage: "Very high sugar; confused and sleepy" },
      { t: 120, hr: 122, sbp: 96, rr: 22, spo2: 94, temp: 38.2, harm: 38, stage: "Severe dehydration; kidneys failing" },
      { t: 168, hr: 132, sbp: 78, rr: 26, spo2: 92, temp: 38.4, harm: 66, stage: "Coma and shock" },
      { t: 216, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Glucose", unit: "mg/dL", at: [[0, 300], [24, 450], [72, 750], [120, 1000], [168, 1200], [216, 1300]], after: 160, digits: 0 },
      { label: "Serum osmolality", unit: "mOsm/kg", at: [[0, 300], [24, 310], [72, 332], [120, 355], [168, 375], [216, 385]], after: 290, digits: 0 }
    ],
    events: [
      [0, "symptom", "Burning urine; drinking less than usual"],
      [24, "symptom", "Passing large amounts of urine; mouth very dry"],
      [72, "warning", "Found confused and drowsy at home"],
      [76, "test", "Glucose over 700 mg/dL, few ketones, near-normal pH"],
      [78, "test", "Serum osmolality over 320: the blood is highly concentrated"],
      [100, "warning", "Seizure, or one-sided weakness that looks like a stroke"],
      [120, "warning", "Very little urine; kidney function failing"],
      [168, "warning", "Unresponsive; thick blood raises the risk of clots"],
      [216, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Large volumes of IV fluid replaced over a day or two, low-rate insulin once fluids are running and potassium is safe, antibiotics and clot prevention",
      short: "IV fluids",
      at: [24, 96, 160],
      default: 0,
      recover: 5 * DAY,
      keep: 0.15,
      events: [
        [0, "treatment", "IV fluid boluses, then steady fluid replacement"],
        [1, "treatment", "Antibiotics for the urinary infection; clot prevention"],
        [3, "treatment", "Low-rate insulin infusion once fluids are in and potassium is safe"],
        [24, "test", "Sodium and osmolality falling slowly, as intended, to protect the brain"],
        [2 * DAY, "milestone", "Awake and talking"],
        [5 * DAY, "milestone", "Home on adjusted diabetes medicines with support to drink"]
      ],
      stages: [[0, "Rehydrating slowly; sugar coming down"], [2 * DAY, "Awake, drinking, sugars controlled"], [4 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Infection and too little insulin", at: 0 },
      { label: "Very high blood sugar", at: 6, why: "Stress hormones raise sugar while insulin cannot keep up" },
      { label: "Water lost in the urine", at: 24, why: "Sugar overflows into the urine and drags water out" },
      { label: "Concentrated blood", at: 72, why: "Days of losses with too little drinking" },
      { label: "Brain cells shrink: coma", at: 120, why: "Water is pulled out of cells into the salty blood" },
      { label: "Kidney failure, clots, death", at: 168, why: "Thick, low-volume blood starves organs and clots easily" }
    ]
  });

  S.define({
    id: "thyroid-storm",
    label: "Thyroid storm",
    system: "metabolic",
    region: ["thyroid", "heart", "brain"],
    patient: "38-year-old woman with untreated Graves disease, after a chest infection",
    keywords: ["thyroid storm", "thyrotoxic crisis", "thyrotoxicosis", "graves"],
    code: ["E05.01", "Thyrotoxicosis with diffuse goiter with thyrotoxic crisis or storm"],
    where: "Thyroid gland, with the heart, brain, gut and liver driven into overdrive",
    mechanism: "An overactive thyroid, tipped over by a trigger such as infection, surgery or stopping medicine, floods the body with hormone. Metabolism runs out of control: fever, a racing heart that fails, and a confused brain.",
    facts: {
      who: "People with untreated or poorly controlled Graves disease or toxic nodules",
      onset: "Over hours, usually after a trigger (infection, surgery, childbirth, stopping tablets)",
      symptoms: "High fever, racing or irregular heart, agitation, vomiting, diarrhea, confusion",
      exam: "Hot sweaty skin, tremor, goiter, eye bulging, fast irregular pulse",
      test: "Free T4 high, TSH suppressed; a clinical score (Burch-Wartofsky) guides the diagnosis",
      sign: "Fever with a heart rate far faster than the fever explains, plus confusion",
      treatment: "Beta blocker, antithyroid drug, iodine given at least an hour later, steroids, cooling and intensive care",
      clock: "Hours: untreated, heart failure and death within days",
      ifDelayed: "Heart failure, atrial fibrillation, shock, coma, death",
      mimics: "Sepsis, stimulant toxicity or heat stroke. Treated only as infection, the thyroid drive goes on and the heart keeps failing."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 120, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 130, sbp: 150, rr: 22, spo2: 97, temp: 38.6, harm: 5, stage: "Trigger tips an overactive thyroid into crisis", ecg: "tachy" },
      { t: 3, hr: 150, sbp: 146, rr: 26, spo2: 96, temp: 39.6, harm: 12, stage: "Fever climbing; agitated and drenched in sweat", ecg: "af" },
      { t: 12, hr: 165, sbp: 132, rr: 28, spo2: 95, temp: 40.4, harm: 25, stage: "Heart racing irregularly; vomiting and diarrhea" },
      { t: 24, hr: 170, sbp: 106, rr: 32, spo2: 92, temp: 40.9, harm: 45, stage: "Heart failing; delirium" },
      { t: 48, hr: 160, sbp: 78, rr: 36, spo2: 87, temp: 41.2, harm: 75, stage: "Shock and coma" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 40.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Free T4", unit: "ng/dL", at: [[0, 5.6], [24, 6.0], [72, 6.2]], after: 1.4, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fever, pounding heart and agitation days after a chest infection"],
      [0.5, "test", "Heart rate 140; hot wet skin, tremor, goiter with a bruit"],
      [1, "test", "Free T4 very high and TSH suppressed; storm score high"],
      [3, "warning", "ECG: atrial fibrillation with a fast rate"],
      [8, "symptom", "Vomiting, diarrhea and yellowing eyes"],
      [24, "warning", "Breathless with swollen legs: high-output heart failure"],
      [48, "warning", "Delirium slides into coma; pressure falling"],
      [72, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "Beta blocker to slow the heart, an antithyroid drug to stop new hormone, iodine an hour later to block release, steroids and cooling in intensive care",
      short: "Antithyroid drugs",
      at: [2, 24, 40],
      default: 0,
      recover: 5 * DAY,
      keep: 0.15,
      ecg: "normal",
      events: [
        [0, "treatment", "Beta blocker slows the heart; cooling and IV fluids"],
        [0.5, "treatment", "Antithyroid drug (PTU or methimazole) stops new hormone being made"],
        [1.5, "treatment", "Iodine given at least an hour later to block hormone release"],
        [1.5, "treatment", "Steroids slow the switch from T4 to the more active T3"],
        [36, "milestone", "Fever gone, heart rate under 110, back in normal rhythm"],
        [5 * DAY, "milestone", "Stable on tablets; definitive treatment planned once well"]
      ],
      stages: [[0, "Hormone blocked; heart slowed; cooling"], [36, "Storm settling in intensive care"], [3 * DAY, "On the ward on tablets"]]
    },
    chain: [
      { label: "Overactive thyroid plus a trigger", at: 0 },
      { label: "Hormone surge revs every cell", at: 0.5, why: "The trigger tips the gland and tissues into excess hormone effect" },
      { label: "Fever from runaway metabolism", at: 3, row: 2, why: "Cells burn fuel far faster and make heat" },
      { label: "Racing, irregular heart", at: 3, row: 2, from: 1, why: "Thyroid hormone drives heart rate and atrial fibrillation" },
      { label: "Heart failure and delirium", at: 24, row: 3, why: "A heart beating this fast cannot fill or keep up" },
      { label: "Shock and death", at: 48, row: 4, why: "Pump failure and organ damage" }
    ]
  });

  S.define({
    id: "myxedema-coma",
    label: "Myxedema coma",
    system: "metabolic",
    region: ["thyroid", "brain", "heart"],
    patient: "78-year-old woman with untreated hypothyroidism, in winter, with pneumonia",
    keywords: ["myxedema coma", "myxoedema", "severe hypothyroidism"],
    code: ["E03.5", "Myxedema coma"],
    where: "Thyroid gland failure slowing the brain, heart, lungs and temperature control",
    mechanism: "After months of too little thyroid hormone, a stress such as infection or cold pushes the body past what it can cope with. Heat production, breathing drive and the heart all slow down until the patient cools, drowses and stops breathing well.",
    facts: {
      who: "Older women with long-untreated or undertreated hypothyroidism, often in winter",
      onset: "Over days, after infection, cold, surgery or sedatives",
      symptoms: "Slowness, sleepiness, feeling cold, weight gain, constipation, then confusion",
      exam: "Low temperature, slow pulse, puffy face and hands, slow-relaxing reflexes",
      test: "Very high TSH and low free T4, with low sodium, low sugar and high CO2",
      sign: "Low body temperature with a slow pulse and puffy skin; many are not actually in coma",
      treatment: "IV thyroid hormone, IV steroids until adrenal failure is ruled out, breathing support, passive rewarming",
      clock: "Days: untreated, death from failed breathing or heart",
      ifDelayed: "Breathing failure, very low sodium, heart failure, death",
      mimics: "Stroke, sepsis or simple cold exposure in an older person. The patient is rewarmed or scanned while the thyroid cause goes untreated."
    },
    clock: { max: 20 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 128, rr: 14, spo2: 95, temp: 36.6 },
    course: [
      { t: 0, hr: 56, sbp: 110, rr: 12, spo2: 95, temp: 35.4, harm: 5, stage: "Untreated thyroid failure meets an infection", ecg: "brady" },
      { t: 24, hr: 52, sbp: 102, rr: 10, spo2: 93, temp: 34.8, harm: 12, stage: "Slowed, puffy, sleepy and cold" },
      { t: 72, hr: 46, sbp: 92, rr: 8, spo2: 89, temp: 33.8, harm: 28, stage: "Confused; breathing slows and CO2 builds up" },
      { t: 144, hr: 42, sbp: 80, rr: 7, spo2: 84, temp: 32.8, harm: 55, stage: "Coma; sodium and sugar falling" },
      { t: 240, hr: 36, sbp: 66, rr: 5, spo2: 76, temp: 31.5, harm: 80, stage: "Fluid around the heart; breathing failing", ecg: "low" },
      { t: 312, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 30.5, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Sodium", unit: "mmol/L", at: [[0, 132], [72, 128], [144, 124], [240, 120], [312, 118]], after: 138, digits: 0 },
      { label: "Blood CO2 (PaCO2)", unit: "mmHg", at: [[0, 46], [72, 56], [144, 66], [240, 80], [312, 90]], after: 40, digits: 0 }
    ],
    events: [
      [0, "symptom", "Months of tiredness, weight gain, constipation and feeling cold"],
      [12, "symptom", "Cough with no fever: pneumonia hidden by a slow metabolism"],
      [48, "warning", "Very sleepy; slow speech; puffy face and hands"],
      [72, "test", "Low-reading thermometer: core 33.8 C; reflexes relax slowly"],
      [74, "test", "TSH very high, free T4 very low; sodium low; CO2 high on blood gas"],
      [144, "warning", "Coma; blood sugar dropping"],
      [240, "warning", "Low-voltage ECG: fluid collecting around the heart"],
      [312, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "IV thyroid hormone, with IV steroids first until adrenal failure is ruled out, plus breathing support, passive rewarming and antibiotics",
      short: "Thyroid hormone",
      at: [24, 96, 200],
      default: 0,
      recover: 10 * DAY,
      keep: 0.15,
      ecg: "normal",
      events: [
        [-0.5, "treatment", "IV steroids first, in case the adrenal glands are also failing"],
        [0, "treatment", "IV thyroid hormone; warmed with blankets, not aggressive heating"],
        [0.5, "treatment", "Breathing support and antibiotics for the pneumonia"],
        [2 * DAY, "milestone", "Temperature, heart rate and breathing creeping up"],
        [5 * DAY, "milestone", "Awake and breathing well on her own"],
        [10 * DAY, "milestone", "Home on daily thyroid tablets"]
      ],
      stages: [[0, "Thyroid hormone and support in intensive care"], [2 * DAY, "Slowly warming and waking"], [5 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Long-standing thyroid failure", at: 0 },
      { label: "Infection or cold adds stress", at: 0.1, why: "The slowed body has no reserve to respond" },
      { label: "Heat production falls", at: 24, why: "Too little hormone to keep cells burning fuel" },
      { label: "Breathing drive weakens", at: 72, why: "The brain responds less to rising CO2" },
      { label: "Coma, low sodium, slow heart", at: 144, why: "CO2, cold and low sodium dull the brain and heart" },
      { label: "Breathing and heart fail", at: 240, why: "Muscles and pump can no longer keep up" }
    ]
  });

  S.define({
    id: "adrenal-crisis",
    label: "Adrenal crisis",
    system: "metabolic",
    region: ["adrenals", "heart", "kidneys"],
    patient: "34-year-old with Addison disease, vomiting with a stomach bug",
    keywords: ["adrenal crisis", "addisonian crisis", "addison", "adrenal insufficiency"],
    code: ["E27.2", "Addisonian crisis"],
    where: "Adrenal glands, which cannot make the cortisol the body needs under stress",
    mechanism: "Cortisol holds up blood pressure, blood sugar and the response to illness. When the adrenals fail (or steroid tablets stop) during a stress, blood vessels lose tone, salt and water are lost, and shock follows that fluids alone will not fix.",
    facts: {
      who: "People with Addison disease, pituitary disease, or long-term steroid use who miss doses during illness",
      onset: "Over hours, during an illness, injury or surgery",
      symptoms: "Vomiting, belly pain, weakness, dizziness, confusion",
      exam: "Low blood pressure, fast pulse; darkened skin in creases and gums in Addison disease",
      test: "Low sodium, high potassium, low sugar; a random cortisol drawn but not waited on",
      sign: "Shock that does not respond to fluids in someone who takes or needs steroids",
      treatment: "IV hydrocortisone at once without waiting for results, IV saline with glucose, treat the trigger",
      clock: "Hours: shock and death within a day or two without steroids",
      ifDelayed: "Refractory shock, dangerous potassium, kidney failure, death",
      mimics: "Gastroenteritis, sepsis or an acute abdomen. Fluids and antibiotics without steroids leave a shock that will not lift."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 116, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 104, rr: 18, spo2: 98, temp: 37.8, harm: 4, stage: "Illness raises the need for cortisol; none comes", ecg: "tachy" },
      { t: 3, hr: 116, sbp: 92, rr: 20, spo2: 98, temp: 38.0, harm: 10, stage: "Vomiting; dizzy on standing" },
      { t: 8, hr: 128, sbp: 80, rr: 22, spo2: 97, temp: 38.2, harm: 25, stage: "Belly pain and confusion; pressure dropping" },
      { t: 16, hr: 138, sbp: 68, rr: 26, spo2: 96, temp: 38.4, harm: 50, stage: "Shock that fluids barely lift" },
      { t: 28, hr: 146, sbp: 54, rr: 30, spo2: 93, temp: 38.2, harm: 76, stage: "Kidneys failing; potassium high", ecg: "peaked" },
      { t: 40, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Sodium", unit: "mmol/L", at: [[0, 134], [8, 130], [16, 127], [28, 124], [40, 122]], after: 139, digits: 0 },
      { label: "Potassium", unit: "mmol/L", at: [[0, 5.0], [8, 5.4], [16, 5.9], [28, 6.5], [40, 7.0]], after: 4.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Vomiting and diarrhea; could not keep steroid tablets down"],
      [3, "symptom", "Weak, dizzy, aching belly and muscles"],
      [6, "test", "Pressure drops further on standing; skin darker in the creases"],
      [8, "test", "Sodium low, potassium high, glucose low-normal"],
      [10, "warning", "Pressure stays low after two liters of IV fluid"],
      [11, "test", "Random cortisol very low (drawn, but treatment should not wait)"],
      [16, "warning", "Confused and in shock"],
      [28, "warning", "Peaked T waves; urine output stops"],
      [40, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "IV hydrocortisone straight away, without waiting for results, plus IV saline with glucose and treatment of the trigger",
      short: "Hydrocortisone",
      at: [2, 10, 22],
      default: 0,
      recover: 2 * DAY,
      keep: 0.05,
      ecg: "normal",
      events: [
        [0, "treatment", "IV hydrocortisone at once; blood drawn first but not waited on"],
        [0.2, "treatment", "IV saline with dextrose"],
        [3, "milestone", "Blood pressure responds within hours"],
        [24, "milestone", "Eating; switched back to steroid tablets at a higher sick-day dose"],
        [2 * DAY, "milestone", "Home with sick-day rules and an emergency injection kit"]
      ],
      stages: [[0, "Hydrocortisone and fluids running"], [3, "Pressure recovering"], [24, "Back on tablets, recovering"]]
    },
    chain: [
      { label: "No cortisol under stress", at: 0 },
      { label: "Salt and water lost", at: 2, why: "Without adrenal hormones, the kidneys waste salt; vomiting adds losses" },
      { label: "Blood vessels lose tone", at: 2, row: 1, from: 0, why: "Cortisol is needed for vessels to respond to adrenaline" },
      { label: "Low blood pressure", at: 8, row: 2, why: "Too little volume in vessels that will not tighten" },
      { label: "Shock and kidney failure", at: 16, row: 3, why: "Organs are underfilled; potassium climbs" },
      { label: "Cardiac arrest", at: 36, row: 4, why: "Shock and high potassium stop the heart" }
    ]
  });

  S.define({
    id: "hyperkalemia",
    label: "Severe hyperkalemia",
    system: "metabolic",
    region: ["heart", "kidneys", "muscles"],
    patient: "64-year-old on dialysis who missed two sessions",
    keywords: ["hyperkalemia", "high potassium", "hyperkalaemia"],
    code: ["E87.5", "Hyperkalemia"],
    where: "The heart's electrical system, from potassium that the kidneys cannot remove",
    mechanism: "Potassium sets the resting charge of heart and muscle cells. When it builds up, the heart conducts more and more slowly, the beats widen, and the rhythm can collapse into fibrillation without warning.",
    facts: {
      who: "People with kidney failure, on dialysis, or on drugs that hold potassium (ACE inhibitors, spironolactone)",
      onset: "Over hours; often silent until the heart is affected",
      symptoms: "Weakness, tingling, heavy legs, palpitations; sometimes none at all",
      exam: "Weak muscles, slow or irregular pulse",
      test: "Potassium level and an ECG, done at once",
      sign: "Peaked T waves, then lost P waves and a widening QRS",
      treatment: "IV calcium to protect the heart, insulin with glucose and albuterol to shift potassium, then dialysis to remove it",
      clock: "Minutes to hours: the ECG can go from peaked to fatal quickly",
      ifDelayed: "Slow heart, wide sine-wave rhythm, ventricular fibrillation, death",
      mimics: "Tiredness, a stroke, or a result blamed on a broken blood sample. A normal-looking ECG does not rule out dangerous potassium."
    },
    clock: { max: 2 * DAY, log: true },
    harm: { label: "Chance of a fatal heart rhythm" },
    baseline: { hr: 76, sbp: 146, rr: 16, spo2: 97, temp: 36.7 },
    course: [
      { t: 0, hr: 78, sbp: 148, rr: 16, spo2: 97, temp: 36.7, harm: 5, stage: "Potassium building up between missed dialysis", ecg: "peaked" },
      { t: 3, hr: 70, sbp: 146, rr: 16, spo2: 97, temp: 36.7, harm: 12, stage: "Muscles weak and heavy" },
      { t: 6, hr: 56, sbp: 138, rr: 18, spo2: 96, temp: 36.7, harm: 30, stage: "P waves fading; QRS widening", ecg: "wide" },
      { t: 9, hr: 42, sbp: 112, rr: 20, spo2: 95, temp: 36.6, harm: 58, stage: "Slow, wide beats nearing a sine wave" },
      { t: 10, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "Potassium", unit: "mmol/L", at: [[0, 6.6], [3, 7.2], [6, 7.8], [9, 8.4], [10, 8.8]], after: 4.6, digits: 1 }
    ],
    events: [
      [0, "symptom", "Missed two dialysis sessions; feels weak and tingly"],
      [0.5, "test", "ECG: tall, narrow, peaked T waves"],
      [1, "test", "Potassium about 7 mmol/L (normal is under 5.1)"],
      [3, "symptom", "Legs heavy and weak; hard to stand"],
      [6, "warning", "ECG: P waves gone, QRS widening"],
      [8, "warning", "Heart rate slowing; dizzy"],
      [9, "warning", "QRS merging into a sine wave"],
      [10, "warning", "Ventricular fibrillation"]
    ],
    treat: {
      name: "IV calcium to steady the heart within minutes, insulin with glucose and inhaled albuterol to push potassium into cells, then emergency dialysis",
      short: "Calcium",
      at: [1, 6, 9],
      default: 0,
      recover: 8,
      keep: 0.05,
      ecg: "normal",
      events: [
        [0, "treatment", "IV calcium: the QRS narrows within minutes"],
        [0.2, "treatment", "IV insulin with glucose, plus nebulized albuterol"],
        [0.5, "test", "Potassium rechecked; glucose watched for lows"],
        [2, "treatment", "Emergency dialysis removes the extra potassium"],
        [6, "milestone", "Potassium normal; ECG back to baseline"],
        [8, "milestone", "Diet and dialysis schedule reviewed"]
      ],
      stages: [[0, "Calcium steadying the heart; potassium pushed into cells"], [2, "On dialysis: potassium being removed"], [6, "Potassium normal"]]
    },
    chain: [
      { label: "Kidneys cannot remove potassium", at: 0 },
      { label: "Potassium builds up in blood", at: 0.1, why: "Diet and cells keep adding potassium with no way out" },
      { label: "Heart cells lose their charge", at: 0.5, why: "High potassium shrinks the voltage that drives each beat" },
      { label: "Slow, wide beats", at: 6, why: "Electrical signals crawl through the heart" },
      { label: "Ventricular fibrillation", at: 10, why: "The rhythm breaks down into chaos" }
    ]
  });

  S.define({
    id: "severe-hyponatremia",
    label: "Acute severe hyponatremia",
    system: "metabolic",
    region: ["brain", "blood"],
    patient: "26-year-old woman after a marathon, drinking water at every station",
    keywords: ["hyponatremia", "low sodium", "water intoxication", "hyponatraemia"],
    code: ["E87.1", "Hypo-osmolality and hyponatremia"],
    where: "The brain, swelling inside the closed box of the skull",
    mechanism: "Drinking far more water than the body can pass, while stress hormones hold water in, dilutes the blood's sodium within hours. Water moves into brain cells, the brain swells, and it can be pushed down out of the skull.",
    facts: {
      who: "Endurance athletes, people taking ecstasy (MDMA), patients after surgery given plain fluids",
      onset: "Over hours (acute, under 48 hours)",
      symptoms: "Headache, nausea, vomiting, confusion, then seizures",
      exam: "Weight up rather than down after exercise, puffy hands, confusion",
      test: "Blood sodium, usually under 125 mmol/L when severe",
      sign: "Vomiting and confusion in an athlete who drank a lot and gained weight",
      treatment: "A rapid bolus of concentrated (3 percent) saline to shrink the brain, then a slow, capped rise over the following days",
      clock: "Hours: seizures and brain herniation can come fast",
      ifDelayed: "Seizures, brain herniation, breathing arrest, death. Correcting a long-standing low sodium too fast can destroy nerve insulation (osmotic demyelination)",
      mimics: "Heat illness or dehydration in an athlete. More plain water or plain IV fluid makes the brain swelling worse."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance of death or lasting brain injury" },
    baseline: { hr: 68, sbp: 116, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 90, sbp: 124, rr: 16, spo2: 98, temp: 37.2, harm: 3, stage: "Water intake outpaces loss; sodium falling" },
      { t: 2, hr: 88, sbp: 128, rr: 16, spo2: 98, temp: 37.0, harm: 10, stage: "Headache, nausea, bloated" },
      { t: 4, hr: 84, sbp: 134, rr: 18, spo2: 97, temp: 37.0, harm: 25, stage: "Vomiting and confusion: the brain is swelling" },
      { t: 6, hr: 72, sbp: 150, rr: 20, spo2: 93, temp: 37.2, harm: 45, stage: "Seizures; fluid also gathering in the lungs" },
      { t: 8, hr: 54, sbp: 172, rr: 8, spo2: 84, temp: 37.0, harm: 72, stage: "Coma; brain pushed downward (herniation)" },
      { t: 10, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.6, harm: 100, stage: "Breathing stops; circulation has stopped" }
    ],
    markers: [
      { label: "Sodium", unit: "mmol/L", at: [[0, 134], [2, 129], [4, 125], [6, 121], [8, 118], [10, 116]], after: 138, digits: 0 }
    ],
    events: [
      [0, "symptom", "Finished a marathon after drinking water at every station"],
      [1.5, "symptom", "Headache, nausea, puffy hands; weighs more than at the start"],
      [3.5, "warning", "Vomiting and confused"],
      [4, "test", "Medical tent blood test: sodium 125 mmol/L"],
      [6, "warning", "Generalized seizure"],
      [6.5, "test", "CT head: swollen brain"],
      [8, "warning", "Unresponsive, slow pulse, high pressure, irregular breathing: herniation"],
      [10, "warning", "Breathing stops"]
    ],
    treat: {
      name: "Rapid bolus of concentrated (3 percent) saline to lift sodium a few points and shrink the brain, then a slow, capped rise with frequent checks",
      short: "Hypertonic saline",
      at: [4, 6.5, 8],
      default: 0,
      recover: 2 * DAY,
      keep: 0.15,
      events: [
        [0, "treatment", "Bolus of 3 percent saline, repeated if symptoms continue; no plain fluids"],
        [0.5, "milestone", "Sodium up a few points; vomiting and confusion easing"],
        [1, "warning", "Daily rise capped: correcting too fast can damage nerve insulation"],
        [6, "test", "Sodium checked every few hours; rise kept within safe limits"],
        [2 * DAY, "milestone", "Sodium normal; fully awake"]
      ],
      stages: [[0, "Concentrated saline shrinking the brain"], [1, "Sodium rising slowly and safely"], [2 * DAY, "Recovered"]]
    },
    chain: [
      { label: "Too much water, too little out", at: 0 },
      { label: "Blood sodium diluted", at: 0.5, why: "Stress hormones make the kidneys hold water" },
      { label: "Water moves into brain cells", at: 2, why: "Water flows toward the saltier inside of cells" },
      { label: "Brain swells in the skull", at: 4, why: "The skull cannot stretch to make room" },
      { label: "Seizures and herniation", at: 6, why: "Pressure squeezes the brain stem down" },
      { label: "Breathing stops", at: 10, why: "The brain stem controls breathing" }
    ]
  });

  S.define({
    id: "pheochromocytoma-crisis",
    label: "Pheochromocytoma crisis",
    system: "metabolic",
    region: ["adrenals", "heart", "lungs"],
    patient: "46-year-old with months of spells of headache, sweating and palpitations",
    keywords: ["pheochromocytoma", "pheo", "catecholamine crisis", "paraganglioma"],
    code: ["D35.00", "Benign neoplasm of unspecified adrenal gland"],
    where: "A tumor of the adrenal gland releasing adrenaline and noradrenaline",
    mechanism: "A tumor stores large amounts of adrenaline-like hormones and can dump them at once, often after a trigger drug or pressure on the tumor. Blood pressure soars, the heart muscle is stunned, and the circulation can swing into shock.",
    facts: {
      who: "Adults with an undiagnosed adrenal tumor; some with inherited syndromes (MEN2, VHL)",
      onset: "Sudden, often set off by drugs (steroids, metoclopramide), anesthesia or surgery",
      symptoms: "Pounding headache, drenching sweat, palpitations, chest pain, breathlessness",
      exam: "Very high blood pressure, fast pulse, pale, shaking",
      test: "Plasma free metanephrines, then CT or MRI of the adrenals",
      sign: "Spells of headache, sweating and palpitations with extreme blood pressure",
      treatment: "IV alpha blocker first, a beta blocker only after alpha blockade, intensive care, then planned tumor removal",
      clock: "Minutes to hours: heart failure and shock can follow quickly",
      ifDelayed: "Stroke, heart attack, stress heart failure, fluid in the lungs, shock, death",
      mimics: "Panic attack, cocaine use or thyroid storm. A beta blocker alone leaves alpha receptors unopposed and pressure can spike further."
    },
    clock: { max: 5 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 128, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 135, sbp: 230, rr: 22, spo2: 97, temp: 37.8, harm: 8, stage: "Tumor floods the blood with adrenaline", ecg: "tachy" },
      { t: 1, hr: 145, sbp: 245, rr: 24, spo2: 96, temp: 38.2, harm: 15, stage: "Pounding headache, sweating, chest pain" },
      { t: 4, hr: 150, sbp: 200, rr: 28, spo2: 92, temp: 38.6, harm: 30, stage: "Heart muscle stunned; fluid in the lungs", ecg: "std" },
      { t: 10, hr: 155, sbp: 110, rr: 32, spo2: 88, temp: 39.0, harm: 55, stage: "Pressure swinging high to low" },
      { t: 18, hr: 160, sbp: 70, rr: 36, spo2: 82, temp: 39.5, harm: 80, stage: "Shock; heart rhythm unstable", ecg: "vt" },
      { t: 24, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.5, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "Troponin", unit: "ng/L", at: [[0, 5], [1, 20], [4, 300], [10, 1500], [18, 4000], [24, 6000]], after: 10, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [4, 2.5], [10, 4.5], [18, 8], [24, 11]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden pounding headache, palpitations and drenching sweat"],
      [0.2, "symptom", "Spell began soon after a new anti-nausea drug (metoclopramide)"],
      [0.5, "test", "Blood pressure 240/130; pale, shaking, heart rate 140"],
      [1, "warning", "Crushing chest pain; ECG shows strain"],
      [3, "test", "CT: a large mass on one adrenal gland"],
      [4, "test", "Plasma free metanephrines sent; very high when they return"],
      [6, "warning", "Breathless and frothy cough: fluid flooding the lungs"],
      [10, "warning", "Pressure swings from very high to very low"],
      [18, "warning", "Ventricular tachycardia"],
      [24, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "IV alpha blocker (phentolamine) to bring pressure down, a beta blocker only after alpha blockade, fluids and intensive care, then tumor removal",
      short: "Alpha blocker",
      at: [0.5, 3, 8],
      default: 0,
      recover: 3 * DAY,
      keep: 0.2,
      ecg: "normal",
      events: [
        [0, "treatment", "IV alpha blocker brings pressure down"],
        [1, "treatment", "Beta blocker added only once alpha blockade is working"],
        [2, "treatment", "IV fluids to refill vessels as they relax"],
        [24, "milestone", "Pressure controlled on tablets"],
        [3 * DAY, "milestone", "Tumor removal planned after weeks of alpha blocker tablets"]
      ],
      stages: [[0, "Alpha blockade lowering the pressure"], [6, "Stabilizing in intensive care"], [2 * DAY, "On tablets, awaiting planned surgery"]]
    },
    chain: [
      { label: "Adrenal tumor", at: 0 },
      { label: "Surge of adrenaline hormones", at: 0, why: "A trigger releases the tumor's stored hormones" },
      { label: "Extreme blood pressure", at: 0.1, why: "Vessels clamp down hard" },
      { label: "Stunned, failing heart", at: 4, why: "The heart pumps against huge pressure while flooded with adrenaline" },
      { label: "Fluid in lungs and shock", at: 10, why: "A failing pump backs fluid up and cannot hold pressure" },
      { label: "Fatal heart rhythm", at: 18, why: "Damaged, overdriven heart muscle becomes electrically unstable" }
    ]
  });

  S.define({
    id: "rhabdomyolysis",
    label: "Rhabdomyolysis",
    system: "metabolic",
    region: ["muscles", "kidneys"],
    patient: "23-year-old after an extreme new workout in the heat",
    keywords: ["rhabdomyolysis", "rhabdo", "muscle breakdown", "crush injury"],
    code: ["M62.82", "Rhabdomyolysis"],
    where: "Damaged skeletal muscle, and the kidneys that filter what it releases",
    mechanism: "Overworked or crushed muscle fibers break open and spill myoglobin, potassium and other contents into the blood. Myoglobin clogs and poisons the kidney tubules, especially when the patient is dehydrated.",
    facts: {
      who: "Athletes and recruits after extreme exertion, people lying for hours after a fall, crush injuries, some drugs",
      onset: "Over hours to a day after the injury or exercise",
      symptoms: "Severe muscle pain, swelling and weakness; dark, cola-colored urine",
      exam: "Tender, swollen, tight muscles; check for compartment syndrome",
      test: "CK (creatine kinase) many times normal, kidney tests, potassium",
      sign: "Urine dipstick positive for blood but no red cells under the microscope",
      treatment: "Large volumes of IV fluid early to keep urine flowing, close potassium checks, dialysis if the kidneys fail",
      clock: "Hours to days: the kidney window is the first day",
      ifDelayed: "Acute kidney failure, dangerous potassium, compartment syndrome, sometimes dialysis",
      mimics: "Ordinary post-workout soreness. Sent home to rest without fluids, the kidneys can fail over the next days."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Kidney function lost" },
    baseline: { hr: 64, sbp: 120, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 16, spo2: 98, temp: 37.4, harm: 0, stage: "Overworked muscle fibers break open" },
      { t: 12, hr: 100, sbp: 124, rr: 16, spo2: 98, temp: 37.4, harm: 3, stage: "Sore, swollen, weak thighs" },
      { t: 24, hr: 104, sbp: 120, rr: 18, spo2: 98, temp: 37.5, harm: 10, stage: "Cola-colored urine: muscle protein reaching kidneys" },
      { t: 48, hr: 108, sbp: 118, rr: 18, spo2: 98, temp: 37.4, harm: 30, stage: "Kidney tubules clogging; less urine" },
      { t: 96, hr: 104, sbp: 142, rr: 20, spo2: 96, temp: 37.2, harm: 55, stage: "Kidney injury; potassium and fluid building up" },
      { t: 168, hr: 96, sbp: 150, rr: 20, spo2: 95, temp: 37.0, harm: 66, stage: "Kidneys barely working" },
      { t: 504, hr: 80, sbp: 136, rr: 16, spo2: 97, temp: 36.8, harm: 50, stage: "Kidneys partly recover; some function lost" }
    ],
    markers: [
      { label: "CK", unit: "IU/L", at: [[0, 2000], [12, 30000], [24, 80000], [48, 120000], [96, 60000], [168, 15000], [504, 500]], after: 200, digits: 0 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.9], [24, 1.1], [48, 2.0], [96, 4.5], [168, 6.0], [504, 2.0]], after: 0.9, digits: 1 }
    ],
    events: [
      [0, "symptom", "Pushed through a first, extreme workout in a hot gym"],
      [12, "symptom", "Thighs so sore and swollen it is hard to stand"],
      [20, "symptom", "Dark, cola-colored urine"],
      [24, "test", "Dipstick strongly positive for blood, but no red cells on microscopy"],
      [26, "test", "CK over 50,000 IU/L (normal under 200)"],
      [48, "warning", "Passing much less urine; creatinine rising"],
      [96, "warning", "Potassium high and fluid building up: dialysis being considered"],
      [168, "warning", "Kidney failure at its worst"],
      [504, "milestone", "Kidneys slowly recovering, but not fully"]
    ],
    treat: {
      name: "Large volumes of IV fluid early to keep urine flowing and flush out muscle protein, with close potassium checks and dialysis if needed",
      short: "IV fluids",
      at: [12, 48, 96],
      default: 0,
      recover: 7 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "IV fluids started; urine output measured every hour"],
        [2, "test", "Potassium, calcium and creatinine checked often"],
        [24, "milestone", "Urine clearing; CK falling"],
        [3 * DAY, "milestone", "Kidney function steady"],
        [7 * DAY, "milestone", "Home; slow, graded return to exercise"]
      ],
      stages: [[0, "IV fluids flushing the kidneys"], [24, "CK falling; kidneys protected"], [4 * DAY, "Recovering"]]
    },
    chain: [
      { label: "Muscle fibers break open", at: 0 },
      { label: "Myoglobin and potassium leak out", at: 1, why: "Cell contents spill into the blood" },
      { label: "Myoglobin reaches the kidneys", at: 20, why: "It is small enough to be filtered into the urine" },
      { label: "Kidney tubules clog and die", at: 48, why: "Myoglobin plugs and poisons tubules, worse when dehydrated" },
      { label: "Acute kidney failure", at: 96, why: "Too few working tubules to clear waste and potassium" }
    ]
  });

  S.define({
    id: "severe-hypoglycemia",
    label: "Severe hypoglycemia",
    system: "metabolic",
    region: ["brain", "blood"],
    patient: "68-year-old with type 2 diabetes on a sulfonylurea, not eating during a cold",
    keywords: ["hypoglycemia", "low blood sugar", "hypo", "insulin overdose", "hypoglycaemia"],
    code: ["E11.649", "Type 2 diabetes mellitus with hypoglycemia without coma"],
    where: "The brain, which runs almost entirely on blood sugar",
    mechanism: "Diabetes tablets (sulfonylureas) or insulin keep driving sugar down even when the person is not eating. The brain cannot store fuel, so it stops working within minutes to hours and its cells start to die.",
    facts: {
      who: "People on insulin or sulfonylureas, especially older adults with poor kidneys or missed meals",
      onset: "Over minutes to hours",
      symptoms: "Shaking, sweating, hunger, pounding heart, then confusion, slurred speech, seizure",
      exam: "Sweaty, pale, confused; sometimes one-sided weakness like a stroke",
      test: "Fingerstick glucose, which takes seconds",
      sign: "Symptoms that vanish within minutes of giving sugar",
      treatment: "IV dextrose or glucagon, then food and a dextrose drip with frequent checks; octreotide for sulfonylurea lows",
      clock: "Minutes to hours: prolonged deep lows cause lasting brain damage",
      ifDelayed: "Seizures, coma, lasting brain injury, death",
      mimics: "Stroke, drunkenness or a seizure disorder. Patients with weakness on one side are sent for stroke scans and even clot-busting drugs before a fingerstick."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death or lasting brain injury" },
    baseline: { hr: 78, sbp: 138, rr: 16, spo2: 97, temp: 36.7 },
    course: [
      { t: 0, hr: 104, sbp: 150, rr: 18, spo2: 97, temp: 36.6, harm: 2, stage: "Sugar falls below what the brain needs" },
      { t: 0.5, hr: 112, sbp: 156, rr: 18, spo2: 97, temp: 36.4, harm: 5, stage: "Shaky, sweaty, hungry: adrenaline alarm" },
      { t: 1.5, hr: 100, sbp: 146, rr: 16, spo2: 97, temp: 36.2, harm: 15, stage: "Confused, slurred speech, odd behavior" },
      { t: 3, hr: 92, sbp: 136, rr: 14, spo2: 95, temp: 35.8, harm: 35, stage: "Seizure, then unresponsive" },
      { t: 6, hr: 80, sbp: 120, rr: 10, spo2: 90, temp: 35.4, harm: 60, stage: "Deep coma; brain cells starting to die" },
      { t: 12, hr: 60, sbp: 96, rr: 6, spo2: 80, temp: 35.0, harm: 85, stage: "Breathing failing" },
      { t: 18, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 34.6, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Glucose", unit: "mg/dL", at: [[0, 55], [0.5, 45], [1.5, 35], [3, 25], [6, 18], [12, 12], [18, 10]], after: 120, digits: 0 }
    ],
    events: [
      [0, "symptom", "Skipped meals during a cold but kept taking diabetes tablets"],
      [0.5, "symptom", "Shaky, sweaty and hungry; heart pounding"],
      [1.5, "warning", "Slurred speech and weakness on one side; family calls it a stroke"],
      [1.7, "test", "Fingerstick glucose 35 mg/dL"],
      [3, "warning", "Seizure, then unresponsive"],
      [6, "warning", "Deep coma"],
      [12, "warning", "Breathing slow and shallow"],
      [18, "warning", "Cardiac arrest"]
    ],
    treat: {
      name: "IV dextrose (or glucagon if there is no IV), then food and a dextrose drip with frequent checks, and octreotide because sulfonylurea lows keep returning",
      short: "Dextrose",
      at: [1, 3, 8],
      default: 0,
      recover: 24,
      keep: 0.5,
      events: [
        [0, "treatment", "IV dextrose: sugar back to normal within minutes"],
        [0.2, "milestone", "Wakes as sugar returns, unless the brain has been injured"],
        [0.5, "treatment", "Meal given; dextrose drip started"],
        [2, "warning", "Sugar dips again as the tablet keeps working"],
        [2.2, "treatment", "Octreotide added to block the drug's insulin release"],
        [24, "milestone", "Sugars steady without a drip; diabetes tablets changed"]
      ],
      stages: [[0, "Sugar restored; brain refueling"], [2, "Watched closely for repeat lows"], [24, "Sugars steady"]]
    },
    chain: [
      { label: "Diabetes drug, no food", at: 0 },
      { label: "Blood sugar falls", at: 0, why: "The drug keeps releasing insulin with nothing to cover it" },
      { label: "Adrenaline alarm", at: 0.5, why: "The body senses the low and fires warning hormones" },
      { label: "Brain runs out of fuel", at: 1.5, why: "The brain cannot store sugar and needs a constant supply" },
      { label: "Seizure and coma", at: 3, why: "Starved neurons stop firing normally" },
      { label: "Brain cell death", at: 6, why: "Hours of deep low sugar kill neurons" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
