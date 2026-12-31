// Makes the light body that phones load: same named parts, fewer triangles. Skin keeps the most detail, because it is what you see first.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { simplifyPrimitive, weldPrimitive, meshopt, dequantize, prune, getSceneVertexCount } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'; import fs from 'fs';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [, , src, out] = process.argv, d = await io.read(src), S = { skin: [.5, .0008], skeleton: [.1, .006], muscles: [.08, .012], organs: [.16, .006], vessels: [.1, .01], nerves: [.1, .012] };
await d.transform(dequantize()); const T = {}, names = () => d.getRoot().listNodes().map(n => n.getName()).join(), n0 = names();
for (const g of d.getRoot().listScenes()[0].listChildren()) { const [ratio, error] = S[g.getName()] || [.2, .005]; g.traverse(n => { const m = n.getMesh(); if (!m) return; for (const p of m.listPrimitives()) {
  const a = p.getIndices().getCount() / 3; const old = p.getAttribute('NORMAL'); p.setAttribute('NORMAL', null); weldPrimitive(p); simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error });
  const P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray(), N = new Float32Array(P.length);
  for (let i = 0; i < I.length; i += 3) { const [x, y, z] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map(k => P[y + k] - P[x + k]), v = [0, 1, 2].map(k => P[z + k] - P[x + k]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [x, y, z]) for (let k = 0; k < 3; k++) N[q + k] += c[k]; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  p.setAttribute('NORMAL', d.createAccessor().setType('VEC3').setArray(N).setBuffer(d.getRoot().listBuffers()[0])); const t = T[g.getName()] ||= [0, 0]; t[0] += a; t[1] += p.getIndices().getCount() / 3; } }); }
await d.transform(prune({ keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8 }));
await io.write(out, d); console.log(out, fs.statSync(out).size, T, 'names kept', n0 === names());
