#!/usr/bin/env python3
"""
Synthetic Patient Simulator: holds the written cases against a reference text.
Licensed under the Apache License, Version 2.0.

For each written condition it finds the StatPearls article on the same subject (NCBI Bookshelf open archive) and asks, for each
part of the case (signs, test, finding, treatment), what share of its clinical words also appear in that article. It is a reading
check by machine: a high share means the article talks about the same signs and treatments, not that every statement is right.
No StatPearls text is copied. Only the article's title, its address and the share are kept.

  node tools/dump_cases.js > cases.json
  python3 -I tools/check_sources.py <folder of StatPearls nxml files> cases.json <output js>
"""
import collections, glob, html, json, math, os, re, sys
SRC, CASES, OUT = sys.argv[1:4]
cases = json.load(open(CASES, encoding="utf8"))

# Plain words used in the cases, beside the terms a clinician would write.
SAME = {l.split(":")[0]: l.split(":")[1].split() for l in """fever:fever febrile pyrexia temperature
pulse:pulse heart tachycard bradycard hr
fast:tachy rapid fast increased elevated
slow:brady slow decreas depress reduc
breathing:breath respir ventilat dyspn tachypn
breath:breath respir dyspn
belly:abdom belly stomach
tummy:abdom
swollen:swell edema swollen distend enlarg
swelling:swell edema mass
swell:swell edema
yellow:jaundice icter yellow
pale:pallor pale anemi
sweating:diaphor sweat
confused:confus alter mental encephal deliri disorient
drowsy:letharg somnol drows alter stupor obtund
weak:weak paresis paraly
weakness:weak paresis paraly
numb:numb sensory paresthe sensation hypoesthe
tremor:tremor shak
shaking:tremor rigor convuls seiz
pain:pain tender ache
tender:tender pain
sore:pain tender sore ulcer
bruising:bruis ecchym contus
bruises:bruis ecchym purpur
spots:petech purpur macul papul spot lesion rash
rash:rash erupt lesion erythem
red:erythem red hyperem inject
hot:warm fever hyperther
crackles:crackl rale crepit
wheeze:wheez bronchosp
murmur:murmur
pupil:pupil
scan:imag tomograph ct mri scan
blood:blood hemat hemorrh serum lab
clot:thromb clot embol
antibiotics:antibiot antimicrob cef penicil vancomyc
antibiotic:antibiot antimicrob
surgery:surg operat repair resect excis
drain:drain aspirat
oxygen:oxygen hypox satur
fluids:fluid crystalloid resuscit hydrat
pressure:pressure hypoten hyperten
steroids:steroid cortico predniso dexameth
steroid:steroid cortico predniso dexameth
thinner:anticoag heparin warfarin
painkiller:analges
relief:analges
camera:endoscop colonoscop bronchoscop laryngoscop
kidney:renal kidney nephr
kidneys:renal kidney nephr
liver:liver hepat
lung:lung pulmon
lungs:lung pulmon
heart:heart cardi
muscle:muscl myo
skin:skin cutane derm
eye:eye ocul ophthalm visual orbit
eyes:eye ocul ophthalm visual orbit
gland:gland lymph node
glands:gland lymph node
walk:gait walk ambulat
unsteady:atax gait imbalanc
speech:speech dysarth aphas
swallowing:swallow dysphag
vomiting:vomit emesis nausea
clinical:clinic
diagnosis:diagnos
stiff:stiff rigid
drooping:ptosis droop
ultrasound:ultraso sonogra echo
tablet:oral tablet daily
tablets:oral tablet daily
pus:pus purul absces
womb:uter
baby:fetal fetus neonat infan newborn
thin:wast cachex weight thin
sugar:glucos sugar glyc
water:diuret water fluid
physiotherapy:physical therap rehabil
talking:cognitive psychother behavior
low:low decreas hypo reduc
high:high elevat hyper increas
neck:neck cervic jugular nuchal
quiet:diminish absent decreas quiet
leg:leg extremit limb
legs:leg extremit limb
arm:arm extremit limb upper
finger:finger digit
feet:foot feet extremit
hands:hand""".split("\n")}
STOP = set("the and with from that this then than when over under into both one two three some often after before during within without only very more less each every other than them they their there which while until about against once sooner later first second third days hours weeks months minutes years year month week daily normal side sides part area small large big new old may can not for are was were has have had its his her him she who all any out off down through across around between behind below above same several many most much little long short high low good bad well also give given gives take taken keep kept make made use used using treat treating treatment test tests show shows find found look looks if in on at by to of or is as be an it no so up see seen way ways usual usually still sign signs like name person patient patients people life time day week early late need needed needs start started stop place point points around almost nearly each such even just".split())

# Titles settled by hand where the names differ. An empty title means the archive has no article on the subject, so the case stays unmatched.
BYHAND = dict(l.split("=") for l in """varicella-pneumonia=Varicella-Zoster Virus (Chickenpox)
icans=Chimeric Antigen Receptor T-Cell Therapy
third-nerve=Cranial Nerve III Palsy (Oculomotor Palsy)
electrical-storm=Ventricular Tachycardia
renal-laceration=Kidney Trauma
inguinal-hernia=Inguinal Hernia (Archived)
sinusoidal-obstruction=
hemorrhagic-cystitis=
glue-ear=Otitis Media With Effusion
poi=Primary Ovarian Insufficiency
lewy-body=Lewy Body Dementia
long-qt=Long QT Syndrome
hypertriglyceridemia=Hypertriglyceridemia
food-impaction=Esophageal Foreign Body
esophageal-coin=Esophageal Foreign Body
shigella=Shigellosis
fight-bite=Human Bites
bee-swarm=Hymenoptera Envenomation
pancreas-injury=Pancreatic Trauma
pacemaker-failure=Pacemaker Malfunction
malignant-effusion=Malignant Pleural Effusion
opioid-overdose=Opioid Toxicity (Archived)
organophosphate=Organophosphate Toxicity
foreign-body-aspiration=Foreign Body Airway Obstruction
choking=Foreign Body Airway Obstruction
ductal-dependent-heart=Coarctation of the Aorta
hypercalcemic-crisis=Hypercalcemia
beta-blocker-overdose=Beta-Blocker Toxicity
apl-dic=Acute Promyelocytic Leukemia (Archived)
differentiation=Acute Promyelocytic Leukemia (Archived)
crush-syndrome=Hyperbaric Treatment of Crush Injury and Compartment Syndrome
g6pd-hemolysis=Glucose-6-Phosphate Dehydrogenase Deficiency
open-pneumothorax=Pneumothorax (Archived)
penetrating-neck=Neck Trauma
chemical-eye-burn=Ocular Burns
ventricular-septal-rupture=Postinfarction Ventricular Septal Rupture
aortic-occlusion=Aortoiliac Occlusive Disease
taco=Transfusion Reactions
trali=Transfusion Reactions
erythroderma=Exfoliative Dermatitis
alcohol-poisoning=Ethanol Toxicity
benzo-withdrawal=Withdrawal Syndromes
baclofen-withdrawal=Baclofen Toxicity
paralytic-shellfish=Shellfish and Dinoflagellate Toxicity
neonatal-rds=Neonatal Respiratory Distress Syndrome
meconium-aspiration=Meconium Aspiration
transposition=Transposition of the Great Arteries
infant-svt=Supraventricular Tachycardia
vitamin-k-newborn=Vitamin K Deficiency in Neonates and Adults
high-cholesterol=Hyperlipidemia (Archived)
prediabetes=Prediabetes
cirrhosis=Hepatic Cirrhosis
kidney-stones-recurrent=Renal Calculi, Nephrolithiasis
neuropathy-diabetic=Diabetic Peripheral Neuropathy
alcohol-use=Alcohol Use Disorder: Screening, Evaluation, and Management
hearing-loss-age=Presbycusis
sinusitis-chronic=Chronic Sinusitis
fibroids=Uterine Leiomyomata
postpartum-depression=Perinatal Depression
melanoma=Malignant Melanoma
childhood-obesity=Obesity and Comorbid Conditions
obesity-hypoventilation=Obesity-Hypoventilation Syndrome
chronic-kidney-transplant=Kidney Transplantation
gastroenteritis-dehydration=Pediatric Dehydration
neonatal-hsv=Herpes Simplex Neonatorum (Archived)
ptsd=Posttraumatic Stress Disorder
down-syndrome-care=Down Syndrome
drowning=Drowning: Prevention, Evaluation, and Management
tetanus=Tetanus (Clostridium tetani Infection)
meningococcemia=Meningococcemia
subarachnoid-hemorrhage=Acute Subarachnoid Hemorrhage (Archived)
cauda-equina=Cauda Equina and Conus Medullaris Syndromes
amatoxin-mushroom=Amatoxin Mushroom Toxicity
ulcer-bleed=Upper Gastrointestinal Bleeding
epilepsy=Idiopathic (Genetic) Generalized Epilepsy
pyomyositis=
pcos=
growth-delay-gh=Hypopituitarism
immune-myocarditis=
retained-placenta=Placenta Accreta
arterial-limb-bleed=
cytokine-release=
jellyfish-box=
laryngospasm=
negative-pressure-edema=
massive-hemoptysis=
paraquat-poisoning=
ohss=
alveolar-hemorrhage=
leukostasis=
migraine=Migraine Headache
migraine-status=Migraine Headache
insomnia=Chronic Insomnia
cml=Chronic Myelogenous Leukemia
dress=
tuberculosis=Tuberculosis Overview
tobacco=Nicotine Addiction and Smoking: Health Effects and Interventions
obesity=Obesity and Comorbid Conditions""".split("\n"))

def norm(t): return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)).lower()))
def words(t): return [w for w in re.findall(r"[a-z]{3,}", t.lower()) if w not in STOP]
arts = []
for f in glob.glob(os.path.join(SRC, "article-*.nxml")):
    x = open(f, encoding="utf8", errors="replace").read(); t = re.search(r"<title-group>\s*<title>(.*?)</title>", x, re.S)
    nbk = re.search(r"NBK\d+", x); body = x.split("<ref-list", 1)[0]
    if t: arts.append((html.unescape(re.sub(r"<[^>]+>", "", t.group(1))).strip(), os.path.basename(f)[8:-5], norm(body), nbk.group(0) if nbk else None))
print("articles", len(arts))
def key(t): return {re.sub(r"(ies|es|s)$", "", w) for w in re.findall(r"[a-z0-9]+", t.lower()) if len(w) > 2 and w not in STOP and w not in {"acute", "severe", "disease", "syndrome", "disorder", "archived", "nursing", "unspecified"}}
tk = [key(a[0]) for a in arts]; df = collections.Counter(w for k in tk for w in k); N = len(arts)
def idf(w): return math.log((N + 1) / (df[w] + .5))
AT = {}
for i, a in enumerate(arts): AT.setdefault(a[0], i)
def pick(c):
    if c["id"] in BYHAND:
        t = BYHAND[c["id"]]
        if t and t not in AT: print("no such title", t)
        return (1, AT.get(t)) if t else (0, None)
    best = (0, None)
    wants = [c["label"], c["code"]] + c["kw"]
    full = norm(" ".join([c["label"], c["code"], " ".join(c["kw"]), c["where"], c["mech"], c["exam"], c["treat"], c["test"]])); fk = key(full)
    for i, k in enumerate(tk):
        if not k: continue
        s = 0
        for n, w in enumerate(wants):
            q = key(w)
            if not q: continue
            hit = sum(idf(z) for z in q & k); s = max(s, hit * hit / (sum(map(idf, q)) * sum(map(idf, k)) + 1e-9) * (1 if n else 1.05))
        if s < .15: continue
        body = arts[i][2]; ov = sum(1 for z in fk if z in body) / max(1, len(fk)); s = s * .6 + ov * .5
        if re.search(r"nursing|\(archived\)|anatomy|embryology|histology|physiology|biochemistry|surgery$|imaging|ultrasound|sonography|evaluation of|screening$", arts[i][0], re.I) : s -= .22
        if s > best[0]: best = (s, i)
    return best
def share(text, body):
    ws = words(text); hit = miss = 0; lost = []
    for w in ws:
        stems = SAME.get(w) or [w[:6] if len(w) > 7 else w[:5] if len(w) > 5 else w]
        if any((" " + s) in body for s in stems): hit += 1
        else: miss += 1; lost.append(w)
    return hit / max(1, hit + miss), lost
res, low = {}, []
for c in cases:
    s, i = pick(c)
    if i is None or s < .42: low.append((c["id"], "no article", round(s, 2), arts[i][0] if i is not None else "")); continue
    t, aid, body, nbk = arts[i]; p = {k: share(c[k], body) for k in ("exam", "test", "treat", "symptoms")}
    v = sum(p[k][0] for k in p) / 4; res[c["id"]] = [aid, t, round(v * 100)]
    if v < .62: low.append((c["id"], t, round(v, 2), {k: p[k][1] for k in p if p[k][1]}))
import random
random.seed(1); ids = list(res); wrong = []
for c in cases:
    if c["id"] in res:
        for z in random.sample(ids, 5):
            if res[z][0] != res[c["id"]][0]: b = next(a[2] for a in arts if a[1] == res[z][0]); wrong.append(sum(share(c[k], b)[0] for k in ("exam", "test", "treat", "symptoms")) / 4)
wrong.sort(); print("the same cases against an unrelated article: median share", round(wrong[len(wrong) // 2] * 100), "90th", round(wrong[int(len(wrong) * .9)] * 100))
by = collections.defaultdict(list)
for c in cases: by[c["set"]].append(res.get(c["id"]))
for k, v in by.items(): g = sorted(x[2] for x in v if x); print(k, "cases", len(v), "matched to an article", len(g), "median share", g[len(g) // 2] if g else 0, "under 62%:", sum(x < 62 for x in g))
open(OUT, "w", encoding="utf8").write("/* Which StatPearls article each written case was held against, and the share of its clinical words found there. Built by tools/check_sources.py. No article text is included. */\n(function (r, d) { if (typeof module === \"object\" && module.exports) module.exports = d; else r.CHECKED = d; })(typeof self !== \"undefined\" ? self : this, " + json.dumps(res, ensure_ascii=False, separators=(",", ":")) + ");\n")
json.dump(low, open(OUT + ".low.json", "w"), ensure_ascii=False, indent=0)
