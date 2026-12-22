/*
 * Synthetic Patient Simulator: what the stethoscope hears.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 * Every sound is made in the browser from noise and simple tones, at this patient's own pulse and breathing rate. None is a recording.
 */
(function (root) {
  "use strict";
  var ctx = null, live = null;
  function noise(ac, sec) { var b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0), i, l = 0; for (i = 0; i < d.length; i++) { l = 0.94 * l + 0.06 * (Math.random() * 2 - 1); d[i] = l * 3.4; } return b; }
  // Schedules seconds of sound on any audio context, so the checks can render it without a speaker.
  function score(ac, out, s, hr, rr, sec) {
    var t0 = ac.currentTime + 0.05, buf = noise(ac, 2), i, t;
    function gainTo(pan) { var g = ac.createGain(); if (pan != null && ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out); return g; }
    function hiss(at, dur, f, q, peak, pan) { var n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = gainTo(pan); n.buffer = buf; n.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + dur * 0.45); g.gain.linearRampToValueAtTime(0.0001, at + dur); n.connect(b); b.connect(g); n.start(at, Math.random()); n.stop(at + dur + 0.02); }
    function tone(at, dur, f, type, peak, wob) { var o = ac.createOscillator(), g = gainTo(); o.type = type; o.frequency.setValueAtTime(f, at); if (wob) o.frequency.linearRampToValueAtTime(f * wob, at + dur); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + Math.min(0.06, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(g); o.start(at); o.stop(at + dur + 0.02); }
    if (!s.heart || s.crackles || s.wheeze) {
      var T = 60 / Math.max(6, rr || 14), air = s.absent && !s.side ? 0.015 : s.quiet && !s.side ? 0.1 : s.stridor ? 0.2 : 0.42;
      for (t = t0; t < t0 + sec; t += T) {
        var inn = T * 0.4, ex = T * 0.48;
        if (s.side) { hiss(t, inn, 420, 0.7, 0.42, -0.9); hiss(t + inn, ex, 300, 0.7, 0.24, -0.9); if (!s.absent) { hiss(t, inn, 420, 0.7, 0.07, 0.9); } }     // one side answers, the other does not
        else { hiss(t, inn, 420, 0.7, air); hiss(t + inn, ex, 300, 0.7, air * 0.55); }
        if (s.crackles) for (i = 0; i < 16; i++) hiss(t + inn * (0.3 + 0.7 * Math.random()), 0.013, 700 + 700 * Math.random(), 1.2, 1.1);
        if (s.wheeze) { tone(t + inn, ex, 392, "sine", 0.09, 0.93); tone(t + inn + 0.03, ex * 0.9, 523, "sine", 0.06, 0.95); tone(t + inn, ex, 786, "sine", 0.025, 0.93); }
        if (s.stridor) { tone(t, inn, 640, "sawtooth", 0.05, 1.14); hiss(t, inn, 1300, 4, 0.7); }
      }
    }
    if (s.heart) {
      var B = 60 / Math.max(25, hr || 75), sys = Math.min(0.32, B * 0.38), k = s.muffled ? 0.26 : 1;
      for (t = t0; t < t0 + sec; t += B) {
        tone(t, 0.12, 95, "triangle", 0.6 * k, 0.6); tone(t + sys, 0.09, 130, "triangle", 0.42 * k, 0.7);
        if (s.extra) tone(t + sys + 0.13, 0.1, 75, "triangle", 0.34, 0.7);
        if (s.murmur) hiss(t + 0.05, sys - 0.03, 330, 1.6, 1.0);
        if (s.crunch) for (i = 0; i < 6; i++) hiss(t + Math.random() * sys, 0.02, 600 + 500 * Math.random(), 1.4, 1.0);
      }
    }
  }
  function stop() { if (!live) return; var l = live; live = null; clearTimeout(l.timer); try { l.out.gain.setTargetAtTime(0, ctx.currentTime, 0.04); setTimeout(function () { l.out.disconnect(); }, 250); } catch (e) { /* already gone */ } if (l.done) l.done(); }
  function play(s, hr, rr, done) {
    stop(); var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false; if (!ctx) ctx = new AC(); if (ctx.state === "suspended") ctx.resume();
    var out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); score(ctx, out, s, hr, rr, 7.5); live = { out: out, done: done, timer: setTimeout(stop, 8000) }; return true;
  }
  root.Listen = { play: play, stop: stop, score: score };
})(typeof self !== "undefined" ? self : this);
