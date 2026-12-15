/*
 * Reading lists and search counts for the second, third and fourth condition packs, built 15 Dec 2026 the same way as research-data.js:
 * found by search in PubMed (topic in the title, retrieved through NCBI E-utilities), ClinicalTrials.gov and the Mondo ontology, then screened by title. Not the source of the simulator's numbers.
 */
(function (R) {
  if (!R) return;
  var D = {
 "res": {
  "nstemi": [
   {
    "t": "2017 AHA/ACC Clinical Performance and Quality Measures for Adults With ST-Elevation and Non-ST-Elevation Myocardial Infarction: A Report of the American College of Cardiology/American Heart Association Task Force on Performance Measures",
    "j": "Circ Cardiovasc Qual Outcomes",
    "y": 2017,
    "pmid": "28935817",
    "doi": "10.1161/HCQ.0000000000000032",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Invasive Versus Conservative Management of NSTEMI Patients Aged ≥ 75 Years",
    "j": "Arq Bras Cardiol",
    "y": 2023,
    "pmid": "37255135",
    "doi": "10.36660/abc.20220658",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "af-rvr": [
   {
    "t": "Anticoagulation for atrial fibrillation in adults with advanced kidney disease: UK kidney association clinical practice guideline",
    "j": "BMC Nephrol",
    "y": 2026,
    "pmid": "43035656",
    "doi": "10.1186/s12882-026-05270-9",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Intravenous magnesium in the management of rapid atrial fibrillation: A systematic review and meta-analysis",
    "j": "J Cardiol",
    "y": 2021,
    "pmid": "34162502",
    "doi": "10.1016/j.jjcc.2021.06.001",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "svt": [
   {
    "t": "2015 ACC/AHA/HRS Guideline for the Management of Adult Patients With Supraventricular Tachycardia: A Report of the American College of Cardiology/American Heart Association Task Force on Clinical Practice Guidelines and the Heart Rhythm Society",
    "j": "J Am Coll Cardiol",
    "y": 2016,
    "pmid": "26409259",
    "doi": "10.1016/j.jacc.2015.08.856",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "The Efficacy and Safety of Etripamil Nasal Spray for Acute Paroxysmal Supraventricular Tachycardia: A Systematic Review and Meta-Analysis of Randomized Controlled Trials",
    "j": "Am J Cardiovasc Drugs",
    "y": 2023,
    "pmid": "37351813",
    "doi": "10.1007/s40256-023-00592-7",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hypertensive-emergency": [
   {
    "t": "ESC Council on hypertension position document on the management of hypertensive emergencies",
    "j": "Eur Heart J Cardiovasc Pharmacother",
    "y": 2019,
    "pmid": "30165588",
    "doi": "10.1093/ehjcvp/pvy032",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Clinical Outcomes in Hypertensive Emergency: A Systematic Review and Meta-Analysis",
    "j": "J Am Heart Assoc",
    "y": 2023,
    "pmid": "37421281",
    "doi": "10.1161/JAHA.122.029355",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "torsades": [
   {
    "t": "CONGENITAL LONG QT SYNDROME: A SYSTEMATIC REVIEW",
    "j": "Acta Clin Croat",
    "y": 2021,
    "pmid": "35734489",
    "doi": "10.20471/acc.2021.60.04.22",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Long QT syndrome type 2: mechanism-based therapies",
    "j": "Future Cardiol",
    "y": 2021,
    "pmid": "33739161",
    "doi": "10.2217/fca-2020-0234",
    "kind": "Review",
    "tier": 2
   }
  ],
  "phlegmasia": [
   {
    "t": "Society of Interventional Radiology Position Statement on the Endovascular Management of Acute Iliofemoral Deep Vein Thrombosis",
    "j": "J Vasc Interv Radiol",
    "y": 2023,
    "pmid": "36375763",
    "doi": "10.1016/j.jvir.2022.10.038",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Percutaneous mechanical thrombectomy in the treatment of acute iliofemoral deep vein thrombosis: a systematic review",
    "j": "Hong Kong Med J",
    "y": 2019,
    "pmid": "30643038",
    "doi": "10.12809/hkmj187491",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "spontaneous-pneumothorax": [
   {
    "t": "Joint ERS/EACTS/ESTS clinical practice guidelines on adults with spontaneous pneumothorax",
    "j": "Eur Respir J",
    "y": 2024,
    "pmid": "38806203",
    "doi": "10.1183/13993003.00797-2023",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Evaluation and Management of Primary Spontaneous Pneumothorax in Adolescents and Young Adults: A Systematic Review From the APSA Outcomes & Evidence-Based Practice Committee",
    "j": "J Pediatr Surg",
    "y": 2023,
    "pmid": "37130765",
    "doi": "10.1016/j.jpedsurg.2023.03.018",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "pcp-pneumonia": [
   {
    "t": "Primary prophylaxis of bacterial infections and Pneumocystis jirovecii pneumonia in patients with hematologic malignancies and solid tumors: 2020 updated guidelines of the Infectious Diseases Working Party of the German Society of Hematology and Medical Oncology (AGIHO/DGHO)",
    "j": "Ann Hematol",
    "y": 2021,
    "pmid": "33846857",
    "doi": "10.1007/s00277-021-04452-9",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Non-invasive diagnosis of Pneumocystis jirovecii pneumonia: a systematic review and meta-analysis",
    "j": "Clin Microbiol Infect",
    "y": 2022,
    "pmid": "34464734",
    "doi": "10.1016/j.cmi.2021.08.017",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "cauda-equina": [
   {
    "t": "Assessment and early investigation of cauda equina syndrome- a systematic review of existing international guidelines and summary of the current evidence",
    "j": "Eur Spine J",
    "y": 2025,
    "pmid": "40000448",
    "doi": "10.1007/s00586-025-08732-0",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Definition and surgical timing in cauda equina syndrome-An updated systematic review",
    "j": "PLoS One",
    "y": 2023,
    "pmid": "37141301",
    "doi": "10.1371/journal.pone.0285006",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "wernicke": [
   {
    "t": "ASMBS literature review & clinical guidelines on prevention, diagnosis, and treatment of Wernicke's encephalopathy and Wernicke-Korsakoff syndrome",
    "j": "Surg Obes Relat Dis",
    "y": 2025,
    "pmid": "40345894",
    "doi": "10.1016/j.soard.2025.03.009",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Diagnosis and treatment of Wernicke's encephalopathy: A systematic literature review",
    "j": "Gen Hosp Psychiatry",
    "y": 2024,
    "pmid": "38306946",
    "doi": "10.1016/j.genhosppsych.2024.01.005",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "alcohol-withdrawal": [
   {
    "t": "Pharmacotherapy of alcohol withdrawal syndromes - Recommendations of the Polish Psychiatric Association and the Pharmacotherapy Section of the Polish Society for Addiction Research",
    "j": "Psychiatr Pol",
    "y": 2022,
    "pmid": "36342978",
    "doi": "10.12740/PP/OnlineFirst/149321",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Phenobarbital treatment of alcohol withdrawal in the emergency department: A systematic review and meta-analysis",
    "j": "Acad Emerg Med",
    "y": 2024,
    "pmid": "37923363",
    "doi": "10.1111/acem.14825",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "shunt-malfunction": [
   {
    "t": "Diagnostic modalities to determine ventriculoperitoneal shunt malfunction: A systematic review and meta-analysis",
    "j": "Am J Emerg Med",
    "y": 2021,
    "pmid": "33067062",
    "doi": "10.1016/j.ajem.2020.09.024",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Characteristics of shunt failure in 38,095 adult shunt insertion surgeries: a systematic review and meta-analysis",
    "j": "Neurosurg Focus",
    "y": 2023,
    "pmid": "37004137",
    "doi": "10.3171/2023.1.FOCUS22637",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "giant-cell-arteritis": [
   {
    "t": "French recommendations for the use of imaging in giant cell arteritis",
    "j": "Joint Bone Spine",
    "y": 2026,
    "pmid": "42107587",
    "doi": "10.1016/j.jbspin.2026.106073",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "2021 American College of Rheumatology/Vasculitis Foundation Guideline for the Management of Giant Cell Arteritis and Takayasu Arteritis",
    "j": "Arthritis Rheumatol",
    "y": 2021,
    "pmid": "34235884",
    "doi": "10.1002/art.41774",
    "kind": "Guideline",
    "tier": 1
   }
  ],
  "crao": [
   {
    "t": "Early Thrombolysis and Outcomes in Central Retinal Artery Occlusion: An Individual Participant Data Meta-Analysis",
    "j": "Stroke",
    "y": 2025,
    "pmid": "40832714",
    "doi": "10.1161/STROKEAHA.124.049955",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Interventions for acute non-arteritic central retinal artery occlusion",
    "j": "Cochrane Database Syst Rev",
    "y": 2023,
    "pmid": "36715340",
    "doi": "10.1002/14651858.CD001989.pub3",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "angle-closure-glaucoma": [
   {
    "t": "Primary Angle-Closure Disease Preferred Practice Pattern®",
    "j": "Ophthalmology",
    "y": 2021,
    "pmid": "34933744",
    "doi": "10.1016/j.ophtha.2020.10.021",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Lens extraction for chronic angle-closure glaucoma",
    "j": "Cochrane Database Syst Rev",
    "y": 2021,
    "pmid": "33759192",
    "doi": "10.1002/14651858.CD005555.pub3",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "brain-abscess": [
   {
    "t": "European society of Clinical Microbiology and Infectious Diseases guidelines on diagnosis and treatment of brain abscess in children and adults",
    "j": "Clin Microbiol Infect",
    "y": 2024,
    "pmid": "37648062",
    "doi": "10.1016/j.cmi.2023.08.016",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Brain abscess in immunocompetent patients: recent findings",
    "j": "Curr Opin Infect Dis",
    "y": 2022,
    "pmid": "35665718",
    "doi": "10.1097/QCO.0000000000000833",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "autonomic-dysreflexia": [
   {
    "t": "Are local analgesics effective in reducing autonomic dysreflexia in individuals with spinal cord injury? A systematic review",
    "j": "Spinal Cord",
    "y": 2023,
    "pmid": "35962043",
    "doi": "10.1038/s41393-022-00840-8",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Treating neurogenic detrusor overactivity in order to manage autonomic dysreflexia - A systematic review",
    "j": "Auton Neurosci",
    "y": 2026,
    "pmid": "42430939",
    "doi": "10.1016/j.autneu.2026.103454",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "acute-cholecystitis": [
   {
    "t": "2024 Clinical Practice Guideline Update by the Infectious Diseases Society of America on Complicated Intraabdominal Infections: Diagnostic Imaging of Suspected Acute Cholecystitis and Acute Cholangitis in Adults, Children, and Pregnant People",
    "j": "Clin Infect Dis",
    "y": 2024,
    "pmid": "38963820",
    "doi": "10.1093/cid/ciae349",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Diagnostic performance of ultrasound in acute cholecystitis: a systematic review and meta-analysis",
    "j": "World J Emerg Surg",
    "y": 2023,
    "pmid": "38037062",
    "doi": "10.1186/s13017-023-00524-5",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "small-bowel-obstruction": [
   {
    "t": "Diagnosis and management of small bowel obstruction in virgin abdomen: a WSES position paper",
    "j": "World J Emerg Surg",
    "y": 2021,
    "pmid": "34217331",
    "doi": "10.1186/s13017-021-00379-8",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Optimal Timing of Surgical Intervention in Small Bowel Obstruction: A Systematic Review and Meta-Analysis of Clinical Outcomes and Risk Predictors",
    "j": "Am Surg",
    "y": 2026,
    "pmid": "41061742",
    "doi": "10.1177/00031348251385103",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "acute-liver-failure": [
   {
    "t": "Diagnostic Approach to Acute Liver Failure in Children: A Position Paper by the SIGENP Liver Disease Working Group",
    "j": "Dig Liver Dis",
    "y": 2021,
    "pmid": "33775575",
    "doi": "10.1016/j.dld.2021.03.004",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Continuous renal replacement therapy and survival in acute liver failure: A systematic review and meta-analysis",
    "j": "J Crit Care",
    "y": 2024,
    "pmid": "38194760",
    "doi": "10.1016/j.jcrc.2023.154513",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "lower-gi-bleed": [
   {
    "t": "American Society for Gastrointestinal Endoscopy guideline on the role of endoscopy in acute lower gastrointestinal bleeding",
    "j": "Gastrointest Endosc",
    "y": 2026,
    "pmid": "42667281",
    "doi": "10.1016/j.gie.2026.06.046",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Systematic review with meta-analysis: limited benefits from early colonoscopy in acute lower gastrointestinal bleeding",
    "j": "Aliment Pharmacol Ther",
    "y": 2020,
    "pmid": "32697886",
    "doi": "10.1111/apt.15925",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "perforated-diverticulitis": [
   {
    "t": "ACG Clinical Guideline: Colonic Diverticulitis",
    "j": "Am J Gastroenterol",
    "y": 2026,
    "pmid": "42390126",
    "doi": "10.14309/ajg.0000000000004047",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Diagnosis and Management of Acute Left-Sided Colonic Diverticulitis: A Clinical Guideline From the American College of Physicians",
    "j": "Ann Intern Med",
    "y": 2022,
    "pmid": "35038273",
    "doi": "10.7326/M21-2710",
    "kind": "Guideline",
    "tier": 1
   }
  ],
  "dengue-shock": [
   {
    "t": "Dengue and Zika Virus Diagnostic Testing for Patients with a Clinically Compatible Illness and Risk for Infection with Both Viruses",
    "j": "MMWR Recomm Rep",
    "y": 2019,
    "pmid": "31194720",
    "doi": "10.15585/mmwr.rr6801a1",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Dengue overview: An updated systemic review",
    "j": "J Infect Public Health",
    "y": 2023,
    "pmid": "37595484",
    "doi": "10.1016/j.jiph.2023.08.001",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "cholera": [
   {
    "t": "Recommendations of the Advisory Committee on Immunization Practices for Use of Cholera Vaccine",
    "j": "MMWR Morb Mortal Wkly Rep",
    "y": 2017,
    "pmid": "28493859",
    "doi": "10.15585/mmwr.mm6618a6",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Cholera in travellers: a systematic review",
    "j": "J Travel Med",
    "y": 2019,
    "pmid": "31804684",
    "doi": "10.1093/jtm/taz085",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "septic-arthritis": [
   {
    "t": "Executive summary: Guidelines for the diagnosis and treatment of septic arthritis in adults and children, developed by the GEIO (SEIMC), SEIP and SECOT",
    "j": "Enferm Infecc Microbiol Clin (Engl Ed)",
    "y": 2024,
    "pmid": "37919201",
    "doi": "10.1016/j.eimce.2023.07.007",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Native Joint Septic Arthritis",
    "j": "Infect Dis Clin North Am",
    "y": 2025,
    "pmid": "40592634",
    "doi": "10.1016/j.idc.2025.05.001",
    "kind": "Review",
    "tier": 2
   }
  ],
  "tb-meningitis": [
   {
    "t": "A clinical practice guideline for tuberculous meningitis",
    "j": "Lancet Infect Dis",
    "y": 2026,
    "pmid": "40840485",
    "doi": "10.1016/S1473-3099(25)00364-0",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Hyponatremia in tuberculous meningitis: A systematic review and meta-analysis",
    "j": "Indian J Tuberc",
    "y": 2021,
    "pmid": "34752323",
    "doi": "10.1016/j.ijtb.2021.06.004",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hypercalcemic-crisis": [
   {
    "t": "Treatment of Hypercalcemia of Malignancy in Adults: An Endocrine Society Clinical Practice Guideline",
    "j": "J Clin Endocrinol Metab",
    "y": 2023,
    "pmid": "36545746",
    "doi": "10.1210/clinem/dgac621",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Treatment of hypercalcaemia of malignancy in adults",
    "j": "Clin Med (Lond)",
    "y": 2023,
    "pmid": "37775175",
    "doi": "10.7861/clinmed.2023-0227",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hypocalcemia": [
   {
    "t": "Diagnosis and management of hypoparathyroidism: recommendations of the working group of the Bone Section of the Hellenic Endocrine Society",
    "j": "Hormones (Athens)",
    "y": 2025,
    "pmid": "40576884",
    "doi": "10.1007/s42000-025-00693-9",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Hypoparathyroidism: Genetics and Diagnosis",
    "j": "J Bone Miner Res",
    "y": 2022,
    "pmid": "36375809",
    "doi": "10.1002/jbmr.4667",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "alcoholic-ketoacidosis": [
   {
    "t": "Alcoholic Ketoacidosis: Etiologies, Evaluation, and Management",
    "j": "J Emerg Med",
    "y": 2021,
    "pmid": "34711442",
    "doi": "10.1016/j.jemermed.2021.09.007",
    "kind": "Review",
    "tier": 2
   }
  ],
  "beta-blocker-overdose": [
   {
    "t": "Treatment for beta-blocker poisoning: a systematic review",
    "j": "Clin Toxicol (Phila)",
    "y": 2020,
    "pmid": "32310006",
    "doi": "10.1080/15563650.2020.1752918",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "A Review of Beta-Blocker Toxicity and Management Strategies",
    "j": "Sr Care Pharm",
    "y": 2020,
    "pmid": "32718390",
    "doi": "10.4140/TCP.n.2020.345",
    "kind": "Review",
    "tier": 2
   }
  ],
  "digoxin-toxicity": [
   {
    "t": "Expert Consensus on the Diagnosis and Management of Digoxin Toxicity",
    "j": "Am J Med",
    "y": 2025,
    "pmid": "39265879",
    "doi": "10.1016/j.amjmed.2024.08.018",
    "kind": "Consensus statement",
    "tier": 1
   },
   {
    "t": "The sodium pump and digitalis drugs: Dogmas and fallacies",
    "j": "Pharmacol Res Perspect",
    "y": 2019,
    "pmid": "31360524",
    "doi": "10.1002/prp2.505",
    "kind": "Review",
    "tier": 2
   }
  ],
  "iron-overdose": [
   {
    "t": "Parenteral iron overdose: a scoping review",
    "j": "Clin Toxicol (Phila)",
    "y": 2026,
    "pmid": "42708798",
    "doi": "10.1080/15563650.2026.2727916",
    "kind": "Review",
    "tier": 2
   }
  ],
  "ethylene-glycol": [
   {
    "t": "Kidney outcomes after methanol and ethylene glycol poisoning: a systematic review and meta-analysis",
    "j": "Clin Toxicol (Phila)",
    "y": 2023,
    "pmid": "37293897",
    "doi": "10.1080/15563650.2023.2200547",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Extracorporeal treatment for ethylene glycol poisoning: systematic review and recommendations from the EXTRIP workgroup",
    "j": "Crit Care",
    "y": 2023,
    "pmid": "36765419",
    "doi": "10.1186/s13054-022-04227-2",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "anticholinergic-toxicity": [
   {
    "t": "Anticholinergic Drug Burden and Delirium: A Systematic Review",
    "j": "J Am Med Dir Assoc",
    "y": 2021,
    "pmid": "32703688",
    "doi": "10.1016/j.jamda.2020.04.019",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Anticholinergic Drugs in Geriatric Psychopharmacology",
    "j": "Front Neurosci",
    "y": 2019,
    "pmid": "31866817",
    "doi": "10.3389/fnins.2019.01309",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cocaine-toxicity": [
   {
    "t": "Cocaine, cardiomyopathy, and heart failure: a systematic review and meta-analysis",
    "j": "Sci Rep",
    "y": 2020,
    "pmid": "33188223",
    "doi": "10.1038/s41598-020-76273-1",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Cocaine: An Updated Overview on Chemistry, Detection, Biokinetics, and Pharmacotoxicological Aspects including Abuse Pattern",
    "j": "Toxins (Basel)",
    "y": 2022,
    "pmid": "35448887",
    "doi": "10.3390/toxins14040278",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cyanide-poisoning": [
   {
    "t": "Redirecting Intermediary Metabolism to Counteract Cyanide Poisoning",
    "j": "FASEB J",
    "y": 2025,
    "pmid": "40497726",
    "doi": "10.1096/fj.202400230RR",
    "kind": "Review",
    "tier": 2
   }
  ],
  "snakebite": [
   {
    "t": "Snakebite envenoming: A systematic review and meta-analysis of global morbidity and mortality",
    "j": "PLoS Negl Trop Dis",
    "y": 2024,
    "pmid": "38574167",
    "doi": "10.1371/journal.pntd.0012080",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Snakebite-Associated Infections: A Systematic Review and Meta-Analysis",
    "j": "Am J Trop Med Hyg",
    "y": 2024,
    "pmid": "38507793",
    "doi": "10.4269/ajtmh.23-0278",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "methemoglobinemia": [
   {
    "t": "Acquired methemoglobinemia: A systematic review of reported cases",
    "j": "Transfus Apher Sci",
    "y": 2022,
    "pmid": "34740513",
    "doi": "10.1016/j.transci.2021.103299",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Food-induced methemoglobinemia: A systematic review",
    "j": "J Food Sci",
    "y": 2022,
    "pmid": "35397145",
    "doi": "10.1111/1750-3841.16090",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "malignant-hyperthermia": [
   {
    "t": "JSA guideline for management of malignant hyperthermia in 2025",
    "j": "J Anesth",
    "y": 2026,
    "pmid": "41504952",
    "doi": "10.1007/s00540-025-03647-y",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Succinylcholine Use and Dantrolene Availability for Malignant Hyperthermia Treatment: Database Analyses and Systematic Review",
    "j": "Anesthesiology",
    "y": 2019,
    "pmid": "30550426",
    "doi": "10.1097/ALN.0000000000002490",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hape": [
   {
    "t": "Wilderness Medical Society Clinical Practice Guidelines for the Prevention and Treatment of Acute Altitude Illness: 2019 Update",
    "j": "Wilderness Environ Med",
    "y": 2019,
    "pmid": "31248818",
    "doi": "10.1016/j.wem.2019.04.006",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Interventions for preventing high altitude illness: Part 3. Miscellaneous and non-pharmacological interventions",
    "j": "Cochrane Database Syst Rev",
    "y": 2019,
    "pmid": "31012483",
    "doi": "10.1002/14651858.CD013315",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "drowning": [
   {
    "t": "Prevention of Drowning: Policy Statement",
    "j": "Pediatrics",
    "y": 2026,
    "pmid": "42144630",
    "doi": "10.1542/peds.2026-077410",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Treatment of the lung injury of drowning: a systematic review",
    "j": "Crit Care",
    "y": 2021,
    "pmid": "34281609",
    "doi": "10.1186/s13054-021-03687-2",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "ovarian-torsion": [
   {
    "t": "No. 341-Diagnosis and Management of Adnexal Torsion in Children, Adolescents, and Adults",
    "j": "J Obstet Gynaecol Can",
    "y": 2017,
    "pmid": "28241927",
    "doi": "10.1016/j.jogc.2016.10.001",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Computed Tomography Features of Adnexal Torsion: A Meta-Analysis",
    "j": "Acad Radiol",
    "y": 2022,
    "pmid": "33153866",
    "doi": "10.1016/j.acra.2020.09.025",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "uterine-rupture": [
   {
    "t": "Incidence of Recurrent Uterine Rupture: A Systematic Review and Meta-analysis",
    "j": "Obstet Gynecol",
    "y": 2023,
    "pmid": "37884008",
    "doi": "10.1097/AOG.0000000000005418",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Prevalence and determinants of uterine rupture in Ethiopia: a systematic review and meta-analysis",
    "j": "Sci Rep",
    "y": 2020,
    "pmid": "33077758",
    "doi": "10.1038/s41598-020-74477-z",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "cord-prolapse": [
   {
    "t": "Umbilical cord prolapse: revisiting its definition and management",
    "j": "Am J Obstet Gynecol",
    "y": 2021,
    "pmid": "34181893",
    "doi": "10.1016/j.ajog.2021.06.077",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Umbilical Cord Prolapse: A Review of the Literature",
    "j": "Obstet Gynecol Surv",
    "y": 2020,
    "pmid": "32856717",
    "doi": "10.1097/OGX.0000000000000818",
    "kind": "Review",
    "tier": 2
   }
  ],
  "placenta-previa": [
   {
    "t": "Guideline No. 402: Diagnosis and Management of Placenta Previa",
    "j": "J Obstet Gynaecol Can",
    "y": 2020,
    "pmid": "32591150",
    "doi": "10.1016/j.jogc.2019.07.019",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "The risk factors associated with placenta previa: An umbrella review",
    "j": "Placenta",
    "y": 2022,
    "pmid": "34768164",
    "doi": "10.1016/j.placenta.2021.10.009",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "peripartum-cardiomyopathy": [
   {
    "t": "Prolactin Inhibition in Peripartum Cardiomyopathy: Systematic Review and Meta-analysis",
    "j": "Curr Probl Cardiol",
    "y": 2023,
    "pmid": "36261102",
    "doi": "10.1016/j.cpcardiol.2022.101461",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Systematic review and meta-analysis of prolactin and iron deficiency in peripartum cardiomyopathy",
    "j": "Open Heart",
    "y": 2020,
    "pmid": "33060142",
    "doi": "10.1136/openhrt-2020-001430",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "priapism": [
   {
    "t": "The Diagnosis and Management of Recurrent Ischemic Priapism, Priapism in Sickle Cell Patients, and Non-Ischemic Priapism: An AUA/SMSNA Guideline",
    "j": "J Urol",
    "y": 2022,
    "pmid": "35536142",
    "doi": "10.1097/JU.0000000000002767",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Are We Overstating the Risk of Priapism With Oral Phosphodiesterase Type 5 Inhibitors?",
    "j": "J Sex Med",
    "y": 2020,
    "pmid": "32622767",
    "doi": "10.1016/j.jsxm.2020.05.019",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "croup": [
   {
    "t": "Glucocorticoids for croup in children",
    "j": "Cochrane Database Syst Rev",
    "y": 2023,
    "pmid": "36626194",
    "doi": "10.1002/14651858.CD001955.pub5",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Heliox for croup in children",
    "j": "Cochrane Database Syst Rev",
    "y": 2021,
    "pmid": "34397099",
    "doi": "10.1002/14651858.CD006822.pub6",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "bronchiolitis": [
   {
    "t": "Australasian Bronchiolitis Guideline: 2025 Update",
    "j": "J Paediatr Child Health",
    "y": 2025,
    "pmid": "40685806",
    "doi": "10.1111/jpc.70144",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "High-flow nasal cannula therapy for infants with bronchiolitis",
    "j": "Cochrane Database Syst Rev",
    "y": 2024,
    "pmid": "38506440",
    "doi": "10.1002/14651858.CD009609.pub3",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "pyloric-stenosis": [
   {
    "t": "Guidelines of the Italian Society of Videosurgery (SIVI) in Infancy for the minimally invasive treatment of Hypertrophic Pyloric Stenosis in neonates and infants",
    "j": "Pediatr Med Chir",
    "y": 2020,
    "pmid": "33140632",
    "doi": "10.4081/pmc.2020.243",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Open Versus Laparoscopic Pyloromyotomy for Pyloric Stenosis-A Systematic Review and Meta-Analysis",
    "j": "J Surg Res",
    "y": 2022,
    "pmid": "35104694",
    "doi": "10.1016/j.jss.2021.12.042",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hus": [
   {
    "t": "Interventions for preventing diarrhoea-associated haemolytic uraemic syndrome",
    "j": "Cochrane Database Syst Rev",
    "y": 2025,
    "pmid": "40277027",
    "doi": "10.1002/14651858.CD012997.pub3",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Haemolytic uraemic syndrome",
    "j": "Lancet",
    "y": 2022,
    "pmid": "36272423",
    "doi": "10.1016/S0140-6736(22)01202-8",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cah-crisis": [
   {
    "t": "Congenital Adrenal Hyperplasia Due to Steroid 21-Hydroxylase Deficiency: An Endocrine Society Clinical Practice Guideline",
    "j": "J Clin Endocrinol Metab",
    "y": 2018,
    "pmid": "30272171",
    "doi": "10.1210/jc.2018-01865",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Glucocorticoid replacement regimens for treating congenital adrenal hyperplasia",
    "j": "Cochrane Database Syst Rev",
    "y": 2020,
    "pmid": "32190901",
    "doi": "10.1002/14651858.CD012517.pub2",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "apl-dic": [
   {
    "t": "JSH practical guidelines for hematological malignancies, 2023: leukemia-2-acute promyelocytic leukemia (APL)",
    "j": "Int J Hematol",
    "y": 2024,
    "pmid": "38630356",
    "doi": "10.1007/s12185-024-03749-5",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Arsenic Trioxide for Treating Acute Promyelocytic Leukaemia: An Evidence Review Group Perspective of a NICE Single Technology Appraisal",
    "j": "Pharmacoeconomics",
    "y": 2019,
    "pmid": "30426463",
    "doi": "10.1007/s40273-018-0738-y",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "leukostasis": [
   {
    "t": "Leukapheresis for the management of hyperleukocytosis in acute myeloid leukemia-A systematic review and meta-analysis",
    "j": "Transfusion",
    "y": 2020,
    "pmid": "32776542",
    "doi": "10.1111/trf.15994",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Comparison of early mortality between leukapheresis and non-leukapheresis in adult acute myeloid leukemia patients with hyperleukocytosis: a systematic review and meta-analysis",
    "j": "Hematology",
    "y": 2022,
    "pmid": "35068391",
    "doi": "10.1080/16078454.2021.2024939",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "svc-syndrome": [
   {
    "t": "ACR Appropriateness Criteria® Thoracic Venous Occlusions-Suspected Superior Vena Cava Syndrome",
    "j": "J Am Coll Radiol",
    "y": 2026,
    "pmid": "41485866",
    "doi": "10.1016/j.jacr.2025.10.029",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Endovascular Stenting in Superior Vena Cava Syndrome: A Systematic Review and Meta-analysis",
    "j": "Cardiovasc Intervent Radiol",
    "y": 2022,
    "pmid": "35821122",
    "doi": "10.1007/s00270-022-03178-z",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "hit": [
   {
    "t": "Management of anticoagulation in patients with heparin-induced thrombocytopenia requiring cardiac surgery with cardiopulmonary bypass: guidance from the ISTH SSC on Perioperative and Critical Care Haemostasis and Thrombosis",
    "j": "J Thromb Haemost",
    "y": 2026,
    "pmid": "42248416",
    "doi": "10.1016/j.jtha.2026.05.029",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Management of heparin-induced thrombocytopenia: systematic reviews and meta-analyses",
    "j": "Blood Adv",
    "y": 2020,
    "pmid": "33095876",
    "doi": "10.1182/bloodadvances.2020002963",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "transfusion-reaction": [],
  "splenic-sequestration": [],
  "hace": [
   {
    "t": "The 2018 Lake Louise Acute Mountain Sickness Score",
    "j": "High Alt Med Biol",
    "y": 2018,
    "pmid": "29583031",
    "doi": "10.1089/ham.2017.0164",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Progress in the Treatment of High Altitude Cerebral Edema: Targeting REDOX Homeostasis",
    "j": "J Inflamm Res",
    "y": 2023,
    "pmid": "37383357",
    "doi": "10.2147/JIR.S415695",
    "kind": "Review",
    "tier": 2
   }
  ],
  "decompression-sickness": [
   {
    "t": "Hyperbaric treatment for decompression sickness: current recommendations",
    "j": "Undersea Hyperb Med",
    "y": 2019,
    "pmid": "31683368",
    "doi": "",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Decompression Sickness and Arterial Gas Embolism",
    "j": "N Engl J Med",
    "y": 2022,
    "pmid": "35353963",
    "doi": "10.1056/NEJMra2116554",
    "kind": "Review",
    "tier": 2
   }
  ],
  "major-burns": [
   {
    "t": "American Burn Association Clinical Practice Guidelines on Burn Shock Resuscitation",
    "j": "J Burn Care Res",
    "y": 2024,
    "pmid": "38051821",
    "doi": "10.1093/jbcr/irad125",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Pathophysiology of Severe Burn Injuries: New Therapeutic Opportunities From a Systems Perspective",
    "j": "J Burn Care Res",
    "y": 2024,
    "pmid": "38517382",
    "doi": "10.1093/jbcr/irae049",
    "kind": "Review",
    "tier": 2
   }
  ],
  "metformin-lactic-acidosis": [
   {
    "t": "Metformin-associated lactic acidosis: A mini review of pathophysiology, diagnosis and management in critically ill patients",
    "j": "World J Diabetes",
    "y": 2024,
    "pmid": "38983827",
    "doi": "10.4239/wjd.v15.i6.1178",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Metformin-associated lactic acidosis (MALA): Moving towards a new paradigm",
    "j": "Diabetes Obes Metab",
    "y": 2017,
    "pmid": "28417525",
    "doi": "10.1111/dom.12974",
    "kind": "Review",
    "tier": 2
   }
  ],
  "isoniazid-overdose": [
   {
    "t": "Extracorporeal treatments for isoniazid poisoning: Systematic review and recommendations from the EXTRIP workgroup",
    "j": "Pharmacotherapy",
    "y": 2021,
    "pmid": "33660266",
    "doi": "10.1002/phar.2519",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "amatoxin-mushroom": [
   {
    "t": "Mushroom Poisoning",
    "j": "Dtsch Arztebl Int",
    "y": 2020,
    "pmid": "33559585",
    "doi": "10.3238/arztebl.2020.0701",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Amanita Mushroom Poisoning",
    "j": "",
    "y": 2006,
    "pmid": "30372000",
    "doi": "",
    "kind": "Review",
    "tier": 2
   }
  ],
  "local-anesthetic-toxicity": [
   {
    "t": "The American Society of Regional Anesthesia and Pain Medicine Checklist for Managing Local Anesthetic Systemic Toxicity: 2017 Version",
    "j": "Reg Anesth Pain Med",
    "y": 2018,
    "pmid": "29356775",
    "doi": "10.1097/AAP.0000000000000726",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Local anesthetic systemic toxicity: A narrative review for emergency clinicians",
    "j": "Am J Emerg Med",
    "y": 2022,
    "pmid": "35777259",
    "doi": "10.1016/j.ajem.2022.06.017",
    "kind": "Review",
    "tier": 2
   }
  ],
  "button-battery": [
   {
    "t": "Clinical guideline for retained button batteries",
    "j": "Arch Dis Child",
    "y": 2021,
    "pmid": "32041734",
    "doi": "10.1136/archdischild-2019-318354",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Diagnosis, Management, and Prevention of Button Battery Ingestion in Childhood: A European Society for Paediatric Gastroenterology Hepatology and Nutrition Position Paper",
    "j": "J Pediatr Gastroenterol Nutr",
    "y": 2021,
    "pmid": "33555169",
    "doi": "10.1097/MPG.0000000000003048",
    "kind": "Review",
    "tier": 2
   }
  ],
  "euglycemic-dka": [
   {
    "t": "Euglycemic diabetic ketoacidosis in the era of SGLT-2 inhibitors",
    "j": "BMJ Open Diabetes Res Care",
    "y": 2023,
    "pmid": "37797963",
    "doi": "10.1136/bmjdrc-2023-003666",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Euglycemic diabetic ketoacidosis: Etiologies, evaluation, and management",
    "j": "Am J Emerg Med",
    "y": 2021,
    "pmid": "33626481",
    "doi": "10.1016/j.ajem.2021.02.015",
    "kind": "Review",
    "tier": 2
   }
  ],
  "pituitary-apoplexy": [
   {
    "t": "Pituitary Apoplexy: An Updated Review",
    "j": "J Clin Med",
    "y": 2024,
    "pmid": "38731037",
    "doi": "10.3390/jcm13092508",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Pituitary Apoplexy",
    "j": "Neurosurg Clin N Am",
    "y": 2019,
    "pmid": "31471052",
    "doi": "10.1016/j.nec.2019.06.001",
    "kind": "Review",
    "tier": 2
   }
  ],
  "pres": [
   {
    "t": "Posterior reversible encephalopathy syndrome: evolving insights in diagnosis, management, and outcomes",
    "j": "Lancet Neurol",
    "y": 2025,
    "pmid": "40818477",
    "doi": "10.1016/S1474-4422(25)00232-7",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Posterior reversible encephalopathy syndrome (PRES): diagnosis and management",
    "j": "Pract Neurol",
    "y": 2022,
    "pmid": "35046115",
    "doi": "10.1136/practneurol-2021-003194",
    "kind": "Review",
    "tier": 2
   }
  ],
  "fat-embolism": [
   {
    "t": "Fat embolism syndrome after trauma: What you need to know",
    "j": "J Trauma Acute Care Surg",
    "y": 2024,
    "pmid": "39213184",
    "doi": "10.1097/TA.0000000000004434",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Fat Embolism and Fat Embolism Syndrome",
    "j": "J Am Acad Orthop Surg",
    "y": 2019,
    "pmid": "30958807",
    "doi": "10.5435/JAAOS-D-17-00571",
    "kind": "Review",
    "tier": 2
   }
  ],
  "alveolar-hemorrhage": [
   {
    "t": "Anti-Glomerular Basement Membrane Disease",
    "j": "Clin J Am Soc Nephrol",
    "y": 2017,
    "pmid": "28515156",
    "doi": "10.2215/CJN.01380217",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Diffuse Alveolar Hemorrhage",
    "j": "Semin Respir Crit Care Med",
    "y": 2026,
    "pmid": "41130281",
    "doi": "10.1055/a-2725-7274",
    "kind": "Review",
    "tier": 2
   }
  ],
  "empyema": [
   {
    "t": "Evidence-Based Guideline on Prioritized Issues for the Management of Empyema Thoracis in Children",
    "j": "Indian Pediatr",
    "y": 2026,
    "pmid": "42804063",
    "doi": "10.1007/s13312-026-00439-9",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Parapneumonic Effusion and Empyema",
    "j": "Clin Chest Med",
    "y": 2021,
    "pmid": "34774171",
    "doi": "10.1016/j.ccm.2021.08.001",
    "kind": "Review",
    "tier": 2
   }
  ],
  "wpw-af": [
   {
    "t": "PACES/HRS expert consensus statement on the management of the asymptomatic young patient with a Wolff-Parkinson-White (WPW, ventricular preexcitation) electrocardiographic pattern: developed in partnership between the Pediatric and Congenital Electrophysiology Society (PACES) and the Heart Rhythm Society (HRS). Endorsed by the governing bodies of PACES, HRS, the American College of Cardiology Foundation (ACCF), the American Heart Association (AHA), the American Academy of Pediatrics (AAP), and the Canadian Heart Rhythm Society (CHRS)",
    "j": "Heart Rhythm",
    "y": 2012,
    "pmid": "22579340",
    "doi": "10.1016/j.hrthm.2012.03.050",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Wolff-Parkinson-White syndrome: Diagnostic and management strategies",
    "j": "Cleve Clin J Med",
    "y": 2025,
    "pmid": "39900448",
    "doi": "10.3949/ccjm.92a.24059",
    "kind": "Review",
    "tier": 2
   }
  ],
  "air-embolism": [
   {
    "t": "Hyperbaric Treatment of Air or Gas Embolism: Current Recommendations",
    "j": "Undersea Hyperb Med",
    "y": 2025,
    "pmid": "40249721",
    "doi": "",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Air embolism: diagnosis and management",
    "j": "Future Cardiol",
    "y": 2017,
    "pmid": "28644058",
    "doi": "10.2217/fca-2017-0015",
    "kind": "Review",
    "tier": 2
   }
  ],
  "itp-bleed": [
   {
    "t": "American Society of Hematology 2026 guidelines for immune thrombocytopenia: initial and second-line therapy for adults with primary ITP",
    "j": "Blood Adv",
    "y": 2026,
    "pmid": "42617047",
    "doi": "10.1182/bloodadvances.2026021269",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Pediatric Immune Thrombocytopenia",
    "j": "Adv Pediatr",
    "y": 2024,
    "pmid": "38944486",
    "doi": "10.1016/j.yapd.2024.02.007",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hlh": [
   {
    "t": "Diagnosis and investigation of suspected haemophagocytic lymphohistiocytosis in adults: 2023 Hyperinflammation and HLH Across Speciality Collaboration (HiHASC) consensus guideline",
    "j": "Lancet Rheumatol",
    "y": 2024,
    "pmid": "38258680",
    "doi": "10.1016/S2665-9913(23)00273-4",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Hemophagocytic Lymphohistiocytosis",
    "j": "N Engl J Med",
    "y": 2025,
    "pmid": "39908433",
    "doi": "10.1056/NEJMra2314005",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hyperviscosity": [
   {
    "t": "Hyperviscosity Syndrome: An Oncologic Emergency",
    "j": "Emerg Med Clin North Am",
    "y": 2025,
    "pmid": "40610061",
    "doi": "10.1016/j.emc.2025.03.001",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Hyperviscosity Syndrome in Paraprotein Secreting Conditions Including Waldenstrom Macroglobulinemia",
    "j": "Front Oncol",
    "y": 2020,
    "pmid": "32509586",
    "doi": "10.3389/fonc.2020.00815",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hemophilia-bleed": [
   {
    "t": "Haemophilia",
    "j": "Lancet",
    "y": 2025,
    "pmid": "40023652",
    "doi": "10.1016/S0140-6736(24)02139-1",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Haemophilia",
    "j": "Nat Rev Dis Primers",
    "y": 2021,
    "pmid": "34168126",
    "doi": "10.1038/s41572-021-00278-x",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hepatic-encephalopathy": [
   {
    "t": "ACG Clinical Guideline: Hepatic Encephalopathy",
    "j": "Am J Gastroenterol",
    "y": 2026,
    "pmid": "41773757",
    "doi": "10.14309/ajg.0000000000003899",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Diagnosis and Management of Hepatic Encephalopathy",
    "j": "Clin Liver Dis",
    "y": 2021,
    "pmid": "33838857",
    "doi": "10.1016/j.cld.2021.01.008",
    "kind": "Review",
    "tier": 2
   }
  ],
  "caustic-ingestion": [
   {
    "t": "Caustic ingestion",
    "j": "Lancet",
    "y": 2017,
    "pmid": "28045663",
    "doi": "10.1016/S0140-6736(16)30313-0",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Early management of acute caustic ingestion in pediatrics",
    "j": "J Pediatr Gastroenterol Nutr",
    "y": 2025,
    "pmid": "39887462",
    "doi": "10.1002/jpn3.12440",
    "kind": "Review",
    "tier": 2
   }
  ],
  "abdominal-compartment": [
   {
    "t": "Intra-abdominal hypertension and the abdominal compartment syndrome: updated consensus definitions and clinical practice guidelines from the World Society of the Abdominal Compartment Syndrome",
    "j": "Intensive Care Med",
    "y": 2013,
    "pmid": "23673399",
    "doi": "10.1007/s00134-013-2906-z",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Intra-abdominal hypertension and abdominal compartment syndrome",
    "j": "Curr Opin Crit Care",
    "y": 2022,
    "pmid": "36194128",
    "doi": "10.1097/MCC.0000000000000991",
    "kind": "Review",
    "tier": 2
   }
  ],
  "botulism": [
   {
    "t": "Clinical Guidelines for Diagnosis and Treatment of Botulism, 2021",
    "j": "MMWR Recomm Rep",
    "y": 2021,
    "pmid": "33956777",
    "doi": "10.15585/mmwr.rr7002a1",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Botulism Antitoxin",
    "j": "",
    "y": 2006,
    "pmid": "39836859",
    "doi": "",
    "kind": "Review",
    "tier": 2
   }
  ],
  "rmsf": [
   {
    "t": "Diagnosis and Management of Tickborne Rickettsial Diseases: Rocky Mountain Spotted Fever and Other Spotted Fever Group Rickettsioses, Ehrlichioses, and Anaplasmosis - United States",
    "j": "MMWR Recomm Rep",
    "y": 2016,
    "pmid": "27172113",
    "doi": "10.15585/mmwr.rr6502a1",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Rocky Mountain Spotted Fever",
    "j": "Workplace Health Saf",
    "y": 2017,
    "pmid": "28055518",
    "doi": "10.1177/2165079916683711",
    "kind": "Review",
    "tier": 2
   }
  ],
  "leptospirosis": [
   {
    "t": "Leptospirosis",
    "j": "Nat Rev Dis Primers",
    "y": 2025,
    "pmid": "40316520",
    "doi": "10.1038/s41572-025-00614-5",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Leptospirosis: clinical aspects",
    "j": "Clin Med (Lond)",
    "y": 2022,
    "pmid": "35078790",
    "doi": "10.7861/clinmed.2021-0784",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cryptococcal-meningitis": [
   {
    "t": "Cryptococcal meningitis",
    "j": "Nat Rev Dis Primers",
    "y": 2023,
    "pmid": "37945681",
    "doi": "10.1038/s41572-023-00472-z",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Diagnosis and management of cryptococcal meningitis in HIV-infected adults",
    "j": "Clin Microbiol Rev",
    "y": 2023,
    "pmid": "38014977",
    "doi": "10.1128/cmr.00156-22",
    "kind": "Review",
    "tier": 2
   }
  ],
  "diphtheria": [
   {
    "t": "Diphtheria",
    "j": "Nat Rev Dis Primers",
    "y": 2019,
    "pmid": "31804499",
    "doi": "10.1038/s41572-019-0131-y",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Clinical and Epidemiological Aspects of Diphtheria: A Systematic Review and Pooled Analysis",
    "j": "Clin Infect Dis",
    "y": 2020,
    "pmid": "31425581",
    "doi": "10.1093/cid/ciz808",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "uterine-inversion": [
   {
    "t": "Uterine Inversion: A Review of a Life-Threatening Obstetrical Emergency",
    "j": "Obstet Gynecol Surv",
    "y": 2018,
    "pmid": "30062382",
    "doi": "10.1097/OGX.0000000000000580",
    "kind": "Review",
    "tier": 2
   }
  ],
  "ohss": [
   {
    "t": "Management of moderate and severe ovarian hyperstimulation syndrome: a Canadian Fertility and Andrology Society clinical practice guideline",
    "j": "Reprod Biomed Online",
    "y": 2026,
    "pmid": "41996998",
    "doi": "10.1016/j.rbmo.2026.105541",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "The Ovarian Hyperstimulation Syndrome",
    "j": "Vitam Horm",
    "y": 2018,
    "pmid": "29544639",
    "doi": "10.1016/bs.vh.2018.01.018",
    "kind": "Review",
    "tier": 2
   }
  ],
  "septic-abortion": [],
  "shoulder-dystocia": [
   {
    "t": "Shoulder Dystocia. Guideline of the DGGG, OEGGG and SGGG (S2k-Level, AWMF Registry No. 015/098, 10/2024)",
    "j": "Z Geburtshilfe Neonatol",
    "y": 2025,
    "pmid": "40494572",
    "doi": "10.1055/a-2588-4890",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Shoulder Dystocia: A Comprehensive Literature Review on Diagnosis, Prevention, Complications, Prognosis, and Management",
    "j": "J Pers Med",
    "y": 2024,
    "pmid": "38929807",
    "doi": "10.3390/jpm14060586",
    "kind": "Review",
    "tier": 2
   }
  ],
  "tet-spell": [
   {
    "t": "Executive Summary for The Society of Thoracic Surgeons (STS)/World Society for Pediatric and Congenital Heart Surgery (WSPCHS)/European Congenital Heart Surgeons Association (ECHSA) 2026 (1) Clinical Practice Guidelines on Indications and Timing of Pulmonary Valve Replacement in Repaired Tetralogy of Fallot; (2) Expert Consensus Document on Timing, Indications, and Options for Pulmonary Valve Replacement in Children With Repaired Tetralogy of Fallot; and (3) Expert Opinion on the Role of Exercise Testing in Determining Optimal Timing of Pulmonary Valve Replacement in Tetralogy of Fallot",
    "j": "Ann Thorac Surg",
    "y": 2026,
    "pmid": "42617965",
    "doi": "10.1016/j.athoracsur.2026.08.002",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "A Review of Tetralogy of Fallot and Postoperative Management",
    "j": "Crit Care Nurs Clin North Am",
    "y": 2019,
    "pmid": "31351553",
    "doi": "10.1016/j.cnc.2019.05.003",
    "kind": "Review",
    "tier": 2
   }
  ],
  "urea-cycle-crisis": [
   {
    "t": "Hyperammonemia in Inherited Metabolic Diseases",
    "j": "Cell Mol Neurobiol",
    "y": 2022,
    "pmid": "34665389",
    "doi": "10.1007/s10571-021-01156-6",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Consensus guidelines for management of hyperammonaemia in paediatric patients receiving continuous kidney replacement therapy",
    "j": "Nat Rev Nephrol",
    "y": 2020,
    "pmid": "32269302",
    "doi": "10.1038/s41581-020-0267-8",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hirschsprung-enterocolitis": [
   {
    "t": "Updated European Reference Network for rare Inherited and Congenital Digestive and Gastrointestinal Anomalies guidelines for the management of rectosigmoid Hirschsprung's disease 2025",
    "j": "J Pediatr Gastroenterol Nutr",
    "y": 2026,
    "pmid": "42057764",
    "doi": "10.1002/jpn3.70442",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Hirschsprung disease",
    "j": "Nat Rev Dis Primers",
    "y": 2023,
    "pmid": "37828049",
    "doi": "10.1038/s41572-023-00465-y",
    "kind": "Review",
    "tier": 2
   }
  ],
  "retropharyngeal-abscess": [
   {
    "t": "The assessment and management of deep neck space infections in adults: A systematic review and qualitative evidence synthesis",
    "j": "Clin Otolaryngol",
    "y": 2023,
    "pmid": "37147934",
    "doi": "10.1111/coa.14064",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Paediatric Deep Neck Infection-The Risk of Needing Intensive Care",
    "j": "Children (Basel)",
    "y": 2022,
    "pmid": "35883963",
    "doi": "10.3390/children9070979",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cervical-artery-dissection": [
   {
    "t": "Treatment and Outcomes of Cervical Artery Dissection in Adults: A Scientific Statement From the American Heart Association",
    "j": "Stroke",
    "y": 2024,
    "pmid": "38299330",
    "doi": "10.1161/STR.0000000000000457",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "A review of carotid and vertebral artery dissection",
    "j": "Br J Hosp Med (Lond)",
    "y": 2022,
    "pmid": "35506728",
    "doi": "10.12968/hmed.2021.0421",
    "kind": "Review",
    "tier": 2
   }
  ],
  "neurogenic-shock": [
   {
    "t": "The management of traumatic spinal cord injury",
    "j": "Injury",
    "y": 2023,
    "pmid": "36797115",
    "doi": "10.1016/j.injury.2023.01.050",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Traumatic spinal cord injury",
    "j": "Nat Rev Dis Primers",
    "y": 2017,
    "pmid": "28447605",
    "doi": "10.1038/nrdp.2017.18",
    "kind": "Review",
    "tier": 2
   }
  ],
  "refeeding-syndrome": [
   {
    "t": "The Australasian Society of Parenteral and Enteral Nutrition: Consensus statements on refeeding syndrome",
    "j": "Nutr Diet",
    "y": 2025,
    "pmid": "40090863",
    "doi": "10.1111/1747-0080.70003",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "ASPEN Consensus Recommendations for Refeeding Syndrome",
    "j": "Nutr Clin Pract",
    "y": 2020,
    "pmid": "32115791",
    "doi": "10.1002/ncp.10474",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hypokalemic-paralysis": [
   {
    "t": "A Literature Review on Thyrotoxic Periodic Paralysis",
    "j": "Cureus",
    "y": 2020,
    "pmid": "33005526",
    "doi": "10.7759/cureus.10108",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Thyrotoxic Hypokalemic Periodic Paralysis: Pathophysiological Mechanisms",
    "j": "Endocrinol Metab (Seoul)",
    "y": 2025,
    "pmid": "41376301",
    "doi": "10.3803/EnM.2025.2554",
    "kind": "Review",
    "tier": 2
   }
  ],
  "lithium-toxicity": [
   {
    "t": "Lithium Poisoning",
    "j": "J Intensive Care Med",
    "y": 2017,
    "pmid": "27516079",
    "doi": "10.1177/0885066616651582",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Lithium poisoning and renal replacement therapy: pathophysiology and current clinical recommendations",
    "j": "Int Urol Nephrol",
    "y": 2023,
    "pmid": "36940005",
    "doi": "10.1007/s11255-023-03558-5",
    "kind": "Review",
    "tier": 2
   }
  ],
  "crush-syndrome": [
   {
    "t": "Management of Crush Syndrome Under Prolonged Field Care",
    "j": "J Spec Oper Med",
    "y": 2016,
    "pmid": "27734449",
    "doi": "10.55460/AW4P-UO9F",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Crush injury and syndrome: A review for emergency clinicians",
    "j": "Am J Emerg Med",
    "y": 2023,
    "pmid": "37163784",
    "doi": "10.1016/j.ajem.2023.04.029",
    "kind": "Review",
    "tier": 2
   }
  ],
  "electrical-injury": [
   {
    "t": "Neurological and neurourological complications of electrical injuries",
    "j": "Neurol Neurochir Pol",
    "y": 2021,
    "pmid": "33026644",
    "doi": "10.5603/JNNS.a2020.0076",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Electrical injuries in the emergency department: an evidence-based review",
    "j": "Emerg Med Pract",
    "y": 2018,
    "pmid": "30358379",
    "doi": "",
    "kind": "Review",
    "tier": 2
   }
  ],
  "smoke-inhalation": [
   {
    "t": "Empiric management of cyanide toxicity associated with smoke inhalation",
    "j": "Prehosp Disaster Med",
    "y": 2011,
    "pmid": "22336184",
    "doi": "10.1017/S1049023X11006625",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Inhalation Injury in the Burned Patient",
    "j": "Ann Plast Surg",
    "y": 2018,
    "pmid": "29461292",
    "doi": "10.1097/SAP.0000000000001377",
    "kind": "Review",
    "tier": 2
   }
  ],
  "aspiration-pneumonitis": [
   {
    "t": "Aspiration pneumonia guidelines - Société de Pathologie Infectieuse de Langue Française 2025",
    "j": "Infect Dis Now",
    "y": 2025,
    "pmid": "40324635",
    "doi": "10.1016/j.idnow.2025.105081",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Epidemiology and Pathogenesis of Aspiration Pneumonia",
    "j": "Semin Respir Crit Care Med",
    "y": 2024,
    "pmid": "39612934",
    "doi": "10.1055/s-0044-1793907",
    "kind": "Review",
    "tier": 2
   }
  ],
  "massive-hemothorax": [
   {
    "t": "Management of simple and retained hemothorax: A practice management guideline from the Eastern Association for the Surgery of Trauma",
    "j": "Am J Surg",
    "y": 2021,
    "pmid": "33487403",
    "doi": "10.1016/j.amjsurg.2020.11.032",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Traumatic pneumothorax and hemothorax: What you need to know",
    "j": "J Trauma Acute Care Surg",
    "y": 2026,
    "pmid": "40604368",
    "doi": "10.1097/TA.0000000000004692",
    "kind": "Review",
    "tier": 2
   }
  ],
  "blocked-tracheostomy": [
   {
    "t": "AARC Clinical Practice Guideline: Management of Adult Patients with Tracheostomy in the Acute Care Setting",
    "j": "Respir Care",
    "y": 2021,
    "pmid": "32962998",
    "doi": "10.4187/respcare.08206",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Tracheostomy Emergencies",
    "j": "Emerg Med Clin North Am",
    "y": 2019,
    "pmid": "30454773",
    "doi": "10.1016/j.emc.2018.09.010",
    "kind": "Review",
    "tier": 2
   }
  ],
  "aortic-stenosis-crisis": [
   {
    "t": "Management of aortic stenosis and chronic heart failure: A clinical consensus statement of the Heart Failure Association (HFA) and the European Association of Percutaneous Cardiovascular Interventions (EAPCI) of the ESC",
    "j": "Eur J Heart Fail",
    "y": 2025,
    "pmid": "40948025",
    "doi": "10.1002/ejhf.70023",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Calcific Aortic Stenosis: A Review",
    "j": "JAMA",
    "y": 2024,
    "pmid": "39527048",
    "doi": "10.1001/jama.2024.16477",
    "kind": "Review",
    "tier": 2
   }
  ],
  "prosthetic-valve-thrombosis": [
   {
    "t": "Recommendations for the management of prosthetic valve thrombosis",
    "j": "J Heart Valve Dis",
    "y": 2005,
    "pmid": "16245493",
    "doi": "",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Management of Mechanical Prosthetic Heart Valve Thrombosis: JACC Review Topic of the Week",
    "j": "J Am Coll Cardiol",
    "y": 2023,
    "pmid": "37225366",
    "doi": "10.1016/j.jacc.2023.03.412",
    "kind": "Review",
    "tier": 2
   }
  ],
  "transverse-myelitis": [
   {
    "t": "Evidence-based guideline: clinical evaluation and treatment of transverse myelitis: report of the Therapeutics and Technology Assessment Subcommittee of the American Academy of Neurology",
    "j": "Neurology",
    "y": 2011,
    "pmid": "22156988",
    "doi": "10.1212/WNL.0b013e31823dc535",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Transverse myelitis in children and adults",
    "j": "Handb Clin Neurol",
    "y": 2023,
    "pmid": "37620065",
    "doi": "10.1016/B978-0-323-98817-9.00020-X",
    "kind": "Review",
    "tier": 2
   }
  ],
  "nmda-encephalitis": [
   {
    "t": "Anti-NMDAR Encephalitis: Multidisciplinary Development of a Clinical Practice Guideline",
    "j": "Hosp Pediatr",
    "y": 2021,
    "pmid": "34642216",
    "doi": "10.1542/hpeds.2021-005882",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Autoimmune encephalitis: proposed best practice recommendations for diagnosis and acute management",
    "j": "J Neurol Neurosurg Psychiatry",
    "y": 2021,
    "pmid": "33649022",
    "doi": "10.1136/jnnp-2020-325300",
    "kind": "Review",
    "tier": 2
   }
  ],
  "fulminant-iih": [
   {
    "t": "European headache federation guideline on idiopathic intracranial hypertension",
    "j": "J Headache Pain",
    "y": 2018,
    "pmid": "30298346",
    "doi": "10.1186/s10194-018-0919-2",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Idiopathic intracranial hypertension: Pathophysiology, diagnosis and management",
    "j": "J Clin Neurosci",
    "y": 2022,
    "pmid": "34929642",
    "doi": "10.1016/j.jocn.2021.11.029",
    "kind": "Review",
    "tier": 2
   }
  ],
  "rcvs": [
   {
    "t": "Reversible cerebral vasoconstriction syndrome: A review of pathogenesis, clinical presentation, and treatment",
    "j": "Int J Stroke",
    "y": 2023,
    "pmid": "37246916",
    "doi": "10.1177/17474930231181250",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Reversible cerebral vasoconstriction syndrome: A narrative review",
    "j": "Headache",
    "y": 2026,
    "pmid": "41902495",
    "doi": "10.1111/head.70048",
    "kind": "Review",
    "tier": 2
   }
  ],
  "splenic-rupture": [
   {
    "t": "Grade III blunt splenic injury without contrast extravasation - World Society of Emergency Surgery Nijmegen consensus practice",
    "j": "World J Emerg Surg",
    "y": 2020,
    "pmid": "32746885",
    "doi": "10.1186/s13017-020-00319-y",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Splenic trauma: WSES classification and guidelines for adult and pediatric patients",
    "j": "World J Emerg Surg",
    "y": 2017,
    "pmid": "28828034",
    "doi": "10.1186/s13017-017-0151-4",
    "kind": "Guideline",
    "tier": 1
   }
  ],
  "alcoholic-hepatitis": [
   {
    "t": "The Mexican consensus on alcoholic hepatitis",
    "j": "Rev Gastroenterol Mex (Engl Ed)",
    "y": 2020,
    "pmid": "32532534",
    "doi": "10.1016/j.rgmx.2020.04.002",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Alcoholic Hepatitis: A Review",
    "j": "Alcohol Alcohol",
    "y": 2019,
    "pmid": "31219169",
    "doi": "10.1093/alcalc/agz036",
    "kind": "Review",
    "tier": 2
   }
  ],
  "gastric-volvulus": [
   {
    "t": "Gastric volvulus: unraveling the diagnosis with MPRs",
    "j": "Emerg Radiol",
    "y": 2019,
    "pmid": "30644001",
    "doi": "10.1007/s10140-019-01669-0",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Management and outcomes of gastric volvulus in children: a systematic review",
    "j": "World J Pediatr",
    "y": 2019,
    "pmid": "30900131",
    "doi": "10.1007/s12519-019-00244-4",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "liver-abscess": [
   {
    "t": "Liver abscess: diagnostic and management issues found in the low resource setting",
    "j": "Br Med Bull",
    "y": 2019,
    "pmid": "31836890",
    "doi": "10.1093/bmb/ldz032",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Amebic liver abscess: An update",
    "j": "World J Hepatol",
    "y": 2024,
    "pmid": "38577528",
    "doi": "10.4254/wjh.v16.i3.316",
    "kind": "Review",
    "tier": 2
   }
  ],
  "peritonsillar-abscess": [
   {
    "t": "Managing Peritonsillar Abscess",
    "j": "Ann Emerg Med",
    "y": 2023,
    "pmid": "36669912",
    "doi": "10.1016/j.annemergmed.2022.10.023",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Peritonsillar abscess: clinical aspects of microbiology, risk factors, and the association with parapharyngeal abscess",
    "j": "Dan Med J",
    "y": 2017,
    "pmid": "28260599",
    "doi": "",
    "kind": "Review",
    "tier": 2
   }
  ],
  "orbital-cellulitis": [
   {
    "t": "Bacterial orbital cellulitis - A review",
    "j": "Indian J Ophthalmol",
    "y": 2023,
    "pmid": "37417106",
    "doi": "10.4103/IJO.IJO_3283_22",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Management of pediatric orbital cellulitis: A systematic review",
    "j": "Int J Pediatr Otorhinolaryngol",
    "y": 2018,
    "pmid": "29859573",
    "doi": "10.1016/j.ijporl.2018.05.006",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "typhoid-perforation": [
   {
    "t": "IAP Task Force Report: management of enteric fever in children",
    "j": "Indian Pediatr",
    "y": 2006,
    "pmid": "17079831",
    "doi": "",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Typhoid fever",
    "j": "Nat Rev Dis Primers",
    "y": 2023,
    "pmid": "38097589",
    "doi": "10.1038/s41572-023-00480-z",
    "kind": "Review",
    "tier": 2
   }
  ],
  "severe-hypernatremia": [
   {
    "t": "Evaluation and management of hypernatremia in adults: clinical perspectives",
    "j": "Korean J Intern Med",
    "y": 2023,
    "pmid": "36578134",
    "doi": "10.3904/kjim.2022.346",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Updates in hyponatremia and hypernatremia",
    "j": "Curr Opin Pediatr",
    "y": 2024,
    "pmid": "38174733",
    "doi": "10.1097/MOP.0000000000001324",
    "kind": "Review",
    "tier": 2
   }
  ],
  "acute-porphyria": [
   {
    "t": "Guidelines for the management of acute porphyria: recommendations from the International Porphyria Network",
    "j": "Lancet Haematol",
    "y": 2026,
    "pmid": "42069412",
    "doi": "10.1016/S2352-3026(26)00044-X",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Therapeutic strategies for acute intermittent porphyria",
    "j": "Intractable Rare Dis Res",
    "y": 2020,
    "pmid": "33139979",
    "doi": "10.5582/irdr.2020.03089",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hypermagnesemia": [
   {
    "t": "Hypomagnesemia and hypermagnesemia",
    "j": "Acta Clin Belg",
    "y": 2019,
    "pmid": "30220246",
    "doi": "10.1080/17843286.2018.1516173",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Hypermagnesemia in Clinical Practice",
    "j": "Medicina (Kaunas)",
    "y": 2023,
    "pmid": "37512002",
    "doi": "10.3390/medicina59071190",
    "kind": "Review",
    "tier": 2
   }
  ],
  "carcinoid-crisis": [
   {
    "t": "Carcinoid Syndrome: A Review",
    "j": "Cureus",
    "y": 2020,
    "pmid": "32257725",
    "doi": "10.7759/cureus.7186",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Carcinoid Syndrome: Updates and Review of Current Therapy",
    "j": "Curr Treat Options Oncol",
    "y": 2019,
    "pmid": "31286272",
    "doi": "10.1007/s11864-019-0671-0",
    "kind": "Review",
    "tier": 2
   }
  ],
  "hydrofluoric-acid": [
   {
    "t": "Hydrofluoric Acid: Burns and Systemic Toxicity, Protective Measures, Immediate and Hospital Medical Treatment",
    "j": "Open Access Maced J Med Sci",
    "y": 2018,
    "pmid": "30559898",
    "doi": "10.3889/oamjms.2018.429",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Hydrofluoric Acid Cutaneous Burns: A Systematic Review of Emergency Management and General Surgical Sequelae",
    "j": "Cureus",
    "y": 2026,
    "pmid": "41798656",
    "doi": "10.7759/cureus.104750",
    "kind": "Review",
    "tier": 2
   }
  ],
  "paraquat-poisoning": [
   {
    "t": "Glucocorticoid with cyclophosphamide for oral paraquat poisoning",
    "j": "Cochrane Database Syst Rev",
    "y": 2021,
    "pmid": "34190331",
    "doi": "10.1002/14651858.CD008084.pub5",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "frostbite": [
   {
    "t": "Frostbite: a treatment guideline for prehospital treatment in a military environment",
    "j": "BMJ Mil Health",
    "y": 2025,
    "pmid": "37495377",
    "doi": "10.1136/military-2023-002380",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Interventions for frostbite injuries",
    "j": "Cochrane Database Syst Rev",
    "y": 2020,
    "pmid": "33341943",
    "doi": "10.1002/14651858.CD012980.pub2",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "tubo-ovarian-abscess": [
   {
    "t": "2012 European guideline for the management of pelvic inflammatory disease",
    "j": "Int J STD AIDS",
    "y": 2014,
    "pmid": "24216035",
    "doi": "10.1177/0956462413498714",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Pelvic Inflammatory Disease: Diagnosis, Management, and Prevention",
    "j": "Am Fam Physician",
    "y": 2019,
    "pmid": "31524362",
    "doi": "",
    "kind": "Review",
    "tier": 2
   }
  ],
  "aflp": [
   {
    "t": "Acute Fatty Liver of Pregnancy",
    "j": "Clin Obstet Gynecol",
    "y": 2020,
    "pmid": "31725416",
    "doi": "10.1097/GRF.0000000000000494",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Mitochondrial Dysfunction and Acute Fatty Liver of Pregnancy",
    "j": "Int J Mol Sci",
    "y": 2022,
    "pmid": "35408956",
    "doi": "10.3390/ijms23073595",
    "kind": "Review",
    "tier": 2
   }
  ],
  "urinary-retention": [
   {
    "t": "Management of acute urinary retention in men with benign prostatic hyperplasia: Literature review and guidelines from the French Urological Association Male LUTS Panel (CTMH)",
    "j": "Fr J Urol",
    "y": 2025,
    "pmid": "41271374",
    "doi": "10.1016/j.fjurol.2025.102953",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Urinary Retention",
    "j": "Emerg Med Clin North Am",
    "y": 2019,
    "pmid": "31563200",
    "doi": "10.1016/j.emc.2019.07.005",
    "kind": "Review",
    "tier": 2
   }
  ],
  "infant-pertussis": [
   {
    "t": "Clinically Diagnosing Pertussis-associated Cough in Adults and Children: CHEST Guideline and Expert Panel Report",
    "j": "Chest",
    "y": 2019,
    "pmid": "30321509",
    "doi": "10.1016/j.chest.2018.09.027",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Expert consensus for pertussis in children: new concepts in diagnosis and treatment",
    "j": "World J Pediatr",
    "y": 2024,
    "pmid": "39537933",
    "doi": "10.1007/s12519-024-00848-5",
    "kind": "Review",
    "tier": 2
   }
  ],
  "neonatal-hsv": [
   {
    "t": "Neonatal herpes simplex virus infections",
    "j": "Semin Perinatol",
    "y": 2018,
    "pmid": "29544668",
    "doi": "10.1053/j.semperi.2018.02.004",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Neonatal Herpes Simplex Virus Disease: Updates and Continued Challenges",
    "j": "Clin Perinatol",
    "y": 2021,
    "pmid": "34030813",
    "doi": "10.1016/j.clp.2021.03.003",
    "kind": "Review",
    "tier": 2
   }
  ],
  "severe-neonatal-jaundice": [
   {
    "t": "Phototherapy to Prevent Severe Neonatal Hyperbilirubinemia in the Newborn Infant 35 or More Weeks of Gestation: Technical Report",
    "j": "Pediatrics",
    "y": 2024,
    "pmid": "39183672",
    "doi": "10.1542/peds.2024-068026",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Managing neonatal hyperbilirubinemia: An updated guideline",
    "j": "JAAPA",
    "y": 2024,
    "pmid": "39259272",
    "doi": "10.1097/01.JAA.0000000000000120",
    "kind": "Review",
    "tier": 2
   }
  ],
  "bacterial-tracheitis": [
   {
    "t": "Pediatric Bacterial Tracheitis-A Variable Entity: Case Series with Literature Review",
    "j": "Otolaryngol Head Neck Surg",
    "y": 2019,
    "pmid": "30348058",
    "doi": "10.1177/0194599818808774",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Ear, Nose, Throat: Beyond Pharyngitis: Retropharyngeal Abscess, Peritonsillar Abscess, Epiglottitis, Bacterial Tracheitis, and Postoperative Tonsillectomy",
    "j": "Emerg Med Clin North Am",
    "y": 2021,
    "pmid": "34215408",
    "doi": "10.1016/j.emc.2021.04.012",
    "kind": "Review",
    "tier": 2
   }
  ],
  "gastroenteritis-dehydration": [
   {
    "t": "Consensus document of the SEIP/AEPap/SEPEAP/SEGHNP/SEUP on the diagnosis and etiological treatment of infectious acute gastroenteritis",
    "j": "An Pediatr (Engl Ed)",
    "y": 2025,
    "pmid": "41109838",
    "doi": "10.1016/j.anpede.2025.503984",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Antiemetics in Children With Acute Gastroenteritis: A Meta-analysis",
    "j": "Pediatrics",
    "y": 2020,
    "pmid": "32132152",
    "doi": "10.1542/peds.2019-3260",
    "kind": "Systematic review",
    "tier": 1
   }
  ],
  "g6pd-hemolysis": [
   {
    "t": "Laboratory diagnosis of G6PD deficiency. A British Society for Haematology Guideline",
    "j": "Br J Haematol",
    "y": 2020,
    "pmid": "31991476",
    "doi": "10.1111/bjh.16366",
    "kind": "Guideline",
    "tier": 1
   },
   {
    "t": "Favism and Glucose-6-Phosphate Dehydrogenase Deficiency",
    "j": "N Engl J Med",
    "y": 2018,
    "pmid": "29298156",
    "doi": "10.1056/nejmra1708111",
    "kind": "Review",
    "tier": 2
   }
  ],
  "aplastic-crisis": [
   {
    "t": "Parvovirus B19 infection in children: a comprehensive review of clinical manifestations and management",
    "j": "Ital J Pediatr",
    "y": 2024,
    "pmid": "39696462",
    "doi": "10.1186/s13052-024-01831-6",
    "kind": "Review",
    "tier": 2
   },
   {
    "t": "Recent Advances in Replication and Infection of Human Parvovirus B19",
    "j": "Front Cell Infect Microbiol",
    "y": 2018,
    "pmid": "29922597",
    "doi": "10.3389/fcimb.2018.00166",
    "kind": "Review",
    "tier": 2
   }
  ],
  "cytokine-release": [
   {
    "t": "ASTCT Consensus Grading for Cytokine Release Syndrome and Neurologic Toxicity Associated with Immune Effector Cells",
    "j": "Biol Blood Marrow Transplant",
    "y": 2019,
    "pmid": "30592986",
    "doi": "10.1016/j.bbmt.2018.12.758",
    "kind": "Consensus statement",
    "tier": 1
   },
   {
    "t": "Cytokine release syndrome",
    "j": "J Immunother Cancer",
    "y": 2018,
    "pmid": "29907163",
    "doi": "10.1186/s40425-018-0343-9",
    "kind": "Review",
    "tier": 2
   }
  ],
  "anticoagulant-bleed": [
   {
    "t": "Retroperitoneal hematoma: diagnosis and treatment",
    "j": "Rozhl Chir",
    "y": 2022,
    "pmid": "35042341",
    "doi": "10.33699/PIS.2021.100.12.569-575",
    "kind": "Systematic review",
    "tier": 1
   },
   {
    "t": "Anticoagulant Reversal and Anesthetic Considerations",
    "j": "Anesthesiol Clin",
    "y": 2017,
    "pmid": "28526142",
    "doi": "10.1016/j.anclin.2017.01.005",
    "kind": "Review",
    "tier": 2
   }
  ]
 },
 "counts": {
  "nstemi": {
   "q": "non-ST-elevation",
   "p": 1153,
   "t": 51,
   "pp": 26,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "af-rvr": {
   "q": "atrial fibrillation",
   "p": 21203,
   "t": 519,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "svt": {
   "q": "supraventricular tachycardia",
   "p": 438,
   "t": 14,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hypertensive-emergency": {
   "q": "hypertensive emergency",
   "p": 290,
   "t": 5,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "torsades": {
   "q": "torsades de pointes",
   "p": 763,
   "t": 18,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "phlegmasia": {
   "q": "phlegmasia",
   "p": 149,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "spontaneous-pneumothorax": {
   "q": "spontaneous pneumothorax",
   "p": 497,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "pcp-pneumonia": {
   "q": "Pneumocystis",
   "p": 998,
   "t": 12,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cauda-equina": {
   "q": "cauda equina",
   "p": 497,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "wernicke": {
   "q": "Wernicke",
   "p": 407,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "alcohol-withdrawal": {
   "q": "alcohol withdrawal",
   "p": 479,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "shunt-malfunction": {
   "q": "shunt malfunction",
   "p": 103,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "giant-cell-arteritis": {
   "q": "giant cell arteritis",
   "p": 1433,
   "t": 42,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "crao": {
   "q": "central retinal artery occlusion",
   "p": 387,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "angle-closure-glaucoma": {
   "q": "angle-closure",
   "p": 860,
   "t": 11,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "brain-abscess": {
   "q": "brain abscess",
   "p": 467,
   "t": 5,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "autonomic-dysreflexia": {
   "q": "autonomic dysreflexia",
   "p": 73,
   "t": 6,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "acute-cholecystitis": {
   "q": "acute cholecystitis",
   "p": 820,
   "t": 20,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "small-bowel-obstruction": {
   "q": "small bowel obstruction",
   "p": 1060,
   "t": 9,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "acute-liver-failure": {
   "q": "acute liver failure",
   "p": 1153,
   "t": 7,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "lower-gi-bleed": {
   "q": "lower gastrointestinal bleeding",
   "p": 362,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "perforated-diverticulitis": {
   "q": "diverticulitis",
   "p": 962,
   "t": 14,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "dengue-shock": {
   "q": "dengue",
   "p": 6280,
   "t": 24,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cholera": {
   "q": "cholera",
   "p": 928,
   "t": 12,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "septic-arthritis": {
   "q": "septic arthritis",
   "p": 918,
   "t": 9,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "tb-meningitis": {
   "q": "tuberculous meningitis",
   "p": 522,
   "t": 5,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hypercalcemic-crisis": {
   "q": "hypercalcemia",
   "p": 926,
   "t": 8,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hypocalcemia": {
   "q": "hypocalcemia",
   "p": 1137,
   "t": 41,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "alcoholic-ketoacidosis": {
   "q": "alcoholic ketoacidosis",
   "p": 25,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "beta-blocker-overdose": {
   "q": "beta-blocker overdose",
   "p": 15,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "digoxin-toxicity": {
   "q": "digoxin toxicity",
   "p": 105,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "iron-overdose": {
   "q": "iron poisoning",
   "p": 57,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "ethylene-glycol": {
   "q": "ethylene glycol",
   "p": 1137,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "anticholinergic-toxicity": {
   "q": "anticholinergic",
   "p": 578,
   "t": 10,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cocaine-toxicity": {
   "q": "cocaine",
   "p": 2245,
   "t": 32,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cyanide-poisoning": {
   "q": "cyanide",
   "p": 696,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "snakebite": {
   "q": "snakebite",
   "p": 711,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "methemoglobinemia": {
   "q": "methemoglobinemia",
   "p": 375,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "malignant-hyperthermia": {
   "q": "malignant hyperthermia",
   "p": 258,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hape": {
   "q": "high altitude pulmonary edema",
   "p": 133,
   "t": 16,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "drowning": {
   "q": "drowning",
   "p": 588,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "ovarian-torsion": {
   "q": "ovarian torsion",
   "p": 327,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "uterine-rupture": {
   "q": "uterine rupture",
   "p": 299,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cord-prolapse": {
   "q": "cord prolapse",
   "p": 20,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "placenta-previa": {
   "q": "placenta previa",
   "p": 340,
   "t": 6,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "peripartum-cardiomyopathy": {
   "q": "peripartum cardiomyopathy",
   "p": 371,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "priapism": {
   "q": "priapism",
   "p": 347,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "croup": {
   "q": "croup",
   "p": 124,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "bronchiolitis": {
   "q": "bronchiolitis",
   "p": 1340,
   "t": 120,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "pyloric-stenosis": {
   "q": "pyloric stenosis",
   "p": 144,
   "t": 19,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hus": {
   "q": "hemolytic uremic syndrome",
   "p": 663,
   "t": 15,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cah-crisis": {
   "q": "congenital adrenal hyperplasia",
   "p": 691,
   "t": 30,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "apl-dic": {
   "q": "acute promyelocytic leukemia",
   "p": 803,
   "t": 8,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "leukostasis": {
   "q": "leukostasis",
   "p": 98,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "svc-syndrome": {
   "q": "superior vena cava syndrome",
   "p": 297,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hit": {
   "q": "heparin-induced thrombocytopenia",
   "p": 436,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "transfusion-reaction": {
   "q": "hemolytic transfusion reaction",
   "p": 94,
   "t": 7,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "splenic-sequestration": {
   "q": "splenic sequestration",
   "p": 11,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hace": {
   "q": "high altitude cerebral edema",
   "p": 231,
   "t": 15,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "decompression-sickness": {
   "q": "decompression sickness",
   "p": 147,
   "t": 11,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "major-burns": {
   "q": "burn resuscitation",
   "p": 343,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "metformin-lactic-acidosis": {
   "q": "metformin-associated lactic acidosis",
   "p": 73,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "isoniazid-overdose": {
   "q": "isoniazid overdose",
   "p": 3,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "amatoxin-mushroom": {
   "q": "amatoxin",
   "p": 125,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "local-anesthetic-toxicity": {
   "q": "local anesthetic systemic toxicity",
   "p": 100,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "button-battery": {
   "q": "button battery",
   "p": 150,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "euglycemic-dka": {
   "q": "euglycemic diabetic ketoacidosis",
   "p": 236,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "pituitary-apoplexy": {
   "q": "pituitary apoplexy",
   "p": 235,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "pres": {
   "q": "posterior reversible encephalopathy syndrome",
   "p": 599,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "fat-embolism": {
   "q": "fat embolism",
   "p": 237,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "alveolar-hemorrhage": {
   "q": "diffuse alveolar hemorrhage",
   "p": 471,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "empyema": {
   "q": "empyema",
   "p": 1070,
   "t": 8,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "wpw-af": {
   "q": "Wolff-Parkinson-White",
   "p": 182,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "air-embolism": {
   "q": "air embolism",
   "p": 426,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "itp-bleed": {
   "q": "immune thrombocytopenia",
   "p": 1687,
   "t": 90,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hlh": {
   "q": "hemophagocytic lymphohistiocytosis",
   "p": 1829,
   "t": 23,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hyperviscosity": {
   "q": "hyperviscosity",
   "p": 68,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hemophilia-bleed": {
   "q": "hemophilia",
   "p": 3482,
   "t": 93,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hepatic-encephalopathy": {
   "q": "hepatic encephalopathy",
   "p": 1139,
   "t": 22,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "caustic-ingestion": {
   "q": "caustic ingestion",
   "p": 77,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "abdominal-compartment": {
   "q": "abdominal compartment syndrome",
   "p": 198,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "botulism": {
   "q": "botulism",
   "p": 270,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "rmsf": {
   "q": "Rocky Mountain spotted fever",
   "p": 63,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "leptospirosis": {
   "q": "leptospirosis",
   "p": 912,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cryptococcal-meningitis": {
   "q": "cryptococcal meningitis",
   "p": 399,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "diphtheria": {
   "q": "diphtheria",
   "p": 517,
   "t": 9,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "uterine-inversion": {
   "q": "uterine inversion",
   "p": 80,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "ohss": {
   "q": "ovarian hyperstimulation syndrome",
   "p": 228,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "septic-abortion": {
   "q": "septic abortion",
   "p": 13,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "shoulder-dystocia": {
   "q": "shoulder dystocia",
   "p": 100,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "tet-spell": {
   "q": "tetralogy of Fallot",
   "p": 1202,
   "t": 20,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "urea-cycle-crisis": {
   "q": "urea cycle disorder",
   "p": 346,
   "t": 17,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hirschsprung-enterocolitis": {
   "q": "Hirschsprung-associated enterocolitis",
   "p": 808,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "retropharyngeal-abscess": {
   "q": "retropharyngeal abscess",
   "p": 176,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cervical-artery-dissection": {
   "q": "cervical artery dissection",
   "p": 555,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "neurogenic-shock": {
   "q": "neurogenic shock",
   "p": 934,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "refeeding-syndrome": {
   "q": "refeeding syndrome",
   "p": 149,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hypokalemic-paralysis": {
   "q": "thyrotoxic periodic paralysis",
   "p": 178,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "lithium-toxicity": {
   "q": "lithium toxicity",
   "p": 87,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "crush-syndrome": {
   "q": "crush syndrome",
   "p": 282,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "electrical-injury": {
   "q": "electrical injury",
   "p": 144,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "smoke-inhalation": {
   "q": "smoke inhalation",
   "p": 195,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "aspiration-pneumonitis": {
   "q": "aspiration pneumonitis",
   "p": 397,
   "t": 7,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "massive-hemothorax": {
   "q": "hemothorax",
   "p": 331,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "blocked-tracheostomy": {
   "q": "tracheostomy emergencies",
   "p": 1687,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "aortic-stenosis-crisis": {
   "q": "severe aortic stenosis",
   "p": 3238,
   "t": 31,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "prosthetic-valve-thrombosis": {
   "q": "prosthetic valve thrombosis",
   "p": 86,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "transverse-myelitis": {
   "q": "transverse myelitis",
   "p": 355,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "nmda-encephalitis": {
   "q": "anti-NMDA receptor encephalitis",
   "p": 1742,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "fulminant-iih": {
   "q": "idiopathic intracranial hypertension",
   "p": 980,
   "t": 11,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "rcvs": {
   "q": "reversible cerebral vasoconstriction syndrome",
   "p": 217,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "splenic-rupture": {
   "q": "splenic rupture",
   "p": 449,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "alcoholic-hepatitis": {
   "q": "alcoholic hepatitis",
   "p": 547,
   "t": 13,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "gastric-volvulus": {
   "q": "gastric volvulus",
   "p": 148,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "liver-abscess": {
   "q": "liver abscess",
   "p": 888,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "peritonsillar-abscess": {
   "q": "peritonsillar abscess",
   "p": 124,
   "t": 4,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "orbital-cellulitis": {
   "q": "orbital cellulitis",
   "p": 233,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "typhoid-perforation": {
   "q": "typhoid intestinal perforation",
   "p": 350,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "severe-hypernatremia": {
   "q": "hypernatremia",
   "p": 235,
   "t": 2,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "acute-porphyria": {
   "q": "acute intermittent porphyria",
   "p": 220,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hypermagnesemia": {
   "q": "hypermagnesemia",
   "p": 42,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "carcinoid-crisis": {
   "q": "carcinoid crisis",
   "p": 105,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "hydrofluoric-acid": {
   "q": "hydrofluoric acid",
   "p": 78,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "paraquat-poisoning": {
   "q": "paraquat",
   "p": 682,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "frostbite": {
   "q": "frostbite",
   "p": 167,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "tubo-ovarian-abscess": {
   "q": "tubo-ovarian abscess",
   "p": 280,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "aflp": {
   "q": "acute fatty liver of pregnancy",
   "p": 67,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "urinary-retention": {
   "q": "acute urinary retention",
   "p": 725,
   "t": 5,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "infant-pertussis": {
   "q": "pertussis",
   "p": 1396,
   "t": 12,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "neonatal-hsv": {
   "q": "neonatal herpes simplex",
   "p": 52,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "severe-neonatal-jaundice": {
   "q": "neonatal hyperbilirubinemia",
   "p": 479,
   "t": 11,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "bacterial-tracheitis": {
   "q": "bacterial tracheitis",
   "p": 5,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "gastroenteritis-dehydration": {
   "q": "acute gastroenteritis",
   "p": 492,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "g6pd-hemolysis": {
   "q": "G6PD deficiency",
   "p": 363,
   "t": 3,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "aplastic-crisis": {
   "q": "aplastic crisis",
   "p": 488,
   "t": 0,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "cytokine-release": {
   "q": "cytokine release syndrome",
   "p": 395,
   "t": 18,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  },
  "anticoagulant-bleed": {
   "q": "anticoagulant-associated bleeding",
   "p": 191,
   "t": 1,
   "pp": null,
   "d": "15 Dec 2026",
   "src": "PubMed"
  }
 },
 "trials": {
  "nstemi": [
   {
    "nct": "NCT05786131",
    "t": "Complete Revascularization Versus Culprit Lesion Only PCI in NSTEMI",
    "phase": [
     "NA"
    ],
    "n": 3390
   },
   {
    "nct": "NCT04968808",
    "t": "Timing of FFR-guided PCI for Non-IRA in NSTEMI and MVD (OPTION-NSTEMI)",
    "phase": [
     "NA"
    ],
    "n": 1014
   }
  ],
  "af-rvr": [
   {
    "nct": "NCT05508256",
    "t": "CAtheter-Based Ablation of Atrial Fibrillation Compared to Conventional Treatment in Patients With Heart Failure With Preserved Ejection Fraction",
    "phase": [
     "PHASE4"
    ],
    "n": 1548
   },
   {
    "nct": "NCT06618417",
    "t": "Evaluating the Impact of Home-Based Sleep Apnea Diagnostic on Well-Being, Health Behavior, and AF Load in Patients With Atrial Fibrillation Using a Decentralized Platform",
    "phase": [
     "NA"
    ],
    "n": 936
   }
  ],
  "svt": [
   {
    "nct": "NCT06717685",
    "t": "Efficacy of Adenosine as Compared to Verapamil in Paroxysmal Supraventricular Tachycardia (pSVT) Patients",
    "phase": [
     "PHASE3"
    ],
    "n": 210
   },
   {
    "nct": "NCT07018648",
    "t": "Clinical Safety and Efficacy Testing of a Medical Device Kardi Ai, an ECG Telemetry Monitoring System",
    "phase": [
     "NA"
    ],
    "n": 115
   }
  ],
  "hypertensive-emergency": [
   {
    "nct": "NCT07511361",
    "t": "Study of Efficacy and Safety of Tonlamarsen in Participants With a Recent Hospitalization and a Concurrent Episode of Acute Severe Hypertension",
    "phase": [
     "PHASE2"
    ],
    "n": 140
   },
   {
    "nct": "NCT05726916",
    "t": "Eculizumab in Hypertensive Emergency-associated Hemolytic Uremic Syndrome",
    "phase": [
     "PHASE3"
    ],
    "n": 66
   }
  ],
  "torsades": [
   {
    "nct": "NCT05348564",
    "t": "Comparing Direct vs Indirect Methods for Cascade Screening",
    "phase": [
     "NA"
    ],
    "n": 200
   },
   {
    "nct": "NCT07277582",
    "t": "Evaluation of the Efficacy and Safety of THRV-1268 in Participants With Long QT Syndrome Type 2 (LQTS2) and Type 3 (LQTS3)",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 84
   }
  ],
  "phlegmasia": [
   {
    "nct": "NCT07622199",
    "t": "Deep Femoral Vein Thrombosis Clearance in Endovascular Thrombus Removal for Acute Iliofemoral Deep Vein Thrombosis",
    "phase": [
     "NA"
    ],
    "n": 140
   }
  ],
  "spontaneous-pneumothorax": [
   {
    "nct": "NCT06053476",
    "t": "Optimal Postoperative Chest Tube and Pain Management in Patients Surgically Treated for Primary Spontaneous Pneumothorax (Pneumotrial)",
    "phase": [
     "NA"
    ],
    "n": 366
   },
   {
    "nct": "NCT06411431",
    "t": "Early Chest Tube Removal After Surgery for Primary Spontaneous Pneumothorax: A Randomized Controlled Trial",
    "phase": [
     "NA"
    ],
    "n": 200
   }
  ],
  "pcp-pneumonia": [
   {
    "nct": "NCT06499233",
    "t": "Efficacy and Safety of Prophylactic Treatment for Pneumocystis Jirovecii Pneumonia in Patients With Autoimmune Inflammatory Rheumatic Disease",
    "phase": [
     "PHASE4"
    ],
    "n": 800
   },
   {
    "nct": "NCT04851015",
    "t": "Low Dose Trimethoprim-Sulfamethoxazole for the Treatment of Pneumocystis Jirovecii Pneumonia",
    "phase": [
     "PHASE3"
    ],
    "n": 416
   }
  ],
  "alcohol-withdrawal": [
   {
    "nct": "NCT07148843",
    "t": "Cannabidiol as an Adjunct Treatment for Alcohol Withdrawal and Craving",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 105
   },
   {
    "nct": "NCT06618755",
    "t": "Motivational Interviews Post Hospitalisation on Maintaining AbstiNence for 1 Year après le Sevrage en Alcool",
    "phase": [
     "NA"
    ],
    "n": 104
   }
  ],
  "giant-cell-arteritis": [
   {
    "nct": "NCT05435781",
    "t": "Effect of Supplemental Hydrocortisone During Stress in Prednisolone-induced Adrenal Insufficiency",
    "phase": [
     "PHASE4"
    ],
    "n": 250
   },
   {
    "nct": "NCT07001059",
    "t": "oPtic Nerve Sheath Evaluation in gianT Cell aRtheritis by UltraSound",
    "phase": [
     "NA"
    ],
    "n": 190
   }
  ],
  "crao": [
   {
    "nct": "NCT07151755",
    "t": "Microneedle Intra-Arterial Injection for Retinal Artery Occlusion",
    "phase": [
     "NA"
    ],
    "n": 24
   }
  ],
  "angle-closure-glaucoma": [
   {
    "nct": "NCT06077253",
    "t": "Danish Angle Closure Prevention Trial",
    "phase": [
     "NA"
    ],
    "n": 242
   },
   {
    "nct": "NCT06952153",
    "t": "Comparison of Phaco Surgery With Goniosynechialysis Versus Trabeculectomy in Glaucoma Treatment",
    "phase": [
     "NA"
    ],
    "n": 82
   }
  ],
  "brain-abscess": [
   {
    "nct": "NCT04140903",
    "t": "Partial Oral Antibiotic Treatment for Bacterial Brain Abscess",
    "phase": [
     "PHASE4"
    ],
    "n": 400
   }
  ],
  "autonomic-dysreflexia": [
   {
    "nct": "NCT07504055",
    "t": "Non-invasive Spinal Cord Stimulation and Blood Pressure Regulation After Spinal Cord Injury",
    "phase": [
     "NA"
    ],
    "n": 40
   },
   {
    "nct": "NCT05369520",
    "t": "Non-invasive Spinal Cord Stimulation for Recovery of Autonomic Function After Spinal Cord Injury",
    "phase": [
     "NA"
    ],
    "n": 30
   }
  ],
  "acute-cholecystitis": [
   {
    "nct": "NCT06476054",
    "t": "Optimal Timing for Laparoscopic Cholecystectomy After Cholecystostomy in Acute Cholecystitis Tokyo II/III Setting",
    "phase": [
     "NA"
    ],
    "n": 146
   },
   {
    "nct": "NCT07678541",
    "t": "Cholecystitis Outcomes in the Investigation of Cholecystectomy Versus EUS-GBD",
    "phase": [
     "NA"
    ],
    "n": 116
   }
  ],
  "small-bowel-obstruction": [
   {
    "nct": "NCT07574515",
    "t": "The Effect of Nasogastric Tube Placement on Complications in Patients With Small Bowel Obstruction - the SBO-TUBE Trial",
    "phase": [
     "NA"
    ],
    "n": 1000
   },
   {
    "nct": "NCT06065150",
    "t": "Early Surgery Versus 3 Days Non-surgical Management in Acute Small Bowel Obstruction (SURGI-BOW)",
    "phase": [
     "NA"
    ],
    "n": 630
   }
  ],
  "acute-liver-failure": [
   {
    "nct": "NCT05689645",
    "t": "F573 for Injection for the Treatment of Liver Injury/Failure",
    "phase": [
     "PHASE2"
    ],
    "n": 97
   },
   {
    "nct": "NCT07765823",
    "t": "Role of N-Acetylcysteine in Non-Acetaminophen-Induced Liver Failure",
    "phase": [
     "NA"
    ],
    "n": 62
   }
  ],
  "perforated-diverticulitis": [
   {
    "nct": "NCT04604730",
    "t": "Role of Protective Stoma After Primary Anastomosis for Generalized Peritonitis Due to Perforated Diverticulitis",
    "phase": [
     "NA"
    ],
    "n": 204
   },
   {
    "nct": "NCT05942833",
    "t": "Quality of Life in Acute Complicated and Chronic Recurrent Left-sided Diverticulitis",
    "phase": [
     "NA"
    ],
    "n": 136
   }
  ],
  "dengue-shock": [
   {
    "nct": "NCT06894901",
    "t": "Impact of IIT-SIT on Dengue Clusters",
    "phase": [
     "NA"
    ],
    "n": 900
   },
   {
    "nct": "NCT07016321",
    "t": "Emetine for Viral Outbreaks (a.k.a. EVOLVE Antiviral Initiative)",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 600
   }
  ],
  "cholera": [
   {
    "nct": "NCT07685574",
    "t": "Cholera Control by Case-area Targeted Interventions (CATIs)",
    "phase": [
     "NA"
    ],
    "n": 68400
   },
   {
    "nct": "NCT06003816",
    "t": "Cholera-Hospital-Based-Intervention-for-7-Days (CHoBI7) Water, Sanitation, and Hygiene (WASH) Case Area Targeted Intervention (CATI)",
    "phase": [
     "NA"
    ],
    "n": 3140
   }
  ],
  "septic-arthritis": [
   {
    "nct": "NCT03704766",
    "t": "Alpha-Defensin and Synovial Proteins to Improve Detection of Pediatric Septic Arthritis",
    "phase": [
     "NA"
    ],
    "n": 442
   },
   {
    "nct": "NCT04538053",
    "t": "BonE and Joint Infections - Simplifying Treatment in Children Trial",
    "phase": [
     "PHASE4"
    ],
    "n": 214
   }
  ],
  "tb-meningitis": [
   {
    "nct": "NCT05383742",
    "t": "Trial of a Six-Month Regimen of High-Dose Rifampicin, High-Dose Isoniazid, Linezolid, and Pyrazinamide Versus a Standard Nine-Month Regimen for the Treatment of Adults and Adolescents With Tuberculous Meningitis",
    "phase": [
     "PHASE2"
    ],
    "n": 330
   },
   {
    "nct": "NCT07227779",
    "t": "BPaLMZ for TB Meningitis",
    "phase": [
     "PHASE2"
    ],
    "n": 312
   }
  ],
  "hypocalcemia": [
   {
    "nct": "NCT07491601",
    "t": "PRESS -PAR: Early Detection and PREvention of Symptomatic postSurgical hypoPARathyroidism After Thyroid Surgery",
    "phase": [
     "NA"
    ],
    "n": 336
   },
   {
    "nct": "NCT07617584",
    "t": "NIRAF-Guided Parathyroid Identification During Thyroidectomy",
    "phase": [
     "NA"
    ],
    "n": 280
   }
  ],
  "snakebite": [
   {
    "nct": "NCT07261982",
    "t": "Analysis of the Efficacy of Pressure Pad vs Pressure Bandage Immobilisation for Snake Bite First Aid in Healthy Volunteers",
    "phase": [
     "NA"
    ],
    "n": 24
   }
  ],
  "hape": [
   {
    "nct": "NCT07536477",
    "t": "High-flow Nasal Cannula Oxygen Therapy Versus Conventional Oxygen Therapy in High-altitude Pulmonary Edema",
    "phase": [
     "NA"
    ],
    "n": 208
   }
  ],
  "drowning": [
   {
    "nct": "NCT06183827",
    "t": "Drowning-related Acute Respiratory Failure",
    "phase": [
     "NA"
    ],
    "n": 210
   }
  ],
  "ovarian-torsion": [
   {
    "nct": "NCT06677554",
    "t": "Contribution of Contrast Enhanced Ultrasound for Diagnosis of Adnexal Torsion",
    "phase": [
     "PHASE3"
    ],
    "n": 256
   }
  ],
  "placenta-previa": [
   {
    "nct": "NCT04304625",
    "t": "TRAnexamic Acid for Preventing Blood Loss Following a Cesarean Delivery in Women With Placenta pREVIA",
    "phase": [
     "PHASE3"
    ],
    "n": 1380
   },
   {
    "nct": "NCT07025954",
    "t": "Planned Delivery at 37 Versus 36 Weeks in Pregnancies With Placenta Previaand Accreta",
    "phase": [
     "NA"
    ],
    "n": 600
   }
  ],
  "peripartum-cardiomyopathy": [
   {
    "nct": "NCT05180773",
    "t": "Impact of Bromocriptine on Clinical Outcomes for Peripartum Cardiomyopathy",
    "phase": [
     "PHASE4"
    ],
    "n": 250
   }
  ],
  "bronchiolitis": [
   {
    "nct": "NCT06177197",
    "t": "Bronchiolitis Clearance Airways With Seaserum",
    "phase": [
     "NA"
    ],
    "n": 458
   },
   {
    "nct": "NCT05902702",
    "t": "Isotonic Saline for Children With Bronchiolitis",
    "phase": [
     "NA"
    ],
    "n": 120
   }
  ],
  "cah-crisis": [
   {
    "nct": "NCT07159841",
    "t": "A Study in Pediatric Participants With Congenital Adrenal Hyperplasia (Balance-CAH)",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 153
   },
   {
    "nct": "NCT03760835",
    "t": "Congenital Adrenal Hyperplasia Once Daily Hydrocortisone Treatment",
    "phase": [
     "PHASE4"
    ],
    "n": 150
   }
  ],
  "apl-dic": [
   {
    "nct": "NCT07503730",
    "t": "Early Use of Realgar-Indigo Naturalis Formula (RIF) Combined With All-trans Retinoic Acid (ATRA) for Treating Acute Promyelocytic Leukemia (APL)",
    "phase": [
     "PHASE3"
    ],
    "n": 224
   },
   {
    "nct": "NCT01409161",
    "t": "Tretinoin and Arsenic Trioxide With or Without Gemtuzumab Ozogamicin in Treating Patients With Previously Untreated Acute Promyelocytic Leukemia",
    "phase": [
     "PHASE2"
    ],
    "n": 151
   }
  ],
  "hit": [
   {
    "nct": "NCT06033300",
    "t": "Characterization and Quantification of Platelet/Leukocyte Aggregates in Patients With Suspected Heparin-induced Thrombocytopenia",
    "phase": [
     "NA"
    ],
    "n": 200
   }
  ],
  "hace": [
   {
    "nct": "NCT05769140",
    "t": "Measurement of Cardiopulmonary Variables After Acute Exposure to High Altitude",
    "phase": [],
    "n": 8000
   },
   {
    "nct": "NCT07118462",
    "t": "HighCycle Study: Acetazolamide, High Altitude and Plasma Volume",
    "phase": [
     "PHASE4"
    ],
    "n": 270
   }
  ],
  "pres": [
   {
    "nct": "NCT03470467",
    "t": "Posterior Reversible Encephalopathy Syndrome in the Critically Ill Patients",
    "phase": [],
    "n": 300
   }
  ],
  "empyema": [
   {
    "nct": "NCT05620329",
    "t": "UNC Pleural Fluid Registry",
    "phase": [],
    "n": 9999
   },
   {
    "nct": "NCT07095361",
    "t": "Once Daily Intrapleural Enzyme Therapy in Complicated Parapneumonic Effusion or Empyema",
    "phase": [
     "PHASE4"
    ],
    "n": 270
   }
  ],
  "itp-bleed": [
   {
    "nct": "NCT04014413",
    "t": "Safety and Efficacy of Fecal Microbiota Transplantation",
    "phase": [
     "NA"
    ],
    "n": 450
   },
   {
    "nct": "NCT04800458",
    "t": "Contribution of Anti-platelet Antibodies Identified With MAIPA Assay in the Demonstration of the Auto-immune Character of a Thrombocytopenia at Diagnosis",
    "phase": [
     "NA"
    ],
    "n": 225
   }
  ],
  "hlh": [
   {
    "nct": "NCT07905066",
    "t": "Hemophagocytic Lymphohistiocytosis After Allogeneic Stem Cell Transplantation",
    "phase": [],
    "n": 10000
   },
   {
    "nct": "NCT05277272",
    "t": "INTO-HLH: A Disease Registry for Patients With Hemophagocytic Lymphohistiocytosis (HLH)",
    "phase": [],
    "n": 200
   }
  ],
  "hyperviscosity": [
   {
    "nct": "NCT06421025",
    "t": "Blood Viscosity in Polycythemia Patients",
    "phase": [],
    "n": 160
   },
   {
    "nct": "NCT04898647",
    "t": "Clinical Study of the Hyperviscosity Syndrome in Waldenström Macroglobulinemia",
    "phase": [
     "NA"
    ],
    "n": 100
   }
  ],
  "hemophilia-bleed": [
   {
    "nct": "NCT04398628",
    "t": "ATHN Transcends: A Natural History Study of Non-Neoplastic Hematologic Disorders",
    "phase": [],
    "n": 3000
   },
   {
    "nct": "NCT06008938",
    "t": "An Observational Cohort Study to Characterize the Effectiveness and Safety of HEMGENIX® in Patients With Hemophilia B",
    "phase": [],
    "n": 500
   }
  ],
  "hepatic-encephalopathy": [
   {
    "nct": "NCT03267615",
    "t": "VICIS - Vienna Cirrhosis Study",
    "phase": [],
    "n": 10000
   },
   {
    "nct": "NCT04014413",
    "t": "Safety and Efficacy of Fecal Microbiota Transplantation",
    "phase": [
     "NA"
    ],
    "n": 450
   }
  ],
  "abdominal-compartment": [
   {
    "nct": "NCT04669548",
    "t": "Physiologic Signals and Signatures With the Accuryn Monitoring System - The Accuryn Registry",
    "phase": [],
    "n": 2500
   }
  ],
  "leptospirosis": [
   {
    "nct": "NCT07127718",
    "t": "Preventive Strategies for Early and Late Complications of Leptospirosis",
    "phase": [
     "PHASE2"
    ],
    "n": 678
   },
   {
    "nct": "NCT05425524",
    "t": "Leptospirosis Care Bundle Study",
    "phase": [
     "NA"
    ],
    "n": 300
   }
  ],
  "cryptococcal-meningitis": [
   {
    "nct": "NCT06666322",
    "t": "Platform Trial For Cryptococcal Meningitis (PLATFORM-CM)",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 2000
   },
   {
    "nct": "NCT03945448",
    "t": "Single Dose Liposomal Amphotericin for Asymptomatic Cryptococcal Antigenemia",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 356
   }
  ],
  "diphtheria": [
   {
    "nct": "NCT07112144",
    "t": "Adsorption of Cell-free Diphtheria and Tetanus (Three-component) Combined With Vaccine Phase III Clinical Trial",
    "phase": [
     "PHASE3"
    ],
    "n": 1650
   },
   {
    "nct": "NCT06344065",
    "t": "Immunogenicity and Safety of Diphtheria, Tetanus, Pertussis (DTaP) Vaccine in 3-month-old Infants",
    "phase": [
     "PHASE3"
    ],
    "n": 1584
   }
  ],
  "ohss": [
   {
    "nct": "NCT06739759",
    "t": "Ovarian Hyperstimulation Syndrome Prevention",
    "phase": [
     "NA"
    ],
    "n": 300
   },
   {
    "nct": "NCT07043322",
    "t": "Clinical Study to Evaluate Efficacy of Cabergoline to Coasting in Reducing the Incidence of Ovarian Hyperstimulation Syndrome",
    "phase": [
     "PHASE2"
    ],
    "n": 150
   }
  ],
  "shoulder-dystocia": [
   {
    "nct": "NCT05913609",
    "t": "Safety and Effectiveness of the Yaari Extractor for Management of Shoulder Dystocia",
    "phase": [
     "NA"
    ],
    "n": 80
   }
  ],
  "tet-spell": [
   {
    "nct": "NCT06768008",
    "t": "An Integrated Prenatal and Postnatal Treatment Model for the Treatment of Newborns With Critical Congenital Heart Disease",
    "phase": [],
    "n": 10000
   },
   {
    "nct": "NCT07864129",
    "t": "Volution of Pulmonary Artery Dimensions in Tetralogy of Fallot",
    "phase": [],
    "n": 400
   }
  ],
  "cervical-artery-dissection": [
   {
    "nct": "NCT06258109",
    "t": "Risk of Recurrent CeAD After Pregnancy",
    "phase": [],
    "n": 1000
   }
  ],
  "massive-hemothorax": [
   {
    "nct": "NCT07551791",
    "t": "Suction vs Underwater Seal for HemoPneumoThoraX Trial",
    "phase": [
     "NA"
    ],
    "n": 150
   },
   {
    "nct": "NCT06937450",
    "t": "Traumatic Hemothorax Drainage and Daily Lavage",
    "phase": [
     "NA"
    ],
    "n": 20
   }
  ],
  "aortic-stenosis-crisis": [
   {
    "nct": "NCT05672836",
    "t": "ENAVOgliflozin Outcome Trial in Patients With Severe Aortic Stenosis After Transcatheter Aortic Valve Replacement",
    "phase": [
     "PHASE4"
    ],
    "n": 1040
   },
   {
    "nct": "NCT07414342",
    "t": "Safety and Efficacy of the RENATUS® Transcatheter Aortic Valve System for the Treatment of Severe Aortic Stenosis",
    "phase": [
     "NA"
    ],
    "n": 800
   }
  ],
  "prosthetic-valve-thrombosis": [
   {
    "nct": "NCT02318342",
    "t": "Assessment of TRanscathetEr and Surgical Aortic BiOprosthetic Valve Thrombosis and Its TrEatment With Anticoagulation",
    "phase": [
     "NA"
    ],
    "n": 3000
   }
  ],
  "transverse-myelitis": [
   {
    "nct": "NCT05017142",
    "t": "Swiss Pediatric Inflammatory Brain Disease Registry (Swiss-Ped-IBrainD)",
    "phase": [],
    "n": 500
   },
   {
    "nct": "NCT03887273",
    "t": "Study to Investigate the Safety of the Transplantation of Human Glial Restricted Progenitor Cells Into Subjects With Transverse Myelitis",
    "phase": [
     "PHASE1",
     "PHASE2"
    ],
    "n": 9
   }
  ],
  "nmda-encephalitis": [
   {
    "nct": "NCT05017142",
    "t": "Swiss Pediatric Inflammatory Brain Disease Registry (Swiss-Ped-IBrainD)",
    "phase": [],
    "n": 500
   },
   {
    "nct": "NCT04372615",
    "t": "The ExTINGUISH Trial of Inebilizumab in NMDAR Encephalitis",
    "phase": [
     "PHASE2"
    ],
    "n": 116
   }
  ],
  "fulminant-iih": [
   {
    "nct": "NCT04032379",
    "t": "Diagnostic and Prognostic Biomarkers of Idiopathic Intracranial Hypertension",
    "phase": [],
    "n": 300
   },
   {
    "nct": "NCT05050864",
    "t": "Stenting Versus Neurosurgical Treatment of Idiopathic Intracranial Hypertension",
    "phase": [
     "NA"
    ],
    "n": 276
   }
  ],
  "alcoholic-hepatitis": [
   {
    "nct": "NCT07262515",
    "t": "Integrative Epidemiology of Prognosis in Patients With Acute Alcoholic Hepatitis at AP-HP",
    "phase": [],
    "n": 1400
   },
   {
    "nct": "NCT06956482",
    "t": "PROlonged Corticosteroid Treatment or N-ACetylcysteine for Severe Alcoholic Hepatitis",
    "phase": [
     "PHASE3"
    ],
    "n": 477
   }
  ],
  "liver-abscess": [
   {
    "nct": "NCT06847126",
    "t": "Empirical Intravenous Beta-Lactam Plus Metronidazole Vs Oral Cefixime Plus Metronidazole for the Treatment of Liver Abscess",
    "phase": [
     "PHASE3"
    ],
    "n": 220
   }
  ],
  "peritonsillar-abscess": [
   {
    "nct": "NCT06023550",
    "t": "Complicated Infections in Otorhinolaryngology",
    "phase": [],
    "n": 2550
   },
   {
    "nct": "NCT07577232",
    "t": "Transoral Ultrasound Versus no Transoral Ultrasound in Diagnostic Workup of Peritonsillar Abscess",
    "phase": [
     "NA"
    ],
    "n": 368
   }
  ],
  "orbital-cellulitis": [
   {
    "nct": "NCT06023550",
    "t": "Complicated Infections in Otorhinolaryngology",
    "phase": [],
    "n": 2550
   },
   {
    "nct": "NCT06982105",
    "t": "Trimethoprim-sulfamethoxazole vs. Clindamycin for the Treatment of Children With Invasive MRSA Infections",
    "phase": [
     "PHASE4"
    ],
    "n": 100
   }
  ],
  "severe-hypernatremia": [
   {
    "nct": "NCT07783191",
    "t": "Rapid Rehydration for Severe Hypernatremia",
    "phase": [
     "PHASE2"
    ],
    "n": 80
   }
  ],
  "acute-porphyria": [
   {
    "nct": "NCT01561157",
    "t": "Longitudinal Study of the Porphyrias",
    "phase": [],
    "n": 1500
   },
   {
    "nct": "NCT05502133",
    "t": "Identification of Acute Intermittent Porphyria Modifying Genes",
    "phase": [],
    "n": 150
   }
  ],
  "urinary-retention": [
   {
    "nct": "NCT07283484",
    "t": "Early Versus Delayed Trial Without Catheter in Men With Acute Urinary Retention",
    "phase": [
     "NA"
    ],
    "n": 478
   },
   {
    "nct": "NCT07650968",
    "t": "Tamsulosin Dose Escalation or Silodosin Switch Before Trial Without Catheter in BPH-Related Acute Urinary Retention",
    "phase": [
     "PHASE4"
    ],
    "n": 378
   }
  ],
  "infant-pertussis": [
   {
    "nct": "NCT07112144",
    "t": "Adsorption of Cell-free Diphtheria and Tetanus (Three-component) Combined With Vaccine Phase III Clinical Trial",
    "phase": [
     "PHASE3"
    ],
    "n": 1650
   },
   {
    "nct": "NCT06344065",
    "t": "Immunogenicity and Safety of Diphtheria, Tetanus, Pertussis (DTaP) Vaccine in 3-month-old Infants",
    "phase": [
     "PHASE3"
    ],
    "n": 1584
   }
  ],
  "severe-neonatal-jaundice": [
   {
    "nct": "NCT06963450",
    "t": "NeoSCB App for Screening Jaundice in Newborns",
    "phase": [],
    "n": 405
   },
   {
    "nct": "NCT06832800",
    "t": "Modified Diagnosis and Treatment of Neonatal Hemolysis With ETCOc in sNH",
    "phase": [
     "EARLY_PHASE1"
    ],
    "n": 250
   }
  ],
  "gastroenteritis-dehydration": [
   {
    "nct": "NCT07610382",
    "t": "Balanced Crystalloid vs Normal Saline in Pediatric Acute Gastroenteritis",
    "phase": [],
    "n": 180
   },
   {
    "nct": "NCT06137014",
    "t": "Fortified Oral Rehydration Therapy for Pediatric Diarrhea",
    "phase": [
     "PHASE1",
     "PHASE2"
    ],
    "n": 72
   }
  ],
  "g6pd-hemolysis": [
   {
    "nct": "NCT06923592",
    "t": "Serological Testing and Treatment for Plasmodium Vivax Malaria: a Trial in Ethiopia and Madagascar",
    "phase": [
     "PHASE3"
    ],
    "n": 19200
   },
   {
    "nct": "NCT07468513",
    "t": "Primaquine for Vivax Malaria in G6PD Intermediate and Deficient Cases",
    "phase": [
     "PHASE4"
    ],
    "n": 100
   }
  ],
  "cytokine-release": [
   {
    "nct": "NCT07589634",
    "t": "A Study Evaluating the Prophylactic Use of Tocilizumab to Prevent Cytokine Release Syndrome With Ramantamig Administration in Participants With Relapsed/Refractory Multiple Myeloma",
    "phase": [
     "PHASE2"
    ],
    "n": 230
   },
   {
    "nct": "NCT06377059",
    "t": "Early Detection of Complications During Immunotherapy for Haematological Malignancy",
    "phase": [
     "NA"
    ],
    "n": 100
   }
  ],
  "anticoagulant-bleed": [
   {
    "nct": "NCT06386107",
    "t": "Thrombin Generation Parameters and Bleeding in Patients Treated With Anticoagulants for Cancer Associated Thrombosis",
    "phase": [
     "NA"
    ],
    "n": 212
   }
  ]
 },
 "mondo": {
  "af-rvr": {
   "id": "MONDO:0004981",
   "label": "atrial fibrillation"
  },
  "torsades": {
   "id": "MONDO:0005478",
   "label": "torsades de pointes"
  },
  "wernicke": {
   "id": "MONDO:0010198",
   "label": "Wernicke-Korsakoff syndrome"
  },
  "alcohol-withdrawal": {
   "id": "MONDO:0005433",
   "label": "alcohol withdrawal"
  },
  "giant-cell-arteritis": {
   "id": "MONDO:0008538",
   "label": "temporal arteritis"
  },
  "crao": {
   "id": "MONDO:0001633",
   "label": "central retinal artery occlusion"
  },
  "angle-closure-glaucoma": {
   "id": "MONDO:0001868",
   "label": "primary angle-closure glaucoma"
  },
  "autonomic-dysreflexia": {
   "id": "MONDO:0043975",
   "label": "autonomic dysreflexia"
  },
  "acute-cholecystitis": {
   "id": "MONDO:0043994",
   "label": "acute cholecystitis"
  },
  "acute-liver-failure": {
   "id": "MONDO:0019542",
   "label": "acute liver failure"
  },
  "perforated-diverticulitis": {
   "id": "MONDO:0004235",
   "label": "diverticulitis"
  },
  "dengue-shock": {
   "id": "MONDO:0005502",
   "label": "dengue disease"
  },
  "cholera": {
   "id": "MONDO:0015766",
   "label": "cholera"
  },
  "alcoholic-ketoacidosis": {
   "id": "MONDO:0100160",
   "label": "alcoholic ketoacidosis"
  },
  "iron-overdose": {
   "id": "MONDO:0800385",
   "label": "iron poisoning"
  },
  "snakebite": {
   "id": "MONDO:0018669",
   "label": "snakebite envenomation"
  },
  "methemoglobinemia": {
   "id": "MONDO:0001117",
   "label": "methemoglobinemia"
  },
  "hape": {
   "id": "MONDO:0031257",
   "label": "high altitude pulmonary edema"
  },
  "placenta-previa": {
   "id": "MONDO:0005918",
   "label": "placenta praevia"
  },
  "peripartum-cardiomyopathy": {
   "id": "MONDO:0018920",
   "label": "peripartum cardiomyopathy"
  },
  "priapism": {
   "id": "MONDO:0004745",
   "label": "priapism"
  },
  "croup": {
   "id": "MONDO:0005722",
   "label": "croup"
  },
  "bronchiolitis": {
   "id": "MONDO:0002465",
   "label": "bronchiolitis"
  },
  "pyloric-stenosis": {
   "id": "MONDO:0001561",
   "label": "pyloric stenosis"
  },
  "cah-crisis": {
   "id": "MONDO:0018479",
   "label": "congenital adrenal hyperplasia"
  },
  "apl-dic": {
   "id": "MONDO:0012883",
   "label": "acute promyelocytic leukemia"
  },
  "leukostasis": {
   "id": "MONDO:0006831",
   "label": "leukostasis"
  },
  "svc-syndrome": {
   "id": "MONDO:0043287",
   "label": "superior vena cava syndrome"
  },
  "hit": {
   "id": "MONDO:0018048",
   "label": "heparin-induced thrombocytopenia"
  },
  "splenic-sequestration": {
   "id": "MONDO:0001366",
   "label": "splenic sequestration"
  },
  "decompression-sickness": {
   "id": "MONDO:0020797",
   "label": "decompression sickness"
  },
  "pituitary-apoplexy": {
   "id": "MONDO:0006908",
   "label": "pituitary apoplexy"
  },
  "pres": {
   "id": "MONDO:0044033",
   "label": "posterior leukoencephalopathy syndrome"
  },
  "alveolar-hemorrhage": {
   "id": "MONDO:0019540",
   "label": "diffuse alveolar hemorrhage"
  },
  "empyema": {
   "id": "MONDO:0018667",
   "label": "pleural empyema"
  },
  "wpw-af": {
   "id": "MONDO:0008685",
   "label": "Wolff-Parkinson-White syndrome"
  },
  "hemophilia-bleed": {
   "id": "MONDO:0010602",
   "label": "hemophilia A"
  },
  "hepatic-encephalopathy": {
   "id": "MONDO:0001711",
   "label": "hepatic encephalopathy"
  },
  "botulism": {
   "id": "MONDO:0005498",
   "label": "botulism"
  },
  "rmsf": {
   "id": "MONDO:0019359",
   "label": "Rocky mountain spotted fever"
  },
  "leptospirosis": {
   "id": "MONDO:0005825",
   "label": "leptospirosis"
  },
  "cryptococcal-meningitis": {
   "id": "MONDO:0005723",
   "label": "Cryptococcal meningitis"
  },
  "diphtheria": {
   "id": "MONDO:0005504",
   "label": "diphtheria"
  },
  "uterine-inversion": {
   "id": "MONDO:0004936",
   "label": "uterine inversion"
  },
  "ohss": {
   "id": "MONDO:0011972",
   "label": "ovarian hyperstimulation syndrome"
  },
  "tet-spell": {
   "id": "MONDO:0008542",
   "label": "tetralogy of fallot"
  },
  "urea-cycle-crisis": {
   "id": "MONDO:0004739",
   "label": "urea cycle disorder"
  },
  "cervical-artery-dissection": {
   "id": "MONDO:0006061",
   "label": "cervical artery dissection"
  },
  "refeeding-syndrome": {
   "id": "MONDO:0400005",
   "label": "refeeding syndrome"
  },
  "hypokalemic-paralysis": {
   "id": "MONDO:0019201",
   "label": "thyrotoxic periodic paralysis"
  },
  "crush-syndrome": {
   "id": "MONDO:0043549",
   "label": "crush syndrome"
  },
  "aspiration-pneumonitis": {
   "id": "MONDO:0002572",
   "label": "aspiration pneumonitis"
  },
  "aortic-stenosis-crisis": {
   "id": "MONDO:0042981",
   "label": "aortic valve stenosis"
  },
  "transverse-myelitis": {
   "id": "MONDO:0021553",
   "label": "transverse myelitis"
  },
  "nmda-encephalitis": {
   "id": "MONDO:0021081",
   "label": "anti-NMDA receptor encephalitis"
  },
  "rcvs": {
   "id": "MONDO:0017291",
   "label": "reversible cerebral vasoconstriction syndrome"
  },
  "alcoholic-hepatitis": {
   "id": "MONDO:0001505",
   "label": "alcoholic hepatitis"
  },
  "liver-abscess": {
   "id": "MONDO:0700051",
   "label": "liver abscess (disease)"
  },
  "peritonsillar-abscess": {
   "id": "MONDO:0005906",
   "label": "peritonsillar abscess"
  },
  "orbital-cellulitis": {
   "id": "MONDO:0006881",
   "label": "orbital cellulitis"
  },
  "acute-porphyria": {
   "id": "MONDO:0008294",
   "label": "acute intermittent porphyria (autosomal dominant)"
  },
  "carcinoid-crisis": {
   "id": "MONDO:0041167",
   "label": "carcinoid crisis"
  },
  "paraquat-poisoning": {
   "id": "MONDO:0017862",
   "label": "paraquat poisoning"
  },
  "frostbite": {
   "id": "MONDO:0800177",
   "label": "frostbite"
  },
  "aflp": {
   "id": "MONDO:0016573",
   "label": "acute fatty liver of pregnancy"
  },
  "infant-pertussis": {
   "id": "MONDO:0005077",
   "label": "pertussis"
  },
  "bacterial-tracheitis": {
   "id": "MONDO:0005990",
   "label": "tracheitis"
  },
  "g6pd-hemolysis": {
   "id": "MONDO:0005775",
   "label": "G6PD deficiency"
  },
  "cytokine-release": {
   "id": "MONDO:0600008",
   "label": "cytokine release syndrome"
  }
 },
 "n": 262
};
  Object.keys(D.res).forEach(function (k) { R[k] = D.res[k]; });
  ['_counts', '_trials', '_mondo'].forEach(function (f) { R[f] = R[f] || {}; var src = D[f.slice(1)]; Object.keys(src).forEach(function (k) { R[f][k] = src[k]; }); });
  if (R._meta) { R._meta.conditions = Object.keys(R._counts).length; R._meta.articles = (R._meta.articles || 0) + D.n; R._meta.pulled2 = '15 Dec 2026'; }
})(window.RESEARCH);
