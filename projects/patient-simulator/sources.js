/*
 * Catalogue terms, a second trial registry, and citation and open-access facts, for every condition in the library.
 * Pulled 16 Dec 2026 from NLM Clinical Tables (ICD-10-CM), NLM MeSH, ISRCTN and OpenAlex.
 * ICD-10-CM codes checked against the NLM code list; six were categories that had gained a further digit and were corrected.
 * Public data. Not the source of the simulator's numbers, and not medical advice.
 */
(function (root) {
  var D = {
 "meta": {
  "pulled": "16 Dec 2026",
  "via": "NLM Clinical Tables (ICD-10-CM), NLM MeSH, ISRCTN and OpenAlex",
  "note": "Catalogue terms and registry counts for each condition, and citation and open-access facts for each paper already on its reading list."
 },
 "mesh": {
  "lad": {
   "id": "D000072657",
   "l": "ST Elevation Myocardial Infarction"
  },
  "mvp": {
   "id": "D008945",
   "l": "Mitral Valve Prolapse"
  },
  "intussusception": {
   "id": "D007443",
   "l": "Intussusception"
  },
  "aortic-dissection": {
   "id": "D000784",
   "l": "Aortic Dissection"
  },
  "pulmonary-embolism": {
   "id": "D011655",
   "l": "Pulmonary Embolism"
  },
  "cardiac-tamponade": {
   "id": "D002305",
   "l": "Cardiac Tamponade"
  },
  "takotsubo": {
   "id": "D054549",
   "l": "Takotsubo Cardiomyopathy"
  },
  "myocarditis": {
   "id": "D009205",
   "l": "Myocarditis"
  },
  "complete-heart-block": {
   "id": "D001919",
   "l": "Bradycardia"
  },
  "tension-pneumothorax": {
   "id": "D011030",
   "l": "Pneumothorax"
  },
  "status-asthmaticus": {
   "id": "D000006",
   "l": "Abdomen, Acute"
  },
  "massive-hemoptysis": {
   "id": "D006469",
   "l": "Hemoptysis"
  },
  "severe-pneumonia": {
   "id": "D000098968",
   "l": "Community-Acquired Pneumonia"
  },
  "status-epilepticus": {
   "id": "D013226",
   "l": "Status Epilepticus"
  },
  "hsv-encephalitis": {
   "id": "D020803",
   "l": "Encephalitis, Herpes Simplex"
  },
  "myasthenic-crisis": {
   "id": "D009157",
   "l": "Myasthenia Gravis"
  },
  "guillain-barre": {
   "id": "D020275",
   "l": "Guillain-Barre Syndrome"
  },
  "mesenteric-ischemia": {
   "id": "D065666",
   "l": "Mesenteric Ischemia"
  },
  "boerhaave": {
   "id": "D004939",
   "l": "Esophageal Perforation"
  },
  "variceal-bleed": {
   "id": "D004932",
   "l": "Esophageal and Gastric Varices"
  },
  "septic-shock": {
   "id": "D018805",
   "l": "Sepsis"
  },
  "tetanus": {
   "id": "D013742",
   "l": "Tetanus"
  },
  "anaphylaxis": {
   "id": "D000707",
   "l": "Anaphylaxis"
  },
  "dka": {
   "id": "D016883",
   "l": "Diabetic Ketoacidosis"
  },
  "adrenal-crisis": {
   "id": "D000309",
   "l": "Adrenal Insufficiency"
  },
  "hyperkalemia": {
   "id": "D006947",
   "l": "Hyperkalemia"
  },
  "severe-hyponatremia": {
   "id": "D007010",
   "l": "Hyponatremia"
  },
  "pheochromocytoma-crisis": {
   "id": "D010673",
   "l": "Pheochromocytoma"
  },
  "rhabdomyolysis": {
   "id": "D012206",
   "l": "Rhabdomyolysis"
  },
  "severe-hypoglycemia": {
   "id": "D007003",
   "l": "Hypoglycemia"
  },
  "salicylate-overdose": {
   "id": "D012459",
   "l": "Salicylates"
  },
  "serotonin-syndrome": {
   "id": "D020230",
   "l": "Serotonin Syndrome"
  },
  "nms": {
   "id": "D009459",
   "l": "Neuroleptic Malignant Syndrome"
  },
  "carbon-monoxide": {
   "id": "D002249",
   "l": "Carbon Monoxide Poisoning"
  },
  "organophosphate": {
   "id": "D062025",
   "l": "Organophosphate Poisoning"
  },
  "heat-stroke": {
   "id": "D018883",
   "l": "Heat Stroke"
  },
  "hellp": {
   "id": "D017359",
   "l": "HELLP Syndrome"
  },
  "postpartum-hemorrhage": {
   "id": "D006473",
   "l": "Postpartum Hemorrhage"
  },
  "fournier-gangrene": {
   "id": "D018934",
   "l": "Fournier Gangrene"
  },
  "epiglottitis": {
   "id": "D004826",
   "l": "Epiglottitis"
  },
  "neonatal-sepsis": {
   "id": "D000071074",
   "l": "Neonatal Sepsis"
  },
  "infant-botulism": {
   "id": "D001906",
   "l": "Botulism"
  },
  "tumor-lysis": {
   "id": "D015275",
   "l": "Tumor Lysis Syndrome"
  },
  "sickle-acute-chest": {
   "id": "D056586",
   "l": "Acute Chest Syndrome"
  },
  "neutropenic-sepsis": {
   "id": "D064147",
   "l": "Febrile Neutropenia"
  },
  "malignant-cord-compression": {
   "id": "D013117",
   "l": "Spinal Cord Compression"
  },
  "af-rvr": {
   "id": "D001281",
   "l": "Atrial Fibrillation"
  },
  "hypertensive-emergency": {
   "id": "D000096003",
   "l": "Hypertensive Crisis"
  },
  "torsades": {
   "id": "D016171",
   "l": "Torsades de Pointes"
  },
  "pcp-pneumonia": {
   "id": "D011010",
   "l": "Pneumocystis"
  },
  "cauda-equina": {
   "id": "D002420",
   "l": "Cauda Equina"
  },
  "wernicke": {
   "id": "D001041",
   "l": "Aphasia, Wernicke"
  },
  "alcohol-withdrawal": {
   "id": "D000430",
   "l": "Alcohol Withdrawal Delirium"
  },
  "giant-cell-arteritis": {
   "id": "D013700",
   "l": "Giant Cell Arteritis"
  },
  "angle-closure-glaucoma": {
   "id": "D015812",
   "l": "Glaucoma, Angle-Closure"
  },
  "brain-abscess": {
   "id": "D001922",
   "l": "Brain Abscess"
  },
  "autonomic-dysreflexia": {
   "id": "D020211",
   "l": "Autonomic Dysreflexia"
  },
  "perforated-diverticulitis": {
   "id": "D004238",
   "l": "Diverticulitis"
  },
  "dengue-shock": {
   "id": "D003715",
   "l": "Dengue"
  },
  "cholera": {
   "id": "D002771",
   "l": "Cholera"
  },
  "hypercalcemic-crisis": {
   "id": "D006934",
   "l": "Hypercalcemia"
  },
  "hypocalcemia": {
   "id": "D006996",
   "l": "Hypocalcemia"
  },
  "digoxin-toxicity": {
   "id": "D004070",
   "l": "Digitalis"
  },
  "ethylene-glycol": {
   "id": "D019855",
   "l": "Ethylene Glycol"
  },
  "anticholinergic-toxicity": {
   "id": "D064807",
   "l": "Anticholinergic Syndrome"
  },
  "cocaine-toxicity": {
   "id": "D003042",
   "l": "Cocaine"
  },
  "cyanide-poisoning": {
   "id": "D002258",
   "l": "Carbonyl Cyanide m-Chlorophenyl Hydrazone"
  },
  "methemoglobinemia": {
   "id": "D008708",
   "l": "Methemoglobinemia"
  },
  "malignant-hyperthermia": {
   "id": "D008305",
   "l": "Malignant Hyperthermia"
  },
  "drowning": {
   "id": "D004332",
   "l": "Drowning"
  },
  "ovarian-torsion": {
   "id": "D000082843",
   "l": "Ovarian Torsion"
  },
  "uterine-rupture": {
   "id": "D014597",
   "l": "Uterine Rupture"
  },
  "placenta-previa": {
   "id": "D010923",
   "l": "Placenta Previa"
  },
  "peripartum-cardiomyopathy": {
   "id": "D000099088",
   "l": "Peripartum Cardiomyopathy"
  },
  "priapism": {
   "id": "D011317",
   "l": "Priapism"
  },
  "croup": {
   "id": "D003440",
   "l": "Croup"
  },
  "bronchiolitis": {
   "id": "D001988",
   "l": "Bronchiolitis"
  },
  "pyloric-stenosis": {
   "id": "D011707",
   "l": "Pyloric Stenosis"
  },
  "hus": {
   "id": "D065766",
   "l": "Atypical Hemolytic Uremic Syndrome"
  },
  "leukostasis": {
   "id": "D018921",
   "l": "Leukostasis"
  },
  "svc-syndrome": {
   "id": "D013479",
   "l": "Superior Vena Cava Syndrome"
  },
  "transfusion-reaction": {
   "id": "D065227",
   "l": "Transfusion Reaction"
  },
  "decompression-sickness": {
   "id": "D003665",
   "l": "Decompression Sickness"
  },
  "amatoxin-mushroom": {
   "id": "D009145",
   "l": "Mushroom Poisoning"
  },
  "pituitary-apoplexy": {
   "id": "D010899",
   "l": "Pituitary Apoplexy"
  },
  "alveolar-hemorrhage": {
   "id": "D019867",
   "l": "Anti-Glomerular Basement Membrane Disease"
  },
  "empyema": {
   "id": "D004653",
   "l": "Empyema"
  },
  "wpw-af": {
   "id": "D014927",
   "l": "Wolff-Parkinson-White Syndrome"
  },
  "hemophilia-bleed": {
   "id": "D006467",
   "l": "Hemophilia A"
  },
  "hepatic-encephalopathy": {
   "id": "D006501",
   "l": "Hepatic Encephalopathy"
  },
  "abdominal-compartment": {
   "id": "D059325",
   "l": "Intra-Abdominal Hypertension"
  },
  "botulism": {
   "id": "D001906",
   "l": "Botulism"
  },
  "rmsf": {
   "id": "D012373",
   "l": "Rocky Mountain Spotted Fever"
  },
  "leptospirosis": {
   "id": "D007922",
   "l": "Leptospirosis"
  },
  "diphtheria": {
   "id": "D004165",
   "l": "Diphtheria"
  },
  "uterine-inversion": {
   "id": "D019687",
   "l": "Uterine Inversion"
  },
  "ohss": {
   "id": "D016471",
   "l": "Ovarian Hyperstimulation Syndrome"
  },
  "shoulder-dystocia": {
   "id": "D000080883",
   "l": "Shoulder Dystocia"
  },
  "tet-spell": {
   "id": "D013771",
   "l": "Tetralogy of Fallot"
  },
  "urea-cycle-crisis": {
   "id": "D056806",
   "l": "Urea Cycle Disorders, Inborn"
  },
  "hirschsprung-enterocolitis": {
   "id": "D006627",
   "l": "Hirschsprung Disease"
  },
  "retropharyngeal-abscess": {
   "id": "D017703",
   "l": "Retropharyngeal Abscess"
  },
  "cervical-artery-dissection": {
   "id": "D020217",
   "l": "Vertebral Artery Dissection"
  },
  "refeeding-syndrome": {
   "id": "D055677",
   "l": "Refeeding Syndrome"
  },
  "hypokalemic-paralysis": {
   "id": "D020514",
   "l": "Hypokalemic Periodic Paralysis"
  },
  "crush-syndrome": {
   "id": "D003444",
   "l": "Crush Syndrome"
  },
  "smoke-inhalation": {
   "id": "D015208",
   "l": "Smoke Inhalation Injury"
  },
  "massive-hemothorax": {
   "id": "D006491",
   "l": "Hemothorax"
  },
  "aortic-stenosis-crisis": {
   "id": "D001020",
   "l": "Aortic Stenosis, Subvalvular"
  },
  "nmda-encephalitis": {
   "id": "D060426",
   "l": "Anti-N-Methyl-D-Aspartate Receptor Encephalitis"
  },
  "splenic-rupture": {
   "id": "D013161",
   "l": "Splenic Rupture"
  },
  "liver-abscess": {
   "id": "D008100",
   "l": "Liver Abscess"
  },
  "peritonsillar-abscess": {
   "id": "D000039",
   "l": "Peritonsillar Abscess"
  },
  "orbital-cellulitis": {
   "id": "D054517",
   "l": "Orbital Cellulitis"
  },
  "severe-hypernatremia": {
   "id": "D006955",
   "l": "Hypernatremia"
  },
  "carcinoid-crisis": {
   "id": "D008303",
   "l": "Malignant Carcinoid Syndrome"
  },
  "hydrofluoric-acid": {
   "id": "D006858",
   "l": "Hydrofluoric Acid"
  },
  "paraquat-poisoning": {
   "id": "D010269",
   "l": "Paraquat"
  },
  "frostbite": {
   "id": "D005627",
   "l": "Frostbite"
  },
  "tubo-ovarian-abscess": {
   "id": "D000292",
   "l": "Pelvic Inflammatory Disease"
  },
  "urinary-retention": {
   "id": "D016055",
   "l": "Urinary Retention"
  },
  "infant-pertussis": {
   "id": "D001886",
   "l": "Bordetella pertussis"
  },
  "aplastic-crisis": {
   "id": "D016732",
   "l": "Parvovirus B19, Human"
  },
  "cytokine-release": {
   "id": "D000080424",
   "l": "Cytokine Release Syndrome"
  },
  "anticoagulant-bleed": {
   "id": "D006470",
   "l": "Hemorrhage"
  }
 },
 "isrctn": {
  "lad": {
   "n": 17,
   "q": "ST-elevation myocardial infarction",
   "top": {
    "id": "ISRCTN12051349",
    "t": null,
    "s": null
   }
  },
  "mvp": {
   "n": 1,
   "q": "mitral valve prolapse",
   "top": {
    "id": "ISRCTN06298974",
    "t": null,
    "s": null
   }
  },
  "intussusception": {
   "n": 1,
   "q": "intussusception",
   "top": {
    "id": "ISRCTN88884232",
    "t": null,
    "s": null
   }
  },
  "midgut": {
   "n": 2,
   "q": "malrotation",
   "top": {
    "id": "ISRCTN63794639",
    "t": null,
    "s": null
   }
  },
  "aortic-dissection": {
   "n": 5,
   "q": "aortic dissection",
   "top": {
    "id": "ISRCTN26697221",
    "t": null,
    "s": null
   }
  },
  "pulmonary-embolism": {
   "n": 15,
   "q": "pulmonary embolism",
   "top": {
    "id": "ISRCTN64639250",
    "t": null,
    "s": null
   }
  },
  "cardiac-tamponade": {
   "n": 7,
   "q": "tamponade",
   "top": {
    "id": "ISRCTN94743923",
    "t": null,
    "s": null
   }
  },
  "ruptured-aaa": {
   "n": 29,
   "q": "abdominal aortic aneurysm",
   "top": {
    "id": "ISRCTN16075160",
    "t": null,
    "s": null
   }
  },
  "ventricular-tachycardia": {
   "n": 3,
   "q": "ventricular arrhythmias",
   "top": {
    "id": "ISRCTN36496918",
    "t": null,
    "s": null
   }
  },
  "takotsubo": {
   "n": 1,
   "q": "takotsubo",
   "top": {
    "id": "ISRCTN18302602",
    "t": null,
    "s": null
   }
  },
  "myocarditis": {
   "n": 1,
   "q": "myocarditis",
   "top": {
    "id": "ISRCTN40864982",
    "t": null,
    "s": null
   }
  },
  "acute-limb-ischemia": {
   "n": 1,
   "q": "acute limb ischaemia",
   "top": {
    "id": "ISRCTN15236323",
    "t": null,
    "s": null
   }
  },
  "complete-heart-block": {
   "n": 3,
   "q": "bradycardia",
   "top": {
    "id": "ISRCTN88734666",
    "t": null,
    "s": null
   }
  },
  "scad": {
   "n": 2,
   "q": "spontaneous coronary artery dissection",
   "top": {
    "id": "ISRCTN18011296",
    "t": null,
    "s": null
   }
  },
  "tension-pneumothorax": {
   "n": 18,
   "q": "pneumothorax",
   "top": {
    "id": "ISRCTN16757999",
    "t": null,
    "s": null
   }
  },
  "status-asthmaticus": {
   "n": 1101,
   "q": "acute",
   "top": {
    "id": "ISRCTN17752739",
    "t": null,
    "s": null
   }
  },
  "acute-heart-failure": {
   "n": 4,
   "q": "acute heart failure",
   "top": {
    "id": "ISRCTN13093083",
    "t": null,
    "s": null
   }
  },
  "copd-exacerbation": {
   "n": 1,
   "q": "COPD exacerbation",
   "top": {
    "id": "ISRCTN41823570",
    "t": null,
    "s": null
   }
  },
  "ards": {
   "n": 31,
   "q": "acute respiratory distress syndrome",
   "top": {
    "id": "ISRCTN98966787",
    "t": null,
    "s": null
   }
  },
  "severe-pneumonia": {
   "n": 21,
   "q": "community-acquired pneumonia",
   "top": {
    "id": "ISRCTN35737468",
    "t": null,
    "s": null
   }
  },
  "ischemic-stroke": {
   "n": 18,
   "q": "acute ischemic stroke",
   "top": {
    "id": "ISRCTN97585476",
    "t": null,
    "s": null
   }
  },
  "intracerebral-hemorrhage": {
   "n": 4,
   "q": "intracerebral hemorrhage",
   "top": {
    "id": "ISRCTN35174477",
    "t": null,
    "s": null
   }
  },
  "subarachnoid-hemorrhage": {
   "n": 4,
   "q": "aneurysmal subarachnoid hemorrhage",
   "top": {
    "id": "ISRCTN94347640",
    "t": null,
    "s": null
   }
  },
  "bacterial-meningitis": {
   "n": 11,
   "q": "bacterial meningitis",
   "top": {
    "id": "ISRCTN17216564",
    "t": null,
    "s": null
   }
  },
  "status-epilepticus": {
   "n": 8,
   "q": "status epilepticus",
   "top": {
    "id": "ISRCTN94940820",
    "t": null,
    "s": null
   }
  },
  "hsv-encephalitis": {
   "n": 101,
   "q": "viral",
   "top": {
    "id": "ISRCTN16992468",
    "t": null,
    "s": null
   }
  },
  "myasthenic-crisis": {
   "n": 1,
   "q": "myasthenia gravis",
   "top": {
    "id": "ISRCTN78813854",
    "t": null,
    "s": null
   }
  },
  "guillain-barre": {
   "n": 1,
   "q": "Guillain-Barre syndrome",
   "top": {
    "id": "ISRCTN13311697",
    "t": null,
    "s": null
   }
  },
  "mesenteric-ischemia": {
   "n": 1,
   "q": "mesenteric ischemia",
   "top": {
    "id": "ISRCTN29102136",
    "t": null,
    "s": null
   }
  },
  "severe-acute-pancreatitis": {
   "n": 38,
   "q": "acute pancreatitis",
   "top": {
    "id": "ISRCTN33507694",
    "t": null,
    "s": null
   }
  },
  "variceal-bleed": {
   "n": 8,
   "q": "variceal bleeding",
   "top": {
    "id": "ISRCTN85274829",
    "t": null,
    "s": null
   }
  },
  "ulcer-bleed": {
   "n": 4,
   "q": "upper gastrointestinal bleeding",
   "top": {
    "id": "ISRCTN12586238",
    "t": null,
    "s": null
   }
  },
  "perforated-appendicitis": {
   "n": 12,
   "q": "acute appendicitis",
   "top": {
    "id": "ISRCTN12095411",
    "t": null,
    "s": null
   }
  },
  "sbp": {
   "n": 1,
   "q": "spontaneous bacterial peritonitis",
   "top": {
    "id": "ISRCTN33225996",
    "t": null,
    "s": null
   }
  },
  "septic-shock": {
   "n": 110,
   "q": "sepsis",
   "top": {
    "id": "ISRCTN28735454",
    "t": null,
    "s": null
   }
  },
  "meningococcemia": {
   "n": 5,
   "q": "meningococcal disease",
   "top": {
    "id": "ISRCTN52318758",
    "t": null,
    "s": null
   }
  },
  "severe-malaria": {
   "n": 18,
   "q": "severe malaria",
   "top": {
    "id": "ISRCTN10885288",
    "t": null,
    "s": null
   }
  },
  "infective-endocarditis": {
   "n": 2,
   "q": "infective endocarditis",
   "top": {
    "id": "ISRCTN14968657",
    "t": null,
    "s": null
   }
  },
  "tetanus": {
   "n": 20,
   "q": "tetanus",
   "top": {
    "id": "ISRCTN17148628",
    "t": null,
    "s": null
   }
  },
  "anaphylaxis": {
   "n": 3,
   "q": "anaphylaxis",
   "top": {
    "id": "ISRCTN11335622",
    "t": null,
    "s": null
   }
  },
  "dka": {
   "n": 3,
   "q": "diabetic ketoacidosis",
   "top": {
    "id": "ISRCTN31042751",
    "t": null,
    "s": null
   }
  },
  "adrenal-crisis": {
   "n": 8,
   "q": "adrenal insufficiency",
   "top": {
    "id": "ISRCTN31561777",
    "t": null,
    "s": null
   }
  },
  "severe-hyponatremia": {
   "n": 2,
   "q": "hyponatremia",
   "top": {
    "id": "ISRCTN18369035",
    "t": null,
    "s": null
   }
  },
  "severe-hypoglycemia": {
   "n": 8,
   "q": "hypoglycemia",
   "top": {
    "id": "ISRCTN95901685",
    "t": null,
    "s": null
   }
  },
  "salicylate-overdose": {
   "n": 2,
   "q": "salicylate",
   "top": {
    "id": "ISRCTN33122761",
    "t": null,
    "s": null
   }
  },
  "carbon-monoxide": {
   "n": 2,
   "q": "carbon monoxide poisoning",
   "top": {
    "id": "ISRCTN16329899",
    "t": null,
    "s": null
   }
  },
  "opioid-overdose": {
   "n": 5,
   "q": "opioid overdose",
   "top": {
    "id": "ISRCTN26635857",
    "t": null,
    "s": null
   }
  },
  "organophosphate": {
   "n": 6,
   "q": "organophosphate poisoning",
   "top": {
    "id": "ISRCTN84835351",
    "t": null,
    "s": null
   }
  },
  "ruptured-ectopic": {
   "n": 5,
   "q": "ectopic pregnancy",
   "top": {
    "id": "ISRCTN15446999",
    "t": null,
    "s": null
   }
  },
  "placental-abruption": {
   "n": 1,
   "q": "placental abruption",
   "top": {
    "id": "ISRCTN10186987",
    "t": null,
    "s": null
   }
  },
  "postpartum-hemorrhage": {
   "n": 3,
   "q": "postpartum hemorrhage",
   "top": {
    "id": "ISRCTN47530284",
    "t": null,
    "s": null
   }
  },
  "testicular-torsion": {
   "n": 1,
   "q": "testicular torsion",
   "top": {
    "id": "ISRCTN92614042",
    "t": null,
    "s": null
   }
  },
  "kawasaki": {
   "n": 2,
   "q": "Kawasaki disease",
   "top": {
    "id": "ISRCTN71987471",
    "t": null,
    "s": null
   }
  },
  "neonatal-sepsis": {
   "n": 6,
   "q": "neonatal sepsis",
   "top": {
    "id": "ISRCTN17997560",
    "t": null,
    "s": null
   }
  },
  "nec": {
   "n": 3,
   "q": "necrotizing enterocolitis",
   "top": {
    "id": "ISRCTN62501859",
    "t": null,
    "s": null
   }
  },
  "neutropenic-sepsis": {
   "n": 4,
   "q": "febrile neutropenia",
   "top": {
    "id": "ISRCTN13185152",
    "t": null,
    "s": null
   }
  },
  "malignant-cord-compression": {
   "n": 2,
   "q": "spinal cord compression",
   "top": {
    "id": "ISRCTN97108008",
    "t": null,
    "s": null
   }
  },
  "nstemi": {
   "n": 7,
   "q": "non-ST-elevation",
   "top": {
    "id": "ISRCTN12051349",
    "t": null,
    "s": null
   }
  },
  "af-rvr": {
   "n": 111,
   "q": "atrial fibrillation",
   "top": {
    "id": "ISRCTN36134904",
    "t": null,
    "s": null
   }
  },
  "svt": {
   "n": 2,
   "q": "supraventricular tachycardia",
   "top": {
    "id": "ISRCTN16145266",
    "t": null,
    "s": null
   }
  },
  "spontaneous-pneumothorax": {
   "n": 10,
   "q": "spontaneous pneumothorax",
   "top": {
    "id": "ISRCTN16757999",
    "t": null,
    "s": null
   }
  },
  "cauda-equina": {
   "n": 2,
   "q": "cauda equina",
   "top": {
    "id": "ISRCTN55506796",
    "t": null,
    "s": null
   }
  },
  "wernicke": {
   "n": 1,
   "q": "Wernicke",
   "top": {
    "id": "ISRCTN68939136",
    "t": null,
    "s": null
   }
  },
  "alcohol-withdrawal": {
   "n": 1,
   "q": "alcohol withdrawal",
   "top": {
    "id": "ISRCTN78350716",
    "t": null,
    "s": null
   }
  },
  "giant-cell-arteritis": {
   "n": 5,
   "q": "giant cell arteritis",
   "top": {
    "id": "ISRCTN13592648",
    "t": null,
    "s": null
   }
  },
  "angle-closure-glaucoma": {
   "n": 5,
   "q": "angle-closure",
   "top": {
    "id": "ISRCTN15115867",
    "t": null,
    "s": null
   }
  },
  "acute-cholecystitis": {
   "n": 3,
   "q": "acute cholecystitis",
   "top": {
    "id": "ISRCTN10815089",
    "t": null,
    "s": null
   }
  },
  "small-bowel-obstruction": {
   "n": 1,
   "q": "small bowel obstruction",
   "top": {
    "id": "ISRCTN22061989",
    "t": null,
    "s": null
   }
  },
  "acute-liver-failure": {
   "n": 6,
   "q": "acute liver failure",
   "top": {
    "id": "ISRCTN14716227",
    "t": null,
    "s": null
   }
  },
  "lower-gi-bleed": {
   "n": 1,
   "q": "lower gastrointestinal bleeding",
   "top": {
    "id": "ISRCTN11225767",
    "t": null,
    "s": null
   }
  },
  "perforated-diverticulitis": {
   "n": 4,
   "q": "diverticulitis",
   "top": {
    "id": "ISRCTN82208287",
    "t": null,
    "s": null
   }
  },
  "dengue-shock": {
   "n": 29,
   "q": "dengue",
   "top": {
    "id": "ISRCTN66253408",
    "t": null,
    "s": null
   }
  },
  "cholera": {
   "n": 3,
   "q": "cholera",
   "top": {
    "id": "ISRCTN14583662",
    "t": null,
    "s": null
   }
  },
  "septic-arthritis": {
   "n": 1,
   "q": "septic arthritis",
   "top": {
    "id": "ISRCTN38832979",
    "t": null,
    "s": null
   }
  },
  "tb-meningitis": {
   "n": 7,
   "q": "tuberculous meningitis",
   "top": {
    "id": "ISRCTN16770388",
    "t": null,
    "s": null
   }
  },
  "hypercalcemic-crisis": {
   "n": 1,
   "q": "hypercalcemia",
   "top": {
    "id": "ISRCTN88115690",
    "t": null,
    "s": null
   }
  },
  "hypocalcemia": {
   "n": 1,
   "q": "hypocalcemia",
   "top": {
    "id": "ISRCTN74486450",
    "t": null,
    "s": null
   }
  },
  "cocaine-toxicity": {
   "n": 12,
   "q": "cocaine",
   "top": {
    "id": "ISRCTN96067825",
    "t": null,
    "s": null
   }
  },
  "snakebite": {
   "n": 3,
   "q": "snakebite",
   "top": {
    "id": "ISRCTN25285942",
    "t": null,
    "s": null
   }
  },
  "malignant-hyperthermia": {
   "n": 1,
   "q": "malignant hyperthermia",
   "top": {
    "id": "ISRCTN10739567",
    "t": null,
    "s": null
   }
  },
  "hape": {
   "n": 1,
   "q": "high altitude pulmonary edema",
   "top": {
    "id": "ISRCTN28251193",
    "t": null,
    "s": null
   }
  },
  "drowning": {
   "n": 1,
   "q": "drowning",
   "top": {
    "id": "ISRCTN13774693",
    "t": null,
    "s": null
   }
  },
  "uterine-rupture": {
   "n": 2,
   "q": "uterine rupture",
   "top": {
    "id": "ISRCTN67206260",
    "t": null,
    "s": null
   }
  },
  "placenta-previa": {
   "n": 1,
   "q": "placenta previa",
   "top": {
    "id": "ISRCTN46834750",
    "t": null,
    "s": null
   }
  },
  "priapism": {
   "n": 1,
   "q": "priapism",
   "top": {
    "id": "ISRCTN54312363",
    "t": null,
    "s": null
   }
  },
  "croup": {
   "n": 4,
   "q": "croup",
   "top": {
    "id": "ISRCTN39642997",
    "t": null,
    "s": null
   }
  },
  "bronchiolitis": {
   "n": 24,
   "q": "bronchiolitis",
   "top": {
    "id": "ISRCTN74302277",
    "t": null,
    "s": null
   }
  },
  "hus": {
   "n": 1,
   "q": "hemolytic uremic syndrome",
   "top": {
    "id": "ISRCTN17503205",
    "t": null,
    "s": null
   }
  },
  "apl-dic": {
   "n": 1,
   "q": "acute promyelocytic leukemia",
   "top": {
    "id": "ISRCTN94954912",
    "t": null,
    "s": null
   }
  },
  "decompression-sickness": {
   "n": 1,
   "q": "decompression sickness",
   "top": {
    "id": "ISRCTN31681480",
    "t": null,
    "s": null
   }
  },
  "empyema": {
   "n": 2,
   "q": "empyema",
   "top": {
    "id": "ISRCTN11977620",
    "t": null,
    "s": null
   }
  },
  "itp-bleed": {
   "n": 4,
   "q": "immune thrombocytopenia",
   "top": {
    "id": "ISRCTN84894190",
    "t": null,
    "s": null
   }
  },
  "hemophilia-bleed": {
   "n": 1,
   "q": "hemophilia",
   "top": {
    "id": "ISRCTN10101701",
    "t": null,
    "s": null
   }
  },
  "hepatic-encephalopathy": {
   "n": 2,
   "q": "hepatic encephalopathy",
   "top": {
    "id": "ISRCTN11352030",
    "t": null,
    "s": null
   }
  },
  "leptospirosis": {
   "n": 2,
   "q": "leptospirosis",
   "top": {
    "id": "ISRCTN61089608",
    "t": null,
    "s": null
   }
  },
  "cryptococcal-meningitis": {
   "n": 12,
   "q": "cryptococcal meningitis",
   "top": {
    "id": "ISRCTN26737196",
    "t": null,
    "s": null
   }
  },
  "diphtheria": {
   "n": 12,
   "q": "diphtheria",
   "top": {
    "id": "ISRCTN17148628",
    "t": null,
    "s": null
   }
  },
  "ohss": {
   "n": 6,
   "q": "ovarian hyperstimulation syndrome",
   "top": {
    "id": "ISRCTN71978064",
    "t": null,
    "s": null
   }
  },
  "shoulder-dystocia": {
   "n": 3,
   "q": "shoulder dystocia",
   "top": {
    "id": "ISRCTN11223186",
    "t": null,
    "s": null
   }
  },
  "tet-spell": {
   "n": 3,
   "q": "tetralogy of Fallot",
   "top": {
    "id": "ISRCTN12983759",
    "t": null,
    "s": null
   }
  },
  "cervical-artery-dissection": {
   "n": 1,
   "q": "cervical artery dissection",
   "top": {
    "id": "ISRCTN44555237",
    "t": null,
    "s": null
   }
  },
  "neurogenic-shock": {
   "n": 1,
   "q": "neurogenic shock",
   "top": {
    "id": "ISRCTN76926623",
    "t": null,
    "s": null
   }
  },
  "refeeding-syndrome": {
   "n": 1,
   "q": "refeeding syndrome",
   "top": {
    "id": "ISRCTN74013349",
    "t": null,
    "s": null
   }
  },
  "aortic-stenosis-crisis": {
   "n": 3,
   "q": "severe aortic stenosis",
   "top": {
    "id": "ISRCTN11988599",
    "t": null,
    "s": null
   }
  },
  "transverse-myelitis": {
   "n": 2,
   "q": "transverse myelitis",
   "top": {
    "id": "ISRCTN12127581",
    "t": null,
    "s": null
   }
  },
  "fulminant-iih": {
   "n": 7,
   "q": "idiopathic intracranial hypertension",
   "top": {
    "id": "ISRCTN22446424",
    "t": null,
    "s": null
   }
  },
  "alcoholic-hepatitis": {
   "n": 4,
   "q": "alcoholic hepatitis",
   "top": {
    "id": "ISRCTN36798599",
    "t": null,
    "s": null
   }
  },
  "peritonsillar-abscess": {
   "n": 2,
   "q": "peritonsillar abscess",
   "top": {
    "id": "ISRCTN81718286",
    "t": null,
    "s": null
   }
  },
  "paraquat-poisoning": {
   "n": 1,
   "q": "paraquat",
   "top": {
    "id": "ISRCTN85372848",
    "t": null,
    "s": null
   }
  },
  "urinary-retention": {
   "n": 1,
   "q": "acute urinary retention",
   "top": {
    "id": "ISRCTN36163730",
    "t": null,
    "s": null
   }
  },
  "infant-pertussis": {
   "n": 17,
   "q": "pertussis",
   "top": {
    "id": "ISRCTN60356654",
    "t": null,
    "s": null
   }
  },
  "severe-neonatal-jaundice": {
   "n": 1,
   "q": "neonatal hyperbilirubinemia",
   "top": {
    "id": "ISRCTN80570289",
    "t": null,
    "s": null
   }
  },
  "gastroenteritis-dehydration": {
   "n": 6,
   "q": "acute gastroenteritis",
   "top": {
    "id": "ISRCTN14233968",
    "t": null,
    "s": null
   }
  },
  "g6pd-hemolysis": {
   "n": 2,
   "q": "G6PD deficiency",
   "top": {
    "id": "ISRCTN76519592",
    "t": null,
    "s": null
   }
  }
 },
 "papers": {
  "26903338": {
   "c": 33079,
   "oa": 1
  },
  "28101605": {
   "c": 7742,
   "oa": 1
  },
  "28356445": {
   "c": 4124
  },
  "26320112": {
   "c": 3121,
   "oa": 1
  },
  "28447605": {
   "c": 2683,
   "oa": 1
  },
  "26760044": {
   "c": 2092,
   "oa": 1
  },
  "23673399": {
   "c": 1837,
   "oa": 1
  },
  "28459336": {
   "c": 1763
  },
  "26900382": {
   "c": 1477,
   "oa": 1
  },
  "27358333": {
   "c": 1378,
   "oa": 1
  },
  "27062097": {
   "c": 1066,
   "oa": 1
  },
  "27981719": {
   "c": 895,
   "oa": 1
  },
  "27172113": {
   "c": 806,
   "oa": 1
  },
  "28298398": {
   "c": 722,
   "oa": 1
  },
  "27868334": {
   "c": 575,
   "oa": 1
  },
  "26820988": {
   "c": 464,
   "oa": 1
  },
  "28365016": {
   "c": 454,
   "oa": 1
  },
  "28174217": {
   "c": 453,
   "oa": 1
  },
  "22579340": {
   "c": 436
  },
  "27813249": {
   "c": 394,
   "oa": 1
  },
  "27317286": {
   "c": 356,
   "oa": 1
  },
  "27746415": {
   "c": 308,
   "oa": 1
  },
  "28045663": {
   "c": 279
  },
  "26987420": {
   "c": 243
  },
  "28447662": {
   "c": 241,
   "oa": 1
  },
  "22156988": {
   "c": 248,
   "oa": 1
  },
  "27516079": {
   "c": 229
  },
  "27749343": {
   "c": 219,
   "oa": 1
  },
  "28329897": {
   "c": 211,
   "oa": 1
  },
  "26754121": {
   "c": 181,
   "oa": 1
  },
  "28417525": {
   "c": 156
  },
  "27693804": {
   "c": 140
  },
  "27288654": {
   "c": 117
  },
  "27993310": {
   "c": 110,
   "oa": 1
  },
  "28260599": {
   "c": 110
  },
  "28241927": {
   "c": 102
  },
  "27226344": {
   "c": 91,
   "oa": 1
  },
  "16245493": {
   "c": 110
  },
  "27846034": {
   "c": 84,
   "oa": 1
  },
  "26567227": {
   "c": 55,
   "oa": 1
  },
  "22336184": {
   "c": 52
  },
  "24216035": {
   "c": 45
  },
  "25454052": {
   "c": 38
  },
  "28236914": {
   "c": 37,
   "oa": 1
  },
  "27357022": {
   "c": 35,
   "oa": 1
  },
  "17079831": {
   "c": 39
  },
  "28055518": {
   "c": 15
  },
  "27734449": {
   "c": 12
  },
  "28146013": {
   "c": 11
  },
  "29268916": {
   "c": 3050,
   "oa": 1
  },
  "29850871": {
   "c": 1898,
   "oa": 1
  },
  "29907163": {
   "c": 1844,
   "oa": 1
  },
  "29472380": {
   "c": 1505,
   "oa": 1
  },
  "29508706": {
   "c": 1474
  },
  "28937571": {
   "c": 1464
  },
  "29786478": {
   "c": 1428,
   "oa": 1
  },
  "29803330": {
   "c": 1310
  },
  "29409760": {
   "c": 1082
  },
  "29850820": {
   "c": 1066,
   "oa": 1
  },
  "29084731": {
   "c": 901
  },
  "29900641": {
   "c": 865,
   "oa": 1
  },
  "29481627": {
   "c": 817,
   "oa": 1
  },
  "28833980": {
   "c": 768,
   "oa": 1
  },
  "29583031": {
   "c": 686,
   "oa": 1
  },
  "28828034": {
   "c": 553,
   "oa": 1
  },
  "29470343": {
   "c": 494
  },
  "30120039": {
   "c": 486,
   "oa": 1
  },
  "28515156": {
   "c": 481,
   "oa": 1
  },
  "29473717": {
   "c": 399,
   "oa": 1
  },
  "29889859": {
   "c": 377,
   "oa": 1
  },
  "29494750": {
   "c": 349,
   "oa": 1
  },
  "30165588": {
   "c": 347,
   "oa": 1
  },
  "29298156": {
   "c": 318
  },
  "28804507": {
   "c": 300,
   "oa": 1
  },
  "29726985": {
   "c": 254,
   "oa": 1
  },
  "29788397": {
   "c": 229,
   "oa": 1
  },
  "28889106": {
   "c": 222,
   "oa": 1
  },
  "29859573": {
   "c": 211
  },
  "29459947": {
   "c": 197,
   "oa": 1
  },
  "29544668": {
   "c": 185
  },
  "29336710": {
   "c": 181,
   "oa": 1
  },
  "30220246": {
   "c": 175
  },
  "29356775": {
   "c": 175
  },
  "29461292": {
   "c": 157,
   "oa": 1
  },
  "28935817": {
   "c": 131,
   "oa": 1
  },
  "29922597": {
   "c": 131,
   "oa": 1
  },
  "29486048": {
   "c": 128,
   "oa": 1
  },
  "28644058": {
   "c": 111
  },
  "29334699": {
   "c": 108
  },
  "29544639": {
   "c": 99
  },
  "29580960": {
   "c": 99
  },
  "30041191": {
   "c": 73
  },
  "29335899": {
   "c": 69
  },
  "30062382": {
   "c": 65
  },
  "29943683": {
   "c": 60
  },
  "29230717": {
   "c": 59,
   "oa": 1
  },
  "29557685": {
   "c": 47,
   "oa": 1
  },
  "28493859": {
   "c": 46,
   "oa": 1
  },
  "28526142": {
   "c": 9
  },
  "31504429": {
   "c": 5993,
   "oa": 1
  },
  "31573350": {
   "c": 4470,
   "oa": 1
  },
  "30592986": {
   "c": 4105,
   "oa": 1
  },
  "30272171": {
   "c": 1355,
   "oa": 1
  },
  "31210778": {
   "c": 1195,
   "oa": 1
  },
  "30586772": {
   "c": 772,
   "oa": 1
  },
  "31634917": {
   "c": 750,
   "oa": 1
  },
  "30910853": {
   "c": 444,
   "oa": 1
  },
  "30590531": {
   "c": 359,
   "oa": 1
  },
  "30720508": {
   "c": 330
  },
  "31524362": {
   "c": 329
  },
  "31425581": {
   "c": 310,
   "oa": 1
  },
  "30617905": {
   "c": 284
  },
  "31248818": {
   "c": 266,
   "oa": 1
  },
  "31318627": {
   "c": 255
  },
  "30987851": {
   "c": 239,
   "oa": 1
  },
  "31194720": {
   "c": 214,
   "oa": 1
  },
  "31219169": {
   "c": 213,
   "oa": 1
  },
  "30314929": {
   "c": 209
  },
  "30298346": {
   "c": 206,
   "oa": 1
  },
  "30242141": {
   "c": 205
  },
  "30958807": {
   "c": 189
  },
  "30559898": {
   "c": 137,
   "oa": 1
  },
  "30465190": {
   "c": 106
  },
  "31471052": {
   "c": 100
  },
  "31628955": {
   "c": 97
  },
  "30454773": {
   "c": 91
  },
  "30358379": {
   "c": 86
  },
  "31563200": {
   "c": 79
  },
  "30605229": {
   "c": 73,
   "oa": 1
  },
  "31353270": {
   "c": 70,
   "oa": 1
  },
  "31360524": {
   "c": 64,
   "oa": 1
  },
  "30993666": {
   "c": 71,
   "oa": 1
  },
  "30550426": {
   "c": 64,
   "oa": 1
  },
  "30321509": {
   "c": 63,
   "oa": 1
  },
  "31328583": {
   "c": 56,
   "oa": 1
  },
  "30643038": {
   "c": 50,
   "oa": 1
  },
  "31173373": {
   "c": 49
  },
  "31351553": {
   "c": 46
  },
  "31509823": {
   "c": 45
  },
  "30900131": {
   "c": 39
  },
  "31290163": {
   "c": 38,
   "oa": 1
  },
  "31005225": {
   "c": 37
  },
  "30644001": {
   "c": 35
  },
  "30348058": {
   "c": 33
  },
  "31606731": {
   "c": 29,
   "oa": 1
  },
  "31012483": {
   "c": 28,
   "oa": 1
  },
  "31286272": {
   "c": 25
  },
  "30426463": {
   "c": 17,
   "oa": 1
  },
  "30372000": {
   "c": 0
  },
  "31662037": {
   "c": 8920
  },
  "32443079": {
   "c": 4005
  },
  "32295644": {
   "c": 2069,
   "oa": 1
  },
  "32001253": {
   "c": 862
  },
  "31902242": {
   "c": 738,
   "oa": 1
  },
  "32115791": {
   "c": 735,
   "oa": 1
  },
  "31899099": {
   "c": 656,
   "oa": 1
  },
  "32705809": {
   "c": 548,
   "oa": 1
  },
  "32412940": {
   "c": 497,
   "oa": 1
  },
  "31982088": {
   "c": 416,
   "oa": 1
  },
  "31899100": {
   "c": 341,
   "oa": 1
  },
  "31804499": {
   "c": 313,
   "oa": 1
  },
  "31921330": {
   "c": 289,
   "oa": 1
  },
  "31740369": {
   "c": 246,
   "oa": 1
  },
  "31962181": {
   "c": 213,
   "oa": 1
  },
  "31866817": {
   "c": 188,
   "oa": 1
  },
  "31903428": {
   "c": 184,
   "oa": 1
  },
  "31786822": {
   "c": 184
  },
  "32126571": {
   "c": 183,
   "oa": 1
  },
  "31928528": {
   "c": 179,
   "oa": 1
  },
  "31836890": {
   "c": 176,
   "oa": 1
  },
  "32703688": {
   "c": 167,
   "oa": 1
  },
  "31981710": {
   "c": 158
  },
  "32591150": {
   "c": 140
  },
  "32269302": {
   "c": 122,
   "oa": 1
  },
  "31821584": {
   "c": 117
  },
  "32310006": {
   "c": 87
  },
  "32579814": {
   "c": 87
  },
  "32030442": {
   "c": 82
  },
  "31991476": {
   "c": 79,
   "oa": 1
  },
  "32776542": {
   "c": 73,
   "oa": 1
  },
  "32132152": {
   "c": 71
  },
  "32257725": {
   "c": 69,
   "oa": 1
  },
  "31725416": {
   "c": 66
  },
  "32190901": {
   "c": 65,
   "oa": 1
  },
  "32107586": {
   "c": 59,
   "oa": 1
  },
  "31804684": {
   "c": 56,
   "oa": 1
  },
  "32681374": {
   "c": 54,
   "oa": 1
  },
  "32509586": {
   "c": 50,
   "oa": 1
  },
  "31942751": {
   "c": 48,
   "oa": 1
  },
  "31820427": {
   "c": 47,
   "oa": 1
  },
  "32622767": {
   "c": 41
  },
  "32661913": {
   "c": 38
  },
  "32697886": {
   "c": 36
  },
  "31683368": {
   "c": 22
  },
  "32856717": {
   "c": 18
  },
  "32041734": {
   "c": 11,
   "oa": 1
  },
  "32746885": {
   "c": 10,
   "oa": 1
  },
  "32532534": {
   "c": 6,
   "oa": 1
  },
  "32718390": {
   "c": 6
  },
  "33332150": {
   "c": 3555,
   "oa": 1
  },
  "33942342": {
   "c": 1084,
   "oa": 1
  },
  "33176455": {
   "c": 988,
   "oa": 1
  },
  "33649022": {
   "c": 657,
   "oa": 1
  },
  "34126755": {
   "c": 575,
   "oa": 1
  },
  "33599835": {
   "c": 519,
   "oa": 1
  },
  "32914526": {
   "c": 496,
   "oa": 1
  },
  "34168126": {
   "c": 436,
   "oa": 1
  },
  "32914582": {
   "c": 434,
   "oa": 1
  },
  "34112502": {
   "c": 405,
   "oa": 1
  },
  "33956777": {
   "c": 324,
   "oa": 1
  },
  "33417319": {
   "c": 303,
   "oa": 1
  },
  "33001522": {
   "c": 277
  },
  "33555169": {
   "c": 205,
   "oa": 1
  },
  "33626481": {
   "c": 200,
   "oa": 1
  },
  "32980344": {
   "c": 187,
   "oa": 1
  },
  "33158508": {
   "c": 176,
   "oa": 1
  },
  "33559585": {
   "c": 159,
   "oa": 1
  },
  "32898587": {
   "c": 135
  },
  "33075101": {
   "c": 134,
   "oa": 1
  },
  "33487403": {
   "c": 134
  },
  "32962998": {
   "c": 116,
   "oa": 1
  },
  "33838857": {
   "c": 104
  },
  "33846857": {
   "c": 101,
   "oa": 1
  },
  "34190331": {
   "c": 100,
   "oa": 1
  },
  "34030813": {
   "c": 73
  },
  "33759192": {
   "c": 107,
   "oa": 1
  },
  "33188223": {
   "c": 70,
   "oa": 1
  },
  "33879472": {
   "c": 62,
   "oa": 1
  },
  "33555964": {
   "c": 57
  },
  "33341943": {
   "c": 64,
   "oa": 1
  },
  "33196298": {
   "c": 60
  },
  "34181893": {
   "c": 52
  },
  "33417901": {
   "c": 51,
   "oa": 1
  },
  "33026644": {
   "c": 49,
   "oa": 1
  },
  "32917311": {
   "c": 45,
   "oa": 1
  },
  "33139979": {
   "c": 40,
   "oa": 1
  },
  "33005526": {
   "c": 40,
   "oa": 1
  },
  "33095876": {
   "c": 40,
   "oa": 1
  },
  "34162502": {
   "c": 38,
   "oa": 1
  },
  "33775575": {
   "c": 36,
   "oa": 1
  },
  "33067062": {
   "c": 36
  },
  "34215408": {
   "c": 32
  },
  "33077758": {
   "c": 28,
   "oa": 1
  },
  "33060142": {
   "c": 19,
   "oa": 1
  },
  "33739161": {
   "c": 15,
   "oa": 1
  },
  "33153866": {
   "c": 10
  },
  "33660266": {
   "c": 10
  },
  "33140632": {
   "c": 8,
   "oa": 1
  },
  "33709353": {
   "c": 5
  },
  "34599691": {
   "c": 6780,
   "oa": 1
  },
  "35120736": {
   "c": 3646,
   "oa": 1
  },
  "35579034": {
   "c": 2191
  },
  "34343358": {
   "c": 859,
   "oa": 1
  },
  "34235884": {
   "c": 715,
   "oa": 1
  },
  "35951656": {
   "c": 323,
   "oa": 1
  },
  "35078790": {
   "c": 320,
   "oa": 1
  },
  "35046115": {
   "c": 270,
   "oa": 1
  },
  "35448887": {
   "c": 260,
   "oa": 1
  },
  "35951466": {
   "c": 185,
   "oa": 1
  },
  "35136842": {
   "c": 181,
   "oa": 1
  },
  "35353963": {
   "c": 173
  },
  "35090765": {
   "c": 150,
   "oa": 1
  },
  "34933744": {
   "c": 178,
   "oa": 1
  },
  "34929642": {
   "c": 169
  },
  "35777259": {
   "c": 125,
   "oa": 1
  },
  "34907620": {
   "c": 108,
   "oa": 1
  },
  "34217331": {
   "c": 107,
   "oa": 1
  },
  "35536142": {
   "c": 107
  },
  "34768164": {
   "c": 106
  },
  "35038273": {
   "c": 91
  },
  "34464734": {
   "c": 85,
   "oa": 1
  },
  "34665389": {
   "c": 84,
   "oa": 1
  },
  "34422858": {
   "c": 78,
   "oa": 1
  },
  "34358327": {
   "c": 69
  },
  "35892511": {
   "c": 62,
   "oa": 1
  },
  "35397145": {
   "c": 61
  },
  "35408956": {
   "c": 59,
   "oa": 1
  },
  "35821122": {
   "c": 56,
   "oa": 1
  },
  "34281609": {
   "c": 61,
   "oa": 1
  },
  "34774171": {
   "c": 60
  },
  "34862284": {
   "c": 56,
   "oa": 1
  },
  "35734489": {
   "c": 55,
   "oa": 1
  },
  "35641700": {
   "c": 48
  },
  "34397099": {
   "c": 73,
   "oa": 1
  },
  "34711442": {
   "c": 53
  },
  "34880112": {
   "c": 51,
   "oa": 1
  },
  "35880821": {
   "c": 43,
   "oa": 1
  },
  "35506728": {
   "c": 40
  },
  "35689399": {
   "c": 34,
   "oa": 1
  },
  "34867135": {
   "c": 35,
   "oa": 1
  },
  "34740513": {
   "c": 28
  },
  "35883963": {
   "c": 25,
   "oa": 1
  },
  "34403179": {
   "c": 26,
   "oa": 1
  },
  "35104694": {
   "c": 20,
   "oa": 1
  },
  "35068391": {
   "c": 18,
   "oa": 1
  },
  "35665718": {
   "c": 13
  },
  "34752323": {
   "c": 15,
   "oa": 1
  },
  "35042341": {
   "c": 12,
   "oa": 1
  },
  "34642216": {
   "c": 9
  },
  "36017572": {
   "c": 3978,
   "oa": 1
  },
  "36322642": {
   "c": 2707,
   "oa": 1
  },
  "37212182": {
   "c": 1487,
   "oa": 1
  },
  "37326646": {
   "c": 1200,
   "oa": 1
  },
  "36261857": {
   "c": 568,
   "oa": 1
  },
  "37012484": {
   "c": 424,
   "oa": 1
  },
  "36174643": {
   "c": 404,
   "oa": 1
  },
  "36626194": {
   "c": 336,
   "oa": 1
  },
  "37202712": {
   "c": 269
  },
  "36430700": {
   "c": 228,
   "oa": 1
  },
  "37164498": {
   "c": 171,
   "oa": 1
  },
  "36545746": {
   "c": 164,
   "oa": 1
  },
  "36477488": {
   "c": 156,
   "oa": 1
  },
  "37189134": {
   "c": 155,
   "oa": 1
  },
  "37448210": {
   "c": 146,
   "oa": 1
  },
  "37163784": {
   "c": 125,
   "oa": 1
  },
  "37225366": {
   "c": 116,
   "oa": 1
  },
  "37379081": {
   "c": 114,
   "oa": 1
  },
  "36715340": {
   "c": 194,
   "oa": 1
  },
  "36272423": {
   "c": 126
  },
  "36075485": {
   "c": 109
  },
  "37421281": {
   "c": 104,
   "oa": 1
  },
  "36578134": {
   "c": 78,
   "oa": 1
  },
  "37060361": {
   "c": 67,
   "oa": 1
  },
  "36765419": {
   "c": 61,
   "oa": 1
  },
  "36375763": {
   "c": 70,
   "oa": 1
  },
  "37246916": {
   "c": 60
  },
  "37417106": {
   "c": 53,
   "oa": 1
  },
  "37147934": {
   "c": 47,
   "oa": 1
  },
  "37473440": {
   "c": 47
  },
  "36375809": {
   "c": 68,
   "oa": 1
  },
  "36252181": {
   "c": 51
  },
  "36456018": {
   "c": 44,
   "oa": 1
  },
  "36261102": {
   "c": 40,
   "oa": 1
  },
  "37383357": {
   "c": 33,
   "oa": 1
  },
  "36194128": {
   "c": 35
  },
  "37004137": {
   "c": 28,
   "oa": 1
  },
  "36669912": {
   "c": 22
  },
  "37130765": {
   "c": 20
  },
  "36307749": {
   "c": 25,
   "oa": 1
  },
  "37141301": {
   "c": 14,
   "oa": 1
  },
  "36940005": {
   "c": 13
  },
  "37293897": {
   "c": 11
  },
  "36180168": {
   "c": 11,
   "oa": 1
  },
  "37351813": {
   "c": 8,
   "oa": 1
  },
  "37495377": {
   "c": 8,
   "oa": 1
  },
  "36342978": {
   "c": 8,
   "oa": 1
  },
  "37255135": {
   "c": 5,
   "oa": 1
  },
  "35962043": {
   "c": 4
  },
  "36797115": {
   "c": 2
  },
  "38857482": {
   "c": 726,
   "oa": 1
  },
  "38032683": {
   "c": 583,
   "oa": 1
  },
  "38108678": {
   "c": 493,
   "oa": 1
  },
  "39052901": {
   "c": 475,
   "oa": 1
  },
  "38284265": {
   "c": 448,
   "oa": 1
  },
  "37595484": {
   "c": 425,
   "oa": 1
  },
  "37814552": {
   "c": 361,
   "oa": 1
  },
  "38506440": {
   "c": 270,
   "oa": 1
  },
  "37648062": {
   "c": 257,
   "oa": 1
  },
  "37797963": {
   "c": 245,
   "oa": 1
  },
  "37828049": {
   "c": 224
  },
  "39111992": {
   "c": 210,
   "oa": 1
  },
  "38724043": {
   "c": 205,
   "oa": 1
  },
  "38574167": {
   "c": 201,
   "oa": 1
  },
  "38299330": {
   "c": 191,
   "oa": 1
  },
  "37552484": {
   "c": 156,
   "oa": 1
  },
  "38051821": {
   "c": 149,
   "oa": 1
  },
  "37945681": {
   "c": 148,
   "oa": 1
  },
  "38670233": {
   "c": 148,
   "oa": 1
  },
  "38097589": {
   "c": 127,
   "oa": 1
  },
  "38806203": {
   "c": 124,
   "oa": 1
  },
  "37512002": {
   "c": 113,
   "oa": 1
  },
  "38517382": {
   "c": 97,
   "oa": 1
  },
  "38037062": {
   "c": 76,
   "oa": 1
  },
  "38731037": {
   "c": 75,
   "oa": 1
  },
  "38258680": {
   "c": 71,
   "oa": 1
  },
  "39085533": {
   "c": 69
  },
  "39183672": {
   "c": 69,
   "oa": 1
  },
  "38983827": {
   "c": 67,
   "oa": 1
  },
  "37579533": {
   "c": 64
  },
  "38014977": {
   "c": 62,
   "oa": 1
  },
  "38577528": {
   "c": 61,
   "oa": 1
  },
  "38752743": {
   "c": 60,
   "oa": 1
  },
  "38692829": {
   "c": 57,
   "oa": 1
  },
  "38306946": {
   "c": 48
  },
  "38194760": {
   "c": 40
  },
  "38507793": {
   "c": 40,
   "oa": 1
  },
  "38929807": {
   "c": 34,
   "oa": 1
  },
  "38963820": {
   "c": 23,
   "oa": 1
  },
  "37775175": {
   "c": 26,
   "oa": 1
  },
  "38174733": {
   "c": 21
  },
  "37919201": {
   "c": 23,
   "oa": 1
  },
  "37923363": {
   "c": 17,
   "oa": 1
  },
  "37884008": {
   "c": 20,
   "oa": 1
  },
  "38944486": {
   "c": 16
  },
  "37620065": {
   "c": 15
  },
  "38906469": {
   "c": 8
  },
  "38855279": {
   "c": 6,
   "oa": 1
  },
  "38630356": {
   "c": 5
  },
  "38411786": {
   "c": 4,
   "oa": 1
  },
  "40014670": {
   "c": 1813
  },
  "40878297": {
   "c": 723,
   "oa": 1
  },
  "39908433": {
   "c": 273
  },
  "40679934": {
   "c": 216
  },
  "39527048": {
   "c": 145
  },
  "41293035": {
   "c": 140,
   "oa": 1
  },
  "40023652": {
   "c": 123
  },
  "40316520": {
   "c": 119,
   "oa": 1
  },
  "40840485": {
   "c": 82,
   "oa": 1
  },
  "40543524": {
   "c": 64,
   "oa": 1
  },
  "41314221": {
   "c": 64
  },
  "40818477": {
   "c": 56
  },
  "39537933": {
   "c": 69,
   "oa": 1
  },
  "40090863": {
   "c": 40,
   "oa": 1
  },
  "40685806": {
   "c": 37,
   "oa": 1
  },
  "39900448": {
   "c": 24,
   "oa": 1
  },
  "41485866": {
   "c": 4,
   "oa": 1
  },
  "39265879": {
   "c": 44,
   "oa": 1
  },
  "39696462": {
   "c": 44,
   "oa": 1
  },
  "40903841": {
   "c": 21,
   "oa": 1
  },
  "40604368": {
   "c": 20
  },
  "40497726": {
   "c": 18,
   "oa": 1
  },
  "40345894": {
   "c": 17,
   "oa": 1
  },
  "41128452": {
   "c": 17,
   "oa": 1
  },
  "39259272": {
   "c": 27
  },
  "40832714": {
   "c": 15,
   "oa": 1
  },
  "41417687": {
   "c": 15
  },
  "40324635": {
   "c": 14,
   "oa": 1
  },
  "39841268": {
   "c": 13
  },
  "39213184": {
   "c": 23
  },
  "39612934": {
   "c": 23
  },
  "39642363": {
   "c": 12
  },
  "39887462": {
   "c": 11
  },
  "40000448": {
   "c": 11,
   "oa": 1
  },
  "40249721": {
   "c": 11
  },
  "40592634": {
   "c": 10
  },
  "40948025": {
   "c": 10,
   "oa": 1
  },
  "41061742": {
   "c": 9
  },
  "41376301": {
   "c": 9,
   "oa": 1
  },
  "41479378": {
   "c": 1
  },
  "41130281": {
   "c": 8
  },
  "41271374": {
   "c": 8,
   "oa": 1
  },
  "40924566": {
   "c": 7
  },
  "40576884": {
   "c": 6
  },
  "40610061": {
   "c": 5
  },
  "40484453": {
   "c": 5
  },
  "40277027": {
   "c": 21,
   "oa": 1
  },
  "41109838": {
   "c": 1,
   "oa": 1
  },
  "40494572": {
   "c": 0,
   "oa": 1
  },
  "39836859": {
   "c": 0
  },
  "41712898": {
   "c": 187
  },
  "41773757": {
   "c": 48
  },
  "42057764": {
   "c": 14,
   "oa": 1
  },
  "41504952": {
   "c": 11,
   "oa": 1
  },
  "42069412": {
   "c": 11,
   "oa": 1
  },
  "42390126": {
   "c": 7
  },
  "42554462": {
   "c": 6,
   "oa": 1
  },
  "41643700": {
   "c": 5
  },
  "41996998": {
   "c": 5,
   "oa": 1
  },
  "42107587": {
   "c": 4,
   "oa": 1
  },
  "42144630": {
   "c": 4
  },
  "42617047": {
   "c": 4,
   "oa": 1
  },
  "41902495": {
   "c": 3,
   "oa": 1
  },
  "42804063": {
   "c": 3
  },
  "42248416": {
   "c": 2
  },
  "42466568": {
   "c": 2,
   "oa": 1
  },
  "43035656": {
   "c": 2,
   "oa": 1
  },
  "42617965": {
   "c": 2
  },
  "41798656": {
   "c": 0,
   "oa": 1
  },
  "42430939": {
   "c": 0
  },
  "42667281": {
   "c": 0
  },
  "42708798": {
   "c": 0
  },
  "42753881": {
   "c": 0
  },
  "43107148": {
   "c": 0,
   "oa": 1
  },
  "43022816": {
   "c": 0,
   "oa": 1
  },
  "42975860": {
   "c": 0,
   "oa": 1
  },
  "43050347": {
   "c": 0,
   "oa": 1
  }
 },
 "icd": {
  "lad": {
   "c": "I21.02",
   "ok": true,
   "fixed": 1
  },
  "mvp": {
   "c": "I34.1",
   "ok": true
  },
  "intussusception": {
   "c": "K56.1",
   "ok": true
  },
  "midgut": {
   "c": "K56.2",
   "ok": true
  },
  "sigmoid": {
   "c": "K56.2",
   "ok": true
  },
  "aortic-dissection": {
   "c": "I71.010",
   "ok": true,
   "fixed": 1
  },
  "pulmonary-embolism": {
   "c": "I26.09",
   "ok": true
  },
  "cardiac-tamponade": {
   "c": "I31.4",
   "ok": true
  },
  "ruptured-aaa": {
   "c": "I71.30",
   "ok": true,
   "fixed": 1
  },
  "ventricular-tachycardia": {
   "c": "I47.20",
   "ok": true
  },
  "takotsubo": {
   "c": "I51.81",
   "ok": true
  },
  "rv-infarction": {
   "c": "I21.11",
   "ok": true
  },
  "myocarditis": {
   "c": "B33.22",
   "ok": true
  },
  "acute-limb-ischemia": {
   "c": "I74.3",
   "ok": true
  },
  "complete-heart-block": {
   "c": "I44.2",
   "ok": true
  },
  "scad": {
   "c": "I25.42",
   "ok": true
  },
  "papillary-muscle-rupture": {
   "c": "I23.5",
   "ok": true
  },
  "tension-pneumothorax": {
   "c": "S27.0XXA",
   "ok": true
  },
  "status-asthmaticus": {
   "c": "J45.902",
   "ok": true
  },
  "acute-heart-failure": {
   "c": "I50.31",
   "ok": true
  },
  "copd-exacerbation": {
   "c": "J44.1",
   "ok": true
  },
  "ards": {
   "c": "J80",
   "ok": true
  },
  "massive-hemoptysis": {
   "c": "R04.2",
   "ok": true
  },
  "severe-pneumonia": {
   "c": "J13",
   "ok": true
  },
  "ace-angioedema": {
   "c": "T78.3XXA",
   "ok": true
  },
  "ludwigs-angina": {
   "c": "K12.2",
   "ok": true
  },
  "ischemic-stroke": {
   "c": "I63.512",
   "ok": true
  },
  "intracerebral-hemorrhage": {
   "c": "I61.9",
   "ok": true
  },
  "subarachnoid-hemorrhage": {
   "c": "I60.9",
   "ok": true
  },
  "bacterial-meningitis": {
   "c": "A39.0",
   "ok": true
  },
  "epidural-hematoma": {
   "c": "S06.4X1A",
   "ok": true
  },
  "subdural-hematoma": {
   "c": "S06.5X0A",
   "ok": true
  },
  "status-epilepticus": {
   "c": "G40.901",
   "ok": true
  },
  "basilar-artery-occlusion": {
   "c": "I63.22",
   "ok": true
  },
  "hsv-encephalitis": {
   "c": "B00.4",
   "ok": true
  },
  "cerebral-venous-thrombosis": {
   "c": "I67.6",
   "ok": true
  },
  "myasthenic-crisis": {
   "c": "G70.01",
   "ok": true
  },
  "guillain-barre": {
   "c": "G61.0",
   "ok": true
  },
  "mesenteric-ischemia": {
   "c": "K55.069",
   "ok": true
  },
  "severe-acute-pancreatitis": {
   "c": "K85.21",
   "ok": true
  },
  "perforated-ulcer": {
   "c": "K26.5",
   "ok": true
  },
  "ascending-cholangitis": {
   "c": "K83.09",
   "ok": true
  },
  "boerhaave": {
   "c": "K22.3",
   "ok": true
  },
  "variceal-bleed": {
   "c": "I85.11",
   "ok": true
  },
  "ulcer-bleed": {
   "c": "K26.4",
   "ok": true
  },
  "toxic-megacolon": {
   "c": "K59.31",
   "ok": true
  },
  "strangulated-hernia": {
   "c": "K40.40",
   "ok": true
  },
  "perforated-appendicitis": {
   "c": "K35.201",
   "ok": true,
   "fixed": 1
  },
  "sbp": {
   "c": "K65.2",
   "ok": true
  },
  "septic-shock": {
   "c": "R65.21",
   "ok": true
  },
  "necrotizing-fasciitis": {
   "c": "M72.6",
   "ok": true
  },
  "meningococcemia": {
   "c": "A39.2",
   "ok": true
  },
  "toxic-shock": {
   "c": "A48.3",
   "ok": true
  },
  "severe-malaria": {
   "c": "B50.8",
   "ok": true
  },
  "infective-endocarditis": {
   "c": "I33.0",
   "ok": true
  },
  "ten": {
   "c": "L51.2",
   "ok": true
  },
  "tetanus": {
   "c": "A35",
   "ok": true
  },
  "spinal-epidural-abscess": {
   "c": "G06.1",
   "ok": true
  },
  "anaphylaxis": {
   "c": "T78.01XA",
   "ok": true
  },
  "dka": {
   "c": "E10.10",
   "ok": true
  },
  "hhs": {
   "c": "E11.00",
   "ok": true
  },
  "thyroid-storm": {
   "c": "E05.01",
   "ok": true
  },
  "myxedema-coma": {
   "c": "E03.5",
   "ok": true
  },
  "adrenal-crisis": {
   "c": "E27.2",
   "ok": true
  },
  "hyperkalemia": {
   "c": "E87.5",
   "ok": true
  },
  "severe-hyponatremia": {
   "c": "E87.1",
   "ok": true
  },
  "pheochromocytoma-crisis": {
   "c": "D35.00",
   "ok": true
  },
  "rhabdomyolysis": {
   "c": "M62.82",
   "ok": true
  },
  "severe-hypoglycemia": {
   "c": "E11.649",
   "ok": true
  },
  "acetaminophen-overdose": {
   "c": "T39.1X2A",
   "ok": true
  },
  "salicylate-overdose": {
   "c": "T39.012A",
   "ok": true
  },
  "serotonin-syndrome": {
   "c": "G25.79",
   "ok": true
  },
  "nms": {
   "c": "G21.0",
   "ok": true
  },
  "carbon-monoxide": {
   "c": "T58.11XA",
   "ok": true
  },
  "opioid-overdose": {
   "c": "T40.412A",
   "ok": true
  },
  "tca-overdose": {
   "c": "T43.012A",
   "ok": true
  },
  "organophosphate": {
   "c": "T60.0X2A",
   "ok": true
  },
  "ccb-overdose": {
   "c": "T46.1X2A",
   "ok": true
  },
  "methanol": {
   "c": "T51.1X1A",
   "ok": true
  },
  "heat-stroke": {
   "c": "T67.01XA",
   "ok": true
  },
  "accidental-hypothermia": {
   "c": "T68.XXXA",
   "ok": true
  },
  "ruptured-ectopic": {
   "c": "O00.109",
   "ok": true,
   "fixed": 1
  },
  "placental-abruption": {
   "c": "O45.90",
   "ok": true
  },
  "eclampsia": {
   "c": "O15.03",
   "ok": true
  },
  "hellp": {
   "c": "O14.23",
   "ok": true
  },
  "amniotic-fluid-embolism": {
   "c": "O88.12",
   "ok": true
  },
  "postpartum-hemorrhage": {
   "c": "O72.1",
   "ok": true
  },
  "testicular-torsion": {
   "c": "N44.00",
   "ok": true
  },
  "fournier-gangrene": {
   "c": "N49.3",
   "ok": true
  },
  "obstructed-pyelonephritis": {
   "c": "N13.6",
   "ok": true
  },
  "epiglottitis": {
   "c": "J05.11",
   "ok": true
  },
  "foreign-body-aspiration": {
   "c": "T17.528A",
   "ok": true
  },
  "kawasaki": {
   "c": "M30.3",
   "ok": true
  },
  "mis-c": {
   "c": "M35.81",
   "ok": true
  },
  "neonatal-sepsis": {
   "c": "P36.0",
   "ok": true
  },
  "ductal-dependent-heart": {
   "c": "Q25.1",
   "ok": true
  },
  "nec": {
   "c": "P77.9",
   "ok": true
  },
  "infant-botulism": {
   "c": "A48.51",
   "ok": true
  },
  "tumor-lysis": {
   "c": "E88.3",
   "ok": true
  },
  "sickle-acute-chest": {
   "c": "D57.01",
   "ok": true
  },
  "neutropenic-sepsis": {
   "c": "D70.1",
   "ok": true
  },
  "malignant-cord-compression": {
   "c": "G95.20",
   "ok": true
  },
  "nstemi": {
   "c": "I21.4",
   "ok": true
  },
  "af-rvr": {
   "c": "I48.91",
   "ok": true
  },
  "svt": {
   "c": "I47.10",
   "ok": true
  },
  "hypertensive-emergency": {
   "c": "I16.1",
   "ok": true
  },
  "torsades": {
   "c": "I47.21",
   "ok": true
  },
  "phlegmasia": {
   "c": "I82.409",
   "ok": true
  },
  "spontaneous-pneumothorax": {
   "c": "J93.11",
   "ok": true
  },
  "pcp-pneumonia": {
   "c": "B59",
   "ok": true
  },
  "cauda-equina": {
   "c": "G83.4",
   "ok": true
  },
  "wernicke": {
   "c": "E51.2",
   "ok": true
  },
  "alcohol-withdrawal": {
   "c": "F10.231",
   "ok": true
  },
  "shunt-malfunction": {
   "c": "T85.09XA",
   "ok": true
  },
  "giant-cell-arteritis": {
   "c": "M31.6",
   "ok": true
  },
  "crao": {
   "c": "H34.10",
   "ok": true
  },
  "angle-closure-glaucoma": {
   "c": "H40.219",
   "ok": true
  },
  "brain-abscess": {
   "c": "G06.0",
   "ok": true
  },
  "autonomic-dysreflexia": {
   "c": "G90.4",
   "ok": true
  },
  "acute-cholecystitis": {
   "c": "K81.0",
   "ok": true
  },
  "small-bowel-obstruction": {
   "c": "K56.609",
   "ok": true
  },
  "acute-liver-failure": {
   "c": "K72.00",
   "ok": true
  },
  "lower-gi-bleed": {
   "c": "K57.31",
   "ok": true
  },
  "perforated-diverticulitis": {
   "c": "K57.20",
   "ok": true
  },
  "dengue-shock": {
   "c": "A91",
   "ok": true
  },
  "cholera": {
   "c": "A00.9",
   "ok": true
  },
  "septic-arthritis": {
   "c": "M00.9",
   "ok": true
  },
  "tb-meningitis": {
   "c": "A17.0",
   "ok": true
  },
  "hypercalcemic-crisis": {
   "c": "E83.52",
   "ok": true
  },
  "hypocalcemia": {
   "c": "E83.51",
   "ok": true
  },
  "alcoholic-ketoacidosis": {
   "c": "E87.29",
   "ok": true
  },
  "beta-blocker-overdose": {
   "c": "T44.7X1A",
   "ok": true
  },
  "digoxin-toxicity": {
   "c": "T46.0X1A",
   "ok": true
  },
  "iron-overdose": {
   "c": "T45.4X1A",
   "ok": true
  },
  "ethylene-glycol": {
   "c": "T52.3X1A",
   "ok": true
  },
  "anticholinergic-toxicity": {
   "c": "T44.3X1A",
   "ok": true
  },
  "cocaine-toxicity": {
   "c": "T40.5X1A",
   "ok": true
  },
  "cyanide-poisoning": {
   "c": "T65.0X1A",
   "ok": true
  },
  "snakebite": {
   "c": "T63.001A",
   "ok": true
  },
  "methemoglobinemia": {
   "c": "D74.8",
   "ok": true
  },
  "malignant-hyperthermia": {
   "c": "T88.3XXA",
   "ok": true
  },
  "hape": {
   "c": "T70.29XA",
   "ok": true
  },
  "drowning": {
   "c": "T75.1XXA",
   "ok": true
  },
  "ovarian-torsion": {
   "c": "N83.519",
   "ok": true
  },
  "uterine-rupture": {
   "c": "O71.1",
   "ok": true
  },
  "cord-prolapse": {
   "c": "O69.0XX0",
   "ok": true
  },
  "placenta-previa": {
   "c": "O44.13",
   "ok": true
  },
  "peripartum-cardiomyopathy": {
   "c": "O90.3",
   "ok": true
  },
  "priapism": {
   "c": "N48.30",
   "ok": true
  },
  "croup": {
   "c": "J05.0",
   "ok": true
  },
  "bronchiolitis": {
   "c": "J21.0",
   "ok": true
  },
  "pyloric-stenosis": {
   "c": "Q40.0",
   "ok": true
  },
  "hus": {
   "c": "D59.31",
   "ok": true
  },
  "cah-crisis": {
   "c": "E25.0",
   "ok": true
  },
  "apl-dic": {
   "c": "C92.40",
   "ok": true
  },
  "leukostasis": {
   "c": "C92.00",
   "ok": true
  },
  "svc-syndrome": {
   "c": "I87.1",
   "ok": true
  },
  "hit": {
   "c": "D75.822",
   "ok": true
  },
  "transfusion-reaction": {
   "c": "T80.30XA",
   "ok": true
  },
  "splenic-sequestration": {
   "c": "D57.02",
   "ok": true
  },
  "hace": {
   "c": "T70.29XA",
   "ok": true
  },
  "decompression-sickness": {
   "c": "T70.3XXA",
   "ok": true
  },
  "major-burns": {
   "c": "T31.30",
   "ok": true
  },
  "metformin-lactic-acidosis": {
   "c": "E87.21",
   "ok": true
  },
  "isoniazid-overdose": {
   "c": "T37.1X1A",
   "ok": true
  },
  "amatoxin-mushroom": {
   "c": "T62.0X1A",
   "ok": true
  },
  "local-anesthetic-toxicity": {
   "c": "T41.3X1A",
   "ok": true
  },
  "button-battery": {
   "c": "T18.198A",
   "ok": true
  },
  "euglycemic-dka": {
   "c": "E11.10",
   "ok": true
  },
  "pituitary-apoplexy": {
   "c": "E23.6",
   "ok": true
  },
  "pres": {
   "c": "I67.83",
   "ok": true
  },
  "fat-embolism": {
   "c": "T79.1XXA",
   "ok": true
  },
  "alveolar-hemorrhage": {
   "c": "R04.89",
   "ok": true
  },
  "empyema": {
   "c": "J86.9",
   "ok": true
  },
  "wpw-af": {
   "c": "I45.6",
   "ok": true
  },
  "air-embolism": {
   "c": "T80.0XXA",
   "ok": true
  },
  "itp-bleed": {
   "c": "D69.3",
   "ok": true
  },
  "hlh": {
   "c": "D76.1",
   "ok": true
  },
  "hyperviscosity": {
   "c": "R70.1",
   "ok": true
  },
  "hemophilia-bleed": {
   "c": "D66",
   "ok": true
  },
  "hepatic-encephalopathy": {
   "c": "K76.82",
   "ok": true
  },
  "caustic-ingestion": {
   "c": "T54.3X1A",
   "ok": true
  },
  "abdominal-compartment": {
   "c": "M79.A3",
   "ok": true
  },
  "botulism": {
   "c": "A05.1",
   "ok": true
  },
  "rmsf": {
   "c": "A77.0",
   "ok": true
  },
  "leptospirosis": {
   "c": "A27.0",
   "ok": true
  },
  "cryptococcal-meningitis": {
   "c": "B45.1",
   "ok": true
  },
  "diphtheria": {
   "c": "A36.0",
   "ok": true
  },
  "uterine-inversion": {
   "c": "O71.2",
   "ok": true
  },
  "ohss": {
   "c": "N98.1",
   "ok": true
  },
  "septic-abortion": {
   "c": "O03.37",
   "ok": true
  },
  "shoulder-dystocia": {
   "c": "O66.0",
   "ok": true
  },
  "tet-spell": {
   "c": "Q21.3",
   "ok": true
  },
  "urea-cycle-crisis": {
   "c": "E72.20",
   "ok": true
  },
  "hirschsprung-enterocolitis": {
   "c": "Q43.1",
   "ok": true
  },
  "retropharyngeal-abscess": {
   "c": "J39.0",
   "ok": true
  },
  "cervical-artery-dissection": {
   "c": "I77.71",
   "ok": true
  },
  "neurogenic-shock": {
   "c": "S14.109A",
   "ok": true
  },
  "refeeding-syndrome": {
   "c": "E87.8",
   "ok": true
  },
  "hypokalemic-paralysis": {
   "c": "G72.3",
   "ok": true
  },
  "lithium-toxicity": {
   "c": "T56.891A",
   "ok": true
  },
  "crush-syndrome": {
   "c": "T79.5XXA",
   "ok": true
  },
  "electrical-injury": {
   "c": "T75.4XXA",
   "ok": true
  },
  "smoke-inhalation": {
   "c": "T59.811A",
   "ok": true
  },
  "aspiration-pneumonitis": {
   "c": "J69.0",
   "ok": true
  },
  "massive-hemothorax": {
   "c": "S27.1XXA",
   "ok": true
  },
  "blocked-tracheostomy": {
   "c": "J95.03",
   "ok": true
  },
  "aortic-stenosis-crisis": {
   "c": "I35.0",
   "ok": true
  },
  "prosthetic-valve-thrombosis": {
   "c": "T82.867A",
   "ok": true
  },
  "transverse-myelitis": {
   "c": "G37.3",
   "ok": true
  },
  "nmda-encephalitis": {
   "c": "G04.81",
   "ok": true
  },
  "fulminant-iih": {
   "c": "G93.2",
   "ok": true
  },
  "rcvs": {
   "c": "I67.841",
   "ok": true
  },
  "splenic-rupture": {
   "c": "S36.09XA",
   "ok": true
  },
  "alcoholic-hepatitis": {
   "c": "K70.11",
   "ok": true
  },
  "gastric-volvulus": {
   "c": "K31.89",
   "ok": true
  },
  "liver-abscess": {
   "c": "K75.0",
   "ok": true
  },
  "peritonsillar-abscess": {
   "c": "J36",
   "ok": true
  },
  "orbital-cellulitis": {
   "c": "H05.011",
   "ok": true
  },
  "typhoid-perforation": {
   "c": "A01.09",
   "ok": true
  },
  "severe-hypernatremia": {
   "c": "E87.0",
   "ok": true
  },
  "acute-porphyria": {
   "c": "E80.21",
   "ok": true
  },
  "hypermagnesemia": {
   "c": "E83.41",
   "ok": true
  },
  "carcinoid-crisis": {
   "c": "E34.00",
   "ok": true,
   "fixed": 1
  },
  "hydrofluoric-acid": {
   "c": "T54.2X1A",
   "ok": true
  },
  "paraquat-poisoning": {
   "c": "T60.3X1A",
   "ok": true
  },
  "frostbite": {
   "c": "T34.90XA",
   "ok": true
  },
  "tubo-ovarian-abscess": {
   "c": "N70.93",
   "ok": true
  },
  "aflp": {
   "c": "O26.613",
   "ok": true
  },
  "urinary-retention": {
   "c": "R33.8",
   "ok": true
  },
  "infant-pertussis": {
   "c": "A37.00",
   "ok": true
  },
  "neonatal-hsv": {
   "c": "P35.2",
   "ok": true
  },
  "severe-neonatal-jaundice": {
   "c": "P59.9",
   "ok": true
  },
  "bacterial-tracheitis": {
   "c": "J04.10",
   "ok": true
  },
  "gastroenteritis-dehydration": {
   "c": "A09",
   "ok": true
  },
  "g6pd-hemolysis": {
   "c": "D55.0",
   "ok": true
  },
  "aplastic-crisis": {
   "c": "D57.00",
   "ok": true
  },
  "cytokine-release": {
   "c": "D89.839",
   "ok": true
  },
  "anticoagulant-bleed": {
   "c": "D68.32",
   "ok": true
  }
 }
};
  if (typeof module === "object" && module.exports) module.exports = D; else root.SOURCES = D;
})(typeof self !== "undefined" ? self : this);
