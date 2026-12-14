/*
 * Condition library: children and newborns (epiglottitis, foreign body aspiration, Kawasaki disease,
 * MIS-C, late-onset neonatal sepsis, ductal-dependent heart disease, necrotizing enterocolitis,
 * infant botulism).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;

  S.define({
    id: "epiglottitis",
    label: "Epiglottitis",
    system: "children",
    region: ["throat", "airway"],
    patient: "4-year-old child who never had the Hib vaccine",
    keywords: ["epiglottitis", "drooling", "tripod", "hib", "haemophilus"],
    code: ["J05.11", "Acute epiglottitis with obstruction"],
    where: "The epiglottis, the flap above the voice box, swelling until it blocks the airway",
    mechanism: "Haemophilus influenzae type b infects the epiglottis, which swells fast like a cherry over the airway opening. A small further swelling, or a struggle, can close the airway completely.",
    facts: {
      who: "Unvaccinated children aged 2 to 7; now more often adults where Hib vaccine is routine",
      onset: "Hours: well at breakfast, struggling to breathe by afternoon",
      symptoms: "High fever, very sore throat, drooling, cannot swallow, muffled voice, little or no cough",
      exam: "Toxic-looking child sitting upright and leaning forward (tripod), chin out, soft stridor, anxious and still",
      test: "Look at the airway only in the operating room, ready to intubate; side neck X-ray shows a thumb-shaped epiglottis",
      sign: "Drooling, tripod posture and muffled voice in a feverish child without a barking cough",
      treatment: "Keep the child calm on a parent's lap, then a secure airway in the operating room by the most skilled team, then IV antibiotics",
      clock: "Hours: complete airway blockage can happen suddenly and without warning",
      ifDelayed: "Complete airway obstruction, cardiac arrest, brain injury from lack of oxygen",
      mimics: "Croup. Croup has a barking cough and comes on slowly; forcing a tongue depressor or lying the child down can close the airway."
    },
    clock: { max: 10 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 100, sbp: 100, rr: 22, spo2: 99, temp: 36.9 },
    course: [
      { t: 0, hr: 135, sbp: 104, rr: 26, spo2: 98, temp: 39.4, harm: 3, stage: "Epiglottis infected; high fever, sore throat" },
      { t: 2, hr: 150, sbp: 106, rr: 30, spo2: 97, temp: 39.8, harm: 12, stage: "Drooling, muffled voice; too sore to swallow" },
      { t: 4, hr: 162, sbp: 108, rr: 36, spo2: 95, temp: 40.0, harm: 30, stage: "Sitting forward to breathe; soft stridor" },
      { t: 6, hr: 175, sbp: 102, rr: 40, spo2: 91, temp: 40.0, harm: 55, stage: "Tiring; airway narrowing badly" },
      { t: 7.5, hr: 150, sbp: 88, rr: 20, spo2: 75, temp: 39.8, harm: 80, stage: "Airway almost closed; oxygen falling" },
      { t: 8, hr: 60, sbp: 50, rr: 4, spo2: 50, temp: 39.6, harm: 95, stage: "Complete blockage; heart slowing" },
      { t: 8.5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 39.4, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cell count", unit: "x10^9/L", at: [[0, 14], [2, 18], [4, 22], [8, 25]], after: 8, digits: 0 }
    ],
    events: [
      [0, "symptom", "Sudden high fever and very sore throat"],
      [1.5, "symptom", "Drooling; refuses to drink, voice sounds muffled"],
      [2.5, "warning", "No barking cough, which points away from croup"],
      [3.5, "test", "Sits bolt upright, leaning forward, chin out (tripod)"],
      [4, "test", "Side neck X-ray: swollen epiglottis (thumb sign)"],
      [5, "warning", "Nurse tries to look in the throat; child panics and struggles"],
      [6, "warning", "Quieter stridor as the child tires, not improving"],
      [8, "warning", "Complete airway obstruction"]
    ],
    treat: {
      name: "Secure the airway in the operating room with anesthesia and ENT surgeons, then IV antibiotics",
      short: "Airway",
      at: [1.5, 4, 7],
      default: 0,
      recover: 4 * DAY,
      keep: 0.1,
      events: [
        [-0.5, "treatment", "Child kept calm on a parent's lap; no throat exam, no needles"],
        [0, "treatment", "Operating room: breathing tube placed with a surgical airway ready"],
        [0.3, "treatment", "IV antibiotics; blood culture grows Hib"],
        [2 * DAY, "milestone", "Swelling down; breathing tube removed"],
        [4 * DAY, "milestone", "Home; vaccines caught up, family given preventive antibiotics"]
      ],
      stages: [[0, "Airway secured with a breathing tube"], [6, "In intensive care on antibiotics"], [2 * DAY, "Breathing without the tube again"]]
    },
    chain: [
      { label: "Hib infects the epiglottis", at: 0 },
      { label: "Epiglottis swells", at: 1, why: "Infection and inflammation fill the flap with fluid" },
      { label: "Airway narrows", at: 3, why: "The swollen flap sits over the opening of the voice box" },
      { label: "Child tires", at: 6, why: "Breathing through a tiny opening exhausts a small child" },
      { label: "Sudden complete blockage", at: 7.5, why: "A little more swelling, mucus or a struggle closes the gap" },
      { label: "Cardiac arrest", at: 8, why: "No air means no oxygen for the heart" }
    ]
  });

  S.define({
    id: "foreign-body-aspiration",
    label: "Inhaled foreign body",
    system: "children",
    region: ["lungs", "airway"],
    patient: "2-year-old toddler who choked on a peanut",
    keywords: ["foreign body", "aspiration", "inhaled peanut", "choking", "bronchoscopy"],
    code: ["T17.528A", "Food in bronchus causing other injury"],
    where: "The right main bronchus, the airway into the right lung",
    mechanism: "A peanut slips past the voice box into the right lung's airway. It acts as a valve that traps air, and its oils inflame the airway, so the lung behind it collapses and gets infected.",
    facts: {
      who: "Children aged 1 to 3, who put things in their mouths and lack back teeth to grind nuts",
      onset: "Sudden choking fit, then a quiet spell lasting hours to weeks",
      symptoms: "Choking and coughing fit while eating, then cough, wheeze, or repeated chest infections",
      exam: "Wheeze or quiet breath sounds on one side only",
      test: "Chest X-rays breathing in and out showing air trapped in one lung; rigid bronchoscopy confirms and removes",
      sign: "A witnessed choking episode, even if the child now seems fine",
      treatment: "Rigid bronchoscopy under general anesthesia to find and remove the peanut",
      clock: "Days: within a day or two the airway swells around the nut and the lung behind it becomes infected",
      ifDelayed: "Pneumonia, collapsed lung, lung abscess, permanent airway damage (bronchiectasis)",
      mimics: "Asthma or a chest infection. Treated with inhalers and repeated antibiotics, the peanut stays in for weeks."
    },
    clock: { max: 90 * DAY, log: true },
    harm: { label: "Right lung damage" },
    baseline: { hr: 110, sbp: 95, rr: 26, spo2: 99, temp: 36.9 },
    course: [
      { t: 0, hr: 150, sbp: 100, rr: 40, spo2: 93, temp: 36.9, harm: 2, stage: "Choking fit; peanut drops into the right bronchus" },
      { t: 1, hr: 118, sbp: 96, rr: 30, spo2: 97, temp: 36.9, harm: 3, stage: "Quiet spell: cough settles, child seems fine" },
      { t: 1 * DAY, hr: 124, sbp: 96, rr: 32, spo2: 96, temp: 37.4, harm: 10, stage: "Wheeze on the right; airway swelling round the nut" },
      { t: 3 * DAY, hr: 138, sbp: 94, rr: 38, spo2: 94, temp: 38.6, harm: 25, stage: "Pneumonia behind the blockage" },
      { t: 7 * DAY, hr: 140, sbp: 94, rr: 40, spo2: 93, temp: 38.8, harm: 40, stage: "Part of the right lung collapsed" },
      { t: 21 * DAY, hr: 136, sbp: 94, rr: 38, spo2: 93, temp: 38.4, harm: 60, stage: "Pus pocket forming in the lung (abscess)" },
      { t: 60 * DAY, hr: 128, sbp: 95, rr: 34, spo2: 94, temp: 37.8, harm: 75, stage: "Airways scarred and widened (bronchiectasis)" }
    ],
    markers: [
      { label: "White cell count", unit: "x10^9/L", at: [[0, 9], [1 * DAY, 11], [3 * DAY, 18], [21 * DAY, 19], [60 * DAY, 14]], after: 9, digits: 0 }
    ],
    events: [
      [0, "symptom", "Coughing and choking fit while eating peanuts on the sofa"],
      [1, "warning", "Cough settles; parents think the danger has passed"],
      [1 * DAY, "test", "Wheeze heard only over the right chest"],
      [1.2 * DAY, "warning", "Told it is a first asthma attack; inhaler prescribed"],
      [3 * DAY, "symptom", "Fever and fast breathing"],
      [3.2 * DAY, "test", "X-ray on breathing out: right lung stays over-inflated (air trapping)"],
      [7 * DAY, "test", "X-ray: right lower lung collapsed; peanut itself never shows on X-ray"],
      [21 * DAY, "warning", "Third course of antibiotics; fevers keep returning"]
    ],
    treat: {
      name: "Rigid bronchoscopy under general anesthesia to remove the peanut, with antibiotics if the lung is infected",
      short: "Bronchoscopy",
      at: [6, 3 * DAY, 21 * DAY],
      default: 0,
      recover: 14 * DAY,
      keep: 0.4,
      events: [
        [-1, "test", "History of choking taken seriously; ENT team called"],
        [0, "treatment", "Rigid bronchoscopy: peanut fragments removed from the right bronchus"],
        [1, "test", "Airway checked for leftover pieces"],
        [1 * DAY, "milestone", "Wheeze gone; home"],
        [14 * DAY, "milestone", "Follow-up X-ray; parents told no whole nuts before age 5"]
      ],
      stages: [[0, "Peanut removed by bronchoscopy"], [1 * DAY, "Airway healing"], [7 * DAY, "Lung re-expanding"]]
    },
    chain: [
      { label: "Peanut inhaled", at: 0 },
      { label: "Lodges in right bronchus", at: 0.01, why: "The right airway is wider and straighter, so objects fall into it" },
      { label: "Airway swells and traps air", at: 12, why: "Peanut oils inflame the lining and the nut acts as a one-way valve" },
      { label: "Lung behind it collapses", at: 3 * DAY, why: "Trapped air is absorbed and mucus cannot drain" },
      { label: "Pneumonia and abscess", at: 5 * DAY, why: "Germs grow in the mucus that cannot be coughed out" },
      { label: "Permanent airway damage", at: 30 * DAY, why: "Repeated infection scars and widens the airways" }
    ]
  });

  S.define({
    id: "kawasaki",
    label: "Kawasaki disease",
    system: "children",
    region: ["heart", "skin", "eyes"],
    patient: "2-year-old boy with five days of fever",
    sex: "m",
    keywords: ["kawasaki", "mucocutaneous lymph node", "strawberry tongue", "coronary aneurysm"],
    code: ["M30.3", "Mucocutaneous lymph node syndrome [Kawasaki]"],
    where: "Medium-sized arteries throughout the body, most dangerously the coronary arteries of the heart",
    mechanism: "An unexplained immune reaction inflames medium-sized arteries. In the coronary arteries the inflammation weakens the wall, which balloons into an aneurysm where clots can form.",
    facts: {
      who: "Children under 5, most often under 2; more common in children of East Asian descent",
      onset: "Fever for 5 days or more, other signs come and go",
      symptoms: "High fever that does not respond, irritability, red eyes, red cracked lips, rash, swollen hands and feet",
      exam: "Red eyes without discharge, strawberry tongue, rash, swollen red palms and soles, one large neck gland; peeling fingertips later",
      test: "Echocardiogram of the coronary arteries; raised CRP, ESR and later a very high platelet count",
      sign: "Fever of 5 days with 4 of the 5 classic features, or fewer with coronary changes (incomplete Kawasaki)",
      treatment: "IV immunoglobulin (IVIG) with aspirin, ideally within 10 days of fever starting",
      clock: "Days: IVIG before day 10 cuts the risk of coronary aneurysm from about 1 in 4 to about 1 in 25",
      ifDelayed: "Coronary artery aneurysms, clots, heart attack in childhood or later life",
      mimics: "A viral illness, scarlet fever or a drug rash. The fever settles on its own and the aneurysm forms silently."
    },
    clock: { max: 90 * DAY, log: true },
    harm: { label: "Chance of coronary artery aneurysm" },
    baseline: { hr: 110, sbp: 95, rr: 26, spo2: 99, temp: 36.9 },
    course: [
      { t: 0, hr: 150, sbp: 96, rr: 30, spo2: 99, temp: 39.6, harm: 0, stage: "Fever begins; arteries start to inflame" },
      { t: 3 * DAY, hr: 160, sbp: 94, rr: 32, spo2: 99, temp: 40.0, harm: 2, stage: "Red eyes, red cracked lips, rash" },
      { t: 5 * DAY, hr: 162, sbp: 92, rr: 32, spo2: 99, temp: 40.0, harm: 4, stage: "Swollen hands and feet, neck gland, very irritable" },
      { t: 8 * DAY, hr: 156, sbp: 92, rr: 30, spo2: 99, temp: 39.4, harm: 10, stage: "Coronary artery walls weakening" },
      { t: 12 * DAY, hr: 140, sbp: 94, rr: 28, spo2: 99, temp: 38.4, harm: 18, stage: "Coronaries widening; fingertips peeling" },
      { t: 21 * DAY, hr: 120, sbp: 95, rr: 26, spo2: 99, temp: 37.0, harm: 24, stage: "Fever gone; platelets very high; aneurysm formed" },
      { t: 60 * DAY, hr: 110, sbp: 95, rr: 26, spo2: 99, temp: 36.9, harm: 25, stage: "Looks well; aneurysm remains in the heart" }
    ],
    markers: [
      { label: "Platelets", unit: "x10^9/L", at: [[0, 320], [5 * DAY, 420], [12 * DAY, 750], [21 * DAY, 900], [60 * DAY, 400]], after: 300, digits: 0 },
      { label: "C-reactive protein (CRP)", unit: "mg/L", at: [[0, 40], [3 * DAY, 120], [8 * DAY, 140], [21 * DAY, 20], [60 * DAY, 3]], after: 3, digits: 0 }
    ],
    events: [
      [0, "symptom", "High fever that fever medicine barely touches"],
      [2 * DAY, "warning", "Told it is a virus; antibiotics given for a red throat"],
      [3 * DAY, "symptom", "Red eyes without pus, red cracked lips, strawberry tongue"],
      [4 * DAY, "symptom", "Blotchy rash; hands and feet swollen and red"],
      [5 * DAY, "test", "CRP and ESR high; mild anemia; liver tests up"],
      [6 * DAY, "test", "Echo: coronary arteries bright and slightly wide"],
      [14 * DAY, "symptom", "Skin peeling from the fingertips"],
      [21 * DAY, "test", "Echo: aneurysm in the left coronary artery"]
    ],
    treat: {
      name: "IV immunoglobulin (IVIG) with aspirin, ideally before day 10 of fever",
      short: "IVIG",
      at: [5 * DAY, 9 * DAY, 14 * DAY],
      default: 0,
      recover: 6 * 7 * DAY,
      keep: 0.8,
      events: [
        [0, "treatment", "IVIG infusion and aspirin started"],
        [1 * DAY, "milestone", "Fever gone within a day"],
        [2 * DAY, "test", "Echo repeated; plan for echo at 2 and 6 weeks"],
        [14 * DAY, "test", "Echo at 2 weeks: coronary arteries checked"],
        [6 * 7 * DAY, "milestone", "Echo at 6 weeks; aspirin stopped if coronaries are normal"]
      ],
      stages: [[0, "IVIG calming the artery inflammation"], [1 * DAY, "Fever settled"], [14 * DAY, "Coronary arteries being watched"]]
    },
    chain: [
      { label: "Immune trigger", at: 0 },
      { label: "Fever and body-wide inflammation", at: 0.1, why: "An unknown trigger switches on a strong immune response" },
      { label: "Medium arteries inflamed", at: 2 * DAY, why: "Immune cells attack the walls of medium-sized arteries" },
      { label: "Coronary wall weakens", at: 7 * DAY, why: "Inflammation breaks down the elastic layer of the coronary wall" },
      { label: "Aneurysm forms", at: 12 * DAY, why: "The weakened wall balloons outward under pressure" },
      { label: "Clot and heart attack risk", at: 21 * DAY, why: "Slow, swirling blood in the aneurysm and high platelets form clots" }
    ]
  });

  S.define({
    id: "mis-c",
    label: "Multisystem inflammatory syndrome in children (MIS-C)",
    system: "children",
    region: ["heart", "whole", "smallbowel"],
    patient: "9-year-old who had a mild COVID infection 4 weeks ago",
    keywords: ["mis-c", "misc", "multisystem inflammatory", "pims", "post.covid"],
    code: ["M35.81", "Multisystem inflammatory syndrome"],
    where: "The heart muscle, blood vessels, gut and skin, weeks after a COVID infection",
    mechanism: "Weeks after COVID, the immune system overreacts and inflames many organs at once. The heart muscle becomes inflamed and weak, and leaky vessels drop the blood pressure into shock.",
    facts: {
      who: "School-age children 2 to 6 weeks after COVID, often after a mild or silent infection",
      onset: "Days: fever first, then belly symptoms, then shock around day 3 to 5",
      symptoms: "Fever, severe belly pain, vomiting, diarrhea, rash, red eyes, tiredness, dizziness",
      exam: "Fast heart rate, low pressure, cold hands, red eyes, rash; sometimes a tender belly",
      test: "Very high CRP and BNP, raised troponin, low lymphocytes; echo shows weak heart pumping",
      sign: "Fever and shock with heart involvement weeks after COVID",
      treatment: "IVIG and steroids, intensive care with careful fluids and drugs to support the heart, blood thinners",
      clock: "Days: heart failure and shock come on over 1 to 2 days once belly symptoms start",
      ifDelayed: "Cardiogenic shock, coronary artery aneurysms, heart rhythm problems",
      mimics: "Appendicitis or gastroenteritis. The child may go to surgery, or get large fluid boluses that flood a failing heart."
    },
    clock: { max: 60 * DAY, log: true },
    harm: { label: "Heart pumping strength lost" },
    baseline: { hr: 85, sbp: 105, rr: 20, spo2: 99, temp: 36.9 },
    course: [
      { t: 0, hr: 120, sbp: 104, rr: 22, spo2: 99, temp: 39.2, harm: 2, stage: "Fever; immune system overreacting" },
      { t: 1.5 * DAY, hr: 132, sbp: 98, rr: 24, spo2: 98, temp: 39.6, harm: 8, stage: "Belly pain, vomiting, diarrhea, rash" },
      { t: 3 * DAY, hr: 148, sbp: 84, rr: 28, spo2: 97, temp: 39.8, harm: 25, stage: "Heart muscle inflamed; pressure falling" },
      { t: 4 * DAY, hr: 160, sbp: 74, rr: 34, spo2: 94, temp: 39.6, harm: 45, stage: "Shock: weak heart and leaky vessels" },
      { t: 5 * DAY, hr: 165, sbp: 70, rr: 38, spo2: 92, temp: 39.4, harm: 58, stage: "Fluid in the lungs; liver and kidneys strained" },
      { t: 7 * DAY, hr: 158, sbp: 74, rr: 36, spo2: 93, temp: 38.8, harm: 65, stage: "Heart still weak; coronary arteries widening" }
    ],
    markers: [
      { label: "NT-proBNP", unit: "pg/mL", at: [[0, 300], [1.5 * DAY, 1500], [3 * DAY, 6000], [4 * DAY, 15000], [7 * DAY, 20000]], after: 100, digits: 0 },
      { label: "C-reactive protein (CRP)", unit: "mg/L", at: [[0, 60], [1.5 * DAY, 150], [3 * DAY, 240], [5 * DAY, 280], [7 * DAY, 250]], after: 4, digits: 0 }
    ],
    events: [
      [0, "symptom", "High fever; COVID four weeks earlier was mild"],
      [1.5 * DAY, "symptom", "Severe belly pain, vomiting and diarrhea"],
      [2 * DAY, "warning", "Surgical review for possible appendicitis"],
      [2.5 * DAY, "test", "CRP very high, lymphocytes low, COVID antibodies positive"],
      [3 * DAY, "test", "Troponin and BNP raised"],
      [3.2 * DAY, "test", "Echo: heart pumping weakly (ejection fraction 35 percent)"],
      [4 * DAY, "warning", "Dizzy, cold hands; pressure low despite fluids"],
      [5 * DAY, "warning", "Breathless as fluid backs up into the lungs"]
    ],
    treat: {
      name: "IV immunoglobulin and steroids, with intensive care support for the heart and blood thinners",
      short: "IVIG",
      at: [2.5 * DAY, 4 * DAY, 6 * DAY],
      default: 0,
      recover: 14 * DAY,
      keep: 0.1,
      events: [
        [0, "treatment", "IVIG and IV steroids started"],
        [0.2 * DAY, "treatment", "Small careful fluid boluses; heart-support drip if needed"],
        [0.5 * DAY, "treatment", "Blood thinner to prevent clots"],
        [3 * DAY, "milestone", "Fever gone; pressure normal off support"],
        [14 * DAY, "milestone", "Echo shows heart pumping recovered; sports paused for months"]
      ],
      stages: [[0, "Immune overreaction being switched off"], [1 * DAY, "Heart support in intensive care"], [4 * DAY, "Heart recovering"]]
    },
    chain: [
      { label: "COVID infection weeks ago", at: 0 },
      { label: "Immune overreaction", at: 0.05, why: "A delayed, abnormal immune response is triggered" },
      { label: "Gut, skin and eyes inflamed", at: 1.5 * DAY, why: "Inflammatory signals flood the body" },
      { label: "Heart muscle inflamed", at: 3 * DAY, row: 3, why: "The heart muscle is inflamed and pumps weakly (myocarditis)" },
      { label: "Leaky, wide vessels", at: 3 * DAY, row: 3, from: 1, why: "Inflamed vessels widen and leak fluid" },
      { label: "Shock", at: 4 * DAY, why: "A weak pump and leaky vessels cannot hold pressure" }
    ]
  });

  S.define({
    id: "neonatal-sepsis",
    label: "Late-onset neonatal sepsis",
    system: "children",
    region: ["blood", "whole", "brain"],
    patient: "2-week-old baby, born at full term",
    keywords: ["neonatal sepsis", "newborn sepsis", "late.onset sepsis", "group b strep", "gbs"],
    code: ["P36.0", "Sepsis of newborn due to streptococcus, group B"],
    where: "The bloodstream, often with spread to the lining of the brain (meningitis)",
    mechanism: "Bacteria such as group B streptococcus get into a newborn's blood, where an immature immune system cannot contain them. Infection spreads fast to the brain lining and the whole body.",
    facts: {
      who: "Babies aged 1 week to 3 months, especially premature babies or those with IV lines",
      onset: "Hours: subtle at first, then fast",
      symptoms: "Feeding poorly, sleepy or irritable, fever or low temperature, grunting, pauses in breathing",
      exam: "Mottled skin, slow capillary refill, fast heart, floppy, bulging soft spot if meningitis",
      test: "Blood culture, urine culture and lumbar puncture, then antibiotics without waiting for results",
      sign: "Any fever of 38 C or more in a baby under 4 weeks, or a baby who is not feeding and not themselves",
      treatment: "IV antibiotics at once after cultures, fluids and support in neonatal intensive care",
      clock: "Hours: a baby can go from poor feeding to shock within a day",
      ifDelayed: "Meningitis with brain damage, deafness, septic shock, death",
      mimics: "Colic, reflux or a feeding problem. Many septic newborns have no fever and are sent home."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 140, sbp: 72, rr: 45, spo2: 98, temp: 37.0 },
    course: [
      { t: 0, hr: 160, sbp: 72, rr: 50, spo2: 98, temp: 37.6, harm: 3, stage: "Bacteria in the blood; feeding less, sleepy" },
      { t: 4, hr: 175, sbp: 70, rr: 56, spo2: 97, temp: 38.4, harm: 8, stage: "Fever; irritable, weak cry" },
      { t: 10, hr: 188, sbp: 64, rr: 62, spo2: 95, temp: 38.6, harm: 20, stage: "Mottled skin; infection reaching the brain lining" },
      { t: 16, hr: 196, sbp: 54, rr: 66, spo2: 92, temp: 37.8, harm: 40, stage: "Grunting, pauses in breathing; shock" },
      { t: 22, hr: 200, sbp: 44, rr: 30, spo2: 85, temp: 36.4, harm: 65, stage: "Floppy, cold; temperature falling" },
      { t: 28, hr: 90, sbp: 30, rr: 10, spo2: 70, temp: 35.8, harm: 90, stage: "Heart slowing; breathing stopping" },
      { t: 32, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "C-reactive protein (CRP)", unit: "mg/L", at: [[0, 4], [4, 12], [10, 45], [16, 90], [32, 140]], after: 2, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.5], [10, 2.8], [16, 4.5], [22, 7], [32, 11]], after: 1.4, digits: 1 }
    ],
    events: [
      [0, "symptom", "Takes only half the usual feeds and sleeps more"],
      [3, "warning", "Parents call; told it may be a feeding phase"],
      [4, "symptom", "Rectal temperature 38.4 C; high-pitched cry"],
      [5, "test", "Blood culture, urine culture and lumbar puncture taken"],
      [10, "test", "Spinal fluid cloudy with many white cells: meningitis"],
      [16, "warning", "Grunting with pauses in breathing; capillary refill 4 seconds"],
      [20, "test", "Blood culture grows group B streptococcus"],
      [22, "warning", "Floppy and cold; temperature has dropped below normal"]
    ],
    treat: {
      name: "IV antibiotics straight after cultures, with fluids and neonatal intensive care support",
      short: "Antibiotics",
      at: [2, 10, 18],
      default: 0,
      recover: 14 * DAY,
      keep: 0.3,
      events: [
        [-0.5, "test", "Blood and urine cultures, lumbar puncture if safe"],
        [0, "treatment", "IV antibiotics started (covering meningitis doses)"],
        [1, "treatment", "Fluid bolus; moved to neonatal intensive care"],
        [2 * DAY, "milestone", "Feeding again; fever gone"],
        [14 * DAY, "milestone", "Antibiotic course complete; hearing test booked"]
      ],
      stages: [[0, "Antibiotics given; bacteria dying"], [1, "Neonatal intensive care support"], [2 * DAY, "Recovering; feeding again"]]
    },
    chain: [
      { label: "Bacteria enter a newborn's blood", at: 0 },
      { label: "Immature defences overwhelmed", at: 1, why: "A newborn's immune system cannot contain the germs" },
      { label: "Spread to the brain lining", at: 8, row: 2, why: "Germs cross into the fluid around the brain (meningitis)" },
      { label: "Septic shock", at: 14, row: 2, from: 1, why: "Toxins widen and leak the vessels; a tiny heart cannot compensate" },
      { label: "Breathing pauses, cold, floppy", at: 20, why: "Shock and brain infection shut down the baby's controls" },
      { label: "Death", at: 28, why: "The heart fails from lack of oxygen" }
    ]
  });

  S.define({
    id: "ductal-dependent-heart",
    label: "Critical coarctation of the aorta",
    system: "children",
    region: ["aorta", "heart", "kidneys"],
    patient: "6-day-old baby, sent home well after birth",
    keywords: ["coarctation", "ductal dependent", "duct dependent", "ductus arteriosus", "prostaglandin"],
    code: ["Q25.1", "Coarctation of aorta"],
    where: "A tight narrowing of the aorta just past the arteries to the head and arms, near the ductus arteriosus",
    mechanism: "Before birth, a vessel called the ductus arteriosus carries blood around the narrowing to the lower body. When it closes in the first week, the lower body and kidneys lose their blood supply and the heart fails against the blockage.",
    facts: {
      who: "Newborns in the first one to two weeks, often after a normal newborn check",
      onset: "Hours: a well baby turns grey and breathless as the duct closes",
      symptoms: "Poor feeding, sweating with feeds, fast breathing, sleepy, grey or mottled",
      exam: "Weak or absent leg pulses, lower blood pressure or oxygen in the legs than the right arm, big liver, cold legs",
      test: "Four-limb blood pressures and oxygen in right hand versus foot; echocardiogram confirms",
      sign: "Missing femoral pulses in a collapsing newborn",
      treatment: "Prostaglandin infusion to reopen the duct, intensive care support, then surgery to repair the aorta",
      clock: "Hours: once the duct closes, acid builds up and the kidneys, gut and heart fail within a day",
      ifDelayed: "Kidney failure, gut damage, brain injury, cardiac arrest",
      mimics: "Newborn sepsis. Antibiotics alone leave the duct closed, and newborn oxygen screening can be normal."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 140, sbp: 72, rr: 45, spo2: 98, temp: 36.9 },
    course: [
      { t: 0, hr: 165, sbp: 82, rr: 60, spo2: 97, temp: 36.8, harm: 5, stage: "Ductus closing; less blood reaching the lower body", ecg: "tachy" },
      { t: 4, hr: 178, sbp: 78, rr: 70, spo2: 95, temp: 36.6, harm: 15, stage: "Sweaty, breathless feeds; leg pulses weak" },
      { t: 8, hr: 190, sbp: 64, rr: 78, spo2: 92, temp: 36.4, harm: 32, stage: "Duct closed: grey, cold legs, heart straining" },
      { t: 12, hr: 200, sbp: 50, rr: 82, spo2: 88, temp: 36.2, harm: 55, stage: "Shock; acid building, kidneys stopping" },
      { t: 16, hr: 196, sbp: 40, rr: 60, spo2: 82, temp: 35.8, harm: 78, stage: "Heart failing; lungs filling with fluid" },
      { t: 19, hr: 80, sbp: 25, rr: 12, spo2: 65, temp: 35.5, harm: 94, stage: "Heart slowing from acid and low oxygen", ecg: "brady" },
      { t: 21, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.3, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.8], [4, 2.8], [8, 5], [12, 9], [16, 14], [21, 18]], after: 1.2, digits: 1 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.4], [8, 0.7], [12, 1.1], [16, 1.6], [21, 2.0]], after: 0.3, digits: 1 }
    ],
    events: [
      [0, "symptom", "Day 6 of life: tiring with feeds, sweating, breathing fast"],
      [4, "test", "Femoral pulses hard to feel; feet cool"],
      [6, "warning", "Grey and floppy; sepsis suspected, antibiotics started"],
      [8, "test", "Oxygen 95 percent in hand and foot: oxygen alone looks normal"],
      [9, "test", "Arm blood pressure 30 points higher than the leg"],
      [10, "test", "Blood gas: severe acid; lactate rising"],
      [11, "test", "Echo: tight coarctation, duct almost closed, weak left ventricle"],
      [16, "warning", "Liver enlarged, no urine for 8 hours"]
    ],
    treat: {
      name: "Prostaglandin infusion to reopen the ductus arteriosus, intensive care support, then surgical repair of the aorta",
      short: "Prostaglandin",
      at: [2, 8, 15],
      default: 0,
      recover: 14 * DAY,
      keep: 0.25,
      ecg: "normal",
      events: [
        [0, "treatment", "Prostaglandin infusion started on suspicion, before the echo"],
        [0.5, "warning", "Pauses in breathing, a known side effect; breathing support ready"],
        [2, "milestone", "Leg pulses return as the duct reopens; acid clearing"],
        [3 * DAY, "treatment", "Surgery: narrowed segment removed and the aorta rejoined"],
        [14 * DAY, "milestone", "Home; lifelong checks for re-narrowing and blood pressure"]
      ],
      stages: [[0, "Duct reopening on prostaglandin"], [6, "Lower body perfused again"], [3 * DAY, "Aorta repaired in surgery"]]
    },
    chain: [
      { label: "Narrowed aorta from birth", at: 0 },
      { label: "Ductus arteriosus closes", at: 0.05, why: "Rising oxygen after birth makes the duct shut in the first week" },
      { label: "Lower body loses blood", at: 4, row: 2, why: "No bypass is left around the narrowing" },
      { label: "Heart fails against blockage", at: 8, row: 2, from: 1, why: "The left ventricle must pump through a tight narrowing" },
      { label: "Acid, kidney and gut failure", at: 12, why: "Starved organs make acid that weakens the heart further" },
      { label: "Cardiac arrest", at: 19, why: "Acid and low oxygen stop the heart" }
    ]
  });

  S.define({
    id: "nec",
    label: "Necrotizing enterocolitis",
    system: "children",
    region: ["smallbowel", "colon", "whole"],
    patient: "Baby born at 30 weeks, now 3 weeks old and on milk feeds",
    keywords: ["necrotizing enterocolitis", "necrotising enterocolitis", "\\bnec\\b", "pneumatosis"],
    code: ["P77.9", "Necrotizing enterocolitis in newborn, unspecified"],
    where: "The wall of the end of the small bowel and the start of the colon",
    mechanism: "In a premature gut, the bowel wall is fragile and its blood flow and defences are immature. Bacteria invade the wall, gas forms inside it, and the bowel dies and can burst.",
    facts: {
      who: "Premature babies, especially under 32 weeks or very low birth weight, usually 2 to 6 weeks after birth on formula or milk feeds",
      onset: "Hours: feeding problems then a swollen belly",
      symptoms: "Feeds not going down, green (bilious) vomit or aspirates, swollen belly, blood in stool, pauses in breathing",
      exam: "Distended, tender belly, then red or bluish belly wall; unstable temperature, slow heart episodes",
      test: "Belly X-ray: gas bubbles in the bowel wall (pneumatosis); free air means perforation",
      sign: "Pneumatosis intestinalis on X-ray in a premature baby with a swollen belly",
      treatment: "Stop feeds, empty the stomach with a tube, IV fluids and antibiotics; surgery if the bowel perforates or dies",
      clock: "Hours: bowel can go from inflamed to dead and perforated within a day",
      ifDelayed: "Bowel perforation, peritonitis, septic shock, short bowel, death",
      mimics: "Feeding intolerance from prematurity, or simple sepsis. Continuing feeds pushes the bowel toward death."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 155, sbp: 58, rr: 50, spo2: 95, temp: 36.8 },
    course: [
      { t: 0, hr: 165, sbp: 58, rr: 52, spo2: 95, temp: 36.6, harm: 4, stage: "Bowel wall inflamed; feeds not going down" },
      { t: 4, hr: 175, sbp: 55, rr: 58, spo2: 94, temp: 36.3, harm: 10, stage: "Belly swelling; green aspirates, bloody stool" },
      { t: 10, hr: 185, sbp: 50, rr: 64, spo2: 91, temp: 36.0, harm: 25, stage: "Gas forming in the bowel wall; breathing pauses" },
      { t: 18, hr: 192, sbp: 42, rr: 68, spo2: 88, temp: 35.8, harm: 45, stage: "Bowel dying; septic shock starting" },
      { t: 26, hr: 198, sbp: 35, rr: 70, spo2: 84, temp: 35.6, harm: 68, stage: "Perforation: bowel contents in the belly" },
      { t: 34, hr: 110, sbp: 25, rr: 20, spo2: 72, temp: 35.3, harm: 90, stage: "Clotting failure and shock; heart slowing" },
      { t: 40, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Platelets", unit: "x10^9/L", at: [[0, 240], [10, 160], [18, 90], [26, 50], [40, 25]], after: 220, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [10, 2.6], [18, 4.5], [26, 7.5], [40, 12]], after: 1.4, digits: 1 }
    ],
    events: [
      [0, "symptom", "Large milky aspirate from the feeding tube"],
      [2, "warning", "Feeds continued; thought to be prematurity"],
      [4, "symptom", "Green aspirate, belly swollen and shiny, blood in the nappy"],
      [6, "warning", "More breathing pauses and slow heart episodes"],
      [10, "test", "Belly X-ray: bubbles of gas in the bowel wall (pneumatosis)"],
      [18, "test", "Platelets falling fast; acid on blood gas"],
      [26, "test", "Repeat X-ray: free air in the belly (perforation)"],
      [28, "warning", "Belly wall red and bluish"]
    ],
    treat: {
      name: "Stop feeds, drain the stomach, IV fluids and antibiotics, with surgery if the bowel perforates",
      short: "Bowel rest",
      at: [3, 12, 24],
      default: 0,
      recover: 14 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Feeds stopped; tube drains the stomach; IV antibiotics and fluids"],
        [1, "test", "Belly X-ray repeated every 6 to 8 hours"],
        [2, "treatment", "Surgeons review; operation if X-ray shows free air"],
        [3 * DAY, "milestone", "Belly soft; no new gas in the bowel wall"],
        [14 * DAY, "milestone", "Milk feeds slowly restarted, breast milk preferred"]
      ],
      stages: [[0, "Bowel resting; antibiotics running"], [12, "Watched closely for perforation"], [3 * DAY, "Bowel healing"]]
    },
    chain: [
      { label: "Fragile premature gut", at: 0 },
      { label: "Bacteria invade the bowel wall", at: 1, why: "Immature defences and blood flow let germs into the wall" },
      { label: "Gas in the wall", at: 8, why: "Bacteria ferment milk sugars inside the wall (pneumatosis)" },
      { label: "Bowel tissue dies", at: 16, why: "Inflammation and swelling cut off the wall's blood supply" },
      { label: "Perforation and sepsis", at: 24, why: "Dead bowel bursts and germs flood the belly and blood" },
      { label: "Shock and death", at: 34, why: "A tiny baby cannot survive peritonitis and septic shock" }
    ]
  });

  S.define({
    id: "infant-botulism",
    label: "Infant botulism",
    system: "children",
    region: ["muscles", "throat", "lungs"],
    patient: "3-month-old baby, previously well",
    keywords: ["infant botulism", "botulism", "floppy baby", "honey"],
    code: ["A48.51", "Infant botulism"],
    where: "The junctions where nerves meet muscles, throughout the body, worst in the face, throat and breathing muscles",
    mechanism: "Botulism spores swallowed from soil, dust or honey grow in the immature infant gut and make toxin. The toxin stops nerves releasing the signal that makes muscles contract, causing a weakness that spreads downward.",
    facts: {
      who: "Babies under 1 year, mostly 1 to 6 months; living near construction or farmland; rarely honey",
      onset: "Days: constipation first, weakness builds over days",
      symptoms: "Constipation, poor feeding, weak suck and cry, drooling, floppiness, droopy eyelids",
      exam: "Floppy with poor head control, droopy eyelids, sluggish pupils, weak gag, no fever, alert eyes",
      test: "Toxin or bacteria in the stool (takes days); diagnosis is clinical and treatment should not wait",
      sign: "A constipated, floppy baby with weakness that starts in the face and moves down, without fever",
      treatment: "Botulism immune globulin (BabyBIG) as soon as suspected, with breathing and feeding support",
      clock: "Days: early immune globulin shortens the illness and time on a breathing machine",
      ifDelayed: "Breathing failure needing a ventilator for weeks, aspiration pneumonia",
      mimics: "Sepsis or dehydration. Antibiotics such as gentamicin can worsen the weakness, and the baby can stop breathing."
    },
    clock: { max: 90 * DAY, log: true },
    harm: { label: "Muscle strength lost" },
    baseline: { hr: 135, sbp: 85, rr: 35, spo2: 99, temp: 37.0 },
    course: [
      { t: 0, hr: 135, sbp: 85, rr: 35, spo2: 99, temp: 37.0, harm: 3, stage: "Toxin forming in the gut; constipated" },
      { t: 3 * DAY, hr: 138, sbp: 86, rr: 36, spo2: 99, temp: 37.0, harm: 15, stage: "Weak suck, slow feeding, weak cry" },
      { t: 4 * DAY, hr: 140, sbp: 86, rr: 38, spo2: 98, temp: 37.0, harm: 30, stage: "Droopy eyelids, drooling, floppy" },
      { t: 5 * DAY, hr: 145, sbp: 88, rr: 42, spo2: 96, temp: 37.0, harm: 50, stage: "Lost head control; weak gag, chokes on saliva" },
      { t: 6 * DAY, hr: 155, sbp: 90, rr: 50, spo2: 93, temp: 37.0, harm: 68, stage: "Breathing shallow and fast" },
      { t: 7 * DAY, hr: 165, sbp: 92, rr: 56, spo2: 88, temp: 37.0, harm: 85, stage: "Breathing muscles failing; CO2 building up" }
    ],
    markers: [
      { label: "Blood CO2 (pCO2)", unit: "mmHg", at: [[0, 38], [4 * DAY, 40], [5 * DAY, 45], [6 * DAY, 55], [7 * DAY, 68]], after: 38, digits: 0 }
    ],
    events: [
      [0, "symptom", "No dirty nappy for three days"],
      [3 * DAY, "symptom", "Feeds take an hour; weak suck and quiet cry"],
      [3.5 * DAY, "warning", "Thought to be dehydrated or septic; no fever"],
      [4 * DAY, "test", "Droopy eyelids, sluggish pupils, floppy when lifted"],
      [4.5 * DAY, "warning", "Given gentamicin for possible sepsis; weakness worsens"],
      [5 * DAY, "symptom", "Lost head control; pooling saliva, weak gag"],
      [6 * DAY, "warning", "Shallow, fast breathing; oxygen falling"],
      [9 * DAY, "test", "Stool test confirms botulinum toxin"]
    ],
    treat: {
      name: "Botulism immune globulin (BabyBIG) as soon as suspected, with breathing and tube-feeding support",
      short: "BabyBIG",
      at: [3.5 * DAY, 5 * DAY, 7 * DAY],
      default: 0,
      recover: 21 * DAY,
      keep: 0.05,
      events: [
        [-0.2 * DAY, "test", "Stool sent for toxin; treatment not delayed for the result"],
        [0, "treatment", "Botulism immune globulin given by IV"],
        [0.1 * DAY, "treatment", "Tube feeding; breathing watched in intensive care"],
        [3 * DAY, "milestone", "Weakness stops progressing"],
        [21 * DAY, "milestone", "Sucking and head control back; home"]
      ],
      stages: [[0, "Free toxin neutralized; nerves slowly recovering"], [1 * DAY, "Supported in intensive care"], [10 * DAY, "Strength returning"]]
    },
    chain: [
      { label: "Spores swallowed", at: 0 },
      { label: "Toxin made in the gut", at: 0.1, why: "An immature gut lets the spores grow and make toxin" },
      { label: "Nerve signals blocked", at: 2 * DAY, why: "Toxin stops nerves releasing acetylcholine at the muscle" },
      { label: "Face and throat weak", at: 3 * DAY, why: "Small, busy muscles of the face and throat fail first" },
      { label: "Floppy, poor head control", at: 5 * DAY, why: "Weakness spreads downward through the body" },
      { label: "Breathing failure", at: 6 * DAY, why: "The diaphragm and chest muscles weaken" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
