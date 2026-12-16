/*
 * Drugs as objects: what each drug in a condition's treatment acts on, how fast it starts, how long it lasts,
 * what clears it, and what to watch for, with a one-compartment level curve that stretches when the kidneys or liver fail.
 * Values are typical adult figures rounded for teaching (tier S settings), shown as a share of the peak level.
 * They are not doses and not dosing guidance. Not medical advice.
 *
 * Row: [id, name, pattern found in the treatment text, "dose" | "infusion", hours to full effect, half-life in hours,
 *       share cleared by the kidneys, share cleared by the liver, cleared by (words), acts on, watch for, note?]
 *
 * KIND says what the drug does to the problem: "hold" (works only while it is in the body), "fix" (removes or reverses the
 * cause, so the benefit stays) or "course" (clears the cause over days of repeated doses). DUR is the half-life of the effect
 * where that is known to outlast the level. LEAD lists the conditions whose treatment is led by a drug that only holds the
 * problem, and whose cause reliably outlasts one dose: there the effect curve can steer the course (see LibEngine.wear).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(); else root.Drugs = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var ROWS = [
    ["epinephrine", "Adrenaline (epinephrine)", "adrenaline|epinephrine", "dose", 0.08, 0.05, 0, 0, "blood and tissue enzymes", "Tightens widened, leaky vessels, opens the airways and strengthens the heartbeat.", "Racing pulse, tremor and high pressure. The effect fades in 10 to 20 minutes, so a second dose is often needed."],
    ["norepinephrine", "Vasopressor (norepinephrine)", "pressor|norepinephrine|noradrenaline", "infusion", 0.03, 0.04, 0, 0, "blood and tissue enzymes", "Tightens blood vessels to raise pressure, with a small boost to the heart.", "Too much starves the fingers, gut and kidneys of flow. It works only while the infusion runs."],
    ["insulin", "Insulin", "insulin", "infusion", 0.25, 0.39, 0.3, 0.6, "liver and kidneys", "Moves sugar and potassium from the blood into cells and switches off ketone production.", "Low sugar and low potassium. Potassium is checked before it starts and replaced as it falls."],
    ["heparin", "Heparin", "heparin", "infusion", 0.05, 1.5, 0.1, 0.5, "vessel lining and liver", "Boosts the body's own clot inhibitor so clots stop growing. It does not dissolve them.", "Bleeding, and a falling platelet count after five to ten days. Protamine reverses it within minutes."],
    ["alteplase", "Clot-dissolving drug (alteplase)", "clot-busting|clot-dissolving|thromboly|alteplase|tenecteplase", "dose", 0.1, 0.08, 0, 0.9, "liver", "Switches on the enzyme that dissolves fibrin, breaking the clot down.", "Bleeding, above all in the brain.", "The drug is gone in minutes, but the clotting system stays weakened for hours."],
    ["aspirin", "Aspirin", "aspirin", "dose", 0.4, 0.3, 0.1, 0.8, "liver", "Permanently switches off an enzyme in platelets so they stop clumping.", "Bleeding and stomach irritation.", "The drug is cleared within hours, but each platelet stays switched off for its 7 to 10 day life."],
    ["naloxone", "Naloxone", "naloxone", "dose", 0.03, 1.1, 0, 0.9, "liver", "Pushes opioids off their receptor, restoring breathing.", "It wears off before most opioids do, so breathing can fail again. Sudden withdrawal if given too fast."],
    ["adenosine", "Adenosine", "adenosine", "dose", 0.005, 0.003, 0, 0, "red cells, vessel lining", "Blocks conduction through the heart's junction for a few seconds, breaking the short circuit.", "A few seconds of chest tightness, flushing and a pause in the heartbeat. It is pushed fast because it is gone in seconds."],
    ["magnesium", "Magnesium", "magnesium", "dose", 0.05, 4, 1, 0, "kidneys", "Steadies the electrical recovery of heart muscle, relaxes airway and vessel muscle, and raises the seizure threshold.", "Lost reflexes, slow breathing and low pressure as the level climbs. Calcium counters it."],
    ["labetalol", "IV blood pressure drug (labetalol)", "nicardipine|labetalol|iv drip to lower|lower heart rate and pressure|pressure by about a quarter", "dose", 0.1, 5.5, 0.05, 0.9, "liver", "Blocks adrenaline's effect on the heart and vessels, lowering pressure in a controlled way.", "Pressure falling too far or too fast, a slow pulse, wheeze."],
    ["betablocker", "Beta blocker", "beta blocker", "dose", 0.1, 4, 0.05, 0.9, "liver", "Blocks adrenaline's drive to the heart, slowing the rate and easing its workload.", "Slow pulse, low pressure, wheeze. It is avoided in cocaine toxicity and in a failing heart."],
    ["benzodiazepine", "Benzodiazepine (lorazepam)", "benzodiazepine|lorazepam|diazepam|midazolam", "dose", 0.05, 13, 0, 0.95, "liver", "Strengthens the brain's main calming signal, stopping seizures and settling agitation.", "Drowsiness and slow breathing, more so with opioids or alcohol."],
    ["hydrocortisone", "Hydrocortisone", "hydrocortisone", "dose", 1, 1.7, 0.05, 0.9, "liver", "Replaces or boosts cortisol, restoring vessel tone and damping inflammation.", "High blood sugar, and infection hidden because fever is suppressed.", "Its effect on cells lasts 8 to 12 hours, far longer than the drug stays in the blood."],
    ["steroid", "Steroid (dexamethasone)", "steroid|dexamethasone|prednis", "dose", 1.5, 4, 0.1, 0.85, "liver", "Damps inflammation and swelling.", "High blood sugar, mood change, and infection hidden because fever is suppressed.", "Its effect on cells lasts one to two days, far longer than the drug stays in the blood."],
    ["antibiotic", "Broad antibiotic (ceftriaxone)", "antibiotic|iv penicillin or ceftriaxone", "dose", 0.5, 8, 0.5, 0.4, "kidneys and bile", "Stops bacteria building their cell wall, so they burst as they divide.", "Allergy and diarrhea. It has to cover the likely bacteria and be given early."],
    ["acyclovir", "Acyclovir", "ac[iy]clovir", "dose", 1, 3, 0.9, 0, "kidneys", "Stops the herpes virus copying its DNA.", "Crystals in the kidneys unless fluids are kept up. The dose is cut when kidney function is low."],
    ["glucagon", "Glucagon", "glucagon", "dose", 0.03, 0.2, 0.3, 0.5, "liver and kidneys", "Raises blood sugar from liver stores and, at high doses, drives the heart by a route that bypasses beta blockers.", "Vomiting. It fades in minutes, so an infusion or another treatment follows."],
    ["atropine", "Atropine", "atropine", "dose", 0.02, 3, 0.4, 0.5, "liver and kidneys", "Blocks the nerve signal that slows the heart and floods the airways with secretions.", "Fast pulse, dry mouth, confusion, inability to pass urine."],
    ["calcium", "IV calcium", "iv calcium|calcium gluconate|calcium chloride|calcium to protect|calcium given", "dose", 0.03, 0.6, 0.5, 0, "bone and kidneys", "Steadies heart cell membranes against high potassium or magnesium, restores nerve and muscle function when calcium is low, and binds fluoride.", "Tissue damage if it leaks from the vein. The protection lasts only 30 to 60 minutes."],
    ["bicarbonate", "Sodium bicarbonate", "bicarbonate", "dose", 0.05, 1, 0.6, 0, "kidneys and lungs", "Makes the blood less acid and loads it with sodium, which narrows a widened heart rhythm.", "Low potassium, fluid overload, and blood that becomes too alkaline."],
    ["dantrolene", "Dantrolene", "dantrolene", "dose", 0.1, 6, 0.05, 0.9, "liver", "Closes the jammed calcium channel in muscle so it can relax and stop making heat.", "Muscle weakness, including of breathing. The reaction can return, so doses are repeated."],
    ["hydroxocobalamin", "Hydroxocobalamin", "hydroxocobalamin", "dose", 0.1, 28, 0.7, 0, "kidneys", "Binds cyanide to form vitamin B12, which the kidneys pass out.", "Red skin and urine for days, which also upsets some laboratory tests."],
    ["methyleneblue", "Methylene blue", "methylene blue", "dose", 0.3, 24, 0.7, 0.2, "kidneys", "Helps the red cell turn altered hemoglobin back into its oxygen-carrying form.", "It can fail or break down red cells in G6PD deficiency, and can trigger serotonin syndrome with some antidepressants."],
    ["acetylcysteine", "Acetylcysteine", "acetylcysteine", "infusion", 0.5, 5.6, 0.3, 0.7, "liver", "Restocks the liver's glutathione so the toxic breakdown product of paracetamol is neutralised.", "Flushing, itching or wheeze during the first bag."],
    ["tranexamic", "Tranexamic acid", "tranexamic", "dose", 0.1, 2, 0.95, 0, "kidneys", "Stops clots being dissolved, so they hold.", "Seizures at high doses. It works best within three hours of the bleeding starting."],
    ["oxytocin", "Oxytocin", "oxytocin|drugs (that|to) (make|contract)|uterus-contracting", "infusion", 0.02, 0.07, 0.3, 0.6, "liver and kidneys", "Makes the uterus contract and clamp its bleeding vessels.", "Low pressure if pushed fast; water retention with long infusions."],
    ["furosemide", "Diuretic (furosemide)", "diuretic|furosemide", "dose", 0.1, 2, 0.65, 0.3, "kidneys", "Makes the kidneys pass salt and water. That takes fluid off the lungs and carries other salts out with it.", "Low potassium, low pressure and kidney strain."],
    ["nitrate", "Nitrate (nitroglycerin)", "nitrate|nitroglycerin", "infusion", 0.03, 0.05, 0, 0.6, "liver, vessel walls", "Relaxes veins and arteries, easing the load on the heart.", "Low pressure and headache. It works only while it runs."],
    ["salbutamol", "Airway opener (salbutamol)", "salbutamol|albuterol|bronchodilator|nebuli[sz]ed (airway|reliever)|reliever", "dose", 0.08, 4.6, 0.3, 0.6, "liver and kidneys", "Relaxes the muscle wrapped around the airways.", "Fast pulse, tremor, low potassium and a rising lactate."],
    ["mannitol", "Osmotic therapy (mannitol)", "mannitol|osmotic", "dose", 0.3, 1.7, 1, 0, "kidneys", "Draws water out of the swollen brain into the blood.", "Dehydration and kidney injury. The effect lasts a few hours."],
    ["dextrose", "IV glucose", "dextrose|iv glucose|glucose (by|into) (a )?vein|sugar (by|into) (a )?vein|fluids containing glucose", "dose", 0.02, 0.4, 0, 0, "cells that burn it", "Raises blood sugar at once.", "It is used up within half an hour, so the sugar is rechecked and food or an infusion follows."],
    ["digifab", "Digoxin antibody fragments", "digoxin-specific|digoxin antibod", "dose", 0.4, 18, 0.8, 0, "kidneys", "Antibody fragments bind digoxin in the blood, drawing it out of the heart cells.", "Low potassium as the cell pump restarts. The problem digoxin was treating can return."],
    ["deferoxamine", "Deferoxamine", "deferoxamine|desferrioxamine", "infusion", 0.3, 6, 0.7, 0.2, "kidneys", "Binds free iron into a form the kidneys can pass.", "Low pressure if run fast. Rust-coloured urine shows it is working."],
    ["antivenom", "Antivenom", "antivenom", "dose", 0.5, 15, 0.6, 0, "kidneys, immune cells", "Antibody fragments bind venom in the blood.", "Allergic reactions.", "Venom keeps seeping from the bite after the antivenom has cleared, so clotting is rechecked for days."],
    ["artesunate", "Artesunate", "artesunate", "dose", 0.1, 0.75, 0.05, 0.9, "liver", "Kills malaria parasites in the blood faster than any other drug.", "Delayed breakdown of red cells one to three weeks later."],
    ["ivig", "Immunoglobulin (IVIG)", "ivig|immunoglobulin|immune globulin", "infusion", 6, 500, 0, 0, "slow breakdown", "Pooled antibodies that damp an immune attack.", "Headache, clots and kidney strain. Its benefit builds over days."],
    ["octreotide", "Portal pressure drug (octreotide)", "octreotide|terlipressin|lower (the )?pressure in the (portal|swollen) vein|vasoactive", "infusion", 0.1, 1.7, 0.3, 0.6, "liver and kidneys", "Narrows the gut's arteries, lowering pressure in the swollen veins.", "High or low blood sugar. It works only while it runs."],
    ["octreotide2", "Octreotide", "(?!)", "infusion", 0.1, 1.7, 0.3, 0.6, "liver and kidneys", "Switches off hormone release from the tumour, so the vessels and airways recover.", "A slow pulse and high or low blood sugar. It works only while it runs."],
    ["pcc", "Clotting factor concentrate (PCC)", "prothrombin complex|blood thinners? (is |are )?reversed|revers\\w+ (of )?(the )?(blood thinner|warfarin|anticoag)", "dose", 0.25, 6, 0, 0.9, "liver", "Replaces the clotting factors that a blood thinner has knocked out.", "Clots, because clotting is restored at once.", "Its shortest-lived factor is gone in about six hours, so vitamin K is given alongside."],
    ["pge1", "Prostaglandin E1", "prostaglandin", "infusion", 0.1, 0.12, 0, 0, "lungs", "Keeps the fetal vessel open so blood can reach the lower body or the lungs.", "Pauses in breathing, fever and low pressure. It works only while it runs."],
    ["rasburicase", "Rasburicase", "rasburicase", "dose", 1, 18, 0, 0, "breakdown in the blood", "An enzyme that turns uric acid into a form the kidneys pass easily.", "It breaks down red cells in people with G6PD deficiency, so that is checked first."],
    ["cotrimoxazole", "Co-trimoxazole", "co-trimoxazole|trimethoprim", "dose", 2, 10, 0.7, 0.2, "kidneys", "Blocks two steps the organism needs to make folate.", "Rash, high potassium and low blood counts."],
    ["levothyroxine", "Thyroid hormone", "thyroid hormone|levothyroxine", "dose", 24, 168, 0.1, 0.8, "liver", "Replaces the missing thyroid hormone, restarting the body's metabolism.", "Heart strain if raised too fast. Steroids are given first in case the adrenal glands are failing too."],
    ["antithyroid", "Antithyroid drug", "antithyroid|propylthiouracil|methimazole|carbimazole", "dose", 1.5, 5, 0.1, 0.85, "liver", "Stops the thyroid making new hormone.", "It does not touch hormone already made, so a beta blocker covers the first days. Rarely it wipes out white cells."],
    ["calcitonin", "Calcitonin", "calcitonin", "dose", 3, 1, 0.6, 0.2, "kidneys", "Stops bone releasing calcium and helps the kidneys pass it.", "The body stops responding after about two days, so a longer-acting drug is started with it."],
    ["pralidoxime", "Pralidoxime", "pralidoxime|oxime", "dose", 0.2, 3, 0.9, 0, "kidneys", "Pulls the poison off the enzyme that clears the nerve signal, if given before the bond sets.", "It works only early. Atropine is still needed for the secretions."],
    ["nifedipine", "Nifedipine", "nifedipine", "dose", 0.75, 2, 0, 0.95, "liver", "Relaxes the clamped arteries of the lungs, lowering the pressure that forces fluid out.", "Low blood pressure. It is a stopgap: descent is the treatment."],
    ["atra", "All-trans retinoic acid", "retinoic acid|\\batra\\b", "dose", 1.5, 0.8, 0.05, 0.9, "liver", "Makes the leukemia cells mature, which switches off the clotting abnormality.", "Fever, fluid in the lungs and low pressure in the first weeks, called differentiation syndrome."],
    ["thiamine", "Thiamine (vitamin B1)", "thiamine", "dose", 0.5, 1.5, 0.9, 0, "kidneys", "Restores the enzymes brain cells need to turn glucose into energy.", "Almost none. It is given before or with glucose, because glucose alone uses up what little thiamine is left.", "Blood levels fall within hours, but refilled tissue stores last two to three weeks."],
    ["acetazolamide", "Acetazolamide", "acetazolamide", "dose", 0.25, 5, 0.9, 0, "kidneys", "Cuts the eye's production of fluid, lowering the pressure inside it.", "Tingling fingers, low potassium and acid blood. It is avoided in sickle cell disease."],
    ["doxycycline", "Doxycycline", "doxycycline", "dose", 2, 18, 0.2, 0.2, "gut and kidneys", "Stops bacteria making proteins, including the kinds that live inside the body's own cells.", "Stomach upset and sunburn in strong light. For tick-borne fevers a short course is used at any age."],
    ["morphine", "Morphine", "morphine", "dose", 0.3, 2, 0.1, 0.85, "liver", "Eases pain and distress and slows fast, driven breathing.", "Slow breathing, drowsiness and low pressure. Naloxone reverses it.", "Its active by-products leave through the kidneys, so the effect lasts longer when they fail."],
    ["amphotericin", "Amphotericin B", "amphotericin", "infusion", 1, 100, 0.05, 0.05, "slow release from tissues", "Binds the fungal cell membrane and opens holes in it, so the cell leaks and dies.", "Kidney injury, low potassium and magnesium, and fever with shaking during the infusion.", "Traces stay in the tissues for weeks after the last infusion."],
    ["procainamide", "Procainamide", "procainamide", "infusion", 0.3, 3.5, 0.55, 0.4, "kidneys and liver", "Slows conduction through the extra pathway and through heart muscle, which slows and can stop the rhythm.", "Low blood pressure and a lengthening QT interval while it runs.", "The liver turns part of it into an active by-product that only the kidneys clear."],
    ["factor8", "Factor VIII concentrate", "factor viii", "dose", 0.1, 12, 0, 0, "the body's protein clearance", "Replaces the missing clotting factor so a fibrin mesh can form over the platelet plug.", "Antibodies against the factor, called inhibitors, stop it working. A standard product lasts about half a day, so it is repeated."]
  ];
  // What each drug does to the problem. Anything not listed holds it only while the drug is working.
  var FIX = ["alteplase", "adenosine", "hydroxocobalamin", "methyleneblue", "digifab", "deferoxamine", "antivenom", "rasburicase", "pralidoxime", "thiamine"];
  var COURSE = ["antibiotic", "acyclovir", "acetylcysteine", "artesunate", "cotrimoxazole", "antithyroid", "atra", "doxycycline", "amphotericin"];
  // Half-life of the effect, in hours, where it outlasts the level: adrenaline's effect fades over 10 to 20 minutes, a platelet
  // switched off by aspirin stays off for its 7 to 10 day life, and steroids act on cells for hours to days.
  var DUR = { epinephrine: 0.2, aspirin: 120, hydrocortisone: 5, steroid: 24 };
  var KIND_SAYS = { hold: "It holds the problem only while it is working.", fix: "Its benefit stays after the drug has gone.", course: "It works over a course of days." };
  var LIST = ROWS.map(function (r) { return { id: r[0], name: r[1], re: new RegExp(r[2], "i"), mode: r[3], on: r[4], hl: r[5], fk: r[6], fl: r[7], by: r[8], acts: r[9], watch: r[10], note: r[11] || "",
    kind: FIX.indexOf(r[0]) >= 0 ? "fix" : (COURSE.indexOf(r[0]) >= 0 ? "course" : "hold"), dur: DUR[r[0]] || null }; });
  var BY = {}; LIST.forEach(function (d) { BY[d.id] = d; });
  // The same drug doing a different job: in these conditions the named profile replaces the one the text matched.
  var SWAP = { "carcinoid-crisis": { octreotide: "octreotide2" } };
  // Conditions led by a drug that only holds the problem, where the cause reliably outlasts one dose (or an infusion stopped early).
  // [drug id, the word the page uses for it]
  var LEAD = {
    "severe-hypoglycemia": ["dextrose", "glucose"], "adrenal-crisis": ["hydrocortisone", "hydrocortisone"], "cah-crisis": ["hydrocortisone", "hydrocortisone"],
    organophosphate: ["atropine", "atropine"], "tca-overdose": ["bicarbonate", "bicarbonate"], hypocalcemia: ["calcium", "calcium"],
    "hemophilia-bleed": ["factor8", "factor VIII"], "alcohol-withdrawal": ["benzodiazepine", "benzodiazepine"],
    dka: ["insulin", "insulin"], "euglycemic-dka": ["insulin", "insulin"]
  };
  var ORGAN = [1, 0.4, 0.1], ORGAN_WORD = ["normal", "reduced", "failed"];

  // Matches that would mislead: the same name used for a different job, or a drug that is only safe after another.
  var SKIP = { "severe-hypoglycemia": ["octreotide"], tetanus: ["ivig"], "infant-botulism": ["ivig"], "pheochromocytoma-crisis": ["betablocker"], empyema: ["alteplase"],
    cholera: ["antibiotic"], tetanus: ["antibiotic"], "infant-pertussis": ["antibiotic"] };          // treated with antibiotics of another class than the profile describes
  // The drugs named in a condition's treatment, in the order the text mentions them.
  function regimen(m) {
    var text = [m.diff && m.diff.treatment, m.lab && m.lab.treatment].filter(Boolean).join(". "), out = [];
    LIST.forEach(function (d) {
      var x = d.re.exec(text); if (!x) return;
      var before = text.slice(Math.max(0, x.index - 12), x.index), after = text.slice(x.index + x[0].length, x.index + x[0].length + 28);
      if (/\b(no|not|without|avoid\w*|plus|stop\w*( all| the)?) $/i.test(before) || /^s? (is|are) (avoided|not)/i.test(after) || /^( and phosphate)? (replaced|corrected)/i.test(after) || /^s? only if/i.test(after)) return;   // "no antibiotics", "stop all heparin", "beta blockers are avoided", "magnesium corrected", "antibiotics only if infection follows"
      if ((SKIP[m.id] || []).indexOf(d.id) >= 0) return;
      out.push({ d: d, at: x.index });
    });
    if (out.some(function (o) { return o.d.id === "hydrocortisone"; })) out = out.filter(function (o) { return o.d.id !== "steroid"; });
    if (out.some(function (o) { return o.d.id === "labetalol"; })) out = out.filter(function (o) { return o.d.id !== "betablocker"; });
    out.sort(function (a, b) { return a.at - b.at; });
    var swap = SWAP[m.id] || {};
    return out.slice(0, 5).map(function (o) { return swap[o.d.id] ? BY[swap[o.d.id]] : o.d; });
  }
  // The drug that leads this condition's treatment and only holds the problem, or null.
  function lead(m) {
    var x = LEAD[m.id], reg; if (!x) return null;
    reg = regimen(m).filter(function (d) { return d.id === x[0]; })[0];
    return reg && reg.kind === "hold" ? { d: reg, word: x[1] } : null;
  }
  // Which organ's failure matters for this drug: "kidney", "liver" or null.
  function organOf(d) { return d.fk >= 0.3 && d.fk >= d.fl ? "kidney" : (d.fl >= 0.3 ? "liver" : null); }
  function halfLife(d, level) {
    var f = ORGAN[level || 0], o = organOf(d), k = o === "kidney" ? f : 1, l = o === "liver" ? f : 1;
    return d.hl / Math.max((1 - d.fk - d.fl) + d.fk * k + d.fl * l, 0.08);
  }
  function raw(d, t, h) { if (t <= 0) return 0; return d.mode === "infusion" ? 1 - Math.exp(-0.693 * t / h) : (1 - Math.exp(-4.6 * t / Math.max(d.on, 1e-4))) * Math.exp(-0.693 * t / h); }
  // The level curve for one dose (or a running infusion), as a share of its peak.
  function curve(d, level, n) {
    var h = halfLife(d, level), T = d.mode === "infusion" ? 6 * h : Math.max(5 * h, 4 * d.on), pts = [], peak = 0, tPeak = 0, i, t, v;
    n = n || 120;
    for (i = 0; i <= n; i++) { t = T * i / n; v = raw(d, t, h); pts.push([t, v]); if (v > peak) { peak = v; tPeak = t; } }
    if (d.mode === "infusion") peak = 1;
    pts.forEach(function (p) { p[1] = peak > 0 ? p[1] / peak : 0; });
    return { h: h, T: T, pts: pts, tPeak: tPeak, peak: peak, at: function (x) { return x == null || x < 0 ? null : Math.min(1, raw(d, x, h) / (peak || 1)); } };
  }
  // The effect of one dose, or of an infusion after it stops, as a share of its peak. The effect follows the level unless the
  // drug is known to act for longer than it stays in the blood. A dose is taken to work until its effect has fallen to half.
  function effect(d, level, n) {
    var h = d.dur || halfLife(d, level), on = Math.max(d.on, 1e-4), inf = d.mode === "infusion", T = inf ? 6 * h : Math.max(8 * h, 4 * on), pts = [], peak = 0, tPeak = 0, works = null, i, t, v;
    function raw(x) { return x <= 0 ? 0 : (1 - Math.exp(-4.6 * x / on)) * (inf ? 1 : Math.exp(-0.693 * x / h)); }
    n = n || 240;
    for (i = 0; i <= n; i++) { t = T * i / n; v = raw(t); if (v > peak) { peak = v; tPeak = t; } }
    if (inf) { peak = 1; tPeak = on; }
    for (i = 0; i <= n; i++) { t = T * i / n; pts.push([t, peak > 0 ? Math.min(1, raw(t) / peak) : 0]); }
    if (!inf) {                                              // the moment the effect falls to half, found by bisection after the peak
      var a = tPeak, b = T * 4, k; for (k = 0; k < 60; k++) { t = (a + b) / 2; if (raw(t) / peak >= 0.5) a = t; else b = t; } works = a;
    }
    return { mode: d.mode, on: on, h: h, T: T, pts: pts, tPeak: tPeak, works: works, outlasts: !!d.dur,
      at: function (x) { return x == null || x < 0 ? null : Math.min(1, raw(x) / (peak || 1)); },          // one dose, x hours after it was given
      off: function (x) { return x <= 0 ? 1 : Math.exp(-0.693 * x / h); },                                  // an infusion, x hours after it stopped
      // How firmly the drug still holds the problem: fully while the effect is above half, then in proportion.
      hold: function (x) { if (x == null || x < 0) return 0; if (!inf && x <= tPeak) return 1; return Math.max(0, Math.min(1, (inf ? Math.exp(-0.693 * x / h) : raw(x) / peak) / 0.5)); } };
  }
  return { LIST: LIST, BY: BY, regimen: regimen, lead: lead, LEAD: LEAD, KIND_SAYS: KIND_SAYS, organOf: organOf, halfLife: halfLife, curve: curve, effect: effect, ORGAN: ORGAN, ORGAN_WORD: ORGAN_WORD };
});
