/* sound: everything is synthesised with the Web Audio API */
'use strict';
/* levels, set by measuring every track and effect rather than by guessing */
const MTRIM = { title: 2.87, final: 2.57, chase: 3.96, runner: 3.02, pixels: 2.71, hockey: 4.63, surf: 4.8, sat: 3.33, waltzslow: 3.57, hide: 3.66, look: 4.06, ending: 3.35, sunday: 3.36, lullaby: 2.27, tuned: 2.9, cinema: 3.98, home: 4.08, laundry: 5.35, pool: 2.91, shop: 5.29, diner: 5.5, town0: 3.25, town1: 4.09, town2: 3.3, town3: 2.84, arcade0: 2.36, arcade1: 2.43, arcade3: 2.51 };
const FTRIM = { move: 4.61, back: 1.41, type: 8.49, paper: 1.88, ghoststep: 4.82, off: 2.21, locked: 1.96, buzz: 10, glitch: 2.32, puck: 7.1, claw: 1.66, jump: 1.81, land: 7.13, coin: 1.27, push: 2.87, bump: 8.83, undo: 2.47, talk: 6.99, satvoice: 4.53, hop: 2.62, door: 1.62, zip: 5.11, page: 6.39, ping: 5.57, ticket: 1.44, nope: 1.73, ring: 2.37, pickup: 2.29, meow: 2.75, purr: 3.82, quack: 4.76, splash: 1.38, drip: 2.86, cast: 2.41, reel: 7.37, cane: 3.1, clunk: 2.35, breath: 2.29, out: 2.16, whistle: 2.38, heart: 2.14, thunder: 3.34, pour: 2.14, hurt: 1.57, clap: 4.37, swell: 1.34, warn: 1.41, lit: 1.26, award: 0.97, sting: 1.69, crash: 1.1, flashbulb: 1.35 };
const STRIM = { wood: 4.17, grass: 6.24, stone: 4.76, road: 5.53, sand: 4.99, dirt: 6.04, tile: 6.52, carpet: 5.98, water: 2.45 };
const ATRIM = { day: 4.33, dusk: 2.91, rain: 1.1, hum: 6, drips: 3.48, void: 3, water: 3.19 };
const N = n => 440 * Math.pow(2, (n - 69) / 12);
const Sound = {
  k: 1, ctx: null, track: null, name: '', heat: 0, heatTo: 0, amb: null, ambName: '',
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
    this.out = c.createGain(); this.out.connect(comp); const trim = c.createGain(); trim.gain.value = 0.82; comp.connect(trim); trim.connect(c.destination);
    this.mus = c.createGain(); this.fx = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = Math.min(18000, c.sampleRate / 2); this.mus.connect(this.lp); this.lp.connect(this.out); this.fx.connect(this.out);
    // long dark room reverb from decaying noise
    const len = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len; lp += ((Math.random() * 2 - 1) - lp) * lerp(0.6, 0.08, k); d[i] = lp * Math.pow(1 - k, 2.6); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir;
    this.revIn = c.createGain(); this.revIn.gain.value = 1; const rg = c.createGain(); rg.gain.value = 0.9; this.revIn.connect(this.rev); this.rev.connect(rg); rg.connect(this.fx);
    this.mrevIn = c.createGain(); const mrev = c.createConvolver(); mrev.buffer = ir; const mg = c.createGain(); mg.gain.value = 0.8; this.mrevIn.connect(mrev); mrev.connect(mg); mg.connect(this.mus);
    const nl = c.sampleRate * 2, nb = this.noiseBuf = c.createBuffer(1, nl, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
    // dread: two strings a semitone apart that lean in over whatever is playing as he gets closer
    this.dread = c.createGain(); this.dread.gain.value = 0; const dq = c.createBiquadFilter(); dq.type = 'lowpass'; dq.frequency.value = 1500; dq.connect(this.dread); this.dread.connect(this.out); for (const [f, ty, v] of [[311.1, 'sawtooth', 0.5], [329.6, 'sawtooth', 0.5], [77.8, 'sawtooth', 0.8], [622.3, 'triangle', 0.35]]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), la = c.createGain(); o.type = ty; o.frequency.value = f; g.gain.value = v; l.frequency.value = rnd(4.6, 6.2); la.gain.value = f * 0.006; l.connect(la); la.connect(o.frequency); o.connect(g); g.connect(dq); o.start(); l.start(); } this.beat = 0;
    this.volumes();
    if (this.name) { const n = this.name; this.name = ''; this.music(n); } if (this.ambName) { const n = this.ambName; this.ambName = ''; this.ambience(n); }
  },
  volumes() { if (!this.ctx) return; const t = this.ctx.currentTime; this.out.gain.setTargetAtTime(Settings.mute ? 0 : Settings.master, t, 0.03); this.mus.gain.setTargetAtTime(Settings.music * 0.8, t, 0.03); this.fx.gain.setTargetAtTime(Settings.sfx * 1.7, t, 0.03); },

  /* one enveloped oscillator */
  tone({ f = 440, to = 0, type = 'square', d = 0.1, v = 0.15, at = 0, a = 0.003, rev = 0, pan = 0, bus = null, det = 0, lp = 0 }) {
    const c = this.ctx; if (!c) return; const t = Math.max(c.currentTime, bus ? at : c.currentTime + at); if (!bus) v *= 1.7 * this.k;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(1, f), t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + d); o.detune.value = det;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0.0001, t + a, Math.max(0.006, (d - a) / 3.2));
    let n = o; if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; n.connect(q); n = q; }
    n.connect(g); let last = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; }
    last.connect(bus || this.fx); if (rev) { const r = c.createGain(); r.gain.value = rev; last.connect(r); r.connect(bus ? this.mrevIn : this.revIn); }
    o.start(t); o.stop(t + d * 1.7 + 0.05);
  },
  /* one filtered noise burst */
  hiss({ d = 0.1, v = 0.15, f = 1200, to = 0, q = 1, type = 'bandpass', at = 0, a = 0.002, rev = 0, pan = 0, bus = null }) {
    const c = this.ctx; if (!c) return; const t = Math.max(c.currentTime, bus ? at : c.currentTime + at);
    if (type === 'bandpass') v *= clamp(0.62 / Math.sqrt(1.57 * f / q / (c.sampleRate / 2)), 1, 5); if (!bus) v *= 1.5 * this.k; // narrow bands of noise need make-up gain
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0.0001, t + a, Math.max(0.006, (d - a) / 3.2));
    s.connect(b); b.connect(g); let last = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; }
    last.connect(bus || this.fx); if (rev) { const r = c.createGain(); r.gain.value = rev; last.connect(r); r.connect(bus ? this.mrevIn : this.revIn); }
    s.start(t, Math.random()); s.stop(t + d * 1.7 + 0.05);
  },

  /* ---- named effects ---- */
  play(n, p) { if (!this.ctx || !SFX[n]) return; this.k = n === 'step' ? STRIM[(p || ['wood'])[0]] || 4 : n === 'landing' ? (STRIM[p] || 4) * 0.6 : FTRIM[n] || 1; SFX[n](this, p); this.k = 1; },

  /* ---- music ---- */
  music(name) {
    if (name === this.name) return; this.name = name; const c = this.ctx; if (!c) return;
    if (this.track) { const old = this.track; old.g.gain.cancelScheduledValues(c.currentTime); old.g.gain.setTargetAtTime(0, c.currentTime, name === 'none' ? 0.08 : 0.35); setTimeout(() => { old.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); try { old.g.disconnect(); } catch (e) {} }, 2200); }
    this.track = null; const def = MUSIC[name]; if (!def) return;
    const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime((def.gain || 1) * (MTRIM[name] || 1), c.currentTime, def.fade || 0.6); g.connect(this.mus);
    this.track = { def, g, nodes: [], step: 0, next: c.currentTime + 0.12, rate: 1, warp: 0 };
    if (def.start) def.start(this, this.track);
  },
  /* pausing and close doors both muffle the music */
  muffle(on) { if (this.ctx && this._muf !== on) { this._muf = on; this.lp.frequency.setTargetAtTime(on ? 520 : 18000, this.ctx.currentTime, 0.12); } },
  /* looping bed of weather or room tone under the music */
  ambience(n) { if (n === this.ambName) return; this.ambName = n; const c = this.ctx; if (!c) return; if (this.amb) { const o = this.amb; o.g.gain.setTargetAtTime(0, c.currentTime, 0.5); setTimeout(() => o.nodes.forEach(q => { try { q.stop(); } catch (e) {} }), 2600); } this.amb = null; const D = AMB[n]; if (!D) return; const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(ATRIM[n] || 1, c.currentTime, 0.8); g.connect(this.fx); this.amb = { g, nodes: [], next: 0, D }; if (D.start) D.start(this, this.amb); },
  /* keep the sequencer about 150 ms ahead of the clock */
  tick() {
    const c = this.ctx, k = this.track; this.heat = lerp(this.heat, this.heatTo, 0.04); if (c && this.amb && this.amb.D.tick && c.currentTime > this.amb.next) { this.amb.next = c.currentTime + this.amb.D.tick(this) ; }
    if (c && this.dread) { const h = this.heat, now = c.currentTime; this.dread.gain.setTargetAtTime(this.name === 'none' ? 0 : h * h * 0.12 * Settings.music, now, 0.15); if (h > 0.4 && now > this.beat) { this.beat = now + lerp(1.05, 0.46, (h - 0.4) / 0.6); this.play('heart'); } }
    if (!c || !k || !k.def.step) return; k.rate = k.def.rush ? 1 + this.heat * k.def.rush : k.rate;
    if (k.next < c.currentTime - 0.5) k.next = c.currentTime + 0.05;
    let guard = 0;
    while (k.next < c.currentTime + 0.15 && guard++ < 24) { k.def.step(this, k, k.step, k.next); k.step++; k.next += 60 / (k.def.bpm * k.rate) / 4; }
  },
  drone(k, f, type, v, lp, lfoRate, lfoAmt, det = 0) {
    const c = this.ctx, o = c.createOscillator(), q = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), la = c.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = det; q.type = 'lowpass'; q.frequency.value = lp; g.gain.value = v; l.frequency.value = lfoRate; la.gain.value = lfoAmt; l.connect(la); la.connect(q.frequency);
    o.connect(q); q.connect(g); g.connect(k.g); o.start(); l.start(); k.nodes.push(o, l); return o;
  },
  air(k, f, q, v) { const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; s.connect(b); b.connect(g); g.connect(k.g); s.start(); k.nodes.push(s); }
};

const SFX = {
  move: s => s.tone({ f: 520, d: 0.035, v: 0.06 }),
  ok: s => { s.tone({ f: 392, d: 0.06, v: 0.09 }); s.tone({ f: 784, d: 0.12, v: 0.09, at: 0.05 }); },
  back: s => { s.tone({ f: 392, d: 0.06, v: 0.08 }); s.tone({ f: 262, d: 0.1, v: 0.08, at: 0.05 }); },
  ghoststep: (s, pan) => { s.hiss({ f: 260, q: 1.5, d: 0.09, v: 0.16, rev: 0.7, pan }); s.tone({ type: 'sine', f: 70, to: 42, d: 0.1, v: 0.18, pan }); },
  type: s => s.hiss({ f: 2600, q: 3, d: 0.02, v: 0.05 }),
  paper: s => { s.hiss({ f: 3200, to: 1500, q: 0.8, d: 0.16, v: 0.10 }); s.hiss({ f: 2000, to: 4200, q: 0.8, d: 0.12, v: 0.08, at: 0.12 }); },
  note: s => [523, 622, 784].forEach((f, i) => s.tone({ f, type: 'triangle', d: 0.35, v: 0.07, at: 0.08 + i * 0.09, rev: 0.6 })),
  boot: s => { s.tone({ f: 60, to: 900, type: 'sawtooth', d: 0.25, v: 0.05, lp: 1400 }); s.hiss({ f: 6000, q: 0.5, d: 0.35, v: 0.05 }); s.tone({ f: 988, d: 0.09, v: 0.06, at: 0.22 }); s.tone({ f: 1319, d: 0.25, v: 0.06, at: 0.31 }); },
  off: s => { s.tone({ f: 700, to: 40, type: 'sawtooth', d: 0.3, v: 0.07, lp: 1600 }); s.hiss({ f: 2000, to: 200, d: 0.25, v: 0.07 }); },
  locked: s => { [0, 0.11].forEach(at => { s.tone({ f: 95, to: 60, d: 0.08, v: 0.2, at, type: 'triangle' }); s.hiss({ f: 900, d: 0.05, v: 0.12, at, rev: 0.4 }); }); },
  lamp: s => { s.hiss({ f: 1600, d: 0.05, v: 0.2, rev: 0.5 }); s.tone({ f: 110, type: 'triangle', d: 0.7, v: 0.16, rev: 0.6 }); s.tone({ f: 659, type: 'sine', d: 1.1, v: 0.08, at: 0.04, rev: 0.7 }); },
  powerdown: s => { s.tone({ f: 220, to: 20, type: 'sawtooth', d: 1.6, v: 0.2, lp: 900, rev: 0.5 }); s.hiss({ f: 900, to: 80, d: 1.4, v: 0.14 }); },
  buzz: s => { s.tone({ f: 120, type: 'sawtooth', d: 0.07, v: 0.022, lp: 1500 }); s.hiss({ f: 5200, q: 4, d: 0.05, v: 0.018 }); },
  glitch: (s, p = 1) => { for (let i = 0; i < 6 * p; i++) s.tone({ f: rnd(60, 2400), type: pick(['square', 'sawtooth']), d: rnd(0.02, 0.06), v: 0.055, at: i * 0.035, pan: rnd(-0.7, 0.7) }); s.hiss({ f: rnd(800, 4000), q: 0.6, d: 0.2 * p, v: 0.09 }); },
  swell: s => { s.tone({ f: 41, type: 'sawtooth', d: 3, a: 1.6, v: 0.13, lp: 170, rev: 0.4 }); s.tone({ f: 43.6, type: 'sawtooth', d: 3, a: 1.6, v: 0.11, lp: 170 }); s.tone({ f: 1244, type: 'sine', d: 2.6, a: 1.8, v: 0.014, rev: 0.8 }); },
  sting: s => { [98, 104, 147, 155.5, 233].forEach((f, i) => s.tone({ f, type: 'sawtooth', d: 1.8, v: 0.065, lp: 1300, det: i * 7, rev: 0.6 })); s.hiss({ f: 300, d: 0.5, v: 0.16, rev: 0.6 }); },
  word: (s, i) => { s.tone({ f: [196, 185, 174.6, 164.8, 155.5, 146.8, 98][i], type: 'square', d: 0.5, v: 0.09, lp: 1500, rev: 0.7 }); s.tone({ f: 49, type: 'triangle', d: 0.4, v: 0.22 }); },
  scream: s => {
    for (let i = 0; i < 9; i++) s.tone({ f: rnd(500, 1700), to: rnd(180, 420), type: 'sawtooth', d: 0.95, v: 0.10, a: 0.002, rev: 0.3 });
    s.hiss({ f: 2400, to: 700, q: 0.5, d: 0.95, v: 0.5 }); s.tone({ f: 62, to: 30, type: 'sawtooth', d: 1, v: 0.35, lp: 400 }); s.tone({ f: 1870, to: 1320, type: 'square', d: 0.8, v: 0.07 });
  },
  puck: (s, pan) => { s.tone({ f: 780, to: 520, type: 'triangle', d: 0.05, v: 0.09, pan, rev: 0.5 }); s.hiss({ f: 1800, d: 0.03, v: 0.06, pan }); },
  claw: s => { for (let i = 0; i < 7; i++) s.tone({ f: 180 + (i % 2) * 30, type: 'sawtooth', d: 0.07, v: 0.035, at: i * 0.09, lp: 900 }); s.hiss({ f: 700, d: 0.1, v: 0.12, at: 0.66 }); },
  flashbulb: s => { s.hiss({ f: 5000, to: 900, q: 0.4, d: 0.35, v: 0.2 }); s.tone({ f: 2400, to: 3800, type: 'sine', d: 0.9, v: 0.02, at: 0.1 }); },
  /* runner */
  jump: s => s.tone({ f: 260, to: 620, d: 0.13, v: 0.09 }),
  land: s => s.hiss({ f: 420, d: 0.05, v: 0.08 }),
  coin: s => { s.tone({ f: 988, d: 0.05, v: 0.07 }); s.tone({ f: 1319, d: 0.18, v: 0.07, at: 0.05 }); },
  crash: s => { s.hiss({ f: 1400, to: 90, q: 0.5, d: 0.6, v: 0.36 }); s.tone({ f: 320, to: 28, type: 'sawtooth', d: 0.65, v: 0.2 }); },
  warn: s => [0, 0.14, 0.28].forEach(at => s.tone({ f: 740, to: 700, d: 0.09, v: 0.07, at })),
  goal: s => [392, 523, 659, 784, 1047].forEach((f, i) => s.tone({ f, d: 0.22, v: 0.07, at: i * 0.075, rev: 0.4 })),
  /* pixels */
  push: s => { s.hiss({ f: 260, to: 420, q: 1.5, d: 0.11, v: 0.13 }); s.tone({ f: 82, to: 66, type: 'triangle', d: 0.1, v: 0.12 }); },
  lit: s => { s.tone({ f: 880, type: 'triangle', d: 0.35, v: 0.09, rev: 0.6 }); s.tone({ f: 1320, type: 'triangle', d: 0.4, v: 0.06, at: 0.05, rev: 0.6 }); },
  bump: s => s.tone({ f: 85, to: 60, type: 'triangle', d: 0.06, v: 0.12 }),
  undo: s => s.tone({ f: 420, to: 250, type: 'triangle', d: 0.09, v: 0.1 }),
  solve: s => [523, 659, 784, 988, 1175].forEach((f, i) => s.tone({ f, type: 'triangle', d: 0.7, v: 0.075, at: i * 0.1, rev: 0.7 })),
  talk: (s, f) => s.tone({ f: f * rnd(0.93, 1.08), type: 'triangle', d: 0.05, v: 0.11, lp: 1500 }),
  /* his voice: a jolly baritone played on something that is not a throat */
  satvoice: s => { const f = pick([98, 110, 123, 131, 147]); s.tone({ f, to: f * 0.86, type: 'sawtooth', d: 0.1, v: 0.07, lp: 700, rev: 0.3 }); s.tone({ f: f * 2.02, to: f * 2.3, type: 'triangle', d: 0.09, v: 0.06, rev: 0.5 }); },
  step: (s, p) => { const [m, run] = p || ['wood'], v = (run ? 1.35 : 1) * rnd(0.85, 1.1), n = rnd(0.92, 1.08);
    if (m === 'grass') { s.hiss({ f: 2600 * n, to: 1300, q: 0.7, d: 0.08, v: 0.05 * v }); s.hiss({ f: 500 * n, q: 1, d: 0.05, v: 0.05 * v }); } else if (m === 'dirt' || m === 'sand') { s.hiss({ f: 1100 * n, to: 600, q: 0.7, d: 0.09, v: 0.07 * v }); } else if (m === 'water') { s.hiss({ f: 900 * n, to: 2400, q: 1.4, d: 0.14, v: 0.10 * v, rev: 0.2 }); s.tone({ f: 330 * n, to: 620, type: 'sine', d: 0.08, v: 0.05 * v }); } else if (m === 'carpet') { s.hiss({ f: 260 * n, q: 1, d: 0.06, v: 0.08 * v }); } else if (m === 'tile') { s.tone({ f: 900 * n, to: 500, type: 'triangle', d: 0.03, v: 0.06 * v, rev: 0.5 }); s.hiss({ f: 2100 * n, q: 2, d: 0.03, v: 0.06 * v, rev: 0.4 }); } else if (m === 'stone' || m === 'road') { s.hiss({ f: 1500 * n, q: 1.2, d: 0.04, v: 0.07 * v }); s.tone({ f: 170 * n, to: 90, type: 'sine', d: 0.05, v: 0.12 * v }); } else { s.tone({ f: 150 * n, to: 78, type: 'triangle', d: 0.07, v: 0.15 * v, rev: 0.1 }); s.hiss({ f: 700 * n, q: 1.4, d: 0.03, v: 0.05 * v }); } },
  hop: s => { s.tone({ f: 210, to: 460, type: 'triangle', d: 0.12, v: 0.09 }); s.hiss({ f: 900, to: 1700, q: 0.8, d: 0.09, v: 0.04 }); },
  landing: (s, m) => { SFX.step(s, [m, true]); s.tone({ f: 120, to: 52, type: 'sine', d: 0.11, v: 0.24 }); },
  door: s => { s.tone({ f: 340, to: 280, type: 'sawtooth', d: 0.16, v: 0.016, lp: 900 }); s.hiss({ f: 380, to: 700, q: 3, d: 0.22, v: 0.06, a: 0.03 }); s.tone({ f: 120, to: 60, type: 'triangle', d: 0.12, v: 0.22, at: 0.24, rev: 0.4 }); },
  bigdoor: s => { s.hiss({ f: 220, to: 480, q: 2, d: 1.1, v: 0.14, a: 0.1, rev: 0.6 }); s.tone({ f: 48, to: 34, type: 'sawtooth', d: 1.2, v: 0.14, a: 0.1, lp: 260 }); s.tone({ f: 70, to: 40, type: 'triangle', d: 0.3, v: 0.3, at: 1.05, rev: 0.8 }); },
  bell: s => { [1568, 2093].forEach((f, i) => s.tone({ f, type: 'sine', d: 0.7, v: 0.06, at: i * 0.09, rev: 0.6 })); },
  toll: s => { for (const [m, v] of [[1, 0.16], [2.02, 0.09], [2.98, 0.05], [4.1, 0.03]]) s.tone({ f: 98 * m, type: 'sine', d: 3.4 / m + 0.6, v, rev: 0.9 }); s.hiss({ f: 600, d: 0.08, v: 0.08 }); },
  zip: s => { s.hiss({ f: 1200, to: 4200, q: 2, d: 0.14, v: 0.05 }); }, page: s => s.hiss({ f: 2600, to: 1400, q: 0.8, d: 0.09, v: 0.06 }),
  ping: (s, n) => { s.tone({ f: 620 + n * 130, type: 'sine', d: 0.07, v: 0.03 + n * 0.006 }); if (n > 3) s.tone({ f: 1480, type: 'sine', d: 0.06, v: 0.035, at: 0.08 }); },
  ticket: s => { s.tone({ f: 1175, type: 'triangle', d: 0.07, v: 0.08 }); s.tone({ f: 1568, type: 'triangle', d: 0.16, v: 0.08, at: 0.06, rev: 0.2 }); }, till: s => { s.hiss({ f: 3000, q: 1, d: 0.05, v: 0.08 }); s.tone({ f: 1319, type: 'square', d: 0.09, v: 0.05, at: 0.05 }); s.tone({ f: 1760, type: 'square', d: 0.25, v: 0.05, at: 0.13, rev: 0.3 }); },
  nope: s => { s.tone({ f: 180, type: 'square', d: 0.1, v: 0.06 }); s.tone({ f: 150, type: 'square', d: 0.16, v: 0.06, at: 0.1 }); }, award: s => [784, 988, 1175, 1568].forEach((f, i) => s.tone({ f, type: 'triangle', d: 0.5, v: 0.07, at: i * 0.08, rev: 0.5 })), plan: s => [523, 659, 784, 1047, 1319].forEach((f, i) => s.tone({ f, type: 'sine', d: 1.5, v: 0.08, at: i * 0.16, rev: 0.9 })),
  ring: s => { for (let i = 0; i < 12; i++) s.tone({ f: i % 2 ? 1046 : 1318, type: 'square', d: 0.045, v: 0.035, at: i * 0.045, rev: 0.3 }); }, pickup: s => { s.hiss({ f: 1500, d: 0.04, v: 0.1 }); s.tone({ f: 420, type: 'sine', d: 0.5, v: 0.02, at: 0.1 }); },
  meow: s => { s.tone({ f: 620, to: 880, type: 'sawtooth', d: 0.14, v: 0.035, a: 0.03, lp: 2200 }); s.tone({ f: 880, to: 480, type: 'sawtooth', d: 0.26, v: 0.035, at: 0.13, lp: 1800 }); }, purr: s => { for (let i = 0; i < 16; i++) s.tone({ f: 48, type: 'sawtooth', d: 0.03, v: 0.09, at: i * 0.05, lp: 240 }); }, quack: s => { s.tone({ f: 520, to: 340, type: 'sawtooth', d: 0.1, v: 0.06, lp: 1500 }); },
  splash: s => { s.hiss({ f: 700, to: 2600, q: 0.7, d: 0.4, v: 0.18, rev: 0.4 }); s.tone({ f: 260, to: 90, type: 'sine', d: 0.2, v: 0.12 }); }, drip: s => s.tone({ f: rnd(900, 1500), to: rnd(1800, 2600), type: 'sine', d: 0.06, v: 0.05, rev: 1 }), cast: s => s.hiss({ f: 900, to: 3800, q: 1.5, d: 0.3, v: 0.07 }), reel: s => s.hiss({ f: 3000, q: 4, d: 0.02, v: 0.09 }), bite: s => { s.tone({ f: 700, to: 300, type: 'sine', d: 0.12, v: 0.16 }); s.tone({ f: 700, to: 300, type: 'sine', d: 0.12, v: 0.16, at: 0.16 }); },
  cane: s => { s.tone({ f: 190, to: 110, type: 'triangle', d: 0.09, v: 0.3, rev: 0.9 }); s.hiss({ f: 1800, q: 2, d: 0.03, v: 0.14, rev: 0.8 }); }, clunk: s => { s.tone({ f: 80, to: 40, type: 'triangle', d: 0.25, v: 0.35, rev: 0.7 }); s.hiss({ f: 1200, d: 0.05, v: 0.16, rev: 0.6 }); }, breath: s => s.hiss({ f: 700, to: 1200, q: 1, d: 0.7, v: 0.05, a: 0.25 }), out: s => s.hiss({ f: 1200, to: 500, q: 1, d: 0.6, v: 0.06, a: 0.1 }), whistle: s => { s.tone({ f: 2300, type: 'square', d: 0.35, v: 0.035, a: 0.01, rev: 0.5 }); s.tone({ f: 2360, type: 'square', d: 0.35, v: 0.03, a: 0.01 }); }, knock: s => [0, 0.17, 0.34].forEach(at => s.tone({ f: 170, to: 90, type: 'triangle', d: 0.07, v: 0.3, at, rev: 0.5 })),
  heart: s => { s.tone({ f: 58, to: 36, type: 'sine', d: 0.16, v: 0.34 }); s.tone({ f: 52, to: 32, type: 'sine', d: 0.2, v: 0.24, at: 0.22 }); }, thunder: s => { s.hiss({ f: 160, to: 60, q: 0.4, d: 2.4, v: 0.3, a: 0.05, rev: 0.6, type: 'lowpass' }); s.hiss({ f: 900, to: 200, q: 0.4, d: 0.4, v: 0.1 }); }, pour: s => { for (let i = 0; i < 9; i++) s.tone({ f: 300 + i * 50, to: 380 + i * 60, type: 'sine', d: 0.09, v: 0.03, at: i * 0.07 }); s.hiss({ f: 1800, to: 3000, q: 2, d: 0.65, v: 0.05 }); }, hurt: s => { s.tone({ f: 300, to: 80, type: 'sawtooth', d: 0.3, v: 0.16, lp: 1400 }); s.hiss({ f: 1200, to: 200, d: 0.25, v: 0.16 }); }, jingle: s => [76, 79, 84, 83, 79, 81, 77, 76].forEach((n, i) => s.tone({ f: N(n), type: 'triangle', d: 0.4, v: 0.07, at: i * 0.16, rev: 0.6 })), clap: s => { for (let i = 0; i < 50; i++) s.hiss({ f: rnd(1100, 2400), q: 1.6, d: 0.025, v: 0.05, at: rnd(0, 2.2), pan: rnd(-0.9, 0.9), rev: 0.2 }); }
};
