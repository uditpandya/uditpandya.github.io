"""Build the simulator's bowel model from BodyParts3D.

Usage: python3 build_gut.py <anatomy-model package folder> <output folder>

The input is the npm package @dagno/anatomy-model 0.1.2 (BodyParts3D 4.0, CC BY 4.0), unpacked.
Writes gut.bin and gut.json. Needs numpy.
Copyright 2026 Udit Pandya. This script is licensed under the Apache License, Version 2.0.
The model it writes stays under CC BY 4.0, like its source: see ATTRIBUTION.md.
"""
import json, re, sys, gzip
import numpy as np

PKG, OUT = sys.argv[1], sys.argv[2]
a = json.load(open(PKG + '/model/atlas.json'))
parts = {p['id']: p for p in a['parts']}
cache = {}
def chunk(i):
    if i not in cache: cache[i] = gzip.open(PKG + '/model/' + a['chunks'][i]['gzip']).read()
    return cache[i]
def dec(pid):
    p = parts[pid]; b = chunk(p['chunk'])
    pos = np.frombuffer(b, np.float32, p['vertexCount'] * 3, p['positions']).reshape(-1, 3).astype(np.float64)
    idx = np.frombuffer(b, np.uint32, p['indexCount'], p['indices']).reshape(-1, 3).astype(np.int64)
    return p, pos, idx

SCALE = 20.0  # metres to scene units

# ---------------------------------------------------------------- mesh helpers
def weld(pos, tri, tol=1e-5):
    """Merge the copies of each vertex that the source keeps for its normal seams."""
    q = np.round(pos / tol).astype(np.int64)
    u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    P = np.zeros((len(u), 3)); c = np.zeros(len(u))
    np.add.at(P, inv, pos); np.add.at(c, inv, 1); P /= c[:, None]
    T = inv[tri]
    T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    return P, T
def edges(T):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); return np.unique(np.sort(e, 1), axis=0)
def smooth(X, T, it):
    E = edges(T); n = len(X); deg = np.zeros(n); np.add.at(deg, E[:, 0], 1); np.add.at(deg, E[:, 1], 1)
    for _ in range(it):
        S = np.zeros_like(X); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]])
        X = 0.5 * X + 0.5 * S / np.maximum(deg, 1)[:, None]
    return X
def vnormals(P, T):
    N = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for k in range(3): np.add.at(N, T[:, k], f)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def raycast(O, D, P, T):
    A = P[T[:, 0]]; e1 = P[T[:, 1]] - A; e2 = P[T[:, 2]] - A
    out = np.full(len(O), np.inf)
    for s in range(0, len(O), 256):
        o = O[s:s + 256, None, :]; d = D[s:s + 256, None, :]
        pv = np.cross(d, e2[None]); det = (e1[None] * pv).sum(-1)
        ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
        tv = o - A[None]; u = (tv * pv).sum(-1) * inv
        qv = np.cross(tv, e1[None]); v = (d * qv).sum(-1) * inv
        t = (e2[None] * qv).sum(-1) * inv
        hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-4)
        out[s:s + 256] = np.where(hit, t, np.inf).min(1)
    return out
def centers(P, T):
    """The middle of the tube at each vertex: half way to the opposite wall along the inward normal."""
    N = vnormals(P, T)
    X = smooth(P, T, 40)
    if np.mean(((P - X) * N).sum(1)) < 0: N = -N
    t = raycast(P, -N, P, T)
    med = np.median(t[np.isfinite(t)])
    t = np.where(np.isfinite(t) & (t < 3 * med), t, med)
    return smooth(P - N * (t / 2)[:, None], T, 15)
def geodesic(P, T, src):
    E = edges(T); w = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)
    d = np.full(len(P), np.inf); d[src] = 0
    while True:
        nd = d.copy()
        np.minimum.at(nd, E[:, 0], d[E[:, 1]] + w); np.minimum.at(nd, E[:, 1], d[E[:, 0]] + w)
        if np.array_equal(nd, d): return d
        d = nd
def tube_ends(P, T):
    d0 = geodesic(P, T, [0]); A = int(np.argmax(np.where(np.isfinite(d0), d0, -1)))
    dA = geodesic(P, T, [A]); B = int(np.argmax(np.where(np.isfinite(dA), dA, -1)))
    return A, B, dA, geodesic(P, T, [B])
def nearest(a, b, n=2048):
    d = np.empty(len(a)); j = np.empty(len(a), int)
    for s in range(0, len(a), n):
        dd = ((a[s:s + n, None, :] - b[None, :, :]) ** 2).sum(-1)
        j[s:s + n] = dd.argmin(1); d[s:s + n] = np.sqrt(dd.min(1))
    return d, j
def ramp(x, a, b):
    u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)

# ---------------------------------------------------------------- parts
SB_RE = re.compile(r'^(Proximal|Middle|Distal) part of (jejunum|ileum)$')
SB = sorted(p for p in parts if SB_RE.match(parts[p]['name'])) + ['FJ2599']
ART = ['FJ3644', 'FJ3439', 'FJ3437', 'FJ2034', 'FJ3414', 'FJ3590', 'FJ3542', 'FJ3534', 'FJ3442', 'FJ3399', 'FJ3428', 'FJ3494', 'FJ3638', 'FJ3656', 'FJ1932']
VEIN = ['FJ3647', 'FJ3440', 'FJ3438', 'FJ3415', 'FJ3591', 'FJ3543', 'FJ3443', 'FJ3400', 'FJ3429', 'FJ3495', 'FJ3639', 'FJ3657']
TUBES = {'duo', 'sb', 'app', 'asc', 'trans', 'desc', 'rect'}

def load(pid, group):
    p, pos, tri = dec(pid)
    P, T = weld(pos, tri)
    if group == 'mes':  # the mesentery is a dense sheet: merge vertices on a 2.2 mm grid
        Q = np.floor(P / 0.0022).astype(np.int64)
        u, inv = np.unique(Q, axis=0, return_inverse=True); inv = inv.ravel()
        R = np.zeros((len(u), 3)); c = np.zeros(len(u)); np.add.at(R, inv, P); np.add.at(c, inv, 1); P = R / c[:, None]
        T = inv[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
        T = T[np.unique(np.sort(T, 1), axis=0, return_index=True)[1]]
        used = np.unique(T); rm = -np.ones(len(P), int); rm[used] = np.arange(len(used)); P = P[used]; T = rm[T]
    m = dict(id=pid, name=p['name'], group=group, p=P, tri=T)
    if group in TUBES:
        m['c'] = centers(P, T)
        A, B, dA, dB = tube_ends(P, T)
        m['ends'] = (A, B); m['dA'] = dA; m['dB'] = dB
    else:
        m['c'] = P.copy()
    return m

meshes = []
for g, ids in [('stomach', ['FJ2564']), ('duo', ['FJ2573']), ('sb', SB), ('app', ['FJ2565']), ('asc', ['FJ2566']),
               ('trans', ['FJ2572']), ('desc', ['FJ2567']), ('rect', ['FJ2571']), ('mes', ['FJ3396']), ('art', ART), ('vein', VEIN)]:
    for pid in ids: meshes.append(load(pid, g))
by = {m['id']: m for m in meshes}

# ---------------------------------------------------------------- chains: put the tubes in order, end to end
def ordered(m, from_pt):
    """Orient a tube so it starts at the end nearest from_pt. Sets t (0..1 along it) and its end points."""
    A, B = m['ends']; P = m['p']
    if np.linalg.norm(P[B] - from_pt) < np.linalg.norm(P[A] - from_pt): A, B = B, A; m['dA'], m['dB'] = m['dB'], m['dA']
    m['ends'] = (A, B)
    m['t'] = m['dA'] / (m['dA'] + m['dB'])
    return P[A], P[B]

def best_order(segs, start, end):
    """Order and orient segments to make the shortest path from start to end (greedy, then 2-opt and moves)."""
    E = np.array([[m['p'][m['ends'][0]], m['p'][m['ends'][1]]] for m in segs])
    n = len(segs); cur = start; left = set(range(n)); seq = []
    while left:
        _, i, k = min((np.linalg.norm(E[i, k] - cur), i, k) for i in left for k in (0, 1))
        seq.append((i, k)); left.remove(i); cur = E[i, 1 - k]
    ent = lambda s: E[s[0], s[1]]; ex = lambda s: E[s[0], 1 - s[1]]
    def cost(q):
        c = np.linalg.norm(ent(q[0]) - start) + np.linalg.norm(ex(q[-1]) - end)
        return c + sum(np.linalg.norm(ex(x) - ent(y)) for x, y in zip(q, q[1:]))
    best = cost(seq); improved = True
    while improved:
        improved = False
        for i in range(n):
            for j in range(i + 1, n):
                cand = seq[:i] + [(s[0], 1 - s[1]) for s in reversed(seq[i:j + 1])] + seq[j + 1:]
                c = cost(cand)
                if c < best - 1e-9: seq, best, improved = cand, c, True
        for i in range(n):
            for j in range(n):
                if i == j: continue
                for f in (0, 1):
                    s = seq[i]; rest = seq[:i] + seq[i + 1:]
                    cand = rest[:j] + [(s[0], s[1] ^ f)] + rest[j:]
                    c = cost(cand)
                    if c < best - 1e-9: seq, best, improved = cand, c, True
    return [segs[i] for i, k in seq], [ent(s) for s in seq]

def polyline(m, step=0.008):
    """Centerline of an oriented tube, sampled about every 8 mm, from its centers binned by t."""
    L = m['dA'][m['ends'][1]]
    n = max(3, int(L / step))
    out = []
    for k in range(n + 1):
        sel = np.abs(m['t'] - k / n) < 0.6 / n
        if sel.sum() < 3: sel = np.argsort(np.abs(m['t'] - k / n))[:6]
        out.append(m['c'][sel].mean(0))
    return np.array(out)

def build_chain(seq):
    """Join oriented tubes into one centerline. Each vertex gets s, its distance along the chain (metres)."""
    pts = []; part_of = []
    for k, m in enumerate(seq):
        pl = polyline(m); pts.append(pl); part_of += [k] * len(pl)
    pts = np.concatenate(pts); part_of = np.array(part_of)
    pts = smooth_line(pts, 2)
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); S = np.concatenate([[0], np.cumsum(seg)])
    for k, m in enumerate(seq):
        sel = np.where(part_of == k)[0]
        a, b = sel[0], sel[-1]
        m['s'] = S[a] + m['t'] * (S[b] - S[a])
    return pts, S
def smooth_line(p, it):
    for _ in range(it): p = np.concatenate([p[:1], (p[:-2] + 2 * p[1:-1] + p[2:]) / 4, p[-1:]])
    return p

duo = by['FJ2573']; stom = by['FJ2564']
pyl = duo['p'][np.argmin(nearest(duo['p'], stom['p'])[0])]
_, dj = ordered(duo, pyl)
icj = by['FJ2599']; asc = by['FJ2566']
d_ic = [nearest(icj['p'][[e]], asc['p'])[0][0] for e in icj['ends']]
valve_pt = icj['p'][icj['ends'][int(np.argmin(d_ic))]]
sb_segs, sb_in = best_order([by[i] for i in SB], dj, valve_pt)
for m, e in zip(sb_segs, sb_in): ordered(m, e)
SB_ORDER = [m['id'] for m in sb_segs]
sb_line, sb_S = build_chain([duo] + sb_segs)

# colon: cecum, ascending, transverse, descending, rectum
A, B = asc['ends']
ordered(asc, asc['p'][A] if asc['p'][A][1] < asc['p'][B][1] else asc['p'][B])
prev = asc
for pid in ['FJ2572', 'FJ2567', 'FJ2571']:
    m = by[pid]; ordered(m, prev['p'][prev['ends'][1]]); prev = m
col_seq = [asc, by['FJ2572'], by['FJ2567'], by['FJ2571']]
col_line, col_S = build_chain(col_seq)
_, jv = nearest(valve_pt[None], col_line); valve_s = float(col_S[jv[0]])

# ---------------------------------------------------------------- frame: center the bowel, then scale
vis = np.concatenate([m['p'] for m in meshes if m['group'] not in ('art', 'vein')])
center = (vis.min(0) + vis.max(0)) / 2
def tf(x): return (x - center) * SCALE

# ---------------------------------------------------------------- midgut volvulus: what turns around the SMA
sma = by['FJ3644']
sma_c = smooth(sma['p'], sma['tri'], 30)
origin = sma_c[np.argmax(sma_c[:, 1])]
d_or = np.linalg.norm(sma_c - origin, axis=1)
ax_pt = sma_c[np.abs(d_or - 0.05) < 0.006].mean(0)
axis = (ax_pt - origin) / np.linalg.norm(ax_pt - origin)

asc_len = asc['s'].max(); tr = by['FJ2572']; tr0, tr1 = tr['s'].min(), tr['s'].max()
for m in meshes:
    n = len(m['p']); tw = np.zeros(n); isch = np.zeros(n); sig = np.zeros(n)
    g = m['group']
    if g in ('sb', 'mes', 'app'): tw[:] = 1; isch[:] = 1
    elif g == 'asc': tw = 1 - 0.7 * ramp(m['s'], 0.4 * asc_len, asc_len); isch = 1 - 0.4 * ramp(m['s'], 0.5 * asc_len, asc_len)
    elif g == 'trans':
        u = (m['s'] - tr0) / (tr1 - tr0); tw = 0.3 * (1 - ramp(u, 0, 0.4)); isch = 0.6 * (1 - ramp(u, 0, 0.4))
    elif g == 'duo': tw = ramp(m['t'], 0.45, 1.0); isch = 0.5 * ramp(m['t'], 0.7, 1.0)
    elif m['id'] in ('FJ3644', 'FJ3647', 'FJ3439', 'FJ3440', 'FJ3437', 'FJ3438', 'FJ2034', 'FJ3414', 'FJ3415'): tw[:] = 1
    elif m['id'] in ('FJ3590', 'FJ3591'): tw[:] = 0.8
    elif m['id'] in ('FJ3542', 'FJ3543'): tw[:] = 0.3
    m['tw'] = tw; m['isch'] = isch; m['sig'] = sig

# marginal artery follows the colon next to it
colon_all = np.concatenate([m['p'] for m in col_seq]); colon_tw = np.concatenate([m['tw'] for m in col_seq])
mg = by['FJ3534']; _, j = nearest(mg['p'], colon_all); mg['tw'] = colon_tw[j]

# ---------------------------------------------------------------- sigmoid colon
# The sigmoid runs from the pelvic brim on the descending colon to the top of the rectum.
desc = by['FJ2567']; rect = by['FJ2571']
rect_top_s = rect['s'].min()
brim_y = rect['p'][:, 1].max() + 0.035  # about 3.5 cm above the top of the rectum
on_desc = (col_S >= desc['s'].min()) & (col_S <= desc['s'].max())
below = np.where(on_desc & (col_line[:, 1] < brim_y))[0]
sig_s0 = float(col_S[below[0]]); sig_s1 = float(rect_top_s + 0.02)
for m in col_seq:
    m['sig'] = ramp(m['s'], sig_s0, sig_s0 + 0.03) * (1 - ramp(m['s'], sig_s1 - 0.03, sig_s1))
colon_sig = np.concatenate([m['sig'] for m in col_seq])
for pid in ('FJ3638', 'FJ3639'):
    m = by[pid]; d, j = nearest(m['p'], colon_all)
    m['sig'] = colon_sig[j] * ramp(-d, -0.05, -0.02)
base0 = col_line[np.argmin(np.abs(col_S - sig_s0))]; base1 = col_line[np.argmin(np.abs(col_S - sig_s1))]
sig_pts = col_line[(col_S > sig_s0) & (col_S < sig_s1)]

# ---------------------------------------------------------------- refine
# The source triangles can run a long way along the bowel. Where the simulator stretches the bowel along
# its length (the swollen sigmoid loop, the telescoped ileum), a long triangle would cut straight across
# the bend as a flat sheet, so split every edge that spans more than a short stretch of bowel.
def refine(m, ds):
    keys = [k for k in ('p', 'c', 's', 'tw', 'isch', 'sig') if k in m]
    A = {k: list(m[k]) for k in keys}
    T = m['tri']
    while True:
        S = np.asarray(A['s'])
        e = np.stack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]], 1)  # (n,3,2)
        long_ = np.abs(S[e[..., 0]] - S[e[..., 1]]) > ds
        if not long_.any(): break
        mid = {}
        def midpoint(a, b):
            key = (min(a, b), max(a, b))
            if key not in mid:
                for k in keys: A[k].append((np.asarray(A[k][a]) + np.asarray(A[k][b])) / 2)
                mid[key] = len(A['s']) - 1
            return mid[key]
        out = []
        for t, L in zip(T, long_):
            a, b, c = (int(x) for x in t)
            n = int(L.sum())
            if n == 0: out.append((a, b, c)); continue
            if n == 3:
                ab, bc, ca = midpoint(a, b), midpoint(b, c), midpoint(c, a)
                out += [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]; continue
            # rotate so the first long edge starts the triangle
            while not L[0]: a, b, c = b, c, a; L = np.roll(L, -1)
            ab = midpoint(a, b)
            if n == 1: out += [(a, ab, c), (ab, b, c)]
            elif L[1]: bc = midpoint(b, c); out += [(a, ab, c), (ab, b, bc), (ab, bc, c)]
            else: ca = midpoint(c, a); out += [(a, ab, ca), (ab, b, c), (ab, c, ca)]
        T = np.array(out, np.int64)
    for k in keys: m[k] = np.array(A[k])
    m['tri'] = T

for m in meshes:
    if m['group'] in ('desc', 'rect') or (m['group'] == 'sb' and SB_ORDER.index(m['id']) >= 38):
        refine(m, 0.0025)

# ---------------------------------------------------------------- write
P = np.concatenate([tf(m['p']) for m in meshes]).astype(np.float32)
C = np.concatenate([tf(m['c']) for m in meshes]).astype(np.float32)
Sv = np.concatenate([(m['s'] if 's' in m else np.zeros(len(m['p']))) * SCALE for m in meshes]).astype(np.float32)
q8 = lambda k: np.concatenate([np.round(np.clip(m[k], 0, 1) * 255) for m in meshes]).astype(np.uint8).tobytes()
I = []; pm = []; v0 = 0; i0 = 0
for m in meshes:
    assert len(m['p']) < 65536
    I.append(m['tri'].astype(np.uint16).ravel())
    e = dict(id=m['id'], name=m['name'], group=m['group'], v0=v0, vn=len(m['p']), i0=i0, iN=int(m['tri'].size))
    if m['group'] == 'sb': e['order'] = SB_ORDER.index(m['id'])
    pm.append(e); v0 += len(m['p']); i0 += m['tri'].size
I = np.concatenate(I)
open(OUT + '/gut.bin', 'wb').write(P.tobytes() + C.tobytes() + Sv.tobytes() + I.tobytes() + q8('tw') + q8('isch') + q8('sig'))

def r(v): return [round(float(x), 4) for x in v]
def rl(a): return [r(x) for x in a]
def cen(ids): return tf(np.concatenate([by[i]['p'] for i in ids]).mean(0))
sb_all = np.concatenate([m['p'] for m in sb_segs])
manifest = dict(
    source='BodyParts3D 4.0, The Database Center for Life Science, CC BY 4.0',
    units='scene units, 20 per metre; +x patient left, +y head, +z front',
    counts=dict(vertices=int(len(P)), indices=int(len(I))),
    layout=['position float32 x3', 'tube center float32 x3', 'distance along its chain float32', 'index uint16 per part',
            'midgut twist weight uint8', 'midgut blood-supply weight uint8', 'sigmoid weight uint8'],
    parts=pm,
    smallBowel=dict(line=rl(tf(sb_line)), s=r(sb_S * SCALE), length=round(float(sb_S[-1] * SCALE), 4)),
    colon=dict(line=rl(tf(col_line)), s=r(col_S * SCALE), length=round(float(col_S[-1] * SCALE), 4),
               valveS=round(valve_s * SCALE, 4), cecumEnd=round(float(asc['s'].max() * SCALE), 4)),
    midgut=dict(origin=r(tf(origin)), axis=r(axis)),
    sigmoid=dict(s0=round(sig_s0 * SCALE, 4), s1=round(sig_s1 * SCALE, 4), base=[r(tf(base0)), r(tf(base1))],
                 middle=r(tf(sig_pts.mean(0)))),
    labels=dict(
        Stomach=r(tf(stom['p'][np.argmax(stom['p'][:, 1])])),
        Duodenum=r(cen(['FJ2573'])),
        SMA=r(tf(sma_c[np.argmin(np.abs(d_or - 0.035))])),
        SmallBowel=r(tf(sb_all[np.argmin(sb_all[:, 0] * 0.6 + sb_all[:, 1])])),
        Colon=r(cen(['FJ2566'])),
        DescColon=r(tf(col_line[np.argmin(np.abs(col_S - (desc['s'].min() * 0.5 + sig_s0 * 0.5)))])),
        Rectum=r(cen(['FJ2571'])),
        Cecum=r(tf(asc['p'][np.argmin(asc['p'][:, 1])])),
        Ileum=r(cen(SB_ORDER[-3:-1])),
        Valve=r(tf(valve_pt)),
    ))
json.dump(manifest, open(OUT + '/gut.json', 'w'), separators=(',', ':'))
print('vertices', len(P), 'indices', len(I), 'bytes', len(P) * 29 + len(I) * 2)
print('small bowel %.2f m, colon %.2f m, valve at %.2f m, sigmoid %.2f-%.2f m' % (sb_S[-1], col_S[-1], valve_s, sig_s0, sig_s1))
print('mesentery vertices', len(by['FJ3396']['p']))
