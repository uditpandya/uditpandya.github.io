"""Build the simulator's heart model from BodyParts3D.

Usage: python3 build_heart.py <anatomy-model package folder> <output folder>

The input is the npm package @dagno/anatomy-model 0.1.2 (BodyParts3D 4.0, CC BY 4.0), unpacked.
Writes heart.bin and heart.json. Needs numpy.
Copyright 2026 Udit Pandya. This script is licensed under the Apache License, Version 2.0.
The model it writes stays under CC BY 4.0, like its source: see ATTRIBUTION.md.
"""
import json, re, sys, math, gzip
import numpy as np

PKG = sys.argv[1]
a=json.load(open(PKG + '/model/atlas.json'))
parts={p['id']:p for p in a['parts']}
cache={}
def chunk(i):
    if i not in cache: cache[i]=gzip.open(PKG + '/model/' + a['chunks'][i]['gzip']).read()
    return cache[i]
def dec(pid):
    p=parts[pid]; b=chunk(p['chunk'])
    pos=np.frombuffer(b,np.float32,p['vertexCount']*3,p['positions']).reshape(-1,3)
    nrm=np.frombuffer(b,np.int16,p['vertexCount']*3,p['normals']).reshape(-1,3)/32767.
    it=np.uint32
    idx=np.frombuffer(b,it,p['indexCount'],p['indices'])
    return p,pos,nrm,idx

OUT = sys.argv[2]

SCALE = 40.0  # metres to scene units: the heart spans about 4.5 units

def nearest(a, b, chunk=2048):
    """For each point of a, distance to the nearest point of b and its index."""
    d = np.empty(len(a)); j = np.empty(len(a), int)
    for s in range(0, len(a), chunk):
        x = a[s:s + chunk]
        dd = ((x[:, None, :] - b[None, :, :]) ** 2).sum(-1)
        j[s:s + chunk] = dd.argmin(1)
        d[s:s + chunk] = np.sqrt(dd.min(1))
    return d, j

GROUPS = [
    ('vent', ['FJ2428']),
    ('la', ['FJ2438', 'FJ2925', 'FJ2933', 'FJ2944', 'FJ2950', 'FJ2955', 'FJ3020', 'FJ3040']),
    ('ra', ['FJ2439', 'FJ3645', 'FJ3441']),
    ('ao', ['FJ3413', 'FJ3411', 'FJ1931']),
    ('pa', ['FJ2966', 'FJ2924', 'FJ3019']),
    ('mvA', ['FJ2420']),
    ('mvP', ['FJ2432']),
    ('pap', ['FJ2418', 'FJ2429']),
    ('aov', ['FJ2426', 'FJ2431', 'FJ2435']),
]
COR_RE = re.compile(r'coronary artery|interventricular (branch|artery)|Diagonal branch|Circumflex branch', re.I)
VEIN_RE = re.compile(r'cardiac vein|Coronary sinus|Anterior interventricular vein|Posterior vein of left ventricle', re.I)
LAD_RE = re.compile(r'anterior interventricular (branch|artery)|anterior descending|Diagonal branch', re.I)

def near_heart(p):
    b = p['bounds']; c = [(b[0][i] + b[1][i]) / 2 for i in range(3)]
    return 1.24 < c[1] < 1.36 and -0.04 < c[0] < 0.1 and -0.05 < c[2] < 0.09

cor_ids = [p['id'] for p in parts.values() if near_heart(p) and COR_RE.search(p['name']) and not re.search('vein', p['name'], re.I)]
cv_ids = [p['id'] for p in parts.values() if near_heart(p) and VEIN_RE.search(p['name'])]
GROUPS += [('cor', sorted(cor_ids)), ('cv', sorted(cv_ids))]

# decode, clip the long vessels, collect
meshes = []
for g, ids in GROUPS:
    for pid in ids:
        p, pos, nrm, idx = dec(pid)
        pos = pos.astype(np.float64); tri = idx.reshape(-1, 3).astype(np.int64)
        if pid in ('FJ3441', 'FJ1931'):  # IVC and descending aorta run far below the heart
            tp = pos[tri]
            edge = np.max([np.linalg.norm(tp[:, a] - tp[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0)
            keep = (tp[:, :, 1].min(1) > (1.258 if pid == 'FJ3441' else 1.28)) & (edge < 0.006)
            tri = tri[keep]
        used = np.unique(tri)
        remap = -np.ones(len(pos), int); remap[used] = np.arange(len(used))
        meshes.append(dict(id=pid, name=p['name'], group=g, pos=pos[used], nrm=nrm[used], tri=remap[tri]))

allpos = np.concatenate([m['pos'] for m in meshes if m['group'] in ('vent', 'la', 'ra')])
center = (allpos.min(0) + allpos.max(0)) / 2
def tf(x): return (x - center) * SCALE
for m in meshes: m['p'] = tf(m['pos'])
by = lambda pid: next(m for m in meshes if m['id'] == pid)

# cavities, used only to work things out here
_, lvc, _, _ = dec('FJ2422'); _, rvc, _, _ = dec('FJ2423'); _, lac, _, _ = dec('FJ2425')
lvc = tf(lvc.astype(np.float64)); rvc = tf(rvc.astype(np.float64)); lac = tf(lac.astype(np.float64))

# left ventricle long axis: from the mitral annulus to the apex
mvA, mvP = by('FJ2420'), by('FJ2432')
leaf = np.concatenate([mvA['p'], mvP['p']])
lvC, laC = lvc.mean(0), lac.mean(0)
dax = laC - lvC; dax /= np.linalg.norm(dax)           # toward the atrium
proj = leaf @ dax
top = proj > np.percentile(proj, 80)
ann = leaf[top].mean(0)                                # mitral annulus center
apex = lvc[np.argmin((lvc - ann) @ dax)]               # deepest point of the LV cavity
lax = ann - apex; L = np.linalg.norm(lax); lax /= L    # long axis, apex to base
ringR = float(np.mean(np.linalg.norm((leaf[top] - ann) - np.outer((leaf[top] - ann) @ dax, dax), axis=1)))

# LAD: trunk order from its origin at the left main
lm = by('FJ2737')['p']; trunk = by('FJ2631')['p']
d0, _ = nearest(trunk, lm)
origin = trunk[np.argmin(d0)]
s_trunk = np.linalg.norm(trunk - origin, axis=1)
CLOT_S = 0.022 * SCALE  # 22 mm down the LAD: a proximal blockage
lad_ids = [m['id'] for m in meshes if m['group'] == 'cor' and LAD_RE.search(m['name'])]
down_pts = [trunk[s_trunk > CLOT_S]]
downstream = {}
for m in meshes:
    if m['group'] != 'cor': continue
    if m['id'] == 'FJ2631':
        downstream[m['id']] = (s_trunk > CLOT_S).astype(np.uint8)
    elif m['id'] in lad_ids:
        dd, jj = nearest(m['p'], trunk)
        k = np.argmin(dd)                              # where the branch leaves the trunk
        on = s_trunk[jj[k]] > CLOT_S and 'Conus' not in m['name']
        downstream[m['id']] = np.full(len(m['p']), 1 if on else 0, np.uint8)
        if on: down_pts.append(m['p'])
    else:
        downstream[m['id']] = np.zeros(len(m['p']), np.uint8)
down_pts = np.concatenate(down_pts)
# clot position and direction along the trunk
near_clot = trunk[np.abs(s_trunk - CLOT_S) < 0.0025 * SCALE]
clot = near_clot.mean(0)
ahead = trunk[(s_trunk > CLOT_S) & (s_trunk < CLOT_S + 0.008 * SCALE)].mean(0)
behind = trunk[(s_trunk < CLOT_S) & (s_trunk > CLOT_S - 0.008 * SCALE)].mean(0)
ctan = ahead - behind; ctan /= np.linalg.norm(ctan)
crad = float(np.median(np.linalg.norm(near_clot - clot, axis=1)))

# per-vertex attributes
for m in meshes:
    n = len(m['p']); w = np.zeros(n); t = np.zeros(n, np.uint8)
    if m['group'] in ('vent', 'cor', 'cv', 'pap'):
        d, _ = nearest(m['p'], down_pts)
        w = np.clip((0.017 * SCALE - d) / (0.011 * SCALE), 0, 1)   # full within 6 mm, none past 17 mm
        w = w * w * (3 - 2 * w)
    if m['group'] == 'vent':
        dl, _ = nearest(m['p'], lvc); dr, _ = nearest(m['p'], rvc)
        t = (np.minimum(dl, dr) < 0.0025 * SCALE).astype(np.uint8)   # inner (endocardial) surface
    if m['group'] == 'cor':
        t = downstream[m['id']]
    if m['group'] in ('mvA', 'mvP'):
        h = (m['p'] - ann) @ dax
        # leaflet tissue sits between the annulus and about 9 mm into the ventricle; the chordae run on to the muscles
        hb = -0.35
        wb = np.where(h > hb, np.clip((h.max() - h) / (h.max() - hb), 0, 1), np.clip(1 - (hb - h) / 0.95, 0, 1))
        wb = wb * wb * (3 - 2 * wb)
        if m['group'] == 'mvP':
            # the middle scallop billows most: weight by angle from the leaflet's middle
            q = m['p'] - ann; q -= np.outer(q @ dax, dax)
            e1 = np.cross(dax, [1.0, 0, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(dax, e1)
            ang = np.arctan2(q @ e2, q @ e1)
            body = h > hb
            mid = np.angle(np.exp(1j * ang[body]).mean())
            spread = np.abs(np.angle(np.exp(1j * (ang - mid))))
            wb = wb * np.clip(1 - spread / (np.percentile(spread[body], 98) + 1e-9), 0, 1) ** 0.6
        t = np.round(wb * 255).astype(np.uint8)
    m['w'] = np.round(w * 255).astype(np.uint8); m['t'] = t

# MVP cutaway: a plane through the long axis that removes the front of the heart
ant = np.array([0, 0, 1.0]); cn = ant - (ant @ lax) * lax; cn /= np.linalg.norm(cn)
cut_n = -cn; cut_c = -float(cut_n @ ann) + 0.0

# write the binary: positions f32 | indices u16 | normals i8 | w u8 | t u8
P = np.concatenate([m['p'] for m in meshes]).astype(np.float32)
N = np.concatenate([np.clip(np.round(m['nrm'] / np.maximum(np.linalg.norm(m['nrm'], axis=1, keepdims=True), 1e-9) * 127), -127, 127) for m in meshes]).astype(np.int8)
Wt = np.concatenate([m['w'] for m in meshes]); Tt = np.concatenate([m['t'] for m in meshes])
I = []
pm = []; v0 = 0; i0 = 0
for m in meshes:
    assert len(m['p']) < 65536
    I.append(m['tri'].astype(np.uint16).ravel())
    pm.append(dict(id=m['id'], name=m['name'], group=m['group'], v0=v0, vn=len(m['p']), i0=i0, iN=m['tri'].size))
    v0 += len(m['p']); i0 += m['tri'].size
I = np.concatenate(I)
blob = P.tobytes() + I.tobytes() + N.tobytes() + Wt.tobytes() + Tt.tobytes()
open(OUT + '/heart.bin', 'wb').write(blob)

def r(v): return [round(float(x), 4) for x in v]
def cen(g): return np.concatenate([m['p'] for m in meshes if m['group'] == g]).mean(0)
vent = by('FJ2428')['p']
side = np.cross(lax, cn)
def surf(dirv, h):  # outermost ventricle point in a direction, at height h along the axis from apex
    hh = (vent - apex) @ lax
    band = vent[np.abs(hh - h) < 0.25]
    return band[np.argmax((band - apex) @ dirv)]
lv_pt = surf(side if (side @ [1, 0, 0]) > 0 else -side, L * 0.45)
rv_pt = surf(-side if (side @ [1, 0, 0]) > 0 else side, L * 0.35)
mid = trunk[np.argmin(np.abs(s_trunk - s_trunk.max() * 0.5))]
manifest = dict(
    source='BodyParts3D 4.0, The Database Center for Life Science, CC BY 4.0',
    units='scene units, 40 per metre; +x patient left, +y head, +z front',
    counts=dict(vertices=int(len(P)), indices=int(len(I))),
    layout=['position float32 x3', 'index uint16 per part', 'normal int8 x3', 'territory uint8', 'tag uint8'],
    parts=pm,
    axis=dict(apex=r(apex), base=r(ann), dir=r(lax), length=round(float(L), 4)),
    lvCenter=r(lvC), laCenter=r(cen('la')), raCenter=r(cen('ra')),
    mitral=dict(center=r(ann), toAtrium=r(dax), ringRadius=round(ringR, 4)),
    clot=dict(at=r(clot), dir=r(ctan), radius=round(crad, 4)),
    cut=dict(normal=r(cut_n), constant=round(cut_c, 4)),
    labels=dict(LV=r(lv_pt), RV=r(rv_pt), LA=r(cen('la') + np.array([0.6, 0.2, -0.6])), RA=r(by('FJ2439')['p'].mean(0) + np.array([-0.5, 0, 0.3])),
                Aorta=r(by('FJ3411')['p'].mean(0) + np.array([0, 0.3, 0])), PA=r(by('FJ2966')['p'].mean(0) + np.array([0.1, 0.25, 0.3])),
                LAD=r(mid + cn * 0.25)),
)
json.dump(manifest, open(OUT + '/heart.json', 'w'), separators=(',', ':'))
print('verts', len(P), 'tris', len(I) // 3, 'bytes', len(blob))
print('axis L', L, 'ringR', ringR, 'clot', clot, 'crad', crad, 'center', center)
print('lad parts', len(lad_ids), 'downstream verts', int(sum(v.sum() for v in downstream.values())))
print('territory verts on wall', int((by('FJ2428')['w'] > 128).sum()), 'of', len(vent), 'inner', int(by('FJ2428')['t'].sum()))
