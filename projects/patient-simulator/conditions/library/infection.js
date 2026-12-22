/*
 * Condition library: infection and immune (septic shock, necrotizing fasciitis, meningococcemia,
 * toxic shock, severe malaria, infective endocarditis, toxic epidermal necrolysis, tetanus,
 * spinal epidural abscess, anaphylaxis).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24, MIN = 1 / 60;

  S.define({
    id: "septic-shock",
    label: "Septic shock",
    system: "infection",
    region: ["kidneys", "blood", "whole"],
    patient: "74-year-old woman with a kidney infection",
    sex: "f",
    keywords: ["septic shock", "sepsis", "urosepsis", "pyelonephritis"],
    code: ["R65.21", "Severe sepsis with septic shock"],
    where: "Starts in the kidney and urinary tract, then spreads through the bloodstream to every organ",
    mechanism: "Bacteria from an infected kidney enter the blood and the body's own alarm response runs out of control. Blood vessels leak and widen, pressure falls, and organs starve of oxygen even though the heart is pumping hard.",
    facts: {
      who: "Older adults, people with diabetes, kidney stones, catheters or weak immunity",
      onset: "Hours: fever and shaking chills, then confusion and low pressure",
      symptoms: "Fever or low temperature, shaking chills, flank pain, burning urine, confusion",
      exam: "Fast heart and breathing, warm then mottled skin, tender flank, little urine",
      test: "Lactate and blood cultures before antibiotics, urine test and culture, kidney imaging for a blocked kidney",
      sign: "Low blood pressure that does not come up with fluids, with a lactate above 2 mmol/L",
      treatment: "IV antibiotics within the hour, IV fluids, drugs to raise pressure (vasopressors), and draining a blocked kidney",
      clock: "Hours: each hour of delay before antibiotics in septic shock raises the risk of death",
      ifDelayed: "Kidney failure, lung failure, clotting failure, death",
      mimics: "A simple urine infection or confusion blamed on age or dementia. Older people may have no fever, so shock is found late."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 128, rr: 15, spo2: 97, temp: 36.7 },
    course: [
      { t: 0, hr: 104, sbp: 122, rr: 22, spo2: 96, temp: 39.0, harm: 8, stage: "Bacteria from the kidney entering the blood" },
      { t: 1, hr: 112, sbp: 102, rr: 24, spo2: 95, temp: 39.2, harm: 15, stage: "Vessels widening and leaking; pressure slipping" },
      { t: 6, hr: 124, sbp: 82, rr: 28, spo2: 93, temp: 38.8, harm: 32, stage: "Septic shock: pressure low despite fluids" },
      { t: 12, hr: 132, sbp: 72, rr: 32, spo2: 91, temp: 38.4, harm: 50, stage: "Kidneys stop making urine; confusion deepens" },
      { t: 24, hr: 140, sbp: 62, rr: 36, spo2: 87, temp: 37.6, harm: 72, stage: "Lungs and clotting failing (multi-organ failure)" },
      { t: 36, hr: 120, sbp: 48, rr: 38, spo2: 80, temp: 36.4, harm: 90, stage: "Heart tiring; shock no longer responds" },
      { t: 48, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 2.2], [1, 2.8], [6, 4.6], [12, 6.2], [24, 8.5], [36, 11], [48, 14]], after: 1.1, digits: 1 },
      { label: "Creatinine", unit: "mg/dL", at: [[0, 1.1], [6, 1.8], [12, 2.6], [24, 3.6], [48, 4.5]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Shaking chills, fever and pain in the right flank"],
      [0.5, "symptom", "Newly confused; the family says she is not herself"],
      [1, "test", "Urine dipstick: white cells and nitrites; lactate 2.8 mmol/L"],
      [2, "test", "Blood cultures later grow E. coli, the same germ as in the urine"],
      [6, "warning", "Pressure stays low after IV fluids: septic shock"],
      [8, "test", "Ultrasound: a stone blocking the right kidney, pus behind it"],
      [12, "warning", "Almost no urine for six hours"],
      [24, "warning", "Low oxygen and bleeding from needle sites"]
    ],
    treat: {
      name: "IV antibiotics given within the hour, with IV fluids, vasopressors and urgent drainage of the blocked kidney",
      short: "Antibiotics",
      at: [1, 6, 18],
      default: 0,
      recover: 7 * DAY,
      keep: 0.65,
      events: [
        [-0.25, "test", "Blood cultures drawn before the first dose"],
        [0, "treatment", "Broad IV antibiotics and IV fluids started"],
        [1, "treatment", "Vasopressor drip if pressure stays low after fluids"],
        [4, "treatment", "Tube placed to drain the blocked kidney (nephrostomy)"],
        [24, "milestone", "Lactate falling, urine output returning"],
        [7 * DAY, "milestone", "Home on oral antibiotics; stone treated later"]
      ],
      stages: [[0, "Antibiotics and fluids going in"], [4, "Kidney drained; pressure recovering"], [2 * DAY, "Off pressure support, on the ward"]]
    },
    chain: [
      { label: "Kidney infection", at: 0 },
      { label: "Bacteria in the blood", at: 0.05, why: "A blocked, infected kidney seeds germs into the bloodstream" },
      { label: "Runaway immune response", at: 1, why: "Toxins from the germs trigger a flood of inflammatory signals" },
      { label: "Leaky, wide vessels: shock", at: 6, why: "Inflammation opens and leaks the blood vessels, so pressure falls" },
      { label: "Organs starved of oxygen", at: 12, why: "Low pressure cannot push enough blood through kidneys, brain and lungs" },
      { label: "Multi-organ failure, death", at: 24, why: "Failing organs worsen the acid and shock in a spiral" }
    ]
  });

  S.define({
    id: "necrotizing-fasciitis",
    label: "Necrotizing fasciitis",
    system: "infection",
    region: ["legs", "skin", "muscles"],
    patient: "55-year-old man with diabetes and a small cut on the shin",
    sex: "m",
    keywords: ["necrotizing fasciitis", "flesh.eating", "necrotising", "gas gangrene"],
    code: ["M72.6", "Necrotizing fasciitis"],
    where: "The layer of tissue around the muscles of the lower leg (fascia), spreading along it under the skin",
    mechanism: "Bacteria get in through a small wound and race along the fascia, releasing toxins that kill tissue and clot the small vessels. Antibiotics cannot reach dead tissue, so it must be cut away.",
    facts: {
      who: "People with diabetes, obesity, injecting drug use, recent surgery or a minor wound; sometimes healthy people",
      onset: "Hours to a day or two after a small wound",
      symptoms: "Pain far worse than the skin looks, swelling, fever, feeling very unwell",
      exam: "Tense, woody swelling past the redness; later blisters, grey or black skin, crackling under the skin, numb skin",
      test: "Emergency surgical exploration; CT may show gas or fluid along the fascia but must not delay surgery",
      sign: "Pain out of proportion to what you see; at surgery, grey dead fascia that a finger sweeps apart easily",
      treatment: "Emergency surgery to cut away all dead tissue, broad IV antibiotics including one that blocks toxin (clindamycin), repeat surgery",
      clock: "Hours: the infection can spread several centimetres an hour; delay beyond 24 hours sharply raises deaths",
      ifDelayed: "Amputation, septic shock, kidney failure, death",
      mimics: "Cellulitis. Sent home with oral antibiotics, the patient returns in shock with the leg beyond saving."
    },
    clock: { max: 30 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 78, sbp: 132, rr: 15, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 136, rr: 16, spo2: 97, temp: 37.8, harm: 2, stage: "Bacteria entering the fascia through a small cut" },
      { t: 12, hr: 112, sbp: 128, rr: 20, spo2: 97, temp: 38.9, harm: 8, stage: "Severe pain; infection spreading under normal skin" },
      { t: 24, hr: 122, sbp: 112, rr: 24, spo2: 96, temp: 39.2, harm: 22, stage: "Leg tense and swollen; toxins entering the blood" },
      { t: 36, hr: 132, sbp: 92, rr: 28, spo2: 94, temp: 39.0, harm: 40, stage: "Blisters and dusky skin; the skin's nerves dying" },
      { t: 48, hr: 140, sbp: 76, rr: 32, spo2: 92, temp: 38.6, harm: 60, stage: "Septic shock; kidneys failing" },
      { t: 72, hr: 145, sbp: 60, rr: 36, spo2: 86, temp: 37.6, harm: 85, stage: "Black, dead skin; multi-organ failure" },
      { t: 96, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Creatine kinase (CK)", unit: "IU/L", at: [[0, 150], [12, 600], [24, 2500], [48, 9000], [72, 18000]], after: 120, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.2], [24, 2.6], [48, 5.5], [72, 9], [96, 13]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Small cut on the shin from a garden fence, slightly red"],
      [10, "symptom", "Pain so severe he cannot sleep, though the redness is small"],
      [14, "warning", "Seen once and given oral antibiotics for cellulitis"],
      [24, "test", "Swelling feels hard and woody well beyond the red edge"],
      [28, "test", "Sodium low, CK and white cells high: a high-risk lab pattern"],
      [36, "warning", "Purple blisters; the skin over them is numb"],
      [40, "test", "CT: gas tracking along the fascia of the calf"],
      [48, "warning", "Blood pressure falling despite fluids"]
    ],
    treat: {
      name: "Emergency surgery to cut away all dead tissue (debridement), with broad IV antibiotics including clindamycin",
      short: "Surgery",
      at: [12, 30, 60],
      default: 0,
      recover: 21 * DAY,
      keep: 0.35,
      events: [
        [-1, "treatment", "Broad IV antibiotics and fluids started; surgeons called at once"],
        [0, "treatment", "Surgery: grey dead fascia cut away until bleeding healthy tissue"],
        [24, "treatment", "Second look in theatre; more dead tissue removed"],
        [5 * DAY, "milestone", "Wound clean; infection controlled"],
        [21 * DAY, "milestone", "Skin graft over the wound; walking with help"]
      ],
      stages: [[0, "In surgery: dead tissue being removed"], [1, "Intensive care, repeat surgery planned"], [5 * DAY, "Infection controlled; wound healing"]]
    },
    chain: [
      { label: "Bacteria in a small wound", at: 0 },
      { label: "Spread along the fascia", at: 6, why: "Toxins and enzymes dissolve the tissue plane, letting the germs race along it" },
      { label: "Small vessels clot, tissue dies", at: 18, why: "Toxins clot the tiny vessels so tissue starves and dies" },
      { label: "Antibiotics cannot reach", at: 24, why: "Dead tissue has no blood flow to carry the drug in" },
      { label: "Toxic shock and organ failure", at: 40, why: "Toxins pour into the blood from the dying leg" },
      { label: "Death", at: 72, why: "Shock and organ failure spiral without removal of the source" }
    ]
  });

  S.define({
    id: "meningococcemia",
    label: "Meningococcal sepsis",
    system: "infection",
    region: ["skin", "blood", "adrenals"],
    patient: "18-year-old college student living in a dormitory",
    keywords: ["meningococc", "neisseria meningitidis", "purpura fulminans", "non.blanching rash"],
    code: ["A39.2", "Acute meningococcemia"],
    where: "The bloodstream, with bleeding into the skin, limbs and adrenal glands",
    mechanism: "Meningococcus bacteria multiply fast in the blood and shed large amounts of toxin. The toxin damages vessel walls and sets off clotting everywhere, so blood leaks into the skin and fingers and toes lose their supply.",
    facts: {
      who: "Infants, teenagers and young adults, people in dormitories or barracks, unvaccinated people",
      onset: "Hours: well in the morning, critically ill by night",
      symptoms: "Fever, leg pain, cold hands and feet, then a rash of dark spots that do not fade",
      exam: "Spots that stay when pressed with a glass (non-blanching), slow capillary refill, pale or mottled skin",
      test: "Blood cultures and a blood test for meningococcal DNA (PCR); do not wait for results to treat",
      sign: "A non-blanching purple rash with fever",
      treatment: "IV or intramuscular antibiotics at the first suspicion, even before reaching hospital, then fluids and intensive care",
      clock: "Hours: death can come within 24 hours of the first symptom",
      ifDelayed: "Loss of fingers, toes or limbs, deafness, adrenal failure, death",
      mimics: "Flu or a viral illness. The rash may be absent or blanching at first, so the child or student is sent home."
    },
    clock: { max: 14 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 70, sbp: 118, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 118, rr: 20, spo2: 98, temp: 38.9, harm: 4, stage: "Bacteria multiplying in the blood; feels like flu" },
      { t: 4, hr: 122, sbp: 110, rr: 24, spo2: 97, temp: 39.6, harm: 10, stage: "Leg pain, cold hands: early shock" },
      { t: 8, hr: 134, sbp: 96, rr: 28, spo2: 96, temp: 39.8, harm: 25, stage: "Non-blanching spots appearing" },
      { t: 12, hr: 146, sbp: 80, rr: 32, spo2: 94, temp: 39.4, harm: 45, stage: "Spreading purple patches; septic shock" },
      { t: 18, hr: 154, sbp: 64, rr: 38, spo2: 89, temp: 38.6, harm: 72, stage: "Clotting failure (purpura fulminans)" },
      { t: 22, hr: 130, sbp: 45, rr: 40, spo2: 80, temp: 37.4, harm: 90, stage: "Heart and adrenal glands failing" },
      { t: 26, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Platelets", unit: "x10^9/L", at: [[0, 220], [8, 140], [12, 80], [18, 30], [26, 15]], after: 250, digits: 0 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [8, 3.0], [12, 5.5], [18, 9], [26, 14]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fever, headache and aching all over, like flu"],
      [4, "symptom", "Severe leg pain and cold hands despite the fever"],
      [5, "warning", "Seen at the campus clinic, told it is a virus"],
      [8, "test", "Glass test: dark spots on the legs do not fade when pressed"],
      [10, "test", "Capillary refill 4 seconds; lactate 3.5 mmol/L"],
      [12, "warning", "Purple patches spreading; pressure falling"],
      [16, "test", "Blood PCR positive for meningococcus"],
      [18, "warning", "Fingers and toes turning dusky and cold"]
    ],
    treat: {
      name: "IV or intramuscular antibiotics (a third-generation cephalosporin) at the first suspicion, then fluids and intensive care",
      short: "Antibiotics",
      at: [2, 8, 14],
      default: 0,
      recover: 10 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Antibiotic given straight away, cultures taken if no delay"],
        [0.5, "treatment", "Fluid boluses; intensive care team called"],
        [2, "milestone", "Rash stops spreading"],
        [4, "treatment", "Close contacts given preventive antibiotics"],
        [3 * DAY, "milestone", "Off pressure support"],
        [10 * DAY, "milestone", "Home; hearing test booked"]
      ],
      stages: [[0, "Antibiotics given; bacteria dying"], [2, "Shock treated in intensive care"], [3 * DAY, "Recovering; skin damage being assessed"]]
    },
    chain: [
      { label: "Meningococcus in the blood", at: 0 },
      { label: "Toxin floods the blood", at: 2, why: "Bacteria double fast and shed large amounts of toxin (endotoxin)" },
      { label: "Leaky vessels, shock", at: 4, why: "Toxin damages vessel walls; fluid and pressure are lost" },
      { label: "Clotting everywhere, bleeding", at: 8, why: "Clotting is switched on everywhere and the factors run out" },
      { label: "Limbs and adrenals damaged", at: 14, row: 4, why: "Clots block small vessels in skin, fingers, toes and adrenal glands" },
      { label: "Death", at: 22, why: "Shock and a failing heart cannot be reversed" }
    ]
  });

  S.define({
    id: "toxic-shock",
    label: "Staphylococcal toxic shock syndrome",
    system: "infection",
    region: ["whole", "skin", "uterus"],
    patient: "22-year-old woman using a high-absorbency tampon",
    sex: "f",
    keywords: ["toxic shock", "tss", "tampon"],
    code: ["A48.3", "Toxic shock syndrome"],
    where: "Starts at a tampon, wound or nasal packing; the toxin acts on the whole body",
    mechanism: "Staphylococcus bacteria growing on a retained tampon make a toxin that switches on huge numbers of immune cells at once (a superantigen). The flood of inflammatory signals causes fever, rash, leaky vessels and shock.",
    facts: {
      who: "Women using tampons, people after surgery, burns or nasal packing",
      onset: "Sudden, over hours",
      symptoms: "High fever, vomiting, watery diarrhea, muscle aches, dizziness on standing",
      exam: "Sunburn-like red rash all over, red eyes and mouth, low blood pressure; peeling palms and soles 1 to 2 weeks later",
      test: "Clinical diagnosis; look for the source. Blood cultures are often negative in staph toxic shock",
      sign: "Fever, rash and low pressure in a menstruating woman, with a tampon still in place",
      treatment: "Remove the tampon or drain the wound, IV fluids, antibiotics including one that blocks toxin production (clindamycin)",
      clock: "Hours: shock and organ failure develop within a day of the first symptoms",
      ifDelayed: "Kidney failure, lung failure, clotting failure, death",
      mimics: "Gastroenteritis or a viral illness. If no one asks about tampons, the source stays in and keeps making toxin."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 112, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 110, sbp: 108, rr: 18, spo2: 98, temp: 39.4, harm: 3, stage: "Toxin entering the blood; sudden high fever" },
      { t: 4, hr: 124, sbp: 96, rr: 22, spo2: 97, temp: 40.0, harm: 8, stage: "Vomiting and diarrhea; red rash spreading" },
      { t: 10, hr: 136, sbp: 78, rr: 26, spo2: 96, temp: 40.1, harm: 25, stage: "Shock: leaky vessels, pressure falling" },
      { t: 20, hr: 144, sbp: 68, rr: 30, spo2: 93, temp: 39.6, harm: 45, stage: "Kidneys failing; platelets falling" },
      { t: 36, hr: 148, sbp: 58, rr: 36, spo2: 87, temp: 39.0, harm: 70, stage: "Lungs flooding; confusion" },
      { t: 54, hr: 125, sbp: 45, rr: 38, spo2: 80, temp: 38.0, harm: 90, stage: "Shock no longer responds" },
      { t: 66, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Creatinine", unit: "mg/dL", at: [[0, 0.8], [10, 1.6], [20, 2.6], [36, 3.8], [66, 4.8]], after: 0.8, digits: 1 },
      { label: "Platelets", unit: "x10^9/L", at: [[0, 240], [10, 150], [20, 95], [36, 60], [66, 40]], after: 260, digits: 0 }
    ],
    events: [
      [0, "symptom", "Sudden high fever on day 3 of her period"],
      [3, "symptom", "Vomiting, watery diarrhea and aching muscles"],
      [5, "warning", "Dizzy and faint on standing"],
      [6, "test", "Red, sunburn-like rash over the whole body; eyes red"],
      [8, "test", "Pelvic exam: a tampon in place for over a day"],
      [10, "warning", "Blood pressure under 90 despite fluids"],
      [20, "test", "Creatinine and liver tests rising, platelets low"],
      [36, "warning", "Breathless; chest X-ray shows fluid in both lungs"]
    ],
    treat: {
      name: "Remove the tampon, give IV fluids and IV antibiotics including clindamycin to switch off toxin production",
      short: "Source removal",
      at: [3, 10, 24],
      default: 0,
      recover: 10 * DAY,
      keep: 0.2,
      events: [
        [0, "treatment", "Tampon removed; IV fluids running"],
        [0.5, "treatment", "IV antibiotics: one to kill staph, clindamycin to block toxin"],
        [6, "milestone", "Fever and rash fading; pressure recovering"],
        [2 * DAY, "milestone", "Kidney tests improving"],
        [10 * DAY, "milestone", "Skin peeling on palms and soles; advised to avoid tampons"]
      ],
      stages: [[0, "Source removed; toxin production stopping"], [6, "Shock settling"], [2 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Staph growing on a tampon", at: 0 },
      { label: "Toxin enters the blood", at: 0.05, why: "The bacteria make a toxin (TSST-1) absorbed through the vaginal wall" },
      { label: "Immune system mass-activated", at: 1, why: "The toxin switches on huge numbers of immune cells at once (superantigen)" },
      { label: "Fever, rash, leaky vessels", at: 4, why: "A flood of inflammatory signals widens and leaks the vessels" },
      { label: "Shock and organ failure", at: 10, why: "Pressure falls and kidneys, liver and lungs lose blood flow" },
      { label: "Death", at: 54, why: "Organ failure spirals while the source keeps making toxin" }
    ]
  });

  S.define({
    id: "severe-malaria",
    label: "Severe falciparum malaria",
    system: "infection",
    region: ["blood", "brain", "kidneys", "spleen"],
    patient: "35-year-old man back from West Africa, no malaria tablets",
    sex: "m",
    keywords: ["malaria", "falciparum", "cerebral malaria", "returning traveller", "returned traveler"],
    code: ["B50.8", "Other severe and complicated Plasmodium falciparum malaria"],
    where: "Red blood cells throughout the body, sticking in the small vessels of the brain, kidneys and lungs",
    mechanism: "Malaria parasites multiply inside red blood cells and make them sticky. Infected cells jam the small vessels of the brain and other organs, burst in huge numbers, and cause anemia, acid in the blood and low sugar.",
    facts: {
      who: "Travellers returning from Africa, Asia or South America, especially those visiting family and not taking prevention",
      onset: "Fever 1 to 4 weeks after return; severe disease can follow within a day or two of the first fever",
      symptoms: "Fever and chills, headache, vomiting, aches, then confusion, dark urine, yellow eyes",
      exam: "Fever, yellow eyes, enlarged spleen, confusion or seizures, deep fast breathing",
      test: "Thick and thin blood smears or a rapid antigen test at once; repeat every 12 to 24 hours if negative",
      sign: "Parasites in more than 2 to 5 percent of red cells, or any sign of organ failure",
      treatment: "IV artesunate as soon as severe malaria is suspected, with intensive care support",
      clock: "Hours to days: untreated severe falciparum malaria can kill within 24 to 72 hours of becoming severe",
      ifDelayed: "Coma and seizures (cerebral malaria), kidney failure, fluid in the lungs, death",
      mimics: "Flu, gastroenteritis or dengue. If no one asks about travel, or one smear is negative, malaria is missed."
    },
    clock: { max: 21 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 118, rr: 20, spo2: 98, temp: 39.5, harm: 3, stage: "Parasites multiplying in red cells; first fever" },
      { t: 24, hr: 114, sbp: 112, rr: 22, spo2: 97, temp: 40.0, harm: 8, stage: "Fevers, chills, vomiting; parasite load rising" },
      { t: 48, hr: 122, sbp: 104, rr: 26, spo2: 96, temp: 39.8, harm: 22, stage: "Yellow eyes, dark urine; red cells bursting" },
      { t: 72, hr: 130, sbp: 96, rr: 32, spo2: 93, temp: 39.6, harm: 45, stage: "Confusion: sticky cells blocking brain vessels" },
      { t: 96, hr: 138, sbp: 84, rr: 38, spo2: 88, temp: 39.4, harm: 70, stage: "Coma, seizures, acid in the blood, low sugar" },
      { t: 114, hr: 140, sbp: 66, rr: 40, spo2: 80, temp: 38.8, harm: 88, stage: "Kidneys and lungs failing" },
      { t: 126, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Parasitized red cells", unit: "%", at: [[0, 0.5], [24, 2], [48, 6], [72, 12], [96, 18], [126, 22]], after: 0, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.4], [48, 2.8], [72, 4.5], [96, 7.5], [126, 12]], after: 1.0, digits: 1 }
    ],
    events: [
      [0, "symptom", "Fever and shaking chills 12 days after flying home"],
      [12, "warning", "Seen at urgent care, told it is flu; travel not asked about"],
      [30, "symptom", "Vomiting, headache, cannot keep fluids down"],
      [48, "test", "Blood smear: falciparum parasites in 6 percent of red cells"],
      [50, "symptom", "Yellow eyes and dark, cola-coloured urine"],
      [72, "warning", "Confused and drowsy; deep, fast breathing"],
      [84, "test", "Glucose 45 mg/dL; acidosis on blood gas"],
      [96, "warning", "Seizure, then unrousable (cerebral malaria)"]
    ],
    treat: {
      name: "IV artesunate as soon as severe malaria is suspected, with fluids, glucose and intensive care support",
      short: "Artesunate",
      at: [12, 48, 84],
      default: 0,
      recover: 10 * DAY,
      keep: 0.25,
      events: [
        [0, "treatment", "IV artesunate started; glucose checked often"],
        [12, "test", "Repeat smear: parasite count falling fast"],
        [24, "treatment", "Second artesunate dose; careful fluids, no overload"],
        [3 * DAY, "milestone", "Fever gone; smear clear; switched to oral tablets"],
        [10 * DAY, "milestone", "Home; blood count check for delayed anemia"]
      ],
      stages: [[0, "Artesunate killing the parasites"], [24, "Parasite load falling"], [3 * DAY, "Recovering; anemia being watched"]]
    },
    chain: [
      { label: "Parasites in red cells", at: 0 },
      { label: "Parasite load climbs", at: 12, why: "Each 48-hour cycle multiplies the parasites many times over" },
      { label: "Sticky cells block small vessels", at: 48, why: "Infected cells stick to vessel walls in brain, kidney and lung" },
      { label: "Red cells burst: anemia", at: 48, row: 2, from: 1, why: "Waves of red cells burst as parasites break out" },
      { label: "Coma, acid, low sugar", at: 72, row: 3, from: 2, why: "Blocked vessels starve organs; parasites and the body burn sugar" },
      { label: "Organ failure, death", at: 114, why: "Brain swelling, kidney and lung failure overwhelm the body" }
    ]
  });

  S.define({
    id: "infective-endocarditis",
    label: "Acute infective endocarditis",
    system: "infection",
    region: ["heart", "lungs", "blood"],
    patient: "32-year-old man who injects drugs",
    sex: "m",
    keywords: ["endocarditis", "infective endocarditis", "tricuspid", "staph aureus", "vegetation"],
    code: ["I33.0", "Acute and subacute infective endocarditis"],
    where: "The tricuspid valve on the right side of the heart, throwing infected clots into the lungs",
    mechanism: "Staphylococcus aureus from unclean injecting reaches the blood and settles on a heart valve. It grows into a clump of germs and clot (a vegetation) that eats the valve and breaks off into the lungs.",
    facts: {
      who: "People who inject drugs, people with artificial valves, pacemakers or long-term IV lines",
      onset: "Days: fevers and rigors, then cough and chest pain",
      symptoms: "High fevers, shaking chills, sweats, cough, sharp chest pain on breathing, breathlessness",
      exam: "New heart murmur, injection marks, signs of fluid overload; small spots under the nails or in the eyes",
      test: "Three sets of blood cultures before antibiotics, then echocardiogram, often through the esophagus",
      sign: "Staph aureus in several blood cultures with a vegetation on the valve",
      treatment: "Weeks of IV antibiotics; heart surgery if the valve fails, the vegetation is large or infection persists",
      clock: "Days: acute staph endocarditis destroys a valve within days and can kill within weeks",
      ifDelayed: "Valve destroyed, heart failure, lung abscesses, abscesses in other organs, death",
      mimics: "Pneumonia or a skin abscess. A short course of oral antibiotics hides the fever without curing the valve."
    },
    clock: { max: 60 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 122, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 118, rr: 18, spo2: 98, temp: 39.0, harm: 3, stage: "Staph in the blood settling on the tricuspid valve" },
      { t: 2 * DAY, hr: 116, sbp: 114, rr: 20, spo2: 97, temp: 39.6, harm: 8, stage: "Vegetation growing; daily high fevers" },
      { t: 4 * DAY, hr: 120, sbp: 110, rr: 24, spo2: 94, temp: 39.4, harm: 15, stage: "Infected clots breaking off into the lungs" },
      { t: 7 * DAY, hr: 126, sbp: 102, rr: 28, spo2: 91, temp: 39.2, harm: 30, stage: "Valve leaking badly; lung abscesses forming" },
      { t: 12 * DAY, hr: 134, sbp: 90, rr: 32, spo2: 88, temp: 38.8, harm: 50, stage: "Right heart failing; sepsis worsening" },
      { t: 18 * DAY, hr: 142, sbp: 72, rr: 36, spo2: 83, temp: 38.2, harm: 75, stage: "Septic shock; spread to other organs" },
      { t: 24 * DAY, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cell count", unit: "x10^9/L", at: [[0, 13], [2 * DAY, 16], [7 * DAY, 20], [12 * DAY, 23], [24 * DAY, 26]], after: 7, digits: 0 },
      { label: "C-reactive protein (CRP)", unit: "mg/L", at: [[0, 60], [2 * DAY, 140], [7 * DAY, 220], [12 * DAY, 260], [24 * DAY, 300]], after: 5, digits: 0 }
    ],
    events: [
      [0, "symptom", "Fever and shaking chills a day after injecting"],
      [1 * DAY, "warning", "Seen in urgent care, given oral antibiotics for a skin abscess"],
      [3 * DAY, "symptom", "Fevers return; cough and sharp chest pain on breathing"],
      [4 * DAY, "test", "Chest X-ray: several round patches in both lungs (septic emboli)"],
      [4.2 * DAY, "test", "Three of three blood cultures grow Staphylococcus aureus"],
      [5 * DAY, "test", "Echo: 2 cm vegetation on the tricuspid valve"],
      [7 * DAY, "warning", "New murmur louder on breathing in; valve leaking"],
      [12 * DAY, "warning", "Swollen legs and liver: right heart failing"]
    ],
    treat: {
      name: "Weeks of IV antibiotics chosen by the culture, with heart surgery if the valve fails or infection persists",
      short: "IV antibiotics",
      at: [1 * DAY, 5 * DAY, 10 * DAY],
      default: 0,
      recover: 6 * 7 * DAY,
      keep: 0.65,
      events: [
        [-1, "test", "Three sets of blood cultures taken before antibiotics"],
        [0, "treatment", "IV anti-staph antibiotic started"],
        [3 * DAY, "test", "Repeat blood cultures now negative"],
        [7 * DAY, "treatment", "Heart team reviews whether the valve needs surgery"],
        [10 * DAY, "treatment", "Addiction medicine team starts treatment for opioid use"],
        [6 * 7 * DAY, "milestone", "Antibiotic course complete; follow-up echo"]
      ],
      stages: [[0, "IV antibiotics clearing the blood"], [3 * DAY, "Blood cultures clear; valve monitored"], [14 * DAY, "Long antibiotic course continuing"]]
    },
    chain: [
      { label: "Staph enters the blood", at: 0 },
      { label: "Germs settle on the valve", at: 0.5 * DAY, why: "Valves damaged by injected particles give germs a place to stick" },
      { label: "Vegetation grows and eats valve", at: 2 * DAY, why: "Germs hide inside a clump of clot where immune cells cannot reach" },
      { label: "Infected clots to the lungs", at: 4 * DAY, row: 3, why: "Pieces break off and travel to the lungs (septic emboli)" },
      { label: "Valve leaks: heart failure", at: 7 * DAY, row: 3, from: 2, why: "The destroyed valve lets blood flow backward" },
      { label: "Septic shock, death", at: 18 * DAY, why: "Uncontrolled infection and a failing heart" }
    ]
  });

  S.define({
    id: "ten",
    label: "Toxic epidermal necrolysis",
    system: "infection",
    region: ["skin", "eyes"],
    patient: "45-year-old woman two weeks after starting a new seizure medicine",
    sex: "f",
    keywords: ["toxic epidermal necrolysis", "\\bten\\b", "stevens.johnson", "sjs", "skin peeling", "lyell"],
    code: ["L51.2", "Toxic epidermal necrolysis [Lyell]"],
    where: "The outer layer of skin over much of the body, and the lining of the eyes, mouth and genitals",
    mechanism: "The immune system reacts to a drug and its killer cells attack skin cells, which die all at once. The outer skin separates in sheets, like a severe burn, losing fluid and letting germs in.",
    facts: {
      who: "People in the first 1 to 8 weeks of a new drug: allopurinol, some seizure medicines, sulfa antibiotics, some anti-inflammatories",
      onset: "Days: flu-like illness, then painful skin over 1 to 3 days",
      symptoms: "Fever, sore throat, burning eyes, then painful dusky skin, blisters, mouth sores",
      exam: "Dusky red spots merging into sheets that peel off with light rubbing (Nikolsky sign), raw mouth and eyes",
      test: "Skin biopsy showing full-thickness death of the outer skin; the drug history is the key",
      sign: "Skin detachment over more than 30 percent of the body with mucous membrane sores",
      treatment: "Stop the drug at once, then care in a burns or specialist unit: fluids, wound care, eye care, warmth, nutrition",
      clock: "Days: the sooner the culprit drug is stopped, the lower the risk of death",
      ifDelayed: "Sepsis, fluid loss, lung damage, blindness, death",
      mimics: "A viral rash, chickenpox or a simple drug rash. If the drug is continued, the reaction keeps spreading."
    },
    clock: { max: 60 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 120, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 98, sbp: 118, rr: 16, spo2: 98, temp: 38.4, harm: 3, stage: "Flu-like illness; burning eyes and sore throat" },
      { t: 2 * DAY, hr: 106, sbp: 116, rr: 18, spo2: 98, temp: 38.8, harm: 8, stage: "Painful dusky spots on chest and face" },
      { t: 3 * DAY, hr: 114, sbp: 110, rr: 20, spo2: 97, temp: 39.0, harm: 15, stage: "Blisters; mouth, eyes and genitals raw" },
      { t: 5 * DAY, hr: 124, sbp: 100, rr: 24, spo2: 95, temp: 38.8, harm: 30, stage: "Skin peeling in sheets over a third of the body" },
      { t: 8 * DAY, hr: 132, sbp: 90, rr: 28, spo2: 93, temp: 39.4, harm: 50, stage: "Fluid loss; raw skin becoming infected" },
      { t: 12 * DAY, hr: 140, sbp: 74, rr: 34, spo2: 88, temp: 39.0, harm: 78, stage: "Sepsis and lung damage" },
      { t: 16 * DAY, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Bicarbonate", unit: "mEq/L", at: [[0, 25], [3 * DAY, 23], [5 * DAY, 20], [8 * DAY, 17], [12 * DAY, 13], [16 * DAY, 10]], after: 25, digits: 0 },
      { label: "Urea nitrogen (BUN)", unit: "mg/dL", at: [[0, 14], [3 * DAY, 20], [5 * DAY, 30], [8 * DAY, 42], [16 * DAY, 60]], after: 14, digits: 0 }
    ],
    events: [
      [0, "symptom", "Fever, sore throat and gritty, burning eyes"],
      [1 * DAY, "warning", "Treated for a cold; the new medicine is continued"],
      [2 * DAY, "symptom", "Painful, dusky red spots on the chest and face"],
      [3 * DAY, "test", "Skin slides off with light rubbing (Nikolsky sign)"],
      [3.5 * DAY, "test", "Biopsy: full-thickness death of the outer skin"],
      [5 * DAY, "warning", "Skin detached over 35 percent of the body"],
      [6 * DAY, "warning", "Eyes: lining stripped; risk of permanent scarring"],
      [8 * DAY, "warning", "Blood cultures grow staph from the raw skin"]
    ],
    treat: {
      name: "Stop the culprit drug at once and move to a burns or specialist unit for fluids, wound, eye and mouth care",
      short: "Drug stopped",
      at: [1 * DAY, 4 * DAY, 7 * DAY],
      default: 0,
      recover: 21 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "The new seizure medicine stopped; a different one chosen"],
        [0.5, "treatment", "Moved to the burns unit; warm room, fluids, dressings"],
        [1 * DAY, "treatment", "Eye specialist protects the surface of the eyes"],
        [7 * DAY, "milestone", "No new blisters; skin regrowing from the edges"],
        [21 * DAY, "milestone", "Skin healed; drug allergy recorded for life"]
      ],
      stages: [[0, "Drug stopped; reaction burning out"], [1 * DAY, "Burns unit care"], [7 * DAY, "New skin growing"]]
    },
    chain: [
      { label: "New drug started", at: 0 },
      { label: "Immune cells attack skin", at: 0.5 * DAY, why: "Killer T cells recognise the drug bound to skin cells" },
      { label: "Skin cells die in sheets", at: 2 * DAY, why: "Released death signals kill the outer skin all at once" },
      { label: "Fluid and heat lost", at: 5 * DAY, row: 3, why: "Raw skin leaks fluid and heat, like a large burn" },
      { label: "Germs enter raw skin", at: 6 * DAY, row: 3, from: 2, why: "The skin barrier is gone" },
      { label: "Sepsis, organ failure, death", at: 10 * DAY, why: "Infection and fluid loss overwhelm the body" }
    ]
  });

  S.define({
    id: "tetanus",
    label: "Tetanus",
    system: "infection",
    region: ["muscles", "spine", "throat"],
    patient: "68-year-old gardener, never boosted, with a puncture wound",
    keywords: ["tetanus", "lockjaw", "trismus", "risus sardonicus", "opisthotonus"],
    code: ["A35", "Other tetanus"],
    where: "The spinal cord and brainstem, where the toxin switches off the brakes on the muscles",
    mechanism: "Tetanus spores in a dirty wound grow without oxygen and make a toxin that travels up nerves to the spinal cord. It blocks the nerve cells that tell muscles to relax, so muscles lock in painful spasms.",
    facts: {
      who: "Unvaccinated or long-unboosted people, older adults, people who inject drugs, newborns where vaccination is low",
      onset: "Days to weeks after a wound, often a minor one",
      symptoms: "Stiff jaw (lockjaw), trouble swallowing, stiff neck and back, painful spasms set off by noise or touch",
      exam: "Fixed grin (risus sardonicus), arched back, board-like belly, fully awake during spasms",
      test: "Clinical diagnosis; no blood test confirms it",
      sign: "Lockjaw and spasms in a fully alert person with a recent wound and no tetanus booster",
      treatment: "Tetanus immune globulin to mop up free toxin, wound cleaning, antibiotics, muscle relaxants, and a breathing machine in intensive care",
      clock: "Hours to days: spasms of the throat and breathing muscles can kill early; the antitoxin only neutralizes toxin not yet bound",
      ifDelayed: "Spasm closing the airway, breathing failure, wild swings of heart rate and pressure, death",
      mimics: "A dental abscess or jaw joint problem, or a drug reaction (dystonia). Sent home, the next spasm may close the airway."
    },
    clock: { max: 60 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 132, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 88, sbp: 138, rr: 16, spo2: 97, temp: 37.0, harm: 3, stage: "Toxin reaching the spinal cord; stiff jaw" },
      { t: 12, hr: 96, sbp: 144, rr: 18, spo2: 97, temp: 37.2, harm: 8, stage: "Neck and back stiff; hard to swallow" },
      { t: 30, hr: 112, sbp: 156, rr: 22, spo2: 95, temp: 37.8, harm: 22, stage: "Painful whole-body spasms set off by touch or noise" },
      { t: 48, hr: 128, sbp: 168, rr: 26, spo2: 91, temp: 38.4, harm: 40, stage: "Spasms of the throat and breathing muscles" },
      { t: 72, hr: 142, sbp: 188, rr: 30, spo2: 86, temp: 39.0, harm: 62, stage: "Nerve storm: racing heart, very high pressure" },
      { t: 96, hr: 150, sbp: 90, rr: 34, spo2: 78, temp: 39.6, harm: 85, stage: "Breathing failing; pressure crashing" },
      { t: 110, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 38.5, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Creatine kinase (CK)", unit: "IU/L", at: [[0, 140], [30, 900], [48, 2500], [72, 6000], [110, 9000]], after: 120, digits: 0 }
    ],
    events: [
      [0, "symptom", "Jaw stiff and hard to open, 9 days after a garden fork wound"],
      [4, "warning", "Seen by a dentist; no tooth problem found"],
      [12, "symptom", "Neck and back stiff; trouble swallowing saliva"],
      [24, "test", "Spatula test: touching the throat makes him bite down (positive)"],
      [30, "warning", "Spasms arch his back while he stays fully awake"],
      [48, "warning", "Brief spasm of the voice box; oxygen drops"],
      [72, "warning", "Heart rate and blood pressure swinging wildly"],
      [96, "warning", "Prolonged spasm stops his breathing"]
    ],
    treat: {
      name: "Tetanus immune globulin, wound cleaning, antibiotics, muscle relaxants and a breathing machine in a quiet intensive care unit",
      short: "Antitoxin",
      at: [6, 36, 72],
      default: 0,
      recover: 35 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Tetanus immune globulin given; wound cleaned out"],
        [0.5, "treatment", "IV metronidazole; quiet, dark room; sedation and muscle relaxants"],
        [2, "treatment", "Breathing tube and ventilator before the throat can spasm"],
        [3 * DAY, "treatment", "Magnesium and other drugs to calm the nerve storm"],
        [21 * DAY, "milestone", "Spasms fading as nerves grow new endings"],
        [35 * DAY, "milestone", "Off the ventilator; first tetanus vaccine dose (disease gives no immunity)"]
      ],
      stages: [[0, "Free toxin neutralized; bound toxin remains"], [2, "On a ventilator, spasms controlled"], [21 * DAY, "Slow recovery as nerves rebuild"]]
    },
    chain: [
      { label: "Spores grow in a dirty wound", at: 0 },
      { label: "Toxin climbs the nerves", at: 0.01, why: "The toxin (tetanospasmin) travels back along nerves to the spinal cord" },
      { label: "Muscle brakes switched off", at: 6, why: "The toxin blocks the nerve cells that release relaxing signals" },
      { label: "Spasms of jaw, back, throat", at: 30, row: 3, why: "Muscles receive go signals with no stop" },
      { label: "Nerve storm", at: 60, row: 3, from: 2, why: "The same loss of brakes hits the nerves that run heart rate and pressure" },
      { label: "Airway closes, death", at: 96, why: "Throat and breathing muscle spasms stop air getting in" }
    ]
  });

  S.define({
    id: "spinal-epidural-abscess",
    label: "Spinal epidural abscess",
    system: "infection",
    region: ["spine", "legs"],
    patient: "58-year-old man with diabetes",
    sex: "m",
    keywords: ["epidural abscess", "spinal abscess", "back pain fever"],
    code: ["G06.1", "Intraspinal abscess and granuloma"],
    where: "The space around the spinal cord in the middle of the back, pressing on the cord",
    mechanism: "Bacteria, usually staph from the blood or a skin infection, form a pus collection in the space inside the spine. It swells and squeezes the spinal cord and its blood supply until the nerves to the legs and bladder stop working.",
    facts: {
      who: "People with diabetes, injecting drug use, recent spine procedures, IV lines or kidney disease",
      onset: "Days: back pain first, weakness later",
      symptoms: "Back pain that worsens, fever (only in about half), pain shooting into the legs, then weakness and numbness",
      exam: "Tender spot over the spine, then weak legs, loss of feeling below a level, urine retention",
      test: "MRI of the whole spine with contrast, as an emergency",
      sign: "Back pain plus fever, or plus any new nerve finding; high ESR and CRP",
      treatment: "Emergency surgery to drain the pus (or needle drainage in selected cases) and weeks of IV antibiotics",
      clock: "Hours once weakness starts: paralysis that has lasted more than 24 to 36 hours rarely recovers",
      ifDelayed: "Permanent paralysis of the legs, loss of bladder and bowel control, sepsis",
      mimics: "Ordinary back pain or sciatica. Sent home with painkillers, the patient returns unable to walk."
    },
    clock: { max: 90 * DAY, log: true },
    harm: { label: "Chance of permanent paralysis" },
    baseline: { hr: 76, sbp: 130, rr: 14, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 86, sbp: 136, rr: 15, spo2: 97, temp: 37.4, harm: 1, stage: "Pus collecting next to the spinal cord; back pain" },
      { t: 2 * DAY, hr: 98, sbp: 138, rr: 16, spo2: 97, temp: 38.4, harm: 3, stage: "Severe back pain, tender spine, fever" },
      { t: 4 * DAY, hr: 104, sbp: 136, rr: 17, spo2: 97, temp: 38.6, harm: 8, stage: "Pain shooting down both legs" },
      { t: 5.5 * DAY, hr: 108, sbp: 134, rr: 18, spo2: 96, temp: 38.7, harm: 25, stage: "Legs weak and numb; cord being squeezed" },
      { t: 6.5 * DAY, hr: 112, sbp: 130, rr: 18, spo2: 96, temp: 38.8, harm: 55, stage: "Cannot walk; bladder not emptying" },
      { t: 8 * DAY, hr: 112, sbp: 126, rr: 18, spo2: 96, temp: 38.6, harm: 85, stage: "Legs fully paralysed; cord's blood supply lost" },
      { t: 14 * DAY, hr: 108, sbp: 120, rr: 18, spo2: 96, temp: 38.4, harm: 95, stage: "Paralysis now permanent" }
    ],
    markers: [
      { label: "ESR", unit: "mm/h", at: [[0, 30], [2 * DAY, 60], [5.5 * DAY, 90], [14 * DAY, 110]], after: 15, digits: 0 },
      { label: "C-reactive protein (CRP)", unit: "mg/L", at: [[0, 40], [2 * DAY, 110], [5.5 * DAY, 170], [14 * DAY, 200]], after: 5, digits: 0 }
    ],
    events: [
      [0, "symptom", "Aching pain in the middle of the back"],
      [1.5 * DAY, "warning", "Seen in the emergency department; sent home with painkillers"],
      [2 * DAY, "symptom", "Fever and sweats; the pain wakes him at night"],
      [2.5 * DAY, "test", "Tapping one spot on the spine causes sharp pain"],
      [4 * DAY, "symptom", "Electric pain shooting down both legs"],
      [5.5 * DAY, "warning", "Legs weak and numb; trouble passing urine"],
      [5.8 * DAY, "test", "Emergency MRI: pus pressing on the spinal cord"],
      [6.5 * DAY, "warning", "Cannot stand; bladder full and he cannot feel it"]
    ],
    treat: {
      name: "Emergency surgery to drain the abscess and take pressure off the cord, with weeks of IV antibiotics",
      short: "Surgery",
      at: [2.5 * DAY, 5.5 * DAY, 7.5 * DAY],
      default: 0,
      recover: 8 * 7 * DAY,
      keep: 0.7,
      events: [
        [-0.2 * DAY, "test", "Emergency MRI and blood cultures; staph aureus grows"],
        [0, "treatment", "Surgery: pus drained, cord decompressed"],
        [0.1 * DAY, "treatment", "IV antibiotics started for 6 to 8 weeks"],
        [3 * DAY, "milestone", "Rehabilitation starts"],
        [8 * 7 * DAY, "milestone", "Antibiotics finished; strength depends on timing"]
      ],
      stages: [[0, "Abscess drained; pressure off the cord"], [3 * DAY, "On antibiotics, starting rehab"], [21 * DAY, "Long antibiotic course and rehab"]]
    },
    chain: [
      { label: "Bacteria reach the spine", at: 0 },
      { label: "Pus collects by the cord", at: 0.1, why: "Germs from the blood settle in the fatty space inside the spine" },
      { label: "Nerve roots irritated", at: 4 * DAY, why: "The growing abscess presses on the nerve roots" },
      { label: "Cord squeezed", at: 5.5 * DAY, why: "Pus fills the space and compresses the spinal cord" },
      { label: "Cord blood supply clots", at: 6.5 * DAY, why: "Pressure and inflammation clot the cord's small veins and arteries" },
      { label: "Permanent paralysis", at: 8 * DAY, why: "Cord tissue starved of blood dies" }
    ]
  });

  S.define({
    id: "anaphylaxis",
    label: "Anaphylaxis",
    system: "infection",
    region: ["throat", "airway", "whole"],
    patient: "28-year-old woman with a peanut allergy",
    sex: "f",
    keywords: ["anaphylaxis", "anaphylactic", "allergic reaction", "epipen", "epinephrine"],
    code: ["T78.01XA", "Anaphylactic reaction due to peanuts"],
    where: "The throat, airways, skin and blood vessels throughout the body",
    mechanism: "Peanut protein binds to allergy antibodies on mast cells, which burst and release histamine and other chemicals within minutes. The throat and airways swell and tighten while blood vessels widen and leak, so pressure crashes.",
    facts: {
      who: "People with food, sting or drug allergies, especially those with asthma",
      onset: "Minutes after exposure; food reactions can reach arrest in about 30 minutes, stings and IV drugs faster",
      symptoms: "Hives, swelling of lips and tongue, throat tightness, wheeze, vomiting, faintness, sense of doom",
      exam: "Hives, swollen tongue, hoarse voice or stridor, wheeze, fast weak pulse, low pressure",
      test: "Clinical diagnosis; treat first. Mast cell tryptase taken later can support it",
      sign: "Sudden skin or mouth swelling with breathing trouble or low pressure after a likely trigger",
      treatment: "Intramuscular epinephrine into the outer thigh at once, lie flat with legs raised, oxygen, IV fluids; repeat epinephrine if needed",
      clock: "Minutes: most deaths come from delayed epinephrine",
      ifDelayed: "Airway closure, shock, cardiac arrest, brain injury",
      mimics: "A panic attack, faint or asthma attack. Antihistamines alone do not stop it and waste minutes."
    },
    clock: { max: 24, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 74, sbp: 116, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 80, sbp: 116, rr: 15, spo2: 98, temp: 36.8, harm: 1, stage: "Peanut protein triggers allergy cells" },
      { t: 3 * MIN, hr: 104, sbp: 110, rr: 18, spo2: 98, temp: 36.8, harm: 4, stage: "Hives, itching, lips swelling" },
      { t: 8 * MIN, hr: 122, sbp: 96, rr: 24, spo2: 95, temp: 36.8, harm: 12, stage: "Tongue and throat swelling; wheeze" },
      { t: 15 * MIN, hr: 138, sbp: 76, rr: 30, spo2: 89, temp: 36.7, harm: 30, stage: "Stridor; vessels leak and pressure falls" },
      { t: 22 * MIN, hr: 148, sbp: 58, rr: 34, spo2: 80, temp: 36.6, harm: 55, stage: "Shock and severe airway narrowing" },
      { t: 28 * MIN, hr: 90, sbp: 40, rr: 8, spo2: 65, temp: 36.5, harm: 85, stage: "Airway closing; heart slowing from low oxygen" },
      { t: 32 * MIN, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.4, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Mast cell tryptase", unit: "ng/mL", at: [[0, 4], [8 * MIN, 8], [15 * MIN, 16], [32 * MIN, 30]], after: 4, digits: 0 }
    ],
    events: [
      [0, "symptom", "Eats a cookie that contained peanut"],
      [2 * MIN, "symptom", "Itchy mouth, then hives spreading over the chest"],
      [5 * MIN, "warning", "Friend gives an antihistamine tablet and waits"],
      [8 * MIN, "symptom", "Lips and tongue swelling; voice hoarse; wheezing"],
      [12 * MIN, "warning", "Feels faint and says something terrible is happening"],
      [15 * MIN, "test", "Paramedics: high-pitched breathing (stridor), pressure 76"],
      [22 * MIN, "warning", "Collapses when sat up; pulse weak and fast"],
      [28 * MIN, "warning", "Barely breathing; pulse slowing"]
    ],
    treat: {
      name: "Intramuscular epinephrine into the outer thigh, lying flat, oxygen and IV fluids, repeated if not improving",
      short: "Epinephrine",
      at: [5 * MIN, 15 * MIN, 24 * MIN],
      default: 0,
      recover: 6,
      keep: 0.1,
      events: [
        [0, "treatment", "Epinephrine auto-injector into the outer thigh; lie flat, legs up"],
        [5 * MIN, "milestone", "Wheeze easing, pressure rising, swelling settling"],
        [10 * MIN, "treatment", "Second injection if not improving after 5 to 10 minutes"],
        [1, "test", "Tryptase drawn to confirm the reaction"],
        [6, "milestone", "Observed for a delayed second reaction; sent home with 2 auto-injectors"]
      ],
      stages: [[0, "Epinephrine tightening vessels, opening airways"], [0.5, "Reaction settling"], [2, "Being observed for a second wave"]]
    },
    chain: [
      { label: "Peanut protein swallowed", at: 0 },
      { label: "Mast cells burst", at: 1 * MIN, why: "Protein links allergy antibodies (IgE) on mast cells" },
      { label: "Histamine flood", at: 2 * MIN, why: "Histamine, tryptase and other chemicals pour out" },
      { label: "Throat and airways swell", at: 8 * MIN, row: 3, why: "Leaky vessels swell the tongue and throat; airway muscles clamp" },
      { label: "Vessels widen: shock", at: 15 * MIN, row: 3, from: 2, why: "Vessels widen and leak, so pressure falls" },
      { label: "Cardiac arrest", at: 28 * MIN, why: "No oxygen and no pressure stop the heart" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
