/* cast: the faces. Every person is drawn on their own bones: their own skull, eyes, nose, mouth and hair, not a shared head.
   Drawn in a 240 x 300 space, facing right, lit by a warm lamp in front and coloured signs behind. */
'use strict';
const tone = h => ({ b: h, l: mix(h, '#ffe0ae', 0.42), s: mix(h, '#6a2a58', 0.4), d: mix(h, '#3a143e', 0.62), k: mix(h, '#1c0a1c', 0.8), r: mix(h, '#d8506a', 0.34) });
/* moods: how far each part of a face moves. Every person can answer with their own version. */
const MOOD = {
  neutral: {}, happy: { bi: -2, bo: -1, ul: -0.12, ll: 0.3, m: { c: 7, w: 1.12 }, cheek: 1 }, annoyed: { bi: 5, bo: -1, bx: 2, ul: -0.3, ll: 0.16, m: { c: -2, w: 0.92, skew: 3 }, gz: [5, 0], furrow: 0.7 },
  worried: { bi: -7, bo: 4, bx: 1, ul: 0.12, m: { c: -4, w: 0.86 }, lines: 1 }, angry: { bi: 8, bo: -5, bx: 4, ul: -0.08, ll: 0.2, m: { c: -5, w: 0.94, press: 1 }, furrow: 1, nose: 1 },
  sad: { bi: -8, bo: 6, ul: -0.26, m: { c: -6, w: 0.84 }, gz: [-1, 5], lines: 1, wet: 1 }, afraid: { bi: -10, bo: -2, bx: 2, ul: 0.42, ll: -0.2, iris: 0.76, m: { c: -3, w: 0.8, o: 9 }, lines: 1 }, surprised: { bi: -9, bo: -9, ul: 0.34, iris: 0.88, m: { c: 0, w: 0.7, o: 8 } }
};
const F = {
  /* one eye: white, iris, lids, lashes, folds. e = {x,y,w,h, tl,tr (corner heights), ax (apex -1..1), iris, r, crease, lash, bag} */
  eye(g, e, s, sk) {
    const op = clamp((e.open == null ? 1 : e.open) + (s.ul || 0), 0, 1.6) * (s.blink ? 0 : 1), x0 = e.x - e.w / 2, x1 = e.x + e.w / 2, y0 = e.y + (e.tl || 0), y1 = e.y + (e.tr || 0), up = e.h * 0.62 * op, dn = e.h * 0.38 * (1 - (s.ll || 0)), ax = e.x + (e.ax || 0) * e.w * 0.3, lw = e.lw || 3.2;
    const top = [[x0, y0], [lerp(x0, ax, 0.5), lerp(y0, e.y, 0.5) - up * 0.82], [ax, e.y - up], [lerp(ax, x1, 0.55), lerp(e.y, y1, 0.5) - up * 0.78], [x1, y1]], bot = [[x1, y1], [lerp(ax, x1, 0.45), e.y + dn * 0.86], [e.x - e.w * 0.08, e.y + dn], [x0 + e.w * 0.2, lerp(y0, e.y, 0.5) + dn * 0.7], [x0, y0]];
    if (e.crease) { const q = e.crease + (s.blink ? e.h * 0.2 : 0); Pen.fill(g, [[x0, y0], [lerp(x0, ax, 0.5), lerp(y0, e.y, 0.5) - up * 0.82 - q], [ax, e.y - up - q], [lerp(ax, x1, 0.55), lerp(e.y, y1, 0.5) - up * 0.78 - q], [x1, y1], [ax, e.y - up * 0.9 + 1]], sk.s, { a: 0.75 }); }
    if (op > 0.12) {
      const shape = [[x0, y0, 1], ...top.slice(1, 4), [x1, y1, 1], ...bot.slice(1, 4)]; Pen.fill(g, shape, e.white || '#efe3d8');
      Pen.within(g, shape, g => {
        const gz = s.gz || [0, 0], r = e.r * (s.iris || 1), ix = e.x + (e.gx || 0) + gz[0], iy = e.y - e.h * 0.1 + (e.gy || 0) + gz[1], c = ramp(e.iris);
        Pen.dot(g, ix, iy, r + 0.8, (r + 0.8) * 1.06, mix(c[1], INK, 0.6)); Pen.dot(g, ix, iy, r - 0.6, r, c[2]); Pen.dot(g, ix, iy + r * 0.38, r * 0.72, r * 0.5, c[3]); Pen.dot(g, ix, iy, r * 0.46, r * 0.5, '#120610');
        g.globalAlpha = 0.5; Pen.fill(g, [[x0 - 3, y0 - e.h], [x1 + 3, y1 - e.h], [x1 + 2, y1 - up * 0.42], [ax, e.y - up * 0.5], [x0, y0 - up * 0.3]], sk.d); g.globalAlpha = 1; Pen.dot(g, ix + r * 0.36, iy - r * 0.42, r * 0.26, r * 0.26, '#fff8e8'); if (s.wet) Pen.fill(g, [[x0, e.y + dn * 0.4], [e.x, e.y + dn * 0.62], [x1, e.y + dn * 0.3], [x1, e.y + dn + 3], [x0, e.y + dn + 3]], '#d8f0f6', { a: 0.75 });
      });
      Pen.ink(g, bot, lw * 0.42, { a: 0.7, b: 0.1, al: 0.8, col: sk.k });
    }
    Pen.ink(g, op > 0.12 ? top : [[x0, y0], [e.x, e.y + dn * 0.75], [x1, y1]], lw, { a: e.inner === 'l' ? 0.4 : 0.9, b: e.inner === 'l' ? 0.9 : 0.35, peak: 0.55 });
    if (e.crease) { const q = e.crease * (1 - Math.max(0, op - 1) * 0.5); Pen.ink(g, [[x0 + e.w * 0.06, y0 - up * 0.4 - q * 0.7], [ax, e.y - up - q], [x1 - e.w * 0.02, y1 - up * 0.35 - q * 0.6]], lw * 0.36, { col: sk.k, al: 0.75 }); }
    if (e.lash) for (let i = 0; i < 3; i++) { const o = e.inner === 'l', bx = o ? x1 - i * 4 : x0 + i * 4, by = (o ? y1 : y0) - (op > 0.12 ? up * (0.1 + i * 0.26) : -dn * 0.2); Pen.ink(g, [[bx, by], [bx + (o ? 3 : -3), by - 1.5], [bx + (o ? 5.5 : -5.5) * e.lash, by - 4.5 * e.lash]], 1.9, { a: 1, b: 0.1 }); }
    if (e.bag) { Pen.ink(g, [[x0 + e.w * 0.14, e.y + dn + e.bag * 0.6], [e.x, e.y + dn + e.bag], [x1 - e.w * 0.1, e.y + dn + e.bag * 0.45]], 1.3, { col: sk.d, al: 0.8 }); }
  },
  /* m = {x,y,w,c (curve up),o (open),skew, up, lo (lip thickness), col}. s.m is what the mood adds */
  mouth(g, m, s, sk) {
    const q = s.m || {}, tk = s.talk || 0, w = m.w * (q.w || 1) * (tk === 2 ? 0.8 : 1), c = (m.c || 0) + (q.c || 0), o = Math.max(q.o || 0, tk ? [0, 7, 5][tk] : 0) * (m.big || 1), sk0 = (m.skew || 0) + (q.skew || 0), x0 = m.x - w * 0.54, x1 = m.x + w * 0.46, y0 = m.y - c + sk0, y1 = m.y - c * 0.9 - sk0, my = m.y + c * 0.35, col = m.col || mix(sk.b, '#a8384e', 0.42), dk = mix(col, INK, 0.45), up = m.up || 3, lo = m.lo || 5;
    if (o < 1.5) {
      Pen.fill(g, [[x0 + 2, y0, 1], [m.x - w * 0.16, my - up - c * 0.1], [m.x + 1, my - up * 0.72], [m.x + w * 0.16, my - up], [x1 - 1, y1, 1], [m.x, my + 1]], mix(col, sk.s, 0.3)); Pen.fill(g, [[x0 + w * 0.14, lerp(y0, my, 0.55), 1], [m.x, my], [x1 - w * 0.1, lerp(y1, my, 0.55), 1], [m.x + w * 0.16, my + lo * 0.95], [m.x - w * 0.14, my + lo]], col);
      Pen.ink(g, [[x0, y0], [m.x - w * 0.22, my + 0.4], [m.x + 1, my + 1], [m.x + w * 0.22, my], [x1, y1]], 2.5, { a: 0.7, b: 0.6 }); Pen.ink(g, [[m.x - w * 0.16, my + lo + 2.4], [m.x + w * 0.02, my + lo + 3.6], [m.x + w * 0.18, my + lo + 2]], 1.5, { col: sk.d, al: 0.8 });
    } else {
      const S = [[x0 + 1, y0, 1], [m.x - w * 0.2, my - o * 0.42], [m.x + 1, my - o * 0.34], [m.x + w * 0.2, my - o * 0.42], [x1 - 1, y1, 1], [m.x + w * 0.22, my + o * 0.8], [m.x, my + o], [m.x - w * 0.24, my + o * 0.78]];
      Pen.fill(g, S.map(p => [lerp(m.x, p[0], 1.08), my + (p[1] - my) + (p[1] > my + 1 ? lo * 0.7 : p[1] < my - 1 ? -up * 0.7 : 0), p[2]]), col); Pen.fill(g, S, '#2a0c1a');
      Pen.within(g, S, g => { if (q.t || o > 5) { const th = m.teeth || 3.4; Pen.fill(g, [[x0 + w * 0.1, y0 - 6], [m.x, my - o * 0.7 - 4], [x1 - w * 0.1, y1 - 6], [x1 - w * 0.06, y1 + th * 0.4], [m.x + w * 0.22, my - o * 0.42 + th * 0.9], [m.x, my - o * 0.34 + th], [m.x - w * 0.22, my - o * 0.42 + th * 0.9], [x0 + w * 0.06, y0 + th * 0.4]], '#f0e4d2'); }; if (m.gap) R(g, m.x + 1, my - o, 1.6, o * 0.7 + 4, '#2a0c1a'); Pen.dot(g, m.x, my + o * 1.05, w * 0.26, o * 0.5, '#a8485a'); });
      Pen.ink(g, [[x0, y0], ...S.slice(1, 4), [x1, y1]], 2.4, { a: 0.7, b: 0.6 }); Pen.ink(g, [[x1 - 1, y1], ...S.slice(5), [x0 + 1, y0]], 1.8, { a: 0.5, b: 0.5 });
    }
    if (c > 4) { Pen.ink(g, [[x0 - 1.5, y0 - 3], [x0 - 3, y0], [x0 - 2, y0 + 3]], 1.3, { col: sk.k, al: 0.5 }); Pen.ink(g, [[x1 + 1.5, y1 - 3], [x1 + 2.4, y1], [x1 + 1, y1 + 3]], 1.2, { col: sk.k, al: 0.45 }); }
  },
  /* an eyebrow is a shape with hairs in it. P runs from the temple end to the nose end (near eye), in = which end is the nose end */
  brow(g, P, t, col, s, nose = 1) {
    const n = P.length - 1, d = P.map((p, i) => { const k = nose ? i / n : 1 - i / n; return [p[0] + (nose ? 1 : -1) * (s.bx || 0) * k, p[1] + lerp(s.bo || 0, s.bi || 0, k * k * 0.6 + k * 0.4)]; }), c = ramp(col), q = curve(d), m = q.length; const L = [], B = []; q.forEach((p, i) => { const u = nose ? i / (m - 1) : 1 - i / (m - 1), h = t * (0.3 + 0.7 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)); L.push([p[0], p[1] - h / 2]); B.push([p[0], p[1] + h / 2]); });
    g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); B.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = mix(c[1], INK, 0.25); g.fill(); for (let i = 2; i < m - 1; i += 3) { const p = q[i], u = nose ? 1 : -1; const uu = i / m, e = nose ? uu : 1 - uu; Pen.ink(g, [[p[0] + u * 2, p[1] + t * 0.36], [p[0] - u, p[1]], [p[0] - u * 4, p[1] - t * 0.44 * e]], 1.1, { col: i % 2 ? c[2] : c[1], al: 0.8 }); }
  },
  furrow(g, x, y, s, sk) { if (!s.furrow) return; Pen.ink(g, [[x - 3, y - 9], [x - 1.5, y - 2], [x - 2.5, y + 4]], 2 * s.furrow, { col: sk.k, al: 0.85 }); Pen.ink(g, [[x + 4, y - 8], [x + 3, y - 1], [x + 4.5, y + 3]], 1.7 * s.furrow, { col: sk.k, al: 0.8 }); },
  /* soft paint: a form shadow with a pencilled edge */
  shadow(g, P, sk, o = {}) { Pen.fill(g, P, o.col || sk.s, { a: o.a == null ? 0.85 : o.a }); if (o.hatch !== 0) Pen.hatch(g, shift(P, o.hx == null ? 4 : o.hx, o.hy || 0), { gap: o.gap || 4.5, w: 1.2, col: sk.d, al: o.al || 0.42, ang: o.ang == null ? -0.85 : o.ang }); },
  strands(g, L, w, c, al = 1) { L.forEach((P, i) => Pen.ink(g, P, w * (0.75 + hash2(i, 4) * 0.5), { col: c, al, a: 0.2, b: 0.1 })); }
};
const CAST = {};
/* everybody's face is turned a little to one side, so their shoulders and collar turn with it: the opening moves towards where they are looking and the far shoulder gets shorter */
function turned(x, y) { const k = ease(clamp((y - 206) / 34, 0, 1)); return x + k * (x < 124 ? 9 * ease(clamp((x - 6) / 118, 0, 1)) : lerp(9, -17, clamp((x - 124) / 112, 0, 1))); }
/* hair sits on a head: if there is a gap you could see the street through, it belongs to the hair */
function plug(cv, id, k) {
  const w = cv.width, h = cv.height, g = cv.getContext('2d'), d = g.getImageData(0, 0, w, h).data, seen = new Uint8Array(w * h), st = []; const go = i => { if (!seen[i] && d[i * 4 + 3] < 120) { seen[i] = 1; st.push(i); } }; for (let x = 0; x < w; x++) go(x); for (let y = 0; y < h * 0.8; y++) { go(y * w); go(y * w + w - 1); }
  while (st.length) { const i = st.pop(), x = i % w; if (x) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i < w * (h - 1)) go(i + w); } let n = 0; const [c, q] = mk(w, h), hc = { nora: '#93503a', eli: '#4f343a', dot: '#33222c', dana: '#2a1c26', otto: '#a88a80', sat: '#0c0410' }[id] || CAST[id].hairCol || '#2a1c26', col = ramp(hc)[1]; q.fillStyle = col; for (let y = 1; y < h * 0.62; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!seen[i] && d[i * 4 + 3] < 120) { q.fillRect(x - 1, y - 1, 3, 3); n++; } } if (n) { if (Pen.pal) Pen.pal.add(col); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage(c, 0, 0); g.restore(); }
}
/* paint somebody. mood is a name from MOOD; blink and talk are laid on top. rim is the colour of the signs behind them */
function paintPerson(id, S = 1.4, mood = 'neutral', o = {}) {
  const c = CAST[id], [cv, g] = mk(240 * S, 284 * S); g.imageSmoothingEnabled = true; g.scale(S, S); g.lineJoin = 'round'; const own = (c.moods || {})[mood] || {}, base = MOOD[mood] || {}, s = { ...base, ...own, m: { ...(base.m || {}), ...(own.m || {}) }, blink: o.blink, talk: o.talk || 0, mood }, k = tone(c.skin);
  const at = (q, f) => { g.save(); g.translate(q[0], q[1]); if (q[2]) { g.translate(120, 210); g.rotate(q[2]); g.translate(-120, -210); } f(); g.restore(); };
  if (c.back) at(c.at || [0, 0], () => c.back(g, s, k)); at([0, c.by == null ? -16 : c.by], () => { if (id !== 'sat') Pen.warp = turned; c.body(g, s, k); Pen.warp = null; }); const t = s.tilt || c.tilt || 0; at([(c.at || [0, 0])[0], (c.at || [0, 0])[1], t], () => c.head(g, s, k)); if (c.front) at([0, c.by == null ? -16 : c.by], () => c.front(g, s, k));
  plug(cv, id, k);
  // neon catching the edge that faces away from the lamp
  const rim = (dx, dy, col, a) => { const [r, x] = mk(cv.width, cv.height); x.drawImage(tinted(cv, col), 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(cv, dx * S, dy * S); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(r, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  if (o.rim !== 0) { tintCache.delete(cv); rim(2.3, 1, o.rim || c.rim || '#ff5aa8', 0.72); } return cv;
}

/* the supporting cast are pixel art: painted small, then every pixel is snapped to the colours that were actually mixed for them */
function paintPixel(id, mood, o = {}) {
  Pen.pal = new Set(); Pen.boost = 1.5; let cv; try { cv = paintPerson(id, PXS, mood, { ...o, rim: 0 }); } finally { Pen.boost = 1; } const pal = [...Pen.pal].filter(c => /^#[0-9a-f]{6}$/i.test(c)).map(hex2); Pen.pal = null; const g = cv.getContext('2d'), w = cv.width, h = cv.height, im = g.getImageData(0, 0, w, h), d = im.data, memo = new Map(), rim = hex2(CAST[id].rim || '#ff5aa8');
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 120) { d[i + 3] = 0; continue; } d[i + 3] = 255; const k = d[i] >> 2 << 12 | d[i + 1] >> 2 << 6 | d[i + 2] >> 2; let c = memo.get(k); if (!c) { let b = 1e9; for (const p of pal) { const r = p[0] - d[i], gg = p[1] - d[i + 1], bb = p[2] - d[i + 2], e = r * r * 0.9 + gg * gg * 1.3 + bb * bb; if (e < b) { b = e; c = p; } } memo.set(k, c); } d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
  const A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]; const edge = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y) && !A(x - 1, y) && x < w * 0.6) edge.push((y * w + x) * 4); for (const i of edge) for (let c = 0; c < 3; c++) { d[i + c] = rim[c]; } g.putImageData(im, 0, 0); return cv;
}
const PXS = 0.4;
