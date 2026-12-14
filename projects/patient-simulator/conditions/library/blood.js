/*
 * Condition library: blood and cancer emergencies.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "ttp",
    label: "Thrombotic thrombocytopenic purpura",
    system: "blood",
    region: ["blood", "brain", "kidneys", "heart"],
    patient: "38-year-old woman, previously well",
    keywords: ["ttp", "thrombotic thrombocytopenic purpura", "schistocytes", "adamts13", "plasma exchange", "microangiopathic"],
    where: "Small blood vessels throughout the body, worst in the brain, heart and kidneys",
    mechanism: "An antibody disables ADAMTS13, the enzyme that trims a sticky clotting protein (von Willebrand factor). Giant strands of it catch platelets and form tiny clots in small vessels everywhere; red cells are shredded passing through, and the brain and heart are starved in patches.",
    facts: {
      who: "Adults 20 to 50, more often women; sometimes after pregnancy, HIV or certain drugs",
      onset: "Days: tiredness and bruising, then confusion that comes and goes",
      symptoms: "Tiny red spots and bruises, tiredness, headache, confusion, stroke-like spells, belly pain",
      exam: "Pinpoint red spots (petechiae), pale skin, fluctuating confusion, sometimes fever",
      test: "Blood smear showing fragmented red cells (schistocytes); ADAMTS13 activity under 10 percent confirms it later",
      sign: "Very low platelets with fragmented red cells and no other cause",
      treatment: "Urgent plasma exchange with steroids, caplacizumab and rituximab; no platelet transfusion",
      clock: "Days: untreated, most patients die, often suddenly from clots in the heart",
      ifDelayed: "Stroke, heart attack, seizures, kidney injury, sudden death",
      mimics: "Immune low platelets (ITP) or DIC. Treating the low count with platelet transfusions feeds the clots and can trigger stroke or death."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 118, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 124, rr: 16, spo2: 98, temp: 37.4, harm: 3, stage: "Tiny clots forming; platelets being used up" },
      { t: 24, hr: 98, sbp: 130, rr: 18, spo2: 98, temp: 37.8, harm: 10, stage: "Red cells shredded; confusion comes and goes" },
      { t: 48, hr: 106, sbp: 138, rr: 18, spo2: 98, temp: 38.0, harm: 22, stage: "Clots in brain and kidney vessels" },
      { t: 72, hr: 112, sbp: 145, rr: 20, spo2: 97, temp: 38.2, harm: 40, stage: "Stroke-like spells and a seizure" },
      { t: 96, hr: 122, sbp: 140, rr: 22, spo2: 95, temp: 38.3, harm: 60, stage: "Clots in heart vessels; heart muscle injured" },
      { t: 120, hr: 135, sbp: 110, rr: 26, spo2: 92, temp: 38.4, harm: 80, stage: "Coma; heart failing" },
      { t: 144, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Platelets", unit: "x10^9/L", at: [[0, 25], [24, 18], [48, 12], [96, 8], [120, 6]], after: 250, digits: 0 },
      { label: "LDH", unit: "IU/L", at: [[0, 900], [48, 1400], [96, 2200], [120, 2800]], after: 220, digits: 0 }
    ],
    events: [
      [0, "symptom", "Tired and pale, with bruises and tiny red spots on the legs"],
      [18, "test", "Platelets 18, anemia; smear shows fragmented red cells (schistocytes)"],
      [24, "symptom", "Headache and confusion that come and go"],
      [36, "warning", "Platelets transfused for the low count: the clots grow"],
      [48, "test", "LDH high, haptoglobin gone, creatinine rising"],
      [60, "test", "ADAMTS13 activity under 10 percent (result takes days)"],
      [72, "warning", "Word-finding trouble, then a seizure: clots in brain vessels"],
      [96, "warning", "Chest pain; troponin rising from clots in heart vessels"],
      [120, "warning", "Coma"],
      [144, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Daily plasma exchange started urgently on suspicion, with steroids, caplacizumab and rituximab, and no platelet transfusion",
      short: "Plasma exchange",
      at: [12, 48, 96],
      default: 0,
      recover: 10 * DAY,
      keep: 0.15,
      events: [
        [-1, "treatment", "Large IV line placed; platelet transfusion held"],
        [0, "treatment", "First plasma exchange: donor plasma brings working ADAMTS13"],
        [0.5, "treatment", "Steroids, caplacizumab and rituximab started"],
        [3 * DAY, "test", "Platelets climbing, LDH falling"],
        [7 * DAY, "milestone", "Platelets normal; plasma exchange stopped"],
        [10 * DAY, "milestone", "Home; ADAMTS13 checked over time for relapse"]
      ],
      stages: [[0, "Plasma exchange clearing the antibody"], [3 * DAY, "Clots stopping; platelets recovering"], [7 * DAY, "In remission; watched for relapse"]]
    },
    chain: [
      { label: "Antibody against ADAMTS13", at: 0 },
      { label: "Giant sticky clotting strands", at: 0, why: "Nothing trims von Willebrand factor to size" },
      { label: "Platelet clots in tiny vessels", at: 0, why: "The strands grab platelets as they pass" },
      { label: "Red cells shredded, platelets gone", at: 24, why: "Cells tear on the clots; platelets are used up" },
      { label: "Brain, heart, kidneys starved", at: 48, row: 3, from: 2, why: "Clots block blood flow in small vessels" },
      { label: "Sudden death", at: 120, row: 4, why: "Clots in the heart's vessels stop it" }
    ]
  });

  S.define({
    id: "tumor-lysis",
    label: "Tumor lysis syndrome",
    system: "blood",
    region: ["kidneys", "heart", "blood"],
    patient: "19-year-old man with Burkitt lymphoma, just starting chemotherapy",
    sex: "m",
    keywords: ["tumor lysis", "tumour lysis", "tls", "hyperkalemia after chemotherapy", "uric acid", "rasburicase"],
    code: ["E88.3", "Tumor lysis syndrome"],
    where: "The bloodstream and kidneys, with the heart at risk from potassium",
    mechanism: "Chemotherapy kills a huge, fast-growing cancer all at once. The dying cells spill potassium, phosphate and uric acid into the blood; crystals clog the kidneys, the kidneys stop clearing potassium, and rising potassium stops the heart.",
    facts: {
      who: "Fast-growing blood cancers (Burkitt lymphoma, acute leukemia with high white count), bulky tumors, poor kidney function",
      onset: "12 to 72 hours after starting chemotherapy",
      symptoms: "Nausea, vomiting, less urine, muscle cramps, palpitations, tingling",
      exam: "Often little to see until rhythm trouble; twitching from low calcium",
      test: "Blood tests every few hours: potassium, phosphate, uric acid, calcium, creatinine; ECG",
      sign: "Peaked T waves on ECG with rising potassium after chemotherapy",
      treatment: "Prevent with IV fluids and rasburicase; treat high potassium (calcium, insulin with glucose) and start dialysis early",
      clock: "Hours: potassium can climb to a dangerous level within a day",
      ifDelayed: "Kidney failure, seizures, fatal heart rhythm",
      mimics: "Expected chemotherapy side effects like nausea and tiredness. Labs checked only once a day miss potassium climbing within hours."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 122, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 88, sbp: 128, rr: 16, spo2: 98, temp: 37.0, harm: 1, stage: "Chemotherapy starts; cancer cells bursting", ecg: "normal" },
      { t: 12, hr: 92, sbp: 132, rr: 16, spo2: 98, temp: 37.2, harm: 6, stage: "Potassium, phosphate and uric acid climbing" },
      { t: 24, hr: 96, sbp: 140, rr: 18, spo2: 98, temp: 37.3, harm: 18, stage: "Crystals clogging the kidneys; less urine" },
      { t: 36, hr: 90, sbp: 146, rr: 20, spo2: 97, temp: 37.2, harm: 35, stage: "Potassium 7: peaked T waves", ecg: "peaked" },
      { t: 48, hr: 76, sbp: 150, rr: 22, spo2: 96, temp: 37.1, harm: 55, stage: "Kidneys failing; low calcium cramps" },
      { t: 60, hr: 50, sbp: 115, rr: 24, spo2: 93, temp: 37.0, harm: 75, stage: "QRS widening; heart slowing", ecg: "wide" },
      { t: 66, hr: 34, sbp: 70, rr: 12, spo2: 86, temp: 36.9, harm: 92, stage: "Sine-wave rhythm; barely a pulse" },
      { t: 68, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.8, harm: 100, stage: "Ventricular fibrillation; circulation has stopped", ecg: "vf" }
    ],
    markers: [
      { label: "Potassium", unit: "mmol/L", at: [[0, 4.2], [12, 5.0], [24, 5.9], [36, 7.0], [48, 7.6], [60, 8.3], [66, 8.8]], after: 4.2, digits: 1 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.9], [24, 1.8], [48, 3.6], [66, 4.5]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "milestone", "First dose of chemotherapy for a fast-growing lymphoma"],
      [8, "test", "Labs: potassium, phosphate and uric acid rising; calcium falling"],
      [20, "symptom", "Nausea, much less urine, muscle cramps"],
      [36, "test", "ECG: tall peaked T waves; potassium 7.0"],
      [44, "warning", "Twitching hands and tingling lips from low calcium"],
      [48, "test", "Creatinine 3.6: crystals blocking the kidneys"],
      [60, "warning", "ECG: QRS widening, heart rate slowing"],
      [68, "warning", "Ventricular fibrillation; circulation has stopped"]
    ],
    treat: {
      name: "Calcium to protect the heart, insulin with glucose to shift potassium into cells, rasburicase to clear uric acid, and emergency dialysis",
      short: "Dialysis",
      at: [24, 40, 60],
      default: 0,
      recover: 5 * DAY,
      keep: 0.1,
      ecg: "normal",
      events: [
        [-0.5, "treatment", "IV calcium steadies the heart; insulin and glucose push potassium into cells"],
        [-0.3, "treatment", "Rasburicase breaks down uric acid"],
        [0, "treatment", "Emergency dialysis clears potassium and phosphate"],
        [12, "test", "Potassium normal; ECG back to normal"],
        [3 * DAY, "milestone", "Urine flowing again; chemotherapy continues with close lab checks"]
      ],
      stages: [[0, "On dialysis; potassium falling"], [12, "Rhythm safe; kidneys recovering"], [3 * DAY, "Labs stable; cancer treatment continues"]]
    },
    chain: [
      { label: "Chemo kills tumor cells fast", at: 0 },
      { label: "Cell contents flood the blood", at: 6, why: "Billions of dying cells release potassium, phosphate and uric acid" },
      { label: "Crystals block the kidneys", at: 24, why: "Uric acid and calcium phosphate crystallize in kidney tubules" },
      { label: "Potassium cannot be cleared", at: 30, why: "Failing kidneys stop excreting it" },
      { label: "Heart rhythm poisoned", at: 36, why: "High potassium disrupts the heart's electrical signal" },
      { label: "Cardiac arrest", at: 68, why: "The rhythm degrades to ventricular fibrillation" }
    ]
  });

  S.define({
    id: "sickle-acute-chest",
    label: "Acute chest syndrome in sickle cell disease",
    system: "blood",
    region: ["lungs", "blood"],
    patient: "16-year-old with sickle cell disease, admitted for a pain crisis",
    keywords: ["acute chest syndrome", "sickle cell", "sickle chest", "vaso-occlusive crisis", "exchange transfusion"],
    code: ["D57.01", "Hb-SS disease with acute chest syndrome"],
    where: "The lungs, where sickled red cells block small vessels",
    mechanism: "Sickled red cells, fat from injured bone marrow and infection block small lung vessels and airspaces. Patches of lung stop taking up oxygen, and low oxygen makes even more cells sickle, a cycle that can fill both lungs.",
    facts: {
      who: "Children and young adults with sickle cell disease, often during a pain crisis or after surgery",
      onset: "Often 1 to 3 days into a pain crisis",
      symptoms: "Chest pain, fever, cough, fast breathing, falling oxygen",
      exam: "Fast breathing, crackles, low oxygen saturation",
      test: "Chest X-ray showing a new patch of lung involvement",
      sign: "New lung infiltrate with fever or breathing symptoms in sickle cell disease",
      treatment: "Oxygen, antibiotics, pain control with deep breathing exercises, and blood transfusion (exchange transfusion when severe)",
      clock: "Hours to days: it can turn into respiratory failure within a day",
      ifDelayed: "Respiratory failure, stroke, death; the leading cause of death in sickle cell disease",
      mimics: "Simple pneumonia, or the chest pain of a pain crisis. Treated as pneumonia alone without transfusion, low oxygen keeps driving the sickling."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 82, sbp: 114, rr: 16, spo2: 97, temp: 36.9 },
    course: [
      { t: 0, hr: 104, sbp: 124, rr: 22, spo2: 95, temp: 37.2, harm: 2, stage: "Pain crisis: rib pain, shallow breathing" },
      { t: 12, hr: 112, sbp: 122, rr: 24, spo2: 94, temp: 38.4, harm: 8, stage: "Fever and cough; lung bases collapsing" },
      { t: 24, hr: 120, sbp: 120, rr: 28, spo2: 91, temp: 38.9, harm: 18, stage: "New patch on X-ray: acute chest syndrome" },
      { t: 36, hr: 128, sbp: 118, rr: 32, spo2: 88, temp: 39.0, harm: 35, stage: "Low oxygen making more cells sickle" },
      { t: 48, hr: 136, sbp: 112, rr: 38, spo2: 84, temp: 39.1, harm: 55, stage: "Both lungs filling; hemoglobin falling" },
      { t: 60, hr: 148, sbp: 95, rr: 42, spo2: 76, temp: 39.0, harm: 78, stage: "Respiratory failure; right heart strained" },
      { t: 68, hr: 150, sbp: 70, rr: 20, spo2: 62, temp: 38.6, harm: 92, stage: "Exhausted; oxygen critically low" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 8.2], [24, 7.4], [48, 6.2], [60, 5.6]], after: 9.8, digits: 1 },
      { label: "Sickle hemoglobin (HbS)", unit: "%", at: [[0, 88], [72, 88]], after: 28, digits: 0 }
    ],
    events: [
      [0, "symptom", "Admitted with a pain crisis in the ribs and back"],
      [8, "warning", "Breathing shallow from rib pain and pain medicine; lung bases collapsing"],
      [12, "symptom", "Fever and cough"],
      [20, "test", "Chest X-ray: new patch in the right lower lung"],
      [24, "test", "Oxygen saturation 91 percent on room air"],
      [40, "test", "Hemoglobin down 2 from usual; platelets falling"],
      [48, "warning", "Both lungs involved; breathing fast and labored"],
      [60, "warning", "Respiratory failure"],
      [72, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "Oxygen, antibiotics, pain control with deep breathing exercises (incentive spirometry), and transfusion, using exchange transfusion when severe",
      short: "Transfusion",
      at: [24, 40, 56],
      default: 0,
      recover: 7 * DAY,
      keep: 0.15,
      events: [
        [-0.5, "treatment", "Oxygen, antibiotics covering atypical bacteria, incentive spirometer every hour"],
        [0, "treatment", "Exchange transfusion: sickle cells swapped for donor red cells"],
        [12, "test", "HbS now under 30 percent; oxygen improving"],
        [3 * DAY, "milestone", "Off oxygen; fever gone"],
        [7 * DAY, "milestone", "Home; hydroxyurea started or adjusted to prevent repeats"]
      ],
      stages: [[0, "Exchange transfusion breaking the cycle"], [12, "Oxygen rising; lungs clearing"], [3 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Sickle-shaped red cells", at: 0 },
      { label: "Shallow breathing, marrow fat emboli", at: 0, why: "Bone pain splints the chest; infarcted marrow releases fat" },
      { label: "Patches of lung lose oxygen", at: 12, why: "Blocked vessels and collapsed airspaces" },
      { label: "Low oxygen sickles more cells", at: 24, why: "Sickle hemoglobin stiffens when oxygen falls" },
      { label: "Both lungs fail", at: 48, why: "The cycle spreads the blockage" },
      { label: "Death", at: 72, why: "Too little oxygen reaches the heart and brain" }
    ]
  });

  S.define({
    id: "neutropenic-sepsis",
    label: "Neutropenic sepsis",
    system: "blood",
    region: ["blood", "whole"],
    patient: "55-year-old woman, 10 days after chemotherapy for breast cancer",
    sex: "f",
    keywords: ["neutropenic sepsis", "febrile neutropenia", "neutropenic fever", "fever after chemotherapy"],
    code: ["D70.1", "Agranulocytosis secondary to cancer chemotherapy"],
    where: "The bloodstream, seeded from the patient's own gut or skin bacteria",
    mechanism: "Chemotherapy wipes out the neutrophils that kill bacteria. Bacteria from the gut or skin slip into the blood and multiply unopposed, triggering septic shock within hours.",
    facts: {
      who: "Anyone 7 to 14 days after chemotherapy, when the white count is lowest",
      onset: "Hours: a fever in someone who felt fine that morning",
      symptoms: "Fever or chills, feeling unwell; often nothing else",
      exam: "Fever, fast pulse; often no pus, redness or other source, because there are no white cells to make them",
      test: "Neutrophil count under 0.5, with blood cultures taken before antibiotics",
      sign: "Fever with a neutrophil count under 0.5 after chemotherapy",
      treatment: "IV broad-spectrum antibiotic covering Pseudomonas (such as piperacillin-tazobactam or cefepime) within one hour",
      clock: "Hours: each hour of delay in antibiotics raises the risk of death",
      ifDelayed: "Septic shock, organ failure, death within a day",
      mimics: "A minor virus or a fever from the cancer itself. With no white cells there is no visible source to raise alarm, and waiting to find one wastes the hours that matter."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 120, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 118, rr: 18, spo2: 97, temp: 38.4, harm: 3, stage: "Fever: bacteria in the blood, unopposed" },
      { t: 2, hr: 112, sbp: 112, rr: 20, spo2: 97, temp: 39.0, harm: 8, stage: "Chills; bacteria multiplying" },
      { t: 6, hr: 124, sbp: 98, rr: 24, spo2: 96, temp: 39.4, harm: 18, stage: "Heart racing; pressure dipping" },
      { t: 12, hr: 136, sbp: 82, rr: 28, spo2: 94, temp: 39.6, harm: 35, stage: "Septic shock" },
      { t: 18, hr: 144, sbp: 72, rr: 32, spo2: 91, temp: 39.0, harm: 55, stage: "Kidneys and liver failing" },
      { t: 24, hr: 150, sbp: 64, rr: 36, spo2: 88, temp: 38.2, harm: 75, stage: "Lungs leaking; oxygen falling" },
      { t: 30, hr: 156, sbp: 50, rr: 40, spo2: 80, temp: 37.2, harm: 92, stage: "Shock no longer responding" },
      { t: 34, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Neutrophils", unit: "x10^9/L", at: [[0, 0.1], [34, 0.1]], after: 3.0, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [6, 2.8], [12, 4.6], [18, 6.5], [24, 8.5], [30, 11]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fever of 38.4 at home, 10 days after chemotherapy"],
      [1, "symptom", "Takes acetaminophen and waits to see if it settles"],
      [3, "test", "Neutrophil count 0.1: almost no infection-fighting white cells"],
      [4, "test", "Blood cultures drawn; no source found: no pus, no redness"],
      [6, "warning", "Heart rate 124, blood pressure falling"],
      [12, "warning", "Septic shock: cold, mottled skin, confused"],
      [18, "test", "Lactate 6.5; kidneys failing"],
      [24, "warning", "Breathing fast; oxygen falling"],
      [34, "warning", "Circulation has stopped"]
    ],
    treat: {
      name: "IV broad-spectrum antibiotic covering Pseudomonas within one hour, with fluids and drugs to support blood pressure if in shock",
      short: "Antibiotics",
      at: [1, 6, 14],
      default: 0,
      recover: 7 * DAY,
      keep: 0.15,
      events: [
        [-0.3, "test", "Blood cultures drawn first, in minutes"],
        [0, "treatment", "IV antibiotic running; IV fluids"],
        [1 * DAY, "test", "Blood culture grows E. coli, sensitive to the antibiotic"],
        [2 * DAY, "milestone", "Fever gone"],
        [5 * DAY, "test", "Neutrophils recovering above 0.5"],
        [7 * DAY, "milestone", "Home; next cycle planned with white cell growth factor"]
      ],
      stages: [[0, "Antibiotics killing the bacteria"], [12, "Pressure steadier; fever easing"], [3 * DAY, "White cells returning; recovering"]]
    },
    chain: [
      { label: "Chemo wipes out neutrophils", at: 0 },
      { label: "Bacteria slip into the blood", at: 0, why: "Chemo also damages the gut lining and skin barriers" },
      { label: "Bacteria multiply unopposed", at: 1, why: "No neutrophils to kill them" },
      { label: "Septic shock", at: 12, why: "Bacterial toxins dilate and leak blood vessels" },
      { label: "Organs fail", at: 18, why: "Too little blood flow reaches them" },
      { label: "Death", at: 34, why: "Circulation can no longer be kept up" }
    ]
  });

  S.define({
    id: "malignant-cord-compression",
    label: "Malignant spinal cord compression",
    system: "blood",
    region: ["spine", "bones"],
    patient: "66-year-old man with prostate cancer",
    sex: "m",
    keywords: ["spinal cord compression", "cord compression", "metastatic spinal cord compression", "mscc", "back pain cancer"],
    code: ["G95.20", "Unspecified cord compression"],
    where: "A vertebra in the mid back (T6), where cancer has spread to bone",
    mechanism: "Cancer that has spread to a vertebra grows or collapses into the spinal canal and squeezes the cord. Swelling and lost blood supply block nerve signals; once the cord tissue dies, the paralysis is permanent.",
    facts: {
      who: "People with cancers that spread to bone: prostate, breast, lung, kidney, myeloma",
      onset: "Weeks of back pain, then leg weakness over hours to days",
      symptoms: "Back pain worse lying down or at night, band-like pain around the chest, leg weakness, numbness, trouble passing urine",
      exam: "Weak legs, a level below which feeling is reduced, brisk reflexes, toes pointing up (Babinski)",
      test: "MRI of the whole spine within 24 hours",
      sign: "Tumor squeezing the spinal cord on MRI",
      treatment: "Dexamethasone at once, then surgery to free the cord or urgent radiotherapy",
      clock: "Hours to days: the ability to walk when treatment starts predicts the ability to walk afterward",
      ifDelayed: "Permanent paralysis, loss of bladder and bowel control",
      mimics: "Ordinary back pain or arthritis, or weakness blamed on the cancer itself. Waiting until the patient cannot walk throws away the chance of walking again."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of permanent paralysis" },
    baseline: { hr: 76, sbp: 132, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 84, sbp: 140, rr: 16, spo2: 97, temp: 36.8, harm: 5, stage: "Tumor pressing on the cord; legs heavy" },
      { t: 12, hr: 86, sbp: 138, rr: 16, spo2: 97, temp: 36.8, harm: 15, stage: "Stumbling; numb below the chest" },
      { t: 24, hr: 88, sbp: 136, rr: 16, spo2: 97, temp: 36.9, harm: 30, stage: "Cannot walk without help" },
      { t: 48, hr: 88, sbp: 132, rr: 16, spo2: 97, temp: 37.0, harm: 55, stage: "Cannot stand; bladder not emptying" },
      { t: 72, hr: 88, sbp: 128, rr: 16, spo2: 96, temp: 37.2, harm: 75, stage: "Legs barely move; no feeling below the chest" },
      { t: 5 * DAY, hr: 92, sbp: 120, rr: 16, spo2: 96, temp: 37.6, harm: 90, stage: "Paralysis; cord tissue dying" },
      { t: 21 * DAY, hr: 88, sbp: 118, rr: 16, spo2: 95, temp: 37.3, harm: 98, stage: "Permanent paralysis below the chest" }
    ],
    markers: [
      { label: "Urine left after voiding", unit: "mL", at: [[0, 50], [24, 150], [48, 500], [72, 800]], after: 60, digits: 0 }
    ],
    events: [
      [0, "symptom", "After weeks of night-time back pain, the legs now feel heavy"],
      [6, "test", "Exam: brisk reflexes, toes up (Babinski), numb from the chest down"],
      [12, "symptom", "Stumbling; band-like pain around the ribs"],
      [20, "test", "MRI whole spine: tumor in the T6 vertebra crushing the cord"],
      [24, "warning", "Can no longer walk without help"],
      [48, "warning", "Bladder not emptying; catheter needed"],
      [72, "warning", "Legs barely move: paraplegia"],
      [14 * DAY, "milestone", "Paralysis below the chest is now permanent"]
    ],
    treat: {
      name: "Dexamethasone at once, then surgery to free the cord or urgent radiotherapy to shrink the tumor",
      short: "Decompression",
      at: [6, 30, 96],
      default: 0,
      recover: 14 * DAY,
      keep: 0.85,
      events: [
        [-0.5, "treatment", "Dexamethasone given; kept flat until the spine is judged stable"],
        [0, "treatment", "Surgery to free the cord, or the first dose of radiotherapy"],
        [1 * DAY, "milestone", "Pain easing; leg strength checked every few hours"],
        [5 * DAY, "treatment", "Radiotherapy course completed"],
        [14 * DAY, "milestone", "Rehab; walking now depends on strength when treatment began"]
      ],
      stages: [[0, "Pressure coming off the cord"], [1 * DAY, "Swelling settling; nerves recovering if still alive"], [7 * DAY, "Rehab"]]
    },
    chain: [
      { label: "Cancer spreads to a vertebra", at: 0 },
      { label: "Tumor grows into the spinal canal", at: 0, why: "Tumor expands or the weakened bone collapses" },
      { label: "Cord squeezed and swollen", at: 0, why: "There is little spare room around the cord" },
      { label: "Nerve signals blocked", at: 12, why: "Pressure and swelling cut the cord's blood supply" },
      { label: "Walking and bladder lost", at: 24, why: "Signals to the legs and bladder cannot get through" },
      { label: "Cord tissue dies", at: 5 * DAY, why: "Starved nerve cells die and do not regrow" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
