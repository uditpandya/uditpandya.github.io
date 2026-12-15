/*
 * Reading lists and search counts per condition, built 14 Dec 2026.
 * Reading lists: found by search in PubMed and Europe PMC, then screened by title. Not the source of the simulator's numbers.
 * _counts: q = topic searched, p = Europe PMC papers 2022 to 2026 with the topic in the title, t = recruiting studies on ClinicalTrials.gov, pp = preprints indexed by Europe PMC since 1 Jan 2025.
 * Per paper: c = times cited (Europe PMC), oa = open access there. _trials: recruiting interventional studies from ClinicalTrials.gov whose title or listed conditions name the topic, screened by title.
 * _mondo: matching term in the Mondo Disease Ontology (release 2026-12-01, CC BY 4.0), the nearest term by name; some are broader than the simulated condition.
 */
window.RESEARCH = {
 "lad": [
  {
   "t": "2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines",
   "j": "Circulation",
   "y": 2025,
   "pmid": "40014670",
   "doi": "10.1161/CIR.0000000000001309",
   "kind": "Guideline",
   "tier": 1,
   "c": 915
  }
 ],
 "mvp": [
  {
   "t": "2020 ACC/AHA Guideline for the Management of Patients With Valvular Heart Disease: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines",
   "j": "Circulation",
   "y": 2021,
   "pmid": "33332150",
   "doi": "10.1161/CIR.0000000000000923",
   "kind": "Guideline",
   "tier": 1,
   "c": 2256
  },
  {
   "t": "EHRA expert consensus statement on arrhythmic mitral valve prolapse and mitral annular disjunction complex in collaboration with the ESC Council on valvular heart disease and the European Association of Cardiovascular Imaging endorsed cby the Heart Rhythm Society, by the Asia Pacific Heart Rhythm Society, and by the Latin American Heart Rhythm Society",
   "j": "Europace",
   "y": 2022,
   "pmid": "35951656",
   "doi": "10.1093/europace/euac125",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 216
  },
  {
   "t": "Mitral valve prolapse and sudden cardiac death: a systematic review and meta-analysis",
   "j": "Heart",
   "y": 2019,
   "pmid": "30242141",
   "doi": "10.1136/heartjnl-2017-312932",
   "kind": "Systematic review",
   "tier": 1,
   "c": 125
  }
 ],
 "intussusception": [
  {
   "t": "Management of intussusception in children: A systematic review",
   "j": "J Pediatr Surg",
   "y": 2021,
   "pmid": "33158508",
   "doi": "10.1016/j.jpedsurg.2020.09.055",
   "kind": "Systematic review",
   "tier": 1,
   "c": 91
  },
  {
   "t": "Adult intussusception: a systematic review of current literature",
   "j": "Langenbecks Arch Surg",
   "y": 2024,
   "pmid": "39085533",
   "doi": "10.1007/s00423-024-03429-2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 36
  },
  {
   "t": "A Practice Guideline for Postreduction Management of Intussusception of Children in the Emergency Department",
   "j": "Pediatr Emerg Care",
   "y": 2019,
   "pmid": "28146013",
   "doi": "10.1097/pec.0000000000001056",
   "kind": "Guideline",
   "tier": 1,
   "c": 7
  }
 ],
 "midgut": [
  {
   "t": "Imaging of malrotation in the neonate",
   "j": "Semin Ultrasound CT MR",
   "y": 2014,
   "pmid": "25454052",
   "doi": "10.1053/j.sult.2014.08.004",
   "kind": "Review",
   "tier": 2,
   "c": 16
  },
  {
   "t": "Ultrasound for the diagnosis of malrotation and volvulus in children and adolescents: a systematic review and meta-analysis",
   "j": "Arch Dis Child",
   "y": 2021,
   "pmid": "33879472",
   "doi": "10.1136/archdischild-2020-321082",
   "kind": "Systematic review",
   "tier": 1,
   "c": 33
  },
  {
   "t": "Adult Presentations of Congenital Midgut Malrotation: A Systematic Review",
   "j": "World J Surg",
   "y": 2020,
   "pmid": "32030442",
   "doi": "10.1007/s00268-020-05403-7",
   "kind": "Systematic review",
   "tier": 1,
   "c": 51
  }
 ],
 "sigmoid": [
  {
   "t": "WSES consensus guidelines on sigmoid volvulus management",
   "j": "World J Emerg Surg",
   "y": 2023,
   "pmid": "37189134",
   "doi": "10.1186/s13017-023-00502-x",
   "kind": "Guideline",
   "tier": 1,
   "c": 77,
   "oa": true
  }
 ],
 "aortic-dissection": [
  {
   "t": "2022 ACC/AHA Guideline for the Diagnosis and Management of Aortic Disease: A Report of the American Heart Association/American College of Cardiology Joint Committee on Clinical Practice Guidelines",
   "j": "Circulation",
   "y": 2022,
   "pmid": "36322642",
   "doi": "10.1161/CIR.0000000000001106",
   "kind": "Guideline",
   "tier": 1,
   "c": 1584
  },
  {
   "t": "2021 The American Association for Thoracic Surgery expert consensus document: Surgical treatment of acute type A aortic dissection",
   "j": "J Thorac Cardiovasc Surg",
   "y": 2021,
   "pmid": "34112502",
   "doi": "10.1016/j.jtcvs.2021.04.053",
   "kind": "Guideline",
   "tier": 1,
   "c": 264
  },
  {
   "t": "The Society of Thoracic Surgeons/American Association for Thoracic Surgery clinical practice guidelines on the management of type B aortic dissection",
   "j": "J Thorac Cardiovasc Surg",
   "y": 2022,
   "pmid": "35090765",
   "doi": "10.1016/j.jtcvs.2021.11.091",
   "kind": "Guideline",
   "tier": 1,
   "c": 115
  }
 ],
 "pulmonary-embolism": [
  {
   "t": "2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN Guideline for the Evaluation and Management of Acute Pulmonary Embolism in Adults: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines",
   "j": "J Am Coll Cardiol",
   "y": 2026,
   "pmid": "41712898",
   "doi": "10.1016/j.jacc.2025.11.005",
   "kind": "Guideline",
   "tier": 1,
   "c": 70
  },
  {
   "t": "2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism developed in collaboration with the European Respiratory Society (ERS)",
   "j": "Eur Heart J",
   "y": 2020,
   "pmid": "31504429",
   "doi": "10.1093/eurheartj/ehz405",
   "kind": "Guideline",
   "tier": 1,
   "c": 3460
  },
  {
   "t": "Prognostic value of right ventricular dysfunction or elevated cardiac biomarkers in patients with low-risk pulmonary embolism: a systematic review and meta-analysis",
   "j": "Eur Heart J",
   "y": 2019,
   "pmid": "30590531",
   "doi": "10.1093/eurheartj/ehy873",
   "kind": "Systematic review",
   "tier": 1,
   "c": 196,
   "oa": true
  }
 ],
 "cardiac-tamponade": [
  {
   "t": "2015 ESC Guidelines for the diagnosis and management of pericardial diseases: The Task Force for the Diagnosis and Management of Pericardial Diseases of the European Society of Cardiology (ESC)Endorsed by: The European Association for Cardio-Thoracic Surgery (EACTS)",
   "j": "Eur Heart J",
   "y": 2015,
   "pmid": "26320112",
   "doi": "10.1093/eurheartj/ehv318",
   "kind": "Guideline",
   "tier": 1,
   "c": 1582
  },
  {
   "t": "Pericardial Diseases: International Position Statement on New Concepts and Advances in Multimodality Cardiac Imaging",
   "j": "JACC Cardiovasc Imaging",
   "y": 2024,
   "pmid": "39111992",
   "doi": "10.1016/j.jcmg.2024.04.010",
   "kind": "Guideline",
   "tier": 1,
   "c": 138
  }
 ],
 "ruptured-aaa": [
  {
   "t": "The Society for Vascular Surgery practice guidelines on the care of patients with an abdominal aortic aneurysm",
   "j": "J Vasc Surg",
   "y": 2018,
   "pmid": "29268916",
   "doi": "10.1016/j.jvs.2017.10.044",
   "kind": "Guideline",
   "tier": 1,
   "c": 2125
  },
  {
   "t": "Western Vascular Society guidelines for transfer of patients with ruptured abdominal aortic aneurysm",
   "j": "J Vasc Surg",
   "y": 2017,
   "pmid": "28236914",
   "doi": "10.1016/j.jvs.2016.10.097",
   "kind": "Guideline",
   "tier": 1,
   "c": 18
  },
  {
   "t": "Editor's Choice - Endovascular vs. Open Repair for Abdominal Aortic Aneurysm: Systematic Review and Meta-analysis of Updated Peri-operative and Long Term Data of Randomised Controlled Trials",
   "j": "Eur J Vasc Endovasc Surg",
   "y": 2020,
   "pmid": "31899100",
   "doi": "10.1016/j.ejvs.2019.11.030",
   "kind": "Systematic review",
   "tier": 1,
   "c": 214
  }
 ],
 "ventricular-tachycardia": [
  {
   "t": "2017 AHA/ACC/HRS Guideline for Management of Patients With Ventricular Arrhythmias and the Prevention of Sudden Cardiac Death: A Report of the American College of Cardiology/American Heart Association Task Force on Clinical Practice Guidelines and the Heart Rhythm Society",
   "j": "Circulation",
   "y": 2018,
   "pmid": "29084731",
   "doi": "10.1161/CIR.0000000000000549",
   "kind": "Guideline",
   "tier": 1,
   "c": 718
  },
  {
   "t": "2022 ESC Guidelines for the management of patients with ventricular arrhythmias and the prevention of sudden cardiac death",
   "j": "Eur Heart J",
   "y": 2022,
   "pmid": "36017572",
   "doi": "10.1093/eurheartj/ehac262",
   "kind": "Guideline",
   "tier": 1,
   "c": 2317
  }
 ],
 "takotsubo": [
  {
   "t": "International Expert Consensus Document on Takotsubo Syndrome (Part I): Clinical Characteristics, Diagnostic Criteria, and Pathophysiology",
   "j": "Eur Heart J",
   "y": 2018,
   "pmid": "29850871",
   "doi": "10.1093/eurheartj/ehy076",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 1156,
   "oa": true
  },
  {
   "t": "International Expert Consensus Document on Takotsubo Syndrome (Part II): Diagnostic Workup, Outcome, and Management",
   "j": "Eur Heart J",
   "y": 2018,
   "pmid": "29850820",
   "doi": "10.1093/eurheartj/ehy077",
   "kind": "Guideline",
   "tier": 1,
   "c": 650,
   "oa": true
  },
  {
   "t": "Pathophysiology of Takotsubo syndrome - a joint scientific statement from the Heart Failure Association Takotsubo Syndrome Study Group and Myocardial Function Working Group of the European Society of Cardiology - Part 1: overview and the central role for catecholamines and sympathetic nervous system",
   "j": "Eur J Heart Fail",
   "y": 2022,
   "pmid": "34907620",
   "doi": "10.1002/ejhf.2400",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 83
  }
 ],
 "rv-infarction": [
  {
   "t": "Right Ventricular Myocardial Infarction-A Tale of Two Ventricles: JACC Focus Seminar 1/5",
   "j": "J Am Coll Cardiol",
   "y": 2024,
   "pmid": "38692829",
   "doi": "10.1016/j.jacc.2023.09.839",
   "kind": "Review",
   "tier": 2,
   "c": 21
  },
  {
   "t": "Adverse events from nitrate administration during right ventricular myocardial infarction: a systematic review and meta-analysis",
   "j": "Emerg Med J",
   "y": 2023,
   "pmid": "36180168",
   "doi": "10.1136/emermed-2021-212294",
   "kind": "Systematic review",
   "tier": 1,
   "c": 5
  },
  {
   "t": "Kussmaul's sign for the diagnosis of right ventricular myocardial infarction: a systematic review and meta-analysis of diagnostic test accuracy studies",
   "j": "CJEM",
   "y": 2021,
   "pmid": "33709353",
   "doi": "10.1007/s43678-020-00012-8",
   "kind": "Systematic review",
   "tier": 1
  }
 ],
 "myocarditis": [
  {
   "t": "2025 ESC Guidelines for the management of myocarditis and pericarditis",
   "j": "Eur Heart J",
   "y": 2025,
   "pmid": "40878297",
   "doi": "10.1093/eurheartj/ehaf192",
   "kind": "Guideline",
   "tier": 1,
   "c": 402
  },
  {
   "t": "Recognition and Initial Management of Fulminant Myocarditis: A Scientific Statement From the American Heart Association",
   "j": "Circulation",
   "y": 2020,
   "pmid": "31902242",
   "doi": "10.1161/cir.0000000000000745",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 500
  },
  {
   "t": "Management of Acute Myocarditis and Chronic Inflammatory Cardiomyopathy: An Expert Consensus Document",
   "j": "Circ Heart Fail",
   "y": 2020,
   "pmid": "33176455",
   "doi": "10.1161/circheartfailure.120.007405",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 612
  }
 ],
 "acute-limb-ischemia": [
  {
   "t": "Editor's Choice - European Society for Vascular Surgery (ESVS) 2020 Clinical Practice Guidelines on the Management of Acute Limb Ischaemia",
   "j": "Eur J Vasc Endovasc Surg",
   "y": 2020,
   "pmid": "31899099",
   "doi": "10.1016/j.ejvs.2019.09.006",
   "kind": "Guideline",
   "tier": 1,
   "c": 356
  },
  {
   "t": "A systematic review and meta-analysis of endovascular and surgical revascularization techniques in acute limb ischemia",
   "j": "J Vasc Surg",
   "y": 2020,
   "pmid": "31353270",
   "doi": "10.1016/j.jvs.2019.05.031",
   "kind": "Systematic review",
   "tier": 1,
   "c": 45
  }
 ],
 "complete-heart-block": [
  {
   "t": "2018 ACC/AHA/HRS Guideline on the Evaluation and Management of Patients With Bradycardia and Cardiac Conduction Delay: A Report of the American College of Cardiology/American Heart Association Task Force on Clinical Practice Guidelines and the Heart Rhythm Society",
   "j": "Circulation",
   "y": 2019,
   "pmid": "30586772",
   "doi": "10.1161/cir.0000000000000628",
   "kind": "Guideline",
   "tier": 1,
   "c": 503
  }
 ],
 "scad": [
  {
   "t": "Spontaneous Coronary Artery Dissection: Current State of the Science: A Scientific Statement From the American Heart Association",
   "j": "Circulation",
   "y": 2018,
   "pmid": "29472380",
   "doi": "10.1161/CIR.0000000000000564",
   "kind": "Guideline",
   "tier": 1,
   "c": 1001
  },
  {
   "t": "European Society of Cardiology, acute cardiovascular care association, SCAD study group: a position paper on spontaneous coronary artery dissection",
   "j": "Eur Heart J",
   "y": 2018,
   "pmid": "29481627",
   "doi": "10.1093/eurheartj/ehy080",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 525
  }
 ],
 "papillary-muscle-rupture": [
  {
   "t": "Mechanical Complications of Acute Myocardial Infarction: A Scientific Statement From the American Heart Association",
   "j": "Circulation",
   "y": 2021,
   "pmid": "34126755",
   "doi": "10.1161/CIR.0000000000000985",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 347
  },
  {
   "t": "Mechanical Complications of Myocardial Infarction",
   "j": "Am J Med",
   "y": 2022,
   "pmid": "36075485",
   "doi": "10.1016/j.amjmed.2022.08.017",
   "kind": "Review",
   "tier": 2,
   "c": 66
  }
 ],
 "tension-pneumothorax": [
  {
   "t": "Joint ERS/EACTS/ESTS clinical practice guidelines on adults with spontaneous pneumothorax",
   "j": "Eur Respir J",
   "y": 2024,
   "pmid": "38806203",
   "doi": "10.1183/13993003.00797-2023",
   "kind": "Guideline",
   "tier": 1,
   "c": 76
  },
  {
   "t": "Management of Spontaneous Pneumothorax and Post-Interventional Pneumothorax: German S3 Guideline",
   "j": "Respiration",
   "y": 2019,
   "pmid": "30041191",
   "doi": "10.1159/000490179",
   "kind": "Guideline",
   "tier": 1,
   "c": 45
  }
 ],
 "status-asthmaticus": [
  {
   "t": "Noninvasive Ventilation in Acute Asthma Exacerbations: A Systematic Review",
   "j": "Ann Am Thorac Soc",
   "y": 2025,
   "pmid": "39642363",
   "doi": "10.1513/AnnalsATS.202407-799OC",
   "kind": "Systematic review",
   "tier": 1,
   "c": 4
  },
  {
   "t": "Oral systemic corticosteroids in children with acute asthma exacerbations: a systematic review and network meta-analysis",
   "j": "Arch Dis Child",
   "y": 2025,
   "pmid": "40484453",
   "doi": "10.1136/archdischild-2024-327523",
   "kind": "Systematic review",
   "tier": 1,
   "c": 1
  }
 ],
 "acute-heart-failure": [
  {
   "t": "Expert consensus document: Echocardiography and lung ultrasonography for the assessment and management of acute heart failure",
   "j": "Nat Rev Cardiol",
   "y": 2017,
   "pmid": "28447662",
   "doi": "10.1038/nrcardio.2017.56",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 133,
   "oa": true
  },
  {
   "t": "Pre-discharge and early post-discharge management of patients hospitalized for acute heart failure: A scientific statement by the Heart Failure Association of the ESC",
   "j": "Eur J Heart Fail",
   "y": 2023,
   "pmid": "37448210",
   "doi": "10.1002/ejhf.2888",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 102
  },
  {
   "t": "Lung Ultrasound for the Emergency Diagnosis of Pneumonia, Acute Heart Failure, and Exacerbations of Chronic Obstructive Pulmonary Disease/Asthma in Adults: A Systematic Review and Meta-analysis",
   "j": "J Emerg Med",
   "y": 2019,
   "pmid": "30314929",
   "doi": "10.1016/j.jemermed.2018.09.009",
   "kind": "Systematic review",
   "tier": 1,
   "c": 118
  }
 ],
 "copd-exacerbation": [
  {
   "t": "Management of COPD exacerbations: a European Respiratory Society/American Thoracic Society guideline",
   "j": "Eur Respir J",
   "y": 2017,
   "pmid": "28298398",
   "doi": "10.1183/13993003.00791-2016",
   "kind": "Guideline",
   "tier": 1,
   "c": 398
  },
  {
   "t": "Prevention of COPD exacerbations: a European Respiratory Society/American Thoracic Society guideline",
   "j": "Eur Respir J",
   "y": 2017,
   "pmid": "28889106",
   "doi": "10.1183/13993003.02265-2016",
   "kind": "Guideline",
   "tier": 1,
   "c": 140
  }
 ],
 "ards": [
  {
   "t": "An Update on Management of Adult Patients with Acute Respiratory Distress Syndrome: An Official American Thoracic Society Clinical Practice Guideline",
   "j": "Am J Respir Crit Care Med",
   "y": 2024,
   "pmid": "38032683",
   "doi": "10.1164/rccm.202311-2011ST",
   "kind": "Guideline",
   "tier": 1,
   "c": 267,
   "oa": true
  },
  {
   "t": "An Official American Thoracic Society/European Society of Intensive Care Medicine/Society of Critical Care Medicine Clinical Practice Guideline: Mechanical Ventilation in Adult Patients with Acute Respiratory Distress Syndrome",
   "j": "Am J Respir Crit Care Med",
   "y": 2017,
   "pmid": "28459336",
   "doi": "10.1164/rccm.201703-0548ST",
   "kind": "Guideline",
   "tier": 1,
   "c": 1168
  },
  {
   "t": "ESICM guidelines on acute respiratory distress syndrome: definition, phenotyping and respiratory support strategies",
   "j": "Intensive Care Med",
   "y": 2023,
   "pmid": "37326646",
   "doi": "10.1007/s00134-023-07050-7",
   "kind": "Guideline",
   "tier": 1,
   "c": 792,
   "oa": true
  }
 ],
 "massive-hemoptysis": [
  {
   "t": "Evaluation and management of hemoptysis",
   "j": "JAAPA",
   "y": 2025,
   "pmid": "40924566",
   "doi": "10.1097/01.JAA.0000000000000252",
   "kind": "Review",
   "tier": 2,
   "c": 4
  },
  {
   "t": "Nebulized Tranexamic Acid in the Management of Hemoptysis: An Integrative Review",
   "j": "Lung",
   "y": 2025,
   "pmid": "39841268",
   "doi": "10.1007/s00408-024-00780-5",
   "kind": "Systematic review",
   "tier": 1,
   "c": 7
  },
  {
   "t": "Chinese Expert Recommendation for Diagnosis and Treatment of Massive Hemoptysis",
   "j": "Respiration",
   "y": 2020,
   "pmid": "31509823",
   "doi": "10.1159/000502156",
   "kind": "Guideline",
   "tier": 1,
   "c": 29
  },
  {
   "t": "Effects of Tranexamic Acid on Hemoptysis: A Systematic Review and Meta-Analysis of Randomized Controlled Trials",
   "j": "Clin Drug Investig",
   "y": 2020,
   "pmid": "32661913",
   "doi": "10.1007/s40261-020-00946-y",
   "kind": "Systematic review",
   "tier": 1,
   "c": 25
  }
 ],
 "severe-pneumonia": [
  {
   "t": "Diagnosis and Management of Community-acquired Pneumonia: An Official American Thoracic Society Clinical Practice Guideline",
   "j": "Am J Respir Crit Care Med",
   "y": 2026,
   "pmid": "40679934",
   "doi": "10.1164/rccm.202507-1692ST",
   "kind": "Guideline",
   "tier": 1,
   "c": 127
  },
  {
   "t": "Diagnosis and Treatment of Adults with Community-acquired Pneumonia. An Official Clinical Practice Guideline of the American Thoracic Society and Infectious Diseases Society of America",
   "j": "Am J Respir Crit Care Med",
   "y": 2019,
   "pmid": "31573350",
   "doi": "10.1164/rccm.201908-1581ST",
   "kind": "Guideline",
   "tier": 1,
   "c": 2638,
   "oa": true
  },
  {
   "t": "ERS/ESICM/ESCMID/ALAT guidelines for the management of severe community-acquired pneumonia",
   "j": "Intensive Care Med",
   "y": 2023,
   "pmid": "37012484",
   "doi": "10.1007/s00134-023-07033-8",
   "kind": "Guideline",
   "tier": 1,
   "c": 245,
   "oa": true
  }
 ],
 "ace-angioedema": [
  {
   "t": "Definition, acronyms, nomenclature, and classification of angioedema (DANCE): AAAAI, ACAAI, ACARE, and APAAACI DANCE consensus",
   "j": "J Allergy Clin Immunol",
   "y": 2024,
   "pmid": "38670233",
   "doi": "10.1016/j.jaci.2024.03.024",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 91
  },
  {
   "t": "Effect of icatibant on angiotensin-converting enzyme inhibitor-induced angioedema: A meta-analysis of randomized controlled trials",
   "j": "J Clin Pharm Ther",
   "y": 2019,
   "pmid": "31290163",
   "doi": "10.1111/jcpt.12997",
   "kind": "Systematic review",
   "tier": 1,
   "c": 20
  }
 ],
 "ludwigs-angina": [
  {
   "t": "Controversies in the management of deep neck space infection in children: an evidence-based review",
   "j": "Clin Otolaryngol",
   "y": 2017,
   "pmid": "27288654",
   "doi": "10.1111/coa.12692",
   "kind": "Review",
   "tier": 2,
   "c": 64
  }
 ],
 "ischemic-stroke": [
  {
   "t": "Guidelines for the Early Management of Patients With Acute Ischemic Stroke: 2019 Update to the 2018 Guidelines for the Early Management of Acute Ischemic Stroke: A Guideline for Healthcare Professionals From the American Heart Association/American Stroke Association",
   "j": "Stroke",
   "y": 2019,
   "pmid": "31662037",
   "doi": "10.1161/str.0000000000000211",
   "kind": "Guideline",
   "tier": 1,
   "c": 5345
  },
  {
   "t": "Multisociety Consensus Quality Improvement Revised Consensus Statement for Endovascular Therapy of Acute Ischemic Stroke",
   "j": "Int J Stroke",
   "y": 2018,
   "pmid": "29786478",
   "doi": "10.1177/1747493018778713",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 1138
  },
  {
   "t": "Evidence that Tenecteplase Is Noninferior to Alteplase for Acute Ischemic Stroke: Meta-Analysis of 5 Randomized Trials",
   "j": "Stroke",
   "y": 2019,
   "pmid": "31318627",
   "doi": "10.1161/strokeaha.119.025080",
   "kind": "Systematic review",
   "tier": 1,
   "c": 177
  }
 ],
 "intracerebral-hemorrhage": [
  {
   "t": "2022 Guideline for the Management of Patients With Spontaneous Intracerebral Hemorrhage: A Guideline From the American Heart Association/American Stroke Association",
   "j": "Stroke",
   "y": 2022,
   "pmid": "35579034",
   "doi": "10.1161/str.0000000000000407",
   "kind": "Guideline",
   "tier": 1,
   "c": 1364
  },
  {
   "t": "European Stroke Organisation Guideline on Reversal of Oral Anticoagulants in Acute Intracerebral Haemorrhage",
   "j": "Eur Stroke J",
   "y": 2019,
   "pmid": "31903428",
   "doi": "10.1177/2396987319849763",
   "kind": "Guideline",
   "tier": 1,
   "c": 117
  },
  {
   "t": "Absolute risk and predictors of the growth of acute spontaneous intracerebral haemorrhage: a systematic review and meta-analysis of individual patient data",
   "j": "Lancet Neurol",
   "y": 2018,
   "pmid": "30120039",
   "doi": "10.1016/s1474-4422(18)30253-9",
   "kind": "Systematic review",
   "tier": 1,
   "c": 364,
   "oa": true
  }
 ],
 "subarachnoid-hemorrhage": [
  {
   "t": "2023 Guideline for the Management of Patients With Aneurysmal Subarachnoid Hemorrhage: A Guideline From the American Heart Association/American Stroke Association",
   "j": "Stroke",
   "y": 2023,
   "pmid": "37212182",
   "doi": "10.1161/str.0000000000000436",
   "kind": "Guideline",
   "tier": 1,
   "c": 957
  },
  {
   "t": "Guidelines for the Neurocritical Care Management of Aneurysmal Subarachnoid Hemorrhage",
   "j": "Neurocrit Care",
   "y": 2023,
   "pmid": "37202712",
   "doi": "10.1007/s12028-023-01713-5",
   "kind": "Guideline",
   "tier": 1,
   "c": 171
  }
 ],
 "bacterial-meningitis": [
  {
   "t": "ESCMID guideline: diagnosis and treatment of acute bacterial meningitis",
   "j": "Clin Microbiol Infect",
   "y": 2016,
   "pmid": "27062097",
   "doi": "10.1016/j.cmi.2016.01.007",
   "kind": "Guideline",
   "tier": 1,
   "c": 599
  },
  {
   "t": "Global etiology of bacterial meningitis: A systematic review and meta-analysis",
   "j": "PLoS One",
   "y": 2018,
   "pmid": "29889859",
   "doi": "10.1371/journal.pone.0198772",
   "kind": "Systematic review",
   "tier": 1,
   "c": 184,
   "oa": true
  }
 ],
 "epidural-hematoma": [
  {
   "t": "Conservative vs. Surgical Management of Post-Traumatic Epidural Hematoma: A Case and Review of Literature",
   "j": "Am J Case Rep",
   "y": 2015,
   "pmid": "26567227",
   "doi": "10.12659/ajcr.895231",
   "kind": "Review",
   "tier": 2,
   "c": 20,
   "oa": true
  }
 ],
 "subdural-hematoma": [
  {
   "t": "Prognosis of Acute Subdural Hematoma in the Elderly: A Systematic Review",
   "j": "J Neurotrauma",
   "y": 2019,
   "pmid": "29943683",
   "doi": "10.1089/neu.2018.5829",
   "kind": "Systematic review",
   "tier": 1,
   "c": 42
  },
  {
   "t": "Acute subdural haematoma in the elderly: to operate or not to operate? A systematic review and meta-analysis of outcomes following surgery",
   "j": "BMJ Open",
   "y": 2021,
   "pmid": "34862284",
   "doi": "10.1136/bmjopen-2021-050786",
   "kind": "Systematic review",
   "tier": 1,
   "c": 35,
   "oa": true
  }
 ],
 "status-epilepticus": [
  {
   "t": "Evidence-Based Guideline: Treatment of Convulsive Status Epilepticus in Children and Adults: Report of the Guideline Committee of the American Epilepsy Society",
   "j": "Epilepsy Curr",
   "y": 2016,
   "pmid": "26900382",
   "doi": "10.5698/1535-7597-16.1.48",
   "kind": "Guideline",
   "tier": 1,
   "c": 845
  },
  {
   "t": "International consensus recommendations for management of New Onset Refractory Status Epilepticus (NORSE) including Febrile Infection-Related Epilepsy Syndrome (FIRES): Summary and Clinical Tools",
   "j": "Epilepsia",
   "y": 2022,
   "pmid": "35951466",
   "doi": "10.1111/epi.17391",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 123
  }
 ],
 "basilar-artery-occlusion": [
  {
   "t": "European Stroke Organisation and European Society for Minimally Invasive Neurological Therapy guideline on acute management of basilar artery occlusion",
   "j": "Eur Stroke J",
   "y": 2024,
   "pmid": "38752743",
   "doi": "10.1177/23969873241257223",
   "kind": "Guideline",
   "tier": 1,
   "c": 40,
   "oa": true
  },
  {
   "t": "Endovascular treatment with or without intravenous alteplase for acute ischaemic stroke due to basilar artery occlusion",
   "j": "Stroke Vasc Neurol",
   "y": 2022,
   "pmid": "34880112",
   "doi": "10.1136/svn-2021-001242",
   "kind": "Systematic review",
   "tier": 1,
   "c": 38,
   "oa": true
  }
 ],
 "hsv-encephalitis": [
  {
   "t": "Steroids for the treatment of viral encephalitis: a systematic literature review and meta-analysis",
   "j": "J Neurol",
   "y": 2023,
   "pmid": "37060361",
   "doi": "10.1007/s00415-023-11715-0",
   "kind": "Systematic review",
   "tier": 1,
   "c": 42,
   "oa": true
  }
 ],
 "cerebral-venous-thrombosis": [
  {
   "t": "European Stroke Organization guideline for the diagnosis and treatment of cerebral venous thrombosis - endorsed by the European Academy of Neurology",
   "j": "Eur J Neurol",
   "y": 2017,
   "pmid": "28833980",
   "doi": "10.1111/ene.13381",
   "kind": "Guideline",
   "tier": 1,
   "c": 412
  },
  {
   "t": "Diagnosis and Management of Cerebral Venous Thrombosis: A Scientific Statement From the American Heart Association",
   "j": "Stroke",
   "y": 2024,
   "pmid": "38284265",
   "doi": "10.1161/str.0000000000000456",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 187
  }
 ],
 "myasthenic-crisis": [
  {
   "t": "International consensus guidance for management of myasthenia gravis: Executive summary",
   "j": "Neurology",
   "y": 2016,
   "pmid": "27358333",
   "doi": "10.1212/wnl.0000000000002790",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 850,
   "oa": true
  }
 ],
 "guillain-barre": [
  {
   "t": "European Academy of Neurology/Peripheral Nerve Society Guideline on diagnosis and treatment of Guillain-Barré syndrome",
   "j": "Eur J Neurol",
   "y": 2023,
   "pmid": "37814552",
   "doi": "10.1111/ene.16073",
   "kind": "Guideline",
   "tier": 1,
   "c": 139
  },
  {
   "t": "Triggers of Guillain-Barré Syndrome: Campylobacter jejuni Predominates",
   "j": "Int J Mol Sci",
   "y": 2022,
   "pmid": "36430700",
   "doi": "10.3390/ijms232214222",
   "kind": "Systematic review",
   "tier": 1,
   "c": 134,
   "oa": true
  }
 ],
 "mesenteric-ischemia": [
  {
   "t": "Acute mesenteric ischemia: updated guidelines of the World Society of Emergency Surgery",
   "j": "World J Emerg Surg",
   "y": 2022,
   "pmid": "36261857",
   "doi": "10.1186/s13017-022-00443-x",
   "kind": "Guideline",
   "tier": 1,
   "c": 244,
   "oa": true
  },
  {
   "t": "ESTES guidelines: acute mesenteric ischaemia",
   "j": "Eur J Trauma Emerg Surg",
   "y": 2016,
   "pmid": "26820988",
   "doi": "10.1007/s00068-016-0634-0",
   "kind": "Guideline",
   "tier": 1,
   "c": 225,
   "oa": true
  }
 ],
 "severe-acute-pancreatitis": [
  {
   "t": "2019 WSES guidelines for the management of severe acute pancreatitis",
   "j": "World J Emerg Surg",
   "y": 2019,
   "pmid": "31210778",
   "doi": "10.1186/s13017-019-0247-0",
   "kind": "Guideline",
   "tier": 1,
   "c": 551,
   "oa": true
  },
  {
   "t": "American College of Gastroenterology Guidelines: Management of Acute Pancreatitis",
   "j": "Am J Gastroenterol",
   "y": 2024,
   "pmid": "38857482",
   "doi": "10.14309/ajg.0000000000002645",
   "kind": "Guideline",
   "tier": 1,
   "c": 421
  },
  {
   "t": "American Gastroenterological Association Institute Guideline on Initial Management of Acute Pancreatitis",
   "j": "Gastroenterology",
   "y": 2018,
   "pmid": "29409760",
   "doi": "10.1053/j.gastro.2018.01.032",
   "kind": "Guideline",
   "tier": 1,
   "c": 601
  }
 ],
 "perforated-ulcer": [
  {
   "t": "Laparoscopic Repair for Perforated Peptic Ulcer Disease Has Better Outcomes Than Open Repair",
   "j": "J Gastrointest Surg",
   "y": 2019,
   "pmid": "30465190",
   "doi": "10.1007/s11605-018-4047-8",
   "kind": "Systematic review",
   "tier": 1,
   "c": 42
  },
  {
   "t": "A systematic review and meta-analysis comparing postoperative outcomes of laparoscopic versus open omental patch repair of perforated peptic ulcer",
   "j": "J Trauma Acute Care Surg",
   "y": 2023,
   "pmid": "36252181",
   "doi": "10.1097/ta.0000000000003799",
   "kind": "Systematic review",
   "tier": 1,
   "c": 26
  }
 ],
 "ascending-cholangitis": [
  {
   "t": "Tokyo Guidelines 2018: updated Tokyo Guidelines for the management of acute cholangitis/acute cholecystitis",
   "j": "J Hepatobiliary Pancreat Sci",
   "y": 2018,
   "pmid": "29334699",
   "doi": "10.1002/jhbp.526",
   "kind": "Guideline",
   "tier": 1,
   "c": 43
  },
  {
   "t": "Emergent versus urgent ERCP in acute cholangitis: a systematic review and meta-analysis",
   "j": "Gastrointest Endosc",
   "y": 2020,
   "pmid": "31628955",
   "doi": "10.1016/j.gie.2019.09.040",
   "kind": "Systematic review",
   "tier": 1,
   "c": 50
  }
 ],
 "boerhaave": [
  {
   "t": "The Society of Thoracic Surgeons (2026) Expert Consensus Document on Management of Esophageal Perforation",
   "j": "Ann Thorac Surg",
   "y": 2026,
   "pmid": "42753881",
   "doi": "10.1016/j.athoracsur.2026.08.015",
   "kind": "Guideline",
   "tier": 1
  },
  {
   "t": "Early diagnosis is associated with improved clinical outcomes in benign esophageal perforation: an individual patient data meta-analysis",
   "j": "Surg Endosc",
   "y": 2021,
   "pmid": "32681374",
   "doi": "10.1007/s00464-020-07806-y",
   "kind": "Systematic review",
   "tier": 1,
   "c": 26,
   "oa": true
  },
  {
   "t": "Initial management of oesophageal perforation: recommendations based on a systematic review and two-stage consensus method",
   "j": "BJS Open",
   "y": 2026,
   "pmid": "43050347",
   "doi": "10.1093/bjsopen/zrag184",
   "kind": "Consensus statement",
   "tier": 1,
   "oa": true
  }
 ],
 "variceal-bleed": [
  {
   "t": "Baveno VII - Renewing consensus in portal hypertension",
   "j": "J Hepatol",
   "y": 2022,
   "pmid": "35120736",
   "doi": "10.1016/j.jhep.2021.12.022",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 2326
  },
  {
   "t": "Endoscopic diagnosis and management of esophagogastric variceal hemorrhage: European Society of Gastrointestinal Endoscopy (ESGE) Guideline",
   "j": "Endoscopy",
   "y": 2022,
   "pmid": "36174643",
   "doi": "10.1055/a-1939-4887",
   "kind": "Guideline",
   "tier": 1,
   "c": 217
  },
  {
   "t": "Effects of Early Placement of Transjugular Portosystemic Shunts in Patients With High-Risk Acute Variceal Bleeding: a Meta-analysis of Individual Patient Data",
   "j": "Gastroenterology",
   "y": 2021,
   "pmid": "32980344",
   "doi": "10.1053/j.gastro.2020.09.026",
   "kind": "Systematic review",
   "tier": 1,
   "c": 130
  }
 ],
 "ulcer-bleed": [
  {
   "t": "Management of Nonvariceal Upper Gastrointestinal Bleeding: Guideline Recommendations From the International Consensus Group",
   "j": "Ann Intern Med",
   "y": 2019,
   "pmid": "31634917",
   "doi": "10.7326/m19-1795",
   "kind": "Guideline",
   "tier": 1,
   "c": 420
  },
  {
   "t": "Management of acute upper gastrointestinal bleeding",
   "j": "BMJ",
   "y": 2019,
   "pmid": "30910853",
   "doi": "10.1136/bmj.l536",
   "kind": "Review",
   "tier": 2,
   "c": 170
  }
 ],
 "toxic-megacolon": [
  {
   "t": "Review article: acute severe ulcerative colitis - evidence-based consensus statements",
   "j": "Aliment Pharmacol Ther",
   "y": 2016,
   "pmid": "27226344",
   "doi": "10.1111/apt.13670",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 64
  },
  {
   "t": "Systematic review with meta-analysis: mortality in acute severe ulcerative colitis",
   "j": "Aliment Pharmacol Ther",
   "y": 2020,
   "pmid": "31821584",
   "doi": "10.1111/apt.15592",
   "kind": "Systematic review",
   "tier": 1,
   "c": 89
  }
 ],
 "strangulated-hernia": [
  {
   "t": "2017 update of the WSES guidelines for emergency repair of complicated abdominal wall hernias",
   "j": "World J Emerg Surg",
   "y": 2017,
   "pmid": "28804507",
   "doi": "10.1186/s13017-017-0149-y",
   "kind": "Guideline",
   "tier": 1,
   "c": 117,
   "oa": true
  },
  {
   "t": "Mortality after emergency versus elective groin hernia repair: a systematic review and meta-analysis",
   "j": "Surg Endosc",
   "y": 2022,
   "pmid": "35641700",
   "doi": "10.1007/s00464-022-09327-2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 27
  }
 ],
 "perforated-appendicitis": [
  {
   "t": "Diagnosis and treatment of acute appendicitis: 2020 update of the WSES Jerusalem guidelines",
   "j": "World J Emerg Surg",
   "y": 2020,
   "pmid": "32295644",
   "doi": "10.1186/s13017-020-00306-3",
   "kind": "Guideline",
   "tier": 1,
   "c": 884,
   "oa": true
  },
  {
   "t": "Antibiotic Treatment and Appendectomy for Uncomplicated Acute Appendicitis in Adults and Children: A Systematic Review and Meta-analysis",
   "j": "Ann Surg",
   "y": 2019,
   "pmid": "30720508",
   "doi": "10.1097/sla.0000000000003225",
   "kind": "Systematic review",
   "tier": 1,
   "c": 197
  }
 ],
 "sbp": [
  {
   "t": "Diagnosis, Evaluation, and Management of Ascites, Spontaneous Bacterial Peritonitis and Hepatorenal Syndrome: 2021 Practice Guidance by the American Association for the Study of Liver Diseases",
   "j": "Hepatology",
   "y": 2021,
   "pmid": "33942342",
   "doi": "10.1002/hep.31884",
   "kind": "Guideline",
   "tier": 1,
   "c": 587
  },
  {
   "t": "An Epidemiological Meta-Analysis on the Worldwide Prevalence, Resistance, and Outcomes of Spontaneous Bacterial Peritonitis in Cirrhosis",
   "j": "Front Med (Lausanne)",
   "y": 2021,
   "pmid": "34422858",
   "doi": "10.3389/fmed.2021.693652",
   "kind": "Systematic review",
   "tier": 1,
   "c": 41,
   "oa": true
  }
 ],
 "septic-shock": [
  {
   "t": "Surviving sepsis campaign: international guidelines for management of sepsis and septic shock 2021",
   "j": "Intensive Care Med",
   "y": 2021,
   "pmid": "34599691",
   "doi": "10.1007/s00134-021-06506-y",
   "kind": "Guideline",
   "tier": 1,
   "c": 3878,
   "oa": true
  },
  {
   "t": "Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock: 2016",
   "j": "Intensive Care Med",
   "y": 2017,
   "pmid": "28101605",
   "doi": "10.1007/s00134-017-4683-6",
   "kind": "Guideline",
   "tier": 1,
   "c": 4287
  },
  {
   "t": "The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)",
   "j": "JAMA",
   "y": 2016,
   "pmid": "26903338",
   "doi": "10.1001/jama.2016.0287",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 19522
  }
 ],
 "necrotizing-fasciitis": [
  {
   "t": "Necrotizing soft-tissue infections survival guide in adult patients: A position statement by the Global Alliance for Infections in Surgery",
   "j": "J Trauma Acute Care Surg",
   "y": 2026,
   "pmid": "41417687",
   "doi": "10.1097/ta.0000000000004833",
   "kind": "Guideline",
   "tier": 1,
   "c": 10
  },
  {
   "t": "Time is of the essence when treating necrotizing soft tissue infections: a systematic review and meta-analysis",
   "j": "World J Emerg Surg",
   "y": 2020,
   "pmid": "31921330",
   "doi": "10.1186/s13017-019-0286-6",
   "kind": "Systematic review",
   "tier": 1,
   "c": 141,
   "oa": true
  }
 ],
 "meningococcemia": [
  {
   "t": "Global Meningococcal Initiative: guidelines for diagnosis and confirmation of invasive meningococcal disease",
   "j": "Epidemiol Infect",
   "y": 2016,
   "pmid": "27357022",
   "doi": "10.1017/s0950268816001308",
   "kind": "Guideline",
   "tier": 1,
   "c": 18,
   "oa": true
  },
  {
   "t": "Case fatality rates of invasive meningococcal disease by serogroup and age: A systematic review and meta-analysis",
   "j": "Vaccine",
   "y": 2019,
   "pmid": "30987851",
   "doi": "10.1016/j.vaccine.2019.04.020",
   "kind": "Systematic review",
   "tier": 1,
   "c": 178
  }
 ],
 "toxic-shock": [
  {
   "t": "Polyspecific Intravenous Immunoglobulin in Clindamycin-treated Patients With Streptococcal Toxic Shock Syndrome: A Systematic Review and Meta-analysis",
   "j": "Clin Infect Dis",
   "y": 2018,
   "pmid": "29788397",
   "doi": "10.1093/cid/ciy401",
   "kind": "Systematic review",
   "tier": 1,
   "c": 149,
   "oa": true
  },
  {
   "t": "Prognostic factors for streptococcal toxic shock syndrome: systematic review and meta-analysis",
   "j": "BMJ Open",
   "y": 2022,
   "pmid": "36456018",
   "doi": "10.1136/bmjopen-2022-063023",
   "kind": "Systematic review",
   "tier": 1,
   "c": 25,
   "oa": true
  }
 ],
 "severe-malaria": [
  {
   "t": "The impact of delayed treatment of uncomplicated P. falciparum malaria on progression to severe malaria: A systematic review and a pooled multicentre individual-patient meta-analysis",
   "j": "PLoS Med",
   "y": 2020,
   "pmid": "33075101",
   "doi": "10.1371/journal.pmed.1003359",
   "kind": "Systematic review",
   "tier": 1,
   "c": 102,
   "oa": true
  }
 ],
 "infective-endocarditis": [
  {
   "t": "2016 The American Association for Thoracic Surgery (AATS) consensus guidelines: Surgical treatment of infective endocarditis: Executive summary",
   "j": "J Thorac Cardiovasc Surg",
   "y": 2017,
   "pmid": "28365016",
   "doi": "10.1016/j.jtcvs.2016.09.093",
   "kind": "Guideline",
   "tier": 1,
   "c": 287
  },
  {
   "t": "Association of Vegetation Size With Embolic Risk in Patients With Infective Endocarditis: A Systematic Review and Meta-analysis",
   "j": "JAMA Intern Med",
   "y": 2018,
   "pmid": "29459947",
   "doi": "10.1001/jamainternmed.2017.8653",
   "kind": "Systematic review",
   "tier": 1,
   "c": 129
  }
 ],
 "ten": [
  {
   "t": "U.K. guidelines for the management of Stevens-Johnson syndrome/toxic epidermal necrolysis in adults 2016",
   "j": "Br J Dermatol",
   "y": 2016,
   "pmid": "27317286",
   "doi": "10.1111/bjd.14530",
   "kind": "Guideline",
   "tier": 1,
   "c": 196
  },
  {
   "t": "Treating toxic epidermal necrolysis with systemic immunomodulating therapies: A systematic review and network meta-analysis",
   "j": "J Am Acad Dermatol",
   "y": 2021,
   "pmid": "32898587",
   "doi": "10.1016/j.jaad.2020.08.122",
   "kind": "Systematic review",
   "tier": 1,
   "c": 73
  }
 ],
 "tetanus": [
  {
   "t": "Tetanus: recognition and management",
   "j": "Lancet Infect Dis",
   "y": 2025,
   "pmid": "40543524",
   "doi": "10.1016/s1473-3099(25)00292-0",
   "kind": "Review",
   "tier": 2,
   "c": 32,
   "oa": true
  },
  {
   "t": "Safety and efficacy of Magnesium Sulfate in the management of Tetanus: A systematic review",
   "j": "Trop Med Int Health",
   "y": 2021,
   "pmid": "34403179",
   "doi": "10.1111/tmi.13667",
   "kind": "Systematic review",
   "tier": 1,
   "c": 11
  },
  {
   "t": "Contemporary management of severe generalized tetanus: an evidence-based review",
   "j": "Infection",
   "y": 2026,
   "pmid": "42975860",
   "doi": "10.1007/s15010-026-03027-y",
   "kind": "Review",
   "tier": 2
  }
 ],
 "spinal-epidural-abscess": [
  {
   "t": "Extensive Spinal Epidural Abscess: A Systematic Review of Risk Factors, Clinical Presentation, and Management with a Case Illustration",
   "j": "World Neurosurg",
   "y": 2024,
   "pmid": "38906469",
   "doi": "10.1016/j.wneu.2024.06.073",
   "kind": "Systematic review",
   "tier": 1,
   "c": 5
  },
  {
   "t": "Clinical Characteristics of Patients With Spinal Epidural Abscess: A Systematic Review and Meta-Analysis",
   "j": "Emerg Med Australas",
   "y": 2026,
   "pmid": "41479378",
   "doi": "10.1111/1742-6723.70204",
   "kind": "Systematic review",
   "tier": 1
  }
 ],
 "anaphylaxis": [
  {
   "t": "EAACI guidelines: Anaphylaxis (2021 update)",
   "j": "Allergy",
   "y": 2022,
   "pmid": "34343358",
   "doi": "10.1111/all.15032",
   "kind": "Guideline",
   "tier": 1,
   "c": 392
  },
  {
   "t": "Anaphylaxis: A 2023 practice parameter update",
   "j": "Ann Allergy Asthma Immunol",
   "y": 2024,
   "pmid": "38108678",
   "doi": "10.1016/j.anai.2023.09.015",
   "kind": "Guideline",
   "tier": 1,
   "c": 238
  },
  {
   "t": "Anaphylaxis-a 2020 practice parameter update, systematic review, and Grading of Recommendations, Assessment, Development and Evaluation (GRADE) analysis",
   "j": "J Allergy Clin Immunol",
   "y": 2020,
   "pmid": "32001253",
   "doi": "10.1016/j.jaci.2020.01.017",
   "kind": "Systematic review",
   "tier": 1,
   "c": 472
  }
 ],
 "dka": [
  {
   "t": "Hyperglycemic Crises in Adults With Diabetes: A Consensus Report",
   "j": "Diabetes Care",
   "y": 2024,
   "pmid": "39052901",
   "doi": "10.2337/dci24-0032",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 192
  },
  {
   "t": "ISPAD Clinical Practice Consensus Guidelines 2018: Diabetic ketoacidosis and the hyperglycemic hyperosmolar state",
   "j": "Pediatr Diabetes",
   "y": 2018,
   "pmid": "29900641",
   "doi": "10.1111/pedi.12701",
   "kind": "Guideline",
   "tier": 1,
   "c": 455
  }
 ],
 "hhs": [
  {
   "t": "Hyperglycemic Crises in Adults With Diabetes: A Consensus Report",
   "j": "Diabetes Care",
   "y": 2024,
   "pmid": "39052901",
   "doi": "10.2337/dci24-0032",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 192
  }
 ],
 "thyroid-storm": [
  {
   "t": "2016 Guidelines for the management of thyroid storm from The Japan Thyroid Association and Japan Endocrine Society (First edition)",
   "j": "Endocr J",
   "y": 2016,
   "pmid": "27746415",
   "doi": "10.1507/endocrj.ej16-0336",
   "kind": "Guideline",
   "tier": 1,
   "c": 166
  },
  {
   "t": "Management of thyroid emergencies: joint consensus statement on management of thyroid storm",
   "j": "Eur Thyroid J",
   "y": 2026,
   "pmid": "42554462",
   "doi": "10.1530/etj-26-0043",
   "kind": "Consensus statement",
   "tier": 1,
   "oa": true
  }
 ],
 "myxedema-coma": [
  {
   "t": "Management of endocrine emergencies: joint consensus statement for management of myxoedema coma",
   "j": "Eur Thyroid J",
   "y": 2026,
   "pmid": "42466568",
   "doi": "10.1530/etj-26-0044",
   "kind": "Consensus statement",
   "tier": 1,
   "oa": true
  }
 ],
 "adrenal-crisis": [
  {
   "t": "European Society of Endocrinology and Endocrine Society Joint Clinical Guideline: Diagnosis and Therapy of Glucocorticoid-induced Adrenal Insufficiency",
   "j": "J Clin Endocrinol Metab",
   "y": 2024,
   "pmid": "38724043",
   "doi": "10.1210/clinem/dgae250",
   "kind": "Guideline",
   "tier": 1,
   "c": 111,
   "oa": true
  },
  {
   "t": "Diagnosis and Treatment of Primary Adrenal Insufficiency: An Endocrine Society Clinical Practice Guideline",
   "j": "J Clin Endocrinol Metab",
   "y": 2016,
   "pmid": "26760044",
   "doi": "10.1210/jc.2015-1710",
   "kind": "Guideline",
   "tier": 1,
   "c": 1161
  }
 ],
 "hyperkalemia": [
  {
   "t": "Emergency management of severe hyperkalemia: Guideline for best practice and opportunities for the future",
   "j": "Pharmacol Res",
   "y": 2016,
   "pmid": "27693804",
   "doi": "10.1016/j.phrs.2016.09.039",
   "kind": "Guideline",
   "tier": 1,
   "c": 85
  },
  {
   "t": "Expert consensus document on the management of hyperkalaemia in patients with cardiovascular disease treated with renin angiotensin aldosterone system inhibitors: coordinated by the Working Group on Cardiovascular Pharmacotherapy of the European Society of Cardiology",
   "j": "Eur Heart J Cardiovasc Pharmacother",
   "y": 2018,
   "pmid": "29726985",
   "doi": "10.1093/ehjcvp/pvy015",
   "kind": "Guideline",
   "tier": 1,
   "c": 157
  }
 ],
 "severe-hyponatremia": [
  {
   "t": "Diagnosis and Treatment of Hyponatremia: Compilation of the Guidelines",
   "j": "J Am Soc Nephrol",
   "y": 2017,
   "pmid": "28174217",
   "doi": "10.1681/asn.2016101139",
   "kind": "Review",
   "tier": 2,
   "c": 214
  },
  {
   "t": "Treatment Guidelines for Hyponatremia: Stay the Course",
   "j": "Clin J Am Soc Nephrol",
   "y": 2024,
   "pmid": "37379081",
   "doi": "10.2215/cjn.0000000000000244",
   "kind": "Review",
   "tier": 2,
   "c": 62,
   "oa": true
  }
 ],
 "pheochromocytoma-crisis": [
  {
   "t": "Genetics, diagnosis, management and future directions of research of phaeochromocytoma and paraganglioma: a position statement and consensus of the Working Group on Endocrine Hypertension of the European Society of Hypertension",
   "j": "J Hypertens",
   "y": 2020,
   "pmid": "32412940",
   "doi": "10.1097/hjh.0000000000002438",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 322
  }
 ],
 "rhabdomyolysis": [
  {
   "t": "Rhabdomyolysis: an American Association for the Surgery of Trauma Critical Care Committee Clinical Consensus Document",
   "j": "Trauma Surg Acute Care Open",
   "y": 2022,
   "pmid": "35136842",
   "doi": "10.1136/tsaco-2021-000836",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 98,
   "oa": true
  },
  {
   "t": "A systematic review on the definition of rhabdomyolysis",
   "j": "J Neurol",
   "y": 2020,
   "pmid": "30617905",
   "doi": "10.1007/s00415-019-09185-4",
   "kind": "Systematic review",
   "tier": 1,
   "c": 169
  }
 ],
 "severe-hypoglycemia": [
  {
   "t": "Management of Individuals With Diabetes at High Risk for Hypoglycemia: An Endocrine Society Clinical Practice Guideline",
   "j": "J Clin Endocrinol Metab",
   "y": 2023,
   "pmid": "36477488",
   "doi": "10.1210/clinem/dgac596",
   "kind": "Guideline",
   "tier": 1,
   "c": 67
  }
 ],
 "acetaminophen-overdose": [
  {
   "t": "Management of Acetaminophen Poisoning in the US and Canada: A Consensus Statement",
   "j": "JAMA Netw Open",
   "y": 2023,
   "pmid": "37552484",
   "doi": "10.1001/jamanetworkopen.2023.27739",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 56
  },
  {
   "t": "Updated guidelines for the management of paracetamol poisoning in Australia and New Zealand",
   "j": "Med J Aust",
   "y": 2020,
   "pmid": "31786822",
   "doi": "10.5694/mja2.50428",
   "kind": "Guideline",
   "tier": 1,
   "c": 85
  },
  {
   "t": "Interventions for paracetamol (acetaminophen) overdose",
   "j": "Cochrane Database Syst Rev",
   "y": 2018,
   "pmid": "29473717",
   "doi": "10.1002/14651858.cd003328.pub3",
   "kind": "Systematic review",
   "tier": 1,
   "c": 70
  }
 ],
 "salicylate-overdose": [
  {
   "t": "Salicylate Toxicity",
   "j": "N Engl J Med",
   "y": 2020,
   "pmid": "32579814",
   "doi": "10.1056/nejmra2010852",
   "kind": "Review",
   "tier": 2,
   "c": 37
  }
 ],
 "serotonin-syndrome": [
  {
   "t": "Serotonin syndrome controversies: A need for consensus",
   "j": "World J Crit Care Med",
   "y": 2024,
   "pmid": "38855279",
   "doi": "10.5492/wjccm.v13.i2.94707",
   "kind": "Review",
   "tier": 2,
   "c": 2,
   "oa": true
  },
  {
   "t": "Fatal serotonin syndrome: a systematic review of 56 cases in the literature",
   "j": "Clin Toxicol (Phila)",
   "y": 2021,
   "pmid": "33196298",
   "doi": "10.1080/15563650.2020.1839662",
   "kind": "Systematic review",
   "tier": 1,
   "c": 36
  }
 ],
 "nms": [
  {
   "t": "Treatment of the Neuroleptic Malignant Syndrome in International Therapy Guidelines: A Comparative Analysis",
   "j": "Pharmacopsychiatry",
   "y": 2020,
   "pmid": "31820427",
   "doi": "10.1055/a-1046-1044",
   "kind": "Review",
   "tier": 2,
   "c": 15
  },
  {
   "t": "A systematic review and pooled, patient-level analysis of predictors of mortality in neuroleptic malignant syndrome",
   "j": "Acta Psychiatr Scand",
   "y": 2021,
   "pmid": "34358327",
   "doi": "10.1111/acps.13359",
   "kind": "Systematic review",
   "tier": 1,
   "c": 40
  }
 ],
 "carbon-monoxide": [
  {
   "t": "Clinical Policy: Critical Issues in the Evaluation and Management of Adult Patients Presenting to the Emergency Department With Acute Carbon Monoxide Poisoning",
   "j": "Ann Emerg Med",
   "y": 2017,
   "pmid": "27993310",
   "doi": "10.1016/j.annemergmed.2016.11.003",
   "kind": "Guideline",
   "tier": 1,
   "c": 53
  },
  {
   "t": "S2k guideline diagnosis and treatment of carbon monoxide poisoning",
   "j": "Ger Med Sci",
   "y": 2021,
   "pmid": "34867135",
   "doi": "10.3205/000300",
   "kind": "Guideline",
   "tier": 1,
   "c": 15,
   "oa": true
  },
  {
   "t": "Effect of Hyperbaric Oxygen on Neurologic Sequelae and All-Cause Mortality in Patients with Carbon Monoxide Poisoning: A Meta-Analysis of Randomized Controlled Trials",
   "j": "Med Sci Monit",
   "y": 2019,
   "pmid": "31606731",
   "doi": "10.12659/msm.917065",
   "kind": "Systematic review",
   "tier": 1,
   "c": 17,
   "oa": true
  }
 ],
 "opioid-overdose": [
  {
   "t": "Management of opioid use disorder, opioid withdrawal, and opioid overdose prevention in hospitalized adults: A systematic review of existing guidelines",
   "j": "J Hosp Med",
   "y": 2022,
   "pmid": "35880821",
   "doi": "10.1002/jhm.12908",
   "kind": "Systematic review",
   "tier": 1,
   "c": 34
  }
 ],
 "tca-overdose": [
  {
   "t": "The Effect of Intravenous Lipid Emulsion in Tricyclic Antidepressant Poisoning: A Systematic Review",
   "j": "J Res Pharm Pract",
   "y": 2026,
   "pmid": "43022816",
   "doi": "10.4103/jrpp.jrpp_55_26",
   "kind": "Systematic review",
   "tier": 1,
   "oa": true
  }
 ],
 "organophosphate": [
  {
   "t": "Utility of 2-Pyridine Aldoxime Methyl Chloride (2-PAM) for Acute Organophosphate Poisoning: A Systematic Review and Meta-Analysis",
   "j": "J Med Toxicol",
   "y": 2018,
   "pmid": "29230717",
   "doi": "10.1007/s13181-017-0636-2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 28
  },
  {
   "t": "Magnesium sulfate and calcium channel blocking drugs as antidotes for acute organophosphorus insecticide poisoning - a systematic review and meta-analysis",
   "j": "Clin Toxicol (Phila)",
   "y": 2018,
   "pmid": "29557685",
   "doi": "10.1080/15563650.2018.1446532",
   "kind": "Systematic review",
   "tier": 1,
   "c": 26
  }
 ],
 "ccb-overdose": [
  {
   "t": "Experts Consensus Recommendations for the Management of Calcium Channel Blocker Poisoning in Adults",
   "j": "Crit Care Med",
   "y": 2017,
   "pmid": "27749343",
   "doi": "10.1097/ccm.0000000000002087",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 106,
   "oa": true
  },
  {
   "t": "Extracorporeal treatment for calcium channel blocker poisoning: systematic review and recommendations from the EXTRIP workgroup",
   "j": "Clin Toxicol (Phila)",
   "y": 2021,
   "pmid": "33555964",
   "doi": "10.1080/15563650.2020.1870123",
   "kind": "Systematic review",
   "tier": 1,
   "c": 23
  }
 ],
 "methanol": [
  {
   "t": "Consensus statements on the approach to patients in a methanol poisoning outbreak",
   "j": "Clin Toxicol (Phila)",
   "y": 2019,
   "pmid": "31328583",
   "doi": "10.1080/15563650.2019.1636992",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 24
  },
  {
   "t": "Kidney outcomes after methanol and ethylene glycol poisoning: a systematic review and meta-analysis",
   "j": "Clin Toxicol (Phila)",
   "y": 2023,
   "pmid": "37293897",
   "doi": "10.1080/15563650.2023.2200547",
   "kind": "Systematic review",
   "tier": 1,
   "c": 7
  }
 ],
 "heat-stroke": [
  {
   "t": "Expert consensus on the diagnosis and treatment of heat stroke in China",
   "j": "Mil Med Res",
   "y": 2020,
   "pmid": "31928528",
   "doi": "10.1186/s40779-019-0229-2",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 92,
   "oa": true
  },
  {
   "t": "First aid cooling techniques for heat stroke and exertional hyperthermia: A systematic review and meta-analysis",
   "j": "Resuscitation",
   "y": 2020,
   "pmid": "31981710",
   "doi": "10.1016/j.resuscitation.2020.01.007",
   "kind": "Systematic review",
   "tier": 1,
   "c": 86
  },
  {
   "t": "Consensus Statement- Prehospital Care of Exertional Heat Stroke",
   "j": "Prehosp Emerg Care",
   "y": 2018,
   "pmid": "29336710",
   "doi": "10.1080/10903127.2017.1392666",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 111
  }
 ],
 "accidental-hypothermia": [
  {
   "t": "Wilderness Medical Society Clinical Practice Guidelines for the Out-of-Hospital Evaluation and Treatment of Accidental Hypothermia: 2019 Update",
   "j": "Wilderness Environ Med",
   "y": 2019,
   "pmid": "31740369",
   "doi": "10.1016/j.wem.2019.10.002",
   "kind": "Guideline",
   "tier": 1,
   "c": 100
  },
  {
   "t": "ELSO 2025 Narrative Guideline on the Use of ECMO for Accidental Hypothermia",
   "j": "ASAIO J",
   "y": 2025,
   "pmid": "41128452",
   "doi": "10.1097/mat.0000000000002557",
   "kind": "Guideline",
   "tier": 1,
   "c": 9
  },
  {
   "t": "Prediction and risk stratification of survival in accidental hypothermia requiring extracorporeal life support: An individual patient data meta-analysis",
   "j": "Resuscitation",
   "y": 2018,
   "pmid": "29580960",
   "doi": "10.1016/j.resuscitation.2018.03.028",
   "kind": "Systematic review",
   "tier": 1,
   "c": 67
  }
 ],
 "ruptured-ectopic": [
  {
   "t": "ACOG Practice Bulletin No. 193: Tubal Ectopic Pregnancy",
   "j": "Obstet Gynecol",
   "y": 2018,
   "pmid": "29470343",
   "doi": "10.1097/aog.0000000000002560",
   "kind": "Guideline",
   "tier": 1,
   "c": 218
  },
  {
   "t": "Diagnosis and Management of Ectopic Pregnancy: Green-top Guideline No. 21",
   "j": "BJOG",
   "y": 2016,
   "pmid": "27813249",
   "doi": "10.1111/1471-0528.14189",
   "kind": "Guideline",
   "tier": 1,
   "c": 183
  }
 ],
 "placental-abruption": [
  {
   "t": "Maternal, Labor, Delivery, and Perinatal Outcomes Associated with Placental Abruption: A Systematic Review",
   "j": "Am J Perinatol",
   "y": 2017,
   "pmid": "28329897",
   "doi": "10.1055/s-0037-1599149",
   "kind": "Systematic review",
   "tier": 1,
   "c": 112
  },
  {
   "t": "Placental abruption at near-term and term gestations: pathophysiology, epidemiology, diagnosis, and management",
   "j": "Am J Obstet Gynecol",
   "y": 2023,
   "pmid": "37164498",
   "doi": "10.1016/j.ajog.2022.06.059",
   "kind": "Review",
   "tier": 2,
   "c": 79
  }
 ],
 "eclampsia": [
  {
   "t": "Gestational Hypertension and Preeclampsia: ACOG Practice Bulletin, Number 222",
   "j": "Obstet Gynecol",
   "y": 2020,
   "pmid": "32443079",
   "doi": "10.1097/aog.0000000000003891",
   "kind": "Guideline",
   "tier": 1,
   "c": 2305
  },
  {
   "t": "The hypertensive disorders of pregnancy: ISSHP classification, diagnosis & management recommendations for international practice",
   "j": "Pregnancy Hypertens",
   "y": 2018,
   "pmid": "29803330",
   "doi": "10.1016/j.preghy.2018.05.004",
   "kind": "Guideline",
   "tier": 1,
   "c": 821
  }
 ],
 "hellp": [
  {
   "t": "Hepatic rupture in preeclampsia and HELLP syndrome: A catastrophic presentation",
   "j": "Taiwan J Obstet Gynecol",
   "y": 2020,
   "pmid": "32917311",
   "doi": "10.1016/j.tjog.2020.07.003",
   "kind": "Systematic review",
   "tier": 1,
   "c": 17
  },
  {
   "t": "Global prevalence of preeclampsia, eclampsia, and HELLP syndrome: a systematic review and meta-analysis",
   "j": "Front Reprod Health",
   "y": 2025,
   "pmid": "41293035",
   "doi": "10.3389/frph.2025.1706009",
   "kind": "Systematic review",
   "tier": 1,
   "c": 46,
   "oa": true
  }
 ],
 "amniotic-fluid-embolism": [
  {
   "t": "Amniotic fluid embolism: diagnosis and management",
   "j": "Am J Obstet Gynecol",
   "y": 2016,
   "pmid": "26987420",
   "doi": "10.1016/j.ajog.2016.03.012",
   "kind": "Guideline",
   "tier": 1,
   "c": 102
  },
  {
   "t": "Society for Maternal-Fetal Medicine Special Statement: Checklist for initial management of amniotic fluid embolism",
   "j": "Am J Obstet Gynecol",
   "y": 2021,
   "pmid": "33417901",
   "doi": "10.1016/j.ajog.2021.01.001",
   "kind": "Guideline",
   "tier": 1,
   "c": 27
  },
  {
   "t": "Echocardiography findings in amniotic fluid embolism: a systematic review of the literature",
   "j": "Can J Anaesth",
   "y": 2023,
   "pmid": "36307749",
   "doi": "10.1007/s12630-022-02343-9",
   "kind": "Systematic review",
   "tier": 1,
   "c": 8
  }
 ],
 "postpartum-hemorrhage": [
  {
   "t": "Practice Bulletin No. 183: Postpartum Hemorrhage",
   "j": "Obstet Gynecol",
   "y": 2017,
   "pmid": "28937571",
   "doi": "10.1097/aog.0000000000002351",
   "kind": "Guideline",
   "tier": 1,
   "c": 756
  },
  {
   "t": "Prevention and Management of Postpartum Haemorrhage: Green-top Guideline No. 52",
   "j": "BJOG",
   "y": 2017,
   "pmid": "27981719",
   "doi": "10.1111/1471-0528.14178",
   "kind": "Guideline",
   "tier": 1,
   "c": 395
  },
  {
   "t": "Risk Factors for Atonic Postpartum Hemorrhage: A Systematic Review and Meta-analysis",
   "j": "Obstet Gynecol",
   "y": 2021,
   "pmid": "33417319",
   "doi": "10.1097/aog.0000000000004228",
   "kind": "Systematic review",
   "tier": 1,
   "c": 141
  }
 ],
 "testicular-torsion": [
  {
   "t": "A BURST-BAUS consensus document for best practice in the conduct of scrotal exploration for suspected testicular torsion: the Finding consensus for orchIdopeXy In Torsion (FIX-IT) study",
   "j": "BJU Int",
   "y": 2022,
   "pmid": "35689399",
   "doi": "10.1111/bju.15818",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 17,
   "oa": true
  },
  {
   "t": "The ultrasonographic \"whirlpool sign\" in testicular torsion: valuable tool or waste of valuable time? A systematic review and meta-analysis",
   "j": "Emerg Radiol",
   "y": 2018,
   "pmid": "29335899",
   "doi": "10.1007/s10140-018-1579-x",
   "kind": "Systematic review",
   "tier": 1,
   "c": 40
  }
 ],
 "fournier-gangrene": [
  {
   "t": "Fournier's gangrene mortality: A 17-year systematic review and meta-analysis",
   "j": "Int J Infect Dis",
   "y": 2020,
   "pmid": "31962181",
   "doi": "10.1016/j.ijid.2019.12.030",
   "kind": "Systematic review",
   "tier": 1,
   "c": 94
  }
 ],
 "obstructed-pyelonephritis": [
  {
   "t": "Urosepsis--Etiology, Diagnosis, and Treatment",
   "j": "Dtsch Arztebl Int",
   "y": 2015,
   "pmid": "26754121",
   "doi": "10.3238/arztebl.2015.0837",
   "kind": "Review",
   "tier": 2,
   "c": 95
  },
  {
   "t": "An update on classification and management of urosepsis",
   "j": "Curr Opin Urol",
   "y": 2017,
   "pmid": "27846034",
   "doi": "10.1097/mou.0000000000000364",
   "kind": "Review",
   "tier": 2,
   "c": 54
  },
  {
   "t": "Decompression and drainage for upper urinary tract stone obstruction complicated by infection prior to endoscopic lithotripsy: A review",
   "j": "Ther Adv Urol",
   "y": 2026,
   "pmid": "43107148",
   "doi": "10.1177/17562872261493703",
   "kind": "Review",
   "tier": 2,
   "oa": true
  }
 ],
 "epiglottitis": [
  {
   "t": "A systematic review and meta-analysis of predictors of airway intervention in adult epiglottitis",
   "j": "Laryngoscope",
   "y": 2020,
   "pmid": "31173373",
   "doi": "10.1002/lary.28076",
   "kind": "Systematic review",
   "tier": 1,
   "c": 24
  }
 ],
 "foreign-body-aspiration": [
  {
   "t": "Clinical practice guidelines in the management of pediatric foreign body aspiration and ingestion: a systematic evaluation using the AGREE II instrument",
   "j": "Pediatr Surg Int",
   "y": 2024,
   "pmid": "38411786",
   "doi": "10.1007/s00383-024-05637-9",
   "kind": "Systematic review",
   "tier": 1,
   "c": 2
  },
  {
   "t": "CT Scan in Children Suspected of Foreign Body Aspiration: A Systematic Review and Meta-analysis",
   "j": "Otolaryngol Head Neck Surg",
   "y": 2024,
   "pmid": "37473440",
   "doi": "10.1002/ohn.433",
   "kind": "Systematic review",
   "tier": 1,
   "c": 25
  }
 ],
 "kawasaki": [
  {
   "t": "Diagnosis, Treatment, and Long-Term Management of Kawasaki Disease: A Scientific Statement for Health Professionals From the American Heart Association",
   "j": "Circulation",
   "y": 2017,
   "pmid": "28356445",
   "doi": "10.1161/cir.0000000000000484",
   "kind": "Guideline",
   "tier": 1,
   "c": 2835
  },
  {
   "t": "Revision of diagnostic guidelines for Kawasaki disease (6th revised edition)",
   "j": "Pediatr Int",
   "y": 2020,
   "pmid": "33001522",
   "doi": "10.1111/ped.14326",
   "kind": "Guideline",
   "tier": 1,
   "c": 182
  }
 ],
 "mis-c": [
  {
   "t": "American College of Rheumatology Clinical Guidance for Multisystem Inflammatory Syndrome in Children Associated With SARS-CoV-2 and Hyperinflammation in Pediatric COVID-19: Version 1",
   "j": "Arthritis Rheumatol",
   "y": 2020,
   "pmid": "32705809",
   "doi": "10.1002/art.41454",
   "kind": "Guideline",
   "tier": 1,
   "c": 294
  },
  {
   "t": "Multisystem inflammatory syndrome in children related to COVID-19: a systematic review",
   "j": "Eur J Pediatr",
   "y": 2021,
   "pmid": "33599835",
   "doi": "10.1007/s00431-021-03993-5",
   "kind": "Systematic review",
   "tier": 1,
   "c": 296,
   "oa": true
  }
 ],
 "neonatal-sepsis": [
  {
   "t": "Challenges in developing a consensus definition of neonatal sepsis",
   "j": "Pediatr Res",
   "y": 2020,
   "pmid": "32126571",
   "doi": "10.1038/s41390-020-0785-x",
   "kind": "Review",
   "tier": 2,
   "c": 115
  },
  {
   "t": "The global burden of paediatric and neonatal sepsis: a systematic review",
   "j": "Lancet Respir Med",
   "y": 2018,
   "pmid": "29508706",
   "doi": "10.1016/s2213-2600(18)30063-8",
   "kind": "Systematic review",
   "tier": 1,
   "c": 729
  }
 ],
 "ductal-dependent-heart": [
  {
   "t": "Prostaglandin E1 for maintaining ductal patency in neonates with ductal-dependent cardiac lesions",
   "j": "Cochrane Database Syst Rev",
   "y": 2018,
   "pmid": "29486048",
   "doi": "10.1002/14651858.cd011417.pub2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 38
  },
  {
   "t": "Pulse oximetry screening for critical congenital heart defects",
   "j": "Cochrane Database Syst Rev",
   "y": 2018,
   "pmid": "29494750",
   "doi": "10.1002/14651858.cd011912.pub2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 116
  },
  {
   "t": "Risk Factors for Recoarctation and Mortality in Infants Submitted to Aortic Coarctation Repair: A Systematic Review",
   "j": "Pediatr Cardiol",
   "y": 2020,
   "pmid": "32107586",
   "doi": "10.1007/s00246-020-02319-w",
   "kind": "Systematic review",
   "tier": 1,
   "c": 30
  }
 ],
 "nec": [
  {
   "t": "Contemporary Outcomes for Infants with Necrotizing Enterocolitis-A Systematic Review",
   "j": "J Pediatr",
   "y": 2020,
   "pmid": "31982088",
   "doi": "10.1016/j.jpeds.2019.11.011",
   "kind": "Systematic review",
   "tier": 1,
   "c": 302
  }
 ],
 "infant-botulism": [
  {
   "t": "Clinical Guidelines for Diagnosis and Treatment of Botulism, 2021",
   "j": "MMWR Recomm Rep",
   "y": 2021,
   "pmid": "33956777",
   "doi": "10.15585/mmwr.rr7002a1",
   "kind": "Guideline",
   "tier": 1,
   "c": 124,
   "oa": true
  },
  {
   "t": "Medical treatment for botulism",
   "j": "Cochrane Database Syst Rev",
   "y": 2019,
   "pmid": "30993666",
   "doi": "10.1002/14651858.cd008123.pub4",
   "kind": "Systematic review",
   "tier": 1,
   "c": 19
  }
 ],
 "ttp": [
  {
   "t": "ISTH guidelines for treatment of thrombotic thrombocytopenic purpura",
   "j": "J Thromb Haemost",
   "y": 2020,
   "pmid": "32914526",
   "doi": "10.1111/jth.15010",
   "kind": "Guideline",
   "tier": 1,
   "c": 309
  },
  {
   "t": "ISTH guidelines for the diagnosis of thrombotic thrombocytopenic purpura",
   "j": "J Thromb Haemost",
   "y": 2020,
   "pmid": "32914582",
   "doi": "10.1111/jth.15006",
   "kind": "Guideline",
   "tier": 1,
   "c": 270
  },
  {
   "t": "Consensus on the standardization of terminology in thrombotic thrombocytopenic purpura and related thrombotic microangiopathies",
   "j": "J Thromb Haemost",
   "y": 2017,
   "pmid": "27868334",
   "doi": "10.1111/jth.13571",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 378
  }
 ],
 "tumor-lysis": [
  {
   "t": "Expert consensus guidelines for the prophylaxis and management of tumor lysis syndrome in the United States: Results of a modified Delphi panel",
   "j": "Cancer Treat Rev",
   "y": 2023,
   "pmid": "37579533",
   "doi": "10.1016/j.ctrv.2023.102603",
   "kind": "Guideline",
   "tier": 1,
   "c": 28
  },
  {
   "t": "British Society for Haematology updated guidelines for the diagnosis and management of tumour lysis syndrome in adults and children with haematological malignancies: A focus on patient safety",
   "j": "Br J Haematol",
   "y": 2025,
   "pmid": "40903841",
   "doi": "10.1111/bjh.70092",
   "kind": "Guideline",
   "tier": 1,
   "c": 2
  }
 ],
 "sickle-acute-chest": [
  {
   "t": "Blood transfusions for treating acute chest syndrome in people with sickle cell disease",
   "j": "Cochrane Database Syst Rev",
   "y": 2020,
   "pmid": "31942751",
   "doi": "10.1002/14651858.cd007843.pub4",
   "kind": "Systematic review",
   "tier": 1,
   "c": 16
  }
 ],
 "neutropenic-sepsis": [
  {
   "t": "Empirical and targeted antimicrobial therapy in patients with febrile neutropenia and haematological malignancy or after haematopoietic cell transplantation: recommendations from the 10th European Conference on Infections in Leukaemia",
   "j": "Lancet Infect Dis",
   "y": 2026,
   "pmid": "41314221",
   "doi": "10.1016/s1473-3099(25)00619-x",
   "kind": "Guideline",
   "tier": 1,
   "c": 31
  },
  {
   "t": "Early discontinuation of antibiotics for febrile neutropenia versus continuation until neutropenia resolution in people with cancer",
   "j": "Cochrane Database Syst Rev",
   "y": 2019,
   "pmid": "30605229",
   "doi": "10.1002/14651858.cd012184.pub2",
   "kind": "Systematic review",
   "tier": 1,
   "c": 37
  },
  {
   "t": "Diagnosis and Management of Febrile Neutropenia in Pediatric Oncology Patients-A Systematic Review",
   "j": "Diagnostics (Basel)",
   "y": 2022,
   "pmid": "35892511",
   "doi": "10.3390/diagnostics12081800",
   "kind": "Systematic review",
   "tier": 1,
   "c": 26,
   "oa": true
  }
 ],
 "malignant-cord-compression": [
  {
   "t": "International Multidisciplinary Consensus Group for Malignant Spinal Cord Compression: recommendations for definitions, reporting items, and study endpoints for clinical trials and audits",
   "j": "Lancet Oncol",
   "y": 2026,
   "pmid": "41643700",
   "doi": "10.1016/s1470-2045(25)00602-3",
   "kind": "Consensus statement",
   "tier": 1,
   "c": 2
  },
  {
   "t": "Single versus multifraction radiotherapy for spinal cord compression: A systematic review and meta-analysis",
   "j": "Radiother Oncol",
   "y": 2019,
   "pmid": "31005225",
   "doi": "10.1016/j.radonc.2019.01.019",
   "kind": "Systematic review",
   "tier": 1,
   "c": 19
  }
 ],
 "_counts": {
  "lad": {
   "q": "ST-elevation myocardial infarction",
   "p": 3675,
   "t": 130,
   "pp": 64
  },
  "mvp": {
   "q": "mitral valve prolapse or regurgitation",
   "p": 2591,
   "t": 143,
   "pp": 41
  },
  "intussusception": {
   "q": "intussusception",
   "p": 1366,
   "t": 2,
   "pp": 21
  },
  "midgut": {
   "q": "malrotation or midgut volvulus",
   "p": 394,
   "t": 2,
   "pp": 4
  },
  "sigmoid": {
   "q": "sigmoid volvulus",
   "p": 224,
   "t": 0,
   "pp": 1
  },
  "aortic-dissection": {
   "q": "aortic dissection",
   "p": 4783,
   "t": 69,
   "pp": 95
  },
  "pulmonary-embolism": {
   "q": "pulmonary embolism",
   "p": 5279,
   "t": 131,
   "pp": 109
  },
  "cardiac-tamponade": {
   "q": "tamponade or pericardial effusion",
   "p": 1898,
   "t": 21,
   "pp": 32
  },
  "ruptured-aaa": {
   "q": "abdominal aortic aneurysm",
   "p": 2579,
   "t": 86,
   "pp": 55
  },
  "ventricular-tachycardia": {
   "q": "ventricular arrhythmias",
   "p": 1013,
   "t": 186,
   "pp": 15
  },
  "takotsubo": {
   "q": "takotsubo",
   "p": 1851,
   "t": 20,
   "pp": 27
  },
  "rv-infarction": {
   "q": "right ventricular infarction",
   "p": 101,
   "t": 0,
   "pp": 1
  },
  "myocarditis": {
   "q": "myocarditis",
   "p": 3871,
   "t": 53,
   "pp": 68
  },
  "acute-limb-ischemia": {
   "q": "acute limb ischaemia",
   "p": 368,
   "t": 13,
   "pp": 2
  },
  "complete-heart-block": {
   "q": "bradycardia",
   "p": 704,
   "t": 51,
   "pp": 10
  },
  "scad": {
   "q": "spontaneous coronary artery dissection",
   "p": 712,
   "t": 13,
   "pp": 9
  },
  "papillary-muscle-rupture": {
   "q": "mechanical complications of myocardial infarction",
   "p": 34,
   "t": 1,
   "pp": 1
  },
  "tension-pneumothorax": {
   "q": "pneumothorax",
   "p": 1845,
   "t": 18,
   "pp": 33
  },
  "status-asthmaticus": {
   "q": "acute or severe asthma",
   "p": 2434,
   "t": 109,
   "pp": 41
  },
  "acute-heart-failure": {
   "q": "acute heart failure",
   "p": 2093,
   "t": 137,
   "pp": 53
  },
  "copd-exacerbation": {
   "q": "COPD exacerbation",
   "p": 2057,
   "t": 62,
   "pp": 44
  },
  "ards": {
   "q": "acute respiratory distress syndrome",
   "p": 3193,
   "t": 223,
   "pp": 65
  },
  "massive-hemoptysis": {
   "q": "hemoptysis",
   "p": 787,
   "t": 2,
   "pp": 16
  },
  "severe-pneumonia": {
   "q": "community-acquired pneumonia",
   "p": 2050,
   "t": 44,
   "pp": 65
  },
  "ace-angioedema": {
   "q": "ACE inhibitor angioedema",
   "p": 75,
   "t": 2,
   "pp": 1
  },
  "ludwigs-angina": {
   "q": "deep neck infection",
   "p": 123,
   "t": 2,
   "pp": 1
  },
  "ischemic-stroke": {
   "q": "acute ischemic stroke",
   "p": 7062,
   "t": 343,
   "pp": 192
  },
  "intracerebral-hemorrhage": {
   "q": "intracerebral hemorrhage",
   "p": 4143,
   "t": 115,
   "pp": 128
  },
  "subarachnoid-hemorrhage": {
   "q": "aneurysmal subarachnoid hemorrhage",
   "p": 1861,
   "t": 44,
   "pp": 61
  },
  "bacterial-meningitis": {
   "q": "bacterial meningitis",
   "p": 565,
   "t": 27,
   "pp": 14
  },
  "epidural-hematoma": {
   "q": "epidural hematoma",
   "p": 492,
   "t": 5,
   "pp": 11
  },
  "subdural-hematoma": {
   "q": "acute subdural hematoma",
   "p": 222,
   "t": 0,
   "pp": 6
  },
  "status-epilepticus": {
   "q": "status epilepticus",
   "p": 1853,
   "t": 31,
   "pp": 39
  },
  "basilar-artery-occlusion": {
   "q": "basilar artery occlusion",
   "p": 391,
   "t": 9,
   "pp": 6
  },
  "hsv-encephalitis": {
   "q": "viral or acute encephalitis",
   "p": 367,
   "t": 31,
   "pp": 11
  },
  "cerebral-venous-thrombosis": {
   "q": "cerebral venous thrombosis",
   "p": 543,
   "t": 20,
   "pp": 8
  },
  "myasthenic-crisis": {
   "q": "myasthenia gravis",
   "p": 3059,
   "t": 91,
   "pp": 53
  },
  "guillain-barre": {
   "q": "Guillain-Barre syndrome",
   "p": 1707,
   "t": 12,
   "pp": 35
  },
  "mesenteric-ischemia": {
   "q": "mesenteric ischemia",
   "p": 620,
   "t": 15,
   "pp": 14
  },
  "severe-acute-pancreatitis": {
   "q": "acute pancreatitis",
   "p": 4986,
   "t": 75,
   "pp": 112
  },
  "perforated-ulcer": {
   "q": "perforated peptic ulcer",
   "p": 106,
   "t": 0,
   "pp": 6
  },
  "ascending-cholangitis": {
   "q": "acute cholangitis",
   "p": 287,
   "t": 3,
   "pp": 5
  },
  "boerhaave": {
   "q": "esophageal perforation",
   "p": 281,
   "t": 1,
   "pp": 2
  },
  "variceal-bleed": {
   "q": "variceal bleeding or portal hypertension",
   "p": 1900,
   "t": 96,
   "pp": 32
  },
  "ulcer-bleed": {
   "q": "upper gastrointestinal bleeding",
   "p": 933,
   "t": 17,
   "pp": 32
  },
  "toxic-megacolon": {
   "q": "toxic megacolon or acute severe ulcerative colitis",
   "p": 318,
   "t": 8,
   "pp": 5
  },
  "strangulated-hernia": {
   "q": "groin, incarcerated or strangulated hernia",
   "p": 211,
   "t": 56,
   "pp": 2
  },
  "perforated-appendicitis": {
   "q": "acute appendicitis",
   "p": 1624,
   "t": 36,
   "pp": 55
  },
  "sbp": {
   "q": "spontaneous bacterial peritonitis",
   "p": 243,
   "t": 6,
   "pp": 2
  },
  "septic-shock": {
   "q": "sepsis or septic shock",
   "p": 21598,
   "t": 383,
   "pp": 896
  },
  "necrotizing-fasciitis": {
   "q": "necrotizing soft tissue infections",
   "p": 147,
   "t": 9,
   "pp": 2
  },
  "meningococcemia": {
   "q": "meningococcal disease",
   "p": 301,
   "t": 13,
   "pp": 5
  },
  "toxic-shock": {
   "q": "toxic shock syndrome",
   "p": 220,
   "t": 5,
   "pp": 1
  },
  "severe-malaria": {
   "q": "severe malaria",
   "p": 281,
   "t": 6,
   "pp": 41
  },
  "infective-endocarditis": {
   "q": "infective endocarditis",
   "p": 3053,
   "t": 26,
   "pp": 68
  },
  "ten": {
   "q": "toxic epidermal necrolysis",
   "p": 774,
   "t": 2,
   "pp": 10
  },
  "tetanus": {
   "q": "tetanus",
   "p": 653,
   "t": 17,
   "pp": 31
  },
  "spinal-epidural-abscess": {
   "q": "spinal epidural abscess",
   "p": 148,
   "t": 1,
   "pp": 0
  },
  "anaphylaxis": {
   "q": "anaphylaxis",
   "p": 1887,
   "t": 18,
   "pp": 28
  },
  "dka": {
   "q": "diabetic ketoacidosis",
   "p": 1611,
   "t": 12,
   "pp": 39
  },
  "hhs": {
   "q": "hyperglycemic crises or hyperosmolar state",
   "p": 32,
   "t": 1,
   "pp": 1
  },
  "thyroid-storm": {
   "q": "thyroid storm",
   "p": 224,
   "t": 1,
   "pp": 0
  },
  "myxedema-coma": {
   "q": "myxedema coma",
   "p": 83,
   "t": 0,
   "pp": 1
  },
  "adrenal-crisis": {
   "q": "adrenal insufficiency",
   "p": 843,
   "t": 34,
   "pp": 11
  },
  "hyperkalemia": {
   "q": "hyperkalemia",
   "p": 835,
   "t": 14,
   "pp": 20
  },
  "severe-hyponatremia": {
   "q": "hyponatremia",
   "p": 1277,
   "t": 12,
   "pp": 15
  },
  "pheochromocytoma-crisis": {
   "q": "pheochromocytoma",
   "p": 1455,
   "t": 37,
   "pp": 22
  },
  "rhabdomyolysis": {
   "q": "rhabdomyolysis",
   "p": 1158,
   "t": 4,
   "pp": 21
  },
  "severe-hypoglycemia": {
   "q": "hypoglycemia",
   "p": 2697,
   "t": 73,
   "pp": 54
  },
  "acetaminophen-overdose": {
   "q": "acetaminophen (paracetamol) poisoning",
   "p": 209,
   "t": 2,
   "pp": 9
  },
  "salicylate-overdose": {
   "q": "salicylate or aspirin poisoning",
   "p": 36,
   "t": 0,
   "pp": 0
  },
  "serotonin-syndrome": {
   "q": "serotonin syndrome",
   "p": 175,
   "t": 5,
   "pp": 3
  },
  "nms": {
   "q": "neuroleptic malignant syndrome",
   "p": 196,
   "t": 1,
   "pp": 1
  },
  "carbon-monoxide": {
   "q": "carbon monoxide poisoning",
   "p": 404,
   "t": 2,
   "pp": 5
  },
  "opioid-overdose": {
   "q": "opioid overdose",
   "p": 645,
   "t": 16,
   "pp": 11
  },
  "tca-overdose": {
   "q": "tricyclic antidepressant poisoning",
   "p": 15,
   "t": 0,
   "pp": 0
  },
  "organophosphate": {
   "q": "organophosphate poisoning",
   "p": 226,
   "t": 1,
   "pp": 6
  },
  "ccb-overdose": {
   "q": "calcium channel blocker poisoning",
   "p": 54,
   "t": 0,
   "pp": 1
  },
  "methanol": {
   "q": "methanol poisoning",
   "p": 150,
   "t": 1,
   "pp": 4
  },
  "heat-stroke": {
   "q": "heat stroke",
   "p": 622,
   "t": 9,
   "pp": 11
  },
  "accidental-hypothermia": {
   "q": "accidental hypothermia",
   "p": 70,
   "t": 2,
   "pp": 0
  },
  "ruptured-ectopic": {
   "q": "ectopic pregnancy",
   "p": 929,
   "t": 14,
   "pp": 15
  },
  "placental-abruption": {
   "q": "placental abruption",
   "p": 143,
   "t": 3,
   "pp": 5
  },
  "eclampsia": {
   "q": "pre-eclampsia, eclampsia or hypertension in pregnancy",
   "p": 7753,
   "t": 162,
   "pp": 278
  },
  "hellp": {
   "q": "HELLP syndrome",
   "p": 209,
   "t": 6,
   "pp": 6
  },
  "amniotic-fluid-embolism": {
   "q": "amniotic fluid embolism",
   "p": 108,
   "t": 1,
   "pp": 2
  },
  "postpartum-hemorrhage": {
   "q": "postpartum hemorrhage",
   "p": 1357,
   "t": 38,
   "pp": 61
  },
  "testicular-torsion": {
   "q": "testicular torsion",
   "p": 478,
   "t": 3,
   "pp": 7
  },
  "fournier-gangrene": {
   "q": "Fournier gangrene",
   "p": 427,
   "t": 2,
   "pp": 6
  },
  "obstructed-pyelonephritis": {
   "q": "obstructive pyelonephritis or urosepsis",
   "p": 237,
   "t": 3,
   "pp": 12
  },
  "epiglottitis": {
   "q": "epiglottitis",
   "p": 84,
   "t": 1,
   "pp": 0
  },
  "foreign-body-aspiration": {
   "q": "foreign body aspiration",
   "p": 171,
   "t": 1,
   "pp": 5
  },
  "kawasaki": {
   "q": "Kawasaki disease",
   "p": 2027,
   "t": 11,
   "pp": 51
  },
  "mis-c": {
   "q": "multisystem inflammatory syndrome in children",
   "p": 725,
   "t": 3,
   "pp": 7
  },
  "neonatal-sepsis": {
   "q": "neonatal sepsis",
   "p": 909,
   "t": 28,
   "pp": 68
  },
  "ductal-dependent-heart": {
   "q": "coarctation of the aorta",
   "p": 546,
   "t": 8,
   "pp": 14
  },
  "nec": {
   "q": "necrotizing enterocolitis",
   "p": 1376,
   "t": 25,
   "pp": 50
  },
  "infant-botulism": {
   "q": "botulism",
   "p": 266,
   "t": 0,
   "pp": 5
  },
  "ttp": {
   "q": "thrombotic thrombocytopenic purpura",
   "p": 862,
   "t": 95,
   "pp": 16
  },
  "tumor-lysis": {
   "q": "tumor lysis syndrome",
   "p": 238,
   "t": 4,
   "pp": 1
  },
  "sickle-acute-chest": {
   "q": "acute chest syndrome",
   "p": 114,
   "t": 71,
   "pp": 6
  },
  "neutropenic-sepsis": {
   "q": "febrile neutropenia",
   "p": 549,
   "t": 15,
   "pp": 26
  },
  "malignant-cord-compression": {
   "q": "spinal cord compression",
   "p": 396,
   "t": 12,
   "pp": 5
  }
 },
 "_mondo": {
  "lad": {
   "id": "MONDO:0041656",
   "label": "ST-elevation myocardial infarction"
  },
  "mvp": {
   "id": "MONDO:0004910",
   "label": "mitral valve prolapse"
  },
  "intussusception": {
   "id": "MONDO:0007835",
   "label": "intussusception"
  },
  "midgut": {
   "id": "MONDO:0008666",
   "label": "volvulus of midgut"
  },
  "sigmoid": {
   "id": "MONDO:0004570",
   "label": "intestinal volvulus"
  },
  "pulmonary-embolism": {
   "id": "MONDO:0005279",
   "label": "pulmonary embolism"
  },
  "cardiac-tamponade": {
   "id": "MONDO:0001297",
   "label": "cardiac tamponade"
  },
  "ruptured-aaa": {
   "id": "MONDO:0005350",
   "label": "abdominal aortic aneurysm"
  },
  "ventricular-tachycardia": {
   "id": "MONDO:0005477",
   "label": "ventricular tachycardia"
  },
  "takotsubo": {
   "id": "MONDO:0019018",
   "label": "Tako-tsubo cardiomyopathy"
  },
  "rv-infarction": {
   "id": "MONDO:0005068",
   "label": "myocardial infarction"
  },
  "myocarditis": {
   "id": "MONDO:0004496",
   "label": "myocarditis"
  },
  "acute-limb-ischemia": {
   "id": "MONDO:0000491",
   "label": "limb ischemia"
  },
  "complete-heart-block": {
   "id": "MONDO:0000468",
   "label": "third-degree atrioventricular block"
  },
  "scad": {
   "id": "MONDO:0007385",
   "label": "idiopathic spontaneous coronary artery dissection"
  },
  "tension-pneumothorax": {
   "id": "MONDO:0002076",
   "label": "pneumothorax"
  },
  "status-asthmaticus": {
   "id": "MONDO:0004766",
   "label": "status asthmaticus"
  },
  "copd-exacerbation": {
   "id": "MONDO:0005002",
   "label": "chronic obstructive pulmonary disease"
  },
  "ards": {
   "id": "MONDO:0006502",
   "label": "acute respiratory distress syndrome"
  },
  "severe-pneumonia": {
   "id": "MONDO:0004652",
   "label": "bacterial pneumonia"
  },
  "ace-angioedema": {
   "id": "MONDO:0010481",
   "label": "angioedema"
  },
  "ludwigs-angina": {
   "id": "MONDO:0006576",
   "label": "Ludwig's angina"
  },
  "ischemic-stroke": {
   "id": "MONDO:1060198",
   "label": "ischemic stroke"
  },
  "intracerebral-hemorrhage": {
   "id": "MONDO:0013792",
   "label": "intracerebral hemorrhage"
  },
  "subarachnoid-hemorrhage": {
   "id": "MONDO:0005099",
   "label": "subarachnoid hemorrhage"
  },
  "bacterial-meningitis": {
   "id": "MONDO:0006670",
   "label": "bacterial meningitis"
  },
  "basilar-artery-occlusion": {
   "id": "MONDO:0001715",
   "label": "basilar artery occlusion"
  },
  "hsv-encephalitis": {
   "id": "MONDO:0012521",
   "label": "herpes simplex encephalitis"
  },
  "myasthenic-crisis": {
   "id": "MONDO:0009688",
   "label": "myasthenia gravis"
  },
  "guillain-barre": {
   "id": "MONDO:0016218",
   "label": "Guillain-Barre syndrome"
  },
  "mesenteric-ischemia": {
   "id": "MONDO:0006855",
   "label": "mesenteric vascular occlusion"
  },
  "severe-acute-pancreatitis": {
   "id": "MONDO:0006515",
   "label": "acute pancreatitis"
  },
  "perforated-ulcer": {
   "id": "MONDO:0004260",
   "label": "peptic ulcer perforation"
  },
  "ascending-cholangitis": {
   "id": "MONDO:0001930",
   "label": "acute cholangitis"
  },
  "boerhaave": {
   "id": "MONDO:0022013",
   "label": "Boerhaave syndrome"
  },
  "variceal-bleed": {
   "id": "MONDO:0001221",
   "label": "esophageal varices"
  },
  "ulcer-bleed": {
   "id": "MONDO:0004247",
   "label": "peptic ulcer disease"
  },
  "toxic-megacolon": {
   "id": "MONDO:0002105",
   "label": "toxic megacolon"
  },
  "perforated-appendicitis": {
   "id": "MONDO:0005649",
   "label": "appendicitis"
  },
  "necrotizing-fasciitis": {
   "id": "MONDO:0004835",
   "label": "necrotizing fasciitis"
  },
  "meningococcemia": {
   "id": "MONDO:0042972",
   "label": "meningococcemia"
  },
  "toxic-shock": {
   "id": "MONDO:0001881",
   "label": "toxic shock syndrome"
  },
  "severe-malaria": {
   "id": "MONDO:0005920",
   "label": "Plasmodium falciparum malaria"
  },
  "infective-endocarditis": {
   "id": "MONDO:0000565",
   "label": "infective endocarditis"
  },
  "ten": {
   "id": "MONDO:0019810",
   "label": "toxic epidermal necrolysis"
  },
  "tetanus": {
   "id": "MONDO:0005526",
   "label": "tetanus"
  },
  "spinal-epidural-abscess": {
   "id": "MONDO:0005752",
   "label": "epidural abscess"
  },
  "anaphylaxis": {
   "id": "MONDO:0100053",
   "label": "anaphylaxis"
  },
  "dka": {
   "id": "MONDO:0012819",
   "label": "diabetic ketoacidosis"
  },
  "thyroid-storm": {
   "id": "MONDO:0006996",
   "label": "thyroid crisis"
  },
  "myxedema-coma": {
   "id": "MONDO:0009718",
   "label": "myxedema"
  },
  "adrenal-crisis": {
   "id": "MONDO:0019801",
   "label": "acute adrenal insufficiency"
  },
  "pheochromocytoma-crisis": {
   "id": "MONDO:0004974",
   "label": "adrenal gland pheochromocytoma"
  },
  "severe-hypoglycemia": {
   "id": "MONDO:0004946",
   "label": "hypoglycemia"
  },
  "serotonin-syndrome": {
   "id": "MONDO:0018546",
   "label": "serotonin syndrome"
  },
  "nms": {
   "id": "MONDO:0019790",
   "label": "neuroleptic malignant syndrome"
  },
  "carbon-monoxide": {
   "id": "MONDO:0800373",
   "label": "carbon monoxide poisoning"
  },
  "organophosphate": {
   "id": "MONDO:0800386",
   "label": "organophosphate poisoning"
  },
  "methanol": {
   "id": "MONDO:0017860",
   "label": "methanol poisoning"
  },
  "ruptured-ectopic": {
   "id": "MONDO:0000755",
   "label": "ectopic pregnancy"
  },
  "placental-abruption": {
   "id": "MONDO:0004846",
   "label": "placental abruption"
  },
  "eclampsia": {
   "id": "MONDO:0001754",
   "label": "eclampsia"
  },
  "hellp": {
   "id": "MONDO:0008585",
   "label": "HELLP syndrome"
  },
  "amniotic-fluid-embolism": {
   "id": "MONDO:0850046",
   "label": "amniotic fluid embolism"
  },
  "testicular-torsion": {
   "id": "MONDO:0008541",
   "label": "spermatic cord torsion"
  },
  "fournier-gangrene": {
   "id": "MONDO:0043352",
   "label": "fournier gangrene"
  },
  "obstructed-pyelonephritis": {
   "id": "MONDO:0021750",
   "label": "pyonephrosis"
  },
  "epiglottitis": {
   "id": "MONDO:0005753",
   "label": "epiglottitis"
  },
  "kawasaki": {
   "id": "MONDO:0012727",
   "label": "Kawasaki disease"
  },
  "mis-c": {
   "id": "MONDO:0100163",
   "label": "COVID-19–associated multisystem inflammatory syndrome in children"
  },
  "neonatal-sepsis": {
   "id": "MONDO:0700217",
   "label": "neonatal sepsis"
  },
  "ductal-dependent-heart": {
   "id": "MONDO:0007345",
   "label": "aorta coarctation"
  },
  "nec": {
   "id": "MONDO:0005313",
   "label": "necrotizing enterocolitis"
  },
  "infant-botulism": {
   "id": "MONDO:0015804",
   "label": "infant botulism"
  },
  "ttp": {
   "id": "MONDO:0018896",
   "label": "thrombotic thrombocytopenic purpura"
  },
  "tumor-lysis": {
   "id": "MONDO:0043875",
   "label": "tumor lysis syndrome"
  },
  "sickle-acute-chest": {
   "id": "MONDO:0005632",
   "label": "acute chest syndrome"
  }
 },
 "_trials": {
  "lad": [
   {
    "nct": "NCT06353594",
    "t": "Reduced Stent Strategy Versus Conventional Percutaneous Coronary Revascularization in Patients Presenting With STEMI",
    "phase": [],
    "n": 1272
   },
   {
    "nct": "NCT07023679",
    "t": "Stellate Ganglion Morphine Infiltration on Myocardial I/R Injury",
    "phase": [],
    "n": 2588
   }
  ],
  "mvp": [
   {
    "nct": "NCT07796659",
    "t": "EXPLORE MRace (GE): Early Feasibility Experience of Posterior Leaflet Restoration to Reduce Mitral Regurgitation Using the MRace Implant",
    "phase": [],
    "n": 100
   }
  ],
  "aortic-dissection": [
   {
    "nct": "NCT05479305",
    "t": "Evaluation of the Valiant Captivia Physician Fenestrated Stent Graft System in Aortic Arch and Descending Thoracic Aorta Pathologies",
    "phase": [],
    "n": 30
   },
   {
    "nct": "NCT04747626",
    "t": "B-SAFER Hybrid Frzen Elephant Trunk Repair, and B-SAFE-ST Substudy for Distal Thoracic Treatment",
    "phase": [],
    "n": 790
   }
  ],
  "pulmonary-embolism": [
   {
    "nct": "NCT06697314",
    "t": "Evaluating the Efficacy, Safety and Long Term Functional Outcomes of Percutaneous Mechanical Aspiration Thrombectomy for Treatment of Acute Pulmonary Embolism Using the AlphaVac Multipurpose Mechanical Aspiration (MMA) F1885 System",
    "phase": [],
    "n": 256
   }
  ],
  "ruptured-aaa": [
   {
    "nct": "NCT05617326",
    "t": "Screening for Abdominal Aortic Aneurysms in the General Practice by Ultraportable Ultrasound",
    "phase": [],
    "n": 400
   },
   {
    "nct": "NCT03481075",
    "t": "Patient Specific Biomechanical Modeling of Abdominal Aortic Aneurysm to Improve Aortic Endovascular Repair",
    "phase": [],
    "n": 20
   }
  ],
  "takotsubo": [
   {
    "nct": "NCT07491718",
    "t": "Manganese-enhanced Magnetic Resonance Imaging in Takotsubo Cardiomyopathy",
    "phase": [],
    "n": 100
   },
   {
    "nct": "NCT04513054",
    "t": "Is There a Genetic Predisposition for Acute Stress-induced (Takotsubo) Cardiomyopathy",
    "phase": [],
    "n": 700
   }
  ],
  "myocarditis": [
   {
    "nct": "NCT06158698",
    "t": "CMP-MYTHiC Trial and Registry - CardioMyoPathy With MYocarditis THerapy With Colchicine",
    "phase": [
     "PHASE3"
    ],
    "n": 80
   }
  ],
  "complete-heart-block": [
   {
    "nct": "NCT06056817",
    "t": "Chronic Evaluation of Novel Pacemaker System",
    "phase": [],
    "n": 10
   }
  ],
  "scad": [
   {
    "nct": "NCT06955663",
    "t": "Exercise Support and Rehabilitation for Patients After Spontaneous Coronary Artery Dissection",
    "phase": [],
    "n": 120
   },
   {
    "nct": "NCT07526766",
    "t": "A Study Of Exercise In Patients With Spontaneous Coronary Artery Dissection And Fibromuscular Dysplasia",
    "phase": [],
    "n": 28
   }
  ],
  "acute-heart-failure": [
   {
    "nct": "NCT07008365",
    "t": "The Role of intraABDOminal Pressure and Point Of Care UltraSound to Guide Decongestive Therapy in Heart Failure",
    "phase": [
     "PHASE3"
    ],
    "n": 168
   }
  ],
  "copd-exacerbation": [
   {
    "nct": "NCT05280132",
    "t": "Use of MULTIplex PCR, Procalcitonin, and Sputum Appearance to Reduce Duration of Antibiotic Therapy During Severe COPD EXAcerbation: A Controlled, Randomized, Open-label, Parallel-Group, Multicenter Trial",
    "phase": [],
    "n": 204
   },
   {
    "nct": "NCT05196698",
    "t": "Home High Flow Oxygen to Reduce Acute Exacerbation of COPD",
    "phase": [],
    "n": 406
   }
  ],
  "ards": [
   {
    "nct": "NCT06854627",
    "t": "Effect of Continuous Prolonged Prone Position Versus Intermittent Daily Prone Position in ARDS",
    "phase": [],
    "n": 780
   }
  ],
  "massive-hemoptysis": [
   {
    "nct": "NCT07940413",
    "t": "Bronchial Artery Embolization and Bronchoscopy in The Management of Hemoptysis in Cavitary Tuberculosis Lung Lesions",
    "phase": [],
    "n": 30
   }
  ],
  "severe-pneumonia": [
   {
    "nct": "NCT06134492",
    "t": "Acyclovir in Ventilated Patients With Pneumonia and HSV-1 in BAL",
    "phase": [
     "PHASE3"
    ],
    "n": 616
   },
   {
    "nct": "NCT06494072",
    "t": "Short Versus Standard of Care Antibiotic Duration for Children Hospitalized for CAP",
    "phase": [
     "PHASE4"
    ],
    "n": 236
   }
  ],
  "ischemic-stroke": [
   {
    "nct": "NCT06244914",
    "t": "Combined taVNS and tDCS in Subacute Stroke Patients",
    "phase": [],
    "n": 80
   },
   {
    "nct": "NCT07687706",
    "t": "Tegoprazan for Prevention of Gastrointestinal Complication in Ischemic Stroke Patients on Antiplatelet Therapy (TegoStroke)",
    "phase": [
     "PHASE3"
    ],
    "n": 1524
   }
  ],
  "intracerebral-hemorrhage": [
   {
    "nct": "NCT07908264",
    "t": "PREcision MApping and NEuromodulation After Spontaneous Intracerebral Hemorrhage: The PREMANE Trial",
    "phase": [],
    "n": 20
   },
   {
    "nct": "NCT05539859",
    "t": "Efficacy and Safety of NeuroEndoscopic Surgery for IntraCerebral Hemorrhage",
    "phase": [],
    "n": 560
   }
  ],
  "subarachnoid-hemorrhage": [
   {
    "nct": "NCT06548477",
    "t": "Human Albumin for Clinical Outcome in Aneurysmal Subarachnoid Hemorrhages",
    "phase": [],
    "n": 84
   },
   {
    "nct": "NCT05095857",
    "t": "The Anaesthetic Ketamine as Treatment for Patients With Severe Acute Brain Injury",
    "phase": [
     "PHASE4"
    ],
    "n": 400
   }
  ],
  "epidural-hematoma": [
   {
    "nct": "NCT06292585",
    "t": "Acute EpiDural Hematoma Treated With Middle Meningeal Artery Embolization: a Randomized Trial (AEDH-MT)",
    "phase": [],
    "n": 194
   }
  ],
  "status-epilepticus": [
   {
    "nct": "NCT06194747",
    "t": "Improving Status Epilepticus Treatment Times",
    "phase": [],
    "n": 450
   },
   {
    "nct": "NCT04170491",
    "t": "EEG Monitoring for Refractory Status Epilepticus",
    "phase": [],
    "n": 40
   }
  ],
  "basilar-artery-occlusion": [
   {
    "nct": "NCT05320263",
    "t": "Contact Aspiration Versus Stent Retriever for Recanalisation of Acute Stroke Patients With Basilar Artery Occlusion: The Posterior Circulation ASTER Randomized Trial Protocol",
    "phase": [],
    "n": 480
   },
   {
    "nct": "NCT05105633",
    "t": "Extending the Time Window for Tenecteplase by Recanalization of Basilar Artery Occlusion in Posterior Circulation Stroke",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 688
   }
  ],
  "hsv-encephalitis": [
   {
    "nct": "NCT07584525",
    "t": "Dexamethasone in Tick-borne Encephalitis",
    "phase": [
     "PHASE3"
    ],
    "n": 200
   }
  ],
  "cerebral-venous-thrombosis": [
   {
    "nct": "NCT07801638",
    "t": "Anticoagulation Combined With Tocilizumab for Interleukin-6 Receptor Inhibition in Acute Cerebral Venous Thrombosis",
    "phase": [],
    "n": 80
   },
   {
    "nct": "NCT07548346",
    "t": "MENA Regional Endovascular Intervention for Venous Cerebral Venous Sinus Thrombosis",
    "phase": [],
    "n": 440
   }
  ],
  "myasthenic-crisis": [
   {
    "nct": "NCT07304154",
    "t": "Study of KITE-363 in Participants With Autoimmune Neurologic Diseases That Did Not Respond to Usual Treatment",
    "phase": [
     "PHASE1"
    ],
    "n": 57
   },
   {
    "nct": "NCT07250750",
    "t": "A Phase 1b/2 Study of IM-101 in Adult Participants With Generalized Myasthenia Gravis and Ocular Myasthenia Gravis",
    "phase": [
     "PHASE1",
     "PHASE2"
    ],
    "n": 96
   }
  ],
  "guillain-barre": [
   {
    "nct": "NCT06822231",
    "t": "High-Tech Rehabilitation Pathway for Acute Adult Neuromuscular Diseases - Fit4MedRob-Acute MND Project",
    "phase": [],
    "n": 124
   },
   {
    "nct": "NCT06996509",
    "t": "Noninvasive Support for Acute Respiratory Failure in Guillain-Barré Syndrome",
    "phase": [],
    "n": 80
   }
  ],
  "mesenteric-ischemia": [
   {
    "nct": "NCT03518099",
    "t": "Searching Biomarkers of Acute Intestinal Ischemic Injuries",
    "phase": [],
    "n": 556
   },
   {
    "nct": "NCT06387147",
    "t": "ORal Antibiotics in Acute Mesenteric Ischemia",
    "phase": [
     "PHASE3"
    ],
    "n": 196
   }
  ],
  "severe-acute-pancreatitis": [
   {
    "nct": "NCT07202559",
    "t": "Indometacin With or Without Aggressive Intravenous Hydration to Prevent Pancreatitis After Pancreatic Extracorporeal Shock Wave Lithotripsy",
    "phase": [],
    "n": 1250
   },
   {
    "nct": "NCT07681050",
    "t": "Phosphate in Acute Pancreatitis",
    "phase": [
     "PHASE2"
    ],
    "n": 100
   }
  ],
  "ascending-cholangitis": [
   {
    "nct": "NCT07407491",
    "t": "Comparative Efficacy Of Intraductal Antibiotic During ERCP In Acute Cholangitis",
    "phase": [
     "PHASE2"
    ],
    "n": 172
   }
  ],
  "variceal-bleed": [
   {
    "nct": "NCT06863012",
    "t": "EUS-guided Portal Pressure Gradient (PPG) Measurement: a Potential Alternative to the Traditional HVPG",
    "phase": [],
    "n": 20
   },
   {
    "nct": "NCT07281846",
    "t": "TIPS With or Without BCAA",
    "phase": [],
    "n": 164
   }
  ],
  "ulcer-bleed": [
   {
    "nct": "NCT06896409",
    "t": "PuraStat® Combined With Adrenaline Versus Standard of Care in Upper Gastrointestinal Bleeding",
    "phase": [],
    "n": 126
   },
   {
    "nct": "NCT06188585",
    "t": "Randomized Trial of UI-EWD vs. Conventional Endoscopic Therapy for Nonvariceal Upper Gastrointestinal Bleeding",
    "phase": [],
    "n": 278
   }
  ],
  "toxic-megacolon": [
   {
    "nct": "NCT05867329",
    "t": "Feasibility Pilot Sequential Multiple Assignment Randomized Trial (SMART) for Acute Severe Ulcerative Colitis",
    "phase": [
     "PHASE4"
    ],
    "n": 700
   },
   {
    "nct": "NCT07546097",
    "t": "Comparative Effectiveness of Upadacitinib vs Corticosteroids as First-Line Therapy for Acute Severe Ulcerative Colitis（UPFRONT）",
    "phase": [
     "PHASE4"
    ],
    "n": 46
   }
  ],
  "perforated-appendicitis": [
   {
    "nct": "NCT07589465",
    "t": "Oral Lactulose for Gastrointestinal Recovery After Complex Appendectomy",
    "phase": [],
    "n": 150
   },
   {
    "nct": "NCT06083064",
    "t": "Protocol Based Selective Imaging Versus Routine Computed Tomography or Ultrasound in Suspected Appendicitis",
    "phase": [],
    "n": 900
   }
  ],
  "sbp": [
   {
    "nct": "NCT07803952",
    "t": "N-Acetylcysteine in the Management of Spontaneous Bacterial Peritonitis",
    "phase": [
     "PHASE1",
     "PHASE2"
    ],
    "n": 60
   },
   {
    "nct": "NCT04161768",
    "t": "Norfloxacin With Itopride Versus Norfloxacin in Secondary Prophylaxis of Spontaneous Bacterial Peritonitis",
    "phase": [
     "PHASE3"
    ],
    "n": 80
   }
  ],
  "septic-shock": [
   {
    "nct": "NCT07556107",
    "t": "The Vancomycin Piperacillin/Tazobactam (VPT) Patient Safety Trial (VPS)",
    "phase": [
     "PHASE4"
    ],
    "n": 852
   },
   {
    "nct": "NCT06989892",
    "t": "Comparing Super High-flux and High-flux Dialyzer Performance Among Hemodialysis Patient With Sepsis : a Randomized Control Trial",
    "phase": [],
    "n": 202
   }
  ],
  "necrotizing-fasciitis": [
   {
    "nct": "NCT07120386",
    "t": "Irrigating vs Traditional Negative Pressure Wound Therapy to Treat Necrotizing Soft Tissue Infections",
    "phase": [],
    "n": 30
   },
   {
    "nct": "NCT07489274",
    "t": "Adjunctive Hyperbaric Oxygen Treatment for Patients With Necrotizing Soft-Tissue Infection (HOT-NSTI Trial).",
    "phase": [
     "PHASE4"
    ],
    "n": 1480
   }
  ],
  "meningococcemia": [
   {
    "nct": "NCT07204457",
    "t": "Immunogenicity and Safety of Meningococcal Conjugate Vaccine (EG-MCV4) in Healthy Adults Aged 19 to 55 Years Old",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 1123
   }
  ],
  "severe-malaria": [
   {
    "nct": "NCT05711485",
    "t": "Platelet-Directed Whole Blood Transfusion Strategy for Malaria",
    "phase": [],
    "n": 132
   },
   {
    "nct": "NCT06601712",
    "t": "Post-discharge Malaria Chemoprevention Implementation Trial in Benin",
    "phase": [
     "PHASE4"
    ],
    "n": 648
   }
  ],
  "infective-endocarditis": [
   {
    "nct": "NCT06457386",
    "t": "Echocardiography Versus no Echocardiography in S. Aureus Bacteraemia and VIRSTA Score < 3",
    "phase": [],
    "n": 700
   },
   {
    "nct": "NCT07523646",
    "t": "Anemia Therapy in Patients With Infective Endocarditis",
    "phase": [
     "PHASE4"
    ],
    "n": 74
   }
  ],
  "ten": [
   {
    "nct": "NCT04711200",
    "t": "LYell SYndrome MEsenchymal Stromal Cells Treatment",
    "phase": [
     "PHASE1",
     "PHASE2"
    ],
    "n": 15
   }
  ],
  "anaphylaxis": [
   {
    "nct": "NCT07341776",
    "t": "Steroid Use in Treatment of Allergic Reactions to Food",
    "phase": [
     "PHASE4"
    ],
    "n": 160
   }
  ],
  "dka": [
   {
    "nct": "NCT06955416",
    "t": "REAMBERIN® 1.5% in Rehydration Therapy of Diabetic Ketoacidosis",
    "phase": [
     "PHASE2",
     "PHASE3"
    ],
    "n": 312
   },
   {
    "nct": "NCT06541535",
    "t": "Fluid Administration in Ketoacidosis (DRINK)",
    "phase": [
     "PHASE4"
    ],
    "n": 300
   }
  ],
  "adrenal-crisis": [
   {
    "nct": "NCT05193396",
    "t": "Hydrocortisone and Placebo in Patients With Symptoms of Adrenal Insufficiency After Cessation of Glucocorticoid Treatment",
    "phase": [
     "PHASE4"
    ],
    "n": 100
   }
  ],
  "hyperkalemia": [
   {
    "nct": "NCT05766839",
    "t": "Effect of Patiromer in Children Under 12 Years of Age With High Blood Potassium Levels",
    "phase": [
     "PHASE2"
    ],
    "n": 36
   },
   {
    "nct": "NCT06858280",
    "t": "Patiromer and Diet/hrQoL in Chronic Dialysis",
    "phase": [
     "PHASE3"
    ],
    "n": 40
   }
  ],
  "severe-hyponatremia": [
   {
    "nct": "NCT06020495",
    "t": "Systematic Use of DDAVP to Prevent Serum Sodium Overcorrection in Severe Hyponatremia",
    "phase": [
     "PHASE3"
    ],
    "n": 260
   }
  ],
  "pheochromocytoma-crisis": [
   {
    "nct": "NCT05636540",
    "t": "In Vivo PARP-1 Expression With 18F-FluorThanatrace PET/CT in Patients With Pheochromocytoma and Paraganglioma",
    "phase": [
     "EARLY_PHASE1"
    ],
    "n": 30
   }
  ],
  "rhabdomyolysis": [
   {
    "nct": "NCT06429982",
    "t": "Dexamethasone Use in Pediatric Rhabdomyolysis Patients in Addition to Standard Protocols",
    "phase": [
     "PHASE1"
    ],
    "n": 50
   },
   {
    "nct": "NCT07528300",
    "t": "Effect of Battlefield Acupuncture on Pain Control During Inpatient Treatment of Exertional Rhabdomyolysis",
    "phase": [],
    "n": 36
   }
  ],
  "severe-hypoglycemia": [
   {
    "nct": "NCT04615546",
    "t": "Role of Nutrient Transit in Hyperinsulinemic Hypoglycemia",
    "phase": [],
    "n": 60
   }
  ],
  "acetaminophen-overdose": [
   {
    "nct": "NCT05557448",
    "t": "To Evaluate the Efficacy and Safety of TYNADOTE® in the Treatment of Acetaminophen Overdose",
    "phase": [
     "PHASE2"
    ],
    "n": 24
   }
  ],
  "carbon-monoxide": [
   {
    "nct": "NCT06811675",
    "t": "The Efficacy of Dexamethasone in Combination With N-acetylcysteine in Preventing Neurocognitive Sequelae Due to Carbon Monoxide Poisoning",
    "phase": [
     "PHASE4"
    ],
    "n": 128
   }
  ],
  "opioid-overdose": [
   {
    "nct": "NCT07637994",
    "t": "Improving Jail Response to the Overdose Crisis: A Hybrid Trial of Jail ECHO to Improve MOUD Implementation and Public Health Outcomes",
    "phase": [],
    "n": 100
   },
   {
    "nct": "NCT06823453",
    "t": "Reducing Overdose and Substance Use-related Stigma by Training Non-substance-using Friends and Family Members of People Who Use Opioids to Be Harm Reduction Champions",
    "phase": [],
    "n": 600
   }
  ],
  "organophosphate": [
   {
    "nct": "NCT07777835",
    "t": "Magnesium Sulphate With Atropine and Pralidoxime vs Standard Therapy Alone in Acute Organophosphate Poisoning",
    "phase": [],
    "n": 38
   }
  ],
  "heat-stroke": [
   {
    "nct": "NCT06537557",
    "t": "Application of an Early In-Hospital Temperature Management Protocol for Heat Stroke Patients",
    "phase": [],
    "n": 188
   },
   {
    "nct": "NCT05923931",
    "t": "Non-inferiority Study of the Effect of Non-cooling Blanket on Body Temperature in Patients With Heat Stroke",
    "phase": [],
    "n": 126
   }
  ],
  "ruptured-ectopic": [
   {
    "nct": "NCT06354439",
    "t": "Use of Letrozole for Ectopic Pregnancy",
    "phase": [
     "PHASE4"
    ],
    "n": 130
   },
   {
    "nct": "NCT07057115",
    "t": "Comparison of vNOTES and Laparoscopic Salpingectomy in the Surgical Treatment of Ectopic Pregnancy",
    "phase": [],
    "n": 56
   }
  ],
  "postpartum-hemorrhage": [
   {
    "nct": "NCT06333340",
    "t": "Comparative Efficacy of Carbetocin and Oxytocin in Parturients at Risk of Atonic Postpartum Hemorrhage Undergoing Elective Cesarean Delivery",
    "phase": [],
    "n": 160
   },
   {
    "nct": "NCT05562609",
    "t": "Tranexamic Acid to Prevent Heavy Bleeding After Childbirth in Women at Higher Risk",
    "phase": [
     "PHASE3"
    ],
    "n": 40000
   }
  ],
  "obstructed-pyelonephritis": [
   {
    "nct": "NCT07826325",
    "t": "Effect of Emergency Urinary Drainage on Subsequent PCNL Outcomes in Obstructive Urosepsis",
    "phase": [],
    "n": 100
   }
  ],
  "foreign-body-aspiration": [
   {
    "nct": "NCT07699341",
    "t": "Training on the Heimlich Maneuver for Mothers of Children With Disabilities",
    "phase": [],
    "n": 70
   }
  ],
  "kawasaki": [
   {
    "nct": "NCT05643651",
    "t": "Rivaroxaban for Children Aged Over 2 Years With Giant Coronary Artery Aneurysms After Kawasaki Disease",
    "phase": [
     "PHASE4"
    ],
    "n": 100
   },
   {
    "nct": "NCT06978439",
    "t": "Model-informed Dose Optimization for Rivaroxaban in Children With Giant Coronary Artery Aneurysm After Kawasaki Disease",
    "phase": [
     "PHASE4"
    ],
    "n": 10
   }
  ],
  "neonatal-sepsis": [
   {
    "nct": "NCT07421323",
    "t": "Chlorhexidine Gluconate and Alcohol Hand Rubbing on Healthcare-associated Infection",
    "phase": [],
    "n": 100
   },
   {
    "nct": "NCT05604846",
    "t": "Probiotic Supplementation in Extremely Preterm Infants in Scandinavia",
    "phase": [],
    "n": 1600
   }
  ],
  "ductal-dependent-heart": [
   {
    "nct": "NCT06150560",
    "t": "A Study of Angiotensin-II Receptor Blocker on Cardiovascular Remodeling (VALUE Trial)",
    "phase": [
     "PHASE3"
    ],
    "n": 120
   },
   {
    "nct": "NCT07316855",
    "t": "Evaluating the Feasibility of Bioresorbable Iron-Based Covered Stent: A Clinical Trial",
    "phase": [],
    "n": 10
   }
  ],
  "nec": [
   {
    "nct": "NCT05213806",
    "t": "WithHolding Enteral Feeds Around Blood Transfusion (International)",
    "phase": [],
    "n": 4333
   },
   {
    "nct": "NCT07045844",
    "t": "Effects of Enteral Feeding Regimens on NEC, Mortality, and Neurodevelopment in Very Preterm Infants",
    "phase": [],
    "n": 2324
   }
  ],
  "tumor-lysis": [
   {
    "nct": "NCT06428019",
    "t": "A Study to Evaluate the Risk of Tumor Lysis Syndrome (TLS) in Adult Participants Receiving Oral Venetoclax in Combination With Intravenously Infused Obinutuzumab or Oral Acalabrutinib for Previously Untreated Chronic Lymphocytic Leukemia (CLL)",
    "phase": [
     "PHASE3"
    ],
    "n": 170
   }
  ],
  "sickle-acute-chest": [
   {
    "nct": "NCT05640271",
    "t": "Tocilizumab for Acute Chest Syndrome",
    "phase": [
     "PHASE2"
    ],
    "n": 200
   }
  ],
  "neutropenic-sepsis": [
   {
    "nct": "NCT07372131",
    "t": "Antibiotic Duration and Outcomes in High-Risk Febrile Neutropenia Patients",
    "phase": [],
    "n": 172
   }
  ],
  "malignant-cord-compression": [
   {
    "nct": "NCT06965101",
    "t": "To Determine Whether it is Feasible to Treat Patients Requiring Urgent Radiotherapy Diagnosed With Metastatic Cord Compression (MSCC) on the Magnetic Resonance Linear Accelerator (MRL) in a Single Appointment and Compare it to the Standard of Care Radiotherapy Pathway",
    "phase": [],
    "n": 72
   },
   {
    "nct": "NCT06293157",
    "t": "Carbon Fiber Transpedicular Screws in Treatment of Spinal Metastatic Disease",
    "phase": [],
    "n": 226
   }
  ]
 },
 "_meta": {
  "pulled": "14 Dec 2026",
  "via": "PubMed and Europe PMC",
  "conditions": 103,
  "articles": 219,
  "catalogue": "Mondo 2026-12-01, CC BY 4.0"
 }
};
