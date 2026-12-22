/*
 * Synthetic Patient Simulator: two more kinds of encounter in the same room.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 *   rare    someone with a rare disease. No clock and no treatment, because the data gives neither. You ask, look and test, and
 *           work out which of four it is. Every sign comes from Orphanet's or the Human Phenotype Ontology's list for that disease, drawn at the frequency given
 *           there, so two people with the same disease differ. Belief is worked out from those same frequencies.
 *   long    a long-term illness, eight visits over months or years (long.js).
 *
 * Signs are drawn one by one, as if they were independent. In real people they travel together. Stated in NOTES.md.
 */
(function (root) {
  "use strict";
  var Rare = null, LongReady = null, loading = {};
  function script(src) { return loading[src] || (loading[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { delete loading[src]; no(new Error(src)); }; document.head.appendChild(s); })); }
  function json(u) { return loading[u] || (loading[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }).catch(function (e) { delete loading[u]; throw e; })); }
  function loadRare() { return json("rare/rare.json").then(function (d) { if (!Rare) Rare = make(d); return Rare; }); }
  function loadLong() { return LongReady || (LongReady = Promise.all(["long/a.js", "long/b.js", "long/c.js", "long/d.js"].map(script)).then(function () { return root.Long; }).catch(function (e) { LongReady = null; throw e; })); }

  // ---------- rare disease data ----------
  function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function make(d) {
    var T = d.terms, F = d.freq, R = d.rows, MISS = 0.02, codes = {};
    function signs(i) { var a = R[i][9], o = []; for (var k = 0; k < a.length; k += 2) o.push({ t: a[k], f: F[a[k + 1]] }); return o; }
    // How often disease i shows sign t: its own figure, a closer version of the sign, or half credit for a broader one.
    function shows(i, t) { var best = MISS; signs(i).forEach(function (s) { if (s.t === t || T[s.t][4].indexOf(t) >= 0) best = Math.max(best, s.f); else if (T[t][4].indexOf(s.t) >= 0) best = Math.max(best, s.f * 0.5); }); return Math.min(0.98, best); }
    var AGE = [[0.3, 6], [0.8, 9], [4, 14], [13, 21], [28, 60], [62, 80]];
    function who(i, r) {
      var row = R[i], b = row[3][Math.floor(r() * row[3].length)], lo = AGE[b][0], hi = AGE[b][1]; if (row[4]) { lo = 0.08; hi = 0.8; }
      var y = lo + (hi - lo) * r(), n = y < 1 ? Math.max(1, Math.round(y * 12)) : Math.floor(y), age = y < 1 ? n / 12 : n, m = 0, f = 0; signs(i).forEach(function (s) { if (T[s.t][5] === 1) m = Math.max(m, s.f); if (T[s.t][5] === 2) f = Math.max(f, s.f); });
      var only = row[5].length === 1 && row[5][0] === "XR", sex = only || (m > 0.5 && f < 0.2) ? "m" : f > 0.5 && m < 0.2 ? "f" : r() < 0.5 ? "f" : "m";
      return { age: age, sex: sex, line: n + "-" + (y < 1 ? "month" : "year") + "-old " + (age < 13 ? (sex === "f" ? "girl" : "boy") : age < 18 ? "teenage " + (sex === "f" ? "girl" : "boy") : sex === "f" ? "woman" : "man") };
    }
    // One person: each sign is there or not, by how often it occurs.
    function person(i, seed, like) {
      var r = rng(seed), p = like || who(i, r), all = signs(i), got, tries = 0;
      function fits(s) { return p.age >= T[s.t][3] && !(T[s.t][5] === 1 && p.sex === "f") && !(T[s.t][5] === 2 && p.sex === "m"); }
      do { got = all.filter(function (s) { return fits(s) && r() < s.f; }); tries++; } while (tries < 60 && got.filter(function (s) { return T[s.t][1] < 2; }).length < 3);
      if (!got.some(function (s) { return T[s.t][1] < 2; })) { var first = all.filter(function (s) { return fits(s) && T[s.t][1] < 2; })[0]; if (first) got.push(first); }
      // Of a sign and a closer version of it, keep the closer one.
      got = got.filter(function (s) { return !got.some(function (o) { return o !== s && T[o.t][4].indexOf(s.t) >= 0; }); });
      return { who: p, signs: got.sort(function (a, b) { return b.f - a.f; }), of: function (k) { return got.filter(function (s) { return T[s.t][1] === k; }); } };
    }
    R.forEach(function (row, i) { codes[code(row[0])] = i; });
    return { d: d, T: T, R: R, signs: signs, shows: shows, person: person, codes: codes, code: function (i) { return code(R[i][0]); }, choices: function (i, seed) { var r = rng(seed); return R[i][8].concat(i).map(function (x) { return [r(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); },
      about: function (i) { return json("rare/about-" + ("0" + i % 40).slice(-2) + ".json").then(function (a) { return a[R[i][0]]; }); },
      belief: function (ids, seen) { var b = {}, t = 0; ids.forEach(function (i) { b[i] = 0; seen.forEach(function (s) { b[i] += Math.log(shows(i, s)); }); }); var top = Math.max.apply(0, ids.map(function (i) { return b[i]; })); ids.forEach(function (i) { b[i] = Math.exp(b[i] - top); t += b[i]; }); ids.forEach(function (i) { b[i] /= t; }); return b; },
      // The sign that separates it best from the other three.
      best: function (i, ids, seen) { return seen.map(function (s) { var mine = shows(i, s), w = 0, against = []; ids.forEach(function (o) { if (o === i) return; var x = shows(o, s); w += Math.log(mine / x); if (x < mine * 0.35) against.push(o); }); return { t: s, w: w, against: against }; }).filter(function (x) { return x.against.length; }).sort(function (a, b) { return b.w - a.w; }); } };
  }
  function code(orpha) { return "q-" + root.Rounds.code("orpha:" + orpha).slice(2); }
  function longCode(id) { return "v-" + root.Rounds.code("long:" + id).slice(2); }
  function often(f) { return f >= 1 ? "always" : f >= 0.8 ? "very often" : f >= 0.35 ? "often" : f >= 0.05 ? "sometimes" : "rarely"; }
  var NAMES = { head: "Mind, face and nerves", eyes: "Eyes", mouth: "Mouth", neck: "Neck", heart: "Heart", chest: "Chest", belly: "Belly", back: "Back", pelvis: "Pelvis", legs: "Body and legs", arm: "Hands and arms", skin: "Skin and hair" };
  var INH = { AD: "One changed copy of a gene is enough", AR: "Both copies of a gene are changed, one from each parent", XR: "Carried on the X chromosome, so mostly boys are affected", XD: "Carried on the X chromosome; one changed copy is enough", MT: "Passed on by the mother, in the cell's own power plants", MF: "Several genes and other causes together", NA: "Not passed on in a simple way", Y: "Carried on the Y chromosome" };
  var STARTS = ["before or at birth", "in infancy", "in childhood", "in the teens", "in adult life", "in older age"];

  function likely(p) { return p > 0.99 ? "over 99%" : p < 0.01 ? "under 1%" : Math.round(p * 100) + "%"; }
  function common(x) { return String(x || "").replace(/(\d) (?=\d{3})/g, "$1,").replace(/(\d)-(\d)/, "$1 to $2").replace(/\s*\/\s*/, " in ").replace(/^</, "Fewer than ").replace(/^>/, "More than "); }
  function vit(age) { return age < 0.1 ? [138, 42, 70] : age < 1 ? [126, 34, 86] : age < 5 ? [104, 25, 94] : age < 12 ? [88, 20, 104] : [72, 15, 120]; }
  function wordy(D, t) { D.$("name").textContent = D.cap(t); D.$("name").classList.toggle("wordy", t.length > 62); }
  function row(D, label, note, fn) { var b = D.btn("pickrow", label, fn); if (note) b.appendChild(D.el("small", null, note)); return b; }

  // The strip at the foot, shared by both kinds.
  function strip(D) {
    var f = D.$("desk"); f.textContent = ""; f.hidden = false; var n = D.el("div", "clock"), b = D.el("b", "num"), s = D.el("span"), acts = D.el("div", "acts"); n.appendChild(b); n.appendChild(s); f.appendChild(n); f.appendChild(D.el("span", "sp")); f.appendChild(acts);
    return { count: function (x, y) { b.textContent = x; s.textContent = y; }, buttons: function (list) { acts.textContent = ""; list.forEach(function (x) { if (x) { var z = D.btn("btn" + (x[2] ? " go" : ""), x[0], function () { if (!D.busy()) x[1].call(z); }); acts.appendChild(z); } }); }, box: f, hide: function () { f.hidden = true; f.textContent = ""; } };
  }

  // ==================== a rare disease ====================
  function rare(D, id, o) {
    var me = { id: id }, i, P, Q, ids, seen = [], did = {}, wrong = [], over = false, sure = 0, foot, C = root.Rounds, seed = (Math.random() * 1e9) | 0, listOf = [];
    function word(s) { return Rare.T[s.t][0]; }
    function callsOf(k) {
      var by = {}, order = []; P.of(k).forEach(function (s) { var site = Rare.d.sites[Rare.T[s.t][2]]; if (!by[site]) { by[site] = []; order.push(site); } by[site].push(s); });
      var shown = [], more = 0; order = order.slice(0, D.narrow() ? 6 : 8);
      var out = order.map(function (site) { var w = by[site].slice(0, 3); more += by[site].length - w.length; w.forEach(function (s) { shown.push(s); }); return { site: site, name: NAMES[site], text: D.cap(w.map(word).join("; ")), sound: null }; });
      return { list: out, shown: shown, more: more };
    }
    function learn(l) { l.forEach(function (s) { if (seen.indexOf(s.t) < 0) seen.push(s.t); }); }
    function ask() {
      if (D.busy()) return; D.closeCard(); did.ask = true; var l = P.of(0).slice(0, 9), n = P.of(3).slice(0, 4); learn(l); learn(n);
      D.say(l.length ? D.cap(l.map(word).join("; ")) + "." : "Nothing they have noticed beyond what brought them in.", n.length ? "In the notes: " + n.map(word).join("; ") + "." : l.length ? "What they and the family tell you" : ""); D.refresh();
    }
    async function look() {
      if (D.busy()) return; D.closeCard(); did.look = true; listOf = callsOf(1); if (!listOf.list.length) { D.say("Nothing to see from the outside.", "Try asking or testing."); return D.refresh(); }
      learn(listOf.shown); D.callouts(listOf.list); D.say("This is what you find.", listOf.more ? "And " + listOf.more + " smaller things." : ""); D.refresh(); if (D.room()) D.room().go("exam", 1100);
    }
    async function tests() {
      if (D.busy()) return; D.closeCard(); var l = callsOf(2), first = !did.tests; did.tests = true; D.setBusy(true);
      if (first) { D.say("Blood, pictures and tracings", "Everything at once, since there is no clock here", true); document.body.classList.add("dark"); if (D.room()) await D.room().scan(3200); } D.setBusy(false); if (!D.alive(me)) return;
      if (!l.list.length) { D.say("The tests are normal.", "That can be a clue too."); return D.refresh(); }
      learn(l.shown); D.callouts(l.list); D.say("This is what the tests show.", l.more ? "And " + l.more + " more in the report." : ""); D.refresh(); if (D.room()) D.room().go("exam", 900);
    }
    function back() { D.standBack(); D.say(seen.length ? D.cap(seen.slice(-7).map(function (t) { return Rare.T[t][0]; }).join("; ")) + "." : "Nothing yet.", seen.length > 7 ? seen.length + " signs found so far" : ""); D.refresh(); if (D.room()) D.room().go(did.tests ? "look" : "bed", 900); }
    function decide() {
      if (!D.$("card").hidden) return D.closeCard(); var c = D.openCard(this, "Which one is it?"); c.classList.add("wide");
      ids.forEach(function (x) { var r = Rare.R[x], b = row(D, r[1], r[2][0] ? "Also called " + r[2][0] : "", function () { choose(x); }); b.disabled = wrong.indexOf(x) >= 0; c.appendChild(b); });
      c.appendChild(D.el("p", "note", seen.length ? "All four share some of what you have found." : "You have not looked yet. This would be a guess.")); D.settle(c);
    }
    function choose(x) {
      D.closeCard(); if (x === i) return finish(); wrong.push(x); var off = seen.map(function (t) { return [Rare.shows(i, t) / Rare.shows(x, t), t]; }).sort(function (a, b) { return b[0] - a[0]; })[0];
      D.say("Not " + Rare.R[x][1] + ".", off && off[0] > 4 ? D.cap(Rare.T[off[1]][0]) + " is not on its list." : "It was close. The two share a great deal."); D.refresh();
    }
    function share(p) { return p.signs.filter(function (s) { return P.signs.some(function (z) { return z.t === s.t; }); }).length; }
    function second() { seed++; Q = Rare.person(i, seed * 7 + 13, P.who); }
    function counts() { var T = D.tags; T.you.firstChild.textContent = P.signs.length; T.you.lastChild.textContent = "signs, your patient"; T.other.firstChild.textContent = Q.signs.length; T.other.lastChild.textContent = "signs, " + share(Q) + " the same"; T.you.hidden = T.other.hidden = false; }
    async function finish() {
      over = true; var b = Rare.belief(ids, seen); sure = b[i]; second(); D.mode("after"); document.body.classList.add("dark"); C.mine.add(me.id, { ok: true, sure: Math.round(sure * 100), wrong: wrong.length });
      wordy(D, o.known ? P.who.line : wrong.length ? "Found it, after " + wrong.length + (wrong.length === 1 ? " wrong call" : " wrong calls") : sure < 0.5 ? "Right, on a guess" : "Right first time");
      D.say((o.known ? "This is " : "It is ") + Rare.R[i][1] + "." + (o.known ? "" : " What you found made it " + likely(sure) + " likely among the four."), "Beside them, someone else with the same disease.");
      if (D.room()) { D.room().close(); D.room().twin(true); D.room().go("twin", 1800); } counts(); D.refresh();
    }
    function another() { second(); counts(); var l = Q.of(1).concat(Q.of(0)).slice(0, 6).map(word); D.say("Same disease, different person: " + l.join("; ") + ".", share(Q) + " of " + Q.signs.length + " signs shared with your patient"); }
    function about() {
      if (D.panelOpen()) return D.closePanel(); var r = Rare.R[i];
      D.panel(r[1], function (p) {
        var df = D.el("p", null, "Loading"); p.appendChild(df); p.firstChild.style.marginTop = "14px"; Rare.about(i).then(function (a) { df.textContent = a[0] || "There is no short description of this one yet."; if (a[1].length) { dl.appendChild(D.el("dt", null, a[1].length > 1 ? "Genes" : "Gene")); dl.appendChild(D.el("dd", null, a[1].join(", "))); } }, function () { df.textContent = "The description could not be loaded."; });
        var dl = D.el("dl"); p.appendChild(dl); function add(t, x) { if (!x) return; dl.appendChild(D.el("dt", null, t)); dl.appendChild(D.el("dd", null, x)); }
        add("Begins", D.cap(r[3].map(function (b) { return STARTS[b]; }).join(", or "))); add("How it is passed on", r[5].map(function (x) { return INH[x]; }).join(". ")); if (r[7]) add("How common", common(r[7][1]) + (r[7][2] && r[7][2] !== "Worldwide" ? " (" + r[7][2] + ")" : "") + (/birth/i.test(r[7][0]) ? ", counted at birth" : ""));
        if (!o.known) { var B = Rare.best(i, ids, seen).slice(0, 3); if (B.length) { p.appendChild(D.el("h3", null, "What gave it away")); B.forEach(function (x) { p.appendChild(D.el("p", null, D.cap(Rare.T[x.t][0]) + ". Not expected in " + x.against.map(function (q) { return Rare.R[q][1]; }).join(", ") + ".")); }); } }
        p.appendChild(D.el("h3", null, "How often each sign appears")); p.appendChild(D.el("p", "note", "Gold: your patient has it. The bar is how many people with this disease do."));
        var ul = D.el("ul", "freq"); Rare.signs(i).forEach(function (s) { var li = D.el("li", P.signs.some(function (z) { return z.t === s.t; }) ? "has" : ""), bar = D.el("i"), a = D.el("a", null, D.cap(Rare.T[s.t][0])); a.href = "https://hpo.jax.org/browse/term/HP:" + Rare.T[s.t][6]; a.target = "_blank"; a.rel = "noopener"; bar.style.width = Math.max(2, s.f * 100) + "%"; li.appendChild(a); li.appendChild(D.el("span", null, r[10] ? Math.round(s.f * 100) + "%" : often(s.f))); li.appendChild(bar); ul.appendChild(li); }); p.appendChild(ul);
        var c = D.el("p", "note"), a2 = D.el("a", null, r[10] ? "The Monarch Initiative's page on this disease" : "Orphanet's page on this disease"); a2.href = r[10] ? "https://monarchinitiative.org/" + r[10][0] : "https://www.orpha.net/en/disease/detail/" + r[0]; a2.target = "_blank"; a2.rel = "noopener"; c.appendChild(a2); c.appendChild(document.createTextNode(r[10] ? ". Signs and how often: Human Phenotype Ontology, release " + Rare.d.hpo + ", counted in published patients, " + (r[10][1] < 20 ? "at most " + r[10][1] + " for any one sign, so read the percentages loosely" : "up to " + r[10][1] + " for one sign") + ". Name and description: Mondo, release " + Rare.d.mondo + ", CC BY 4.0. The patient is made up from those figures. No clinician has reviewed this page." : ". Disease data: Orphadata Science, Orphanet, © INSERM 1999, CC BY 4.0, version " + Rare.d.orphanet + ". Signs: Human Phenotype Ontology, release " + Rare.d.hpo + ", said more plainly in places. The patient is made up from those figures. No clinician has reviewed this page.")); p.appendChild(c);
      });
    }
    me.where = function () { return id; }; me.top = function () { return innerHeight; }; me.resize = function () {}; me.kind = "rare";
    me.refresh = function () {
      var ex = D.exam(), pn = me.pins; [["ask", "Ask", did.ask], ["look", "Examine", did.look], ["tests", "Test", did.tests]].forEach(function (x) { var p = pn[x[0]]; p.hidden = ex || over; p.lastChild.textContent = x[2] ? x[1] + " again" : x[1]; p.classList.toggle("done", !!x[2]); }); var nx = !did.ask ? "ask" : !did.look ? "look" : !did.tests ? "tests" : null; for (var k in pn) pn[k].classList.toggle("next", k === nx && !over);
      if (over) { foot.count(likely(sure).replace("over ", ">").replace("under ", "<"), "sure, from what you found"); if (o.known) foot.count(P.signs.length, "signs in this person"); foot.buttons([["What it is", about], ["Someone else with it", another], ["Share", function () { D.share(this, o.known ? "Someone with a rare disease" : "A rare disease, " + (wrong.length ? "found after " + wrong.length + " wrong" : "right first time") + ", " + likely(sure) + " sure\n"); }], ["Next patient", function () { D.admit(null, { kind: "rare" }); }, 1]]); }
      else { foot.count(seen.length, seen.length === 1 ? "sign found" : "signs found"); foot.buttons([ex ? ["Stand back", back, 1] : o.known ? ["What it is", finish, 1] : ["Decide", decide, 1]]); }
    };
    me.leave = function () { for (var k in me.pins) { me.pins[k].remove(); delete D.pins["r-" + k]; } D.tags.you.lastChild.textContent = "Your patient"; D.tags.other.lastChild.textContent = "Left untreated"; if (foot) foot.hide(); document.body.classList.remove("rare"); };
    me.pins = {};
    me.enter = async function () {
      document.body.classList.add("rare"); foot = strip(D); D.setBusy(true); await loadRare(); if (!D.alive(me)) return;
      if (o.row != null) i = o.row; else if (o.pool && o.pool.length) i = o.pool[Math.floor(Math.random() * o.pool.length)]; else if (id && Rare.codes[id] != null) i = Rare.codes[id]; else i = Math.floor(Math.random() * Rare.R.length);
      me.id = id = Rare.code(i); ids = Rare.choices(i, seed); P = Rare.person(i, seed); D.where();
      [["ask", "face", true, ask], ["look", "chest", false, look], ["tests", "arm", false, tests]].forEach(function (x) { D.pin("r-" + x[0], x[1], "", x[2], x[3]); me.pins[x[0]] = D.pins["r-" + x[0]]; });
      wordy(D, P.who.line); var why = P.of(0)[0] || P.of(1)[0] || P.signs[0]; seen.push(why.t); var hint = (o.known ? Rare.R[i][1] : "Four rare diseases could fit. There is no clock.") + (P.who.age < 16 && !D.fail() ? " Adult anatomy, scaled to a child." : ""); D.say("The worry: " + word(why) + ".", hint); D.refresh();
      var v = vit(P.who.age); D.setNow({ hr: v[0], rr: v[1], spo2: 98, sbp: v[2], dead: false });
      if (D.room()) { var txt = P.of(1).map(word).join(", "), look1 = root.Signs.read(txt || "well").look; D.room().tool("mri"); var sys = Rare.d.systems[Rare.R[i][6]], reg = { "Brain and nerves": ["brain", "spine"], Eyes: ["eyes", "brain"], "Skin, hair and nails": ["heart", "liver"], "Bones and joints": ["bones"], Muscles: ["muscles"], "Heart and vessels": ["heart", "aorta"], "Lungs and airway": ["lungs"], Belly: ["liver", "smallbowel", "colon"], "Kidneys and bladder": ["kidneys", "bladder"], "Blood and immune": ["spleen", "liver"], "Hormones and metabolism": ["liver", "brain"] }[sys] || ["brain"]; delete look1.sweat; var ok = await D.room().admit(P.who.sex, root.LibEngine.meshesFor(reg), root.LibEngine.meshesFor(reg.slice(0, 1)), P.who.age, look1); if (!D.alive(me)) return; D.$("sub").textContent = hint; if (ok) D.room().set(0, { hr: v[0], rr: v[1], spo2: 98, sbp: v[2], temp: 36.8, bad: 0.1, dead: false, treated: true }); }
      D.setBusy(false); D.refresh();
    };
    me.debug = function () { return { i: i, ids: ids, seen: seen, P: P, wrong: wrong, over: over, sure: sure }; };
    return me;
  }

  // ==================== a long-term illness ====================
  function long(D, id, o) {
    var me = { id: id, kind: "long", pins: {} }, L, c, s, phase = "meet", did = {}, found, tool, foot, shown = 0, seed = (Math.random() * 1e6) | 0, C = root.Rounds, last = "", timeline = null;
    function num(v) { var M = c.measure; return (M.digits ? (+v).toFixed(M.digits) : String(Math.round(v))); }
    function unit() { return c.measure.unit === "%" ? "%" : c.measure.unit ? " " + c.measure.unit : ""; }
    function span(m) { return m < 1.5 ? Math.max(1, Math.round(m * 4.35)) + " weeks" : m < 23 ? Math.round(m) + " months" : (Math.round(m / 12 * 10) / 10) + " years"; }
    function step() { return span(s.when(1)); }
    function gauge(k) {
      var G = D.$("gauge"); if (G.hidden) return; var v = k == null ? s.gap : at(s.path, k), x = val(v); D.$("gv").textContent = num(x) + unit(); D.$("gv").className = "num" + (v > 0.45 ? " w" : ""); D.$("gt").textContent = "Aim: " + num(c.measure.target) + unit(); draw(D.$("gl2"), k == null ? s.path.length - 1 : k, false);
    }
    function val(g) { var M = c.measure; return M.target + (M.worst >= M.target ? 1 : -1) * g * (Math.abs(M.worst - M.target) || 1); }
    function at(a, k) { var j = Math.min(a.length - 1, Math.floor(k)), z = Math.min(a.length - 1, j + 1); return a[j] + (a[z] - a[j]) * (k - j); }
    function alone(k) { var j = Math.floor(k), z = Math.min(L.VISITS, j + 1), M = c.measure, d = (M.worst >= M.target ? 1 : -1) * (Math.abs(M.worst - M.target) || 1), f = function (n) { return (s.alone(n) - M.target) / d; }; return f(j) + (f(z) - f(j)) * (k - j); }
    // The one number that matters, over time. Higher on the drawing is always worse, so every condition reads the same way.
    function draw(cv, upto, both) {
      var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      var x = cv.getContext("2d"), st = getComputedStyle(document.body), col = function (n) { return st.getPropertyValue(n).trim(); }, top = 8, base = h - (both ? 22 : 6), N = L.VISITS; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); function X(k) { return 9 + k / N * (w - 18); } function Y(g) { return base - Math.max(0, Math.min(1.2, g)) / 1.2 * (base - top); }
      function line(f, to, color, fill) { x.beginPath(); for (var k = 0; k <= to + 1e-6; k += 0.1) x[k ? "lineTo" : "moveTo"](X(Math.min(k, to)), Y(f(Math.min(k, to)))); x.strokeStyle = color; x.lineWidth = 2.5; x.lineJoin = "round"; x.stroke(); if (fill) { x.lineTo(X(to), base); x.lineTo(X(0), base); x.closePath(); x.globalAlpha = 0.14; x.fillStyle = color; x.fill(); x.globalAlpha = 1; } }
      x.strokeStyle = col("--line"); x.lineWidth = 1; x.beginPath(); x.moveTo(X(0), Y(0)); x.lineTo(X(N), Y(0)); x.stroke(); if (both) line(alone, N, col("--bad"), true); line(function (k) { return at(s.path, k); }, both ? s.path.length - 1 : upto, col("--gold"));
      if (both) { x.font = "13px " + col("--sans"); x.fillStyle = col("--muted"); x.textAlign = "left"; x.fillText("First visit", X(0), h - 4); x.textAlign = "right"; x.fillText(span(s.when(N)), X(N), h - 4); x.textAlign = "center"; x.fillText("closer to the line is better", w / 2, h - 4); x.strokeStyle = col("--fg"); x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(upto), 2); x.lineTo(X(upto), base); x.stroke(); x.beginPath(); x.arc(X(upto), base, 8, 0, 7); x.fillStyle = col("--gold"); x.fill(); x.strokeStyle = col("--bg"); x.lineWidth = 3; x.stroke(); }
    }
    function look() { if (D.busy()) return; D.closeCard(); did.look = true; if (!found.found.length) { D.say(D.cap(found.rest.join(", ") || "A normal exam") + ".", "That is common with this kind of illness."); return D.refresh(); } D.callouts(found.found); D.say(found.rest.length ? D.cap(found.rest.join(", ")) + "." : "This is what you find.", found.later.length ? "Not now, but also listed: " + found.later.join("; ") + "." : ""); D.refresh(); if (D.room()) D.room().go("exam", 1100); }
    async function test() {
      if (D.busy()) return; D.closeCard(); did.test = true; D.setBusy(true); D.say(tool.kind === "bedside" ? "Listening and looking harder" : "Waiting for the result", tool.name, true); document.body.classList.add("dark"); if (D.room()) await D.room().scan(3200); D.setBusy(false); if (!D.alive(me)) return;
      D.say(c.sign + ".", c.test); if (D.room()) D.room().go("look", 900); D.refresh();
    }
    function back() { D.standBack(); D.say(D.cap(c.exam) + "."); D.refresh(); if (D.room()) D.room().go(did.test ? "look" : "bed", 900); }
    function decide() { if (!D.$("card").hidden) return D.closeCard(); var k = D.openCard(this, "What is it?"); s.choices.forEach(function (x) { var b = row(D, L.BY[x].label, "", function () { name(x); }); b.disabled = s.wrong.indexOf(x) >= 0; k.appendChild(b); }); k.appendChild(D.el("p", "note", "A wrong call uses up a visit, which is " + step() + " here.")); D.settle(k); }
    async function name(x) {
      D.closeCard(); if (x === id) { s.act("name", x); return begin(); }
      var was = s.visit; s.act("name", x); D.setBusy(true); await play(was, s.visit, 1200); D.setBusy(false); if (!D.alive(me)) return; D.say("No better after " + step() + ". It was not " + D.low(L.BY[x].label) + ".", "One visit gone"); if (s.over) return finish(); D.refresh();
    }
    function begin() {
      phase = "care"; document.body.classList.remove("dark"); if (D.room()) { D.room().close(); D.room().go("bed", 900); } D.$("gauge").hidden = false; D.$("gn").textContent = c.measure.name; gauge();
      D.say("It is " + D.low(c.label) + ". " + (L.VISITS - s.visit) + " visits, " + span(s.when(L.VISITS) - s.when(s.visit)) + ". One thing at a time.", c.mechanism); D.refresh();
    }
    async function play(a, b, ms) { await D.pass(ms, function (e) { shown = a + (b - a) * e; gauge(shown); return shown; }); shown = b; gauge(b); }
    function plan() {
      if (!D.$("card").hidden) return D.closeCard(); var k = D.openCard(this, "This visit"), n = s.next(); k.classList.add("wide");
      if (n) k.appendChild(row(D, D.cap(n.name), "Watch for: " + n.watch.charAt(0).toLowerCase() + n.watch.slice(1), function () { go("step"); }));
      if (s.step) k.appendChild(row(D, "Ask how the treatment is really going", "Missed doses and side effects do not announce themselves", function () { go("ask"); }));
      if (s.habit < 1) k.appendChild(row(D, D.cap(c.habit.name), s.habit ? "Keep at it" : "Their part, with your help", function () { go("habit"); }));
      k.appendChild(row(D, "Change nothing", "See them again in " + step(), function () { go("wait"); })); D.settle(k);
    }
    async function go(kind) {
      D.closeCard(); var was = s.visit, a = val(s.gap), n = s.next(), r = s.act(kind); if (!r.ok) return; D.setBusy(true); await play(was, s.visit, 1500); D.setBusy(false); if (!D.alive(me)) return;
      var b = val(s.gap), better = s.path[s.visit] < s.path[was] - 0.02, worse = s.path[s.visit] > s.path[was] + 0.02, line = c.measure.name + " " + num(a) + " to " + num(b) + unit() + ".";
      var t = kind === "step" ? D.cap(n.name) + "." : kind === "ask" ? (r.found >= 88 ? "Nearly every dose is taken." : "Only about " + Math.round(r.found / 5) * 5 + "% was being taken. You work out why, together.") : kind === "habit" ? D.cap(c.habit.name) + "." : "Nothing changed.";
      if (r.flare) t = c.flare + "."; D.say(t + " " + line, span(s.when(1)) + " later" + (r.flare ? ", a setback" : better ? ", better" : worse ? ", worse" : ", about the same")); if (D.room()) body(); if (s.over) return finish(); D.refresh();
    }
    function body() { var v = vit(root.Signs.age(c.patient) == null ? 40 : root.Signs.age(c.patient)), g = Math.min(1, s.gap); if (D.room()) D.room().set(0, { hr: Math.round(v[0] * (1 + 0.12 * g)), rr: Math.round(v[1] * (1 + 0.15 * g)), spo2: 97, sbp: v[2], temp: 36.8, bad: Math.min(0.9, g * 0.7), dead: false, treated: s.step > 0 }); }
    async function finish() {
      phase = "after"; D.mode("after"); document.body.classList.add("dark"); D.$("gauge").hidden = true; var h = s.harmAt(L.VISITS), n = c.harm.never, f = (n - h) / (n - c.harm.best); if (!o.known) C.mine.add(me.id, { ok: f > 0.3, sure: Math.max(0, Math.min(100, Math.round(f * 100))), wrong: s.wrong.length });
      wordy(D, s.step === 0 && s.habit === 0 ? "Left to run its course" : f > 0.62 ? "Well looked after" : f > 0.38 ? "Partly under control" : "Control came late"); D.say("After " + span(s.when(L.VISITS)) + " with " + D.low(c.label) + ".", c.harm.label + ", simulated: " + Math.round(h) + "% for your patient, " + Math.round(n) + "% left alone.");
      if (D.room()) { D.room().close(); D.room().twin(true); D.room().set(1, { hr: 84, rr: 18, spo2: 95, sbp: 130, temp: 36.8, bad: 0.7, dead: false, treated: false }); D.room().go("twin", 1800); } D.tags.you.hidden = D.tags.other.hidden = false; D.refresh(); await D.pass(3800, function (e) { show(L.VISITS * e); return e; });
    }
    function show(k) { shown = k; function h(f) { var j = Math.floor(k), z = Math.min(L.VISITS, j + 1); return Math.round(f(j) + (f(z) - f(j)) * (k - j)) + "%"; } D.tags.you.firstChild.textContent = h(s.harmAt); D.tags.other.firstChild.textContent = h(s.neverAt); if (timeline) { draw(timeline.lastChild, k, true); timeline.firstChild.value = Math.round(k / L.VISITS * 1000); timeline.firstChild.setAttribute("aria-valuetext", span(s.when(k)) + ". Your patient " + h(s.harmAt) + ", left alone " + h(s.neverAt)); foot.count(k < 0.05 ? "Start" : span(s.when(k)), "since the first visit"); } }
    function nameOf(a) { return a.kind === "name" ? "Treated for " + D.low(L.BY[a.arg].label) : a.kind === "ask" ? "Asked how it was going" : a.kind === "habit" ? D.cap(c.habit.name) : a.kind === "wait" ? "Changed nothing" : D.cap(a.name || "Treatment"); }
    function why() {
      if (!D.$("card").hidden) return D.closeCard(); var k = D.openCard(this, "What mattered"), base = s.harmAt(L.VISITS), n = 0; k.classList.add("wide");
      s.acts.forEach(function (a, j) {
        if (a.kind === "step") a.name = c.steps[n++].name; var alt = L.replay(id, s.acts.map(function (z, y) { return y === j || z.kind === "name" ? { kind: "wait" } : { kind: z.kind, arg: z.arg }; })), d = Math.round(alt.harmAt(L.VISITS) - base), b = D.btn("pickrow step", null, function () { D.closeCard(); rewind(j); });
        b.appendChild(D.el("b", null, nameOf(a))); b.appendChild(D.el("em", d > 0 ? "gain" : a.kind === "name" ? "cost" : "", a.kind === "name" ? "lost a visit" : a.kind === "wait" ? "" : d > 0 ? "saved " + d + (d === 1 ? " point" : " points") : "no change")); b.appendChild(D.el("small", null, "At " + (a.visit ? span(s.when(a.visit)) : "the first visit") + ". " + c.measure.name + " " + num(val(a.from)) + " to " + num(val(a.to)) + unit() + (s.flares.indexOf(a.visit + 1) >= 0 ? ", with a setback" : "") + ". Go back to here")); k.appendChild(b);
      });
      k.appendChild(D.el("p", "note", "Each figure comes from replaying the years without that one visit. Played as well as it can be, this ends at about " + Math.round(L.best(id)) + "% instead of " + Math.round(base) + "%. How strong each step is, and how fast habits fade, are teaching settings, not trial results.")); k.appendChild(D.provenance(id)); D.settle(k);
    }
    function rewind(j) {
      var acts = s.acts.slice(0, j); s = L.create(id, { blind: !o.known, seed: seed }); acts.forEach(function (a) { s.act(a.kind, a.arg); }); s.dx = true; if (D.panelOpen()) D.closePanel(); D.mode("play"); D.tags.you.hidden = D.tags.other.hidden = true; if (D.room()) { D.room().twin(false); D.room().close(); D.room().go("bed", 1200); body(); } document.body.classList.remove("dark"); timeline = null; phase = "care"; shown = s.visit; D.$("gauge").hidden = false; gauge(); D.say("You are back at " + (s.visit ? span(s.when(s.visit)) : "the first visit") + ".", "Try a different next move."); D.refresh();
    }
    function about() {
      if (D.panelOpen()) return D.closePanel(); D.panel(c.label, function (p) { var e = D.el("p", null, c.mechanism); e.style.marginTop = "14px"; p.appendChild(e); var dl = D.el("dl"); [["Who gets it", c.who], ["What they notice", c.symptoms], ["What you find", c.exam], ["How it is confirmed", c.test + ". " + c.sign], ["Treatment, in the order used here", c.steps.map(function (x, j) { return (j + 1) + ". " + x.name + ". Watch for: " + x.watch.charAt(0).toLowerCase() + x.watch.slice(1); }).join(". ") + "."], ["Their own part", D.cap(c.habit.name)], ["Mistaken for", c.mimics], ["ICD-10-CM", c.code[0] + ", " + c.code[1]]].forEach(function (x) { dl.appendChild(D.el("dt", null, x[0])); dl.appendChild(D.el("dd", null, x[1])); }); p.appendChild(dl); p.appendChild(D.provenance(id)); });
    }
    me.where = function () { return me.id; }; me.top = function () { return D.$("gauge").hidden ? innerHeight : D.$("gauge").getBoundingClientRect().top; }; me.resize = function () { if (timeline) draw(timeline.lastChild, shown, true); else gauge(); };
    me.refresh = function () {
      var ex = D.exam(), meet = phase === "meet"; me.pins.look.hidden = me.pins.test.hidden = ex || !meet; me.pins.look.lastChild.textContent = did.look ? "Look again" : "Examine"; me.pins.test.lastChild.textContent = did.look ? tool.name : "Test"; me.pins.look.classList.toggle("done", !!did.look); me.pins.test.classList.toggle("done", !!did.test); me.pins.look.classList.toggle("next", !did.look); me.pins.test.classList.toggle("next", !!did.look && !did.test);
      if (phase === "after") {
        if (!timeline) { foot.buttons([["What mattered", why], ["About it", about], ["Share", function () { D.share(this, "A long-term illness over " + span(s.when(L.VISITS)) + "\n" + c.harm.label + ": " + Math.round(s.harmAt(L.VISITS)) + "%, against " + c.harm.never + "% left alone\n"); }], ["Next patient", function () { D.admit(null, { kind: "long" }); }, 1]]); timeline = D.el("div", "rail"); var i = D.el("input"); i.type = "range"; i.min = 0; i.max = 1000; i.step = 1; i.setAttribute("aria-label", "Time since the first visit"); i.addEventListener("input", function () { D.stop(); show(i.value / 1000 * L.VISITS); }); timeline.appendChild(i); timeline.appendChild(D.el("canvas")); foot.box.appendChild(timeline); }
        return;
      }
      foot.count(meet ? "First visit" : "Visit " + (s.visit + 1) + " of " + L.VISITS, meet && !s.visit ? "nothing is urgent" : s.visit ? span(s.when(s.visit)) + " in" : step() + " between visits");
      foot.buttons([ex ? ["Stand back", back, 1] : meet ? ["Decide", decide, 1] : ["This visit", plan, 1]]);
    };
    me.leave = function () { D.$("gauge").hidden = true; for (var k in me.pins) { me.pins[k].remove(); delete D.pins["l-" + k]; } if (foot) foot.hide(); document.body.classList.remove("longterm"); };
    me.enter = async function () {
      document.body.classList.add("longterm"); foot = strip(D); D.setBusy(true); L = await loadLong(); if (!D.alive(me)) return;
      var a = o.pool && o.pool.length ? o.pool : L.ORDER, hit = id && L.ORDER.filter(function (x) { return longCode(x) === id; })[0]; id = o.name || hit || a[Math.floor(Math.random() * a.length)]; c = L.BY[id]; me.id = longCode(id); s = L.create(id, { blind: !o.known, seed: seed }); found = root.Signs.read(c.exam); tool = root.Signs.tool(c.test); D.where();
      D.pin("l-look", "chest", "", false, look); D.pin("l-test", "scan", "", true, test); me.pins = { look: D.pins["l-look"], test: D.pins["l-test"] };
      wordy(D, c.patient); D.say(D.cap(c.symptoms) + ".", o.known ? c.label : ""); D.refresh(); var y = root.Signs.age(c.patient), v = vit(y == null ? 40 : y); D.setNow({ hr: v[0], rr: v[1], spo2: 98, sbp: v[2], dead: false });
      if (D.room()) { D.room().tool(tool.kind); var ok = await D.room().admit(c.sex === "f" ? "f" : "m", root.LibEngine.meshesFor(c.regions), root.LibEngine.meshesFor(c.regions.slice(0, 1)), y, found.look); if (!D.alive(me)) return; D.$("sub").textContent = o.known ? c.label : y != null && y < 16 && !D.fail() ? "Adult anatomy, scaled to a child." : "Nothing is urgent here."; if (ok) body(); }
      D.setBusy(false); if (o.known) begin(); else D.refresh();
    };
    me.debug = function () { return { id: id, s: s, phase: phase }; };
    return me;
  }

  root.Clinic = { make: function (D, id, o) { return (o.kind || (/^q-/.test(id || "") ? "rare" : "long")) === "rare" ? rare(D, id, o) : long(D, id, o); }, rare: loadRare, long: loadLong, longCode: longCode, build: make, rng: rng };
  if (typeof module === "object" && module.exports) module.exports = root.Clinic;
})(typeof window !== "undefined" ? window : globalThis);
