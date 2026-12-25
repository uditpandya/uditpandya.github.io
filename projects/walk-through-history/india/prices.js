/* What the cards say things cost, measured in the working years of the people in them. Every price and wage here is printed on a card in this walk. */
const PAY = [{ id: 'rick', who: 'the rickshaw man', year: 42, line: '$3.50 a month, card 30' }, { id: 'weaver', who: 'the weaver', year: 104, line: 'at most $2 a week, card 25' }];
const BUY = [{ what: 'a villa in Simla for one summer', cost: 500, line: '$500, the cheapest on card 30' }, { what: 'the finest Kashmir shawl', cost: 4000, line: '$4,000, card 25' }, { what: 'the jewels on one prince', cost: 100000, line: '$100,000, card 80' }, { what: 'the station in Bombay', cost: 1500000, line: '$1,500,000, card 2' }];
const root = document.getElementById('prices'), LIFE = 40, still = matchMedia('(prefers-reduced-motion: reduce)').matches; let p = 0, b = 0, raf = 0;
if (root) {
  const row = (name, list, key) => `<div class="pick" role="group" aria-label="${name}">${list.map((x, i) => `<button type="button" data-${key}="${i}">${x.who ? x.who.replace('the ', 'The ') : x.what.replace(/^./, c => c.toUpperCase())}</button>`).join('')}</div>`;
  root.innerHTML = `<div class="pay"><p>Who is paying?</p>${row('Who is paying', PAY, 'p')}<p>For what?</p>${row('For what', BUY, 'b')}</div><div class="sum" aria-live="polite"><p class="big"></p><p class="tell"></p><canvas aria-hidden="true"></canvas><p class="key"></p></div>`;
  const big = root.querySelector('.big'), tell = root.querySelector('.tell'), key = root.querySelector('.key'), cv = root.querySelector('canvas'), cx = cv.getContext('2d');
  const paint = () => {
    root.querySelectorAll('[data-p]').forEach((x, i) => x.setAttribute('aria-pressed', i === p)); root.querySelectorAll('[data-b]').forEach((x, i) => x.setAttribute('aria-pressed', i === b));
    const w = PAY[p], g = BUY[b], years = g.cost / w.year, lives = years / LIFE, one = lives < 1, n = one ? LIFE : Math.ceil(lives); big.textContent = `${years < 100 ? Math.round(years) : Math.round(years).toLocaleString('en-US')} years`;
    tell.textContent = `That is how long ${w.who} would have to work to pay for ${g.what}, if he spent nothing on food, rent or anyone else.`; key.textContent = one ? `Each mark is one year of a working life of ${LIFE} years. Gold is what it takes. (${g.line}. ${w.line}.)` : `Each mark is one whole working life of ${LIFE} years. (${g.line}. ${w.line}.)`;
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; let cell = Math.min(W / n, H, 34); if (cell < 34 || cell * n > W) { cell = 34; while (Math.floor(W / cell) * Math.floor(H / cell) < n) cell -= .25; }
    const cols = Math.max(1, Math.floor(W / cell)), t0 = performance.now(), gold = one ? years : lives; cancelAnimationFrame(raf);
    const step = t => { const k = still ? 1 : Math.min(1, (t - t0) / 1100), upto = n * (1 - (1 - k) ** 2); cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H);
      for (let i = 0; i < n && i < upto; i++) { const x = (i % cols) * cell, y = Math.floor(i / cols) * cell, bw = Math.max(1.2, cell * .34), bh = cell * .74, f = Math.max(0, Math.min(1, gold - i)); cx.fillStyle = 'rgba(243,237,226,.16)'; cx.fillRect(x, y, bw, bh); cx.fillStyle = '#E2C48D'; cx.fillRect(x, y + bh * (1 - f), bw, bh * f); }
      if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
  };
  root.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.p) p = +x.dataset.p; else b = +x.dataset.b; paint(); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); paint(); } }, { rootMargin: '0px 0px -20% 0px' }).observe(root); let lw = 0; new ResizeObserver(() => { if (cv.clientWidth !== lw) { lw = cv.clientWidth; if (big.textContent) paint(); } }).observe(cv);
}
