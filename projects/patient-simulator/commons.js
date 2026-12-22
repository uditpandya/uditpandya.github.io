/*
 * Synthetic Patient Simulator: the days, your own record, and the shared one.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * Three separate things, each off or harmless by default:
 *   the days     which patient belongs to which date, worked out in the browser, the same for everyone
 *   my record    kept on this device only, and only after the switch is on; switching off deletes it
 *   the commons  how cases are played, without names or accounts (server/schema.sql). With no address set below, none of it
 *                appears and nothing is ever sent.
 */
(function (root) {
  "use strict";
  var AT = root.SIM_COMMONS || { url: "", key: "" };                   // the public key of the simulator's own project
  var DAY0 = Date.UTC(2026, 11, 22), KEY = "sim.record", SEND = "sim.commons";
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; }
  function code(id) { return "p-" + ("0000" + hash("case:" + id).toString(36)).slice(-5); }      // an address that does not give the diagnosis away
  function today(d) { d = d || new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5) + 1); }
  // These five read as deliberate self-poisoning. They stay in the list for anyone who looks for them, and are never picked for you.
  var ASK = ["acetaminophen-overdose", "salicylate-overdose", "tca-overdose", "organophosphate", "ccb-overdose"];
  function offered(ids) { return ids.filter(function (i) { return ASK.indexOf(i) < 0; }); }
  function ofDay(ids, n) { var o = offered(ids).sort(function (a, b) { return hash("ward:" + a) - hash("ward:" + b); }); return o[(n - 1) % o.length]; }

  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var mine = {
    on: function () { return !!get(KEY); }, all: function () { return get(KEY) || {}; },
    set: function (on) { return on ? get(KEY) ? true : put(KEY, {}) : put(KEY, null); },
    add: function (id, r) { var a = get(KEY); if (!a) return; a[id] = { n: (a[id] ? a[id].n : 0) + 1, day: today(), sure: r.sure, wrong: r.wrong, ok: r.ok }; put(KEY, a); },
    weak: function (r) { return !r.ok || r.wrong > 0 || r.sure < 50; }
  };
  // Mostly someone new, and now and then someone who caught you out, but never on the same day.
  function next(ids, last, rnd) {
    rnd = rnd || Math.random; ids = offered(ids); var a = mine.all(), t = today(), fresh = ids.filter(function (i) { return !a[i] && i !== last; }), again = ids.filter(function (i) { return a[i] && i !== last && mine.weak(a[i]) && a[i].day < t; });
    var from = again.length && (!fresh.length || rnd() < 0.33) ? again : fresh.length ? fresh : ids.filter(function (i) { return i !== last; }); return from[Math.floor(rnd() * from.length)];
  }

  // ---------- the same illness in someone less well to begin with ----------
  // A failing liver was tried and dropped: in most of these illnesses the model shows no difference, and saying otherwise would mislead.
  // One change to the typical patient, worked through by physio.js and chem.js. Only offered where it is believable and is not the illness itself.
  var KIN = {
    r: { v: { low: 1 }, name: "frail, with little in reserve", line: "Frail, with little in reserve", why: "Being frail" },
    a: { v: { anemia: 1 }, name: "anemic for months", line: "Also anemic for months", why: "Anemia" },
    k: { v: { kidney: 2 }, name: "with failed kidneys", line: "Also living with failed kidneys", why: "Failed kidneys" }
  };
  function kin(m, years) {
    var t = [m.lab.patient, m.label, m.where, m.mechanism, m.diff && m.diff.exam, m.keywords].join(" ").toLowerCase(), o = [], marks = (m.lab.markers || []).map(function (x) { return x.label; }).join(" "); if (years == null || years < 18 || /climb|runner|athlete|soldier|recruit|swim|player|div(er|ed)|rider|motorcycl|skier|surfer|hik(er|ing)|snorkel|healthy|marathon|trek/.test(t.split(m.label.toLowerCase())[0])) return o;
    function near(r) { return m.regions.some(function (x) { return r.test(x); }); }
    if (years >= 60) o.push("r");
    if (m.system !== "blood" && !/an[a]?emi|bleed|pale\b/.test(t) && !/hemoglobin|hematocrit/i.test(marks)) o.push("a");
    if (years >= 40 && m.system !== "women" && !/kidney|dialysis|urin|pregnan|birth/.test(t) && !near(/kidney|bladder/)) o.push("k");
    return o;
  }
  // The list a given day draws from: whatever was in the library when that day came.
  function upTo(models, ids, n) { return ids.filter(function (i) { return (models[i].since || 1) <= n; }); }

  function call(fn, body) { return fetch(AT.url.replace(/\/$/, "") + "/rest/v1/rpc/" + fn, { method: "POST", credentials: "omit", referrerPolicy: "no-referrer", headers: { "content-type": "application/json", apikey: AT.key }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.text().then(function (t) { return t ? JSON.parse(t) : null; }); }); }
  var commons = {
    here: !!(AT.url && AT.key), on: function () { return commons.here && get(SEND) === true; }, set: function (on) { return put(SEND, on ? true : null); },
    record: function (r) { if (commons.on()) call("sim_record_run", { p_case: r.id, p_steps: r.steps.slice(0, 40), p_wrong: r.wrong.slice(0, 12), p_treated: r.ok, p_sure: r.sure, p_risk: r.risk }).catch(function () { /* a lost record is no loss to the player */ }); },
    summary: function (id) { return call("sim_case_summary", { p_case: id }); }, flag: function (f) { return call("sim_send_flag", { p_case: f.id, p_about: f.about, p_who: f.who, p_note: f.note }); }
  };
  root.Rounds = { code: code, today: today, ofDay: ofDay, mine: mine, next: next, KIN: KIN, kin: kin, upTo: upTo, commons: commons };
  if (typeof module === "object" && module.exports) module.exports = root.Rounds;
})(typeof window !== "undefined" ? window : globalThis);
