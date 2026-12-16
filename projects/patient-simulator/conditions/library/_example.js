/*
 * Condition library: example spec (aortic dissection). Copy this shape.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var DAY = 24;
  S.define({
    id: "aortic-dissection",
    label: "Aortic dissection",
    system: "heart",
    region: ["aorta", "heart"],
    patient: "62-year-old man with long-standing high blood pressure",
    sex: "m",
    keywords: ["aortic dissection", "dissection", "tearing (chest|back) pain"],
    code: ["I71.010", "Dissection of ascending aorta"],
    where: "Ascending aorta, tearing down toward the arch and beyond",
    mechanism: "A tear in the inner lining lets blood force the layers of the aortic wall apart. The false channel can rupture, block branch arteries, or tear back into the heart.",
    facts: {
      who: "Older adults with high blood pressure; younger people with Marfan syndrome or cocaine use",
      onset: "Sudden, worst at the start",
      symptoms: "Tearing pain in the chest that moves to the back, fainting, stroke-like weakness",
      exam: "Blood pressure differs between the arms; new murmur of a leaking aortic valve",
      test: "CT angiogram of the chest, or bedside echo when unstable",
      sign: "Widened mediastinum on chest X-ray; a flap inside the aorta on CT",
      treatment: "Lower heart rate and pressure at once, then emergency surgery to replace the ascending aorta",
      clock: "Hours: without surgery, risk of death climbs about 1 to 2 percent an hour early on",
      ifDelayed: "Rupture into the sac around the heart, stroke, heart attack, death",
      mimics: "Heart attack. Clot-busting drugs given for a mistaken heart attack can be fatal."
    },
    clock: { max: 7 * DAY, log: true },
    harm: { label: "Chance of death without care" },
    baseline: { hr: 72, sbp: 124, rr: 14, spo2: 98, temp: 36.8 },
    course: [
      { t: 0, hr: 104, sbp: 182, rr: 22, spo2: 97, temp: 36.8, harm: 1, stage: "The inner lining tears; blood splits the wall", ecg: "tachy" },
      { t: 1, hr: 108, sbp: 176, rr: 22, spo2: 97, temp: 36.8, harm: 4, stage: "False channel spreading along the aorta" },
      { t: 6, hr: 112, sbp: 150, rr: 24, spo2: 96, temp: 37.0, harm: 12, stage: "Branch arteries starting to be squeezed" },
      { t: 24, hr: 124, sbp: 118, rr: 26, spo2: 95, temp: 37.4, harm: 30, stage: "Blood leaking toward the sac around the heart" },
      { t: 48, hr: 136, sbp: 82, rr: 30, spo2: 92, temp: 37.4, harm: 50, stage: "Tamponade: the heart is squeezed and failing", ecg: "low" },
      { t: 72, hr: 0, sbp: 0, rr: 0, spo2: 0, temp: 36.0, harm: 100, stage: "Rupture; circulation has stopped", ecg: "flat" }
    ],
    markers: [
      { label: "Lactate", unit: "mmol/L", at: [[0, 1.1], [6, 1.8], [24, 3.2], [48, 6.5], [72, 11]], after: 1.2, digits: 1 }
    ],
    events: [
      [0, "symptom", "Sudden tearing pain in the chest, moving to the back"],
      [0.3, "test", "Blood pressure 30 points lower in the left arm than the right"],
      [0.6, "test", "ECG shows no ST elevation"],
      [1, "test", "CT angiogram: flap in the ascending aorta (Stanford type A)"],
      [6, "warning", "Weak pulse in one leg as the flap closes off its artery"],
      [24, "warning", "New diastolic murmur: the aortic valve is leaking"],
      [48, "warning", "Muffled heart sounds and low pressure: blood around the heart"],
      [72, "warning", "Rupture"]
    ],
    treat: {
      name: "Emergency surgery to replace the ascending aorta, after beta blockers lower heart rate and pressure",
      short: "Surgery",
      at: [3, 12, 36],
      default: 0,
      recover: 5 * DAY,
      keep: 0.25,
      ecg: "normal",
      events: [
        [-0.5, "treatment", "IV beta blocker brings heart rate under 60 and pressure down"],
        [0, "treatment", "Surgery: torn segment replaced with a graft"],
        [12, "milestone", "Off the ventilator in intensive care"],
        [5 * DAY, "milestone", "Home soon; blood pressure control for life, yearly scans"]
      ],
      stages: [[0, "In surgery: graft replacing the torn aorta"], [12, "Recovering in intensive care"], [3 * DAY, "On the ward, healing"]]
    },
    chain: [
      { label: "Tear in the inner lining", at: 0 },
      { label: "Blood splits the wall layers", at: 0.05, why: "High pressure drives blood into the wall" },
      { label: "Branch arteries squeezed", at: 6, why: "The false channel presses on the arteries it passes" },
      { label: "Stroke, kidney or gut damage", at: 12, row: 3, why: "Organs downstream lose their blood supply" },
      { label: "Blood around the heart", at: 24, row: 3, from: 1, why: "The tear runs back toward the heart" },
      { label: "Shock and death", at: 48, why: "A squeezed heart cannot fill" }
    ]
  });
})(typeof window !== "undefined" ? window.SimCore : require("../../library.js"));
