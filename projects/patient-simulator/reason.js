/*
 * Synthetic Patient Simulator: what a finding was worth.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * Belief. The four possible diagnoses start level. Each sign found is looked up in the written description of all four:
 * a description that lists it gains, one that is silent loses a little, one that says the opposite loses a lot.
 * The three weights are chosen for teaching. They are not measured likelihood ratios, and a silent description is weak evidence.
 *
 * Worth. Measured in wrong treatments, not risk points. Working down the four in order of belief, how many wrong calls would come
 * first on average? Level belief gives 1.5. The engine charges a wrong call only in minutes and does not model the harm the wrong
 * drug or operation would do, so pricing knowledge in risk would call it worthless in most cases. That would be false.
 */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.Reason = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var LISTS = 0.8, SILENT = 0.3, OPPOSITE = 0.06;
  // [name, words, name of the opposite sign]
  var SIGNS = [
    ["bulging neck veins", /(bulging|raised|swollen|full|distended|standing).{0,14}neck veins|veins standing/i, "flat neck veins"], ["flat neck veins", /flat neck veins/i, "bulging neck veins"],
    ["clear lungs", /clear lungs|lungs? (sound|are) clear/i, "crackles"], ["crackles", /crackle/i, "clear lungs"], ["wheeze", /wheez/i], ["stridor", /stridor|noise on breathing in|noisy breathing/i],
    ["breath sounds missing on one side", /(no|quiet|absent|missing).{0,20}breath sounds?.{0,24}(one side|side)|no air moving/i], ["a dull chest", /\bdull/i], ["a hollow, drum-like chest", /hollow|drum-like sound/i], ["a quiet chest", /quiet chest/i],
    ["muffled heart sounds", /muffled heart/i], ["a murmur", /murmur/i], ["an extra heart sound", /extra heart sound/i],
    ["a fast pulse", /fast (weak |thready |regular )?(pulse|heart)|racing|very fast/i, "a slow pulse"], ["a slow pulse", /slow(ly)? (or pausing |regular |weak )?(pulse|heart)|(pulse|heart rate) slows/i, "a fast pulse"], ["an irregular pulse", /irregular/i], ["a missing or unequal pulse", /(no|missing|absent|unequal|lost|different) (\w+ ){0,3}pulses?\b|pulseless|pulses? (absent|missing|unequal|lost)|pulse lost/i],
    ["low blood pressure", /low (blood )?pressure|shock/i, "high blood pressure"], ["high blood pressure", /(very )?high (blood )?pressure|pressure (very )?high|severe(ly)? (raised|high) (blood )?pressure/i, "low blood pressure"],
    ["low oxygen", /low oxygen|blue lips|cyanosis/i], ["fast breathing", /fast (deep |shallow )?breathing|breathing fast|breathes? fast/i, "slow breathing"], ["slow breathing", /slow (shallow )?breathing|breathing slow/i, "fast breathing"], ["deep, sighing breaths", /deep.{0,8}(fast |sighing )?breathing|kussmaul|sighing/i],
    ["fever", /\bfever|high temperature|hot (dry )?skin|very hot|temperature over/i, "no fever"], ["no fever", /no fever|without fever/i, "fever"], ["a low temperature", /low temperature|cold to touch|hypotherm/i, "fever"],
    ["a rigid belly", /rigid.{0,12}belly|board|guarding|rebound/i, "a soft belly"], ["a soft belly", /soft.{0,16}belly|belly.{0,14}soft/i, "a rigid belly"], ["a swollen belly", /(distend|swollen|swelling).{0,24}belly|belly.{0,24}(distend|swollen)|distension/i], ["a tender belly", /tender.{0,24}(belly|side|flank|navel|ribs|mcburney)|(belly|mcburney|abdom).{0,20}tender/i], ["a lump", /\blump\b|mass\b/i], ["pain far worse than the exam suggests", /out of proportion|worse than/i],
    ["pinpoint pupils", /pinpoint pupils|small pupils/i, "wide pupils"], ["wide pupils", /(wide|large|dilated|big) pupils?|pupils? (wide|large|dilated)/i, "pinpoint pupils"], ["one large pupil", /one (large|wide|bigger|dilated) pupil|pupil on one side/i],
    ["a stiff neck", /stiff neck|neck stiff/i], ["weakness on one side", /(weak|numb|droop).{0,28}one side|one side.{0,20}weak|sided weakness|face droop|arm and leg weak/i], ["weakness climbing from the legs", /weak(ness)? (in|of) (both )?legs|legs weak/i], ["absent reflexes", /(no|absent|lost|missing|weak) reflexes|reflexes (absent|lost|weak)/i, "brisk reflexes"], ["brisk reflexes", /brisk|clonus/i, "absent reflexes"], ["rigid muscles", /rigid(ity)?\b(?!.{0,12}belly)|stiff (muscles|limbs|all)|lead pipe/i, "a floppy body"], ["a floppy body", /floppy|limp/i, "rigid muscles"], ["trouble speaking", /slurred|aphasia|speech|cannot speak/i], ["confusion", /confus|drows|disorient|agitat|letharg|sleepy|reduced conscious|level of consciousness|brain change/i], ["unresponsiveness", /unresponsive|coma|unconscious/i], ["seizures", /seiz|convuls|jerk/i], ["twitching", /twitch/i], ["tremor", /tremor|shaking/i],
    ["sweating", /sweat|clammy/i, "dry skin"], ["dry skin", /dry (skin|mouth|tongue|membranes)|dehydrat/i, "sweating"], ["pale skin", /\bpale\b|pallor/i, "flushed skin"], ["flushed skin", /flush/i, "pale skin"], ["mottled skin", /mottled/i], ["jaundice", /jaundice|yellow/i], ["hives", /hives/i], ["purple or pinpoint spots", /purple spots|petechia|purpura|pinpoint (red )?spots|do not fade/i], ["bruising", /bruis/i], ["blisters", /blister|peel/i], ["swollen lips or tongue", /(swollen|swelling).{0,24}(lips|tongue|face)|(lips|tongue|face).{0,14}swoll/i], ["crackling under the skin", /crackling (air|under|skin)|air under/i],
    ["a swollen leg", /(swollen|swelling).{0,18}(leg|calf)|(leg|calf).{0,14}swoll/i], ["a cold limb", /cold (pale )?(leg|limb|arm|foot|hand)/i], ["drooling", /drool/i], ["a stiff jaw", /jaw/i], ["a fruity breath", /fruity/i], ["bleeding", /bleed|blood (from|in)/i], ["a tender womb", /(tender|hard|woody|boggy|soft).{0,18}(womb|uterus)/i]
  ];
  function signsIn(text) { var t = String(text || "").replace(/no (clonus|murmur|crackles|wheeze|jaundice|rash|stiff neck|seizures?)/gi, ""); return SIGNS.filter(function (s) { return s[0] === "fever" ? s[1].test(t.replace(/(no|without) fever/gi, "")) : s[1].test(t); }); }
  function describe(x) { var o = {}; signsIn(x.diff.exam + "; " + x.diff.symptoms).forEach(function (s) { o[s[0]] = 1; }); return o; }
  var PLAIN = /^(with|from|that|this|than|then|when|over|under|into|between|beyond|above|below|very|both|side|sides|skin|pain|painful|tender|swollen|swelling|other|often|being|looking|sitting|around|after|while|cannot|movement|worse|marked|signs|change|changes|child|little|large|small|weak|pulse|rising|upper|lower|held|still)$/;
  function words(t) { return (String(t).toLowerCase().match(/[a-z]{4,}/g) || []).filter(function (w) { return !PLAIN.test(w); }).map(function (w) { return w.slice(0, 6); }); }
  // A tracing splits the four only when it is abnormal.
  var ECG = [["ST elevation on the ECG", /^ste|hyper/], ["ST depression on the ECG", /^std/], ["flipped T waves on the ECG", /tinv/], ["peaked T waves on the ECG", /peaked/], ["a wide, fast rhythm on the ECG", /^vt|wide/], ["a chaotic rhythm on the ECG", /^vf|tors/], ["heart block on the ECG", /chb|block/], ["an irregular rhythm on the ECG", /^af/], ["a narrow, fast rhythm on the ECG", /svt/], ["small complexes on the ECG", /^low/]];
  function trace(code) { for (var i = 0; i < ECG.length; i++) if (ECG[i][1].test(code || "")) return ECG[i][0]; return null; }
  function ecg(belief, id, codes) { var b = {}, k, me = trace(codes[id]), against = []; if (!me) return { belief: belief, clues: [] }; for (k in belief) { var hit = k === id || trace(codes[k]) === me; b[k] = belief[k] * (hit ? LISTS : SILENT); if (!hit) against.push(k); } return { belief: norm(b), clues: against.length ? [{ sign: me, against: against, w: 1 }] : [] }; }
  function level(ids) { var b = {}; ids.forEach(function (i) { b[i] = 1 / ids.length; }); return b; }
  function norm(b) { var t = 0, k; for (k in b) t += b[k]; for (k in b) b[k] /= t; return b; }
  function gap(b, id) { var o = 0, k; for (k in b) if (k !== id) o = Math.max(o, b[k]); return b[id] - o; }

  // found: the text of what is present now. Returns the new belief and the signs that did the splitting, best first.
  function exam(models, belief, id, found) {
    var ids = Object.keys(belief), D = {}, b = {}, clues = []; ids.forEach(function (i) { D[i] = describe(models[i]); b[i] = belief[i]; });
    signsIn(found).forEach(function (s) {
      var L = {}, against = [], w = 0; ids.forEach(function (i) { L[i] = i === id || D[i][s[0]] ? LISTS : s[2] && D[i][s[2]] ? OPPOSITE : SILENT; b[i] *= L[i]; if (L[i] < LISTS) { against.push(i); w += Math.log(LISTS / L[i]); } });
      if (against.length) clues.push({ sign: s[0], against: against, w: w });
    });
    // A finding outside the list ("no cremasteric reflex") is matched on its own words. Any shared word counts as listed.
    String(found || "").split(";").forEach(function (part) {
      part = part.trim(); if (!part || signsIn(part).length) return; var mine = words(part); if (!mine.length) return;
      var against = ids.filter(function (i) { if (i === id) return false; var o = words(models[i].diff.exam + " " + models[i].diff.symptoms); return !mine.some(function (w) { return o.indexOf(w) >= 0; }); }); if (!against.length) return;
      ids.forEach(function (i) { b[i] *= against.indexOf(i) >= 0 ? SILENT : LISTS; }); clues.push({ sign: part.charAt(0).toLowerCase() + part.slice(1), against: against, w: against.length * Math.log(LISTS / SILENT) - 0.01 });
    });
    return { belief: norm(b), clues: clues.sort(function (x, y) { return y.w - x.w; }) };
  }
  // The confirming test is taken at its word: it names the diagnosis, with a little doubt left.
  function test(belief, id) { var b = {}, k, n = Object.keys(belief).length - 1; if (belief[id] >= 0.97) return belief; for (k in belief) b[k] = k === id ? 0.97 : 0.03 / n; return wrongCalls(b) < wrongCalls(belief) ? b : belief; }
  function rule(belief, out) { var b = {}, k; for (k in belief) b[k] = k === out ? 0 : belief[k]; return norm(b); }

  // How many wrong treatments come first, on average, if you work down the list from here.
  function wrongCalls(belief) { return Object.keys(belief).map(function (k) { return belief[k]; }).sort(function (a, b) { return b - a; }).reduce(function (s, p, n) { return s + p * n; }, 0); }
  return { wrongCalls: wrongCalls, SIGNS: SIGNS, signsIn: signsIn, describe: describe, level: level, exam: exam, ecg: ecg, test: test, rule: rule, gap: gap };
});
