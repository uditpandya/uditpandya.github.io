/*
 * Blood chemistry as live state.
 * Reads the scripted lab values a condition carries, takes the computed circulation and gas exchange from physio.js,
 * and derives one consistent blood gas and metabolic panel from standard acid-base relations (tier S where a value
 * is a setting). Values the condition scripts are kept as written; the rest are computed and labelled as such.
 *   pH = 6.1 + log10(HCO3 / (0.0307 x PaCO2))                      Henderson-Hasselbalch
 *   expected PaCO2 in metabolic acidosis = 1.5 x HCO3 + 8 (+/- 2)   Winters
 *   anion gap = Na - Cl - HCO3; osmolality = 2 Na + glucose/18 + BUN/2.8
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(); else root.Chem = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function num(v) { var m = /-?\d+(\.\d+)?/.exec(String(v == null ? "" : v)); return m ? parseFloat(m[0]) : null; }
  function scripted(s, re) { var v = null; (s.markers || []).forEach(function (k) { if (v == null && re.test(k.label)) v = num(k.value); }); return v; }

  // Acids other than lactate that a condition adds when it does not script a bicarbonate (mEq/L at full severity).
  var OTHER = { dka: 20, methanol: 16, "salicylate-overdose": 10, rhabdomyolysis: 6, "tumor-lysis": 6, hhs: 3 };
  var ACID = { dka: "ketones", hhs: "ketones", "alcoholic-ketoacidosis": "ketones", "ethylene-glycol": "glycolic and oxalic acid", "iron-overdose": "acids from poisoned cells", methanol: "formic acid", "salicylate-overdose": "salicylate", rhabdomyolysis: "acids the kidneys cannot clear", "tumor-lysis": "acids the kidneys cannot clear", "euglycemic-dka": "ketones", "crush-syndrome": "acids released from dead muscle", "electrical-injury": "acids released from dead muscle" };
  // Conditions where bicarbonate falls because it is lost, not because an acid is added (the anion gap stays normal), and where it rises because acid is lost.
  var LOSS = { cholera: "bicarbonate is being lost in the stool" };
  var GAIN = { "pyloric-stenosis": "stomach acid is being lost by vomiting, which leaves bicarbonate behind" };
  function lactateOf(perf, o2) { return 1 + 7 * Math.pow(perf, 1.3) + 2.5 * o2; }

  /*
   * compute(profile, patient, scripted state, physiology with support, { bad: 0..1 severity })
   */
  function compute(pf, pt, s, p, opts) {
    opts = opts || {};
    var bad = clamp(opts.bad || 0, 0, 1), d0 = p.d0 || { perf: 0, o2: 0 }, d1 = p.d1 || d0, out = { src: {} };
    function take(key, re) { var v = scripted(s, re); out.src[key] = v == null ? "computed" : "scripted"; return v; }
    var lacS = take("lactate", /^lactate/i), hS = take("hco3", /^bicarbonate/i), kS = take("k", /^potassium/i), naS = take("na", /^sodium/i);
    var gluS = take("glucose", /^glucose/i), bunS = scripted(s, /urea nitrogen/i), osmS = take("osm", /^serum osmolality/i), hbS = take("hb", /^hemoglobin/i);
    // lactate: the scripted value, moved by what support does to perfusion and oxygen
    var lacNS = lacS != null ? lacS : lactateOf(d0.perf, d0.o2), lac = p.arrest ? Math.max(lacNS, 12) : clamp(lacNS + lactateOf(d1.perf, d1.o2) - lactateOf(d0.perf, d0.o2), Math.min(lacNS, 0.8), 20);
    var pco2 = p.arrest ? 80 : clamp(p.paco2 || 40, 12, 130);
    var chronic = pf.id === "copd-exacerbation", lacAcid = Math.max(0, lac - 1), lacAcidNS = Math.max(0, lacNS - 1);
    // acids other than lactate
    var other = hS != null ? 0 : (OTHER[pf.id] || 0) * bad;
    // what breathing alone does to bicarbonate: kidneys hold on to it in long-standing high CO2; a little moves at once either way
    var metab = lacAcid + other, resp = pco2 > 45 ? (chronic ? 0.35 : 0.1) * (pco2 - 40) : (pco2 < 35 && metab < 2 && hS == null ? -0.2 * (40 - pco2) : 0);
    var hco3;
    if (hS != null) { other = Math.max(0, 24 + (pco2 > 45 ? (chronic ? 0.35 : 0.1) * (pco2 - 40) : 0) - hS - lacAcidNS); hco3 = hS - (lacAcid - lacAcidNS); }
    else hco3 = 24 + resp - lacAcid - other;
    if (LOSS[pf.id]) other = 0;                                   // lost bicarbonate is replaced by chloride, so no gap opens
    // a changed patient: a failing liver clears lactate slowly; failing kidneys hold on to acid, potassium and urea (tier S)
    var kidney = pt.kidney || 0, liver = pt.liver || 0, kidAcid = [0, 2, 5][kidney], lacX = p.arrest ? 0 : Math.min(20 - lac, ([1, 1.3, 1.8][liver] - 1) * Math.max(0, lac - 1));
    lac += lacX; lacAcid += lacX; hco3 -= lacX + kidAcid; other += kidAcid;
    hco3 = clamp(hco3, 3, 48);
    var ph = clamp(6.1 + Math.log(hco3 / (0.0307 * pco2)) / Math.LN10, 6.6, 7.8);
    var ag = 12 + lacAcid + other;
    var na = naS != null ? naS : 140;
    var k = kS != null ? kS : clamp(4.1 + (ph < 7.36 ? 0.45 * (7.4 - ph) / 0.1 : (ph > 7.46 ? -0.3 * (ph - 7.4) / 0.1 : 0)), 2.6, 7.2);
    if (kidney) k = Math.max(k, Math.min(8.5, k + [0, 0.5, 1.2][kidney]));
    var glu = gluS != null ? gluS : Math.round(100 + 40 * bad);
    var bun = bunS != null ? bunS : 14 + 16 * bad * d0.perf + [0, 25, 70][kidney];
    var osm = osmS != null ? osmS : 2 * na + glu / 18 + bun / 2.8;
    var hbRef = pt.hbRef || pt.hb || 14, hb = p.arrest || !p.hb ? (hbS != null ? hbS : hbRef) : (hbS != null ? hbS * p.hb / hbRef : p.hb);
    out.ph = Math.round(ph * 100) / 100; out.pco2 = Math.round(pco2); out.hco3 = Math.round(hco3); out.ag = Math.round(ag); out.lactate = Math.round(lac * 10) / 10;
    out.glucose = Math.round(glu); out.k = Math.round(k * 10) / 10; out.na = Math.round(na); out.cl = Math.round(na - ag - hco3); out.osm = Math.round(osm); out.hb = Math.round(hb * 10) / 10;
    out.other = other; out.kidney = kidney; out.liver = liver; out.acid = kidAcid && !/kidneys/.test(ACID[pf.id] || "") ? (ACID[pf.id] ? ACID[pf.id] + " and acids the kidneys cannot clear" : "acids the kidneys cannot clear") : (ACID[pf.id] || "acids other than lactate"); out.loss = LOSS[pf.id] || null; out.lossMain = !!out.loss && (24 - hco3) > 2 * lacAcid; out.gain = GAIN[pf.id] || null; out.expPco2 = 1.5 * hco3 + 8; out.chronic = chronic; out.do2 = p.do2;
    out.read = read(out);
    return out;
  }

  // The stepwise reading a clinician would give the gas.
  function read(c) {
    var lowB = c.hco3 < 22, highB = c.hco3 > 28, lowC = c.pco2 < 35, highC = c.pco2 > 45, gap = c.ag > 16, parts = [];
    if (c.ph < 7.35) {
      if (lowB) {
        parts.push((c.ph < 7.2 ? "Severe metabolic" : "Metabolic") + " acidosis" + (gap ? " with a raised anion gap" : " with a normal anion gap"));
        parts.push(highC ? "Carbon dioxide is also high, so breathing is adding acid." : (c.pco2 > c.expPco2 + 4 ? "Breathing is not keeping up with it." : "Fast breathing is offsetting part of it."));
      } else if (highC) parts.push("Respiratory acidosis: carbon dioxide is not being cleared" + (highB ? ", with bicarbonate raised over time by the kidneys." : "."));
      else parts.push("Mildly acid blood.");
    } else if (c.ph > 7.45) {
      if (lowC) parts.push("Respiratory alkalosis: fast breathing is clearing too much carbon dioxide.");
      else if (highB) parts.push("Metabolic alkalosis: bicarbonate is raised.");
      else parts.push("Mildly alkaline blood.");
    } else if (lowB && lowC) parts.push("pH in range, held there by fast breathing against a low bicarbonate.");
    else if (highB && highC) parts.push("pH in range, held there by raised bicarbonate against a high carbon dioxide.");
    else parts.push("Acid-base in range.");
    if (c.lactate >= 4) parts.push("Lactate shows tissues short of oxygen."); else if (c.lactate > 2 && c.ph >= 7.35) parts.push("Lactate is starting to rise.");
    var t = parts.map(function (x) { return /[.]$/.test(x) ? x : x + "."; }).join(" ");
    return /[.]$/.test(t) ? t : t + ".";
  }

  // One line that checks the reading: the carbon dioxide this bicarbonate predicts (Winters), or what the anion gap says.
  function check(c) {
    if (c.hco3 < 22) return "This bicarbonate predicts a carbon dioxide near " + Math.round(c.expPco2) + " mmHg. Measured: " + c.pco2 + ".";
    if (c.ag > 16) return "Anion gap " + c.ag + ", above 16, so an unmeasured acid is present.";
    return "Anion gap " + c.ag + ", not raised, so no unmeasured acid is present.";
  }

  // The scripted markers as a changed patient would show them: the values the chemistry already moved, and a creatinine
  // that failing kidneys cannot clear. The typical patient's markers come back untouched.
  var SHOWN = [[/^lactate/i, "lactate", 1], [/^bicarbonate/i, "hco3", 0], [/^potassium/i, "k", 1], [/^hemoglobin/i, "hb", 1]];
  function markers(list, pt, c) {
    if (!pt || !pt.changed || !list) return list || [];
    return list.map(function (m) {
      var v = String(m.value), x = /^[\d.]+/.exec(v), i, n = null, dp;
      if (!x) return m;
      dp = (x[0].split(".")[1] || "").length;
      for (i = 0; i < SHOWN.length; i++) if (SHOWN[i][0].test(m.label) && c) { n = c[SHOWN[i][1]]; dp = Math.max(dp, SHOWN[i][2] && n < 100 ? SHOWN[i][2] : 0); }
      if (n == null && /^creatinine/i.test(m.label)) n = Math.min(15, parseFloat(x[0]) * [1, 2.5, 6][pt.kidney || 0]);
      if (n == null && /^hematocrit/i.test(m.label) && pt.hbRef) n = parseFloat(x[0]) * pt.hb / pt.hbRef;
      if (n == null || !isFinite(n)) return m;
      return { label: m.label, value: n.toFixed(dp) + v.slice(x[0].length) };
    });
  }

  // The panel, in display order. flag: "" in range, "warn", "bad".
  function flag(x, lo, hi, badLo, badHi) { return x < badLo || x > badHi ? "bad" : (x < lo || x > hi ? "warn" : ""); }
  function panel(c) {
    return [
      { key: "ph", label: "pH", value: c.ph.toFixed(2), unit: "", frac: (c.ph - 6.8) / 0.9, mark: 0.6 / 0.9, flag: flag(c.ph, 7.35, 7.45, 7.2, 7.55), src: "computed" },
      { key: "hco3", label: "Bicarbonate", value: c.hco3, unit: "mEq/L", frac: c.hco3 / 40, mark: 24 / 40, flag: flag(c.hco3, 22, 28, 15, 38), src: c.src.hco3 },
      { key: "pco2", label: "Carbon dioxide", value: c.pco2, unit: "mmHg", frac: c.pco2 / 110, mark: 40 / 110, flag: flag(c.pco2, 35, 45, 25, 60), src: "computed" },
      { key: "ag", label: "Anion gap", value: c.ag, unit: "mEq/L", frac: c.ag / 40, mark: 12 / 40, flag: flag(c.ag, 0, 16, -9, 22), src: "computed" },
      { key: "lactate", label: "Lactate", value: c.lactate.toFixed(1), unit: "mmol/L", frac: c.lactate / 12, mark: 2 / 12, flag: flag(c.lactate, 0, 2, -9, 4), src: c.src.lactate },
      { key: "glucose", label: "Glucose", value: c.glucose, unit: "mg/dL", frac: c.glucose / 600, mark: 100 / 600, flag: flag(c.glucose, 70, 180, 54, 300), src: c.src.glucose },
      { key: "k", label: "Potassium", value: c.k.toFixed(1), unit: "mmol/L", frac: (c.k - 2) / 6, mark: 2.2 / 6, flag: flag(c.k, 3.5, 5.0, 3.0, 6.0), src: c.src.k },
      { key: "na", label: "Sodium", value: c.na, unit: "mmol/L", frac: (c.na - 110) / 60, mark: 0.5, flag: flag(c.na, 135, 145, 125, 155), src: c.src.na },
      { key: "osm", label: "Osmolality", value: c.osm, unit: "mOsm/kg", frac: (c.osm - 240) / 140, mark: 45 / 140, flag: flag(c.osm, 275, 295, 260, 320), src: c.src.osm },
      { key: "hb", label: "Hemoglobin", value: c.hb.toFixed(1), unit: "g/dL", frac: c.hb / 20, mark: 0.65, flag: flag(c.hb, 11, 17.5, 7, 20), src: c.src.hb }
    ];
  }

  // "Why this number": what is driving the value now, and what would move it.
  function why(key, c) {
    var acid = c.lactate > 2 && c.other > 2 ? "lactate and " + c.acid : (c.other > 2 ? c.acid : "lactate");
    switch (key) {
      case "ph": if (c.ph < 7.35 && c.hco3 < 22 && c.lossMain) return "Acid, because " + c.loss + ". It recovers when the loss stops and fluid is replaced.";
        if (c.ph > 7.45 && c.hco3 > 28 && c.pco2 >= 35) return "Alkaline, because bicarbonate is raised: " + (c.gain || "acid has been lost or bicarbonate retained") + ". It corrects when fluid, chloride and potassium are replaced.";
        return c.ph < 7.35 ? (c.hco3 < 22 ? "Acid, because bicarbonate has been used up buffering " + acid + (c.pco2 > 45 ? " and carbon dioxide is not being breathed off." : ".") + " It recovers when the source of acid stops." : "Acid, because carbon dioxide is building up. It recovers when more air is moved.") : (c.ph > 7.45 ? "Alkaline, because fast breathing is clearing carbon dioxide faster than the body makes it." : "In range. pH is set by the ratio of bicarbonate to carbon dioxide, and both are close to normal or offsetting each other.");
      case "hco3": if (c.hco3 < 22 && c.lossMain) return "Low: " + c.loss + ". Chloride takes its place, so the anion gap stays normal. Fluid that contains bicarbonate refills it.";
        if (c.hco3 > 28 && c.gain) return "High: " + c.gain + ". The kidneys cannot correct it until fluid, chloride and potassium are replaced.";
        return c.hco3 < 22 ? "Low: each unit of " + acid + " uses up one unit of bicarbonate. It refills once the acid is cleared; giving bicarbonate rarely fixes the cause." : (c.hco3 > 28 ? "High: the kidneys have held on to bicarbonate to balance long-standing high carbon dioxide." : "In range. Bicarbonate is the blood's main buffer against acid.");
      case "pco2": return c.pco2 > 45 ? "High: not enough air is moving to clear carbon dioxide. Supporting breathing brings it down." : (c.pco2 < 35 ? (c.hco3 < 22 ? "Low on purpose: the patient breathes fast to blow off acid. Expected about " + Math.round(c.expPco2) + " mmHg for this bicarbonate." : "Low: fast breathing from pain, fever, low oxygen or anxiety.") : "In range. Carbon dioxide is the acid that the lungs control, minute to minute.");
      case "ag": if (c.ag <= 16 && c.hco3 < 22 && c.loss) return "In range although the blood is acid: " + c.loss + " and chloride replaces it. A raised gap would mean an added acid.";
        return c.ag > 16 ? "Raised: an acid the routine panel does not measure is in the blood, here " + acid + ". The gap closes as that acid is cleared." : "In range. The gap is sodium minus chloride and bicarbonate, and it widens when an unmeasured acid appears.";
      case "lactate": if (c.lactate > 2 && c.do2 != null && c.do2 >= 90) return "Raised although oxygen delivery is not low. Cells that cannot use oxygen, one starved region of tissue, or stress hormones are making it.";
        return c.lactate > 2 ? "Raised: tissues short of oxygen are making energy without it. Oxygen delivery is " + (c.do2 == null ? "reduced" : c.do2 + "% of normal") + ". It falls once flow and oxygen are restored." + (c.liver ? " This patient's failing liver clears it slowly, so it reads higher and falls later." : "") : "In range, so tissues are getting the oxygen they need for now.";
      case "glucose": return c.glucose > 180 ? "High: without working insulin, sugar stays in the blood and drags water out through the kidneys. Insulin and fluid bring it down." : (c.glucose < 70 ? "Low: the brain runs on glucose and has almost no store. Sugar by mouth or vein corrects it within minutes." : "In range. Illness and stress hormones push glucose up a little.");
      case "k": return c.k > 5 ? "High: acid pushes potassium out of cells and failing kidneys cannot clear it. Above 6 the heart rhythm is at risk. Insulin moves it back into cells." + (c.kidney ? " This patient's kidneys add to it." : "") : (c.k < 3.5 ? "Low: potassium has moved into cells or been lost. Low levels also disturb the heart rhythm." : "In range. Most potassium sits inside cells, so the blood level can hide a large loss or gain.");
      case "na": return c.na < 135 ? "Low: there is more water than sodium, so water moves into brain cells and they swell. Correct it at a controlled pace; too fast damages the brainstem." : (c.na > 145 ? "High: water has been lost faster than sodium. Replace water slowly." : "In range. Sodium sets how water is shared between blood and cells.");
      case "osm": return c.osm > 295 ? "High: the blood is concentrated, mostly from " + (c.glucose > 250 ? "glucose" : (c.na > 145 ? "sodium" : "sodium, glucose and urea together")) + ". Water leaves brain cells, which clouds consciousness." : (c.osm < 275 ? "Low: the blood is dilute, which follows the low sodium." : "In range. Calculated as twice the sodium plus glucose and urea.");
      case "hb": return c.hb < 11 ? "Low: fewer red cells to carry oxygen" + (c.hb < 8 ? ", so delivery falls even with a normal saturation. Blood raises it; salt water dilutes it further." : ". Early in bleeding it reads normal, then falls as fluid dilutes the blood.") : "In range. Each gram carries about 1.34 mL of oxygen when saturated.";
    }
    return "";
  }

  return { compute: compute, panel: panel, why: why, read: read, check: check, markers: markers, lactateOf: lactateOf };
});
