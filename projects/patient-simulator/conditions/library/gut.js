/*
 * Condition library: belly emergencies (system "gut").
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "mesenteric-ischemia",
    label: "Acute mesenteric ischemia",
    system: "gut",
    region: ["smallbowel", "arteries", "heart"],
    patient: "74-year-old woman with atrial fibrillation, not on a blood thinner",
    keywords: ["mesenteric ischemia", "mesenteric ischaemia", "ischemic bowel", "dead bowel", "pain out of proportion"],
    code: ["K55.069", "Acute infarction of intestine, unspecified"],
    where: "Superior mesenteric artery, the main artery feeding the small bowel and right colon",
    mechanism: "A clot formed in the fibrillating heart breaks off and lodges in the main gut artery. The bowel lining starves within hours, then the whole wall dies and lets bacteria into the belly and blood.",
    facts: {
      who: "Older adults with atrial fibrillation or a recent heart attack, often not on a blood thinner",
      onset: "Sudden, severe pain within minutes of the clot lodging",
      symptoms: "Severe central belly pain, forceful vomiting or an urgent bowel movement, later bloody stool",
      exam: "Pain far worse than the exam suggests: belly soft and only mildly tender early on",
      test: "CT angiogram of the belly, done at once without waiting for kidney results",
      sign: "Clot blocking the superior mesenteric artery on CT; later, gas in the bowel wall",
      treatment: "Blood thinner (heparin) at once, then emergency clot removal and surgery to cut out dead bowel",
      clock: "Hours: the lining starts dying within about 6 hours, the full wall by about 12",
      ifDelayed: "Dead bowel, perforation, peritonitis, septic shock; survivors may be left with too little gut",
      mimics: "Gastroenteritis or constipation. A soft belly and a normal early lactate falsely reassure while the bowel dies."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Bowel lost" },
    baseline: { hr: 80, sbp: 132, rr: 16, spo2: 96, temp: 36.7 },
    course: [
      { t: 0, hr: 112, sbp: 152, rr: 22, spo2: 96, temp: 36.7, harm: 0, stage: "Clot lodges in the gut artery; sudden severe pain", ecg: "af" },
      { t: 2, hr: 116, sbp: 148, rr: 22, spo2: 96, temp: 36.9, harm: 5, stage: "Gut lining starving; belly still soft" },
      { t: 6, hr: 120, sbp: 136, rr: 24, spo2: 95, temp: 37.3, harm: 20, stage: "Lining dying; blood appearing in the stool" },
      { t: 12, hr: 126, sbp: 118, rr: 26, spo2: 95, temp: 37.9, harm: 55, stage: "Full thickness of the bowel wall dying (infarction)" },
      { t: 24, hr: 136, sbp: 92, rr: 28, spo2: 93, temp: 38.6, harm: 85, stage: "Peritonitis: bacteria leaking into belly and blood" },
      { t: 48, hr: 146, sbp: 68, rr: 34, spo2: 88, temp: 38.8, harm: 96, stage: "Septic shock: organs failing" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.2], [2, 1.5], [6, 2.6], [12, 4.5], [24, 7], [48, 11], [72, 14]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden severe pain around the navel, then forceful vomiting"],
      [0.3, "symptom", "Urgent loose bowel movement as the gut empties"],
      [0.6, "test", "Belly soft and only mildly tender: pain out of proportion to the exam"],
      [1, "test", "ECG: atrial fibrillation; not on a blood thinner"],
      [1.5, "test", "Lactate normal: an early normal value does not rule it out"],
      [2, "test", "CT angiogram: clot blocking the superior mesenteric artery"],
      [6, "warning", "Blood in the stool as the lining dies"],
      [12, "warning", "Belly now rigid: the bowel wall has died"],
      [48, "warning", "Septic shock"],
      [72, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Heparin at once, then emergency removal of the clot from the artery and surgery to inspect the bowel and cut out any dead part",
      short: "Clot removal",
      at: [3, 8, 18],
      default: 0,
      recover: 7 * DAY,
      keep: 0.6,
      ecg: "af",
      events: [
        [-0.5, "treatment", "IV heparin, fluids and antibiotics"],
        [0, "treatment", "Clot pulled out of the artery; blood flows to the bowel again"],
        [0.3, "treatment", "Surgeon checks the bowel; dead segments cut out"],
        [36, "treatment", "Second-look surgery to check the remaining bowel"],
        [7 * DAY, "milestone", "Eating again; lifelong blood thinner for the atrial fibrillation"]
      ],
      stages: [[0, "Blood flow restored; dead bowel removed"], [24, "Intensive care; bowel watched closely"], [4 * DAY, "On the ward, bowel recovering"]]
    },
    chain: [
      { label: "Clot forms in the fibrillating heart", at: 0 },
      { label: "Clot blocks the gut artery", at: 0, why: "A piece breaks off and travels down the aorta" },
      { label: "Bowel lining starves", at: 0.5, why: "The lining uses the most oxygen and dies first" },
      { label: "Bowel wall dies (infarction)", at: 8, why: "Without flow, damage spreads through every layer" },
      { label: "Bacteria leak, peritonitis", at: 18, why: "Dead bowel can no longer hold gut germs in" },
      { label: "Septic shock and death", at: 40, why: "Infection and toxins overwhelm the circulation" }
    ]
  });

  S.define({
    id: "severe-acute-pancreatitis",
    label: "Severe acute pancreatitis",
    system: "gut",
    region: ["pancreas", "lungs", "kidneys"],
    patient: "48-year-old man who drinks heavily",
    keywords: ["pancreatitis", "severe pancreatitis", "acute pancreatitis", "lipase"],
    code: ["K85.21", "Alcohol induced acute pancreatitis with uninfected necrosis"],
    where: "Pancreas, behind the stomach, with inflammation spreading through the whole body",
    mechanism: "Digestive enzymes switch on inside the pancreas and start digesting it. The inflammation spills into the blood, vessels leak fluid, and the kidneys and lungs fail.",
    facts: {
      who: "Adults with gallstones or heavy alcohol use; also very high triglycerides",
      onset: "Builds over an hour or so, then steady and severe",
      symptoms: "Severe upper belly pain boring through to the back, vomiting; leaning forward eases it",
      exam: "Tender upper belly, fast pulse; bruising at the flanks or navel is a late sign",
      test: "Lipase over three times normal; CT only if the diagnosis is unclear or later for complications",
      sign: "Organ failure lasting over 48 hours (kidneys, lungs, circulation) marks it as severe",
      treatment: "Early steady IV fluids, pain relief, early feeding and intensive care support for failing organs",
      clock: "Hours to days: the first 24 to 48 hours decide whether organ failure sets in",
      ifDelayed: "Kidney failure, lung failure (ARDS), shock; later dead or infected pancreas",
      mimics: "Perforated ulcer, gut ischemia or a heart attack. Lipase can rise a little in those too, so a surgical emergency can hide behind it."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 128, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 138, rr: 20, spo2: 97, temp: 37.2, harm: 2, stage: "Enzymes switch on inside the pancreas" },
      { t: 6, hr: 116, sbp: 124, rr: 22, spo2: 96, temp: 37.8, harm: 6, stage: "Fluid leaking out of the blood vessels" },
      { t: 24, hr: 128, sbp: 102, rr: 26, spo2: 94, temp: 38.2, harm: 18, stage: "Whole-body inflammation; kidneys short of fluid" },
      { t: 48, hr: 134, sbp: 92, rr: 30, spo2: 90, temp: 38.4, harm: 32, stage: "Lungs filling with fluid (ARDS); kidneys failing" },
      { t: 4 * DAY, hr: 140, sbp: 80, rr: 34, spo2: 86, temp: 38.6, harm: 55, stage: "Shock: several organs failing together" },
      { t: 6 * DAY, hr: 148, sbp: 64, rr: 36, spo2: 82, temp: 38.4, harm: 82, stage: "Circulation collapsing" },
      { t: 7 * DAY, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Lipase", unit: "U/L", at: [[0, 300], [6, 2500], [24, 4200], [72, 2600], [7 * DAY, 1500]], after: 60, digits: 0 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.9], [24, 1.6], [48, 2.4], [4 * DAY, 3.6], [7 * DAY, 5]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Severe upper belly pain boring into the back after a drinking binge"],
      [1, "symptom", "Repeated vomiting; leaning forward eases the pain a little"],
      [3, "test", "Lipase over ten times normal: acute pancreatitis"],
      [4, "test", "Ultrasound: no gallstones; alcohol is the cause"],
      [12, "warning", "Urine output falling: fluid pooling around the pancreas"],
      [24, "warning", "Blood urea rising: a sign of fluid loss and higher risk"],
      [48, "warning", "Breathless, oxygen falling: fluid in the lungs (ARDS)"],
      [72, "test", "CT: parts of the pancreas not taking up contrast (necrosis)"],
      [5 * DAY, "warning", "Shock with failing kidneys and lungs"],
      [7 * DAY, "warning", "Death from multiple organ failure"]
    ],
    treat: {
      name: "Intensive care: steady IV fluids guided by pulse and urine output, pain relief, early feeding and support for failing organs",
      short: "ICU care",
      at: [4, 24, 72],
      default: 0,
      recover: 10 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Steady IV fluids, pain relief and anti-sickness drugs"],
        [6, "milestone", "Urine output picks up as the circulation refills"],
        [24, "treatment", "Feeding by mouth or tube restarted early to protect the gut"],
        [72, "test", "Organs settling; CT checks for dead pancreas"],
        [10 * DAY, "milestone", "Home, with support to stop drinking"]
      ],
      stages: [[0, "IV fluids refilling the circulation"], [24, "Organs supported in intensive care"], [4 * DAY, "Inflammation settling; on the ward"]]
    },
    chain: [
      { label: "Enzymes activate in the pancreas", at: 0 },
      { label: "Pancreas digests itself", at: 0.5, why: "Activated enzymes attack the gland before leaving it" },
      { label: "Whole-body inflammation", at: 6, why: "Damaged tissue releases alarm signals into the blood" },
      { label: "Leaky vessels, fluid loss", at: 12, why: "Inflammation opens gaps in vessel walls" },
      { label: "Kidney and lung failure", at: 36, why: "Low flow starves the kidneys; leaked fluid floods the lungs" },
      { label: "Shock and death", at: 5 * DAY, why: "Failing organs drag each other down" }
    ]
  });

  S.define({
    id: "perforated-ulcer",
    label: "Perforated peptic ulcer",
    system: "gut",
    region: ["stomach", "smallbowel"],
    patient: "58-year-old man taking ibuprofen daily for back pain",
    keywords: ["perforated ulcer", "perforated peptic ulcer", "perforated duodenal ulcer", "free air", "pneumoperitoneum"],
    code: ["K26.5", "Chronic or unspecified duodenal ulcer with perforation"],
    where: "Front wall of the duodenum, just past the stomach",
    mechanism: "An ulcer eats through the full thickness of the bowel wall. Acid and food spill into the belly and burn its lining (chemical peritonitis), and bacteria follow within hours.",
    facts: {
      who: "Adults taking anti-inflammatory painkillers or steroids, smokers, people with H. pylori infection",
      onset: "Sudden, like being stabbed, at a moment the patient can name",
      symptoms: "Sudden severe upper belly pain spreading over the whole belly, sometimes to the shoulder",
      exam: "Board-like rigid belly; lies very still because any movement hurts",
      test: "Upright chest X-ray or CT of the belly",
      sign: "Free air under the diaphragm",
      treatment: "Fluids, antibiotics, a stomach tube and acid blocker, then emergency surgery to patch the hole",
      clock: "Hours: each hour of delay to surgery raises the risk of death by a few percent",
      ifDelayed: "Bacterial peritonitis, septic shock, death",
      mimics: "Pancreatitis or a heart attack; and a quiet spell a few hours in can look like improvement while infection builds."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 134, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 150, rr: 24, spo2: 97, temp: 36.9, harm: 3, stage: "Acid spills into the belly; burning pain everywhere" },
      { t: 3, hr: 100, sbp: 132, rr: 20, spo2: 97, temp: 37.2, harm: 6, stage: "Quiet spell: pain eases a little, belly still rigid" },
      { t: 8, hr: 114, sbp: 124, rr: 22, spo2: 96, temp: 37.8, harm: 12, stage: "Bacteria growing in the spilled fluid" },
      { t: 16, hr: 124, sbp: 108, rr: 26, spo2: 95, temp: 38.4, harm: 25, stage: "Bacterial peritonitis: pus spreading through the belly" },
      { t: 36, hr: 136, sbp: 88, rr: 30, spo2: 93, temp: 38.9, harm: 50, stage: "Sepsis: infection spreading into the blood" },
      { t: 60, hr: 148, sbp: 66, rr: 34, spo2: 89, temp: 38.6, harm: 82, stage: "Septic shock: kidneys and lungs failing" },
      { t: 84, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 9], [3, 13], [16, 18], [36, 22], [60, 26]], after: 8, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [8, 1.8], [16, 2.6], [36, 4.2], [60, 7.5], [84, 11]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden stabbing upper belly pain after weeks of indigestion"],
      [0.3, "symptom", "Lies rigidly still; pain spreads to the shoulder tip"],
      [0.7, "test", "Belly hard as a board on exam (guarding)"],
      [1, "test", "Upright chest X-ray: free air under the diaphragm"],
      [3, "warning", "Pain eases a little: a false lull, not recovery"],
      [16, "warning", "Fever and fast pulse: bacteria have taken hold"],
      [36, "warning", "Blood pressure falling: sepsis"],
      [60, "warning", "Septic shock with failing kidneys"],
      [84, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Emergency surgery to close the hole with a patch of fatty tissue (omental patch), after fluids, antibiotics and an acid blocker",
      short: "Surgery",
      at: [2, 12, 36],
      default: 0,
      recover: 7 * DAY,
      keep: 0.25,
      events: [
        [-0.5, "treatment", "Drip, stomach tube, IV antibiotics and acid blocker"],
        [0, "treatment", "Surgery: hole patched and the belly washed out"],
        [48, "milestone", "Eating again"],
        [7 * DAY, "milestone", "Home; H. pylori treated and anti-inflammatory painkillers stopped"]
      ],
      stages: [[0, "In surgery: hole patched, belly washed out"], [12, "Recovering after surgery"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Ulcer from painkillers or H. pylori", at: 0 },
      { label: "Hole through the duodenal wall", at: 0, why: "Acid eats through the weakened wall" },
      { label: "Acid burns the belly lining", at: 0.05, why: "Stomach contents spill into the open belly" },
      { label: "Bacterial peritonitis", at: 12, why: "Germs from the gut multiply in the spilled fluid" },
      { label: "Sepsis", at: 30, why: "Infection crosses into the blood" },
      { label: "Septic shock and death", at: 60, why: "Vessels widen and leak; organs fail" }
    ]
  });

  S.define({
    id: "ascending-cholangitis",
    label: "Acute cholangitis",
    system: "gut",
    region: ["gallbladder", "liver", "blood"],
    patient: "76-year-old woman with gallstones",
    keywords: ["cholangitis", "ascending cholangitis", "charcot", "reynolds pentad", "infected bile duct"],
    code: ["K83.09", "Other cholangitis"],
    where: "Common bile duct, blocked by a stone at its lower end",
    mechanism: "A gallstone blocks the bile duct, bile backs up under pressure and gut bacteria grow in it. The pressure pushes bacteria from the liver straight into the bloodstream.",
    facts: {
      who: "Older adults with gallstones; also people with bile duct stents or narrowings",
      onset: "Over hours, often with shaking chills",
      symptoms: "Fever with rigors, yellow eyes and skin, pain under the right ribs; later confusion",
      exam: "Jaundice, tender right upper belly, low blood pressure in severe cases",
      test: "Blood tests showing a blocked liver (bilirubin, ALP) and ultrasound or MRCP of the bile ducts",
      sign: "Fever, jaundice and right upper pain (Charcot triad); with confusion and shock, Reynolds pentad",
      treatment: "IV antibiotics and fluids, then urgent drainage of the bile duct by ERCP",
      clock: "Hours: severe cases need the duct drained within about 12 to 24 hours",
      ifDelayed: "Septic shock, liver abscesses, kidney failure, death",
      mimics: "Gallbladder infection or a urine infection in an older person. Antibiotics alone cannot clear pus held under pressure in a blocked duct."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 132, rr: 16, spo2: 96, temp: 36.7 },
    course: [
      { t: 0, hr: 100, sbp: 134, rr: 20, spo2: 96, temp: 38.4, harm: 3, stage: "Stone blocks the duct; infected bile backs up" },
      { t: 4, hr: 112, sbp: 124, rr: 22, spo2: 96, temp: 39.2, harm: 8, stage: "Rigors as bacteria pour into the blood" },
      { t: 12, hr: 120, sbp: 108, rr: 24, spo2: 95, temp: 39.4, harm: 18, stage: "Sepsis; jaundice deepening" },
      { t: 24, hr: 128, sbp: 88, rr: 26, spo2: 94, temp: 39.0, harm: 34, stage: "Confused with low pressure: Reynolds pentad" },
      { t: 48, hr: 138, sbp: 72, rr: 30, spo2: 91, temp: 38.6, harm: 60, stage: "Septic shock: kidneys failing" },
      { t: 72, hr: 146, sbp: 60, rr: 34, spo2: 88, temp: 37.8, harm: 85, stage: "Multiple organs failing" },
      { t: 96, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Bilirubin", unit: "mg/dL", at: [[0, 2.5], [12, 4.2], [24, 5.5], [48, 7.5], [96, 10]], after: 0.8, digits: 1 },
      { label: "White cells", unit: "x10^9/L", at: [[0, 14], [12, 18], [24, 21], [48, 24]], after: 8, digits: 0 }
    ],
    events: [
      [0, "symptom", "Pain under the right ribs, then shaking chills"],
      [2, "test", "Yellow eyes; temperature 39 C"],
      [3, "test", "Bilirubin and alkaline phosphatase raised; white cells high"],
      [4, "test", "Ultrasound: widened bile duct with a stone at its lower end"],
      [6, "test", "Blood cultures taken; they will grow gut bacteria (E. coli)"],
      [24, "warning", "New confusion and pressure under 90: severe cholangitis"],
      [48, "warning", "Little urine: kidneys failing"],
      [72, "warning", "Septic shock despite fluids"],
      [96, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "IV antibiotics and fluids, then ERCP: a scope passed into the duodenum opens the duct, removes the stone and lets the pus drain",
      short: "Drainage",
      at: [6, 24, 60],
      default: 0,
      recover: 5 * DAY,
      keep: 0.2,
      events: [
        [-2, "treatment", "IV fluids and broad antibiotics"],
        [0, "treatment", "ERCP: duct opened, stone pulled out, pus drains"],
        [8, "milestone", "Fever breaking"],
        [2 * DAY, "milestone", "Bilirubin falling"],
        [5 * DAY, "milestone", "Home; gallbladder to be removed to prevent a repeat"]
      ],
      stages: [[0, "Duct drained; infection under control"], [24, "Fever settling"], [3 * DAY, "On the ward, jaundice fading"]]
    },
    chain: [
      { label: "Gallstone blocks the bile duct", at: 0 },
      { label: "Trapped bile gets infected", at: 0.5, why: "Still bile lets gut bacteria multiply" },
      { label: "Germs pushed into the blood", at: 4, why: "High duct pressure breaks the liver's barrier" },
      { label: "Sepsis", at: 12, why: "Bacteria and toxins circulate" },
      { label: "Septic shock and organ failure", at: 36, why: "Vessels widen and leak; organs starve" },
      { label: "Death", at: 96, why: "Shock cannot be reversed while the duct stays blocked" }
    ]
  });

  S.define({
    id: "boerhaave",
    label: "Boerhaave syndrome (esophageal rupture)",
    system: "gut",
    region: ["esophagus", "lungs"],
    patient: "52-year-old man after a night of heavy drinking and forceful vomiting",
    keywords: ["boerhaave", "esophageal rupture", "oesophageal rupture", "ruptured esophagus", "mackler"],
    code: ["K22.3", "Perforation of esophagus"],
    where: "Lower esophagus, a lengthwise tear on its left side just above the stomach",
    mechanism: "Vomiting against a closed throat spikes the pressure inside the esophagus and bursts its wall. Stomach contents and mouth bacteria pour into the middle of the chest (mediastinum) and the left chest cavity.",
    facts: {
      who: "Middle-aged men after binge drinking or a large meal followed by violent vomiting",
      onset: "Sudden, during or just after forceful vomiting",
      symptoms: "Severe chest or upper belly pain after vomiting, painful swallowing, breathlessness",
      exam: "Crackling air under the skin of the neck or chest; a crunching sound with each heartbeat (Hamman sign)",
      test: "CT of the chest with swallowed contrast, or a water-soluble contrast swallow",
      sign: "Vomiting, chest pain and air under the skin (Mackler triad); contrast leaking out of the esophagus",
      treatment: "Nothing by mouth, antibiotics and antifungals, chest drain, and urgent repair by surgery or stent",
      clock: "Hours: repair within 24 hours roughly halves the risk of death compared with later",
      ifDelayed: "Infection in the middle of the chest (mediastinitis), septic shock, death",
      mimics: "Heart attack, aortic dissection or pancreatitis. Hours spent on a heart workup let mediastinitis take hold."
    },
    clock: { max: 18 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 130, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 112, sbp: 146, rr: 24, spo2: 96, temp: 36.9, harm: 3, stage: "Esophagus bursts; stomach contents enter the chest" },
      { t: 2, hr: 118, sbp: 138, rr: 26, spo2: 95, temp: 37.3, harm: 8, stage: "Air tracking up under the skin of the neck" },
      { t: 8, hr: 124, sbp: 124, rr: 28, spo2: 93, temp: 38.2, harm: 18, stage: "Fluid collecting in the left chest" },
      { t: 16, hr: 132, sbp: 108, rr: 30, spo2: 92, temp: 38.8, harm: 32, stage: "Mediastinitis: infection in the middle of the chest" },
      { t: 30, hr: 142, sbp: 86, rr: 34, spo2: 89, temp: 39.2, harm: 55, stage: "Sepsis: blood pressure falling" },
      { t: 48, hr: 150, sbp: 66, rr: 38, spo2: 84, temp: 38.8, harm: 82, stage: "Septic shock: lungs and kidneys failing" },
      { t: 66, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 11], [8, 16], [16, 20], [30, 24], [48, 28]], after: 8, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.8], [8, 2.2], [16, 3], [30, 4.8], [48, 8], [66, 12]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Violent vomiting, then sudden severe pain low in the chest"],
      [0.5, "test", "ECG and troponin normal: not a heart attack"],
      [2, "test", "Crackling under the skin of the neck (surgical emphysema)"],
      [3, "test", "Chest X-ray: air around the heart and fluid in the left chest"],
      [4, "test", "CT with swallowed contrast: leak from the lower esophagus"],
      [16, "warning", "High fever and fast breathing: mediastinitis"],
      [30, "warning", "Blood pressure falling: sepsis"],
      [48, "warning", "Septic shock with failing lungs"],
      [66, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Urgent repair of the tear by surgery (or a covered stent in selected cases), with chest drainage, antibiotics, antifungals and nothing by mouth",
      short: "Repair",
      at: [4, 16, 36],
      default: 0,
      recover: 14 * DAY,
      keep: 0.3,
      events: [
        [-1, "treatment", "Nothing by mouth, IV antibiotics and antifungals, chest drain"],
        [0, "treatment", "Surgery: tear stitched closed, chest washed out"],
        [24, "milestone", "Fed through a tube while the repair heals"],
        [5 * DAY, "test", "Contrast swallow shows the repair is sealed"],
        [14 * DAY, "milestone", "Eating again and home"]
      ],
      stages: [[0, "In surgery: tear repaired, chest drained"], [24, "Intensive care, fed by tube"], [5 * DAY, "Healing on the ward"]]
    },
    chain: [
      { label: "Forceful vomiting", at: 0 },
      { label: "Esophageal wall bursts", at: 0, why: "Pressure spikes against a closed throat" },
      { label: "Stomach contents in the chest", at: 0.1, why: "Acid, food and mouth bacteria escape through the tear" },
      { label: "Mediastinitis", at: 12, why: "Bacteria infect the loose tissue around the heart" },
      { label: "Sepsis", at: 24, why: "Infection spreads into the blood" },
      { label: "Septic shock and death", at: 48, why: "Vessels widen and leak; lungs and kidneys fail" }
    ]
  });

  S.define({
    id: "variceal-bleed",
    label: "Bleeding esophageal varices",
    system: "gut",
    region: ["esophagus", "liver", "blood"],
    patient: "55-year-old man with cirrhosis from alcohol",
    keywords: ["variceal bleed", "varices", "esophageal varices", "oesophageal varices", "vomiting blood cirrhosis"],
    code: ["I85.11", "Secondary esophageal varices with bleeding"],
    where: "Swollen veins (varices) at the lower end of the esophagus",
    mechanism: "A scarred liver dams the portal vein, so gut blood detours through thin-walled veins in the esophagus. One bursts under that pressure, and a liver that makes too few clotting factors cannot stop it.",
    facts: {
      who: "People with cirrhosis and high pressure in the portal vein",
      onset: "Sudden, often painless",
      symptoms: "Vomiting large amounts of bright red blood, black tarry stool, dizziness, confusion",
      exam: "Signs of liver disease (jaundice, fluid-filled belly, spider veins); cold skin, fast pulse",
      test: "Urgent endoscopy within 12 hours",
      sign: "Bleeding varices seen on endoscopy",
      treatment: "Careful transfusion, a drug to lower portal pressure, antibiotics, then banding of the varices by endoscopy",
      clock: "Minutes to hours: large variceal bleeds often keep going or restart quickly",
      ifDelayed: "Shock, liver failure, infection, kidney failure, death",
      mimics: "A bleeding ulcer. Without the pressure-lowering drug and antibiotics, and with too much blood given, varices rebleed."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 84, sbp: 108, rr: 16, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 104, rr: 20, spo2: 97, temp: 36.8, harm: 8, stage: "A varix bursts; blood fills the stomach" },
      { t: 0.5, hr: 120, sbp: 94, rr: 22, spo2: 96, temp: 36.8, harm: 15, stage: "Second large vomit of blood" },
      { t: 2, hr: 132, sbp: 82, rr: 24, spo2: 95, temp: 36.6, harm: 30, stage: "Shock: about a quarter of the blood lost" },
      { t: 4, hr: 138, sbp: 74, rr: 26, spo2: 94, temp: 36.4, harm: 45, stage: "Confused: digested blood overwhelms the liver" },
      { t: 8, hr: 146, sbp: 62, rr: 30, spo2: 91, temp: 36.0, harm: 70, stage: "Severe shock; kidneys and liver failing" },
      { t: 14, hr: 150, sbp: 50, rr: 34, spo2: 86, temp: 35.6, harm: 88, stage: "Still bleeding; clotting failing" },
      { t: 18, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 11], [0.5, 10.6], [2, 8.8], [4, 7.2], [8, 5.6], [14, 4.2]], after: 8.5, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.8], [2, 3.2], [4, 4.6], [8, 7.2], [14, 10], [18, 13]], after: 1.5, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden vomiting of a large amount of bright red blood"],
      [0.3, "test", "Pulse 120, cold hands; known cirrhosis with a swollen belly"],
      [0.5, "warning", "Second large vomit of blood; risk of breathing it in"],
      [1, "test", "Hemoglobin only slightly low: it lags behind real blood loss"],
      [2, "warning", "Blood pressure under 90: hemorrhagic shock"],
      [4, "warning", "Drowsy and confused (hepatic encephalopathy)"],
      [8, "warning", "Little urine: kidneys failing"],
      [18, "warning", "Death from blood loss"]
    ],
    treat: {
      name: "A drug to lower portal pressure (terlipressin or octreotide), IV antibiotics and careful transfusion, then emergency endoscopy to band the bleeding varices",
      short: "Banding",
      at: [1, 4, 10],
      default: 0,
      recover: 5 * DAY,
      keep: 0.35,
      events: [
        [-0.5, "treatment", "Portal pressure drug, IV antibiotics; airway protected"],
        [-0.3, "treatment", "Blood given to a modest target: overfilling restarts the bleeding"],
        [0, "treatment", "Endoscopy: rubber bands tied around the bleeding varices"],
        [24, "milestone", "No further bleeding; laxative clears blood from the gut"],
        [5 * DAY, "milestone", "Home on a beta blocker, with repeat banding planned"]
      ],
      stages: [[0, "Varices banded; bleeding stopped"], [12, "Watched closely for rebleeding"], [3 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Cirrhosis scars the liver", at: 0 },
      { label: "Portal pressure rises", at: 0, why: "Blood cannot flow freely through the scarred liver" },
      { label: "Varix bursts", at: 0, why: "Thin-walled bypass veins bulge until one tears" },
      { label: "Hemorrhagic shock", at: 2, why: "Fast bleeding and poor clotting from a failing liver" },
      { label: "Confusion and kidney failure", at: 4, why: "Low flow and digested blood overwhelm a weak liver" },
      { label: "Death from blood loss", at: 18, why: "Bleeding outpaces what the body can replace" }
    ]
  });

  S.define({
    id: "ulcer-bleed",
    label: "Bleeding duodenal ulcer",
    system: "gut",
    region: ["smallbowel", "stomach", "blood"],
    patient: "68-year-old man taking aspirin and ibuprofen",
    keywords: ["bleeding ulcer", "ulcer bleed", "upper gi bleed", "melena", "melaena", "coffee ground"],
    code: ["K26.4", "Chronic or unspecified duodenal ulcer with hemorrhage"],
    where: "Back wall of the duodenum, over the gastroduodenal artery",
    mechanism: "An ulcer deepens into the back wall of the duodenum and erodes the artery behind it. The bleeding may pause as a clot plugs the artery, then restart, each time bigger.",
    facts: {
      who: "Older adults on aspirin, anti-inflammatory painkillers, blood thinners or steroids; H. pylori",
      onset: "Over hours: black stool first, then fainting or vomiting blood",
      symptoms: "Black tarry stool (melena), vomiting blood or coffee-ground material, dizziness on standing",
      exam: "Fast pulse, pressure drop on standing; black stool on rectal exam",
      test: "Upper endoscopy within 24 hours, sooner if unstable",
      sign: "A visible vessel or active spurting in an ulcer on endoscopy; high urea from digested blood",
      treatment: "Fluids and transfusion, IV acid blocker, then endoscopy to clip or seal the bleeding vessel",
      clock: "Hours: unstable patients need endoscopy within about 12 hours",
      ifDelayed: "Rebleeding, shock, heart attack from low blood flow, death",
      mimics: "A simple faint or a stomach bug. Black stool is missed unless asked about or checked, and the next bleed may be bigger."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 134, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 128, rr: 18, spo2: 97, temp: 36.8, harm: 3, stage: "Ulcer erodes an artery; blood passes into the gut" },
      { t: 3, hr: 108, sbp: 118, rr: 18, spo2: 97, temp: 36.8, harm: 8, stage: "Black stool; dizzy and faint on standing" },
      { t: 8, hr: 112, sbp: 112, rr: 20, spo2: 97, temp: 36.7, harm: 12, stage: "Bleeding pauses as a clot plugs the artery" },
      { t: 14, hr: 128, sbp: 92, rr: 22, spo2: 96, temp: 36.6, harm: 28, stage: "Rebleed: vomiting fresh blood" },
      { t: 24, hr: 138, sbp: 78, rr: 26, spo2: 95, temp: 36.4, harm: 50, stage: "Hemorrhagic shock; heart short of oxygen" },
      { t: 36, hr: 146, sbp: 62, rr: 30, spo2: 92, temp: 36.0, harm: 78, stage: "Severe shock; organs failing" },
      { t: 44, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 13.5], [3, 12.5], [8, 11], [14, 9], [24, 7], [36, 5]], after: 9.5, digits: 1 },
      { label: "Blood urea nitrogen", unit: "mg/dL", at: [[0, 18], [8, 34], [14, 45], [24, 58], [36, 66]], after: 16, digits: 0 }
    ],
    events: [
      [0, "symptom", "Upper belly ache, then black tarry stools"],
      [3, "symptom", "Lightheaded and briefly faints on standing"],
      [4, "test", "Rectal exam: black tarry stool (melena)"],
      [5, "test", "Hemoglobin slightly low, urea high: bleeding from the upper gut"],
      [8, "milestone", "Bleeding pauses; pulse settles a little"],
      [14, "warning", "Vomits fresh blood: the artery has bled again"],
      [24, "warning", "Blood pressure under 80: hemorrhagic shock"],
      [36, "warning", "Chest pain and confusion as organs starve"],
      [44, "warning", "Death from blood loss"]
    ],
    treat: {
      name: "Transfusion and an IV acid blocker, then endoscopy to clip, heat-seal or inject the bleeding vessel; artery embolization or surgery if that fails",
      short: "Endoscopy",
      at: [4, 14, 28],
      default: 0,
      recover: 4 * DAY,
      keep: 0.25,
      events: [
        [-1, "treatment", "IV fluids, blood transfusion and IV acid blocker"],
        [0, "treatment", "Endoscopy: clips and heat seal the vessel in the ulcer"],
        [24, "milestone", "No further bleeding; eating again"],
        [4 * DAY, "milestone", "Home; ibuprofen stopped, H. pylori tested and treated"]
      ],
      stages: [[0, "Endoscopy: bleeding vessel sealed"], [12, "Watched closely for rebleeding"], [2 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Painkillers weaken the lining", at: 0 },
      { label: "Ulcer deepens in the duodenum", at: 0, why: "Acid attacks a lining that can no longer protect itself" },
      { label: "Ulcer erodes an artery", at: 0, why: "The ulcer reaches the artery behind the duodenum" },
      { label: "Blood loss into the gut", at: 0.5, why: "Arterial blood pours out, pauses, then restarts" },
      { label: "Hemorrhagic shock", at: 20, why: "Too little blood left to carry oxygen" },
      { label: "Death", at: 44, why: "Heart and brain starve of oxygen" }
    ]
  });

  S.define({
    id: "toxic-megacolon",
    label: "Toxic megacolon",
    system: "gut",
    region: ["colon"],
    patient: "34-year-old woman with a severe flare of ulcerative colitis",
    keywords: ["toxic megacolon", "megacolon", "colitis dilated colon"],
    code: ["K59.31", "Toxic megacolon"],
    where: "Colon, especially the transverse colon, swollen to over 6 cm wide",
    mechanism: "Inflammation spreads through every layer of the colon wall and paralyzes its muscle. The colon balloons and thins, toxins pour into the blood, and the wall can split open.",
    facts: {
      who: "People with ulcerative colitis, Crohn colitis or severe C. difficile infection; low potassium, opioids and antidiarrheals can tip it over",
      onset: "Over a day or two during a bad colitis flare",
      symptoms: "Swollen painful belly, fever, fewer stools despite feeling worse",
      exam: "Distended tender belly with quiet bowel sounds, fast pulse, fever",
      test: "Belly X-ray or CT showing the colon over 6 cm wide",
      sign: "A dilated colon plus whole-body toxicity: fever, fast pulse, high white cells",
      treatment: "Bowel rest, IV fluids and potassium, IV steroids or antibiotics for the cause; colectomy if no clear improvement",
      clock: "Hours to days: perforation multiplies the risk of death several fold",
      ifDelayed: "Colon perforation, fecal peritonitis, septic shock, death",
      mimics: "A colitis flare that is settling. Fewer stools can mean a paralyzed colon, not recovery, and steroids can hide a perforation."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 116, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 118, rr: 20, spo2: 97, temp: 38.4, harm: 4, stage: "Colon muscle paralyzed; colon starts to swell" },
      { t: 12, hr: 116, sbp: 112, rr: 22, spo2: 97, temp: 38.7, harm: 8, stage: "Colon over 6 cm: toxins entering the blood" },
      { t: 24, hr: 124, sbp: 104, rr: 24, spo2: 96, temp: 39.0, harm: 15, stage: "Wall thinning as the colon stretches" },
      { t: 48, hr: 134, sbp: 92, rr: 26, spo2: 95, temp: 39.2, harm: 30, stage: "Colon wall dying in patches" },
      { t: 60, hr: 142, sbp: 82, rr: 30, spo2: 93, temp: 39.4, harm: 55, stage: "Perforation: stool spills into the belly" },
      { t: 84, hr: 150, sbp: 64, rr: 34, spo2: 88, temp: 39.0, harm: 85, stage: "Septic shock: organs failing" },
      { t: 108, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 15], [24, 19], [48, 23], [60, 26]], after: 9, digits: 0 },
      { label: "Potassium", unit: "mmol/L", at: [[0, 3.2], [24, 2.9], [48, 2.8], [84, 3.6]], after: 4.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "A week of bloody diarrhea; now belly swelling and fever"],
      [6, "symptom", "Fewer stools, but feeling worse"],
      [10, "test", "Belly X-ray: transverse colon 8 cm wide"],
      [12, "test", "Potassium low; white cells and CRP high"],
      [24, "warning", "Belly more swollen and tender; bowel sounds gone"],
      [48, "warning", "Sudden worse pain; tenderness spreading"],
      [60, "test", "CT: free air in the belly; the colon has burst"],
      [84, "warning", "Septic shock"],
      [108, "warning", "Death from fecal peritonitis"]
    ],
    treat: {
      name: "Surgery to remove the colon (subtotal colectomy with an ileostomy), after bowel rest, fluids, potassium and IV steroids or antibiotics",
      short: "Colectomy",
      at: [18, 48, 72],
      default: 0,
      recover: 10 * DAY,
      keep: 0.25,
      events: [
        [-12, "treatment", "Bowel rest, IV fluids, potassium, IV steroids; opioids and antidiarrheals stopped"],
        [-1, "test", "Not improving on medical treatment: surgeons decide to operate"],
        [0, "treatment", "Surgery: colon removed, ileostomy made"],
        [3 * DAY, "milestone", "Fever gone; stoma working"],
        [10 * DAY, "milestone", "Home; options to rejoin the bowel discussed later"]
      ],
      stages: [[0, "In surgery: colon removed"], [24, "Recovering in intensive care"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Severe colitis flare", at: 0 },
      { label: "Inflammation reaches the muscle", at: 0, why: "It spreads through every layer of the wall" },
      { label: "Colon paralyzed and swells", at: 6, why: "Damaged muscle stops pushing gas and stool along" },
      { label: "Toxins enter the blood", at: 12, why: "A thin, damaged wall lets bacteria and toxins through" },
      { label: "Colon bursts, peritonitis", at: 60, why: "The stretched, dying wall splits open" },
      { label: "Septic shock and death", at: 84, why: "Stool in the belly floods the blood with bacteria" }
    ]
  });

  S.define({
    id: "strangulated-hernia",
    label: "Strangulated inguinal hernia",
    system: "gut",
    region: ["smallbowel"],
    patient: "66-year-old man with a groin hernia that will not go back in",
    sex: "m",
    keywords: ["strangulated hernia", "incarcerated hernia", "inguinal hernia", "groin lump"],
    code: ["K40.40", "Unilateral inguinal hernia, with gangrene"],
    where: "Loop of small bowel trapped in a right groin (inguinal) hernia",
    mechanism: "A loop of bowel slips through a weak spot in the groin and gets stuck at the narrow neck. Swelling squeezes first the veins and then the arteries, so the trapped bowel blocks and then dies.",
    facts: {
      who: "Older men with a long-standing groin hernia; women with femoral hernias",
      onset: "Over hours, often after straining or coughing",
      symptoms: "Painful groin lump that will not go back, vomiting, swollen belly, no wind passed",
      exam: "Tense, tender, sometimes red lump that cannot be pushed back; no cough impulse",
      test: "Mostly a bedside diagnosis; CT if unclear",
      sign: "A hard, tender lump that will not reduce, with signs of bowel blockage",
      treatment: "Emergency surgery to free the bowel, cut out any dead part and repair the hernia",
      clock: "Hours: blood supply is often lost within about 6 hours of the hernia getting stuck",
      ifDelayed: "Dead bowel, perforation, peritonitis, septic shock",
      mimics: "A swollen lymph node, groin abscess or stomach bug. Forcing a red, tender hernia back in can push dead bowel into the belly."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Bowel lost" },
    baseline: { hr: 76, sbp: 138, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 146, rr: 18, spo2: 97, temp: 36.8, harm: 0, stage: "Bowel loop trapped at the hernia neck" },
      { t: 2, hr: 100, sbp: 144, rr: 20, spo2: 97, temp: 36.9, harm: 3, stage: "Bowel blocked; vomiting starts" },
      { t: 6, hr: 108, sbp: 136, rr: 20, spo2: 97, temp: 37.2, harm: 15, stage: "Strangulation: veins then arteries squeezed shut" },
      { t: 12, hr: 118, sbp: 124, rr: 22, spo2: 96, temp: 37.8, harm: 45, stage: "Trapped bowel dying (gangrene)" },
      { t: 24, hr: 128, sbp: 104, rr: 26, spo2: 95, temp: 38.4, harm: 80, stage: "Dead bowel leaking bacteria; skin over lump red" },
      { t: 48, hr: 140, sbp: 80, rr: 30, spo2: 92, temp: 38.8, harm: 95, stage: "Perforation and peritonitis: sepsis" },
      { t: 72, hr: 148, sbp: 62, rr: 34, spo2: 88, temp: 38.4, harm: 98, stage: "Septic shock: organs failing" },
      { t: 96, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.2], [6, 1.8], [12, 2.8], [24, 4.2], [48, 6.5], [72, 9], [96, 13]], after: 1.1, digits: 1 },
      { label: "White cells", unit: "x10^9/L", at: [[0, 9], [6, 12], [12, 15], [24, 19], [48, 23]], after: 8, digits: 0 }
    ],
    events: [
      [0, "symptom", "Groin lump turns painful after lifting and will not go back in"],
      [2, "symptom", "Vomiting; belly swelling; no wind passed"],
      [3, "test", "Lump tense and tender, with no cough impulse"],
      [4, "test", "CT: swollen small bowel leading down into the groin"],
      [8, "warning", "Lump red and exquisitely tender: blood supply failing"],
      [12, "test", "Lactate rising: bowel starting to die"],
      [48, "warning", "Belly rigid: the bowel has burst"],
      [72, "warning", "Septic shock"],
      [96, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Emergency surgery: the trapped bowel is freed and checked, any dead part cut out, and the hernia repaired",
      short: "Surgery",
      at: [3, 10, 24],
      default: 0,
      recover: 7 * DAY,
      keep: 0.85,
      events: [
        [-0.5, "treatment", "Drip, stomach tube to stop the vomiting, pain relief, antibiotics"],
        [0, "treatment", "Surgery: bowel freed; pink bowel kept, dark bowel removed"],
        [0.2, "treatment", "Hernia repaired"],
        [2 * DAY, "milestone", "Bowel working again"],
        [7 * DAY, "milestone", "Home"]
      ],
      stages: [[0, "In surgery: bowel freed and checked"], [12, "Recovering after surgery"], [3 * DAY, "On the ward, bowel recovering"]]
    },
    chain: [
      { label: "Weak spot in the groin wall", at: 0 },
      { label: "Bowel loop trapped", at: 0, why: "Bowel slips through and swells at the narrow neck" },
      { label: "Bowel blocked", at: 1, why: "The trapped loop kinks shut" },
      { label: "Blood supply cut (strangulated)", at: 6, why: "Swelling squeezes the veins, then the arteries" },
      { label: "Trapped bowel dies", at: 12, why: "No oxygen reaches the bowel wall" },
      { label: "Perforation and sepsis", at: 40, why: "Dead bowel splits and spills bacteria" }
    ]
  });

  S.define({
    id: "perforated-appendicitis",
    label: "Perforated appendicitis",
    system: "gut",
    region: ["appendix", "colon"],
    patient: "22-year-old man",
    keywords: ["appendicitis", "perforated appendix", "burst appendix", "ruptured appendix"],
    code: ["K35.201", "Acute appendicitis with generalized peritonitis, with perforation, without abscess"],
    where: "Appendix, in the lower right belly, bursting into the abdominal cavity",
    mechanism: "A blocked appendix fills with mucus and bacteria, swells and loses its blood supply. Its wall dies and bursts, spilling pus across the belly.",
    facts: {
      who: "Anyone, most often 10 to 30 years old; young children and older adults perforate sooner",
      onset: "Over 12 to 24 hours",
      symptoms: "Pain starting around the navel and moving to the lower right, loss of appetite, nausea, fever",
      exam: "Tender at McBurney point, pain on coughing or bumps; rigid belly once burst",
      test: "CT of the belly (ultrasound first in children and in pregnancy)",
      sign: "Swollen appendix with inflamed fat around it; free fluid, gas or an abscess once perforated",
      treatment: "Antibiotics and removal of the appendix, with washout once it has burst",
      clock: "Hours to days: perforation becomes likely after about 36 hours of symptoms",
      ifDelayed: "Spreading peritonitis, abscess, sepsis",
      mimics: "Gastroenteritis, a kidney stone, or an ovarian or pregnancy problem in women. Pain easing after the burst is mistaken for recovery."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 68, sbp: 122, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 84, sbp: 126, rr: 16, spo2: 99, temp: 37.2, harm: 0, stage: "Appendix blocked; dull pain around the navel" },
      { t: 12, hr: 92, sbp: 126, rr: 18, spo2: 99, temp: 37.8, harm: 1, stage: "Inflamed appendix irritates the lining: pain lower right" },
      { t: 30, hr: 104, sbp: 122, rr: 20, spo2: 98, temp: 38.3, harm: 4, stage: "Appendix wall dying (gangrene)" },
      { t: 40, hr: 100, sbp: 124, rr: 18, spo2: 98, temp: 38.2, harm: 8, stage: "Appendix bursts; brief easing of pain" },
      { t: 52, hr: 120, sbp: 112, rr: 24, spo2: 97, temp: 38.9, harm: 20, stage: "Pus spreading through the belly (peritonitis)" },
      { t: 80, hr: 132, sbp: 94, rr: 28, spo2: 95, temp: 39.4, harm: 40, stage: "Sepsis" },
      { t: 110, hr: 144, sbp: 72, rr: 32, spo2: 91, temp: 39.2, harm: 70, stage: "Septic shock: organs failing" },
      { t: 144, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 9], [12, 13], [30, 16], [52, 20], [80, 24]], after: 8, digits: 0 },
      { label: "CRP", unit: "mg/L", at: [[0, 5], [12, 30], [30, 80], [52, 180], [80, 280]], after: 5, digits: 0 }
    ],
    events: [
      [0, "symptom", "Dull ache around the navel and no appetite"],
      [10, "symptom", "Pain moves to the lower right belly; worse with walking"],
      [14, "test", "Tender at McBurney point; white cells raised"],
      [16, "test", "CT: swollen appendix with inflamed fat around it"],
      [40, "warning", "Pain eases briefly: the appendix has burst"],
      [52, "warning", "Whole belly rigid and tender: peritonitis"],
      [80, "warning", "High fever, fast pulse: sepsis"],
      [110, "warning", "Septic shock"],
      [144, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "IV antibiotics and keyhole removal of the appendix (laparoscopic appendectomy), with washout of the belly if it has burst",
      short: "Surgery",
      at: [16, 48, 90],
      default: 0,
      recover: 5 * DAY,
      keep: 0.2,
      events: [
        [-1, "treatment", "IV fluids and antibiotics"],
        [0, "treatment", "Keyhole surgery: appendix removed, any pus washed out"],
        [24, "milestone", "Eating and walking"],
        [5 * DAY, "milestone", "Home; longer antibiotics if it had burst"]
      ],
      stages: [[0, "In surgery: appendix removed"], [12, "Recovering after surgery"], [2 * DAY, "Healing"]]
    },
    chain: [
      { label: "Appendix opening blocked", at: 0 },
      { label: "Appendix swells, bacteria grow", at: 2, why: "Mucus and germs build up with no way out" },
      { label: "Wall loses its blood supply", at: 24, why: "Pressure inside squeezes the wall's vessels shut" },
      { label: "Appendix bursts", at: 40, why: "The dead wall gives way" },
      { label: "Peritonitis", at: 48, why: "Pus spreads across the belly lining" },
      { label: "Septic shock and death", at: 110, why: "Infection floods the blood" }
    ]
  });

  S.define({
    id: "sbp",
    label: "Spontaneous bacterial peritonitis",
    system: "gut",
    region: ["liver", "smallbowel", "kidneys"],
    patient: "60-year-old man with cirrhosis and a belly full of fluid (ascites)",
    keywords: ["spontaneous bacterial peritonitis", "sbp", "infected ascites", "ascites infection"],
    code: ["K65.2", "Spontaneous bacterial peritonitis"],
    where: "Ascites fluid filling the belly around the liver and bowel",
    mechanism: "Gut bacteria slip through a leaky bowel wall into the ascites fluid, which has few defenses. The infection sets off inflammation that lowers blood pressure and starves the kidneys.",
    facts: {
      who: "People with cirrhosis and ascites, especially after a gut bleed or with low protein in the fluid",
      onset: "Over hours to days, often quietly",
      symptoms: "Fever, belly discomfort, new confusion, or no symptoms at all",
      exam: "Swollen belly with mild tenderness; sometimes only worse confusion or kidney tests",
      test: "Diagnostic tap of the ascites fluid (paracentesis) with a neutrophil count",
      sign: "Ascites neutrophils of 250 cells/mm3 or more",
      treatment: "IV antibiotics at once, plus IV albumin to protect the kidneys",
      clock: "Hours: each hour of delay in tapping the fluid and starting antibiotics raises the risk of death",
      ifDelayed: "Kidney failure (hepatorenal syndrome), septic shock, death",
      mimics: "Hepatic encephalopathy or liver disease getting worse. Without a tap the infection is missed; many germs at once suggest a burst bowel instead."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 84, sbp: 104, rr: 16, spo2: 97, temp: 36.7 },
    course: [
      { t: 0, hr: 92, sbp: 102, rr: 18, spo2: 97, temp: 37.6, harm: 4, stage: "Gut bacteria seed the ascites fluid" },
      { t: 12, hr: 100, sbp: 98, rr: 18, spo2: 97, temp: 38.2, harm: 8, stage: "Infection growing; mild belly ache and fever" },
      { t: 24, hr: 106, sbp: 94, rr: 20, spo2: 96, temp: 38.4, harm: 14, stage: "Confusion: infection overloads a weak liver" },
      { t: 48, hr: 114, sbp: 86, rr: 22, spo2: 95, temp: 38.4, harm: 26, stage: "Kidneys starting to fail" },
      { t: 96, hr: 124, sbp: 76, rr: 26, spo2: 94, temp: 38.2, harm: 50, stage: "Hepatorenal syndrome: kidneys shutting down" },
      { t: 144, hr: 136, sbp: 64, rr: 30, spo2: 91, temp: 37.8, harm: 80, stage: "Septic shock: liver and kidneys failing" },
      { t: 192, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Ascites neutrophils", unit: "cells/mm3", at: [[0, 300], [12, 900], [24, 1600], [48, 2500], [96, 3500]], after: 100, digits: 0 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 1.0], [24, 1.4], [48, 1.9], [96, 3.0], [144, 4.2]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Mild fever and vague belly discomfort"],
      [2, "test", "Belly swollen with fluid; only mildly tender"],
      [4, "test", "Ascites tap: neutrophils over 250 cells/mm3; culture sent"],
      [18, "symptom", "Drowsy and muddled (hepatic encephalopathy)"],
      [30, "test", "Creatinine rising: kidneys starting to fail"],
      [72, "warning", "Urine output falling despite fluids"],
      [120, "warning", "Low blood pressure: septic shock"],
      [192, "warning", "Death from septic shock and kidney failure"]
    ],
    treat: {
      name: "IV antibiotics at once, plus IV albumin on day 1 and day 3 to protect the kidneys",
      short: "Antibiotics",
      at: [6, 48, 96],
      default: 0,
      recover: 7 * DAY,
      keep: 0.4,
      events: [
        [0, "treatment", "IV antibiotics started, with IV albumin"],
        [48, "test", "Repeat tap: neutrophil count falling"],
        [72, "treatment", "Second albumin infusion"],
        [7 * DAY, "milestone", "Home on preventive antibiotics; liver transplant assessment"]
      ],
      stages: [[0, "Antibiotics and albumin started"], [48, "Infection clearing"], [4 * DAY, "Kidneys recovering"]]
    },
    chain: [
      { label: "Cirrhosis with ascites", at: 0 },
      { label: "Gut bacteria cross the bowel wall", at: 0, why: "High portal pressure and weak immunity make the gut leaky" },
      { label: "Ascites fluid infected", at: 0, why: "The fluid has few proteins to fight bacteria" },
      { label: "Inflammation lowers pressure", at: 12, why: "Infection widens blood vessels in an already low-pressure body" },
      { label: "Kidneys starve (hepatorenal)", at: 48, why: "The kidneys clamp down and stop filtering" },
      { label: "Shock and death", at: 144, why: "Infection, kidney and liver failure compound each other" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
