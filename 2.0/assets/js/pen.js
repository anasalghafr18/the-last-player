/* pen: the drawing hand. Everything drawn in ink and paint (portraits, the mask, the close views) is made with these
   few strokes: a smooth curve through points, a flat of colour, and a line that swells and tapers like a real nib. */
'use strict';
const INK = '#24101f';
/* a smooth line through points. A point written [x, y, 1] is a hard corner. */
function curve(P, closed = false, n = 9) {
  if (Pen.warp) P = P.map(p => [Pen.warp(p[0], p[1]), p[1], p[2]]);
  const L = P.length, out = [], at = i => closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)];
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); }
  }
  if (!closed) out.push([P[L - 1][0], P[L - 1][1]]); return out;
}
const Pen = {
  boost: 1, pal: null, warp: null, /* pixel mode: thicker lines, and a record of every colour mixed */
  trace(g, q) { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); },
  /* a flat shape */
  fill(g, P, col, o = {}) { if (this.pal) this.pal.add(col); this.trace(g, curve(P, true)); g.closePath(); g.fillStyle = col; if (o.a != null) { g.save(); g.globalAlpha *= o.a; g.fill(); g.restore(); } else g.fill(); return P; },
  /* paint only inside a shape */
  within(g, P, f) { g.save(); this.trace(g, curve(P, true)); g.closePath(); g.clip(); f(g); g.restore(); },
  /* one stroke of ink. w is the widest point; o.a and o.b are the start and end widths as a share of it */
  ink(g, P, w = 2, o = {}) {
    if (this.pal) this.pal.add(o.col || INK); w *= this.boost; const q = curve(P, o.closed), n = q.length; if (n < 2) return; const A = o.closed ? 1 : o.a == null ? 0.25 : o.a, B = o.closed ? 1 : o.b == null ? 0.15 : o.b, peak = o.peak == null ? 0.45 : o.peak, l = [], r = [];
    for (let i = 0; i < n; i++) { const p = q[Math.max(0, i - 1)], s = q[Math.min(n - 1, i + 1)], dx = s[0] - p[0], dy = s[1] - p[1], m = Math.hypot(dx, dy) || 1, t = i / (n - 1), e = t < peak ? lerp(A, 1, Math.sin(t / peak * Math.PI / 2)) : lerp(1, B, 1 - Math.cos((t - peak) / (1 - peak) * Math.PI / 2)), wob = 1 + (vnoise(q[i][0] * 0.11 + w * 9, q[i][1] * 0.11) - 0.5) * 0.35, h = w * e * wob / 2; l.push([q[i][0] - dy / m * h, q[i][1] + dx / m * h]); r.push([q[i][0] + dy / m * h, q[i][1] - dx / m * h]); }
    g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); r.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = o.col || INK; if (o.al != null) { g.save(); g.globalAlpha *= o.al; g.fill(); g.restore(); } else g.fill();
  },
  inks(g, L, w, o) { for (const P of L) this.ink(g, P, w, o); },
  /* parallel pencil strokes inside a shape: how the shadows get their texture */
  hatch(g, P, o = {}) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), a = o.ang == null ? -0.9 : o.ang, gap = o.gap || 4, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R0 = Math.hypot(x1 - x0, y1 - y0) / 2 + 2, c = Math.cos(a), s = Math.sin(a);
    this.within(g, P, () => { for (let d = -R0; d < R0; d += gap) { const j = (hash2(d * 7 | 0, 3) - 0.5) * gap * 0.5, k = 0.72 + hash2(d * 5 | 0, 9) * 0.28; this.ink(g, [[cx - c * R0 * k - s * (d + j), cy - s * R0 * k + c * (d + j)], [cx - s * (d + j) + (hash2(d | 0, 5) - 0.5) * 2, cy + c * (d + j)], [cx + c * R0 * k - s * (d + j), cy + s * R0 * k + c * (d + j)]], o.w || 1, { col: o.col || INK, al: o.al == null ? 0.35 : o.al }); } });
  },
  dot(g, x, y, rx, ry, col, rot = 0) { if (this.pal && col.length === 7) this.pal.add(col); if (this.warp) x = this.warp(x, y); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = col; g.fill(); },
  /* soft light or shade: the only gradient in the kit */
  glow(g, x, y, r, col, a = 0.5) { const q = g.createRadialGradient(x, y, 0, x, y, r), [R0, G0, B0] = hex2(col); q.addColorStop(0, `rgba(${R0},${G0},${B0},${a})`); q.addColorStop(1, `rgba(${R0},${G0},${B0},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
};
const shift = (P, dx, dy) => P.map(p => [p[0] + dx, p[1] + dy, p[2]]);
const blend = (P, Q, t) => P.map((p, i) => [lerp(p[0], Q[i][0], t), lerp(p[1], Q[i][1], t), p[2]]);
