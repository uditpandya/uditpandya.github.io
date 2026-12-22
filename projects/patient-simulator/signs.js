/*
 * Synthetic Patient Simulator: from exam text to signs on the body.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * Each condition already carries one written exam finding line. This file adds no medical content. It splits that line
 * into findings, places each on the body, separates what is there now from what the text calls late or occasional, and
 * says which of them can be seen on the skin or heard. tests/signs.test.js checks that no words are lost.
 */
(function (root, f) { if (typeof module === "object" && module.exports) module.exports = f(); else root.Signs = f(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var LATER = /\b(later|late|when severe|sometimes|rare|once|may|can|if|in some|occasional\w*|in severe cases|possible|until|then|after)\b/i;
  // First match wins, so the specific places come before the general ones.
  var SITES = [
    ["belly", /cough impulse|coughing or bumps/i], ["head", /temple/i], ["skin", /jaundice/i],
    ["pelvis", /womb|uterus|uterine|vagina|cervix|perineum|testis|cremaster|shaft|soft tip|rectal|anal|saddle|genital|contraction|baby'?s (heart|head)|baby often|placenta|birth/i],
    ["eyes", /\b(eye|eyes|eyelid|lids?|pupils?|cornea|retina|optic|visual|vision)\b/i],
    ["mouth", /mouth|tongue|lips|tonsil|throat|uvula|palate|gums|jaw|gag|membrane|drool|breath$|fruity|musty|grin|swallow/i],
    ["neck", /neck|voice|stridor|goiter|windpipe|noise on breathing|noisy breathing|gurgling|\btube\b|suction|chin out/i],
    ["heart", /heart sound|murmur|valve|hamman|over the heart|heart rhythm/i],
    ["chest", /chest|lung|breath sound|breathing|breathes?\b|breath\b|crackle|wheeze|cough|ventilator|gasping|apnea|hollow/i],
    ["belly", /belly|abdom|navel|flank|liver|spleen|mcburney|ribs?\b|bowel|stomach|groin|pubic|bladder|rebound|lump|guarding/i],
    ["back", /spine|\bback\b/i],
    ["legs", /\bleg|legs|calf|calves|ankle|foot|feet|soles|walk|cold leg|babinski|toes|lead pipe/i],
    ["arm", /pulse|wrist|hand|hands|arm|arms|palms|nails|finger|tremor|limb|refill|\bheart\b/i],
    ["skin", /skin|rash|spots|petechia|purpura|jaundice|pale|pallor|bruis|sweat|cyanosis|blue|flush|mottled|swelling|swollen|blister|burn|hives|redness|yellow|\bred\b|bleeding|patch|fang|dehydrat|dry|puffy|fever|temperature|hot\b|cold\b/i],
    ["head", /conscious|confus|drows|alert|unresponsive|coma|agitat|seiz|speech|speak|aphasia|weak|numb|reflex|clonus|facial|face|temple|soft spot|encephal|disorient|think|awake|floppy|letharg|toxic|staring|rigid|twitch|jerk|paraly|stroke|convuls|headache|restless|cannot count|feeling|sensation|child/i]
  ];
  var NAMES = { head: "Mind and strength", eyes: "Eyes", mouth: "Mouth", neck: "Neck and throat", heart: "Heart", chest: "Chest", belly: "Belly", back: "Back", pelvis: "Pelvis", legs: "Legs", arm: "Pulse and hands", skin: "Skin" };

  // Split on a separator, but never inside brackets.
  var BARE = /^(an? (very )?[a-z]+|marked|hard|soft|tense|tender|distended|swollen|deep|raw)$/i;
  function cut(s, seps) { var out = [], d = 0, a = 0, i; for (i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (!d && seps.indexOf(s[i]) >= 0) { out.push(s.slice(a, i)); a = i + 1; } } out.push(s.slice(a)); return out.map(function (x) { return x.trim(); }).filter(Boolean); }
  function siteOf(t) { for (var i = 0; i < SITES.length; i++) if (SITES[i][1].test(t)) return SITES[i][0]; return null; }

  function read(text) {
    var now = [], later = [], rest = [];
    cut(text, ";").forEach(function (clause) {
      var late = false, prev = null;
      var bits = cut(clause, ","), held = "";
      bits.forEach(function (t, i) {
        // "A rigid, tender belly" is one finding. Bare describing words wait for the thing they describe.
        t = held ? held + ", " + t : t; held = "";
        if (i < bits.length - 1 && BARE.test(bits[i])) { held = t; return; }
        if (LATER.test(t.replace(/\([^)]*\)/g, "").replace(/if scraped/, ""))) late = true;
        var site = siteOf(t), item = { site: site, text: t };
        // A fragment with no place of its own belongs to the words before it ("hollow drum-like sound", "very tender").
        if (!site && prev && !late === !prev.late) { prev.text += ", " + t; return; }
        item.late = late; (late ? later : site ? now : rest).push(item); prev = item;
      });
    });
    var groups = {}, order = []; now.forEach(function (x) { if (!groups[x.site]) { groups[x.site] = { site: x.site, name: NAMES[x.site], parts: [] }; order.push(x.site); } groups[x.site].parts.push(x.text); });
    return { found: order.map(function (s) { var g = groups[s]; g.text = cap(g.parts.join("; ")); g.sound = heard(g.text, s); return g; }), later: later.map(function (x) { return x.text; }), rest: rest.map(function (x) { return x.text; }), look: seen(now) };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // What a stethoscope would pick up, only where the words say so.
  function heard(t, site) {
    if (!/^(chest|heart|neck|arm)$/.test(site)) return null;
    var s = {}, any = false; function on(k, r) { if (r.test(t)) { s[k] = true; any = true; } }
    if (site === "arm") return null;
    on("crackles", /crackle|gurgling|wet/i); on("wheeze", /wheez/i); on("stridor", /stridor|noise on breathing in|noisy breathing/i);
    on("quiet", /quiet (chest|breath)|breath sounds? (at|on)|dull/i); on("absent", /no breath sounds|no air moving|quiet or absent/i); on("clear", /clear lungs|sound clear/i);
    on("muffled", /muffled heart|click is muffled/i); on("murmur", /murmur/i); on("extra", /extra heart sound/i); on("crunch", /crunching|churning/i);
    if (/clear lungs/i.test(t)) { delete s.crackles; }
    s.side = /one side|one lung base/i.test(t); s.heart = !!(s.muffled || s.murmur || s.extra || s.crunch); return any ? s : null;
  }
  // What anyone could see from the end of the bed, before being told.
  // What is inside the eye cannot be seen from there, so eye findings are left out, except yellow eyes.
  function seen(now) {
    var t = now.filter(function (x) { return x.site !== "eyes" || /yellow/i.test(x.text); }).map(function (x) { return x.text; }).join(" | "), L = {}; function on(k, r) { if (r.test(t)) L[k] = 1; }
    on("jaundice", /jaundice|yellow/i); if (/no increase in jaundice/i.test(t)) delete L.jaundice;
    on("flush", /flush|sunburn|red rash|\brash\b/i); on("pale", /\bpale\b|pallor/i); on("mottled", /mottled/i); on("blue", /blue lips|cyanosis|blue lips and skin/i);
    on("sweat", /sweat|clammy/i); on("spots", /purple spots|petechia|pinpoint (red )?spots|spots that|tiny red spots|spots on|hives|bruises and pinpoint/i);
    on("veins", /(bulging|raised) neck veins|neck veins may|veins standing/i); on("belly", /distend|distension|swollen belly|swollen, drum|swollen belly|fluid-filled|tense swollen belly/i);
    on("shake", /tremor|shaking|(?<!no )clonus|jerk|twitching|seizure/i); return L;
  }

  // The confirming test, by the instrument the text names first.
  var TOOLS = [
    ["ct", "CT scan", /\bCT\b|coronary angiogra|brain imaging|chest imaging|brain scan/], ["mri", "MRI", /\bMRI?\b|MR or|MRCP/], ["xray", "X-ray", /x-rays?|contrast study|contrast swallow/i],
    ["us", "Ultrasound", /ultrasound|doppler|bladder scan|echo(cardiogram)?\b/i], ["ecg", "ECG", /\bECG\b|heart rate trace|baby's heart/], ["scope", "Camera", /endoscop|camera|bronchoscop|direct look|look at the airway/i],
    ["needle", "Needle sample", /lumbar puncture|spinal fluid|tap of|joint fluid|biopsy|sample of the fluid/i],
    ["lab", "Blood test", /blood (gas|test|count|glucose|smear|sodium|calcium|ammonia|culture)|\blevel\b|glucose|lipase|lactate|platelet|\bCK\b|TSH|T4|sodium|potassium|calcium|bilirubin|liver (tests|enzymes)|INR|ESR|CRP|smears?|salts|metanephrines|clotting|neutrophil|viscosity|phosphate|magnesium|acetaminophen|carboxyhemoglobin|kidney (tests|and liver)|urine|pregnancy test|swab|toxin/i]
  ];
  function tool(test) {
    if (/^(mostly |mainly )?(a )?(clinical|bedside) (diagnosis|assessment|finding|check)|^none needed/i.test(test)) return { kind: "bedside", name: "Bedside check" };
    var best = null, at = 1e9; TOOLS.forEach(function (x) { var i = test.search(x[2]); if (i >= 0 && i < at) { at = i; best = x; } });
    return best ? { kind: best[0], name: best[1] } : { kind: "bedside", name: "Bedside check" };
  }
  // Age in years from the patient line's own opening words. A mother with a newborn is not a child.
  function age(p) { var x = /^(\d+)-(day|week|month|year)-old/.exec(p); return x ? +x[1] / { day: 365, week: 52, month: 12, year: 1 }[x[2]] : null; }
  return { read: read, tool: tool, age: age, NAMES: NAMES, cut: cut };
});
