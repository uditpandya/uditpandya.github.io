/*
 * Synthetic Patient Simulator: shared physiology.
 * One small circulation and gas-exchange model that every condition runs on.
 *
 * How it is used: each condition already scripts its vital signs over time. This model reads those vital signs,
 * works out what must be failing to produce them (volume, vascular tone, pump, obstruction, lung shunt), and then
 * recomputes the patient with supportive care applied: oxygen, ventilation, fluids, a vasopressor, blood.
 * With no support it returns the scripted vital signs unchanged, so nothing already published moves.
 *
 * Equations (textbook, tier T): mean pressure = output x resistance; output = rate x stroke volume; Frank-Starling
 * preload curve; alveolar gas equation; shunt equation; oxygen content = 1.34 x Hb x saturation + 0.003 x PaO2;
 * Severinghaus oxygen dissociation curve. Every constant not in those equations is a simulator setting (tier S).
 *
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Physio = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  // ---------- what is failing, by family. k = how much of the harm each kind of support can hold back (tier S) ----------
  var ARCH = {
    hemo:    { circ: "hypo", bleed: 1, phi: 0.3, k: { perf: 0.6, o2: 0.1, vent: 0 }, say: "Blood is being lost. Volume and red cells hold the pressure and carry oxygen; only stopping the bleeding fixes it." },
    hypo:    { circ: "hypo", phi: 0.3, k: { perf: 0.45, o2: 0.05, vent: 0 }, say: "The circulation is short of volume. Fluids restore filling and output." },
    dist:    { circ: "dist", phi: 0.5, k: { perf: 0.4, o2: 0.1, vent: 0.05 }, say: "Vessels have lost their tone and are leaking. Fluids refill them and a vasopressor restores tone, while the cause still has to be treated." },
    ana:     { circ: "dist", phi: 0.2, k: { perf: 0.3, o2: 0.1, vent: 0.25 }, say: "Vessels dilate and leak within minutes and the airway can swell. Support holds pressure and oxygen for a short while." },
    card:    { circ: "card", phi: 0.6, k: { perf: 0.3, o2: 0.15, vent: 0.05 }, say: "The pump is failing. A vasopressor can hold pressure, but extra fluid backs up into the lungs." },
    edema:   { circ: "card", phi: 0.65, k: { perf: 0.1, o2: 0.45, vent: 0.2 }, say: "A failing left heart is flooding the lungs. Oxygen and pressure support to the lungs help; extra fluid makes it worse." },
    arr:     { circ: "card", phi: 0.4, k: { perf: 0.15, o2: 0.05, vent: 0 }, say: "The rhythm is not producing a useful output. Support does little until the rhythm is corrected." },
    obst:    { circ: "obst", phi: 0.3, k: { perf: 0.2, o2: 0.15, vent: 0 }, say: "Blood cannot get through the chest. A little fluid and a vasopressor buy time; only relieving the obstruction fixes it." },
    lung:    { circ: "none", phi: 0.65, k: { perf: 0.05, o2: 0.5, vent: 0.2 }, say: "Blood is passing lung that is not taking up oxygen. Oxygen helps part of it; ventilation with pressure reopens some of the rest." },
    airflow: { circ: "none", phi: 0.1, hypercap: 1, k: { perf: 0, o2: 0.35, vent: 0.35 }, say: "Air cannot move through narrowed airways. Oxygen corrects the saturation; carbon dioxide rises as the patient tires." },
    airway:  { circ: "none", phi: 0, hypovent: 1, k: { perf: 0, o2: 0.15, vent: 0.7 }, say: "The upper airway is closing. A secured airway is what buys time." },
    drive:   { circ: "none", phi: 0.1, hypovent: 1, k: { perf: 0.05, o2: 0.15, vent: 0.65 }, say: "The patient is not breathing enough. Carbon dioxide climbs and oxygen falls; breathing for the patient holds both." },
    neuro:   { circ: "none", phi: 0.2, k: { perf: 0.05, o2: 0.05, vent: 0.05 }, say: "The injury is inside the skull or spine. General support changes little; the clock belongs to the lesion." },
    local:   { circ: "none", phi: 0.3, k: { perf: 0.03, o2: 0, vent: 0 }, say: "One organ has lost its blood supply. The rest of the body is stable at first, so support buys almost nothing." },
    metab:   { circ: "none", phi: 0.3, k: { perf: 0.15, o2: 0.05, vent: 0.05 }, say: "The chemistry is wrong while the heart and lungs still work. Support is a holding measure." },
    tox:     { circ: "none", phi: 0.3, k: { perf: 0.1, o2: 0.05, vent: 0.1 }, say: "A drug or exposure is acting on the cells. Support covers the organs it is affecting until it is removed or reversed." },
    co:      { circ: "none", phi: 0.3, o2direct: 1, k: { perf: 0, o2: 0.6, vent: 0 }, say: "Carbon monoxide occupies hemoglobin, so the pulse oximeter reads falsely normal. High-flow oxygen displaces it." },
    heme:    { circ: "none", phi: 0.4, k: { perf: 0.1, o2: 0.15, vent: 0 }, say: "The blood itself is the problem. Support helps the organs it is starving." },
    htn:     { circ: "htn", phi: 0.3, presharm: 1, k: { perf: 0, o2: 0.05, vent: 0 }, say: "Pressure is too high for the vessel wall or the brain. Raising it further does harm." },
    duct:    { circ: "obst", phi: 0.3, o2harm: 1, k: { perf: 0.2, o2: 0, vent: 0.05 }, say: "The lower body is fed through a fetal vessel that is closing. Extra oxygen speeds its closure, so oxygen is used sparingly here." }
  };

  // ---------- the injured cell, by tissue ----------
  var CELLS = {
    cardio:   { name: "Heart muscle cell", shape: "long", leak: "troponin" },
    neuron:   { name: "Neuron", shape: "neuron", leak: null },
    alveolar: { name: "Alveolar lining cell", shape: "flat", leak: null },
    hepato:   { name: "Liver cell", shape: "round", leak: "ALT and AST" },
    tubule:   { name: "Kidney tubule cell", shape: "round", leak: null },
    entero:   { name: "Gut lining cell", shape: "round", leak: "lactate" },
    endo:     { name: "Vessel lining cell", shape: "flat", leak: null },
    myo:      { name: "Skeletal muscle cell", shape: "long", leak: "creatine kinase" },
    smooth:   { name: "Smooth muscle cell", shape: "long", leak: null },
    epi:      { name: "Mucosal lining cell", shape: "round", leak: null },
    fibro:    { name: "Connective tissue cell", shape: "long", leak: null },
    rbc:      { name: "Red blood cell", shape: "disc", leak: "LDH" },
    kerat:    { name: "Skin cell (keratinocyte)", shape: "round", leak: null },
    germ:     { name: "Testis germ cell", shape: "round", leak: null },
    acinar:   { name: "Pancreatic acinar cell", shape: "round", leak: "lipase" },
    troph:    { name: "Placental cell", shape: "round", leak: null },
    mast:     { name: "Mast cell", shape: "round", leak: "tryptase" }
  };

  // ---------- every condition: family, injured cell ----------
  var MAP = {
    lad: "card cardio", mvp: "card cardio", intussusception: "local entero", midgut: "local entero", sigmoid: "local entero",
    "aortic-dissection": "htn smooth", "pulmonary-embolism": "obst cardio", "cardiac-tamponade": "obst cardio", "ruptured-aaa": "hemo smooth",
    "ventricular-tachycardia": "arr cardio", takotsubo: "card cardio", "rv-infarction": "obst cardio", myocarditis: "card cardio",
    "acute-limb-ischemia": "local myo", "complete-heart-block": "arr cardio", scad: "card cardio", "papillary-muscle-rupture": "edema cardio",
    "tension-pneumothorax": "obst alveolar", "status-asthmaticus": "airflow smooth", "acute-heart-failure": "edema alveolar",
    "copd-exacerbation": "airflow smooth", ards: "lung alveolar", "massive-hemoptysis": "lung alveolar", "severe-pneumonia": "lung alveolar",
    "ace-angioedema": "airway endo", "ludwigs-angina": "airway epi", "ischemic-stroke": "neuro neuron", "intracerebral-hemorrhage": "neuro neuron",
    "subarachnoid-hemorrhage": "neuro neuron", "bacterial-meningitis": "dist neuron", "epidural-hematoma": "neuro neuron", "subdural-hematoma": "neuro neuron",
    "status-epilepticus": "drive neuron", "basilar-artery-occlusion": "neuro neuron", "hsv-encephalitis": "neuro neuron", "cerebral-venous-thrombosis": "neuro neuron",
    "myasthenic-crisis": "drive myo", "guillain-barre": "drive neuron", "mesenteric-ischemia": "local entero", "severe-acute-pancreatitis": "dist acinar",
    "perforated-ulcer": "dist entero", "ascending-cholangitis": "dist hepato", boerhaave: "dist epi", "variceal-bleed": "hemo endo", "ulcer-bleed": "hemo entero",
    "toxic-megacolon": "dist entero", "strangulated-hernia": "local entero", "perforated-appendicitis": "dist entero", sbp: "dist endo",
    "septic-shock": "dist endo", "necrotizing-fasciitis": "dist fibro", meningococcemia: "dist endo", "toxic-shock": "dist endo", "severe-malaria": "heme rbc",
    "infective-endocarditis": "card endo", ten: "hypo kerat", tetanus: "drive neuron", "spinal-epidural-abscess": "local neuron", anaphylaxis: "ana mast",
    dka: "hypo hepato", hhs: "hypo neuron", "thyroid-storm": "metab cardio", "myxedema-coma": "drive neuron", "adrenal-crisis": "dist smooth",
    hyperkalemia: "arr cardio", "severe-hyponatremia": "neuro neuron", "pheochromocytoma-crisis": "htn cardio", rhabdomyolysis: "hypo myo",
    "severe-hypoglycemia": "metab neuron", "acetaminophen-overdose": "tox hepato", "salicylate-overdose": "tox neuron", "serotonin-syndrome": "tox myo",
    nms: "tox myo", "carbon-monoxide": "co neuron", "opioid-overdose": "drive neuron", "tca-overdose": "arr cardio", organophosphate: "drive myo",
    "ccb-overdose": "card smooth", methanol: "tox neuron", "heat-stroke": "tox myo", "accidental-hypothermia": "arr cardio",
    "ruptured-ectopic": "hemo endo", "placental-abruption": "hemo troph", eclampsia: "htn endo", hellp: "htn hepato", "amniotic-fluid-embolism": "obst endo",
    "postpartum-hemorrhage": "hemo smooth", "testicular-torsion": "local germ", "fournier-gangrene": "dist fibro", "obstructed-pyelonephritis": "dist tubule",
    epiglottitis: "airway epi", "foreign-body-aspiration": "airway epi", kawasaki: "local endo", "mis-c": "dist cardio", "neonatal-sepsis": "dist endo",
    "ductal-dependent-heart": "duct cardio", nec: "dist entero", "infant-botulism": "drive myo", ttp: "heme endo", "tumor-lysis": "metab tubule",
    "sickle-acute-chest": "lung rbc", "neutropenic-sepsis": "dist endo", "malignant-cord-compression": "local neuron"
  };
  // Conditions whose family physics fit but whose family wording does not: their own one-line account, and the cause named in the Cell view.
  var OWN = {
    "abdominal-compartment": ["Pressure in the belly is squeezing the veins that return blood to the heart. A little fluid and a vasopressor buy time; only releasing the pressure fixes it.", "pressure in the belly that blocks blood flow"],
    "shoulder-dystocia": ["The mother's circulation is stable. The danger is to the baby, whose chest and cord are compressed, so support for the mother buys nothing.", "a compressed cord and chest"],
    "cord-prolapse": ["The mother's circulation is stable. The danger is to the baby, whose cord is being squeezed, so support for the mother buys nothing.", "a compressed umbilical cord"],
    "tet-spell": ["Blue blood is bypassing the lungs through a hole in the heart. Oxygen helps a little; raising the resistance of the body's vessels pushes blood back toward the lungs.", "blood that bypasses the lungs"],
    "spinal-epidural-abscess": ["A collection of pus is pressing on the spinal cord. The rest of the body is stable at first, so support buys almost nothing; only relieving the pressure does.", "pressure on the spinal cord"],
    "malignant-cord-compression": ["A tumour is pressing on the spinal cord. The rest of the body is stable, so support buys almost nothing; only relieving the pressure does.", "pressure on the spinal cord"],
    "cauda-equina": ["A slipped disc is pressing on the nerve roots at the base of the spine. The rest of the body is stable, so support buys nothing; only relieving the pressure does.", "pressure on the nerve roots"],
    "angle-closure-glaucoma": ["Pressure inside one eye is cutting off the blood supply to its optic nerve. The rest of the body is stable, so support buys nothing.", "pressure inside the eye"],
    kawasaki: ["Inflamed arteries, above all those of the heart, are the problem. The circulation is stable at first, so support buys almost nothing.", "inflammation of the artery wall"],
    "hsv-encephalitis": [null, "a virus infecting brain cells"],
    "tb-meningitis": [null, "infection around the brain and rising pressure in the skull"],
    "cryptococcal-meningitis": [null, "infection around the brain and rising pressure in the skull"],
    "brain-abscess": [null, "a pocket of infection pressing on the brain"],
    "severe-hyponatremia": [null, "water moving into brain cells"],
    hace: [null, "low oxygen and swelling inside the skull"],
    "adrenal-crisis": [null, "missing cortisol, without which vessels lose their tone"],
    "pituitary-apoplexy": [null, "missing cortisol, without which vessels lose their tone"],
    "neurogenic-shock": [null, "a spinal cord injury that cuts the nerves keeping vessels tight"],
    methemoglobinemia: [null, "hemoglobin that cannot carry oxygen"],
    "itp-bleed": [null, "too few platelets to seal leaking vessels"],
    "apl-dic": [null, "clotting factors used up, so small vessels both clot and bleed"],
    "thyroid-storm": [null, "too much thyroid hormone driving every cell"],
    wernicke: [null, "a missing vitamin that cells need to burn glucose"],
    "hepatic-encephalopathy": [null, "ammonia the liver has not cleared"],
    "urea-cycle-crisis": [null, "ammonia that cannot be turned into urea"],
    "metformin-lactic-acidosis": [null, "a drug level high enough to stop cells burning lactate"],
    "crush-syndrome": [null, "crushed muscle releasing potassium, acid and muscle protein"],
    "electrical-injury": [null, "current heating muscle from within"],
    "heat-stroke": [null, "heat the body can no longer shed"],
    "alcohol-withdrawal": [null, "a brain left overexcited once alcohol is gone"],
    "button-battery": [null, "alkali made where the battery's current meets moist tissue"],
    "blocked-tracheostomy": ["The breathing tube in the neck is blocked. Oxygen above it does not reach the lungs; only clearing or changing the tube does.", "a plugged tube that no air can pass"],
    "prosthetic-valve-thrombosis": ["A clot is jamming a replacement heart valve, so blood backs up into the lungs. Oxygen and pressure support to the lungs help; extra fluid makes it worse.", "a clot that stops a replacement valve opening"],
    "aortic-stenosis-crisis": ["The heart cannot push enough blood through a narrowed valve. A vasopressor can hold pressure, but extra fluid backs up into the lungs.", "a narrowed valve the heart can no longer push blood through"],
    "alcoholic-hepatitis": ["The liver is inflamed and failing after heavy drinking. Support covers the organs it is affecting while the liver is given the chance to recover.", "liver cells inflamed and killed by alcohol"],
    "orbital-cellulitis": ["Infection behind the eye is pressing on the eye and its nerve. The rest of the body is stable at first, so support buys almost nothing.", "infection and pressure behind the eye"],
    frostbite: ["The frozen part has lost its blood supply. The rest of the body is stable once it is warm, so support buys almost nothing.", "ice crystals and clots in the small vessels"],
    "urinary-retention": ["Urine cannot leave, and the pressure is backing up to both kidneys. The rest of the body is stable at first, so support buys almost nothing; only draining the bladder does.", "pressure backing up from a bladder that cannot empty"],
    "acute-porphyria": ["Nerves are being poisoned, and late in an attack the breathing muscles weaken. Breathing for the patient then holds oxygen and carbon dioxide.", "by-products of heme production that poison nerves"],
    "hydrofluoric-acid": ["Falling calcium threatens the heart's rhythm. Support does little until the calcium is replaced.", "fluoride binding the calcium that cells and the heart need"],
    "neonatal-hsv": ["A virus is destroying brain and liver tissue. General support changes little; the clock belongs to the infection.", "a virus multiplying in brain and liver cells"],
    "severe-hypernatremia": ["The body is short of water. Fluids restore the circulation, but the missing water has to go back slowly.", "water leaving brain cells for concentrated blood"],
    "carcinoid-crisis": ["Hormones from the tumour have dilated the vessels. Fluids help; the usual vasopressors may not until the hormone release is blocked.", "a surge of tumour hormones acting on vessels and airways"],
    "nmda-encephalitis": ["Antibodies are disrupting the brain's control of breathing and the circulation. Breathing for the patient holds oxygen and carbon dioxide while the cause is treated.", "antibodies blocking a receptor on brain cells"],
    "severe-neonatal-jaundice": [null, "bilirubin crossing into the brain"],
    "paraquat-poisoning": [null, "a poison that turns oxygen against lung cells"],
    aflp: [null, "liver cells filled with fat and unable to work"],
    "g6pd-hemolysis": [null, "red cells bursting in the circulation"],
    "aplastic-crisis": [null, "a marrow that has stopped making red cells"],
    "infant-pertussis": [null, "a toxin that leaves the airway unable to clear itself"],
    "smoke-inhalation": [null, "heat and smoke that swell the airway lining"],
    "cytokine-release": [null, "a flood of inflammatory signals from activated immune cells"],
    "transverse-myelitis": [null, "inflammation across the spinal cord"],
    "fulminant-iih": [null, "pressure in the skull squeezing the optic nerves"],
    rcvs: [null, "brain arteries clamping down in spasm"],
    "gastric-volvulus": [null, "a twisted stomach that has cut off its own blood supply"],
    "hypermagnesemia": [null, "magnesium blocking the signal from nerve to muscle"]
  };
  function profile(id) {
    var p = (MAP[id] || "metab epi").split(" "), a = ARCH[p[0]] || ARCH.metab, c = CELLS[p[1]] || CELLS.epi, own = OWN[id] || [];
    return { id: id, arch: p[0], circ: a.circ, bleed: !!a.bleed, phi: a.phi, hypovent: !!a.hypovent, hypercap: !!a.hypercap, o2direct: !!a.o2direct, o2harm: !!a.o2harm, presharm: !!a.presharm, k: a.k, say: own[0] || a.say, cause: own[1] || null, cell: c, cellKey: p[1] };
  }

  // ---------- the patient's size, from the one-line description (tier S) ----------
  function patient(text) {
    var m = /(\d+)[- ](year|month|week|day)/i.exec(text || ""), yrs = 40;
    if (m) yrs = +m[1] / ({ year: 1, month: 12, week: 52, day: 365 })[m[2].toLowerCase()];
    else if (/newborn|neonate/i.test(text || "")) yrs = 0.01;
    var kg = yrs >= 16 ? 70 : (yrs >= 11 ? 3 * yrs + 7 : (yrs >= 1 ? 2 * yrs + 8 : 3.5 + 7 * yrs));
    var perKg = yrs >= 16 ? 0.072 : (yrs >= 1 ? 0.11 : (yrs >= 0.1 ? 0.16 : 0.2));
    return { years: yrs, kg: kg, co: kg * perKg, hb: yrs < 0.1 ? 16 : 14 };
  }
  // ---------- a changed patient: the same person with failing kidneys or liver, anemia, or little reserve (tier S) ----------
  // kidney and liver: 0 normal, 1 reduced, 2 failed. anemia: hemoglobin at 8 g/dL in an adult. low: frail or already ill.
  var TYPICAL = { kidney: 0, liver: 0, anemia: 0, low: 0 };
  function vary(pt, v) {
    v = v || TYPICAL;
    return { years: pt.years, kg: pt.kg, co: pt.co, hb: v.anemia ? pt.hb * 8 / 14 : pt.hb, hbRef: pt.hb, kidney: v.kidney || 0, liver: v.liver || 0, low: v.low ? 1 : 0,
      changed: !!(v.kidney || v.liver || v.anemia || v.low) };
  }

  // ---------- small pieces of standard physiology ----------
  function sat(po2) { return po2 <= 0 ? 0 : 1 / (1 + 23400 / (po2 * po2 * po2 + 150 * po2)); }          // Severinghaus 1979
  function po2For(s) { var lo = 5, hi = 700, i, mid; s = clamp(s, 0.2, 0.998); for (i = 0; i < 40; i++) { mid = (lo + hi) / 2; if (sat(mid) < s) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  function preload(V) { return V <= 1 ? Math.pow(Math.max(V, 0), 1.5) : 1 + 0.25 * (1 - Math.exp(-(V - 1) / 0.15)); }   // Frank-Starling, flattening when full
  function volFor(P) { return P >= 1 ? 1 : Math.pow(Math.max(P, 0), 2 / 3); }
  function mapOf(sbp) { return sbp > 0 ? 0.675 * sbp + 12 : 0; }
  function sbpOf(map) { return map > 12 ? (map - 12) / 0.675 : 0; }
  var FIO2 = [0.21, 0.35, 0.75];
  function noSupportEarly(sup) { return !sup.o2 && !sup.vent && !sup.fluid && !sup.press && !sup.blood; }
  var NONE = { o2: 0, vent: 0, fluid: 0, press: 0, blood: 0 };

  function co2From(markers) {
    var v = null;
    (markers || []).forEach(function (k) { if (/CO2/i.test(k.label)) { var n = parseFloat(String(k.value).replace(/[^\d.]/g, "")); if (isFinite(n) && n > 8 && n < 160) v = n; } });
    return v;
  }

  /*
   * compute(profile, patient, scripted state, reference vitals, support)
   * Returns the patient as the monitor would show them with that support, the inferred physiology, and how fast
   * the disease clock runs (1 = scripted speed; below 1 = support is buying time; above 1 = support is doing harm).
   */
  function compute(pf, pt, s, ref, sup, opts) {
    sup = sup || NONE; opts = opts || {};
    var v = s.vitals || {}, hr = v.hr == null ? ref.hr : v.hr, sbp = v.sbp == null ? ref.sbp : v.sbp, rr = v.rr == null ? (ref.rr || 16) : v.rr;
    var rrRef = ref.rr || 16, hrRef = ref.hr || 80, temp = v.temp == null ? 37 : v.temp;
    var S0 = clamp((v.spo2 == null ? 98 : v.spo2) / 100, 0, 0.995), mapRef = mapOf(ref.sbp || 120), map0 = mapOf(sbp);
    var out = { fio2: sup.vent ? Math.max(0.6, FIO2[sup.o2]) : FIO2[sup.o2], arrest: !(hr > 0) || !(sbp > 0) };
    if (out.arrest) {
      out.hr = hr || 0; out.sbp = 0; out.map = 0; out.rr = sup.vent ? 16 : rr; out.spo2 = Math.round(S0 * 100); out.co = 0; out.tone = 100; out.vol = 100; out.pump = 0; out.shunt = 0;
      out.pao2 = 0; out.paco2 = 0; out.do2 = 0; out.speed = 1; out.burden = 0; out.d0 = { o2: 1, perf: 1, vent: 0 }; out.d1 = out.d0; out.relief = { o2: 0, perf: 0, vent: 0 }; return out;
    }
    // --- circulation: solve the one unknown that explains the scripted pressure ---
    var svBase = pt.co / hrRef, fill = 1 - 0.5 * clamp((hr / hrRef - 1.6) / 1.0, 0, 1);
    var sev = clamp((mapRef - map0) / (0.5 * mapRef), 0, 1);
    var G = map0 * pt.co / (mapRef * hr * svBase * fill);          // the product preload x pump x passage x tone that the pressure implies
    var V = 1, C = 1, O = 1, R = 1, x;
    if (pf.circ === "hypo") { R = 1 + 0.5 * sev; x = G / R; if (x > 1) { V = 1; R = G; } else V = volFor(x); }
    else if (pf.circ === "dist") { V = 1 - 0.12 * sev; C = 1 - 0.15 * sev; R = G / (preload(V) * C); }
    else if (pf.circ === "card") { V = 1.05; R = 1 + 0.4 * sev; C = G / (preload(V) * R); if (C > 1.2) { R = R * C / 1.2; C = 1.2; } }
    else if (pf.circ === "obst") { R = 1 + 0.4 * sev; O = G / R; if (O > 1) { R = G; O = 1; } }
    else R = G;
    var co0 = hr * svBase * fill * preload(V) * C * O;
    // --- support acts on those quantities ---
    // Salt water mostly leaves the circulation, so it adds less volume than blood. A vasopressor adds tone and a little pump.
    var bloodVol = pf.bleed ? 0.12 : 0.05, added = 0.05 * sup.fluid + bloodVol * sup.blood, V1 = V + added, R1 = R * (1 + 0.15 * sup.press), C1 = C * (1 + 0.05 * sup.press);
    var cap = pf.circ === "card" ? Math.max(preload(V), 1.07) : (pf.circ === "obst" ? 1.13 : 9), P1 = Math.min(preload(V1), cap);
    var co1 = hr * svBase * fill * P1 * C1 * O, map1 = co1 * R1 * mapRef / pt.co, hr1 = hr;
    if (map0 < mapRef && hr > hrRef && map1 > map0) {              // pressure restored, so the reflex fast rate eases
      hr1 = hr - 0.5 * (hr - hrRef) * clamp((map1 - map0) / (mapRef - map0), 0, 1);
      var fill1 = 1 - 0.5 * clamp((hr1 / hrRef - 1.6) / 1.0, 0, 1), sv1 = svBase * fill1 * P1 * C1 * O * (1 + 0.25 * (hr - hr1) / hr);   // slower rate, longer filling
      co1 = hr1 * sv1; map1 = co1 * R1 * mapRef / pt.co;
    }
    // Reflexes buffer pressure: the nearer the patient already is to normal, the less a push on volume or tone moves it.
    if (map1 !== map0) { map1 = map0 + (map1 - map0) * clamp((1.1 * mapRef - map0) / (0.5 * mapRef), 0.25, 1); R1 = map1 * pt.co / (Math.max(co1, 0.05) * mapRef); }
    var tol = function (c) { return 1.0 + 0.25 * Math.min(1, c) - (pf.circ === "card" ? 0.12 : 0); };       // an obstructed circuit does not flood the lungs; a weak left heart does
    var cong = Math.max(0, V1 - tol(C1, O)) - Math.max(0, V - tol(C, O));               // fluid the heart cannot move on backs up into the lungs
    var b0 = pf.bleed ? V : 1, hb1 = pt.hb * (b0 + bloodVol * sup.blood) / (b0 + added);    // salt water dilutes; blood does not
    // --- gas exchange: how much blood must be bypassing working lung to explain the scripted saturation ---
    var scripted = co2From(s.markers), bad = opts.bad || 0, pco0;
    if (scripted != null) pco0 = scripted;
    else if (!(rr > 0)) pco0 = 110;
    else if (pf.hypovent) pco0 = rr < rrRef ? clamp(40 * Math.pow(rrRef / Math.max(rr, 2), 0.8), 40, 120) : clamp(40 * Math.pow(rrRef / rr, 0.4), 28, 40);
    else if (pf.hypercap) pco0 = clamp(40 * Math.pow(rrRef / rr, 0.3) + 45 * Math.max(0, bad - 0.45) / 0.55, 30, 100);
    else pco0 = clamp(40 * Math.pow(rrRef / rr, 0.45), 22, 45);
    var vo2 = 3.5 * pt.kg * (1 + 0.1 * clamp(temp - 37, -4, 4));
    function avd(co, hb, S) { return Math.min(vo2 / (Math.max(co, 0.05) * 10), 0.72 * 1.34 * hb * S); }
    var pA0 = Math.max(30, 0.21 * 713 - pco0 / 0.8), cc0 = 1.34 * pt.hb * sat(pA0) + 0.003 * pA0, pa0 = po2For(S0), ca0 = 1.34 * pt.hb * S0 + 0.003 * pa0;
    var q0 = Math.max(0, (cc0 - ca0) / avd(co0, pt.hb, S0)), A0 = q0 / (1 + q0), As = pf.phi * A0, Av = (1 - pf.phi) * A0;
    var fio2 = out.fio2, pco1 = sup.vent ? (pf.hypovent || pf.hypercap ? 45 : 40) : pco0;
    var A1 = clamp(As * (sup.vent ? 0.65 : 1) + Av * Math.pow(0.21 / fio2, 1.5) + Math.min(0.4, Math.max(-0.1, cong * 1.2)), 0, 0.9);
    var pA1 = Math.max(30, fio2 * 713 - pco1 / 0.8), cc1 = 1.34 * hb1 * sat(pA1) + 0.003 * pA1, S1 = S0, i, ca1;
    for (i = 0; i < 4; i++) { ca1 = cc1 - (A1 / (1 - A1)) * avd(co1, hb1, S1); S1 = clamp((ca1 - 0.003 * po2For(S1)) / (1.34 * hb1), 0.2, 0.998); }
    var noSupport = !sup.o2 && !sup.vent && !sup.fluid && !sup.press && !sup.blood;
    if (noSupport) { S1 = S0; map1 = map0; co1 = co0; hr1 = hr; }                         // exact by construction; avoids rounding drift
    var pa1 = S1 < 0.985 ? po2For(S1) : Math.max(po2For(0.985), pA1 * (1 - 2.2 * A1));
    var hbRef = pt.hbRef || pt.hb, do2ref = pt.co * (1.34 * hbRef * 0.98) * 10, do2 = co1 * (1.34 * hb1 * S1 + 0.003 * pa1) * 10, do20 = co0 * ca0 * 10;
    // --- how far each vital function is from safe, without and with support ---
    function dO2(S) { return clamp((0.94 - S) / 0.24, 0, 1); }
    function dPerf(map, f) { return Math.max(clamp((0.86 * mapRef - map) / (0.42 * mapRef), 0, 1), clamp((0.75 - f) / 0.5, 0, 1)); }
    function dVent(p) { return clamp((p - 50) / 40, 0, 1); }
    var d0 = { o2: dO2(S0), perf: dPerf(map0, do20 / do2ref), vent: dVent(pco0) }, d1 = { o2: dO2(S1), perf: dPerf(map1, do2 / do2ref), vent: dVent(pco1) };
    function rel(a, b) { return Math.abs(a - b) < 0.01 ? 0 : (a - b) / Math.max(a, 0.25); }      // a small deficit relieved is a small gain
    // A changed patient starts further from safe than the typical one. That extra shortfall, weighted by how much this condition
    // depends on flow, runs the disease clock faster; little reserve adds a flat 15%. Zero for the typical patient.
    var dTyp = dPerf(map0, co0 * (1.34 * hbRef * S0 + 0.003 * pa0) * 10 / do2ref), burden = Math.min(0.5, Math.max(0, d0.perf - dTyp) * (0.15 + pf.k.perf) + (pt.low ? 0.15 : 0));
    var relief = { o2: rel(d0.o2, d1.o2), perf: rel(d0.perf, d1.perf), vent: rel(d0.vent, d1.vent) }, speed = 1 + burden;
    if (!noSupport) {
      speed -= pf.k.perf * relief.perf + pf.k.vent * relief.vent + (pf.o2direct ? pf.k.o2 * (fio2 - 0.21) / 0.79 : pf.k.o2 * relief.o2);
      if (pf.o2harm) speed += 0.25 * (fio2 - 0.21) / 0.54;
      if (pf.presharm) speed += 0.3 * sup.press;
      if (!pf.bleed && sup.blood && pf.arch !== "heme" && pf.id !== "sickle-acute-chest" && !(pt.hb < 0.75 * hbRef)) speed += 0.05;      // blood given without a reason carries its own risk
      if (map1 > 1.45 * mapRef) speed += 0.2;
    }
    out.hr = Math.round(hr1); out.map = Math.round(map1); out.sbp = Math.round(noSupport ? sbp : sbpOf(map1)); out.rr = sup.vent ? 16 : rr;
    out.spo2 = Math.round(S1 * 100); out.co = co1; out.coRef = pt.co; out.tone = Math.round(R1 * 100); out.vol = Math.round(V1 * 100); out.pump = Math.round(C1 * O * 100);
    out.shunt = Math.round(A1 * 100); out.pao2 = Math.round(pa1); out.paco2 = Math.round(pco1); out.do2 = Math.round(100 * do2 / do2ref); out.hb = hb1;
    out.d0 = d0; out.d1 = d1; out.relief = relief; out.speed = clamp(speed, 0.15, 1.8); out.cong = cong; out.burden = burden;
    return out;
  }

  var SUPPORTS = [
    { key: "o2", label: "Oxygen", levels: ["Air", "Nasal", "Mask"], says: ["Oxygen stopped", "Oxygen by nasal prongs", "High-flow oxygen by mask"] },
    { key: "vent", label: "Breathing", levels: ["Own", "Vent"], says: ["Breathing support stopped", "Airway secured and breathing supported"] },
    { key: "fluid", label: "Fluids", levels: ["Off", "Steady", "Fast"], says: ["Fluids stopped", "Steady IV fluids running", "Fast IV fluids running"] },
    { key: "press", label: "Pressor", levels: ["Off", "Low", "High"], says: ["Vasopressor stopped", "Low-dose vasopressor running", "High-dose vasopressor running"] },
    { key: "blood", label: "Blood", levels: ["Off", "On"], says: ["Transfusion stopped", "Blood transfusion running"] }
  ];

  return { compute: compute, profile: profile, patient: patient, vary: vary, TYPICAL: TYPICAL, sat: sat, po2For: po2For, preload: preload, ARCH: ARCH, CELLS: CELLS, MAP: MAP, OWN: OWN, SUPPORTS: SUPPORTS, NONE: NONE };
});
