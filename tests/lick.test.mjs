// The "Can I lick it?" data: all 118 elements, in order, each with a place in the table and an answer.
import t from 'node:test'; import a from 'node:assert';
import { ELEMENTS, TIERS, ORDER, ROWS, EDITS, elements, radioactive } from '../projects/can-i-lick-it/elements.js';
const E = elements(), by = Object.fromEntries(E.map(e => [e.sym, e])), list = s => s.split(' ');
t('118 elements, numbered in order, no symbol or name twice', () => { a.equal(E.length, 118); E.forEach((e, i) => a.equal(e.n, i + 1)); a.equal(new Set(E.map(e => e.sym)).size, 118); a.equal(new Set(E.map(e => e.name)).size, 118); });
t('every element has one cell in the table, and every cell is an element', () => { const cells = ROWS.flat().filter(s => !['.', '*', '**'].includes(s)); a.equal(cells.length, 118); a.deepEqual([...cells].sort(), E.map(e => e.sym).sort()); ROWS.forEach(r => a.equal(r.length, 18)); });
t('the answers match the chart this page was drawn from', () => {
  const want = { maybe: list('Se Pb Hg'), dont: list('Li Be Sr Cd Te Ba Os P U Th'), dead: list('F Cl Na K As Br Rb Tc Sb Cs Tl Po At Rn Fr Ra Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og Pm Ac Pa Np Pu Am Cm Bk Cf Es Fm Md No Lr') };
  for (const e of E) a.equal(e.tier, Object.keys(want).find(k => want[k].includes(e.sym)) || 'yes', e.sym);
  a.deepEqual(ORDER.map(k => E.filter(e => e.tier === k).length), [60, 3, 10, 45]);
});
t('states at room temperature: eleven gases, two liquids', () => { a.deepEqual(E.filter(e => e.phase === 'g').map(e => e.sym), list('H He N O F Ne Cl Ar Kr Xe Rn')); a.deepEqual(E.filter(e => e.phase === 'l').map(e => e.sym), list('Br Hg')); });
t('periods fill their rings: 2, 8, 8, 18, 18, 32, 32', () => { a.deepEqual([0, 1, 2, 3, 4, 5, 6].map(p => E.filter(e => e.period === p).length), [2, 8, 8, 18, 18, 32, 32]); E.forEach(e => a.ok(e.k >= 0 && e.k < e.len)); });
t('nothing radioactive is called safe except by the chart\'s own edits', () => { for (const e of E) if (radioactive(e.n)) a.ok(e.tier === 'dead' || ['U', 'Th'].includes(e.sym), e.sym); a.ok(!radioactive(83) && radioactive(43) && radioactive(61)); });
t('each answer has a reason, a known tier and no em dash', () => { for (const [, sym, , tier, phase, why] of ELEMENTS) { a.ok(TIERS[tier], sym); a.ok('slg'.includes(phase)); a.ok(why.length > 20 && why.length < 110 && /[.]$/.test(why) && !/[\u2014\u2013]/.test(why), sym); } });
t('the four edits name real elements and agree with their rows', () => { a.deepEqual(Object.keys(EDITS).sort(), ['Hg', 'Na', 'P', 'Th', 'U']); a.equal(by.Hg.tier, 'maybe'); a.equal(by.U.tier, 'dont'); a.equal(by.Th.tier, 'dont'); a.equal(by.P.tier, 'dont'); a.equal(by.Na.tier, by.K.tier); });
