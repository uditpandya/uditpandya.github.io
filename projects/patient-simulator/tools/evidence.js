/*
 * Published death rates for treated infections, and the part of each simulated course they are compared with.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * pct is the share of treated patients who died. from and to (hours) are the stretch of the simulated course that matches when
 * the study's patients were treated; choosing it is a judgment. A setting is changed only when the simulator is out by more
 * than a factor of two. Then treat.keep (the share of harm that stays after treatment) is set to the nearest 0.05 that matches,
 * up to 0.9. was is keep before the change. Found through PubMed and read from abstracts.
 */
"use strict";
module.exports = [
  { id: "septic-shock", who: "First hour of low blood pressure", pct: 20.1, from: 4, to: 5, doi: "10.1097/01.CCM.0000217961.75225.E9", was: .3 },
  { id: "septic-shock", who: "All septic shock, pooled", pct: 34.7, from: 4, to: 24, doi: "10.1186/s13054-020-02950-2", was: .3 },
  { id: "sbp", who: "Fluid sampled within 12 hours of arrival", pct: 13, from: 12, to: 24, doi: "10.1038/ajg.2014.212", was: .4 },
  { id: "sbp", who: "Fluid sampled at 12 to 72 hours", pct: 27, from: 24, to: 84, doi: "10.1038/ajg.2014.212", was: .4 },
  { id: "tb-meningitis", who: "Adults, pooled", pct: 24.7, from: 168, to: 504, doi: "10.1186/s12890-019-0966-8", was: .3 },
  { id: "cryptococcal-meningitis", who: "Adults with HIV, best trial arm at 10 weeks", pct: 24.8, from: 96, to: 288, doi: "10.1056/NEJMoa2111904", was: .2 },
  { id: "rmsf", who: "Treated after day 5 of illness", pct: 22.9, from: 1, to: 192, doi: "10.1093/clinids/20.5.1118", was: .1 },
  { id: "typhoid-perforation", who: "Perforated bowel, pooled", pct: 16.3, from: 4, to: 36, doi: "10.1016/S1473-3099(25)00551-1", was: .1 },
  { id: "bacterial-meningitis", who: "Adults, meningococcal", pct: 7, from: 3, to: 14, doi: "10.1097/MD.0b013e318180a6b4" },
  { id: "meningococcemia", who: "All invasive meningococcal disease, pooled", pct: 8.3, from: 4, to: 18, doi: "10.1016/j.vaccine.2019.04.020" },
  { id: "severe-pneumonia", who: "Intensive care, placebo arm", pct: 11.9, from: 18, to: 48, doi: "10.1056/NEJMoa2215145" },
  { id: "necrotizing-fasciitis", who: "Surgery within 12 hours", pct: 14, from: 24, to: 36, doi: "10.1097/TA.0000000000001857" },
  { id: "necrotizing-fasciitis", who: "Surgery after 12 hours", pct: 25.8, from: 36, to: 60, doi: "10.1097/TA.0000000000001857" },
  { id: "severe-malaria", who: "Adults given artesunate", pct: 15, from: 48, to: 96, doi: "10.1016/S0140-6736(05)67176-0" },
  { id: "infective-endocarditis", who: "All types, European registry", pct: 17.1, from: 48, to: 288, doi: "10.1093/eurheartj/ehz620" },
  { id: "tetanus", who: "United States, 1998 to 2000", pct: 18, from: 12, to: 72, pmid: "12825541" },
  { id: "nec", who: "Confirmed disease, pooled", pct: 23.5, from: 10, to: 26, doi: "10.1016/j.jpeds.2019.11.011" },
  { id: "nec", who: "Needed surgery, pooled", pct: 34.5, from: 26, to: 34, doi: "10.1016/j.jpeds.2019.11.011" },
  { id: "toxic-shock", who: "Children, 3% to 5%", pct: 4, from: 4, to: 20, doi: "10.2165/00148581-200507010-00002" },
  { id: "brain-abscess", who: "Recent decades, pooled", pct: 10, from: 96, to: 288, doi: "10.1212/WNL.0000000000000172" }
];
