// Plays the record from wherever the needle is, at whatever speed the disc is turning, forward or back.
registerProcessor('needle', class extends AudioWorkletProcessor {
  constructor() { super(); this.a = null; this.b = null; this.f = 1; this.pos = 0; this.v = 0; this.to = 0; this.soft = .0004; this.hand = null; this.vol = 1; this.volTo = 1; this.n = 0; this.port.onmessage = ({ data: d }) => { if (d.loop) { this.b = this.a; this.a = d.loop; this.f = 0; } if (d.pos != null) this.pos = d.pos; if (d.go != null) { this.to = d.go; this.hand = null; this.soft = d.soft ?? .0004; } if (d.hand != null) this.hand = d.hand; if (d.vol != null) this.volTo = d.vol; }; }
  process(_, [out]) {
    const l = out[0], r = out[1] || out[0], A = this.a; if (!A) return true; const n = A[0].length, k = 44100 / sampleRate, at = (c, p) => { const w = ((p % n) + n) % n, i = Math.floor(w), t = w - i; return c[i] * (1 - t) + c[(i + 1) % n] * t; };
    for (let i = 0; i < l.length; i++) {
      if (this.hand != null) { const want = Math.max(-9, Math.min(9, (this.hand - this.pos) / 900)); this.v += (want - this.v) * .02; } else this.v += (this.to - this.v) * this.soft;
      this.pos += this.v * k; this.vol += (this.volTo - this.vol) * .002; const g = this.vol * Math.min(1, Math.abs(this.v) * 6); let x = at(A[0], this.pos), y = at(A[1], this.pos); if (this.f < 1 && this.b) { this.f = Math.min(1, this.f + 1 / 400); x = x * this.f + at(this.b[0], this.pos) * (1 - this.f); y = y * this.f + at(this.b[1], this.pos) * (1 - this.f); } else this.f = 1; l[i] = x * g; r[i] = y * g;
    }
    if (++this.n % 6 === 0) this.port.postMessage([this.pos, this.v]); return true;
  }
});
