// One set of tiles, many arrangements. Every scene on the site is the same
// InstancedBufferGeometry: each arrangement is written once into a float texture,
// and the vertex shader blends between two of them as the page scrolls.
import * as THREE from "../projects/patient-simulator/vendor/three.min.js";

const host = document.getElementById("stage");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = Math.min(innerWidth, innerHeight) < 700 || (navigator.deviceMemory || 8) < 4;
const S = small ? 96 : 128;         // tiles per side of the data texture
const N = S * S;
const NV = 64, NU = N / NV;         // the silk is NU tiles long, NV wide

const FORMS = ["silk", "define", "enforce", "instrument", "measure", "consent",
  "whole", "core", "levels", "units", "heart", "writing", "portrait", "incidents"];

/* ---------- small maths ---------- */
const BLUE = [33, 150, 243], VIOLET = [139, 92, 246], MAGENTA = [229, 57, 159];
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const grad = t => (t = Math.max(0, Math.min(1, t))) < .5 ? mix3(BLUE, VIOLET, t * 2) : mix3(VIOLET, MAGENTA, t * 2 - 1);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PHI = Math.PI * (3 - Math.sqrt(5));
const fib = (i, n) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * PHI; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
const zAxis = new THREE.Vector3(0, 0, 1), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const facing = (x, y, z) => { tmpQ.setFromUnitVectors(zAxis, tmpV.set(x, y, z).normalize()); return [tmpQ.x, tmpQ.y, tmpQ.z, tmpQ.w]; };
const FLAT = [0, 0, 0, 1];

/* ---------- arrangements: i -> [position, quaternion, size, colour, flag] ---------- */
function makeForms(bin, light, weeks) {
  const quiet = light ? [186, 193, 205] : [62, 71, 90];
  const pale = light ? [120, 130, 148] : [206, 213, 226];
  const paper = [241, 235, 220], ink = [58, 54, 46];
  const HN = 16384;
  const hpos = new Int16Array(bin, 0, HN * 5);           // 10 bytes per sample
  const hnor = new Int8Array(bin);
  const img = new Uint8Array(bin, HN * 10 + (S === 128 ? 0 : 128 * 128 * 3), N * 3);

  return {
    silk(i) {
      const u = (i % NU) / (NU - 1), v = Math.floor(i / NU) / (NV - 1);
      return [[u, v, 0], FLAT, [15 / NU * .86, 3.7 / NV * .86, .035], grad(u * .86 + v * .14 + (hash(i) - .5) * .1), 0];
    },
    // Four primitives: sphere, cube, ring, cone.
    define(i) {
      const k = i % 4, j = Math.floor(i / 4), n = N / 4, q = .068 * 128 / S;
      const c = [[-1.35, 1.25, 0], [1.35, 1.25, 0], [-1.35, -1.35, 0], [1.35, -1.35, 0]][k];
      let p, d, col;
      if (k === 0) { d = fib(j, n); p = d.map(x => x * .98); col = grad(0); }
      if (k === 1) {
        const f = j % 6, m = Math.floor(j / 6), w = Math.floor(Math.sqrt(n / 6)), s = 1.62;
        if (m >= w * w) return [[1.35, 1.25, 0], FLAT, [0, 0, 0], grad(.5), k];
        const a = ((m % w) + .5) / w - .5, b = (Math.floor(m / w) + .5) / w - .5, h = f % 2 ? .5 : -.5;
        p = f < 2 ? [a * s, b * s, h * s] : f < 4 ? [a * s, h * s, b * s] : [h * s, a * s, b * s];
        d = f < 2 ? [0, 0, h] : f < 4 ? [0, h, 0] : [h, 0, 0]; col = grad(.5);
      }
      if (k === 2) {
        const A = j * PHI, B = 2 * Math.PI * ((j * .7548776662) % 1), R = .78, r = .3;
        d = [Math.cos(A) * Math.cos(B), Math.sin(A) * Math.cos(B), Math.sin(B)];
        p = [Math.cos(A) * (R + r * Math.cos(B)), Math.sin(A) * (R + r * Math.cos(B)), r * Math.sin(B)]; col = grad(1);
      }
      if (k === 3) {
        const base = j % 10 < 3, t = Math.sqrt((j + .5) / n), a = j * PHI;
        d = base ? [0, -1, 0] : [Math.cos(a), .5, Math.sin(a)];
        p = base ? [Math.cos(a) * t, -.9, Math.sin(a) * t] : [Math.cos(a) * t, .95 - t * 1.85, Math.sin(a) * t]; col = pale;
      }
      return [p.map((x, m) => x + c[m]), facing(...d), [q, q, .05], col, k];
    },
    // Records drift in from the left and leave the gate in rows.
    enforce(i) {
      if (i % 4 === 0) {
        const j = i / 4, n = N / 4, seg = n / 16, a = Math.floor(j / 16) / seg * 2 * Math.PI, b = (j % 16) / 16 * 2 * Math.PI, R = 1.95, r = .2;
        const d = [Math.sin(b), Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b)];
        return [[r * d[0], Math.cos(a) * (R + r * Math.cos(b)), Math.sin(a) * (R + r * Math.cos(b))], facing(...d), [.075, .075, .05], grad(.5 + .5 * Math.sin(a)), 1];
      }
      const lanes = 9, l = Math.floor(hash(i) * lanes * lanes);
      const y = (l % lanes - 4) * .3, z = (Math.floor(l / lanes) - 4) * .3;
      return [[hash(i + 9e3), y, z], FLAT, [.1, .1, .1], pale, 0];
    },
    // One continuous ledger, wound into a coil.
    instrument(i) {
      const w = 16, len = N / w, a = i % w, s = Math.floor(i / w) / len, th = s * 6 * 2 * Math.PI, R = 1.75;
      const mark = Math.floor(i / w) % 32 < 2;
      return [[Math.cos(th) * R, (s - .5) * 4.6 + (a / (w - 1) - .5) * .58, Math.sin(th) * R], facing(Math.cos(th), 0, Math.sin(th)),
        [.062 * 1024 / len, .033, mark ? .16 : .035], mark ? pale : grad(s), mark ? 1 : 0];
    },
    // What was large on the left is small on the right.
    measure(i) {
      const x = (i % S) / (S - 1) * 2 - 1, z = Math.floor(i / S) / (S - 1) * 2 - 1;
      const h = .07 + 2.9 * Math.exp(-1.75 * (x + 1)) * (.62 + .38 * Math.sin(z * 5.2 + x * 3) * Math.cos(z * 2.1)) * (1 - .45 * z * z);
      return [[x * 2.35, h / 2 - 1.25, z * 2.0], FLAT, [4.7 / S * .8, h, 4 / S * .8], grad(1 - h / 2.6), 0];
    },
    consent(i) {
      const kn = Math.floor(N * .4);
      if (i < kn) {
        const d = fib(i, kn);
        return [[d[0] * .92 - 1.2, d[1] * .92, d[2] * .92 + .3], facing(...d), [.075 * 128 / S, .075 * 128 / S, .05], light ? [250, 250, 252] : [226, 231, 240], 1];
      }
      const n = N - kn, j = i - kn, cols = Math.ceil(Math.sqrt(n * 4.9 / 2.5)), rows = Math.ceil(n / cols);
      const x = ((j % cols) / (cols - 1) - .5) * 4.9, y = (Math.floor(j / cols) / (rows - 1) - .5) * 2.5;
      const dx = Math.max(Math.abs(x) - 1.2, 0), r = Math.hypot(dx, y), on = r < 1.25, rim = Math.max(0, r - 1.02) / .23;
      return [[x, y, -.35 + rim * rim * .5], FLAT, on ? [4.9 / cols * .88, 2.5 / rows * .88, .12] : [0, 0, 0], quiet, 2];
    },
    whole(i) { return block(i, false); },
    core(i) { return block(i, true); },
    // Twenty-five pillars, each at its own level.
    levels(i) {
      const p = i % 25, j = Math.floor(i / 25), c = p % 5, r = Math.floor(p / 5), n = Math.floor(N / 25);
      const layer = Math.floor(j / 25), layers = Math.floor(n / 25), cell = j % 25;
      const lvl = 1 + Math.round((c + (4 - r)) / 8 * 4), band = Math.floor(layer / layers * 5), H = 3.6 / 5;
      const ok = band < lvl && layer < layers, y = -1.7 + band * H + (layer / layers * 5 - band) * H * .86;
      return [[(c - 2) * .92 + (cell % 5 - 2) * .14, y, (r - 2) * .92 + (Math.floor(cell / 5) - 2) * .14], FLAT,
        ok ? [.125, 3.6 / layers * .8, .125] : [0, 0, 0], band === lvl - 1 ? grad(band / 4) : mix3(quiet, grad(band / 4), .45), 0];
    },
    // Sixty-four units around one programme.
    units(i) {
      if (i % 4 === 0) { const n = N / 4, d = fib(i / 4, n); return [d.map(x => x * .95), facing(...d), [.062 * 128 / S, .062 * 128 / S, .05], grad(.5 + d[1] * .5), 0]; }
      const j = i - Math.floor(i / 4) - 1, k = j % 64, m = Math.floor(j / 64), per = Math.floor(N * .75 / 64), w = Math.ceil(Math.cbrt(per));
      const d = fib(k, 64), q = facing(...d), s = .068;
      const o = new THREE.Vector3((m % w - (w - 1) / 2) * s, (Math.floor(m / w) % w - (w - 1) / 2) * s, (Math.floor(m / w / w) - (w - 1) / 2) * s)
        .applyQuaternion(new THREE.Quaternion(...q));
      return [[d[0] * 2.2 + o.x, d[1] * 2.2 + o.y, d[2] * 2.2 + o.z], q, [s * .86, s * .86, s * .86], mix3(pale, grad(.5 + d[1] * .5), .55), 1];
    },
    // Sampled from the open heart model in the patient simulator (BodyParts3D, CC BY 4.0).
    heart(i) {
      const b = i * 10, p = [0, 1, 2].map(k => hpos[i * 5 + k] / 32767 * 2.25), g = hnor[b + 9];
      const col = [mix3(MAGENTA, [120, 20, 70], hash(i) * .45), VIOLET, mix3(MAGENTA, [255, 180, 215], .5), BLUE, pale][g];
      const s = (g === 4 ? .05 : .088) * 128 / S;
      return [p, facing(hnor[b + 6], hnor[b + 7], hnor[b + 8] || 1), [s, s, g === 4 ? .06 : .045], col, g];
    },
    // Eight sheets, one for each of the eight latest pieces.
    writing(i) {
      const n = N / 8, k = Math.floor(i / n), j = i % n, cols = S / 4, rows = n / cols, c = j % cols, r = Math.floor(j / cols);
      const W = 2.1, H = 2.5, x = (c / (cols - 1) - .5) * W, y = (.5 - r / (rows - 1)) * H;
      const R = r / rows, C = c / cols, ends = [.9, .82, .88, .55][Math.floor(R * 16) % 4];
      const head = R > .1 && R < .19 && C > .1 && C < .72;
      const line = R > .27 && R < .92 && (R * 16 % 1) < .42 && C > .1 && C < ends;
      const px = x * Math.cos(.62) + (k - 3.5) * .2;
      return [[px, y + (k - 3.5) * .29, (3.5 - k) * .42 + x * Math.sin(.62)], [0, Math.sin(-.31), 0, Math.cos(-.31)],
        [W / cols * .96, H / rows * .94, head || line ? .05 : .025], head ? grad(k / 7) : line ? ink : paper, k];
    },
    incidents(i) {
      const k = i % 6, w = Math.floor(i / 6) % 104, lv = Math.floor(i / 624), LV = Math.min(24, Math.floor(N / 624)), row = weeks?.[k] || [], max = Math.max(6, ...row);
      const h = (row[w] || 0) / max * 1.25, step = 1.25 / (LV - 1), y = (lv - 1) * step, th = lv === 0 ? .03 : Math.min(step, h - y);
      const ok = lv < LV && th > .002, base = k < 4 ? MAGENTA : k < 5 ? VIOLET : BLUE;
      return [[(w - 51.5) * .045, -.5 + (lv ? y + th / 2 : -.03), (k - 2.5) * .5], FLAT, ok ? [.04, lv ? th * .9 : .03, .2] : [0, 0, 0], lv ? mix3(base, [255, 255, 255], .25 * y / 1.25) : quiet, 0];
    },
    portrait(i) {
      const c = i % S, r = Math.floor(i / S), p = [img[i * 3], img[i * 3 + 1], img[i * 3 + 2]];
      const l = (p[0] * .3 + p[1] * .59 + p[2] * .11) / 255, s = 4.5 / S;
      return [[(c / (S - 1) - .5) * 4.5, (.5 - r / (S - 1)) * 4.5, l * .42], FLAT, [s * .9, s * .9, .1 + l * .5], p, 0];
    },
  };

  function block(i, open) {
    const w = S === 128 ? 25 : 21, s = 3.3 / w, h = (w - 1) / 2;
    if (i >= w * w * w) return [[0, 0, 0], FLAT, [0, 0, 0], quiet, 0];
    const g = [i % w - h, Math.floor(i / w) % w - h, Math.floor(i / w / w) - h], m = g.map(Math.abs);
    const inner = Math.max(...m) <= 4, edge = m.filter(x => x === h).length >= 2;
    const col = inner ? grad((g[0] + g[1] + 8) / 16) : mix3(quiet, pale, hash(i) * .45);
    if (!open || inner) return [g.map(x => x * s), FLAT, [s * .9, s * .9, s * .9], col, inner ? 1 : 0];
    if (edge) return [g.map(x => x * s), FLAT, [.03, .03, .03], pale, 0];
    const f = 1.5 + hash(i) * .8; return [g.map(x => x * s * f), FLAT, [0, 0, 0], col, 0];
  }
}

function bake(bin, light, weeks, tex) {
  const forms = makeForms(bin, light, weeks), L = FORMS.length, data = tex ? tex.image.data : new Float32Array(N * 4 * 3 * L);
  FORMS.forEach((name, f) => {
    const a = f * 3 * N * 4, b = a + N * 4, c = b + N * 4;
    for (let i = 0; i < N; i++) {
      const [p, q, s, col, flag] = forms[name](i), k = i * 4;
      data[a + k] = p[0]; data[a + k + 1] = p[1]; data[a + k + 2] = p[2];
      data[a + k + 3] = Math.round(col[0]) * 65536 + Math.round(col[1]) * 256 + Math.round(col[2]);
      data[b + k] = q[0]; data[b + k + 1] = q[1]; data[b + k + 2] = q[2]; data[b + k + 3] = q[3];
      data[c + k] = s[0]; data[c + k + 1] = s[1]; data[c + k + 2] = s[2]; data[c + k + 3] = flag;
    }
  });
  if (!tex) {
    tex = new THREE.DataArrayTexture(data, S, S, 3 * L);
    tex.format = THREE.RGBAFormat; tex.type = THREE.FloatType;
    tex.minFilter = tex.magFilter = THREE.NearestFilter;
  }
  tex.needsUpdate = true;
  return tex;
}

/* ---------- the tile: a bevelled box, 24 corners, 44 triangles ---------- */
function tileGeometry() {
  const pos = [], nor = [], idx = [], at = {};
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const c = [0, 0, 0], n = [0, 0, 0]; c[ax] = s; c[(ax + 1) % 3] = a; c[(ax + 2) % 3] = b; n[ax] = s;
    at[c.join() + "|" + ax] = pos.length / 3; pos.push(...c); nor.push(...n);
  }
  const V = (c, ax) => at[c.join() + "|" + ax];
  const P = i => new THREE.Vector3(pos[i * 3] + nor[i * 3] * .2, pos[i * 3 + 1] + nor[i * 3 + 1] * .2, pos[i * 3 + 2] + nor[i * 3 + 2] * .2);
  const tri = (a, b, c) => {
    const A = P(a), n = P(b).sub(A).cross(P(c).sub(A));
    n.dot(A.add(P(b)).add(P(c))) > 0 ? idx.push(a, b, c) : idx.push(a, c, b);
  };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c); };
  for (let ax = 0; ax < 3; ax++) {
    const u = (ax + 1) % 3, w = (ax + 2) % 3;
    const mk = (s, a, b) => { const c = [0, 0, 0]; c[ax] = s; c[u] = a; c[w] = b; return c; };
    for (const s of [-1, 1]) quad(V(mk(s, -1, -1), ax), V(mk(s, 1, -1), ax), V(mk(s, -1, 1), ax), V(mk(s, 1, 1), ax));
    for (const a of [-1, 1]) for (const b of [-1, 1]) quad(V(mk(-1, a, b), u), V(mk(1, a, b), u), V(mk(-1, a, b), w), V(mk(1, a, b), w));
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(V([x, y, z], 0), V([x, y, z], 1), V([x, y, z], 2));
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); g.instanceCount = N;
  return g;
}

const GLSL = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray uForms;
uniform int uA, uB;
uniform float uMix, uTime, uSwitch, uPtr, uBurst, uIntro, uHot;
uniform vec3 uRayO, uRayD, uGold;
varying vec3 vTile;
const int S = ${S};
mat3 qmat(vec4 q){vec3 a=q.xyz*2.;vec3 x=q.xxx*a,y=q.yyy*a,w=q.www*a;float zz=q.z*a.z;
  return mat3(1.-y.y-zz,x.y+w.z,x.z-w.y, x.y-w.z,1.-x.x-zz,y.z+w.x, x.z+w.y,y.z-w.x,1.-x.x-y.y);}
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 lin(float p){vec3 c=vec3(floor(p/65536.),mod(floor(p/256.),256.),mod(p,256.))/255.;return pow(c,vec3(2.2));}
vec3 silkP(float u,float v){
  float x=(u-.5)*15., t=uTime*.32;
  float a=.55+sin(u*5.2+t)*.95+sin(u*2.1-t*.6)*.5;
  float w=(v-.5)*3.7*(.72+.28*sin(u*6.+t*.8+1.));
  vec3 c=vec3(x, sin(u*6.6+t*1.1)*.95+sin(u*2.4-t*.5)*.7, cos(u*4.7-t*.8)*1.25);
  return c+vec3(sin(a*1.7)*w*.18, cos(a)*w, sin(a)*w);}
void form(int f,ivec2 tc,float id,out vec3 p,out mat3 R,out vec3 s,out vec3 c){
  vec4 a=texelFetch(uForms,ivec3(tc,f*3),0), q=texelFetch(uForms,ivec3(tc,f*3+1),0), z=texelFetch(uForms,ivec3(tc,f*3+2),0);
  p=a.xyz; R=qmat(q); s=z.xyz; c=lin(a.w); float flag=z.w;
  if(f==0){
    vec2 uv=a.xy; float e=.004; p=silkP(uv.x,uv.y);
    vec3 du=normalize(silkP(uv.x+e,uv.y)-p), dv=silkP(uv.x,uv.y+e)-p; vec3 n=normalize(cross(du,dv)); R=mat3(du,cross(n,du),n);
    p+=n*(h11(id+3.)-.5)*.05;
  } else if(f==1){
    p.y+=sin(uTime*.9+flag*1.7)*.06;
  } else if(f==2 && flag<.5){
    float x=fract(a.x+uTime*.022), X=mix(-2.9,4.8,x), loose=1.-smoothstep(-1.1,.05,X);
    float r1=h11(id+1.)-.5,r2=h11(id+2.)-.5,r3=h11(id+5.)-.5;
    X=mix(floor(X/.17+.5)*.17,X+r3,loose);
    vec3 far=vec3(X,r1*4.6+sin(uTime*.5+id)*.12,r2*4.);
    p=mix(vec3(X,a.yz),far,loose);
    float g=(r1*5.+uTime*.3)*loose; float cg=cos(g),sg=sin(g); R=mat3(cg,sg,0.,-sg,cg,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,cg,sg,0.,-sg,cg);
    s*=smoothstep(0.,.16,x)*(1.-smoothstep(.93,1.,x));
    c=mix(mix(vec3(.013,.305,.896),vec3(.783,.040,.347),clamp(a.y/2.6+.5,0.,1.)),c*.5,loose);
  } else if(f==5){
    float k=smoothstep(0.,1.,uSwitch);
    if(flag<1.5) p.x+=2.4*k; else c=mix(c,uGold,smoothstep(-.5,.5,mix(-3.2,3.2,k)-p.x)*step(.001,k));
  } else if(f==9){
    if(flag>.5){ p*=1.+.05*sin(uTime*.8+dot(normalize(p),vec3(7.,3.,5.))); }
  } else if(f==10){
    float t=fract(uTime*.95); float b=exp(-pow((t-.12)/.06,2.))+.55*exp(-pow((t-.34)/.07,2.));
    float low=smoothstep(1.,-1.2,p.y); p*=1.-b*(.02+.05*low); 
  } else if(f==11){
    float hot=1.-smoothstep(0.,.6,abs(flag-uHot)); p+=vec3(.45,.3,.1)*hot; p.y+=sin(uTime*.7+flag*.6)*.03;
  } else if(f==12){
    float w=sin(uTime*.7-length(a.xy)*1.3); p.z+=w*.05;
  }
}
vec3 oP,oN;
void tile(vec3 corner,vec3 nor){
  int i=gl_InstanceID; ivec2 tc=ivec2(i%S,i/S); float id=float(i);
  vec3 pa,pb,sa,sb,ca,cb; mat3 Ra,Rb; form(uA,tc,id,pa,Ra,sa,ca);
  float d=h11(id+17.)*.45, m=smoothstep(d,d+.55,uMix);
  vec3 p=pa,s=sa,c=ca; mat3 R=Ra;
  if(uMix>.0005){
    form(uB,tc,id,pb,Rb,sb,cb);
    float arc=sin(m*3.14159);
    vec3 sw=vec3(h11(id+21.)-.5,h11(id+22.)-.5,h11(id+23.)-.2);
    p=mix(pa,pb,m)+sw*arc*1.9; s=mix(sa,sb,m); c=mix(ca,cb,m);
    vec3 x=mix(Ra[0],Rb[0],m)+sw*arc*.8, y=mix(Ra[1],Rb[1],m)+sw.zxy*arc*.8;
    x=normalize(x); vec3 n=normalize(cross(x,y)); R=mat3(x,cross(n,x),n);
  }
  float in_=smoothstep(0.,1.,clamp(uIntro*1.7-h11(id+31.)*.7,0.,1.)); s*=in_; p+=(1.-in_)*vec3(0.,-1.2,-2.);
  vec3 rel=p-uRayO; vec3 off=rel-uRayD*dot(rel,uRayD); float dist=length(off);
  float f=exp(-dist*dist*2.6)*uPtr;
  float ring=uBurst>0.?exp(-pow(dist-uBurst*7.,2.)*3.)*(1.-smoothstep(.7,1.,uBurst)):0.;
  float g=clamp(f*1.15+ring,0.,1.);
  p+=normalize(off+1e-4)*f*.1-uRayD*(f*.6+ring*.55); c=mix(c,uGold,g);
  float r=min(min(s.x,min(s.y,s.z))*.28,.02);
  vec3 q=corner*max(s*.5-r,0.)+nor*r; if(s.x<.0005) q=vec3(0.);
  oP=p+R*q; oN=R*nor; vTile=c;
}`;

/* ---------- lights that carry the palette ---------- */
function environment(renderer, light) {
  const sc = new THREE.Scene(), add = (c, k, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  sc.background = new THREE.Color(light ? "#c9ced8" : "#0b0d14");
  add("#ffffff", light ? 5 : 9, 7, 2.4, 0, 7, 3); add("#ffffff", light ? 2.5 : 4, 1.4, 7, 7, 1, 3);
  add("#2196F3", 5, 4, 6, -8, 0, 1); add("#E5399F", 4.5, 4, 5, 7, -3, -4); add("#8B5CF6", 4, 9, 3, 0, -7, 0);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(sc, .03).texture; g.dispose(); return t;
}

/* ---------- run ---------- */
async function start() {
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFShadowMap;
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const bin = await (await fetch(new URL("tiles.bin?v=1", import.meta.url))).arrayBuffer();
  // Weekly counts behind the incident monitor, six rows of 104 weeks. The scene still stands without them.
  const weeks = document.querySelector("[data-form~=incidents]") ? await fetch(new URL("../projects/incident-monitor/counts.json", import.meta.url)).then(r => r.json()).catch(() => null) : null;
  const isLight = () => { const t = document.documentElement.dataset.theme; return t ? t === "light" : matchMedia("(prefers-color-scheme: light)").matches; };
  let light = isLight();
  const U = {
    uForms: { value: bake(bin, light, weeks) }, uA: { value: 0 }, uB: { value: 0 }, uMix: { value: 0 }, uTime: { value: 6 }, uSwitch: { value: 0 },
    uPtr: { value: 0 }, uBurst: { value: 0 }, uIntro: { value: still ? 1 : 0 }, uHot: { value: -9 },
    uRayO: { value: new THREE.Vector3(0, 0, 50) }, uRayD: { value: new THREE.Vector3(0, 0, -1) }, uGold: { value: new THREE.Color("#E8A52E") },
  };
  const patch = (sh, std) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL);
    if (std) {
      sh.vertexShader = sh.vertexShader.replace("#include <beginnormal_vertex>", "tile(position,normal); vec3 objectNormal=oN;").replace("#include <begin_vertex>", "vec3 transformed=oP;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTile; uniform float uLift;")
        .replace("#include <color_fragment>", "diffuseColor.rgb=vTile;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vTile*uLift;");
      sh.uniforms.uLift = lift;
    } else sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "tile(position,normal); vec3 transformed=oP;");
  };
  const lift = { value: 0 };
  const mat = new THREE.MeshStandardMaterial({ roughness: .36, metalness: .12 }); mat.onBeforeCompile = s => patch(s, true);
  const dep = new THREE.MeshDepthMaterial(); dep.onBeforeCompile = s => patch(s, false);
  const mesh = new THREE.Mesh(tileGeometry(), mat); mesh.customDepthMaterial = dep;
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = !small;

  const scene = new THREE.Scene(), group = new THREE.Group(); group.add(mesh); scene.add(group);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 60); cam.position.z = 13;
  const key = new THREE.DirectionalLight("#ffffff", 2.4); key.position.set(-3.5, 6, 7);
  key.castShadow = !small; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0012; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, near: 1, far: 22 });
  const rim = new THREE.DirectionalLight("#8B5CF6", 1.6); rim.position.set(5, 1, -5);
  scene.add(key, rim);
  const look = () => {
    scene.environment = environment(renderer, light); scene.environmentIntensity = light ? .85 : .75;
    lift.value = light ? .03 : .14; key.intensity = light ? 2.6 : 2.3; renderer.toneMappingExposure = light ? .95 : 1.05;
  };
  look();

  /* stops: every element with data-form is a place the tiles settle */
  const VIEW = { // turn, tilt, size, sway
    silk: [0, 0, 1, .04], define: [-.3, .16, .92, .3], enforce: [-.62, .16, .98, .1], instrument: [.2, .2, 1, .25], measure: [-.62, .42, .92, .12],
    consent: [-.42, .2, .92, .1], whole: [-.62, .42, 1, .2], core: [-.62, .42, 1, .5], levels: [-.66, .46, .8, .14], units: [0, .15, .95, 1.2],
    heart: [.35, .05, .98, .5], writing: [.12, .12, .98, .1], portrait: [-.3, .03, 1, .22], incidents: [-.5, .6, .96, .12],
  };
  const home = document.body.dataset.page === "home";
  const stops = [...document.querySelectorAll("[data-form]")].flatMap(el => el.dataset.form.split(" ").map((form, k, all) => ({ el, form, f: (k + .5) / all.length })));
  if (!stops.length) return;
  let W = 1, H = 1, wide = true;
  const place = () => {
    W = host.clientWidth; H = host.clientHeight; wide = W > 900;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    for (const s of stops) { const r = s.el.getBoundingClientRect(); s.y = home ? r.top + scrollY + r.height * s.f : 0; }
  };
  const target = () => {
    if (!home) return 0;
    const y = scrollY + innerHeight * .5; let i = 0;
    while (i < stops.length - 1 && stops[i + 1].y <= y) i++;
    if (i === stops.length - 1 || y <= stops[0].y) return i;
    const f = (y - stops[i].y) / (stops[i + 1].y - stops[i].y);
    return i + THREE.MathUtils.smoothstep(f, .26, .74);
  };
  const pose = s => {
    const v = VIEW[s.form], vh = 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360), vw = vh * cam.aspect;
    if (s.form === "silk") return { x: 0, y: wide ? vh * .06 : vh * .17, k: wide ? Math.max(1, vw / 13.2) : .62, v };
    const fit = home ? (wide ? Math.min(vh / 5.9, vw * .5 / 5.5) : Math.min(vh * .4 / 5, vw / 5.9)) : (wide ? vh / 5.3 : Math.min(vh / 5.2, vw / 5.4));
    const side = s.el.dataset.side === "left" ? -1 : 1;
    return { x: wide ? side * vw * (home ? .235 : .25) : 0, y: home && !wide ? vh * .19 : 0, k: fit * v[2], v };
  };

  let t = 0, on = false, burst = -1, time = 6, last = 0, slow = 0, frames = 0, running = true, sw = 0, hot = -9;
  const ptr = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), inv = new THREE.Matrix4();
  let amt = 0, near = false;
  const lerp = THREE.MathUtils.lerp, labels = [...document.querySelectorAll("[data-label]")].map(el => ({ el, p: el.dataset.label.split(",").map(Number) }));

  function draw(dt) {
    const want = target(); t = still || Math.abs(want - t) < .0004 ? want : lerp(t, want, 1 - Math.exp(-dt * 5.5));
    t = Math.max(0, Math.min(stops.length - 1, t));
    const i = Math.min(Math.floor(t + 1e-6), stops.length - 1), j = Math.min(i + 1, stops.length - 1), m = Math.max(0, t - i);
    const A = pose(stops[i]), B = pose(stops[j]), e = THREE.MathUtils.smoothstep(m, 0, 1);
    U.uA.value = FORMS.indexOf(stops[i].form); U.uB.value = FORMS.indexOf(stops[j].form); U.uMix.value = m;
    U.uTime.value = time; U.uSwitch.value = sw = still ? +on : lerp(sw, +on, 1 - Math.exp(-dt * 7));
    if (sw < .002) U.uSwitch.value = sw = 0;
    if (!still) U.uIntro.value = Math.min(1, U.uIntro.value + dt / 1.6);
    const wantHot = window.__hot ?? -9; hot = wantHot < 0 ? -9 : hot < 0 ? wantHot : lerp(hot, wantHot, 1 - Math.exp(-dt * 10)); U.uHot.value = hot;
    if (burst >= 0) { burst += dt / 1.7; if (burst > 1) burst = -1; } U.uBurst.value = Math.max(0, burst);
    const sway = v => v[0] + Math.sin(time * .28) * v[3];
    group.position.set(lerp(A.x, B.x, e), lerp(A.y, B.y, e), 0);
    group.scale.setScalar(lerp(A.k, B.k, e));
    group.rotation.set(lerp(A.v[1], B.v[1], e), lerp(sway(A.v), sway(B.v), e), 0);
    group.updateMatrixWorld();
    amt = lerp(amt, on && near && !still ? 1 : 0, 1 - Math.exp(-dt * 6)); U.uPtr.value = amt;
    ray.setFromCamera(ptr, cam); inv.copy(group.matrixWorld).invert();
    U.uRayO.value.copy(ray.ray.origin).applyMatrix4(inv); U.uRayD.value.copy(ray.ray.direction).transformDirection(inv);
    for (const l of labels) {
      const w = Math.max(stops[i].form === "define" ? 1 - m * 4 : 0, stops[j].form === "define" ? m * 4 - 3 : 0);
      l.el.style.opacity = w; if (w <= 0) continue;
      const p = new THREE.Vector3(...l.p).applyMatrix4(group.matrixWorld).project(cam);
      l.el.style.transform = `translate(${(p.x * .5 + .5) * W}px,${(.5 - p.y * .5) * H}px) translate(-50%,0)`;
    }
    host.dataset.stop = Math.round(t);
    renderer.render(scene, cam);
  }
  function frame(now) {
    if (!running) return;
    const raw = (now - last) / 1000, dt = Math.min(.05, Math.max(0, raw || .016)); last = now; time += dt;
    // Slow device: fewer pixels first, then no shadows.
    if (raw < .5 && ++frames > 30) { slow = slow * .95 + raw * .05; if (slow > .03 && frames > 90) { frames = 0; if (dpr > 1) { dpr = Math.max(1, dpr - .35); renderer.setPixelRatio(dpr); place(); } else if (key.castShadow) { key.castShadow = false; } } }
    draw(dt); requestAnimationFrame(frame);
  }
  const kick = () => still && requestAnimationFrame(() => draw(1));

  host.append(canvas); place(); t = target();
  new ResizeObserver(() => { place(); kick(); }).observe(home ? document.body : host);
  document.fonts?.ready.then(() => { place(); kick(); });
  addEventListener("scroll", kick, { passive: true });
  addEventListener("pointermove", e => {
    if (!on) return;                                    // off means off: nothing is read until the switch is on
    const r = host.getBoundingClientRect(); ptr.set((e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2); near = true;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => near = false);
  document.addEventListener("consentchange", e => {
    on = e.detail.on; if (on && e.detail.x != null) { const r = host.getBoundingClientRect(); ptr.set((e.detail.x - r.left) / W * 2 - 1, 1 - (e.detail.y - r.top) / H * 2); if (!still) burst = 0; } if (!on) near = false; kick();
  });
  document.addEventListener("hotchange", kick);
  const retheme = () => { if (isLight() !== light) { light = !light; bake(bin, light, weeks, U.uForms.value); look(); kick(); } };
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", retheme);
  new MutationObserver(retheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const wake = v => { if (still || v === running) return; running = v; if (v) { last = performance.now(); requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", () => wake(!document.hidden));
  if (!home) new IntersectionObserver(([e]) => wake(e.isIntersecting)).observe(host);
  if (new URLSearchParams(location.search).has("shot")) { running = false; window.__shot = (at, o = {}) => { place(); if (at != null) t = at; U.uIntro.value = 1; time = o.time ?? 8; if (o.on != null) { on = o.on; sw = +on; } if (o.ptr) { ptr.set(...o.ptr); near = true; amt = 1; } if (home && at != null) scrollTo(0, stops[Math.round(at)].y - innerHeight / 2); draw(o.dt ?? 0); }; }
  else if (still) draw(1); else { last = performance.now(); requestAnimationFrame(frame); }
  document.documentElement.classList.add("has-stage");
}
if (host) start().catch(e => { console.warn("3D scene unavailable, showing the page without it.", e); host.remove(); });
