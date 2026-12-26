/* kit: pixel drawing tools and materials */
'use strict';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); }
function ell(g, cx, cy, rx, ry, c) { g.fillStyle = c; ry = Math.max(0, Math.round(ry)); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); if (w > 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
function limb(g, pts, w, c) { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [p, q] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(p - a, q - b))); for (let j = 0; j <= n; j++) { const x = lerp(a, p, j / n), y = lerp(b, q, j / n); if (w <= 2) R(g, Math.round(x - w / 2), Math.round(y - w / 2), w, w, c); else ell(g, x, y, w / 2, w / 2, c); } } }
function sprite(rows, pal) { const h = rows.length, w = Math.max(...rows.map(r => r.length)), [c, x] = mk(w, h); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = p; x.fillRect(i, j, 1, 1); } } }); return c; }
function flip(c) { const [d, x] = mk(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return d; }
/* one-pixel dark contour around a sprite, coloured rather than black */
function outline(c, col = '#1d1226') { const [d, x] = mk(c.width + 2, c.height + 2), s = tinted(c, col); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(s, a, b); x.drawImage(c, 1, 1); return d; }
function make(w, h, f) { const [c, g] = mk(w, h); f(g, w, h); return c; }

const DITHER = Array.from({ length: 17 }, (_, l) => make(4, 4, x => { x.fillStyle = '#000'; for (let i = 0; i < 16; i++) if (BAYER[i] < l) x.fillRect(i % 4, i >> 2, 1, 1); }));
function dissolve(g, a) { const l = Math.round(clamp(a, 0, 1) * 16); if (!l) return; g.fillStyle = g.createPattern(DITHER[l], 'repeat'); g.fillRect(0, 0, W, H); }
/* checker shading: 0 none .. 3 heavy */
function shade(g, x, y, w, h, c, d = 2) { g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = (j % 2) * (d < 3 ? 1 : 0); i < w; i += d === 1 ? 4 : d === 2 ? 2 : 1) g.fillRect(x + i, y + j, 1, 1); }

const lightCache = new Map();
function lightSprite(r, col, sq = 0.78) {
  const key = r + col + sq; let c = lightCache.get(key); if (c) return c; const ry = Math.round(r * sq); let x;[c, x] = mk(r * 2, ry * 2); const im = x.createImageData(r * 2, ry * 2), [cr, cg, cb] = hex2(col), L = 10;
  for (let j = 0; j < ry * 2; j++) for (let i = 0; i < r * 2; i++) { const dx = (i + 0.5 - r) / r, dy = (j + 0.5 - ry) / ry, d = Math.sqrt(dx * dx + dy * dy); let v = d >= 1 ? 0 : Math.pow(1 - d, 1.35); v = Math.floor(v * L + (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16) / L; const k = (j * r * 2 + i) * 4; im.data[k] = cr * v; im.data[k + 1] = cg * v; im.data[k + 2] = cb * v; im.data[k + 3] = 255; }
  x.putImageData(im, 0, 0); lightCache.set(key, c); return c;
}

/* ---------- materials ---------- */
const Mat = {
  brick(g, x, y, w, h, col, o = {}) { const r = ramp(col), bh = o.bh || 4, bw = o.bw || 8; R(g, x, y, w, h, r[1]); for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) { const bx = i * bw + (j % 2) * (bw >> 1), a = Math.max(0, bx), b = Math.min(w, bx + bw - 1); if (b <= a) continue; const n = hash2(x + i * 7 + j, y + j * 13); R(g, x + a, y + j * bh, b - a, Math.min(bh - 1, h - j * bh), n < 0.14 ? r[1] : n > 0.86 ? r[3] : mix(col, r[1], n * 0.35)); if (n > 0.5) R(g, x + a, y + j * bh, b - a, 1, mix(col, r[3], 0.35)); } },
  plank(g, x, y, w, h, col, o = {}) { const r = ramp(col), pw = o.pw || 7, v = o.v !== false; const len = v ? w : h; for (let i = 0; i < len; i += pw) { const n = hash2(i + x, y), c = mix(col, n < 0.5 ? r[1] : r[3], Math.abs(n - 0.5) * 0.5), q = Math.min(pw, len - i); if (v) { R(g, x + i, y, q, h, c); R(g, x + i, y, 1, h, r[1]); R(g, x + i + 1, y, 1, h, mix(c, r[3], 0.4)); for (let k = 0; k < h / 9; k++) R(g, x + i + 2 + hash2(i, k) * (q - 3), y + hash2(k, i) * h, 1, 2 + hash2(k, i + 3) * 5, mix(c, r[1], 0.45)); } else { R(g, x, y + i, w, q, c); R(g, x, y + i + q - 1, w, 1, r[1]); R(g, x, y + i, w, 1, mix(c, r[3], 0.4)); for (let k = 0; k < w / 14; k++) R(g, x + hash2(i, k) * w, y + i + 1 + hash2(k, i) * (q - 3), 2 + hash2(k, i + 3) * 7, 1, mix(c, r[1], 0.4)); } } },
  shingle(g, x, y, w, h, col) { const r = ramp(col); R(g, x, y, w, h, r[1]); for (let j = 0; j * 5 < h; j++) for (let i = -1; i * 7 < w; i++) { const bx = i * 7 + (j % 2) * 3, a = Math.max(0, bx), b = Math.min(w, bx + 6); if (b <= a) continue; const n = hash2(i * 3 + x, j * 5 + y), c = mix(col, n < 0.5 ? r[1] : r[3], Math.abs(n - 0.5) * 0.7), hh = Math.min(4, h - j * 5); R(g, x + a, y + j * 5, b - a, hh, c); R(g, x + a, y + j * 5, b - a, 1, mix(c, r[3], 0.45)); if (hh > 3) { g.clearRect(0, 0, 0, 0); R(g, x + a, y + j * 5 + 3, 1, 1, r[1]); R(g, x + b - 1, y + j * 5 + 3, 1, 1, r[1]); } } },
  tile(g, x, y, w, h, a, b, s = 8) { for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { const c = (i + j) % 2 ? a : b, n = hash2(i + x, j + y), tw = Math.min(s, w - i * s), th = Math.min(s, h - j * s); R(g, x + i * s, y + j * s, tw, th, mix(c, '#2a1838', n * 0.14)); R(g, x + i * s, y + j * s, tw, 1, mix(c, '#ffffff', 0.16)); } },
  stucco(g, x, y, w, h, col) { const r = ramp(col); R(g, x, y, w, h, col); for (let i = 0; i < w * h / 26; i++) { const a = hash2(i, x + 1), b = hash2(i, y + 77); R(g, x + a * w, y + b * h, 1 + (i % 3 === 0), 1, i % 2 ? mix(col, r[1], 0.35) : mix(col, r[3], 0.5)); } },
  siding(g, x, y, w, h, col, s = 5) { const r = ramp(col); R(g, x, y, w, h, col); for (let j = 0; j < h; j += s) { R(g, x, y + j, w, 1, mix(col, r[3], 0.6)); R(g, x, y + Math.min(h - 1, j + s - 1), w, 1, mix(col, r[1], 0.75)); } for (let i = 0; i < w * h / 160; i++) R(g, x + hash2(i, 3) * w, y + hash2(i, 9) * h, 2, 1, mix(col, r[1], 0.3)); },
  /* a framed window: lit ones show a little room */
  window(g, x, y, w, h, o = {}) {
    const f = ramp(o.frame || '#e9dfcf'), L = o.lit; R(g, x - 2, y - 2, w + 4, h + 5, f[1]); R(g, x - 2, y - 2, w + 4, 1, f[3]); R(g, x - 1, y - 1, w + 2, h + 2, f[2]); R(g, x, y, w, h, L ? o.glow || '#ffca74' : '#24304a');
    if (L) { R(g, x, y, w, Math.ceil(h * 0.3), mix(o.glow || '#ffca74', '#fff4cf', 0.55)); R(g, x, y + h - 3, w, 3, mix(o.glow || '#ffca74', '#8a3d3a', 0.5)); } else { for (let i = 0; i < 3; i++) { g.fillStyle = '#3f5376'; for (let k = 0; k < h; k++) { const px = x + ((i * 5 + 2 + Math.floor((h - k) * 0.6)) % (w + 4)); if (px < x + w) g.fillRect(px, y + k, 1, 1); } } }
    if (o.curtain) { const c = ramp(o.curtain); for (const s of [0, 1]) for (let k = 0; k < h; k++) { const cw = Math.max(2, Math.round(w * 0.3 - Math.abs(k - h * 0.6) * 0.12)); const X = s ? x + w - cw : x; R(g, X, y + k, cw, 1, c[2]); R(g, X + (k % 3 === 0 ? 1 : 0), y + k, 1, 1, c[1]); } R(g, x, y, w, 2, c[1]); }
    if (o.bars !== false) { R(g, x + (w >> 1), y, 1, h, f[2]); R(g, x, y + (h >> 1), w, 1, f[2]); } R(g, x - 3, y + h + 1, w + 6, 2, f[2]); R(g, x - 3, y + h + 1, w + 6, 1, f[4]); R(g, x - 3, y + h + 3, w + 6, 1, '#1d122688');
    if (o.box) { const s = seeded(x * 7 + y); R(g, x - 2, y + h + 2, w + 4, 4, '#8a5238'); R(g, x - 2, y + h + 5, w + 4, 1, '#4c2a2c'); for (let i = 0; i < w + 2; i++) { R(g, x - 1 + i, y + h + 1 - s() * 3, 1, 3, s() < 0.5 ? '#4f8a55' : '#6fb069'); if (s() < 0.4) R(g, x - 1 + i, y + h - 1 - s() * 2, 2, 2, pick2(s, [o.box, mix(o.box, '#ffffff', 0.4)])); } }
  },
  awning(g, x, y, w, h, a, b) { const ra = ramp(a), rb = ramp(b), s = 6; for (let i = 0; i < w; i++) { const k = Math.floor(i / s) % 2, r = k ? rb : ra; for (let j = 0; j < h; j++) R(g, x + i, y + j, 1, 1, j === 0 ? r[3] : j > h - 3 ? r[1] : r[2]); const m = i % s; if (m > 0 && m < s - 1) R(g, x + i, y + h, 1, m > 1 && m < s - 2 ? 2 : 1, r[2]); } R(g, x, y + h + 2, w, 3, '#1d122655'); },
  sign(g, x, y, w, h, col, edge) { const r = ramp(col); R(g, x, y, w, h, edge || r[1]); R(g, x + 1, y + 1, w - 2, h - 2, r[2]); R(g, x + 1, y + 1, w - 2, 1, r[3]); R(g, x + 1, y + h - 2, w - 2, 1, r[1]); },
  ivy(g, x, y, w, h, seed = 1) { const s = seeded(seed); for (let i = 0; i < w * h / 5; i++) { const t = s(), px = x + s() * w, py = y + t * t * h; const c = pick2(s, ['#3d6b4a', '#4f8a55', '#6fae66', '#325a44']); R(g, px, py, 2, 2, c); if (s() < 0.2) R(g, px, py, 1, 1, '#a6d489'); } },
  door(g, x, y, w, h, col, o = {}) { const r = ramp(col); R(g, x - 2, y - 2, w + 4, h + 2, o.frame || '#e9dfcf'); R(g, x - 2, y - 2, w + 4, 1, '#fff7e6'); R(g, x, y, w, h, r[2]); R(g, x, y, w, 1, r[1]); R(g, x, y, 1, h, r[1]); R(g, x + w - 1, y, 1, h, r[1]); if (o.glass) { R(g, x + 3, y + 3, w - 6, Math.floor(h * 0.5), '#1d1226'); R(g, x + 4, y + 4, w - 8, Math.floor(h * 0.5) - 2, o.glass); R(g, x + 4, y + 4, w - 8, 3, mix(o.glass, '#ffffff', 0.4)); } else { R(g, x + 3, y + 3, w - 6, Math.floor(h * 0.36), r[1]); R(g, x + 4, y + 4, w - 7, Math.floor(h * 0.36) - 1, r[3]); } R(g, x + 3, y + Math.floor(h * 0.62), w - 6, Math.floor(h * 0.28), r[1]); R(g, x + 4, y + Math.floor(h * 0.62) + 1, w - 7, Math.floor(h * 0.28) - 1, r[3]); R(g, x + w - 5, y + Math.floor(h * 0.55), 2, 2, '#ffd970'); R(g, x - 3, y + h, w + 6, 2, '#8d8494'); R(g, x - 3, y + h, w + 6, 1, '#c9bfce'); }
};
const pick2 = (s, a) => a[Math.floor(s() * a.length)];

/* ---------- ground ----------
   terrain(x,y) returns a material name; every pixel is shaded by hand-written noise */
const GCOL = {};
const Ground = {
  grass(x, y) { const n = vnoise(x / 46, y / 34) * 0.7 + vnoise(x / 13 + 40, y / 10) * 0.3 + (hash2(x, y) - 0.5) * 0.16, h = hash2(x + 7, y), c = n < 0.38 ? 0 : n < 0.6 ? 1 : 2, P = [['#478262', '#508c67', '#3d7459'], ['#50906a', '#5b9c6c', '#478262'], ['#5a9c6b', '#69aa70', '#50906a']][c]; if (h > 0.995) return '#7fbf74'; return hash2(x, Math.floor(y / 3)) > 0.86 && y % 3 < 2 ? P[1] : h < 0.13 ? P[2] : P[0]; },
  tall(x, y) { const h = hash2(x, Math.floor(y / 5)); return h > 0.6 ? '#3a7a55' : h > 0.3 ? '#2f6a4c' : '#4c9460'; },
  dirt(x, y) { const n = vnoise(x / 14, y / 11), h = hash2(x, y); const c = n < 0.45 ? '#a87a5c' : '#b98a67'; return h > 0.96 ? '#d8ae84' : h < 0.035 ? '#7f573f' : hash2(x >> 1, y >> 1) > 0.9 ? '#9a6c50' : c; },
  sand(x, y) { const h = hash2(x, y), w = Math.sin((y + vnoise(x / 20, y / 9) * 14) * 0.7); return h > 0.97 ? '#fff0cf' : w > 0.82 ? '#d9b98f' : '#ead0a2'; },
  road(x, y) { const n = vnoise(x / 26, y / 20), h = hash2(x, y); const c = n < 0.4 ? '#4a4460' : n < 0.7 ? '#514a68' : '#585070'; if (Math.abs(vnoise(x / 17 + 9, y / 17) - 0.5) < 0.012 && vnoise(x / 60, y / 60 + 3) > 0.5) return '#332d47'; return h > 0.97 ? '#6d6586' : h < 0.05 ? '#3e3853' : c; },
  walk(x, y) { const sx = x % 20, sy = y % 12, id = hash2(Math.floor(x / 20), Math.floor(y / 12)); if (sx === 0 || sy === 0) return '#8b7f98'; const c = mix('#b9adc0', id > 0.5 ? '#c9bccb' : '#a99db4', Math.abs(id - 0.5)); return hash2(x, y) > 0.975 ? '#948aa3' : sx === 1 || sy === 1 ? '#d3c8d4' : c; },
  cobble(x, y) { let d = 9, d2 = 9, id = 0; const cx = Math.floor(x / 7), cy = Math.floor(y / 6); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = cx + i, b = cy + j, px = (a + 0.25 + hash2(a, b) * 0.5) * 7, py = (b + 0.25 + hash2(b + 9, a) * 0.5) * 6, q = Math.hypot((x - px) / 1.1, y - py); if (q < d) { d2 = d; d = q; id = hash2(a * 3, b * 7); } else if (q < d2) d2 = q; } if (d2 - d < 0.9) return '#6e6078'; const c = ['#a596a8', '#b5a5b2', '#96889f', '#c2b0b6'][Math.floor(id * 4)]; return d < 1.3 && id > 0.4 ? mix(c, '#ffffff', 0.22) : d2 - d < 1.7 ? mix(c, '#5a4a68', 0.35) : c; },
  water(x, y) { const n = vnoise(x / 30, y / 9) * 0.8 + vnoise(x / 9, y / 4) * 0.2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12; return n < 0.4 ? '#326490' : n < 0.62 ? '#38709a' : '#407ca4'; },
  void(x, y) { return hash2(x >> 1, y >> 1) > 0.94 ? '#241a35' : (Math.floor(x / 16) + Math.floor(y / 16)) % 2 ? '#0f0a18' : '#130d1e'; }
};
function bakeGround(w, h, terrain, seed = 1) {
  const [c, g] = mk(w, h), im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer), cache = new Map(), ids = [];
  const col = s => { let v = cache.get(s); if (v === undefined) { const n = parseInt(s.slice(1), 16); cache.set(s, v = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0); } return v; };
  const map = new Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = (vnoise(x / 6 + seed, y / 6) - 0.5) * 7 + (hash2(x, y) - 0.5) * 1.6, k = (vnoise(x / 6 + 50, y / 6 + seed) - 0.5) * 7 + (hash2(y, x) - 0.5) * 1.6; map[y * w + x] = terrain(x, y, x + j, y + k); }
  const soft = { grass: 1, tall: 1 };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, m = map[i]; let s = Ground[m](x, y);
    if (!soft[m]) { const up = y > 1 ? map[i - w * 2] : m, dn = y < h - 2 ? map[i + w * 2] : m, lf = x > 1 ? map[i - 2] : m, rt = x < w - 2 ? map[i + 2] : m; if (m === 'water') { if (up !== m || (y > 4 && map[i - w * 5] !== m)) s = '#20406b'; else if (dn !== m || lf !== m || rt !== m) s = '#6fa8bf'; } else if (soft[up]) s = mix(s, '#2a1840', 0.42); else if (soft[dn] || soft[lf] || soft[rt]) s = mix(s, '#3b2450', 0.22); }
    else if (y > 1 && map[i - w * 1] !== m && !soft[map[i - w]]) s = '#7fbf74';
    d[i] = col(s);
  }
  g.putImageData(im, 0, 0); return { c, g, map, at: (x, y) => map[clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)] };
}
