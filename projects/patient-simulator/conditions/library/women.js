/*
 * Condition library: pregnancy, women's, men's and urinary emergencies (system "women").
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;
  var MIN = 1 / 60;

  S.define({
    id: "ruptured-ectopic",
    label: "Ruptured ectopic pregnancy",
    system: "women",
    region: ["ovaries", "uterus", "blood"],
    patient: "28-year-old woman, 7 weeks after her last period",
    sex: "f",
    keywords: ["ectopic", "ruptured ectopic", "tubal pregnancy", "ectopic pregnancy"],
    code: ["O00.109", "Unspecified tubal pregnancy without intrauterine pregnancy"],
    where: "Fallopian tube, where the pregnancy implanted instead of in the womb",
    mechanism: "The pregnancy grows in the narrow fallopian tube until it bursts through the wall. Blood from torn vessels pours into the belly, and a young woman hides the loss until she suddenly collapses.",
    facts: {
      who: "Women of childbearing age, more so after pelvic infection, tubal surgery, IVF or with a coil in place",
      onset: "Sudden pain, often 6 to 8 weeks after the last period",
      symptoms: "One-sided lower belly pain, light vaginal bleeding, shoulder tip pain, fainting",
      exam: "Tender lower belly with guarding; the pulse may rise only late",
      test: "Pregnancy test, then pelvic ultrasound and a bedside scan for blood in the belly",
      sign: "Positive pregnancy test, no pregnancy in the womb, free blood in the belly",
      treatment: "Emergency surgery to remove the ruptured tube, with blood transfusion",
      clock: "Minutes to hours: bleeding can become life-threatening within an hour or two",
      ifDelayed: "Hemorrhagic shock and death; the leading cause of pregnancy death in the first trimester",
      mimics: "Appendicitis, a burst ovarian cyst, miscarriage or a simple faint. Skipping the pregnancy test misses it."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance the mother dies without care (a tubal pregnancy cannot survive)" },
    baseline: { hr: 76, sbp: 114, rr: 14, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 98, sbp: 114, rr: 18, spo2: 99, temp: 36.8, harm: 4, stage: "Tube bursts; blood starts filling the belly" },
      { t: 0.5, hr: 112, sbp: 108, rr: 20, spo2: 99, temp: 36.8, harm: 10, stage: "Blood under the diaphragm: shoulder tip pain" },
      { t: 1.5, hr: 126, sbp: 94, rr: 24, spo2: 98, temp: 36.7, harm: 25, stage: "Faints; about a quarter of her blood lost" },
      { t: 3, hr: 138, sbp: 76, rr: 28, spo2: 97, temp: 36.5, harm: 50, stage: "Hemorrhagic shock: pale, cold, confused" },
      { t: 4.5, hr: 148, sbp: 56, rr: 34, spo2: 94, temp: 36.2, harm: 80, stage: "Severe shock: over 40 percent of her blood lost" },
      { t: 6, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.8, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 12.8], [0.5, 12.4], [1.5, 11], [3, 9], [4.5, 7], [6, 5.5]], after: 10.5, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1], [1.5, 2.4], [3, 4.5], [4.5, 7.5], [6, 11]], after: 1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden sharp pain low on the left side, with light spotting"],
      [0.4, "symptom", "Pain in the shoulder tip: blood irritating the diaphragm"],
      [0.75, "test", "Urine pregnancy test positive"],
      [1, "test", "Bedside ultrasound: empty womb, blood in the pelvis and around the liver"],
      [1.5, "warning", "Faints on standing; pulse 125"],
      [3, "warning", "Blood pressure under 80: hemorrhagic shock"],
      [4.5, "warning", "Confused and gray: over 40 percent of her blood lost"],
      [6, "warning", "Death from blood loss"]
    ],
    treat: {
      name: "Emergency surgery, usually keyhole, to remove the ruptured tube and stop the bleeding, with blood transfusion",
      short: "Surgery",
      at: [1, 2.5, 4.5],
      default: 0,
      recover: 3 * DAY,
      keep: 0.1,
      events: [
        [-0.3, "treatment", "Two large drips, blood transfusion started, operating room called"],
        [0, "treatment", "Surgery: ruptured tube removed, bleeding stopped"],
        [24, "milestone", "Walking; blood count stable"],
        [3 * DAY, "milestone", "Home; any future pregnancy gets an early scan"]
      ],
      stages: [[0, "In surgery: bleeding tube removed"], [2, "Recovering; blood being replaced"], [24, "On the ward, recovering"]]
    },
    chain: [
      { label: "Pregnancy implants in the tube", at: 0 },
      { label: "Tube stretches and bursts", at: 0, why: "The narrow tube cannot expand as the pregnancy grows" },
      { label: "Bleeding into the belly", at: 0.05, why: "Vessels in the tube wall tear open" },
      { label: "Body compensates, then fails", at: 1.5, why: "A young heart holds pressure until about a third of blood is lost" },
      { label: "Hemorrhagic shock", at: 3, why: "Too little blood left to carry oxygen" },
      { label: "Death", at: 6, why: "Bleeding continues until the circulation fails" }
    ]
  });

  S.define({
    id: "placental-abruption",
    label: "Placental abruption",
    system: "women",
    region: ["uterus", "blood"],
    patient: "31-year-old woman, 34 weeks pregnant, with high blood pressure",
    sex: "f",
    keywords: ["placental abruption", "abruption", "abruptio placentae", "bleeding in pregnancy"],
    code: ["O45.90", "Premature separation of placenta, unspecified, unspecified trimester"],
    where: "Placenta, peeling away from the wall of the womb before birth",
    mechanism: "Bleeding behind the placenta lifts it off the womb wall and cuts off the baby's oxygen. Much of the blood stays hidden behind the placenta, and the clot uses up the mother's clotting factors (DIC).",
    facts: {
      who: "Pregnant women with high blood pressure or preeclampsia, smokers, cocaine use, a car crash or fall, a previous abruption",
      onset: "Sudden, in the second half of pregnancy",
      symptoms: "Constant belly pain, a hard tender womb, vaginal bleeding that may be slight or absent, baby moving less",
      exam: "Womb hard as wood and tender between contractions; mother's pulse rising",
      test: "Continuous monitoring of the baby's heart; ultrasound often misses it, so it is a bedside diagnosis",
      sign: "Painful bleeding with a rigid womb and a failing baby heart rate tracing",
      treatment: "Emergency delivery, usually by cesarean, with blood products to correct bleeding and clotting",
      clock: "Minutes: once the baby's heart rate falls, delivery within about 20 minutes saves most babies",
      ifDelayed: "The baby dies; the mother bleeds into shock with clotting failure and kidney failure",
      mimics: "Normal labor. Little visible bleeding hides a large concealed bleed, and her pressure looks normal because it started high."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance the baby dies or is brain injured (the mother is also at risk from bleeding)" },
    baseline: { hr: 84, sbp: 126, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 96, sbp: 152, rr: 18, spo2: 98, temp: 36.9, harm: 5, stage: "Placenta starts peeling away; blood collects behind it" },
      { t: 0.25, hr: 104, sbp: 144, rr: 20, spo2: 98, temp: 36.9, harm: 15, stage: "Womb rigid; baby's oxygen supply falling" },
      { t: 0.5, hr: 112, sbp: 136, rr: 20, spo2: 98, temp: 36.9, harm: 35, stage: "Baby's heart rate slowing: baby in distress" },
      { t: 1, hr: 120, sbp: 124, rr: 22, spo2: 97, temp: 36.9, harm: 70, stage: "Baby very short of oxygen; mother bleeding" },
      { t: 2, hr: 128, sbp: 104, rr: 24, spo2: 97, temp: 36.8, harm: 96, stage: "Baby has died; clotting factors used up (DIC)" },
      { t: 6, hr: 138, sbp: 82, rr: 28, spo2: 96, temp: 36.6, harm: 100, stage: "Mother in shock, bleeding from drip sites" },
      { t: 14, hr: 146, sbp: 62, rr: 32, spo2: 92, temp: 36.2, harm: 100, stage: "Mother's kidneys failing; shock deepening" },
      { t: 20, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.8, harm: 100, stage: "Mother's circulation has stopped" }
    ],
    markers: [
      { label: "Fibrinogen", unit: "mg/dL", at: [[0, 420], [0.5, 350], [1, 280], [2, 180], [6, 110], [14, 70]], after: 350, digits: 0 },
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 11.5], [1, 10.5], [2, 9], [6, 7], [14, 5.5]], after: 9.5, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden constant belly pain; womb hard and tender"],
      [0.1, "symptom", "A little dark vaginal bleeding; baby moving less"],
      [0.2, "test", "Monitor: baby's heart rate shows repeated late dips"],
      [0.3, "test", "Ultrasound looks normal: a normal scan does not rule it out"],
      [0.5, "warning", "Baby's heart rate falls below 100 and stays there"],
      [2, "warning", "No heartbeat on the monitor: the baby has died"],
      [3, "test", "Fibrinogen low and oozing from drip sites: DIC"],
      [6, "warning", "Blood pressure under 90: hemorrhagic shock"],
      [14, "warning", "Very little urine: kidneys failing"],
      [20, "warning", "Mother dies from blood loss and clotting failure"]
    ],
    treat: {
      name: "Emergency delivery, usually by cesarean, with blood, plasma and fibrinogen to replace lost blood and clotting factors",
      short: "Delivery",
      at: [0.25, 0.75, 2],
      default: 0,
      recover: 3 * DAY,
      keep: 0.9,
      events: [
        [-0.1, "treatment", "Team called; drips placed, blood sent for crossmatch and clotting"],
        [0, "treatment", "Emergency cesarean: baby delivered to the newborn team"],
        [0.2, "treatment", "Blood, plasma and fibrinogen given for blood loss and clotting"],
        [24, "milestone", "Mother stable; blood pressure controlled"],
        [3 * DAY, "milestone", "Mother home; baby's outcome depends on oxygen lack before birth"]
      ],
      stages: [[0, "Emergency cesarean; baby delivered"], [1, "Bleeding controlled; clotting corrected"], [24, "Mother recovering on the ward"]]
    },
    chain: [
      { label: "High blood pressure damages vessels", at: 0 },
      { label: "Bleeding behind the placenta", at: 0, why: "A weakened vessel in the womb wall tears" },
      { label: "Placenta peels off the womb", at: 0.1, why: "The growing clot lifts it away" },
      { label: "Baby starved of oxygen", at: 0.3, row: 3, why: "Less placenta is attached to pass oxygen across" },
      { label: "Clotting factors used up (DIC)", at: 2, row: 3, from: 2, why: "The large clot consumes them and sets off clot breakdown" },
      { label: "Mother in shock", at: 6, why: "Hidden and visible bleeding that cannot clot" }
    ]
  });

  S.define({
    id: "eclampsia",
    label: "Eclampsia",
    system: "women",
    region: ["brain", "uterus"],
    patient: "22-year-old woman, 36 weeks into her first pregnancy, with preeclampsia",
    sex: "f",
    keywords: ["eclampsia", "preeclampsia", "pre-eclampsia", "seizure in pregnancy"],
    code: ["O15.03", "Eclampsia complicating pregnancy, third trimester"],
    where: "Brain, swollen by very high blood pressure in a pregnancy with preeclampsia",
    mechanism: "A poorly rooted placenta releases factors that damage blood vessel linings throughout the mother. Pressure soars, the brain swells and seizures follow, and the pressure can burst a vessel in the brain.",
    facts: {
      who: "Pregnant women after 20 weeks or in the days after birth, especially first pregnancies, with preeclampsia",
      onset: "Seizure can come suddenly, often after headache or visual changes",
      symptoms: "Severe headache, flashing lights, upper belly pain, then a generalized seizure",
      exam: "Very high blood pressure, brisk reflexes, swelling; protein in the urine",
      test: "Blood pressure, urine protein, platelets, liver and kidney tests; brain scan if atypical",
      sign: "A seizure in a pregnant woman with high blood pressure is eclampsia until proved otherwise",
      treatment: "Magnesium sulfate to stop and prevent seizures, rapid lowering of blood pressure, then delivery once stable",
      clock: "Minutes: systolic pressure of 160 or more needs treatment within 30 to 60 minutes to prevent stroke",
      ifDelayed: "Repeated seizures, bleeding in the brain, placental abruption, death of mother and baby",
      mimics: "Epilepsy. Treating it as an ordinary seizure skips magnesium and pressure control, which prevent stroke."
    },
    clock: { max: 4 * DAY, log: true },
    harm: { label: "Chance the mother dies or has a stroke (the baby is also starved of oxygen in seizures)" },
    baseline: { hr: 82, sbp: 128, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 118, sbp: 174, rr: 10, spo2: 88, temp: 37.2, harm: 10, stage: "First seizure: brain swollen by soaring pressure" },
      { t: 0.25, hr: 108, sbp: 178, rr: 20, spo2: 95, temp: 37.3, harm: 14, stage: "Drowsy after the seizure; pressure still very high" },
      { t: 1, hr: 124, sbp: 184, rr: 12, spo2: 86, temp: 37.6, harm: 25, stage: "Second seizure; the baby's oxygen falls again" },
      { t: 3, hr: 118, sbp: 192, rr: 24, spo2: 92, temp: 37.6, harm: 40, stage: "Seizures repeating; fluid backing into the lungs" },
      { t: 8, hr: 112, sbp: 208, rr: 26, spo2: 90, temp: 38.0, harm: 65, stage: "Bleeding in the brain (hemorrhagic stroke)" },
      { t: 16, hr: 58, sbp: 218, rr: 8, spo2: 84, temp: 38.6, harm: 88, stage: "Coma: pressure inside the skull rising" },
      { t: 24, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Baby's heart rate", unit: "bpm", at: [[0, 90], [0.25, 150], [1, 85], [3, 115], [8, 95], [16, 60], [24, 0]], after: 140, digits: 0 },
      { label: "Platelets", unit: "x10^9/L", at: [[0, 110], [3, 95], [8, 80], [16, 60]], after: 220, digits: 0 }
    ],
    events: [
      [0, "symptom", "Severe headache and flashing lights, then a generalized seizure"],
      [0.1, "test", "Blood pressure 174/112; protein in the urine"],
      [0.2, "test", "Baby's heart rate drops during the seizure, then recovers"],
      [1, "warning", "Second seizure"],
      [3, "warning", "Breathless with crackles: fluid in the lungs"],
      [8, "warning", "One side weak; brain scan shows bleeding"],
      [16, "warning", "Unresponsive, slow pulse, very high pressure: brain swelling"],
      [24, "warning", "Death from bleeding in the brain"]
    ],
    treat: {
      name: "Magnesium sulfate to stop and prevent seizures, rapid lowering of blood pressure, then delivery once the mother is stable",
      short: "Magnesium",
      at: [0.25, 2, 6],
      default: 0,
      recover: 3 * DAY,
      keep: 0.3,
      events: [
        [0, "treatment", "Airway and oxygen, magnesium sulfate by IV; seizures stop"],
        [0.25, "treatment", "IV labetalol or hydralazine brings pressure below 160/110"],
        [4, "treatment", "Delivery once stable: baby born, placenta removed"],
        [24, "milestone", "Magnesium continued for 24 hours after birth; breathing and reflexes watched"],
        [3 * DAY, "milestone", "Blood pressure settling; checks continue for weeks"]
      ],
      stages: [[0, "Seizures stopped; pressure being lowered"], [4, "Baby delivered; mother on magnesium"], [24, "Recovering; pressure settling"]]
    },
    chain: [
      { label: "Placenta poorly rooted", at: 0 },
      { label: "Vessel linings damaged", at: 0, why: "The stressed placenta releases harmful factors into the mother's blood" },
      { label: "Blood pressure soars", at: 0, why: "Damaged vessels clamp down" },
      { label: "Brain swells, seizures", at: 0, why: "Pressure overwhelms the brain's control of its own blood flow" },
      { label: "Bleeding in the brain", at: 8, why: "Very high pressure bursts a vessel" },
      { label: "Coma and death", at: 16, why: "Bleeding and swelling crush the brainstem" }
    ]
  });

  S.define({
    id: "hellp",
    label: "HELLP syndrome",
    system: "women",
    region: ["liver", "blood", "uterus"],
    patient: "33-year-old woman, 32 weeks pregnant",
    sex: "f",
    keywords: ["hellp", "hellp syndrome", "low platelets pregnancy", "liver pain pregnancy"],
    code: ["O14.23", "HELLP syndrome, third trimester"],
    where: "Liver and blood, in the third trimester of pregnancy",
    mechanism: "Preeclampsia damages small blood vessels, especially in the liver. Red cells shred as they pass (hemolysis), platelets are used up, and the swollen liver can bleed under its capsule and rupture.",
    facts: {
      who: "Pregnant women in the third trimester or just after birth, often with preeclampsia, sometimes with only mildly raised pressure",
      onset: "Over hours to a day or two",
      symptoms: "Pain under the right ribs or upper belly, nausea, vomiting, feeling unwell, headache",
      exam: "Tender upper right belly, raised blood pressure, swelling",
      test: "Platelets, liver enzymes, LDH and a blood film for broken red cells",
      sign: "Low platelets with high liver enzymes and signs of hemolysis",
      treatment: "Magnesium, blood pressure control, steroids for the baby's lungs if time allows, and delivery",
      clock: "Hours: platelets can halve within a day; delivery is the only cure",
      ifDelayed: "Liver bleeding and rupture, placental abruption, DIC, kidney failure, stroke, death",
      mimics: "Reflux, a stomach bug or gallbladder pain. She is sent home with antacids while platelets fall and the liver swells."
    },
    clock: { max: 6 * DAY, log: true },
    harm: { label: "Chance the mother dies (the baby is also at risk and is delivered early)" },
    baseline: { hr: 82, sbp: 124, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 92, sbp: 146, rr: 18, spo2: 98, temp: 36.9, harm: 3, stage: "Liver vessels damaged; red cells start to break" },
      { t: 6, hr: 98, sbp: 152, rr: 18, spo2: 98, temp: 36.9, harm: 6, stage: "Pain under the ribs; platelets falling" },
      { t: 12, hr: 104, sbp: 156, rr: 20, spo2: 98, temp: 37.0, harm: 12, stage: "Liver swelling under its capsule" },
      { t: 24, hr: 112, sbp: 158, rr: 22, spo2: 97, temp: 37.1, harm: 25, stage: "Clotting failing (DIC); kidneys strained" },
      { t: 36, hr: 124, sbp: 132, rr: 24, spo2: 96, temp: 37.0, harm: 45, stage: "Bleeding under the liver capsule" },
      { t: 42, hr: 140, sbp: 84, rr: 30, spo2: 94, temp: 36.6, harm: 80, stage: "Liver ruptures: massive bleeding into the belly" },
      { t: 46, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Platelets", unit: "x10^9/L", at: [[0, 130], [6, 100], [12, 75], [24, 45], [36, 25], [46, 15]], after: 230, digits: 0 },
      { label: "AST", unit: "U/L", at: [[0, 110], [12, 260], [24, 520], [36, 1100], [46, 2000]], after: 25, digits: 0 }
    ],
    events: [
      [0, "symptom", "Upper belly pain and nausea; she thinks it is indigestion"],
      [3, "test", "Blood pressure 148/96; protein in the urine"],
      [4, "test", "Platelets 110, AST raised, LDH high: HELLP syndrome"],
      [12, "warning", "Pain worsening under the right ribs"],
      [24, "test", "Fibrinogen low, oozing from blood draws: DIC"],
      [30, "warning", "Baby's heart rate tracing worsening"],
      [36, "test", "Ultrasound: blood collecting under the liver capsule"],
      [42, "warning", "Sudden collapse: the liver has ruptured"],
      [46, "warning", "Death from bleeding"]
    ],
    treat: {
      name: "Delivery of the baby after stabilizing the mother with magnesium, blood pressure control and platelet transfusion if needed",
      short: "Delivery",
      at: [6, 20, 34],
      default: 0,
      recover: 4 * DAY,
      keep: 0.3,
      events: [
        [-2, "treatment", "Magnesium, blood pressure control; steroids for the baby's lungs if time allows"],
        [0, "treatment", "Delivery by cesarean; platelets given beforehand"],
        [24, "test", "Platelets at their lowest, then rising"],
        [4 * DAY, "milestone", "Liver tests back toward normal; home with blood pressure checks"]
      ],
      stages: [[0, "Baby delivered; mother watched closely"], [24, "Platelets and liver recovering"], [3 * DAY, "Recovering on the ward"]]
    },
    chain: [
      { label: "Preeclampsia damages vessel linings", at: 0 },
      { label: "Red cells break, platelets used up", at: 0.5, why: "Cells snag and tear on damaged vessel walls" },
      { label: "Liver swells and is injured", at: 6, why: "Tiny clots block blood flow in the liver" },
      { label: "Clotting failure (DIC)", at: 24, why: "Platelets and clotting factors run out" },
      { label: "Bleeding under the liver capsule", at: 36, why: "A swollen liver that cannot clot bleeds into itself" },
      { label: "Rupture and death", at: 42, why: "The capsule tears and blood fills the belly" }
    ]
  });

  S.define({
    id: "amniotic-fluid-embolism",
    label: "Amniotic fluid embolism",
    system: "women",
    region: ["heart", "lungs", "blood", "uterus"],
    patient: "35-year-old woman in labor at 39 weeks",
    sex: "f",
    keywords: ["amniotic fluid embolism", "afe", "collapse in labor", "collapse in labour"],
    code: ["O88.12", "Amniotic fluid embolism in childbirth"],
    where: "Mother's lungs, heart and blood, during labor or just after birth",
    mechanism: "Amniotic fluid and fetal cells enter the mother's blood and set off a violent, allergy-like reaction. Lung vessels clamp shut, the right heart fails, oxygen plunges and clotting collapses (DIC).",
    facts: {
      who: "Women in labor, during cesarean, or within about 30 minutes of birth; rare and unpredictable",
      onset: "Sudden, within seconds to minutes",
      symptoms: "Sudden breathlessness, agitation or a sense of doom, then collapse or seizure",
      exam: "Low oxygen, very low blood pressure, then cardiac arrest; bleeding that will not clot",
      test: "A clinical diagnosis; bedside echo shows a large, failing right heart",
      sign: "Collapse with low oxygen, low blood pressure and clotting failure in labor or just after",
      treatment: "High-quality CPR, oxygen and airway, delivery within about 5 minutes of arrest, massive transfusion, right heart support",
      clock: "Minutes: delivery within 5 minutes of arrest helps CPR work for the mother and saves the baby",
      ifDelayed: "Death of mother and baby; survivors may have brain injury from lack of oxygen",
      mimics: "Clot in the lung, eclamptic seizure, a high epidural or anaphylaxis. Time on the wrong cause delays delivery and blood products."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance the mother dies (the baby is starved of oxygen at the same time)" },
    baseline: { hr: 84, sbp: 118, rr: 16, spo2: 98, temp: 36.9 },
    course: [
      { t: 0, hr: 128, sbp: 84, rr: 32, spo2: 84, temp: 37.0, harm: 20, stage: "Amniotic fluid enters the mother's blood", ecg: "tachy" },
      { t: 2 * MIN, hr: 138, sbp: 66, rr: 36, spo2: 74, temp: 37.0, harm: 35, stage: "Lung vessels clamp shut; right heart failing" },
      { t: 5 * MIN, hr: 120, sbp: 48, rr: 10, spo2: 62, temp: 37.0, harm: 55, stage: "Seizure and collapse; oxygen very low" },
      { t: 9 * MIN, hr: 40, sbp: 0, rr: 0, spo2: 0, temp: 37.0, harm: 75, stage: "Cardiac arrest: electrical activity, no pulse", ecg: "brady" },
      { t: 0.5, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.6, harm: 100, stage: "Circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Baby's heart rate", unit: "bpm", at: [[0, 140], [2 * MIN, 100], [5 * MIN, 70], [9 * MIN, 60], [0.5, 0]], after: 140, digits: 0 },
      { label: "Fibrinogen", unit: "mg/dL", at: [[0, 450], [5 * MIN, 320], [9 * MIN, 220], [0.5, 120]], after: 350, digits: 0 }
    ],
    events: [
      [0, "symptom", "Just after the waters break: sudden breathlessness and panic"],
      [1 * MIN, "test", "Oxygen saturation falls to 80 percent; blood pressure crashing"],
      [3 * MIN, "warning", "Baby's heart rate drops sharply"],
      [5 * MIN, "warning", "Seizure, then unresponsive"],
      [7 * MIN, "warning", "Bleeding from drip sites: blood will not clot"],
      [9 * MIN, "warning", "No pulse: cardiac arrest"],
      [10 * MIN, "test", "Bedside echo: right heart swollen and barely moving"],
      [0.5, "warning", "Mother and baby have died"]
    ],
    treat: {
      name: "Immediate resuscitation: oxygen, airway, CPR when there is no pulse, emergency delivery within minutes, and massive transfusion for clotting failure",
      short: "Resuscitation",
      at: [3 * MIN, 7 * MIN, 15 * MIN],
      default: 0,
      recover: 5 * DAY,
      keep: 0.5,
      ecg: "normal",
      events: [
        [0, "treatment", "Emergency team: oxygen, airway, womb pushed left, CPR if no pulse"],
        [5 * MIN, "treatment", "Emergency cesarean on the spot; baby handed to the newborn team"],
        [12 * MIN, "treatment", "Massive transfusion: blood, plasma, platelets and fibrinogen"],
        [0.5, "treatment", "Drugs to support the failing right heart; on a ventilator"],
        [2 * DAY, "milestone", "Off the ventilator; checked for brain injury"],
        [5 * DAY, "milestone", "Leaves intensive care"]
      ],
      stages: [[0, "Resuscitation under way"], [5 * MIN, "Baby delivered; fighting clotting failure"], [1, "Intensive care: heart and lungs supported"], [2 * DAY, "Recovering"]]
    },
    chain: [
      { label: "Fluid enters the mother's blood", at: 0 },
      { label: "Violent immune reaction", at: 0, why: "Fetal material sets off an allergy-like cascade" },
      { label: "Lung vessels clamp shut", at: 1 * MIN, why: "Chemicals from the reaction constrict lung arteries" },
      { label: "Right heart fails, oxygen plunges", at: 2 * MIN, why: "The right heart cannot push blood through the lungs" },
      { label: "Cardiac arrest", at: 9 * MIN, row: 4, why: "Too little blood reaches the left heart and the body" },
      { label: "Clotting collapse (DIC)", at: 7 * MIN, row: 4, from: 1, why: "The same reaction uses up clotting factors" }
    ]
  });

  S.define({
    id: "postpartum-hemorrhage",
    label: "Postpartum hemorrhage (uterine atony)",
    system: "women",
    region: ["uterus", "blood"],
    patient: "29-year-old woman, just after a long labor and vaginal birth",
    sex: "f",
    keywords: ["postpartum hemorrhage", "postpartum haemorrhage", "pph", "uterine atony", "bleeding after birth"],
    code: ["O72.1", "Other immediate postpartum hemorrhage"],
    where: "The womb, where the placenta was attached, just after birth",
    mechanism: "After birth the womb muscle must clamp down to squeeze shut the vessels where the placenta was attached. A tired, floppy womb (atony) fails to contract, so those vessels keep pouring blood.",
    facts: {
      who: "Women after a long or induced labor, a large baby, twins, too much amniotic fluid or infection in the womb",
      onset: "Within minutes to hours after birth",
      symptoms: "Heavy, steady vaginal bleeding, dizziness, faintness",
      exam: "Soft, boggy womb above the navel; heavy bleeding; pulse rises before blood pressure falls",
      test: "Measure blood loss by weighing pads and drapes; blood count and clotting tests",
      sign: "Blood loss of 1000 mL or more, or any loss with signs of shock",
      treatment: "Rub the womb, drugs to make it contract, tranexamic acid within 3 hours of birth, transfusion; balloon or surgery if still bleeding",
      clock: "Minutes: a floppy womb can lose a liter in 10 to 20 minutes",
      ifDelayed: "Hemorrhagic shock, clotting failure, loss of the womb, death",
      mimics: "Normal bleeding after birth. Loss soaks into pads and drapes, and a fit young mother keeps her pressure until about a third of her blood is gone."
    },
    clock: { max: 3 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 84, sbp: 112, rr: 16, spo2: 99, temp: 36.9 },
    course: [
      { t: 0, hr: 92, sbp: 118, rr: 18, spo2: 99, temp: 37.1, harm: 2, stage: "Womb stays soft; placental site keeps bleeding" },
      { t: 0.25, hr: 104, sbp: 114, rr: 18, spo2: 99, temp: 37.1, harm: 6, stage: "About 600 mL lost; pulse creeping up" },
      { t: 0.5, hr: 116, sbp: 104, rr: 22, spo2: 99, temp: 37.0, harm: 15, stage: "1000 mL lost: postpartum hemorrhage" },
      { t: 1, hr: 128, sbp: 88, rr: 24, spo2: 98, temp: 36.8, harm: 35, stage: "1500 mL lost: shock" },
      { t: 2, hr: 140, sbp: 68, rr: 30, spo2: 96, temp: 36.6, harm: 65, stage: "2500 mL lost: confused, clotting failing" },
      { t: 3, hr: 148, sbp: 52, rr: 34, spo2: 92, temp: 36.2, harm: 88, stage: "Severe shock; blood no longer clots" },
      { t: 4, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 35.8, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Hemoglobin", unit: "g/dL", at: [[0, 11.5], [0.5, 10.8], [1, 9.6], [2, 7.4], [3, 5.8], [4, 4.6]], after: 9, digits: 1 },
      { label: "Fibrinogen", unit: "mg/dL", at: [[0, 450], [1, 320], [2, 200], [3, 130], [4, 90]], after: 380, digits: 0 }
    ],
    events: [
      [0, "milestone", "Baby and placenta delivered after a 20-hour labor"],
      [0.1, "symptom", "Bright red bleeding keeps coming"],
      [0.25, "test", "Womb soft and boggy above the navel"],
      [0.5, "test", "Weighed pads and drapes: 1000 mL lost"],
      [1, "warning", "Pulse 128, pressure falling: hemorrhagic shock"],
      [2, "warning", "Confused and pale; blood oozing from drip sites"],
      [3, "warning", "Blood no longer clotting (fibrinogen very low)"],
      [4, "warning", "Death from blood loss"]
    ],
    treat: {
      name: "Rubbing the womb, drugs that make it contract (oxytocin and others), tranexamic acid and transfusion; balloon, embolization or surgery if bleeding continues",
      short: "Treatment",
      at: [0.25, 1, 2],
      default: 0,
      recover: 2 * DAY,
      keep: 0.15,
      events: [
        [0, "treatment", "Womb rubbed firmly; oxytocin and other contracting drugs given"],
        [0.05, "treatment", "Tranexamic acid given; bladder emptied"],
        [0.3, "treatment", "Blood transfused; fibrinogen replaced if low"],
        [0.5, "milestone", "Womb firm; bleeding controlled"],
        [2 * DAY, "milestone", "Home with iron; blood count recovering"]
      ],
      stages: [[0, "Womb rubbed; contracting drugs given"], [0.3, "Bleeding slowing; blood replaced"], [3, "Stable and watched closely"]]
    },
    chain: [
      { label: "Long labor tires the womb muscle", at: 0 },
      { label: "Womb fails to contract (atony)", at: 0, why: "Exhausted muscle cannot clamp down" },
      { label: "Placental site vessels stay open", at: 0, why: "Contraction normally squeezes them shut" },
      { label: "Heavy bleeding", at: 0.1, why: "Open vessels pour blood into the womb" },
      { label: "Clotting factors run out", at: 2, why: "Lost and diluted faster than the liver can make them" },
      { label: "Hemorrhagic shock and death", at: 3, why: "Bleeding that cannot clot drains the circulation" }
    ]
  });

  S.define({
    id: "testicular-torsion",
    label: "Testicular torsion",
    system: "women",
    region: ["testes"],
    patient: "14-year-old boy",
    sex: "m",
    keywords: ["testicular torsion", "torsion", "twisted testicle", "testis pain"],
    code: ["N44.00", "Torsion of testis, unspecified"],
    where: "Left testis, twisted on its spermatic cord",
    mechanism: "A testis that hangs loosely in its sac (bell clapper) spins and twists its cord. The veins close first and the testis swells; then the artery closes and the testis starts to die.",
    facts: {
      who: "Boys and young men, peaking around puberty; also newborns",
      onset: "Sudden, often waking from sleep or after sport",
      symptoms: "Sudden severe pain in one testis, sometimes felt in the lower belly, with nausea and vomiting",
      exam: "Testis high and lying sideways, very tender; no cremasteric reflex",
      test: "Mostly a bedside diagnosis; Doppler ultrasound only if it will not delay surgery",
      sign: "No blood flow to the testis on Doppler; twisted cord (whirlpool sign)",
      treatment: "Emergency surgery to untwist the testis and fix both testes in place",
      clock: "Hours: most testes are saved within 6 hours; few after 24 hours",
      ifDelayed: "Dead testis removed; lower fertility",
      mimics: "Epididymitis or a groin strain. Antibiotics and a wait cost the testis, and boys may report only belly pain."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of losing the testis" },
    baseline: { hr: 76, sbp: 114, rr: 16, spo2: 99, temp: 36.8 },
    course: [
      { t: 0, hr: 108, sbp: 128, rr: 20, spo2: 99, temp: 36.9, harm: 0, stage: "Testis twists; veins squeezed shut" },
      { t: 2, hr: 104, sbp: 126, rr: 18, spo2: 99, temp: 36.9, harm: 3, stage: "Testis swelling; artery flow falling" },
      { t: 6, hr: 100, sbp: 124, rr: 18, spo2: 99, temp: 37.1, harm: 12, stage: "Blood flow cut off; tissue starting to die" },
      { t: 12, hr: 98, sbp: 122, rr: 18, spo2: 99, temp: 37.3, harm: 50, stage: "About half of testes cannot be saved by now" },
      { t: 24, hr: 92, sbp: 120, rr: 16, spo2: 99, temp: 37.5, harm: 90, stage: "Most of the testis has died" },
      { t: 48, hr: 86, sbp: 118, rr: 16, spo2: 99, temp: 37.3, harm: 98, stage: "Testis dead (infarcted); pain dulling" },
      { t: 96, hr: 80, sbp: 116, rr: 16, spo2: 99, temp: 37.0, harm: 100, stage: "Dead testis shrinking" }
    ],
    markers: [
      { label: "Testis blood flow on Doppler", unit: "% of normal", at: [[0, 30], [2, 10], [6, 0]], after: 100, digits: 0 }
    ],
    events: [
      [0, "symptom", "Wakes with sudden severe pain in the left testis"],
      [0.5, "symptom", "Vomits; pain also felt low in the belly"],
      [1.5, "test", "Testis high and sideways; no cremasteric reflex"],
      [2, "test", "Urine test clear, no fever: infection unlikely"],
      [2.5, "test", "Doppler ultrasound: no blood flow to the left testis"],
      [6, "warning", "Six hours: the chance of saving the testis falling fast"],
      [12, "warning", "Scrotum red and swollen"],
      [24, "warning", "Testis largely dead"],
      [72, "milestone", "Pain fading as the dead testis shrinks"]
    ],
    treat: {
      name: "Emergency surgery to untwist the testis, check it is alive and stitch both testes in place (orchiopexy); a dead testis is removed",
      short: "Surgery",
      at: [3, 10, 24],
      default: 0,
      recover: 5 * DAY,
      keep: 0.95,
      events: [
        [-0.3, "treatment", "Pain relief; urologist takes him straight to the operating room"],
        [0, "treatment", "Surgery: cord untwisted, color checked, both testes fixed in place"],
        [24, "milestone", "Home the next day"],
        [5 * DAY, "milestone", "Follow-up: testis size checked over the coming months"]
      ],
      stages: [[0, "In surgery: testis untwisted"], [1, "Recovering; flow back if the testis survived"], [2 * DAY, "Healing at home"]]
    },
    chain: [
      { label: "Loosely anchored testis", at: 0 },
      { label: "Testis spins, cord twists", at: 0, why: "Sport, cold or a sudden movement turns it" },
      { label: "Veins blocked, testis swells", at: 0.2, why: "Low-pressure veins close first" },
      { label: "Artery blocked", at: 2, why: "Swelling and further twisting close the inflow" },
      { label: "Testis tissue dies", at: 6, why: "No oxygen reaches the sperm-making tissue" },
      { label: "Testis lost", at: 24, why: "Dead tissue cannot recover" }
    ]
  });

  S.define({
    id: "fournier-gangrene",
    label: "Fournier gangrene",
    system: "women",
    region: ["testes", "skin", "whole"],
    patient: "58-year-old man with diabetes",
    sex: "m",
    keywords: ["fournier", "fournier gangrene", "fournier's gangrene", "necrotizing fasciitis perineum", "scrotal gangrene"],
    code: ["N49.3", "Fournier gangrene"],
    where: "Skin and fat of the scrotum, perineum and groin, spreading along tissue layers",
    mechanism: "Bacteria from the bowel, urine or skin invade the layer under the skin and race along it, clotting small vessels. Tissue dies ahead of the visible redness and toxins flood the blood.",
    facts: {
      who: "Men with diabetes, obesity, heavy alcohol use or weak immunity; often after a perianal abscess or urinary problem",
      onset: "Over hours to a day or two",
      symptoms: "Severe pain and swelling of the scrotum or perineum, fever, feeling very ill",
      exam: "Pain beyond the visible redness, swelling, crackling gas under the skin, dusky or black skin, foul smell",
      test: "Mainly a clinical diagnosis; CT may show gas, but surgery should not wait for it",
      sign: "Crackling gas in the tissue and skin turning dusky or black",
      treatment: "Emergency surgery to cut away all dead tissue, broad IV antibiotics, resuscitation, repeat surgery as needed",
      clock: "Hours: the infection can spread a few centimeters an hour",
      ifDelayed: "Septic shock, loss of large areas of skin, death",
      mimics: "Cellulitis or a scrotal abscess. Antibiotics alone cannot reach dead tissue, and the skin looks deceptively mild early."
    },
    clock: { max: 28 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 80, sbp: 132, rr: 16, spo2: 97, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 136, rr: 20, spo2: 97, temp: 38.2, harm: 4, stage: "Bacteria spread under the skin of the perineum" },
      { t: 6, hr: 112, sbp: 128, rr: 22, spo2: 97, temp: 38.6, harm: 10, stage: "Pain far beyond the redness; tissue starting to die" },
      { t: 12, hr: 120, sbp: 116, rr: 24, spo2: 96, temp: 39.0, harm: 20, stage: "Gas under the skin; scrotum swollen and dusky" },
      { t: 24, hr: 132, sbp: 94, rr: 28, spo2: 94, temp: 39.3, harm: 40, stage: "Sepsis; spreading to the groin and belly wall" },
      { t: 36, hr: 142, sbp: 76, rr: 32, spo2: 91, temp: 39.0, harm: 65, stage: "Septic shock: kidneys failing" },
      { t: 48, hr: 150, sbp: 60, rr: 36, spo2: 86, temp: 38.2, harm: 88, stage: "Multiple organs failing" },
      { t: 60, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "White cells", unit: "x10^9/L", at: [[0, 16], [12, 22], [24, 28], [36, 32]], after: 9, digits: 0 },
      { label: "Glucose", unit: "mg/dL", at: [[0, 280], [12, 340], [24, 410], [48, 450]], after: 160, digits: 0 }
    ],
    events: [
      [0, "symptom", "Pain and swelling around the scrotum after days of a sore lump near the anus"],
      [4, "test", "Exam: pain spreads well beyond the red skin"],
      [8, "test", "White cells very high, sodium low, glucose high"],
      [12, "test", "Crackling under the skin of the scrotum: gas in the tissue"],
      [14, "test", "CT: gas tracking along tissue layers toward the groin"],
      [20, "warning", "Skin turning purple and black; foul discharge"],
      [30, "warning", "Blood pressure falling despite fluids"],
      [48, "warning", "Kidneys and lungs failing"],
      [60, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Emergency surgery to cut away all dead tissue, with broad IV antibiotics and resuscitation; repeat surgery until the wound is clean",
      short: "Surgery",
      at: [6, 18, 36],
      default: 0,
      recover: 21 * DAY,
      keep: 0.3,
      events: [
        [-1, "treatment", "IV fluids and broad antibiotics; straight to the operating room"],
        [0, "treatment", "Surgery: dead skin and fat cut away; testes usually spared"],
        [24, "treatment", "Second-look surgery: more dead tissue removed"],
        [3 * DAY, "milestone", "Infection controlled; wound dressings"],
        [21 * DAY, "milestone", "Skin grafts close the wounds"]
      ],
      stages: [[0, "In surgery: dead tissue removed"], [24, "Intensive care; repeat surgery"], [5 * DAY, "Wounds healing"]]
    },
    chain: [
      { label: "Bacteria enter the perineum", at: 0 },
      { label: "Spread along tissue layers", at: 2, why: "The layer under the skin has a poor blood supply to fight back" },
      { label: "Small vessels clot, tissue dies", at: 6, why: "Bacterial toxins clot the small vessels" },
      { label: "Toxins flood the blood", at: 12, why: "Dead tissue feeds the bacteria and releases poisons" },
      { label: "Septic shock", at: 30, why: "Vessels widen and leak; pressure falls" },
      { label: "Organ failure and death", at: 48, why: "Kidneys, lungs and heart starve of blood" }
    ]
  });

  S.define({
    id: "obstructed-pyelonephritis",
    label: "Obstructed infected kidney (pyonephrosis)",
    system: "women",
    region: ["kidneys", "blood"],
    patient: "52-year-old woman with a kidney stone",
    keywords: ["obstructed pyelonephritis", "infected stone", "pyonephrosis", "infected obstructed kidney", "urosepsis"],
    code: ["N13.6", "Pyonephrosis"],
    where: "Right kidney, swollen with infected urine behind a stone in the ureter",
    mechanism: "A stone blocks the ureter, so urine backs up and becomes infected. Pus under pressure in the kidney pours bacteria into the blood, and antibiotics alone cannot clear a closed space.",
    facts: {
      who: "Anyone with a kidney stone, especially people with diabetes or weak immunity",
      onset: "Over hours, often after a few days of stone pain",
      symptoms: "Flank pain, fever with shaking chills, vomiting",
      exam: "Tender at the angle between the lowest rib and the spine; fever, fast pulse",
      test: "CT of the kidneys and ureters, or ultrasound, to look for a blocked, swollen kidney",
      sign: "A stone blocking the ureter with a swollen kidney (hydronephrosis) and fever",
      treatment: "IV antibiotics plus urgent drainage of the kidney by a stent or a tube through the back (nephrostomy)",
      clock: "Hours: an infected blocked kidney needs drainage the same day",
      ifDelayed: "Septic shock, kidney destruction, death",
      mimics: "Simple kidney infection or ordinary stone pain. Antibiotics alone, without imaging, leave pus trapped behind the stone."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 76, sbp: 124, rr: 16, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 132, rr: 20, spo2: 97, temp: 38.6, harm: 3, stage: "Infected urine trapped behind the stone" },
      { t: 6, hr: 116, sbp: 122, rr: 22, spo2: 97, temp: 39.4, harm: 8, stage: "Rigors: bacteria entering the blood" },
      { t: 12, hr: 122, sbp: 104, rr: 24, spo2: 96, temp: 39.5, harm: 18, stage: "Sepsis: blood pressure falling" },
      { t: 24, hr: 132, sbp: 84, rr: 28, spo2: 94, temp: 39.2, harm: 38, stage: "Septic shock; kidney filling with pus" },
      { t: 48, hr: 142, sbp: 66, rr: 32, spo2: 90, temp: 38.6, harm: 70, stage: "Kidneys failing; lungs leaking" },
      { t: 72, hr: 148, sbp: 56, rr: 36, spo2: 86, temp: 37.8, harm: 90, stage: "Multiple organs failing" },
      { t: 84, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Circulation has stopped" }
    ],
    markers: [
      { label: "Creatinine", unit: "mg/dL", at: [[0, 1.3], [12, 1.8], [24, 2.6], [48, 3.8], [72, 5]], after: 1.0, digits: 1 },
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.6], [12, 2.8], [24, 4.6], [48, 7.5], [84, 12]], after: 1.1, digits: 1 }
    ],
    events: [
      [0, "symptom", "Three days of right-sided stone pain; now fever and shaking chills"],
      [2, "test", "Tender right flank; urine cloudy with white cells"],
      [3, "test", "CT: stone stuck in the right ureter, kidney swollen above it"],
      [6, "warning", "Shaking chills, temperature 39.4 C"],
      [12, "warning", "Blood pressure falling: sepsis"],
      [18, "test", "Blood cultures grow E. coli"],
      [24, "warning", "Septic shock; very little urine"],
      [48, "warning", "Lungs and kidneys failing"],
      [84, "warning", "Death from septic shock"]
    ],
    treat: {
      name: "Urgent drainage of the blocked kidney with a stent or a tube through the back (nephrostomy), plus IV antibiotics; the stone is removed weeks later",
      short: "Drainage",
      at: [4, 16, 36],
      default: 0,
      recover: 5 * DAY,
      keep: 0.2,
      events: [
        [-1, "treatment", "IV fluids and broad antibiotics"],
        [0, "treatment", "Tube placed into the kidney; pus drains out under pressure"],
        [12, "milestone", "Fever settling; blood pressure recovering"],
        [5 * DAY, "milestone", "Home on antibiotics; stone removed once the infection clears"]
      ],
      stages: [[0, "Kidney drained; infection under control"], [24, "Fever settling"], [3 * DAY, "On the ward, recovering"]]
    },
    chain: [
      { label: "Stone blocks the ureter", at: 0 },
      { label: "Urine backs up, kidney swells", at: 0, why: "Urine cannot drain past the stone" },
      { label: "Trapped urine infected", at: 0, why: "Bacteria multiply in still urine" },
      { label: "Bacteria pushed into the blood", at: 4, why: "Pressure forces germs from the kidney into its veins" },
      { label: "Septic shock", at: 20, why: "Vessels widen and leak; pressure falls" },
      { label: "Organ failure and death", at: 60, why: "Shock cannot be reversed while pus stays trapped" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
