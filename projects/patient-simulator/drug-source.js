/*
 * Where each drug profile comes from: the FDA label it is drawn from, that label's own half-life sentence where it gives
 * one, how many FAERS reports name the drug, whether it is in shortage, and the identifiers to look it up elsewhere.
 * Pulled 16 Dec 2026 from openFDA, DailyMed, RxNorm and ChEMBL. Public data, no dose or dosing guidance. Not medical advice.
 */
(function (root) {
  var D = {
 "meta": {
  "pulled": "16 Dec 2026",
  "via": "openFDA drug label, drug event (FAERS) and shortage endpoints, DailyMed, RxNorm and ChEMBL",
  "note": "The label a profile is drawn from, not a dose. Where a profile stands for a class, the label is one example of it."
 },
 "d": {
  "epinephrine": {
   "lab": {
    "id": "01fd19cd-190c-4989-b733-60ba95941297",
    "brand": "epinephrine",
    "gen": "EPINEPHRINE",
    "by": "GLENMARK PHARMACEUTICALS INC., USA",
    "eff": "2025-12-18",
    "app": "ANDA218144",
    "boxed": false
   },
   "half": "Following intravenous injection, epinephrine is rapidly cleared from the plasma with an effective half-life of < 5 min.",
   "ae": 66806,
   "short": {
    "cur": 48,
    "n": 48,
    "upd": "12/08/2026"
   },
   "appr": 1965,
   "ids": {
    "rx": "3992",
    "unii": "YKH834O4BH",
    "chembl": "CHEMBL679"
   },
   "q": "epinephrine"
  },
  "norepinephrine": {
   "lab": {
    "id": "0ea48ab6-e166-df31-b132-70ef982a2d02",
    "brand": "NOREPINEPHRINE BITARTRATE",
    "gen": "NOREPINEPHRINE BITARTRATE",
    "by": "BIOCON PHARMA INC.",
    "eff": "2025-06-17",
    "app": "ANDA219443",
    "boxed": false
   },
   "half": "Elimination The mean half-life of norepinephrine is approximately 2.4 min.",
   "ae": 14750,
   "appr": 1950,
   "ids": {
    "rx": "7508",
    "unii": "IFY5PE3ZRW",
    "chembl": "CHEMBL1437"
   },
   "q": "norepinephrine bitartrate"
  },
  "insulin": {
   "lab": {
    "id": "afca6e80-a802-49fb-a978-5fe28a173001",
    "brand": "MYXREDLIN",
    "gen": "INSULIN HUMAN",
    "by": "Baxter Healthcare Corporation",
    "eff": "2025-03-07",
    "app": "BLA208157",
    "boxed": false
   },
   "ae": 39827,
   "appr": 1982,
   "ids": {
    "rx": "253182",
    "unii": "1Y17CTI5SR",
    "chembl": "CHEMBL1201631"
   },
   "q": "insulin human"
  },
  "heparin": {
   "lab": {
    "id": "02fb700d-a28c-4d45-b78d-382dc0d5986c",
    "brand": "Heparin Sodium",
    "gen": "HEPARIN SODIUM",
    "by": "Meitheal Pharmaceuticals Inc.",
    "eff": "2025-09-26",
    "app": "ANDA211007",
    "boxed": false
   },
   "half": "The plasma half-life is dose-dependent and it ranges from 0.5 to 2 h.",
   "ae": 14139,
   "short": {
    "cur": 8,
    "n": 8,
    "upd": "12/08/2026"
   },
   "appr": 2023,
   "ids": {
    "rx": "314659",
    "unii": "ZZ45AB24CA",
    "chembl": "CHEMBL4650299"
   },
   "q": "heparin sodium"
  },
  "alteplase": {
   "lab": {
    "id": "91ecdef2-95ff-42dd-a31c-c8a09cab3ad9",
    "brand": "Cathflo Activase",
    "gen": "ALTEPLASE",
    "by": "Genentech, Inc.",
    "eff": "2026-01-20",
    "app": "BLA103172",
    "boxed": false
   },
   "ae": 15039,
   "short": {
    "cur": 0,
    "n": 1,
    "upd": "05/21/2026"
   },
   "appr": 1996,
   "ids": {
    "rx": "8410",
    "unii": "1RXS4UE564",
    "chembl": "CHEMBL1201593"
   },
   "q": "alteplase"
  },
  "aspirin": {
   "lab": {
    "id": "0058175f-3474-40c3-a046-6cfaec86d84b",
    "brand": "Low Dose Aspirin",
    "gen": "ASPIRIN",
    "by": "P & L Development, LLC",
    "eff": "2024-04-16",
    "app": "M013",
    "boxed": false
   },
   "ae": 541993,
   "short": {
    "cur": 0,
    "n": 1,
    "upd": "07/23/2026"
   },
   "appr": 1950,
   "ids": {
    "rx": "1191",
    "unii": "R16CO5Y76E",
    "chembl": "CHEMBL25"
   },
   "q": "aspirin"
  },
  "naloxone": {
   "lab": {
    "id": "201fdedf-1736-4e52-9d7d-de14292547fd",
    "brand": "Naloxone Hydrochloride",
    "gen": "NALOXONE HYDROCHLORIDE",
    "by": "Fresenius Kabi USA, LLC",
    "eff": "2025-07-31",
    "app": "ANDA213573",
    "boxed": false
   },
   "half": "In one study the serum half-life in adults ranged from 30 to 81 minutes (mean 64 ± 12 minutes).",
   "ae": 4867,
   "appr": 1971,
   "ids": {
    "rx": "203192",
    "unii": "F850569PQR",
    "chembl": "CHEMBL80"
   },
   "q": "naloxone hydrochloride"
  },
  "adenosine": {
   "lab": {
    "id": "1809fc7e-f5d8-18d8-e063-6394a90a7713",
    "brand": "ADENOSINE",
    "gen": "ADENOSINE",
    "by": "HF Acquisition Co LLC, DBA HealthFirst",
    "eff": "2024-05-09",
    "app": "ANDA205568",
    "boxed": false
   },
   "half": "While extracellular adenosine is primarily cleared by cellular uptake with a half-life of less than 10 seconds in whole blood, excessive amounts may be deaminated by an ecto-form of adenosine deaminase.",
   "ae": 1629,
   "appr": 1989,
   "ids": {
    "rx": "296",
    "unii": "K72T3FS567",
    "chembl": "CHEMBL477"
   },
   "q": "adenosine"
  },
  "magnesium": {
   "lab": {
    "id": "8da9c33f-e3cd-4026-b034-2b964401b346",
    "brand": "Magnesium Sulfate in Dextrose",
    "gen": "MAGNESIUM SULFATE",
    "by": "WG Critical Care, LLC",
    "eff": "2026-09-30",
    "app": "ANDA207349",
    "boxed": false
   },
   "ae": 13189,
   "ids": {
    "rx": "6585",
    "unii": "SK47B8698T",
    "chembl": "CHEMBL1201230"
   },
   "q": "magnesium sulfate"
  },
  "labetalol": {
   "lab": {
    "id": "1b96ddc9-d0c3-488a-a113-66491fd3d899",
    "brand": "Labetalol Hydrochloride",
    "gen": "LABETALOL HYDROCHLORIDE",
    "by": "Cardinal Health 107, LLC",
    "eff": "2026-06-03",
    "app": "ANDA075239",
    "boxed": false
   },
   "half": "Pharmacokinetics and Metabolism Following intravenous infusion, the elimination half-life is about 5.5 hours and the total body clearance is approximately 33 mL/min/kg.",
   "ae": 2021,
   "appr": 1984,
   "ids": {
    "rx": "202693",
    "unii": "1GEV3BAW9J",
    "chembl": "CHEMBL429"
   },
   "q": "labetalol hydrochloride"
  },
  "betablocker": {
   "lab": {
    "id": "09566368-f91d-43a3-b683-30c844fb125a",
    "brand": "Metoprolol",
    "gen": "METOPROLOL TARTRATE",
    "by": "Baxter Healthcare Corporation",
    "eff": "2024-05-13",
    "app": "ANDA078950",
    "boxed": false
   },
   "half": "Elimination Elimination is mainly by biotransformation in the liver, and the plasma half-life ranges from approximately 3 hours to 7 hours.",
   "eg": "metoprolol",
   "ae": 275111,
   "appr": 1978,
   "ids": {
    "rx": "203191",
    "unii": "W5S57Y3A5L",
    "chembl": "CHEMBL13"
   },
   "q": "metoprolol tartrate"
  },
  "benzodiazepine": {
   "lab": {
    "id": "20140b19-846b-425f-b191-670e17809945",
    "brand": "Lorazepam",
    "gen": "LORAZEPAM",
    "by": "Hospira, Inc.",
    "eff": "2026-07-10",
    "app": "ANDA074243",
    "boxed": true
   },
   "half": "Following parenteral administration, the terminal half-life and total clearance averaged 14 ± 5 hours and 1.1 ± 0.4 mL/min/kg, respectively.",
   "ae": 180766,
   "short": {
    "cur": 11,
    "n": 11,
    "upd": "12/14/2026"
   },
   "appr": 1977,
   "ids": {
    "rx": "6470",
    "unii": "O26FZP769L",
    "chembl": "CHEMBL580"
   },
   "q": "lorazepam"
  },
  "hydrocortisone": {
   "lab": {
    "id": "37534164-9de5-4bb3-9f87-341dfcf90883",
    "brand": "Hydrocortisone sodium succinate",
    "gen": "HYDROCORTISONE SODIUM SUCCINATE",
    "by": "Zydus Pharmaceuticals USA Inc.",
    "eff": "2026-05-08",
    "app": "ANDA217191",
    "boxed": false
   },
   "ae": 9514,
   "appr": 1952,
   "ids": {
    "rx": "235483",
    "unii": "50LQB69S1Z",
    "chembl": "CHEMBL389621"
   },
   "q": "hydrocortisone sodium succinate"
  },
  "steroid": {
   "lab": {
    "id": "0277cc0a-2fd4-4605-a310-b613be84ee26",
    "brand": "Dexamethasone Sodium Phosphate",
    "gen": "DEXAMETHASONE SODIUM PHOSPHATE",
    "by": "Hikma Pharmaceuticals USA Inc.",
    "eff": "2026-01-22",
    "app": "ANDA087702",
    "boxed": false
   },
   "ae": 10391,
   "short": {
    "cur": 19,
    "n": 19,
    "upd": "12/14/2026"
   },
   "appr": 1958,
   "ids": {
    "rx": "48933",
    "unii": "AI9376Y64P",
    "chembl": "CHEMBL384467"
   },
   "q": "dexamethasone sodium phosphate"
  },
  "antibiotic": {
   "lab": {
    "id": "03283208-8616-4117-9d2b-aa8046017a4f",
    "brand": "Ceftriaxone Sodium",
    "gen": "CEFTRIAXONE SODIUM",
    "by": "Hospira, Inc",
    "eff": "2026-01-19",
    "app": "ANDA065169",
    "boxed": false
   },
   "half": "Based on middle ear fluid ceftriaxone concentrations in the 23 to 25 hour and the 46 to 50 hour sampling time intervals, a half-life of 25 hours was calculated.",
   "eg": "ceftriaxone",
   "ae": 38982,
   "short": {
    "cur": 0,
    "n": 2,
    "upd": "10/30/2026"
   },
   "appr": 1984,
   "ids": {
    "rx": "203172",
    "unii": "023Z5BR09K",
    "chembl": "CHEMBL161"
   },
   "q": "ceftriaxone sodium"
  },
  "acyclovir": {
   "lab": {
    "id": "23a7cf9e-f21b-06c2-e063-6394a90aa623",
    "brand": "Acyclovir Sodium",
    "gen": "ACYCLOVIR SODIUM",
    "by": "ProPharma Distribution",
    "eff": "2025-07-18",
    "app": "ANDA203701",
    "boxed": false
   },
   "ae": 1267,
   "appr": 1982,
   "ids": {
    "rx": "81944",
    "unii": "927L42J563",
    "chembl": "CHEMBL184"
   },
   "q": "acyclovir sodium"
  },
  "glucagon": {
   "lab": {
    "id": "15b49500-0aae-4e25-9a1d-709983233cc6",
    "brand": "Glucagon",
    "gen": "GLUCAGON",
    "by": "Mylan Pharmaceuticals Inc.",
    "eff": "2024-12-15",
    "app": "ANDA204468",
    "boxed": false
   },
   "half": "The mean half-life ranged from 8 to 18 minutes.",
   "ae": 4232,
   "appr": 1998,
   "ids": {
    "rx": "4832",
    "chembl": "CHEMBL5314341"
   },
   "q": "glucagon"
  },
  "atropine": {
   "lab": {
    "id": "0060b971-19bd-2849-e063-6294a90afca8",
    "brand": "ATROPINE SULFATE",
    "gen": "ATROPINE SULFATE",
    "by": "HF Acquisition Co LLC, DBA HealthFirst",
    "eff": "2024-01-28",
    "app": "ANDA216120",
    "boxed": false
   },
   "ae": 10981,
   "short": {
    "cur": 17,
    "n": 17,
    "upd": "12/14/2026"
   },
   "appr": 1960,
   "ids": {
    "rx": "153971",
    "unii": "03J5ZE7KA5",
    "chembl": "CHEMBL517712"
   },
   "q": "atropine sulfate"
  },
  "calcium": {
   "lab": {
    "id": "0deed071-d89d-420e-b4b4-797dce0ad8f0",
    "brand": "Calcium Gluconate in Sodium Chloride",
    "gen": "CALCIUM GLUCONATE",
    "by": "WG Critical Care, LLC",
    "eff": "2026-07-31",
    "app": "NDA210906",
    "boxed": false
   },
   "ae": 12182,
   "appr": 1982,
   "ids": {
    "rx": "1908",
    "unii": "CZN0MI5R31",
    "chembl": "CHEMBL1200496"
   },
   "q": "calcium gluconate"
  },
  "bicarbonate": {
   "lab": {
    "id": "084f5572-8c1f-4802-b179-ca0cc838fc68",
    "brand": "SODIUM BICARBONATE",
    "gen": "SODIUM BICARBONATE",
    "by": "Hospira, Inc.",
    "eff": "2026-03-09",
    "app": "ANDA202432",
    "boxed": false
   },
   "ae": 23572,
   "short": {
    "cur": 11,
    "n": 11,
    "upd": "12/08/2026"
   },
   "appr": 1982,
   "ids": {
    "rx": "36676",
    "unii": "8MDF5V39QO",
    "chembl": "CHEMBL1353"
   },
   "q": "sodium bicarbonate"
  },
  "dantrolene": {
   "lab": {
    "id": "3edcfad5-00ad-7587-e063-6394a90addf3",
    "brand": "Revonto",
    "gen": "DANTROLENE SODIUM",
    "by": "ProPharma Distribution",
    "eff": "2025-12-18",
    "app": "ANDA078378",
    "boxed": false
   },
   "half": "The mean biologic half-life of dantrolene sodium after intravenous administration is variable, between 4 to 8 hours under most experimental conditions.",
   "ae": 1145,
   "appr": 1974,
   "ids": {
    "rx": "3106",
    "unii": "287M0347EV",
    "chembl": "CHEMBL1201288"
   },
   "q": "dantrolene sodium"
  },
  "hydroxocobalamin": {
   "lab": {
    "id": "d56fcc8d-bd64-46ab-b0c0-2124bd745a6b",
    "brand": "Cyanokit",
    "gen": "HYDROXOCOBALAMIN",
    "by": "BTG INTERNATIONAL INC.",
    "eff": "2023-04-27",
    "app": "NDA022041",
    "boxed": false
   },
   "half": "The mean half-life of free and total cobalamins-(III) was found to be approximately 26 to 31 hours at both the 5 g and 10 g dose level.",
   "ae": 4238,
   "short": {
    "cur": 2,
    "n": 3,
    "upd": "12/03/2026"
   },
   "appr": 1982,
   "ids": {
    "rx": "5514",
    "unii": "Q40X8H422O",
    "chembl": "CHEMBL2103737"
   },
   "q": "hydroxocobalamin"
  },
  "methyleneblue": {
   "lab": {
    "id": "2566ce72-9d19-42e5-80f9-8fc4612b1eff",
    "brand": "Methylene Blue",
    "gen": "METHYLENE BLUE",
    "by": "Meitheal Pharmaceuticals Inc.",
    "eff": "2025-01-27",
    "app": "ANDA217380",
    "boxed": true
   },
   "ae": 1578,
   "appr": 2016,
   "ids": {
    "rx": "6878",
    "unii": "T42P99266K",
    "chembl": "CHEMBL550495"
   },
   "q": "methylene blue"
  },
  "acetylcysteine": {
   "lab": {
    "id": "2324d60b-4f49-4759-a46e-a06bfce7e8aa",
    "brand": "Acetylcysteine",
    "gen": "ACETYLCYSTEINE",
    "by": "Sagent Pharmaceuticals",
    "eff": "2022-04-05",
    "app": "ANDA091684",
    "boxed": false
   },
   "half": "12.3 Pharmacokinetics After a single intravenous dose of acetylcysteine, the plasma concentration of total acetylcysteine declined in a poly-exponential decay manner with a mean terminal half-life (T 1/2 ) of 5.6 hours.",
   "ae": 9623,
   "appr": 1963,
   "ids": {
    "rx": "197",
    "unii": "WYQ7N0BPYC",
    "chembl": "CHEMBL600"
   },
   "q": "acetylcysteine"
  },
  "tranexamic": {
   "lab": {
    "id": "00630e54-0e84-465d-96a5-63486c87dcd9",
    "brand": "tranexamic acid",
    "gen": "TRANEXAMIC ACID",
    "by": "Avenacy, Inc.",
    "eff": "2024-03-15",
    "app": "ANDA203521",
    "boxed": false
   },
   "half": "Elimination After an intravenous dose of 1 g, the plasma concentration time curve shows a triexponential decay with a half-life of about 2 hours for the terminal elimination phase.",
   "ae": 9078,
   "appr": 1986,
   "ids": {
    "rx": "10691",
    "unii": "6T84R30KC1",
    "chembl": "CHEMBL877"
   },
   "q": "tranexamic acid"
  },
  "oxytocin": {
   "lab": {
    "id": "6d4b2c25-2e5d-49b5-93bc-2ae8a20916d1",
    "brand": "Pitocin",
    "gen": "OXYTOCIN",
    "by": "Par Health USA, LLC",
    "eff": "2026-05-06",
    "app": "NDA018261",
    "boxed": true
   },
   "ae": 3046,
   "appr": 1980,
   "ids": {
    "rx": "7824",
    "unii": "1JQS135EYN",
    "chembl": "CHEMBL395429"
   },
   "q": "oxytocin"
  },
  "furosemide": {
   "lab": {
    "id": "08a44bdd-028d-41af-9d4e-70971b0bcc4e",
    "brand": "Furosemide",
    "gen": "FUROSEMIDE",
    "by": "Phlow Corporation",
    "eff": "2026-12-03",
    "app": "NDA018902",
    "boxed": false
   },
   "half": "Elimination The terminal half-life of furosemide is approximately 2 hours.",
   "ae": 403546,
   "short": {
    "cur": 30,
    "n": 33,
    "upd": "12/14/2026"
   },
   "appr": 1966,
   "ids": {
    "rx": "4603",
    "unii": "7LXU5N7ZO5",
    "chembl": "CHEMBL35"
   },
   "q": "furosemide"
  },
  "nitrate": {
   "lab": {
    "id": "3f2c9570-a544-1982-e063-6294a90a3067",
    "brand": "Nitroglycerin In Dextrose",
    "gen": "NITROGLYCERIN",
    "by": "ProPharma Distribution",
    "eff": "2025-12-18",
    "app": "NDA019970",
    "boxed": false
   },
   "half": "Pharmacokinetics: The volume of distribution of nitroglycerin is about 3 L/kg, and nitroglycerin is cleared from this volume at extremely rapid rates, with a resulting serum half-life of about 3 minutes.",
   "ae": 54036,
   "short": {
    "cur": 0,
    "n": 1,
    "upd": "04/14/2026"
   },
   "appr": 1981,
   "ids": {
    "rx": "4917",
    "unii": "G59M7S0WS3",
    "chembl": "CHEMBL730"
   },
   "q": "nitroglycerin"
  },
  "salbutamol": {
   "lab": {
    "id": "04c8a345-0a0d-5a01-e063-6294a90a40d2",
    "brand": "Albuterol Sulfate HFA",
    "gen": "ALBUTEROL SULFATE",
    "by": "Advanced Rx of Tennessee, LLC",
    "eff": "2024-12-31",
    "app": "NDA020983",
    "boxed": false
   },
   "half": "Apparent terminal plasma half-life of albuterol is approximately 4.6 hours.",
   "ae": 302880,
   "short": {
    "cur": 0,
    "n": 3,
    "upd": "08/27/2026"
   },
   "appr": 1981,
   "ids": {
    "rx": "142153",
    "unii": "021SEF3731",
    "chembl": "CHEMBL714"
   },
   "q": "albuterol sulfate"
  },
  "mannitol": {
   "lab": {
    "id": "0d914965-7001-45cb-ba51-d7c5964b05bc",
    "brand": "Osmitrol",
    "gen": "MANNITOL",
    "by": "Baxter Healthcare Company",
    "eff": "2025-08-26",
    "app": "NDA013684",
    "boxed": false
   },
   "half": "The elimination half-life of mannitol is 0.5 to 2.5 hours.",
   "ae": 4993,
   "appr": 1982,
   "ids": {
    "rx": "6628",
    "unii": "3OWL53L36A",
    "chembl": "CHEMBL689"
   },
   "q": "mannitol"
  },
  "dextrose": {
   "lab": {
    "id": "0332f34a-7038-47cc-ba59-d55cad6b73ca",
    "brand": "DEXTROSE",
    "gen": "DEXTROSE MONOHYDRATE",
    "by": "Baxter Healthcare Corporation",
    "eff": "2019-08-05",
    "app": "NDA020047",
    "boxed": false
   },
   "ae": 13929,
   "short": {
    "cur": 49,
    "n": 50,
    "upd": "12/08/2026"
   },
   "appr": 1982,
   "ids": {
    "rx": "1299920",
    "unii": "LX22YL083G",
    "chembl": "CHEMBL1222250"
   },
   "q": "dextrose monohydrate"
  },
  "digifab": {
   "lab": {
    "id": "49ee0505-77a0-1ff4-e063-6294a90a410e",
    "brand": "DigiFab",
    "gen": "OVINE DIGOXIN IMMUNE FAB",
    "by": "Salvagenix Inc.",
    "eff": "2026-04-13",
    "app": "BLA103910",
    "boxed": false
   },
   "ae": 207,
   "ids": {
    "rx": "1745257",
    "unii": "YB12NQZ1YN"
   },
   "q": "ovine digoxin immune fab"
  },
  "deferoxamine": {
   "lab": {
    "id": "38eff751-96c5-c48a-e063-6294a90a0e48",
    "brand": "Desferal",
    "gen": "DEFEROXAMINE MESYLATE",
    "by": "MITEM PHARMA",
    "eff": "2026-11-19",
    "app": "NDA016267",
    "boxed": false
   },
   "ae": 2176,
   "appr": 1968,
   "ids": {
    "rx": "3132",
    "unii": "V9TKO7EO6K",
    "chembl": "CHEMBL556"
   },
   "q": "deferoxamine mesylate"
  },
  "antivenom": {
   "lab": {
    "id": "77abd784-3387-420d-abdc-4fe97215d233",
    "brand": "CroFab",
    "gen": "OVINE CROTALIDAE VENOMS IMMUNE FAB",
    "by": "BTG International Inc.",
    "eff": "2026-04-13",
    "app": "BLA103788",
    "boxed": false
   },
   "half": "Total Fab was shown to have a volume of distribution of 0.3 L/kg, a systemic clearance of 32 mL/min (approximately 0.4 mL/min/kg) and an elimination half-life of approximately 15 hours.",
   "eg": "a pit viper antivenom",
   "ae": 776,
   "ids": {
    "rx": "1008507",
    "unii": "RBR61YAJ4V"
   },
   "q": "ovine crotalidae venoms immune fab"
  },
  "artesunate": {
   "nolab": "No SPL for artesunate in the openFDA drug label endpoint on 16 Dec 2026",
   "appr": 2020,
   "ids": {
    "rx": "18346",
    "chembl": "CHEMBL361497"
   },
   "q": "artesunate"
  },
  "ivig": {
   "lab": {
    "id": "6f1933e0-240f-48f4-b246-8a30e63a4160",
    "brand": "QIVIGY kthm",
    "gen": "HUMAN IMMUNOGLOBULIN G",
    "by": "Kedrion S.p.A.",
    "eff": "2026-02-02",
    "app": "BLA125822",
    "boxed": true
   },
   "ae": 56774,
   "appr": 2006,
   "ids": {
    "rx": "1426680",
    "unii": "66Y330CJHS",
    "chembl": "CHEMBL1201599"
   },
   "q": "human immunoglobulin g"
  },
  "octreotide": {
   "lab": {
    "id": "01962c67-e551-47b6-a276-e1ae1860d2a4",
    "brand": "Octreotide Acetate",
    "gen": "OCTREOTIDE ACETATE",
    "by": "Meitheal Pharmaceuticals, Inc.",
    "eff": "2025-01-16",
    "app": "ANDA075957",
    "boxed": false
   },
   "half": "Elimination The elimination of octreotide from plasma had an apparent half-life of 1.7 to 1.9 hours compared with 1 to 3 minutes with the natural hormone.",
   "ae": 30708,
   "appr": 1988,
   "ids": {
    "rx": "221130",
    "unii": "75R0U2568I",
    "chembl": "CHEMBL1680"
   },
   "q": "octreotide acetate"
  },
  "octreotide2": {
   "lab": {
    "id": "01962c67-e551-47b6-a276-e1ae1860d2a4",
    "brand": "Octreotide Acetate",
    "gen": "OCTREOTIDE ACETATE",
    "by": "Meitheal Pharmaceuticals, Inc.",
    "eff": "2025-01-16",
    "app": "ANDA075957",
    "boxed": false
   },
   "half": "Elimination The elimination of octreotide from plasma had an apparent half-life of 1.7 to 1.9 hours compared with 1 to 3 minutes with the natural hormone.",
   "ae": 30708,
   "appr": 1988,
   "ids": {
    "rx": "221130",
    "unii": "75R0U2568I",
    "chembl": "CHEMBL1680"
   },
   "q": "octreotide acetate"
  },
  "pcc": {
   "lab": {
    "id": "68fa4f90-8b01-6498-4140-e0be5247c3fe",
    "brand": "Balfaxar",
    "gen": "PROTHROMBIN COMPLEX CONCENTRATE (HUMAN)",
    "by": "Octapharma USA Inc",
    "eff": "2023-07-21",
    "app": "BLA125776",
    "boxed": true
   },
   "ae": 6,
   "ids": {
    "rx": "1670383",
    "unii": "6U90Y1795T"
   },
   "q": "prothrombin complex concentrate (human)"
  },
  "pge1": {
   "lab": {
    "id": "930f8c02-46a8-4cff-a484-660468ab23c3",
    "brand": "PROSTIN VR PEDIATRIC",
    "gen": "ALPROSTADIL",
    "by": "Pharmacia & Upjohn Company LLC",
    "eff": "2026-11-10",
    "app": "NDA018484",
    "boxed": true
   },
   "ae": 3627,
   "appr": 1981,
   "ids": {
    "rx": "598",
    "unii": "F5TD010360",
    "chembl": "CHEMBL495"
   },
   "q": "alprostadil"
  },
  "rasburicase": {
   "lab": {
    "id": "0ae10bc4-6b65-402f-9db5-2d7753054922",
    "brand": "Elitek",
    "gen": "RASBURICASE",
    "by": "Sanofi-Aventis U.S. LLC",
    "eff": "2026-07-30",
    "app": "BLA103946",
    "boxed": true
   },
   "ae": 2476,
   "appr": 2001,
   "ids": {
    "rx": "283821",
    "chembl": "CHEMBL1201594"
   },
   "q": "rasburicase"
  },
  "cotrimoxazole": {
   "lab": {
    "id": "079c828c-148f-45b9-966e-d8906043b2a2",
    "brand": "Sulfamethoxazole and Trimethoprim",
    "gen": "SULFAMETHOXAZOLE AND TRIMETHOPRIM",
    "by": "Quality Care Products LLC",
    "eff": "2024-12-17",
    "app": "ANDA090624",
    "boxed": false
   },
   "half": "The mean serum half-lives of sulfamethoxazole and trimethoprim are 10 and 8 to 10 hours, respectively.",
   "ae": 85161,
   "ids": {
    "rx": "10831",
    "unii": "JE42381TNV"
   },
   "q": "sulfamethoxazole and trimethoprim"
  },
  "levothyroxine": {
   "lab": {
    "id": "08f4b1f8-6807-47e7-bef8-8d1972aa0557",
    "brand": "Levothyroxine Sodium",
    "gen": "LEVOTHYROXINE SODIUM",
    "by": "Fresenius Kabi USA, LLC",
    "eff": "2025-03-17",
    "app": "NDA210632",
    "boxed": true
   },
   "half": "The higher affinity of both TBG and TBPA for T4 partially explains the higher serum levels, slower metabolic clearance, and longer half life of T4 compared to T3.",
   "ae": 304483,
   "appr": 1982,
   "ids": {
    "rx": "40144",
    "unii": "9J765S329G",
    "chembl": "CHEMBL1624"
   },
   "q": "levothyroxine sodium"
  },
  "antithyroid": {
   "lab": {
    "id": "05a8fed7-f805-4c59-8840-630174b6d130",
    "brand": "methimazole",
    "gen": "METHIMAZOLE",
    "by": "Viona Pharmaceuticals Inc.",
    "eff": "2025-09-10",
    "app": "ANDA218830",
    "boxed": false
   },
   "eg": "methimazole",
   "ae": 7991,
   "appr": 1950,
   "ids": {
    "rx": "6835",
    "unii": "554Z48XN5E",
    "chembl": "CHEMBL1515"
   },
   "q": "methimazole"
  },
  "calcitonin": {
   "lab": {
    "id": "0365ebf8-0cb6-49ce-bfde-707d42b9ab00",
    "brand": "CALCITONIN SALMON",
    "gen": "CALCITONIN SALMON",
    "by": "Zydus Pharmaceuticals USA Inc.",
    "eff": "2026-03-06",
    "app": "ANDA215864",
    "boxed": false
   },
   "half": "The terminal half-life is approximately 58 minutes for intramuscular administration and 59 to 64 minutes for subcutaneous administration.",
   "ae": 3121,
   "appr": 1978,
   "ids": {
    "rx": "36118",
    "unii": "7SFC6U2VI5",
    "chembl": "CHEMBL3989767"
   },
   "q": "calcitonin salmon"
  },
  "pralidoxime": {
   "lab": {
    "id": "2741d8fd-51c2-46be-880b-99f2b20a6137",
    "brand": "Protopam Chloride",
    "gen": "PRALIDOXIME CHLORIDE",
    "by": "Baxter Healthcare Corporation",
    "eff": "2026-04-01",
    "app": "NDA014134",
    "boxed": false
   },
   "half": "After the continuous infusion was discontinued, determinations of the apparent volume of distribution and half-life ranged from 1.7 to 13.8 L/kg and from 2.4 to 5.3 hours, respectively.",
   "ae": 26,
   "appr": 1964,
   "ids": {
    "rx": "55322",
    "unii": "38X7XS076H",
    "chembl": "CHEMBL1420"
   },
   "q": "pralidoxime chloride"
  },
  "nifedipine": {
   "lab": {
    "id": "09a04e5f-d3b0-4ee3-b12d-f74203262179",
    "brand": "Nifedipine",
    "gen": "NIFEDIPINE",
    "by": "Aphena Pharma Solutions - Tennessee, LLC",
    "eff": "2019-06-06",
    "app": "ANDA203126",
    "boxed": false
   },
   "ae": 47621,
   "appr": 1981,
   "ids": {
    "rx": "7417",
    "unii": "I9ZF7L6G2L",
    "chembl": "CHEMBL193"
   },
   "q": "nifedipine"
  },
  "atra": {
   "lab": {
    "id": "045258e2-5efb-4147-bf74-4c43af04dccc",
    "brand": "Tretinoin",
    "gen": "TRETINOIN",
    "by": "Major Pharmaceuticals",
    "eff": "2026-05-26",
    "app": "ANDA201687",
    "boxed": true
   },
   "ae": 8276,
   "appr": 1971,
   "ids": {
    "rx": "10753",
    "unii": "5688UTC01R",
    "chembl": "CHEMBL38"
   },
   "q": "tretinoin"
  },
  "thiamine": {
   "lab": {
    "id": "0f38c4ba-cebf-49f4-b0a6-8a5d3ebf618c",
    "brand": "Thiamine Hydrochloride",
    "gen": "THIAMINE HYDROCHLORIDE",
    "by": "REMEDYREPACK INC.",
    "eff": "2026-08-31",
    "app": "ANDA080575",
    "boxed": false
   },
   "ae": 12684,
   "appr": 1985,
   "ids": {
    "rx": "235355",
    "unii": "M572600E5P",
    "chembl": "CHEMBL1588"
   },
   "q": "thiamine hydrochloride"
  },
  "acetazolamide": {
   "lab": {
    "id": "0700a910-79aa-4431-aecf-637fe14fcae8",
    "brand": "acetazolamide",
    "gen": "ACETAZOLAMIDE",
    "by": "Heritage Pharmaceuticals Inc. d/b/a Avet Pharmaceuticals Inc.",
    "eff": "2026-05-12",
    "app": "ANDA205530",
    "boxed": false
   },
   "ae": 6065,
   "appr": 1953,
   "ids": {
    "rx": "167",
    "unii": "O3FX965V0I",
    "chembl": "CHEMBL20"
   },
   "q": "acetazolamide"
  },
  "doxycycline": {
   "lab": {
    "id": "0106a3d3-db4d-f6ee-e063-6294a90a25e9",
    "brand": "DOXYCYCLINE HYCLATE",
    "gen": "DOXYCYCLINE HYCLATE",
    "by": "NuCare Pharmaceuticals,Inc.",
    "eff": "2026-08-26",
    "app": "ANDA211343",
    "boxed": false
   },
   "half": "Studies have shown no significant difference in serum half-life of doxycycline (range 18-22 hours) in individuals with normal and severely impaired renal function.",
   "ae": 68696,
   "short": {
    "cur": 0,
    "n": 4,
    "upd": "07/30/2026"
   },
   "appr": 1967,
   "ids": {
    "rx": "23663",
    "unii": "19XTS3T51U",
    "chembl": "CHEMBL1200699"
   },
   "q": "doxycycline hyclate"
  },
  "morphine": {
   "lab": {
    "id": "1034467f-d436-4b87-a902-c7e8885daa8a",
    "brand": "Morphine Sulfate",
    "gen": "MORPHINE SULFATE",
    "by": "International Medication Systems, Limited",
    "eff": "2024-12-30",
    "app": "ANDA202861",
    "boxed": true
   },
   "half": "The accepted elimination half-life in normal subjects is 1.5 to 2 hours.",
   "ae": 121424,
   "short": {
    "cur": 24,
    "n": 30,
    "upd": "12/22/2025"
   },
   "appr": 1984,
   "ids": {
    "rx": "30236",
    "unii": "X3P646A2J0",
    "chembl": "CHEMBL70"
   },
   "q": "morphine sulfate"
  },
  "amphotericin": {
   "lab": {
    "id": "02aadef1-390b-4270-b56d-33452eb89dde",
    "brand": "Amphotericin B",
    "gen": "AMPHOTERICIN B",
    "by": "Sun Pharmaceutical Industries, Inc.",
    "eff": "2026-04-20",
    "app": "ANDA212514",
    "boxed": false
   },
   "half": "However, based on total amphotericin B concentration measured up to 49 days after dosing of amphotericin B liposome for injection, the mean half-life was 100 to 153 hours.",
   "ae": 21088,
   "appr": 1964,
   "ids": {
    "rx": "732",
    "unii": "7XU7A7DROE",
    "chembl": "CHEMBL267345"
   },
   "q": "amphotericin b"
  },
  "procainamide": {
   "lab": {
    "id": "0aac32fa-37b7-5520-e063-6394a90a1fe4",
    "brand": "Procainamide Hydrochloride",
    "gen": "PROCAINAMIDE HYDROCHLORIDE",
    "by": "Medical Purchasing Solutions, LLC",
    "eff": "2023-11-21",
    "app": "ANDA089069",
    "boxed": true
   },
   "ae": 247,
   "appr": 1950,
   "ids": {
    "rx": "155056",
    "unii": "SI4064O0LX",
    "chembl": "CHEMBL640"
   },
   "q": "procainamide hydrochloride"
  },
  "factor8": {
   "lab": {
    "id": "80fa03d2-cd4c-4155-9b57-1396c4fa42da",
    "brand": "ADVATE",
    "gen": "ANTIHEMOPHILIC FACTOR (RECOMBINANT)",
    "by": "Takeda Pharmaceuticals America, Inc.",
    "eff": "2025-04-03",
    "app": "BLA125063",
    "boxed": false
   },
   "ae": 8288,
   "ids": {
    "rx": "1300486"
   },
   "q": "antihemophilic factor (recombinant)"
  }
 }
};
  if (typeof module === "object" && module.exports) module.exports = D; else root.DRUGSRC = D;
})(typeof self !== "undefined" ? self : this);
