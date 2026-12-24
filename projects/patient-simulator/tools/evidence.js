/*
 * Published outcomes for treated patients, and the part of each simulated course they are compared with.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * Every number here was found through PubMed and read from the study's abstract. None of it is this project's own data.
 *
 * Fields
 *   id, who          the condition, and which patients the study counted
 *   pct              the share of those patients who met the study's bad outcome
 *   from, to         hours after onset: the stretch of the simulated course that matches when the study's patients were
 *                    treated. It must lie inside that condition's own benchmark treatment times, because treating outside
 *                    them is not what the study describes; tests/evidence.test.js fails if it does not.
 *   doi or pmid      the source
 *   was              treat.keep before this check changed it (absent when nothing changed)
 *   fair: false      the study was found but cannot judge the model, with why. Not used to change anything.
 *
 * The rule: a setting changes only when the simulator is out by more than a factor of two against a fair comparison.
 * Then treat.keep, the share of harm that stays after treatment, moves to the nearest 0.05 that matches, up to 0.9.
 * Choosing the window, and judging whether a study's patients resemble the simulated one, are both judgment calls.
 */
"use strict";
const rows = [
  // Infection and immune
  { id: "septic-shock", who: "First hour of low blood pressure", pct: 20.1, from: 4, to: 5, doi: "10.1097/01.CCM.0000217961.75225.E9", was: .3 },
  { id: "septic-shock", who: "All septic shock, pooled", pct: 34.7, from: 4, to: 18, doi: "10.1186/s13054-020-02950-2", was: .3 },
  { id: "bacterial-meningitis", who: "Adults, meningococcal", pct: 7, from: 3, to: 12, doi: "10.1097/MD.0b013e318180a6b4" },
  { id: "meningococcemia", who: "All invasive meningococcal disease, pooled", pct: 8.3, from: 4, to: 14, doi: "10.1016/j.vaccine.2019.04.020" },
  { id: "severe-pneumonia", who: "Intensive care, placebo arm", pct: 11.9, from: 18, to: 48, doi: "10.1056/NEJMoa2215145" },
  { id: "necrotizing-fasciitis", who: "Surgery within 12 hours", pct: 14, from: 24, to: 36, doi: "10.1097/TA.0000000000001857" },
  { id: "necrotizing-fasciitis", who: "Surgery after 12 hours", pct: 25.8, from: 36, to: 60, doi: "10.1097/TA.0000000000001857" },
  { id: "severe-malaria", who: "Adults given artesunate", pct: 15, from: 48, to: 84, doi: "10.1016/S0140-6736(05)67176-0" },
  { id: "infective-endocarditis", who: "All types, European registry", pct: 17.1, from: 48, to: 240, doi: "10.1093/eurheartj/ehz620", was: .3 },
  { id: "tetanus", who: "United States, 1998 to 2000", pct: 18, from: 12, to: 72, pmid: "12825541" },
  { id: "toxic-shock", who: "Children, 3% to 5%", pct: 4, from: 4, to: 20, doi: "10.2165/00148581-200507010-00002" },
  { id: "brain-abscess", who: "Recent decades, pooled", pct: 10, from: 120, to: 240, doi: "10.1212/WNL.0000000000000172" },
  { id: "tb-meningitis", who: "Adults, pooled", pct: 24.7, from: 200, to: 400, doi: "10.1186/s12890-019-0966-8", was: .3 },
  { id: "cryptococcal-meningitis", who: "Adults with HIV, best trial arm at 10 weeks", pct: 24.8, from: 100, to: 200, doi: "10.1056/NEJMoa2111904", was: .2 },
  { id: "rmsf", who: "Treated after day 5 of illness", pct: 22.9, from: 74, to: 150, doi: "10.1093/clinids/20.5.1118", was: .1 },
  { id: "typhoid-perforation", who: "Perforated bowel, pooled", pct: 16.3, from: 4, to: 15, doi: "10.1016/S1473-3099(25)00551-1", was: .1 },
  { id: "sbp", who: "Fluid sampled within 12 hours of arrival", pct: 13, from: 12, to: 24, doi: "10.1038/ajg.2014.212", was: .4 },
  { id: "sbp", who: "Fluid sampled at 12 to 72 hours", pct: 27, from: 24, to: 84, doi: "10.1038/ajg.2014.212", was: .4 },
  { id: "nec", who: "Confirmed disease, pooled", pct: 23.5, from: 10, to: 24, doi: "10.1016/j.jpeds.2019.11.011" },
  { id: "nec", who: "Needed surgery, pooled", pct: 34.5, from: 12, to: 24, doi: "10.1016/j.jpeds.2019.11.011", fair: false, why: "The babies who needed surgery are the sicker half of the same group, not a group treated later, so a delay curve cannot be read against them." },
  { id: "anaphylaxis", who: "Deaths per hospital admission for food anaphylaxis", pct: .3, from: 1 / 12, to: .4, doi: "10.1136/bmj.n251", fair: false, why: "Most admissions for anaphylaxis are not the airway-threatening case this condition describes, so the share who die is far lower than for this patient." },

  // Pregnancy, women's and men's health
  { id: "amniotic-fluid-embolism", who: "United States, 20 years of hospital records", pct: 17.7, from: .05, to: .25, doi: "10.1016/j.ejogrb.2023.12.034" },
  { id: "shoulder-dystocia", who: "Newborn harm after a shoulder dystocia", pct: 8.1, from: .03, to: .1, doi: "10.1055/a-2589-3709" },
  { id: "uterine-rupture", who: "Perinatal death after a rupture", pct: 13, from: .3, to: 1, pmid: "31238682" },

  // Heart, lungs, poisoning, metabolism
  { id: "lad", who: "Muscle lost of the muscle at risk, treated about 3 hours in", pct: 45, from: 2.5, to: 3.5, doi: "10.1093/eurheartj/ehu331" },
  { id: "pulmonary-embolism", who: "Obstructive shock: death or resuscitation in hospital", pct: 15.8, from: .75, to: 3.5, doi: "10.1093/ehjacc/zuab038" },
  { id: "heat-stroke", who: "Exertional heat stroke in intensive care, 90 days", pct: 12.2, from: .25, to: 2, doi: "10.1016/j.ajem.2022.08.042" },
  { id: "severe-hypoglycemia", who: "Admitted after an emergency visit", pct: 10, from: 1, to: 3, doi: "10.1016/j.numecd.2014.05.012" },
  { id: "organophosphate", who: "Pesticide self-poisoning, generally above 15%", pct: 15, from: .5, to: 3, doi: "10.1016/S0140-6736(07)61202-1", was: .1 },
  { id: "paraquat-poisoning", who: "Acute poisoning, 60-day mortality, 161 of 213, with and without hemoperfusion", pct: 75.6, from: 2, to: 12, doi: "10.3390/toxics8040084", was: .35 },
  { id: "cyanide-poisoning", who: "Smoke inhalation given hydroxocobalamin by a fire brigade", pct: 58.3, from: .2, to: .6, doi: "10.1080/15563650600811870", fair: false, why: "Thirty-eight of those 101 people were already in cardiac arrest when the crew reached them, so the group is far sicker than a patient treated within the hour." },

  // Checked after the first pass, and within range without a change
  { id: "cord-prolapse", who: "Perinatal death, high-income countries, 6% to 10%", pct: 8, from: .1, to: .4, doi: "10.1016/j.ajog.2021.06.077" },
  { id: "local-anesthetic-toxicity", who: "Deaths among published cases of the toxicity", pct: 4.3, from: .07, to: .2, doi: "10.1097/AAP.0000000000000721" },

  // Found, and cannot judge the model
  { id: "massive-hemoptysis", who: "Hemoptysis deaths after artery embolization", pct: .8, from: .5, to: 1, doi: "10.1186/s12890-024-03244-x", fair: false, why: "Those trials counted coughing blood of any size, most of it far short of the airway filling faster than it can be cleared, which is what this condition describes." },
  { id: "opioid-overdose", who: "Survived to discharge after an opioid cardiac arrest", pct: 9, from: .05, to: .1166, doi: "10.1016/j.resuscitation.2026.111139", fair: false, why: "Everyone counted there had already arrested before the crew arrived, so the group cannot speak to a patient who still has a pulse when naloxone is given." },
  { id: "crao", who: "Eyes whose sight improved on its own, 22%", pct: 78, from: 1, to: 4, doi: "10.1016/j.ajo.2005.03.038", fair: false, why: "That cohort counted whether sight improved at all; this condition measures how much retina dies, and the two do not convert." }
];

// Conditions whose delay cost is large enough to matter and that were searched, where no published rate could be matched to a
// patient treated at a known time. Kept so the gaps are visible rather than silent.
const unmatched = [
  { id: "blocked-tracheostomy", why: "Audits count airway events, not what became of the patient at a known minute." },
  { id: "tension-pneumothorax", why: "Series report whether decompression relieved the signs, not survival by time to needle." },
  { id: "air-embolism", why: "Reported as case series and incidence during surgery, with no treated death rate." },
  { id: "massive-hemothorax", why: "Deaths are reported for chest trauma as a whole, not for this bleed alone." },
  { id: "rv-infarction", why: "Outcome is reported for inferior heart attacks together, not for the right ventricle's own muscle." },
  { id: "placental-abruption", why: "Large studies give the raised risk against other pregnancies, not a share of babies lost." },
  { id: "postpartum-hemorrhage", why: "Death rates come from settings whose care differs too much to match one simulated patient." },
  { id: "uterine-inversion", why: "Too rare: the literature is single cases and small series." },
  { id: "status-epilepticus", why: "Studies count deaths; this condition measures brain injury from the seizures." },
  { id: "intracerebral-hemorrhage", why: "Studies count deaths; this condition measures injury from the bleed." },
  { id: "epidural-hematoma", why: "Reported mortality runs from 1% to 33% depending on who is operated on." },
  { id: "tet-spell", why: "Reported as management advice, with no outcome rate by time." },
  { id: "carcinoid-crisis", why: "Reported as case series around surgery, with no treated death rate." },
  { id: "wpw-af", why: "The risk is reported as sudden death per patient-year, not per episode treated." },
  { id: "tca-overdose", why: "Human outcome data is case series; the controlled work is in animals." },
  { id: "scad", why: "Registries report in-hospital events, not a death rate by time to treatment." },
  { id: "ruptured-ectopic", why: "Recent cohorts report fertility afterwards, not deaths." }
];

module.exports = { rows: rows, unmatched: unmatched };
