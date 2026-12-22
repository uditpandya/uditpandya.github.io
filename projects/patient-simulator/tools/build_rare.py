#!/usr/bin/env python3
"""
Synthetic Patient Simulator: builds rare/rare.json and rare/about-NN.json.
Licensed under the Apache License, Version 2.0.

Nothing about a disease is written here. The signs, how often each occurs, the age it starts, the inheritance, the genes and
the one-paragraph definition all come from Orphanet (Orphadata Science, CC BY 4.0). The wording of a sign comes from the Human
Phenotype Ontology, in its own layperson's term where it has one. A second set of genetic diseases comes from the
Human Phenotype Ontology's own annotations, where a sign is recorded as seen in, say, 5 of 8 published patients; only signs counted
in three or more people are used. Their names and descriptions are Mondo's (CC BY 4.0). A disease already in the Orphanet set, a
subtype of one, and all but the best described of a numbered series are left out. This file only decides, by rule, where a sign is met (asked
about, seen on the body, or found by a test), which part of the body it sits on, and which three other diseases look most alike.

  python3 -I build_rare.py <folder with the Orphadata xml files> <hp.obo> <MedlinePlus topics xml> <phenotype.hpoa> <mondo.obo> <genes_to_disease.txt> <output folder>
"""
import collections, html, json, os, re, sys
import xml.etree.ElementTree as ET

SRC, OBO, PLAIN, HPOA, MONDO, G2D, OUT = sys.argv[1:8]

# ---------- which wording is plain: how often each word is used in MedlinePlus, which is written for patients ----------
common = collections.Counter(re.findall(r"[a-z]+", re.sub(r"<[^>]+>", " ", html.unescape(html.unescape(open(PLAIN, encoding="utf8").read()))).lower()))

# ---------- the ontology ----------
name, lay, up, obsolete, cur = {}, {}, collections.defaultdict(list), set(), None
hpv = ""
for l in open(OBO, encoding="utf8"):
    l = l.rstrip("\n")
    if l.startswith("data-version:"): hpv = re.search(r"\d{4}-\d\d-\d\d", l).group(0)
    elif l.startswith("["): cur = None
    elif l.startswith("id: HP:"): cur = l[4:]
    elif not cur: continue
    elif l.startswith("name: "): name[cur] = l[6:]
    elif l.startswith("is_a: HP:"): up[cur].append(l[6:16])
    elif l.startswith("is_obsolete: true"): obsolete.add(cur)
    elif l.startswith("synonym: ") and "layperson" in l and " EXACT " in l:
        s = re.match(r'synonym: "(.*?)" EXACT', l).group(1)
        lay.setdefault(cur, []).append(s)
import math
proper = {k.strip("'s,") for v in name.values() for k in v.split()[1:] if re.match(r"^[A-Z][a-z]+", k)}
proper = {k for k in proper if common[k.lower()] < 15 or k in ("Parkinson", "Down", "Bell")} | {"Raynaud", "Hodgkin", "Babinski", "Wolff"}
memo = {}
def anc(t):
    if t not in memo:
        s = {t}
        for p in up[t]: s |= anc(p)
        memo[t] = s
    return memo[t]
byname = {v.lower(): k for k, v in name.items()}
def H(*n):
    r = set()
    for x in n:
        if x.lower() not in byname: print("  no such term:", x); continue
        r.add(byname[x.lower()])
    return r

# ---------- where a sign is met ----------
SITES = [  # first match wins; order is from the particular to the general
    ("eyes", H("Abnormality of the eye")), ("mouth", H("Abnormal oral morphology", "Abnormality of the dentition", "Abnormal oral cavity morphology")),
    ("neck", H("Abnormality of the neck", "Abnormality of the voice", "Abnormal larynx morphology")), ("heart", H("Abnormality of the cardiovascular system")),
    ("back", H("Abnormality of the vertebral column")), ("chest", H("Abnormality of the respiratory system", "Abnormal thorax morphology", "Abnormality of the breast")),
    ("belly", H("Abnormality of the digestive system", "Abnormal abdominal wall morphology", "Abnormality of the liver", "Splenomegaly")),
    ("legs", H("Abnormality of the lower limb", "Gait disturbance")), ("arm", H("Abnormality of the upper limb", "Abnormality of the hand")),
    ("skin", H("Abnormality of the integument", "Abnormal skin pigmentation")), ("head", H("Abnormality of the head", "Abnormality of the ear", "Abnormality of the nervous system")),
    ("legs", H("Abnormality of limbs", "Abnormality of the skeletal system", "Abnormality of the musculature", "Growth abnormality")),
]
NOTES = H("Abnormality of the genital system", "Abnormality of the endocrine system", "Abnormality of prenatal development or birth", "Abnormality of the genitourinary system")
TEST = H("Abnormality of metabolism/homeostasis", "Abnormality of blood and blood-forming tissues", "Abnormality of the immune system", "Neoplasm", "Abnormal brain morphology", "Abnormal heart morphology",
         "Abnormality of the kidney", "Abnormality of the urinary system physiology", "Abnormality of the endocrine system", "Abnormality of bone mineral density", "Abnormal pancreas morphology", "Abnormality of the liver", "Abnormal myocardium morphology", "Abnormal peripheral nervous system morphology",
         "Abnormal cerebrospinal fluid morphology", "Abnormal skeletal morphology", "Abnormal lung morphology", "Abnormal cerebral vascular morphology", "Abnormal retinal morphology", "Abnormal optic nerve morphology", "Abnormality of the gastrointestinal tract", "Abnormality of vision", "Abnormal cell morphology")
TESTW = re.compile(r"\b(EEG|MRI|CT\b|ECG|EKG|EMG|electro|biopsy|histolog|circulating|concentration|serum|plasma|urin|blood|cell|level|count|activity|ossificat|epiphys|metaphys|vertebra|aplasia of the|agenesis|corpus callosum|cerebell|cerebral|ventric|white matter|myelin|cortex|cortical|atroph(y|ied) of|cyst|stenosis|aneurysm|hydroneph|reflux|renal|kidney|retin|optic|macul|fundus|audi|bone age|density|osteopor|fibrosis|cirrhosis|cardiomyopathy|septal|valve|aort|duct|artery|embol|thromb|leuk|anemia|penia|cytosis|globulin|heart failure|neuropathy|arrhythm|carcinoma|tumou?r|sarcoma|lymphoma|neoplas|cancer|oma\b|resistance|insufficiency|acid|emia\b|uria\b)", re.I)
ASK = H("Seizure", "Neurodevelopmental abnormality", "Atypical behavior", "Pain", "Fatigue", "Constitutional symptom", "Sleep disturbance", "Recurrent infections", "Vomiting", "Diarrhea", "Constipation", "Dysphagia", "Feeding difficulties", "Nausea and vomiting",
        "Abdominal symptom", "Dyspnea", "Cough", "Hearing impairment", "Visual loss", "Reduced visual acuity", "Photophobia", "Nyctalopia", "Vertigo", "Syncope", "Palpitations", "Chest pain", "Fever", "Weight loss", "Exercise intolerance", "Paresthesia", "Developmental regression", "Failure to thrive", "Abnormal bleeding", "Hyperhidrosis", "Anhidrosis", "Abnormality of taste sensation", "Epistaxis", "Hemoptysis", "Easy fatigability", "Cognitive impairment", "Memory impairment", "Headache", "Migraine", "Poor appetite", "Polydipsia", "Polyuria", "Heat intolerance", "Cold intolerance", "Blindness", "Color vision defect", "Diplopia", "Hoarse voice", "Myalgia", "Muscle spasm", "Pruritus")
SEEN = H("Abnormality of the face", "Abnormality of the neck", "Hyperlordosis", "Lymphadenopathy", "Talipes equinovarus", "Abnormal eyelid morphology", "Abnormal skull morphology", "Abnormality of the outer ear", "Abnormal digit morphology", "Abnormality of the hand", "Abnormal foot morphology", "Abnormality of the integument", "Abnormality of the spleen", "Hepatomegaly", "Scoliosis", "Kyphosis", "Hypotonia", "Hyperreflexia", "Hyporeflexia", "Abnormality of movement", "Ataxia", "Spasticity", "Muscle weakness", "Skeletal muscle atrophy", "Joint hypermobility", "Limitation of joint mobility", "Joint stiffness", "Short stature", "Tall stature", "Obesity", "Abnormality of the dentition", "Nystagmus", "Strabismus", "Cataract", "Ptosis", "Edema", "Jaundice", "Pallor", "Heart murmur", "Gait disturbance", "Abnormal thorax morphology", "Hernia", "Splenomegaly", "Lymphadenopathy", "Cyanosis", "Abnormal rib cage morphology", "Limb undergrowth", "Genu valgum", "Genu varum", "Goiter", "Blue sclerae", "Dysarthria", "Hypertension", "Tachycardia", "Bradycardia", "Abnormal oral mucosa morphology", "Cleft palate", "Cleft lip", "Macroglossia", "Tachypnea", "Stridor", "Somatic sensory dysfunction", "Abnormal cornea morphology", "Abnormality iris morphology", "Abnormality of skull size", "Microcephaly", "Macrocephaly", "Coma", "Ascites", "Arthritis", "Joint swelling", "Paralysis", "Abnormal appendicular skeleton morphology")
# Never shown. Some are not signs, some describe a death or a pregnancy, and some do not belong in something played for learning.
DROP = H("Mode of inheritance", "Clinical modifier", "Clinical course", "Past medical history", "Frequency", "Abnormality of prenatal development or birth", "Self-injurious behavior", "Suicidal ideation", "Death in infancy", "Abnormal eating behavior")
DROPW = re.compile(r"suicid|quality of life|Autosomal|heterogen|self-?(injur|mutilat|harm|inflict|bit)|stillb|fetal|prenatal|death|demise|abortion|miscarriage|pregnan|sexual|masturbat|anorexia nervosa|binge|bulimi|purging|phenotypic abnormality|abnormality of the (nervous|digestive|eye|head)$", re.I)
PRIVATE = re.compile(r"genital|penis|penile|scrot|testi|testes|vagin|vulv|labia|clitor|\buter[iu]|\bovar|hypospad|epispad|micropenis|cryptorch|gonad|breast|nipple|areola|menstru|amenorr|menarche|pubic|pubert|sperm|infertil|impoten|erectile|libido|anus|anal\b|perine|hydrocele|chordee|menopaus|urethr", re.I)
PRIVATE = re.compile(PRIVATE.pattern.replace("|anus|", r"|\banus\b|").replace("|labia|", r"|\blabi(a|um)\b|"), re.I)
MALE = re.compile(r"penis|penile|scrot|testi(s|cular)|testes|hypospad|cryptorch|sperm|erectile|prostat|gynecomast|hydrocele|chordee", re.I)
FEMALE = re.compile(r"vagin|labia|clitor|uter(us|ine)|ovar(y|ian)|menstru|amenorr|menarche|menopaus|vulv", re.I)

ASKW = re.compile(r"prurit|itch|paresthes|photosensitiv|photophob|pain|algia|insomn|intoleran|fatig|dysphag|nausea|dyspnea|tinnit|vertigo|dizz|malaise|snor|claudic|hiccup|burning|numbness|anxiety|depressi|irritab|fracture|vision|visual (loss|impair)|asphyxia|hay fever|rhinitis|birth weight|development", re.I)
WITHIN = re.compile(r"infarct|pulmonary|dysfunction|hypoxemi|necrosis|cleavage|iliac|sutur|cholest|arterial hyp|embryotox|wedging|vertebral body|jugular|lucen|sclerosis of|hyperostosis|synost|dysplasia|dislocat|delayed .*matur|carp(al|us)|femor|tibia|humer|radi(us|al)|ulna|pelvi|acetab|coxa|trabec|phalan|metacarp|metatars|patell|epiph|scler(osis|otic)|cancell|Dandy|imaging|conduction|arrhythmia$|wormian|muscle fib|evoked|bronchiect|ventilat|effusion|laryngomal|vasculit|regurgit|dissection|ectasia|protrusio|spondylol|muscular dystrophy|encephalocele|coagul|bleeding time|susceptib|immun", re.I)
LOOK = re.compile(r"clinodact|brachydact|syndact|polydact|short (thumb|finger|toe|palm|foot|digit|middle|distal)|broad (thumb|finger|toe|hallux)|sclera|dermatit|skin|nail|hair|scoliosis|kypho", re.I)
def station(t):
    a, n = anc(t), name[t]
    if PRIVATE.search(n) or PRIVATE.search(" ".join(lay.get(t, []))): return "note"
    if a & ASK and not (a & SEEN and not a & H("Neurodevelopmental abnormality", "Atypical behavior", "Seizure")): return "ask"
    if ASKW.search(n) and not re.search(r"depressed|depression of|field", n, re.I): return "ask"
    if (TESTW.search(n) or WITHIN.search(n)) and not LOOK.search(n): return "test"
    if a & SEEN: return "exam"
    if a & NOTES: return "note"
    if a & TEST: return "test"
    return "exam"
def site(t):
    a, n = anc(t), name[t]
    if re.search(r"tooth|teeth|dent(al|in|ition)|dontia|philtrum|palat", n, re.I): return "mouth"
    if re.search(r"xerostomia|gingiv|tongue|lip\b|uvula", n, re.I): return "mouth"
    if re.search(r"ectropion|entropion|eyelid|epicanth|palpebral|blephar|\bcanth|telecanth", n, re.I): return "eyes"
    if re.search(r"joint|contracture|arthr(itis|o)", n, re.I) and not a & H("Abnormality of the upper limb"): return "legs"
    if a & H("Abnormality of the integument") and not re.search(r"eye|conjunct|ear", n, re.I) and not a & H("Abnormality of the face", "Abnormality of the hand", "Abnormality of the lower limb"): return "skin"
    if re.search(r"lymphadeno|goit", n, re.I): return "neck"
    if re.search(r"dysarth", n, re.I): return "head"
    if re.search(r"splen|hepatomeg|ascites", n, re.I): return "belly"
    if re.search(r"^(peripheral |generalized |pedal |ankle )?edema|genu|flat foot|foot|feet|talip|pes |hallux|toe", n, re.I): return "legs"
    if re.search(r"jaundice|erythema|telangiect|cyanosis|pallor|purpura|petechia|bruis", n, re.I) and not re.search(r"oral|conjunct|retin", n, re.I): return "skin"
    for s, ids in SITES:
        if a & ids: return s
    return "head"
BADW = re.compile(r"mental(ly)? defici|retard|mongol|beauty mark|smaller or shorter|decreased body height|idiot|midget|dwarf|decreased size of skull|quality of life|cripple|issue|zit|pimple|harelip", re.I)
# A plainer way to say the signs met most often, where the ontology offers none.
SAY = dict(x.split("=") for x in """Frontal bossing=bulging forehead
Depressed nasal bridge=flat bridge of the nose
Wide nasal bridge=broad bridge of the nose
Epicanthus=skin fold at the inner corner of the eyes
Delayed speech and language development=slow to talk
Gait disturbance=unusual walk
Downslanted palpebral fissures=eyes that slant down
Upslanted palpebral fissure=eyes that slant up
Low-set ears=low-set ears
Posteriorly rotated ears=ears turned backward
Strabismus=eyes that do not line up
Nystagmus=flickering eyes
Dysarthria=slurred speech
Cleft palate=cleft palate
High palate=high roof of the mouth
Anteverted nares=upturned nostrils
Long philtrum=long groove above the lip
Short philtrum=short groove above the lip
Smooth philtrum=smooth groove above the lip
Clinodactyly of the 5th finger=curved little finger
Microcephaly=small head
Malar flattening=flat cheekbones
Telecanthus=inner corners of the eyes set apart
Camptodactyly of finger=bent fingers
Brachycephaly=short, broad head
Dolichocephaly=long, narrow head
Retrognathia=jaw set back
Micrognathia=small jaw
Microretrognathia=small jaw set back
Midface retrusion=sunken middle of the face
Hyperreflexia=brisk reflexes
Hyporeflexia=weak reflexes
Areflexia=no reflexes
Diminished deep tendon reflex=weak reflexes
Lower limb hyperreflexia=brisk leg reflexes
Babinski sign=toes turn up when the sole is stroked
Abnormal pyramidal sign=signs of upper nerve damage
Pes cavus=high-arched feet
Finger syndactyly=joined fingers
Micromelia=short limbs
Synophrys=eyebrows that meet
Alopecia=hair loss
Hyperhidrosis=heavy sweating
Bilateral single transverse palmar creases=a single crease across both palms
Hyperkeratosis=thick, rough skin
Papule=small raised bumps
Erythema=red skin
Myoclonus=sudden jerks
Dystonia=twisting postures
Chorea=dancing, fidgety movements
Bradykinesia=slow movements
Spasticity=stiff, tight muscles
Ataxia=unsteady, clumsy movement
Genu valgum=knock knees
Genu varum=bow legs
Coarse facial features=coarse features
Underdeveloped nasal alae=thin nostrils
Convex nasal ridge=curved nose
Pectus carinatum=chest that juts forward
Nail dystrophy=misshapen nails
Hypodontia=missing teeth
Prominent nasal bridge=high bridge of the nose
Low posterior hairline=low hairline at the back
Deeply set eye=deep-set eyes
Myopia=short-sighted
Proptosis=bulging eyes
Microphthalmia=small eyes
Iris coloboma=keyhole-shaped pupil
Arachnodactyly=long, thin fingers
Facial palsy=weak face
Talipes equinovarus=club feet
Limitation of joint mobility=joints that do not move fully
Flexion contracture=joints fixed in a bend
Hearing impairment=hearing loss
Sensorineural hearing impairment=hearing loss from the inner ear
Conductive hearing impairment=hearing loss from the outer or middle ear
Dysphagia=trouble swallowing
Abnormal facial shape=unusual facial features
Short stature=short for age
Severe short stature=very short for age
Failure to thrive=not gaining weight
Global developmental delay=late to reach milestones
Neurodevelopmental delay=late to reach milestones
Severe global developmental delay=very late to reach milestones
Motor delay=late to sit, stand or walk
Growth delay=slow growth
Skeletal muscle atrophy=muscle wasting
Hypermetropia=long-sighted
Abnormality of the dentition=unusual teeth
Hypertonia=tight muscles
Preauricular skin tag=skin tag in front of the ear
Sensory impairment=loss of feeling
Lymphadenopathy=swollen glands
Blepharophimosis=narrow eye openings
Emotional lability=mood that swings quickly
Clumsiness=clumsy
Brachydactyly=short fingers or toes
Facial asymmetry=uneven face
Hirsutism=excess hair
Arthrogryposis multiplex congenita=many joints fixed from birth
Tapered finger=tapering fingers
Mild postnatal growth retardation=slightly slow growth
Postnatal growth retardation=slow growth
Mongolian blue spot=blue-gray birthmark on the lower back
Intrauterine growth retardation=small before birth
Profound intellectual disability=profound intellectual disability""".split("\n"))
def words(t):
    if name[t] in SAY: return SAY[name[t]]
    c = [x for x in lay.get(t, []) if 3 < len(x) <= 46 and not BADW.search(x) and not re.search(r"\[|abnormality of the|, |^[A-Z]{2,5}$", x)]
    n = name[t]
    def plain(x): return min([math.log(1 + common[k]) for k in re.findall(r"[a-z]+", x.lower())] or [0])      # as plain as its rarest word
    w = max([n] + c, key=lambda x: (plain(x) + (.7 if x == n else 0) - .02 * len(x) - (.5 if "/" in x or "(" in x else 0))).strip()
    return w if re.match(r"^[A-Z]{2}", w) or w.split()[0].strip("'s,") in proper else w[0].lower() + w[1:]
# Too young to show it: the youngest age, in years, at which a sign means anything.
YOUNG = [(re.compile(p, re.I), y) for p, y in [(r"intellectual disab|learning|dyslex|cognitive|dementia|memory|IQ\b|school", 5), (r"speech|language|autis|stereotyp|hyperactiv|attention|dysarth|aggress|anxiety|depress|hallucin|psychos", 3), (r"gait|walk|stairs|gower|waddl|tiptoe|clums|fall|ataxi", 2.5), (r"permanent teeth|hypodont|oligodont|caries|dental|enamel", 6), (r"tooth|teeth", 2), (r"short stature|tall stature", 1.5), (r"pubert|menarche|amenorr|menstru|beard|facial hair|bald|alopecia androgen", 16), (r"infertil|sperm|erectile|menopaus|libido", 22), (r"headache|migraine|vertigo|paresthes|tinnitus|palpitation|chest pain|exercise", 5), (r"\bpain\b|arthralgia|myalgia", 3), (r"gray hair|wrinkl|osteoporo", 12)]]
def minage(t):
    s = name[t] + " " + " ".join(lay.get(t, [])[:2])
    return max([y for r, y in YOUNG if r.search(s)] or [0])

# ---------- Orphanet ----------
def disorders(f):
    for _, e in ET.iterparse(os.path.join(SRC, f)):
        if e.tag == "Disorder" and e.find("OrphaCode") is not None:
            yield e; e.clear()
def text(e, p):
    x = e.find(p); return html.unescape(x.text.strip()) if x is not None and x.text else ""
FREQ = {"Always present": 1.0, "Very frequent": .9, "Frequent": .55, "Occasional": .17, "Very rare": .025}
ver = re.search(r'date="(\d{4}-\d\d-\d\d)', open(os.path.join(SRC, "en_product4.xml"), encoding="utf8", errors="replace").read(400)).group(1)
sign = {}
for e in disorders("en_product4.xml"):
    s = {}
    for a in e.iter("HpoDisorderAssociation"):
        t, f = text(a, "Hpo/HpoId"), text(a, "HpoFrequency/Name")
        f = next((v for k, v in FREQ.items() if f.startswith(k)), None)
        if f and t in name and t not in obsolete: s[t] = max(f, s.get(t, 0))
    sign[int(text(e, "OrphaCode"))] = s
info = {}
for e in disorders("en_product1.xml"):
    c = int(text(e, "OrphaCode"))
    if c not in sign: continue
    d = ""
    for ts in e.iter("TextSection"):
        if text(ts, "TextSectionType/Name") == "Definition": d = re.sub(r"<[^>]+>", "", text(ts, "Contents")); break
    info[c] = {"n": text(e, "Name"), "syn": [html.unescape(x.text) for x in e.findall("SynonymList/Synonym") if x.text], "g": text(e, "DisorderGroup/Name"), "ty": text(e, "DisorderType/Name"), "d": d}
ages = {}
for e in disorders("en_product9_ages.xml"):
    ages[int(text(e, "OrphaCode"))] = ([html.unescape(x.text) for x in e.iterfind(".//AverageAgeOfOnset/Name")], [html.unescape(x.text) for x in e.iterfind(".//TypeOfInheritance/Name")])
genes = {}
for e in disorders("en_product6.xml"):
    genes[int(text(e, "OrphaCode"))] = [x.text for x in e.iterfind(".//Gene/Symbol") if x.text]
prev = {}
for e in disorders("en_product9_prev.xml"):
    best = None
    for p in e.iter("Prevalence"):
        if text(p, "PrevalenceValidationStatus/Name") not in ("Validated", "Validé", ""): continue
        ty, cl, ge = text(p, "PrevalenceType/Name"), text(p, "PrevalenceClass/Name"), text(p, "PrevalenceGeographic/Name")
        if not cl or cl == "Unknown" or cl == "Not yet documented": continue
        r = (ty != "Point prevalence", ge not in ("Worldwide", "Europe"))
        if best is None or r < best[0]: best = (r, ty, cl, ge)
    if best: prev[int(text(e, "OrphaCode"))] = best[1:]

# ---------- who is in ----------
SKIP = re.compile(r"anencephal|acrania|conjoined|holoprosencephaly, alobar|acardia|sirenomel|craniorachis|exencephal|anorexia|bulimi|fetal akines|lethal|stillbirth|fetal |embryopath|poisoning|intoxication|sexual|pregnan", re.I)
TOP = [6, 9, 14, 21, 60, 80]
BAND = {"Antenatal": 0, "Neonatal": 0, "Infancy": 1, "Childhood": 2, "Adolescent": 3, "Adult": 4, "Elderly": 5, "All ages": 2}
def bands(c): return sorted({BAND[x] for x in ages.get(c, ([], []))[0] if x in BAND}) or [2]
why = collections.Counter(); D = {}
for c, s in sign.items():
    if c not in info: why["no record"] += 1; continue
    i = info[c]
    if i["g"] != "Disorder": why["not a single disorder (" + (i["g"] or "?") + ")"] += 1; continue
    if SKIP.search(i["n"]): why["left out by name"] += 1; continue
    q = {t: f for t, f in s.items() if not (anc(t) & DROP) and not DROPW.search(name[t])}
    # keep the most particular of related signs, so "abnormal hand" does not sit beside "short fingers"
    q = {t: f for t, f in q.items() if not any(t != u and t in anc(u) and q[u] >= f * .5 for u in q)}
    on = ages.get(c, ([], []))[0]
    if on == ["Antenatal"] and any("Neonatal death" == name[t] or "Death in infancy" == name[t] for t in s): why["ends before or at birth"] += 1; continue
    st = collections.Counter(station(t) for t in q)
    where = {site(t) for t in q if station(t) == "exam"}
    if len(q) < 5: why["fewer than five usable signs"] += 1; continue
    if st["exam"] < 1 or st["exam"] + st["ask"] < 3: why["nothing much to find by looking or asking"] += 1; continue
    if sum(f for t, f in q.items() if station(t) in ("exam", "ask") and minage(t) < TOP[max(bands(c))]) < 1.4: why["signs too uncommon to show"] += 1; continue
    D[c] = q

early = {c for c in D if any(name[t] in ("Death in infancy", "Neonatal death") for t in sign[c])}

# ---------- genetic diseases with counted patients (Human Phenotype Ontology annotations, Mondo names) ----------
mname, mdef, mup, momim, morph, dead, cur = {}, {}, collections.defaultdict(list), {}, collections.defaultdict(set), set(), None
mver = ""
for l in open(MONDO, encoding="utf8"):
    l = l.rstrip("\n")
    if l.startswith("data-version:"): mver = re.search(r"\d{4}-\d\d-\d\d", l).group(0)
    elif l.startswith("["): cur = None
    elif l.startswith("id: MONDO:"): cur = l[4:]
    elif not cur: continue
    elif l.startswith("name: "): mname[cur] = l[6:]
    elif l.startswith("def: "): mdef[cur] = re.match(r'def: "(.*?)(?<!\\)"', l).group(1).replace('\\"', '"')
    elif l.startswith("is_a: MONDO:"): mup[cur].append(l[6:19])
    elif l.startswith("is_obsolete: true"): dead.add(cur)
    elif l.startswith("xref: ") and "MONDO:equivalentTo" in l:
        x = l[6:].split(" ")[0]
        if x.startswith("OMIM:"): momim[x] = cur
        elif x.startswith("Orphanet:"): morph[cur].add(int(x[9:]))
def manc(t, seen=None):
    seen = seen if seen is not None else set()
    if t in seen: return seen
    seen.add(t)
    for p in mup[t]: manc(p, seen)
    return seen
ONSET = {"HP:0003577": "Neonatal", "HP:0003623": "Neonatal", "HP:0030674": "Antenatal", "HP:0003593": "Infancy", "HP:0011463": "Childhood", "HP:0003621": "Childhood", "HP:0011462": "Adult", "HP:0003581": "Adult", "HP:0003596": "Adult", "HP:0003584": "Elderly"}
MODE = {"HP:0000006": "Autosomal dominant", "HP:0000007": "Autosomal recessive", "HP:0001419": "X-linked recessive", "HP:0001423": "X-linked dominant", "HP:0001427": "Mitochondrial inheritance", "HP:0001450": "Y-linked", "HP:0032113": "X-linked dominant"}
raw, on2, in2, die, count = collections.defaultdict(dict), collections.defaultdict(set), collections.defaultdict(set), set(), {}
for l in open(HPOA, encoding="utf8"):
    c = l.rstrip("\n").split("\t")
    if not c[0].startswith("OMIM:") or c[2] == "NOT": continue
    if c[10] == "C":
        if c[3] in ONSET: on2[c[0]].add(ONSET[c[3]])
        if c[3] in ("HP:0001522", "HP:0003811"): die.add(c[0])
    elif c[10] == "I" and c[3] in MODE: in2[c[0]].add(MODE[c[3]])
    elif c[10] == "P" and c[3] in name and c[3] not in obsolete:
        m = re.match(r"(\d+)/(\d+)$", c[7])
        if m and int(m.group(2)) >= 3:
            a, b = raw[c[0]].get(c[3], (0, 0)); raw[c[0]][c[3]] = (a + int(m.group(1)), b + int(m.group(2)))
gx = collections.defaultdict(list)
for l in open(G2D, encoding="utf8"):
    c = l.split("\t")
    if len(c) > 3: gx[c[3]].append(c[1])
extra = {}; no = collections.Counter()
for o, s in raw.items():
    m = momim.get(o)
    if not m or m in dead: no["no Mondo name"] += 1; continue
    up_ = manc(m)
    if any(x in D for t in up_ for x in morph[t]): no["already in, or a subtype of one that is"] += 1; continue
    n = mname[m]
    if SKIP.search(n) or re.search(r"susceptib|resistance to|protection|somatic|blood group|variation in|level|quantitative|cancer|carcinoma", n, re.I): no["left out by name"] += 1; continue
    q = {t: max(.03, min(.97, round(a / b * 20) / 20)) for t, (a, b) in s.items() if a and not (anc(t) & DROP) and not DROPW.search(name[t])}
    q = {t: f for t, f in q.items() if not any(t != u and t in anc(u) and q[u] >= f * .5 for u in q)}
    c = "G" + o[5:]; ages[c] = (sorted(on2[o]), sorted(in2[o]))
    if len(q) < 6 or not any(station(t) == "exam" for t in q) or sum(f for t, f in q.items() if station(t) in ("exam", "ask") and minage(t) < TOP[max(bands(c))]) < 1.6: no["too few counted signs to see or ask about"] += 1; continue
    extra[c] = (q, n, m, o, max(b for a, b in s.values()))
# One of a numbered series is enough: "cone-rod dystrophy 5" and "6" would be the same encounter.
def series(n): return re.sub(r"\b(type|form|autosomal|dominant|recessive|x-linked|with or without.*|due to.*|susceptibility.*)\b|\b(\d+[a-z]*|[ivx]+|[a-z])\b|[^a-z ]", " ", n.lower()).split()
best_of = {}
for c, (q, n, m, o, k) in extra.items():
    z = " ".join(sorted(series(n))) or n
    if z not in best_of or (len(q), k) > best_of[z][0]: best_of[z] = ((len(q), k), c)
keepers = {c for _, c in best_of.values()}
for c, (q, n, m, o, k) in extra.items():
    if c not in keepers: no["another of the same numbered series"] += 1; continue
    D[c] = q; info[c] = {"n": re.sub(r"\bdna\b", "DNA", n[0].upper() + n[1:]), "syn": [], "g": "Disorder", "ty": "", "d": mdef.get(m, "")}; genes[c] = gx[o]; count[c] = [m, k]
    sign[c] = dict(q)
    if o in die: sign[c]["HP:0001522"] = 1; early.add(c)
print("added from counted patients:", len(keepers), "| left out:", dict(no))

# ---------- which three look most alike ----------
import math
df = collections.Counter(t for q in D.values() for t in {a for x in q for a in anc(x)})
N = len(D); idf = {t: math.log(N / v) for t, v in df.items()}
vec = {}
for c, q in D.items():
    v = collections.defaultdict(float)
    for t, f in q.items():
        for a in anc(t): v[a] = max(v[a], f * (1 if a == t else .6))
    v = {t: x * idf[t] for t, x in v.items() if idf[t] > .7}; L = math.sqrt(sum(x * x for x in v.values())) or 1
    vec[c] = {t: x / L for t, x in v.items()}
inv = collections.defaultdict(list)
for c, v in vec.items():
    for t, x in v.items(): inv[t].append((c, x))
STOP = {"syndrome", "disease", "type", "with", "and", "of", "the", "due", "to", "deficiency", "autosomal", "recessive", "dominant", "linked", "familial", "congenital", "hereditary", "disorder", "related", "x", "early", "onset", "juvenile", "infantile", "adult", "severe", "form", "rare", "genetic", "isolated", "syndromic", "non", "primary"}
def key(n): return {w for w in re.findall(r"[a-z0-9]+", n.lower()) if w not in STOP and len(w) > 2}
def near(c):
    sc = collections.defaultdict(float)
    for t, x in vec[c].items():
        for o, y in inv[t]: sc[o] += x * y
    out, mine, gs, bs = [], key(info[c]["n"]), set(genes.get(c, [])), bands(c)
    for o, s in sorted(sc.items(), key=lambda z: -z[1]):
        if o == c or s > .93: continue
        if min(abs(a - b) for a in bs for b in bands(o)) > 1: continue
        if gs & set(genes.get(o, [])): continue                                    # the same gene is often the same disease under another name
        if any(len(key(info[o]["n"]) & k) >= max(1, .5 * min(len(k), len(key(info[o]["n"])))) for k in [mine] + [key(info[p]["n"]) for p in out]): continue
        out.append(o)
        if len(out) == 3: break
    return out
like = {c: near(c) for c in D}
for c in [c for c in D if len(like[c]) < 3]: why["nothing similar enough to choose between"] += 1; del D[c]
for c in D: like[c] = [o if o in D else None for o in like[c]]
for c in [c for c in D if None in like[c]]: why["nothing similar enough to choose between"] += 1; del D[c]
while True:
    bad = [c for c in D if any(o not in D for o in like[c])]
    if not bad: break
    for c in bad: del D[c]; why["nothing similar enough to choose between"] += 1

# ---------- write ----------
ORDER = sorted(D, key=lambda c: info[c]["n"].lower()); at = {c: i for i, c in enumerate(ORDER)}
used = sorted({t for c in ORDER for t in D[c]}); ti = {t: i for i, t in enumerate(used)}
ST, SI = ["ask", "exam", "test", "note"], ["head", "eyes", "mouth", "neck", "heart", "chest", "belly", "back", "pelvis", "legs", "arm", "skin"]
terms = [[words(t), ST.index(station(t)), SI.index(site(t)), minage(t), sorted(ti[a] for a in anc(t) if a in ti and a != t), (1 if MALE.search(name[t]) else 2 if FEMALE.search(name[t]) else 0), t[3:]] for t in used]
FQ = [1, .9, .55, .17, .025]
FC = {1.0: 0, .9: 1, .55: 2, .17: 3, .025: 4}
for f in sorted({f for q in D.values() for f in q.values()} - set(FC)): FC[f] = len(FQ); FQ.append(f)
INH = {"Autosomal dominant": "AD", "Autosomal recessive": "AR", "X-linked recessive": "XR", "X-linked dominant": "XD", "Mitochondrial inheritance": "MT", "Multigenic/multifactorial": "MF", "Not applicable": "NA", "Y-linked": "Y"}
SYS = [("Brain and nerves", {"head"}, H("Abnormality of the nervous system")), ("Eyes", set(), H("Abnormality of the eye")), ("Skin, hair and nails", set(), H("Abnormality of the integument")), ("Bones and joints", set(), H("Abnormality of the skeletal system")), ("Muscles", set(), H("Abnormality of the musculature")), ("Heart and vessels", set(), H("Abnormality of the cardiovascular system")), ("Lungs and airway", set(), H("Abnormality of the respiratory system")), ("Belly", set(), H("Abnormality of the digestive system")), ("Kidneys and bladder", set(), H("Abnormality of the urinary system")), ("Blood and immune", set(), H("Abnormality of blood and blood-forming tissues", "Abnormality of the immune system")), ("Hormones and metabolism", set(), H("Abnormality of metabolism/homeostasis", "Abnormality of the endocrine system"))]
rows = []
for c in ORDER:
    q, i, on, inh = D[c], info[c], *ages.get(c, ([], []))
    sc = [(sum(f for t, f in q.items() if anc(t) & ids) * (.6 if k == 0 else 1), k) for k, (_, _, ids) in enumerate(SYS)]
    p = prev.get(c); cl = p[1] if p else ""
    rows.append([c, i["n"], i["syn"][:3], bands(c), 1 if c in early else 0, sorted({INH.get(x, "") for x in inh} - {""}), max(sc)[1], [p[0], html.unescape(cl), p[2]] if p else 0, [at[o] for o in like[c]],
                 [x for t, f in sorted(q.items(), key=lambda z: -z[1]) for x in (ti[t], FC[f])]] + ([count[c]] if c in count else []))
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if re.match(r"(rare|about-\d+)\.json$", f): os.remove(os.path.join(OUT, f))
def dump(f, o): open(os.path.join(OUT, f), "w", encoding="utf8").write(json.dumps(o, ensure_ascii=False, separators=(",", ":")))
dump("rare.json", {"about": "Diseases, signs, frequencies, ages, inheritance and prevalence: Orphadata Science, free access data from Orphanet. (c) INSERM 1999, CC BY 4.0, https://www.orphadata.com. Data version " + ver + ". Signs: Human Phenotype Ontology, release " + hpv + ", https://hpo.jax.org, said more plainly in places. Selection, body places and look-alikes added by this simulator; Genetic diseases with counted patients: signs and counts from the same ontology, names and descriptions from Mondo, release " + mver + ", CC BY 4.0, https://mondo.monarchinitiative.org. None of these projects endorses it.",
    "orphanet": ver, "hpo": hpv, "stations": ST, "sites": SI, "systems": [s[0] for s in SYS], "mondo": mver, "freq": FQ, "terms": terms, "rows": rows})
SH = 40
for k in range(SH): dump("about-%02d.json" % k, {str(c): [info[c]["d"], genes.get(c, [])[:6]] for j, c in enumerate(ORDER) if j % SH == k})
print("in:", len(ORDER), "signs used:", len(used), "| left out:", dict(why))
print("stations", collections.Counter(ST[t[1]] for t in terms)); print("systems", collections.Counter(SYS[r[6]][0] for r in rows)); print("size KB", os.path.getsize(os.path.join(OUT, "rare.json")) // 1024, "with counted patients", sum(c in count for c in ORDER), "no definition", sum(not info[c]["d"] for c in ORDER))
