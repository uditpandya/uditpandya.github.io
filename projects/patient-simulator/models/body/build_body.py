"""Build the simulator's whole-body model from BodyParts3D.

Usage: python3 build_body.py <anatomy-model package folder> <output folder>

The input is the npm package @dagno/anatomy-model 0.1.2 (BodyParts3D 4.0, CC BY 4.0), unpacked.
Writes body.bin and body.json. Needs numpy, scipy and scikit-image.

Most organs are BodyParts3D meshes, merged by body region and simplified. A few organs are missing from the
source, so this script draws them and the model's credits say so:
  - the lungs and the liver are grown as smooth surfaces around the real airway and hepatic trees,
  - the spinal cord is grown around the real central canal,
  - the sigmoid colon is a tube joining the real descending colon to the real rectum,
  - the thyroid, the uterus and the ovaries are shaped and placed by hand (the source body is male).
Copyright 2026 Udit Pandya. This script is licensed under the Apache License, Version 2.0.
The model it writes stays under CC BY 4.0, like its source: see ATTRIBUTION.md.
"""
import json, re, sys, gzip
import numpy as np
from scipy import ndimage
from skimage import measure

PKG, OUT = sys.argv[1], sys.argv[2]
a = json.load(open(PKG + '/model/atlas.json'))
PARTS = a['parts']
cache = {}
def chunk(i):
    if i not in cache: cache[i] = gzip.open(PKG + '/model/' + a['chunks'][i]['gzip']).read()
    return cache[i]
def dec(p):
    b = chunk(p['chunk'])
    pos = np.frombuffer(b, np.float32, p['vertexCount'] * 3, p['positions']).reshape(-1, 3).astype(np.float64)
    idx = np.frombuffer(b, np.uint32, p['indexCount'], p['indices']).reshape(-1, 3).astype(np.int64)
    return pos, idx

def pick(rx, systems=None, exclude=None, minv=0, where=None):
    r = re.compile(rx, re.I); x = re.compile(exclude, re.I) if exclude else None
    out, seen = [], set()
    for p in PARTS:
        if systems and p['system'] not in systems: continue
        if not r.search(p['name']) or (x and x.search(p['name'])) or p['vertexCount'] < minv: continue
        key = (p['name'], p['vertexCount'])
        if key in seen: continue
        if where:
            lo, hi = np.array(p['bounds'][0]), np.array(p['bounds'][1])
            if not where(lo, hi, p): continue
        seen.add(key); out.append(p)
    return out

def merge(plist):
    P, T, n = [], [], 0
    for p in plist:
        pos, idx = dec(p); P.append(pos); T.append(idx + n); n += len(pos)
    if not P: return np.zeros((0, 3)), np.zeros((0, 3), np.int64)
    return np.concatenate(P), np.concatenate(T)

# ---------------------------------------------------------------- mesh helpers
def weld(pos, tri, tol=1e-5):
    q = np.round(pos / tol).astype(np.int64)
    u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    P = np.zeros((len(u), 3)); c = np.zeros(len(u))
    np.add.at(P, inv, pos); np.add.at(c, inv, 1); P /= c[:, None]
    T = inv[tri]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    return P, T
def cluster_keep(P, T, cell):
    if cell <= 0 or len(P) == 0: return P, T
    q = np.floor(P / cell).astype(np.int64)
    u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    Q = np.zeros((len(u), 3)); c = np.zeros(len(u))
    np.add.at(Q, inv, P); np.add.at(c, inv, 1); Q /= c[:, None]
    S = inv[T]
    S = S[(S[:, 0] != S[:, 1]) & (S[:, 1] != S[:, 2]) & (S[:, 0] != S[:, 2])]
    key = np.sort(S, 1)
    _, first = np.unique(key, axis=0, return_index=True)
    S = S[np.sort(first)]
    used = np.unique(S); remap = np.full(len(Q), -1); remap[used] = np.arange(len(used))
    return Q[used], remap[S]
def edges(T):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); return np.unique(np.sort(e, 1), axis=0)
def smooth(X, T, it, lam=0.5, mu=-0.53):
    """Taubin smoothing, so the surface does not shrink."""
    E = edges(T); n = len(X); deg = np.zeros(n); np.add.at(deg, E[:, 0], 1); np.add.at(deg, E[:, 1], 1)
    d = np.maximum(deg, 1)[:, None]
    for _ in range(it):
        for f in (lam, mu):
            S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]])
            X = X + f * (S / d - X)
    return X
def sample(P, T, per=2.0):
    """Points on a surface: the vertices plus the middle of each triangle."""
    return np.concatenate([P, P[T].mean(1)]) if len(T) else P

class Grid:
    def __init__(self, lo, hi, h):
        self.lo = np.array(lo, float) - 4 * h; self.h = h
        self.shape = tuple((np.ceil((np.array(hi) + 4 * h - self.lo) / h)).astype(int) + 1)
    def occ(self, pts):
        g = np.zeros(self.shape, bool)
        ij = np.round((pts - self.lo) / self.h).astype(int)
        ok = np.all((ij >= 0) & (ij < np.array(self.shape)), 1); ij = ij[ok]
        g[ij[:, 0], ij[:, 1], ij[:, 2]] = True
        return g
    def coords(self):
        ax = [self.lo[k] + self.h * np.arange(self.shape[k]) for k in range(3)]
        return np.meshgrid(*ax, indexing='ij')
    def surface(self, field, level, smooth_it=6):
        v, f, _, _ = measure.marching_cubes(field, level, spacing=(self.h,) * 3)
        v = v + self.lo
        f = f[:, ::-1]  # outward winding
        v, f = weld(v, f.astype(np.int64))
        return smooth(v, f, smooth_it), f

SKIN_PTS = None
def biggest(P, T):
    """Keep the largest connected piece of a mesh."""
    n = len(P); parent = np.arange(n)
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for a_, b_ in edges(T):
        ra, rb = find(a_), find(b_)
        if ra != rb: parent[ra] = rb
    root = np.array([find(i) for i in range(n)])
    lab, cnt = np.unique(root[T[:, 0]], return_counts=True); keep = lab[np.argmax(cnt)]
    T = T[root[T[:, 0]] == keep]
    used = np.unique(T); remap = np.full(n, -1); remap[used] = np.arange(len(used))
    return P[used], remap[T]
def grow(pts, radius, h, blur=1.2, cut=None, cut_pad=0.0, clip=None, wall=0.0):
    """A smooth surface `radius` metres around a cloud of points, minus the space near `cut` points."""
    lo, hi = pts.min(0) - radius, pts.max(0) + radius
    G = Grid(lo, hi, h)
    occ = G.occ(pts)
    dist = ndimage.distance_transform_edt(~occ) * h
    field = radius - dist
    if cut is not None and len(cut):
        cocc = G.occ(cut)
        cd = ndimage.distance_transform_edt(~cocc) * h
        field = np.minimum(field, cd - cut_pad)
    if clip is not None:
        X, Y, Z = G.coords(); field = np.minimum(field, clip(X, Y, Z))
    if wall:  # stay a body wall's thickness inside the skin
        sd = ndimage.distance_transform_edt(~G.occ(SKIN_PTS)) * h
        field = np.minimum(field, sd - wall)
    field = ndimage.gaussian_filter(field, blur)
    return biggest(*G.surface(field, 0.0))

def implicit(fn, lo, hi, h, it=4):
    G = Grid(lo, hi, h); X, Y, Z = G.coords()
    return G.surface(fn(X, Y, Z), 0.0, it)
def ellipsoid(c, r):
    def f(X, Y, Z): return 1 - np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2)
    return f
def smin_union(*fs, k=0.25):
    def f(X, Y, Z):
        v = fs[0](X, Y, Z)
        for g in fs[1:]:
            w = g(X, Y, Z); hh = np.clip(0.5 + 0.5 * (w - v) / k, 0, 1)
            v = v * (1 - hh) + w * hh + k * hh * (1 - hh)  # smooth max for fields that are positive inside
        return v
    return f
def tube(path, r, seg=14):
    """A closed-ended tube along a polyline."""
    path = np.asarray(path, float); n = len(path)
    tan = np.gradient(path, axis=0); tan /= np.linalg.norm(tan, axis=1, keepdims=True)
    up = np.array([0, 0, 1.0]); V, T = [], []
    for i in range(n):
        t = tan[i]; a_ = np.cross(t, up)
        if np.linalg.norm(a_) < 1e-6: a_ = np.cross(t, [1, 0, 0])
        a_ /= np.linalg.norm(a_); b_ = np.cross(t, a_)
        ri = r[i] if np.ndim(r) else r
        for k in range(seg):
            th = 2 * np.pi * k / seg; V.append(path[i] + ri * (np.cos(th) * a_ + np.sin(th) * b_))
    for i in range(n - 1):
        for k in range(seg):
            a0 = i * seg + k; a1 = i * seg + (k + 1) % seg; b0 = a0 + seg; b1 = a1 + seg
            T += [[a0, b0, a1], [a1, b0, b1]]
    V = np.array(V); c0 = len(V); c1 = c0 + 1
    V = np.vstack([V, path[0], path[-1]])
    for k in range(seg):
        T += [[c0, (k + 1) % seg, k], [c1, (n - 1) * seg + k, (n - 1) * seg + (k + 1) % seg]]
    return V, np.array(T)
def catmull(pts, per=8):
    pts = np.asarray(pts, float); P = np.vstack([pts[0], pts, pts[-1]]); out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for s in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s ** 3))
    out.append(pts[-1]); return np.array(out)

def bbox(plist):
    lo = np.min([p['bounds'][0] for p in plist], 0); hi = np.max([p['bounds'][1] for p in plist], 0)
    return lo, hi

# ---------------------------------------------------------------- the parts
VESSEL_X = r'branch|segment|tribut|accompan|digital|metacarp|metatars|plantar|palmar|intercostal|lumbar|sacral|perforat|genicul|nutrient|muscular|dorsal artery of penis|venous network'
meshes = []   # (key, P, T, regions, role, sex)
def add(key, P, T, regions, role='organ', sex=None, cell=0.0, it=0):
    if len(T) == 0: print('  !! empty', key); return
    P, T = weld(P, T)
    if cell: P, T = cluster_keep(P, T, cell)
    if it: P = smooth(P, T, it)
    meshes.append(dict(key=key, P=P, T=T, regions=regions, role=role, sex=sex))
    print('  %-12s %6d verts %6d tris' % (key, len(P), len(T)))

def addp(key, plist, regions, **kw):
    P, T = merge(plist); add(key, P, T, regions, **kw)

print('context')
skin = pick(r'^Skin$', ['integumentary'])
P, T = merge(skin); P, T = weld(P, T)
# leave the external genitals out of the shared outline: the same body stands for women and men
cen = P[T].mean(1)
groin = (np.abs(cen[:, 0]) < 0.07) & (cen[:, 1] > 0.78) & (cen[:, 1] < 0.93) & (cen[:, 2] > 0.02)
SKIN_PTS = sample(P, T)
add('skin', P, T[~groin], ['skin', 'whole'], role='skin', cell=0.009, it=2)
addp('skeleton', pick(r'.', ['skeletal'], exclude=r'cartilage|hyoid|ossicle|incus|malleus|stapes'), ['bones'], role='bone', cell=0.009)

print('head and neck')
brain = pick(r'gyrus|lobe|lobule|cerebellum|pons|medulla|midbrain|thalamus|corpus callosum|insula|hippocamp|amygdala|caudate|putamen|globus|hypothalamus|internal capsule|peduncle|colliculus|fornix|cingulate', ['nervous'])
addp('brain', brain, ['brain'], cell=0.005, it=1)
addp('brainvessels', pick(r'basilar|vertebral artery|internal carotid|cerebral artery', ['arterial'], exclude=VESSEL_X), ['brain', 'arteries'], role='vessel', cell=0.003)
addp('eyes', pick(r'sclera|cornea|lens$|vitreous|iris$|choroid$|optic part of|optic nerve', ['sensory', 'nervous'], exclude=r'retinaculum'), ['eyes'], cell=0.0025)
throat = pick(r'epiglottis|cricoid|thyroid cartilage|arytenoid|corniculate cartilage|cuneiform cartilage|hyoid|tongue|pharyngeal constrictor|submandibular gland|sublingual gland|vocal ligament|conus elasticus', ['respiratory', 'skeletal', 'digestive', 'connective'])
addp('throat', throat, ['throat'], cell=0.002)
# the source has only a short piece of the central canal: run the cord down the real spinal canal,
# just behind each real intervertebral disk, from the brainstem to the first lumbar level
canal = pick(r'central canal of spinal cord', ['nervous'])
cp, ct = merge(canal); top = cp[np.argmax(cp[:, 1])]
disks = pick(r'intervertebral disk', ['skeletal'])
lv = sorted([((p['bounds'][0][1] + p['bounds'][1][1]) / 2, p['bounds'][0][2] - 0.0085) for p in disks], reverse=True)
lv = [l for l in lv if l[0] > 0.97]
path = [top, [0, top[1] - 0.02, top[2] - 0.002]] + [[0, y, z] for y, z in lv]
path = catmull(path, 6)
yy = path[:, 1]
r = np.interp(yy, [0.97, 1.10, 1.14, 1.30, 1.44, 1.6], [0.0028, 0.0035, 0.0052, 0.0048, 0.0062, 0.0068])
P, T = tube(path, r, 16)
add('spinecord', P, T, ['spine'])
addp('pituitary', pick(r'pituitary|pineal', ['endocrine']), ['pituitary'])

print('chest')
airway_parts = pick(r'trachea|main bronchus|lobar bronchus|^left bronchus|^right bronchus|intermediate bronchus', ['respiratory'])
addp('airway', airway_parts, ['airway'], cell=0.0015)
heart = pick(r'wall of|cavity of|cusp|leaflet', ['cardiac'], exclude=r'ventricle$|fourth|third|lateral ventricle|foramen')
heart = [p for p in heart if not re.search(r'^(Fourth|Third|Left lateral|Right lateral) ventricle|Cavity', p['name'])]
heart += pick(r'coronary|cardiac vein|coronary sinus', ['arterial', 'venous'], exclude=r'branch')
addp('heart', heart, ['heart'], cell=0.003)
hp, ht = merge(pick(r'wall of|cusp|leaflet', ['cardiac']))
heartpts = sample(hp, ht)
bron = pick(r'bronch|segment', ['respiratory'])
for side, sx in (('Left', 1), ('Right', -1)):
    bl = [p for p in bron if p['name'].startswith(side) or (side.lower() in p['name'].lower() and 'lung' in p['name'].lower())]
    if len(bl) < 5:  # fall back on which side of the body the part sits
        bl = [p for p in bron if sx * (p['bounds'][0][0] + p['bounds'][1][0]) > 0]
    bp, bt = merge(bl)
    pts = sample(bp, bt)
    print('  %s lung tree: %d parts, %d points' % (side, len(bl), len(pts)))
    mid = 0.0
    clip = (lambda X, Y, Z, sx=sx: sx * (X - mid) - 0.012)  # keep each lung on its own side of the midline
    P, T = grow(pts, 0.022, 0.0055, blur=1.6, cut=heartpts, cut_pad=0.008, clip=clip, wall=0.018)
    add('lung' + side[0], P, T, ['lungs'], it=2)
addp('aorta', pick(r'aorta|arch of aorta|brachiocephalic artery', ['arterial'], exclude=VESSEL_X), ['aorta', 'arteries'], role='vessel', cell=0.003)
addp('pulmonary', pick(r'pulmonary trunk|^(left|right) pulmonary artery$|pulmonary vein$', ['arterial', 'venous']), ['pulmonary'], role='vessel', cell=0.003)
addp('arteries', pick(r'carotid|subclavian|axillary artery|brachial artery|radial artery|ulnar artery|celiac|mesenteric artery|renal artery$|trunk of (left|right) renal|common iliac artery|internal iliac artery|splenic artery|hepatic artery', ['arterial'], exclude=VESSEL_X + '|internal carotid'), ['arteries'], role='vessel', cell=0.004)
addp('legart', pick(r'external iliac artery|femoral artery|popliteal artery|tibial artery|fibular artery', ['arterial'], exclude=VESSEL_X + '|recurrent|circumflex'), ['legs', 'arteries'], role='vessel', cell=0.0045)
addp('veins', pick(r'vena cava|brachiocephalic vein|jugular vein|subclavian vein|axillary vein|renal vein|portal vein|splenic vein|mesenteric vein|common iliac vein|internal iliac vein|azygos vein$', ['venous'], exclude=VESSEL_X), ['veins'], role='vessel', cell=0.0045)
addp('legvein', pick(r'external iliac vein|femoral vein|popliteal vein|tibial vein|great saphenous', ['venous'], exclude=VESSEL_X + '|circumflex'), ['veins', 'legs'], role='vessel', cell=0.005)
addp('thymus', pick(r'thymus', ['lymphatic']), ['thymus'])

print('belly')
addp('esophagus', pick(r'^esophagus$', ['digestive']), ['esophagus'])
addp('stomach', pick(r'^stomach$', ['digestive']), ['stomach'], cell=0.003)
addp('smallbowel', pick(r'duodenum|jejunum|ileum$', ['digestive']), ['smallbowel'], cell=0.003)
colon = pick(r'ascending colon|transverse colon|descending colon|^rectum$|ileocecal', ['digestive'])
addp('colon', colon, ['colon'], cell=0.003)
addp('appendix', pick(r'^appendix$', ['digestive']), ['appendix'])
# the source has no sigmoid colon: join the descending colon to the rectum with a short loop
dp, dt = merge(pick(r'descending colon', ['digestive'])); rp, rt = merge(pick(r'^rectum$', ['digestive']))
d0 = dp[np.argmin(dp[:, 1])]; r0 = rp[np.argmax(rp[:, 1])]
ctrl = [d0, d0 + [-0.01, -0.035, 0.02], [(d0[0] + r0[0]) / 2 - 0.02, (d0[1] + r0[1]) / 2 - 0.01, 0.05 + max(d0[2], r0[2]) * 0.0 + (d0[2] + r0[2]) / 2], r0 + [0.01, 0.03, 0.025], r0]
path = catmull(ctrl, 10); P, T = tube(path, 0.0125, 14)
colon_m = [m for m in meshes if m['key'] == 'colon'][0]
add('sigmoid', P, T, ['colon'], it=0)
addp('pancreas', pick(r'^pancreas$|parenchyma of pancreas', ['digestive']), ['pancreas'])
addp('spleen', pick(r'^spleen$', ['lymphatic']), ['spleen'])
gb = pick(r'gallbladder|cystic duct|common hepatic duct|common bile duct', ['digestive'])
addp('gallbladder', gb, ['gallbladder'])
hep = pick(r'hepatic biliary tree|hepatic duct|caudate lobe', ['digestive']) + pick(r'hepatic vein|portal vein', ['venous'], exclude=r'pre-hepatic|hepatic portal')
hp_, ht_ = merge(hep)
keepout = []
for rx in (r'^stomach$', r'gallbladder', r'^right kidney$', r'transverse colon|ascending colon|duodenum'):
    kp, kt = merge(pick(rx)); keepout.append(sample(kp, kt))
cut = np.concatenate(keepout)
lp = sample(hp_, ht_)
P, T = grow(lp, 0.024, 0.0055, blur=1.8, cut=cut, cut_pad=0.006, wall=0.022)
add('liver', P, T, ['liver'], it=2)
addp('kidneys', pick(r'kidney|ureter', ['urinary']), ['kidneys'])
addp('adrenals', pick(r'adrenal gland', ['endocrine']), ['adrenals'])
addp('bladder', pick(r'urinary bladder', ['urinary']), ['bladder'])
addp('testes', pick(r'testis|epididymis|penis|glans|prostate|seminal|deferent', ['reproductive']), ['testes'], sex='m')

print('drawn by hand')
cri = pick(r'cricoid'); tc = pick(r'thyroid cartilage'); tr = pick(r'^trachea$')
clo, chi = bbox(cri); tlo, thi = bbox(tc)
cx = (clo[0] + chi[0]) / 2; cz = (clo[2] + chi[2]) / 2 + 0.002; cy = clo[1] - 0.012
lobeL = ellipsoid([cx + 0.016, cy - 0.004, cz - 0.002], [0.008, 0.022, 0.009])
lobeR = ellipsoid([cx - 0.016, cy - 0.004, cz - 0.002], [0.008, 0.022, 0.009])
isth = ellipsoid([cx, cy - 0.012, cz + 0.009], [0.014, 0.006, 0.004])
P, T = implicit(smin_union(lobeL, lobeR, isth, k=0.35), [cx - 0.04, cy - 0.04, cz - 0.03], [cx + 0.04, cy + 0.03, cz + 0.03], 0.002)
add('thyroid', P, T, ['thyroid'], role='drawn')
blo, bhi = bbox(pick(r'urinary bladder')); rlo, rhi = bbox(pick(r'^rectum$'))
ux = (blo[0] + bhi[0]) / 2; uy = bhi[1] + 0.012; uz = (bhi[2] + rhi[2]) / 2 - 0.004 + 0.0
body = ellipsoid([ux, uy + 0.012, uz], [0.026, 0.034, 0.02]); cervix = ellipsoid([ux, uy - 0.022, uz - 0.006], [0.013, 0.022, 0.012])
P, T = implicit(smin_union(body, cervix, k=0.3), [ux - 0.05, uy - 0.06, uz - 0.05], [ux + 0.05, uy + 0.07, uz + 0.05], 0.003)
add('uterus', P, T, ['uterus'], role='drawn', sex='f')
oL = ellipsoid([ux + 0.055, uy + 0.018, uz - 0.004], [0.016, 0.009, 0.011]); oR = ellipsoid([ux - 0.055, uy + 0.018, uz - 0.004], [0.016, 0.009, 0.011])
P, T = implicit(smin_union(oL, oR, k=0.01), [ux - 0.09, uy - 0.01, uz - 0.03], [ux + 0.09, uy + 0.05, uz + 0.03], 0.0025)
tubes = []
for s in (1, -1):
    pth = catmull([[ux + s * 0.024, uy + 0.036, uz], [ux + s * 0.045, uy + 0.04, uz + 0.004], [ux + s * 0.066, uy + 0.028, uz + 0.002], [ux + s * 0.068, uy + 0.016, uz - 0.006]], 8)
    tubes.append(tube(pth, 0.0028, 8))
for V, F in tubes:
    T = np.vstack([T, F + len(P)]); P = np.vstack([P, V])
add('ovaries', P, T, ['ovaries'], role='drawn', sex='f')

print('muscles')
mus = pick(r'.', ['muscular'])
def side(p):
    lo, hi = np.array(p['bounds'][0]), np.array(p['bounds'][1]); c = (lo + hi) / 2; return lo, hi, c
legs, arms, trunk = [], [], []
for p in mus:
    lo, hi, c = side(p)
    if c[1] < 0.9 and abs(c[0]) < 0.16: legs.append(p)
    elif abs(c[0]) >= 0.16 and 0.45 < c[1] < 1.48: arms.append(p)
    else: trunk.append(p)
addp('legmus', legs, ['legs', 'muscles'], role='muscle', cell=0.011)
addp('armmus', arms, ['arms', 'muscles'], role='muscle', cell=0.009)
addp('trunkmus', trunk, ['muscles'], role='muscle', cell=0.011)

# ---------------------------------------------------------------- write
allP = np.concatenate([m['P'] for m in meshes])
lo, hi = allP.min(0), allP.max(0)
center = np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2])
span = hi - lo
buf = bytearray(); out = []
for m in meshes:
    P, T = m['P'], m['T']
    q = np.round((P - lo) / span * 65535).clip(0, 65535).astype(np.uint16)
    big = len(P) > 65535
    vo = len(buf); buf += q.tobytes()
    if len(buf) % 4: buf += b'\0' * (4 - len(buf) % 4)
    io = len(buf); buf += T.astype(np.uint32 if big else np.uint16).tobytes()
    if len(buf) % 4: buf += b'\0' * (4 - len(buf) % 4)
    mlo, mhi = P.min(0), P.max(0)
    out.append(dict(key=m['key'], regions=m['regions'], role=m['role'], sex=m['sex'], verts=len(P), tris=len(T),
                    index='uint32' if big else 'uint16', vo=vo, io=io,
                    min=[round(float(x) * 20, 4) for x in mlo - center], max=[round(float(x) * 20, 4) for x in mhi - center]))
open(OUT + '/body.bin', 'wb').write(bytes(buf))
manifest = dict(
    source='BodyParts3D 4.0 (Database Center for Life Science), CC BY 4.0, via the npm package @dagno/anatomy-model 0.1.2',
    drawn='The lungs, liver, spinal cord, sigmoid colon, thyroid, uterus and ovaries are drawn by the simulator (see build_body.py).',
    units='scene units, 20 per metre, centred on the body, y up, the body facing +z',
    min=[round(float(x - c) * 20, 5) for x, c in zip(lo, center)], max=[round(float(x - c) * 20, 5) for x, c in zip(hi, center)],
    layout='per mesh: position uint16 x3 (0..65535 across min..max), then the triangle indices (uint16 or uint32)',
    meshes=out)
json.dump(manifest, open(OUT + '/body.json', 'w'), separators=(',', ':'))
print('wrote %d bytes, %d meshes, %d verts' % (len(buf), len(out), sum(m['verts'] for m in out)))
