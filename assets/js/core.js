/* THE LAST PLAYER  /  made by ANAS
   core: constants, helpers, settings, save data */
'use strict';
let W = 480, H = 270;                       // the world is 480x270; the arcade machines switch to 384x216
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = irnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v); }
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }

let T = 0;                                  // global clock, never pauses

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const reduceMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const Settings = Object.assign({ master: 0.8, music: 0.7, sfx: 0.8, mute: false, crt: true, shake: true, calm: reduceMotion, text: 1 }, store.get('tlp2.settings', {}));
const saveSettings = () => store.set('tlp2.settings', Settings);

const freshRun = () => ({
  v: 2, act: 0, intro: false, area: 'arcade', x: 300, y: 330, time: 0, tickets: 0, earned: 0,
  runner: false, pixels: false, look: false, pxLevel: 0, notes: [], seen: {}, asked: [], items: [], hats: [], hat: '', jacket: 0,
  plans: [], q: {}, photos: [], reels: [], plush: [], fish: {}, milo: 0, met: [], enc: {}, tele: 0, weather: '', helped: 0, falls: 0, caught: 0, scared: false, idled: false, loops: 0, tunes: 0
});
let Run = freshRun();
const Meta = Object.assign({ best: 0, bestLook: 0, medals: {}, endings: [], ach: [], hockey: 0 }, store.get('tlp2.meta', {}));
const saveRun = () => store.set('tlp2.run', Run);
const saveMeta = () => store.set('tlp2.meta', Meta);
const loadRun = () => { const r = store.get('tlp2.run', null); return r && r.v === 2 && r.intro ? Object.assign(freshRun(), r) : null; };
const lamps = () => (Run.runner ? 1 : 0) + (Run.pixels ? 1 : 0) + (Run.look ? 1 : 0);
const has = i => Run.items.includes(i);
const once = k => { if (Run.seen[k]) return false; Run.seen[k] = 1; return true; };

/* scripted moments: yield seconds, or a function to wait on */
class Script {
  constructor(gen) { this.g = gen; this.w = 0; this.fn = null; this.done = false; this.step(); }
  step() { const r = this.g.next(); if (r.done) { this.done = true; return; } if (typeof r.value === 'function') this.fn = r.value; else this.w = r.value || 0; }
  update(dt) { if (this.done) return; if (this.fn) { if (this.fn(dt)) { this.fn = null; this.step(); } return; } this.w -= dt; if (this.w <= 0) this.step(); }
}
function* tween(d, f) { let t = 0; f(0); yield dt => { t = Math.min(1, t + dt / d); f(t); return t >= 1; }; }

/* colour: ramps lean violet in the dark and warm in the light, so everything shares one palette */
const hex2 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const toHex = (r, g, b) => '#' + ((1 << 24) + (clamp(Math.round(r), 0, 255) << 16) + (clamp(Math.round(g), 0, 255) << 8) + clamp(Math.round(b), 0, 255)).toString(16).slice(1);
const mix = (a, b, t) => { const p = hex2(a), q = hex2(b); return toHex(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)); };
const rampCache = new Map();
/* five steps: [deep, dark, base, light, glint] */
function ramp(h) { let r = rampCache.get(h); if (!r) rampCache.set(h, r = [mix(mix(h, '#2a1140', 0.62), '#000000', 0.12), mix(h, '#3a1c52', 0.34), h, mix(h, '#ffe9bd', 0.3), mix(h, '#fff6de', 0.62)]); return r; }
