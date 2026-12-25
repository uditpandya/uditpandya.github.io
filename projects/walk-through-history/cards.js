/* The words on the cards: nine real cards you can pick up, turn over and read.
   box = [left, top, right, bottom] of the writing, as shares of that side. turn = degrees to bring it level. */
const CARDS = [
  { pic: 'bullard', name: 'The yard', year: '1864', h: .603, missing: 'The gallery has not published a picture of this side.<br>Its record says what is written here.', marks: [
    { side: 1, words: 'Bullard Plantation / 1864', note: 'The date used here comes from this note. The picture is sometimes shown as 1863. The collector Ross J. Kelbaugh has suggested the name could mean Charles Adam Bullard’s land in Natchitoches Parish.' }] },
  { pic: 'quarters', name: 'The cabins', year: '1860', h: .478, marks: [
    { side: 0, box: [.004, .22, .056, .95], turn: 90, words: 'Plantation No 3', note: 'In pencil, up the left edge. The place has a number where its name should be.' },
    { side: 1, box: [.165, .915, .425, .995], words: 'Slave quarters', note: 'The only words that say what this is, small, on the back.' }] },
  { pic: 'church', name: 'The church', year: '1860', h: .48, marks: [
    { side: 1, box: [.004, .02, .102, .97], turn: 90, words: 'Rockville Plantation negro Church, Charleston S.C.', note: 'An owner of the card wrote this in ink and dated it January 31, 1863. That was thirty days after the Emancipation Proclamation.' },
    { side: 1, box: [.297, .32, .592, .69], words: 'Osborn & Durbec’s, 223 King Street, sign of the Big Camera', note: 'The shop label. Photographs of enslaved people at church were stock, sold over a counter in Charleston. This was number 7.' }] },
  { pic: 'street', name: 'The dealers', year: '1861', h: .494, marks: [
    { side: 0, box: [.338, .465, .478, .548], words: 'Price, Birch & Co. Dealers in Slaves', note: 'The largest words here are not on the card. They are painted on the building.' },
    { side: 1, box: [.37, .41, .63, .475], words: 'Slave Pen, Alexandria, Va.', note: 'The publisher’s title, on a sheet of “War Views” from a shop on Broadway in New York.' }] },
  { pic: 'cells', name: 'The cells', year: '1861', h: .495, marks: [
    { side: 1, box: [.37, .43, .63, .5], words: 'Slave Pen, Alexandria, Va.', note: 'The same title as the street outside. Only the number is different: 2296 there, 2299 here.' },
    { side: 1, box: [.895, .01, .998, .095], words: '$225', note: 'Pencilled in the corner, it looks like a price for the card. The picture shows a place where people were held to be sold.' }] },
  { pic: 'foller', name: 'The landing', year: '1862', h: .57, turn: 90, marks: [
    { side: 0, box: [.525, .925, .935, .998], words: 'A Group of “Contrabands.”', note: '“Contraband” means seized property. It was the Union army’s word for people who had escaped slavery and reached its lines. Below it: see the other side of this card.' },
    { side: 1, box: [.055, .12, .145, .87], turn: 90, words: '“happy and thankful if permitted to remain”', note: 'The other side. The seller tells the buyer how these people felt. Turn it back, look at their faces, then read it again.' },
    { side: 1, box: [.465, .07, .563, .945], turn: 90, words: 'A word as to prices', note: 'Thirty cents each, and the seller will not go lower. The card says more than a quarter of a century had passed since the war.' }] },
  { pic: 'smith', name: 'The oaks', year: '1863', h: .486, marks: [
    { side: 0, box: [.465, .925, .935, .998], words: 'Smith Plantation, Port Royal <s>Plantation</s> Is', note: 'In red ink. The writer put “Plantation” a second time, then crossed it out for “Island”.' },
    { side: 1, box: [.03, .13, .22, .91], turn: 90, words: 'Smith Plantation, Port Royal Isl, So Ca', note: 'A different hand on the back. Two people labelled this card. Both wrote down the place, and neither wrote down who is in it.' }] },
  { pic: 'school', name: 'The school', year: '1862', h: .486, missing: 'The Library of Congress has scanned only the front.', marks: [
    { side: 0, words: 'Nothing', note: 'There is no writing on the front of this copy. Someone captioned another copy by hand: “Freed people’s school, Beaufort, S.C., no. 1, formerly young ladies seminary.”' }] },
  { pic: 'tusk', name: 'The class', year: '1900', h: .495, marks: [
    { side: 0, box: [.53, .9, .85, .965], words: 'An Arithmetic Class, Tuskegee', note: 'The first title in the walk that names what people are doing.' },
    { side: 1, box: [.07, .2, .49, .5], words: '“it had been a criminal act”', note: 'The back remembers the law you met at the school. In the same breath it calls the people who were set free “entirely ignorant”.' },
    { side: 1, box: [.07, .495, .49, .905], words: 'Booker T. Washington', note: 'He founded Tuskegee, and he was born into slavery. On every side I could see, his is the only name of anyone who had been enslaved.' }] }
];

const $ = id => document.getElementById(id), root = $('cards'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, base = new URL('./img/', import.meta.url).href;
if (root) {
  root.innerHTML = `<div class="desk" id="desk"><div class="shadow"></div><div class="cardbody"></div><button type="button" class="over-btn">Turn it over</button></div>
    <div class="read"><p class="which"></p><div class="lines"></div></div>
    <div class="strip" role="group" aria-label="Choose a card">${CARDS.map((c, i) => `<button type="button" data-c="${i}"><span><img src="${base}${c.pic}-mini.webp" alt="" loading="lazy" width="320" height="${Math.round(320 * c.h)}"></span>${c.name}</button>`).join('')}</div>`;
  const desk = $('desk'), body = desk.querySelector('.cardbody'), shadow = desk.querySelector('.shadow'), flip = desk.querySelector('.over-btn'), which = root.querySelector('.which'), lines = root.querySelector('.lines'), strip = [...root.querySelectorAll('.strip button')];
  const W = 1200, now = { x: 0, y: 0, s: .5, rz: 0, ry: 0, tx: 0, ty: 0 }, to = { ...now };
  let card = null, mark = -1, side = 0, DW = 0, DH = 0, raf = 0, last = 0, drag = null, veils = [];

  const aim = () => {
    const H = W * card.h, m = card.marks[mark], up = side && card.turn ? card.turn : 0, fit = (w, h, k, kh) => Math.min(DW * k / w, DH * kh / h);
    if (m?.box && m.side === side) { const [a, b, c, d] = m.box, w = (c - a) * W, h = (d - b) * H, r = m.turn || 0; to.x = ((a + c) / 2 - .5) * W; to.y = ((b + d) / 2 - .5) * H; to.rz = r; to.s = Math.min(r ? fit(h, w, .84, .5) : fit(w, h, .84, .5), 1.75); }
    else { to.x = to.y = 0; to.rz = up; to.s = up ? fit(H, W, .9, .84) : fit(W, H, .86, .78); }
    veils.forEach((v, i) => { const on = m?.box && m.side === side && i === side; if (on) { const [a, b, c, d] = m.box; v.style.cssText = `left:${a * 100}%;top:${b * 100}%;width:${(c - a) * 100}%;height:${(d - b) * 100}%`; } v.classList.toggle('on', !!on); });
    flip.textContent = side ? 'Back to the front' : 'Turn it over'; wake();
  };
  const face = s => { if (s !== side) { to.ry += 180; side = s; } };
  const show = (i, m = -1) => {
    card = CARDS[i]; mark = m; side = 0; const H = W * card.h, f = `${base}${card.pic}-front.webp`, b = card.missing ? '' : `${base}${card.pic}-back.webp`;
    to.ry = now.ry = 0; Object.assign(now, { x: 0, y: 40, rz: -3 }); now.s = to.s * .9;
    body.style.cssText = `width:${W}px;height:${H}px;margin:${-H / 2}px 0 0 ${-W / 2}px`;
    body.innerHTML = [-3, -1, 1, 3].map(z => `<div class="board" style="transform:translateZ(${z}px)"></div>`).join('')
      + `<div class="face" style="-webkit-mask-image:url(${f});mask-image:url(${f})"><img src="${f}" alt="Front of the card: ${card.name}" draggable="false"><i class="veil"></i><u></u></div>`
      + (b ? `<div class="face back" style="-webkit-mask-image:url(${b});mask-image:url(${b})"><img src="${b}" alt="Back of the card: ${card.name}" draggable="false"><i class="veil"></i><u></u></div>` : `<div class="face back none"><p>${card.missing}</p><i class="veil"></i><u></u></div>`);
    veils = [...body.querySelectorAll('.veil')]; which.innerHTML = `${card.name} <span>${card.year}</span>`;
    lines.innerHTML = card.marks.map((k, j) => `<div class="line"><button type="button" data-m="${j}" aria-expanded="false"><small>${k.side ? 'On the back' : 'On the front'}</small>${k.words}</button><div class="note"><p>${k.note}</p></div></div>`).join('');
    strip.forEach((x, j) => j === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); { const x = strip[i], p = x.parentElement; if (p.scrollWidth > p.clientWidth + 4) p.scrollTo({ left: x.offsetLeft - p.clientWidth / 2 + x.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); }
    if (!card.missing) new Image().src = b; pick(m);
  };
  const pick = m => { mark = m; if (m >= 0) face(card.marks[m].side); [...lines.children].forEach((l, j) => { l.classList.toggle('on', j === m); l.firstChild.setAttribute('aria-expanded', j === m); }); aim(); };
  /* turning it by hand opens the first words on that side */
  const settle = s => { const m = card.marks.findIndex(k => k.side === s); mark = -1; pick(-1); clearTimeout(settle.t); if (m >= 0) settle.t = setTimeout(() => pick(m), 1100); };
  const turn = () => { face(side ? 0 : 1); settle(side); };

  const draw = () => {
    const c = Math.cos(now.ry * Math.PI / 180), lift = 1 - .16 * Math.abs(Math.sin(now.ry * Math.PI / 180)), s = now.s * lift;
    body.style.transform = `scale(${s.toFixed(4)}) rotateX(${now.ty.toFixed(2)}deg) rotateY(${now.tx.toFixed(2)}deg) rotateZ(${now.rz.toFixed(2)}deg) translate(${(-now.x).toFixed(1)}px, ${(-now.y).toFixed(1)}px) rotateY(${now.ry.toFixed(2)}deg)`;
    const upright = Math.abs(Math.sin(now.rz * Math.PI / 180)), w = W * s * ((1 - upright) * Math.abs(c) + upright * card.h), h = W * s * ((1 - upright) * card.h + upright); shadow.style.transform = `translate(${(-now.x * s * (1 - upright)).toFixed(0)}px, ${(-now.y * s * (1 - upright) + 26 + 40 * (1 - lift)).toFixed(0)}px) scale(${(w / 400).toFixed(3)}, ${(h / 200).toFixed(3)})`;
    const g = Math.min(.55, Math.abs(Math.sin((now.ry + now.tx) * Math.PI / 180)) * .7); body.querySelectorAll('u').forEach(u => { u.style.opacity = g.toFixed(3); });
  };
  const step = t => { const dt = Math.min(50, t - (last || t)) / 1000; last = t; let move = 0; for (const k in to) { const d = to[k] - now[k], e = still ? 1 : 1 - Math.exp(-dt * (k === 'ry' ? (drag ? 26 : 5.2) : k[0] === 't' ? 7 : 4.6)); now[k] += d * e; move += Math.abs(d) * (k === 's' ? 300 : 1); } draw(); if (move > .05 || drag) raf = requestAnimationFrame(step); else { Object.assign(now, to); draw(); raf = last = 0; } };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };

  desk.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button')) return; drag = { x: e.clientX, ry: to.ry, moved: 0, at: performance.now(), v: 0, px: e.clientX }; try { desk.setPointerCapture(e.pointerId); } catch { } });
  desk.addEventListener('pointermove', e => {
    const b = desk.getBoundingClientRect(); if (!drag) { if (e.pointerType === 'mouse') { to.tx = ((e.clientX - b.left) / b.width - .5) * 13; to.ty = (.5 - (e.clientY - b.top) / b.height) * 9; wake(); } return; }
    const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); drag.v = e.clientX - drag.px; drag.px = e.clientX;
    if (drag.moved > 5) { if (!drag.on) { drag.on = 1; clearTimeout(settle.t); veils.forEach(v => v.classList.remove('on')); mark = -1; to.x = to.y = 0; to.rz = 0; to.s = Math.min(DW * .86 / W, DH * .78 / (W * card.h)); desk.classList.add('drag'); } to.ry = drag.ry + dx / b.width * 230; wake(); }
  });
  const drop = e => { if (!drag) return; const d = drag; drag = null; desk.classList.remove('drag'); if (!d.on) { if (e.type === 'pointerup') turn(); return; } const n = Math.round((to.ry + Math.max(-70, Math.min(70, d.v * 7))) / 180); to.ry = n * 180; side = Math.abs(n % 2); settle(side); };
  desk.addEventListener('pointerup', drop); desk.addEventListener('pointercancel', drop); desk.addEventListener('pointerleave', () => { if (!drag) { to.tx = to.ty = 0; wake(); } });
  flip.addEventListener('click', turn);
  lines.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; clearTimeout(settle.t); const m = +b.dataset.m; pick(m === mark ? -1 : m); });
  root.querySelector('.strip').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { clearTimeout(settle.t); show(+b.dataset.c); settle(0); if (CARDS[+b.dataset.c].marks[0].side) settle.t = setTimeout(() => pick(0), 1100); } });
  const size = () => { DW = desk.clientWidth; DH = desk.clientHeight; if (card) aim(); }; new ResizeObserver(size).observe(desk); size();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); show(5); settle(0); } }, { rootMargin: '0px 0px -25% 0px' }).observe(desk);
  window.__cards = { show, pick, turn, CARDS, state: () => ({ mark, side, now: { ...now }, to: { ...to } }) };
}
