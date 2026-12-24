/* MISTER SATURDAY: host of a children's programme nobody remembers watching.
   A papier-mache moon for a face, a suit two sizes too small, and a cane that is somebody else's joystick.
   He is animated at eight frames a second while the world runs at sixty. */
'use strict';
const SAT = { mask: '#f4e4c6', pink: '#e793ae', cream: '#f3dfc8', teal: '#4fb3a6', red: '#e5394a', ink: '#120a18' };
/* the face at any size. expr: smile wide flat sad none open crack void */
function satFace(g, cx, cy, r, o = {}) {
  const e = o.expr || 'smile', m = ramp(o.mask || SAT.mask), _ = (cx = Math.round(cx), cy = Math.round(cy)), lx = (o.lx || 0) * r * 0.05, ly = (o.ly || 0) * r * 0.05, S = v => Math.max(1, Math.round(v * r)); g.save(); if (o.tilt) { g.translate(cx, cy); g.rotate(o.tilt); g.translate(-cx, -cy); }
  if (e !== 'void') { ell(g, cx, cy, r * 1.0 + 1, r * 1.08 + 1, SAT.ink); ell(g, cx, cy, r, r * 1.08, m[1]); ell(g, cx - r * 0.07, cy - r * 0.05, r * 0.92, r * 1.0, m[2]); ell(g, cx - r * 0.34, cy - r * 0.5, r * 0.34, r * 0.24, m[3]);
    const q = seeded(12); if (r > 14) for (let i = 0; i < r * 2.2; i++) { const a = q() * TAU, d = Math.sqrt(q()) * r * 0.9; R(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, q() < 0.3 ? 2 : 1, 1, q() < 0.6 ? m[1] : m[3]); }
    ell(g, cx - r * 0.56, cy + r * 0.24, r * 0.2, r * 0.15, '#f08aa0'); ell(g, cx + r * 0.56, cy + r * 0.24, r * 0.2, r * 0.15, '#e07a92'); }
  else { ell(g, cx, cy, r, r * 1.08, '#07050b'); }
  const ew = r * 0.17, eh = r * (o.blink ? 0.04 : 0.3), iw = r * 0.075, ih = r * 0.17; for (const s of [-1, 1]) { const ex = cx + s * r * 0.33, ey = cy - r * 0.12; const a = e === 'void' ? '#ffffff' : SAT.ink, b = e === 'void' ? '#07050b' : (o.hollow ? '#000' : m[2]); ell(g, ex, ey, ew, eh, a); if (!o.blink) ell(g, ex + lx, ey + ly, iw, ih, b); if (r > 24 && e !== 'void') { limb(g, [[ex - r * 0.17, ey - r * 0.42], [ex, ey - r * 0.5], [ex + r * 0.17, ey - r * 0.42]], S(0.035), '#7a3a4a'); } }
  if (e !== 'void') { const my = cy + r * 0.42, red = '#b3223a'; const arc = (w, d, t) => { const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; P.push([cx + u * r * w, my + (1 - u * u) * r * d - r * d * 0.5]); } limb(g, P, t, red); return P; };
    if (e === 'smile' || e === 'crack') { const P = arc(0.6, 0.3, S(0.05)); if (r > 16) for (const i of [0, 14]) limb(g, [[P[i][0], P[i][1] - r * 0.07], [P[i][0], P[i][1] + r * 0.07]], S(0.04), red); }
    if (e === 'wide') { const P = arc(0.82, 0.52, S(0.05)); if (r > 14) for (let i = 1; i < 14; i++) limb(g, [[P[i][0], P[i][1] - r * 0.09], [P[i][0], P[i][1] + r * 0.07]], 1, red); }
    if (e === 'open') { for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1, h = (1 - u * u) * r * 0.42; R(g, cx + u * r * 0.7, my - h * 0.35, Math.max(1, r * 0.075), Math.max(1, h), '#1a060c'); if (r > 14) { R(g, cx + u * r * 0.7, my - h * 0.35, Math.max(1, r * 0.06), Math.max(1, h * 0.2), '#efe0c0'); R(g, cx + u * r * 0.7, my + h * 0.47, Math.max(1, r * 0.06), Math.max(1, h * 0.16), '#d8c4a0'); } } }
    if (e === 'flat') limb(g, [[cx - r * 0.5, my], [cx + r * 0.5, my]], S(0.05), red); if (e === 'sad') arc(0.46, -0.24, S(0.05));
    if (e === 'crack') { const L = [[0.25, -1], [0.12, -0.6], [0.34, -0.3], [0.2, 0.05], [0.46, 0.4], [0.3, 0.9]].map(([a, b]) => [cx + a * r, cy + b * r]); limb(g, L, S(0.05), '#07050b'); limb(g, [L[2], [cx + r * 0.75, cy - r * 0.4]], S(0.035), '#07050b'); limb(g, [L[4], [cx + r * 0.8, cy + r * 0.55]], S(0.035), '#07050b'); ell(g, cx + r * 0.33, cy - r * 0.12, ew * 1.6, r * 0.42, '#07050b'); ell(g, cx + r * 0.33 + lx, cy - r * 0.12, ew * 0.9, r * 0.26, '#fff'); ell(g, cx + r * 0.33 + lx, cy - r * 0.12, iw * 0.8, ih * 0.9, '#07050b'); } }
  if (o.hat !== false && e !== 'void') { const hx = cx + r * 0.42, hy = cy - r * 0.92, hh = r * 0.8; for (let i = 0; i < hh; i++) { const w = i / hh * r * 0.34, k = Math.floor(i / Math.max(2, r * 0.16)) % 2; R(g, hx + (hh - i) * 0.28 - w, hy - hh + i, w * 2 + 1, 1, k ? SAT.cream : SAT.pink); } ell(g, hx + hh * 0.28, hy - hh, r * 0.12, r * 0.12, SAT.teal); }
  g.restore();
}
function ik(sx, sy, hx, hy, a, b, bend) { let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; const m = Math.min(d, a + b - 0.5); if (d > m) { hx = sx + dx / d * m; hy = sy + dy / d * m; dx = hx - sx; dy = hy - sy; d = m; } const k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), t = Math.atan2(dy, dx) + k * bend; return [[sx, sy], [sx + Math.cos(t) * a, sy + Math.sin(t) * a], [hx, hy]]; }
const [satCv, satG] = mk(150, 150), [satOut, satO] = mk(152, 152);
/* feet at x,y. pose: idle walk run wave back turn count lean point bow reach sit lie tilt */
function drawSat(g, x, y, o = {}) {
  const t = Math.floor((o.t == null ? T : o.t) * 8) / 8, c = satG, d = o.dir || 1, p = o.pose || 'idle', dark = o.dark; c.clearRect(0, 0, 150, 150); const cx = 75, gy = 146, sway = Math.round(Math.sin(t * 1.7) * 1.4);
  let hip = [cx, gy - 40], sh = [cx + sway, gy - 66], hd = [cx + sway * 1.4, gy - 84], fl = [cx - 6, gy - 1], fr = [cx + 6, gy - 1], hl = [cx - 13 + sway, gy - 32], hr = [cx + 15 + sway, gy - 34], back = p === 'back', tilt = 0, face = o.expr || 'smile', cane = o.cane !== false, ct = null;
  const w = t * (p === 'run' ? 11 : 5.2);
  if (p === 'walk' || p === 'run') { const A = p === 'run' ? 20 : 13, s = Math.sin(w), k = Math.cos(w); fl = [cx + s * A * d, gy - 1 - Math.max(0, k) * 9]; fr = [cx - s * A * d, gy - 1 - Math.max(0, -k) * 9]; const b = Math.abs(s) * 3; hip[1] += b; sh[1] += b; hd[1] += b; sh[0] += d * (p === 'run' ? 9 : 3); hd[0] += d * (p === 'run' ? 15 : 6); hl = [sh[0] - s * 14 * d, sh[1] + 30]; hr = [sh[0] + s * 12 * d + d * 6, sh[1] + 28]; if (p === 'run') { hl = [sh[0] + d * 26, sh[1] + 4 + s * 5]; hr = [sh[0] + d * 30, sh[1] - 2 - s * 5]; cane = false; } }
  if (p === 'wave') { const s = Math.sin(t * 7) * 7; hr = [cx + 20 + s, gy - 96]; ct = [cx - 16, gy - 34]; tilt = 0.22; }
  if (p === 'count') { hl = [hd[0] - 6, hd[1] + 1]; hr = [hd[0] + 6, hd[1] + 1]; cane = false; }
  if (p === 'point') { hr = [cx + 34 * d, gy - 68]; tilt = 0.1 * d; }
  if (p === 'reach') { hl = [cx + 30 * d, gy - 54 + sway]; hr = [cx + 34 * d, gy - 62 - sway]; sh[0] += 6 * d; hd[0] += 10 * d; cane = false; }
  if (p === 'bow') { sh = [cx + 15 * d, gy - 54]; hd = [cx + 30 * d, gy - 50]; hl = [cx - 8 * d, gy - 40]; hr = [cx + 26 * d, gy - 26]; tilt = 0.5 * d; }
  if (p === 'lean') { sh = [cx + 13 * d, gy - 62]; hd = [cx + 31 * d, gy - 70 + sway]; hl = [cx - 10 * d, gy - 38]; tilt = 0.75 * d; }
  if (p === 'sit') { hip = [cx, gy - 17]; sh = [cx, gy - 43]; hd = [cx + sway, gy - 61]; fl = [cx - 13, gy - 1]; fr = [cx + 13, gy - 1]; hl = [cx - 13, gy - 20]; hr = [cx + 13, gy - 20]; cane = false; tilt = 0.05; }
  if (p === 'tilt') { const a = o.lean || [0, 0]; hr = [cx + 13, gy - 40]; hl = [cx + 9, gy - 41]; ct = [cx + 12 + a[0] * 15, gy - 46 + a[1] * 5]; tilt = a[0] * 0.3; hd[0] += a[0] * 5; }
  const S1 = dark ? '#0b0711' : SAT.pink, S2 = dark ? '#140d1c' : SAT.cream, D1 = dark ? '#07040b' : '#a85476', glove = dark ? '#1c1426' : '#fbf5ea', shoe = dark ? '#050308' : '#33203f';
  const stripeLimb = (P, wd, a, b) => { limb(c, P, wd, a); for (let i = 0; i + 1 < P.length; i++) { const n = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); for (let k = 2; k < n; k += 5) { const u = k / n; ell(c, lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u), wd / 2, 1, b); } } };
  const drawCane = () => { const top = ct || [hr[0] + 1, hr[1] - 3], bot = p === 'tilt' ? [cx + 12, gy - 12] : [top[0] + (ct ? -2 : 3), gy - 1]; limb(c, [bot, top], 2, dark ? '#07040b' : '#241830'); limb(c, [[bot[0] + 1, bot[1]], [top[0] + 1, top[1]]], 1, '#5a4670'); if (p === 'tilt') { R(c, cx + 2, gy - 12, 21, 12, '#241830'); R(c, cx + 2, gy - 12, 21, 2, '#5a4670'); ell(c, cx + 18, gy - 8, 2, 1, '#ffd970'); } ell(c, top[0], top[1] - 3, 5, 5, SAT.red); ell(c, top[0] - 2, top[1] - 5, 2, 1, '#ffb0a8'); };
  if (cane && back) drawCane(); const kl = p === 'sit' ? [[hip[0] - 3, hip[1]], [cx - 13, gy - 24], fl] : ik(hip[0] - 3, hip[1], fl[0], fl[1], 21, 21, d), kr = p === 'sit' ? [[hip[0] + 3, hip[1]], [cx + 13, gy - 24], fr] : ik(hip[0] + 3, hip[1], fr[0], fr[1], 21, 21, d);
  stripeLimb(kr, 5, D1, dark ? D1 : '#c9a4a4'); stripeLimb(kl, 5, S1, S2); for (const f of [fr, fl]) { R(c, f[0] - 4 + (d > 0 ? 0 : -3), f[1] - 2, 11, 4, shoe); R(c, f[0] - 3 + (d > 0 ? 0 : -3), f[1] - 3, 6, 1, shoe); R(c, f[0] + (d > 0 ? 3 : -5), f[1] - 2, 3, 1, '#7a5a8a'); }
  const back1 = ik(sh[0] - 7, sh[1] + 2, hl[0], hl[1], 18, 19, 1); if (back || p !== 'count') { stripeLimb(back1, 4, D1, dark ? D1 : '#c9a4a4'); ell(c, hl[0], hl[1], 3, 3, glove); }
  // jacket: tapered, striped, far too tight
  for (let j = 0; j <= 28; j++) { const u = j / 28, yy = lerp(sh[1] - 1, hip[1] + 4, u), xx = lerp(sh[0], hip[0], u), hw = lerp(9, 6, Math.min(1, u * 1.5)) + (u > 0.75 ? (u - 0.75) * 12 : 0); for (let i = -Math.ceil(hw); i < hw; i++) { R(c, xx + i, yy, 1, 2, i > hw - 3 ? D1 : ((Math.floor((i + 40) / 2)) % 2 ? S1 : S2)); } }
  if (!dark && !back) { const bx = lerp(sh[0], hd[0], 0.35), by = sh[1] + 1; ell(c, bx - 4, by, 4, 3, SAT.teal); ell(c, bx + 4, by, 4, 3, SAT.teal); R(c, bx - 1, by - 2, 3, 4, '#2c7a72'); for (let k = 1; k < 4; k++) R(c, lerp(sh[0], hip[0], k * 0.25), lerp(sh[1], hip[1], k * 0.25) + 3, 2, 2, '#ffd970'); }
  const front1 = ik(sh[0] + 7, sh[1] + 2, hr[0], hr[1], 18, 19, -1); if (cane && !back) drawCane(); stripeLimb(front1, 4, S1, S2); ell(c, hr[0], hr[1], 3, 3, glove);
  limb(c, [[sh[0], sh[1]], hd], 4, dark ? '#07040b' : '#3a2438'); const fr2 = o.look != null ? o.look : d * 0.8;
  if (back) { ell(c, hd[0], hd[1], 13, 14, SAT.ink); ell(c, hd[0], hd[1], 12, 13, dark ? '#0b0711' : '#cdb795'); limb(c, [[hd[0] - 12, hd[1] - 2], [hd[0] + 12, hd[1] - 2]], 1, '#5a4040'); satHatSmall(c, hd, dark); }
  else satFace(c, hd[0], hd[1], 12, { expr: dark ? 'void' : face, tilt, lx: fr2, hat: !dark, hollow: o.hollow, blink: o.blink });
  if (p === 'count') { stripeLimb(back1, 4, D1, '#c9a4a4'); stripeLimb(front1, 4, S1, S2); ell(c, hl[0], hl[1] - 1, 5, 5, glove); ell(c, hr[0], hr[1] - 1, 5, 5, glove); for (let i = 0; i < 3; i++) { R(c, hl[0] - 3 + i * 3, hl[1] - 7, 2, 5, glove); R(c, hr[0] - 3 + i * 3, hr[1] - 7, 2, 5, glove); } }
  // contour, then blit
  satO.globalCompositeOperation = 'source-over'; satO.clearRect(0, 0, 152, 152); for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) satO.drawImage(satCv, a, b); satO.globalCompositeOperation = 'source-in'; satO.fillStyle = dark ? '#000' : SAT.ink; satO.fillRect(0, 0, 152, 152); satO.globalCompositeOperation = 'source-over'; satO.drawImage(satCv, 1, 1);
  const k = o.scale || 1; g.globalAlpha = o.alpha == null ? 1 : o.alpha; if (o.cut) { g.save(); g.beginPath(); g.rect(o.cut[0], o.cut[1], o.cut[2], o.cut[3]); g.clip(); } g.drawImage(satOut, 0, 0, 152, 152, Math.round(x - 76 * k), Math.round(y - 147 * k), Math.round(152 * k), Math.round(152 * k)); if (o.cut) g.restore(); g.globalAlpha = 1; return satOut;
}
function satHatSmall(c, hd, dark) { for (let i = 0; i < 9; i++) R(c, hd[0] + 5 + (9 - i) * 0.3 - i * 0.4, hd[1] - 21 + i, i * 0.8 + 1, 1, dark ? '#0b0711' : i % 4 < 2 ? SAT.pink : SAT.cream); }
/* the original shape underneath: PLAYER 0 */
const zeroCv = make(20, 38, g => { const k = '#07060c'; ell(g, 10, 6, 5, 6, k); R(g, 9, 11, 3, 4, k); R(g, 4, 14, 12, 3, k); R(g, 3, 15, 14, 3, k); R(g, 5, 17, 10, 9, k); R(g, 2, 16, 2, 17, k); R(g, 16, 16, 2, 17, k); R(g, 6, 25, 3, 13, k); R(g, 11, 25, 3, 13, k); });
function drawZero(g, x, y, eyes, fuzz = 1, e2 = null) {
  x = Math.round(x) - 10; y = Math.round(y) - 38; const s = Math.floor(T * 12) * 91; for (let r = 0; r < 38; r++) { const n = Math.sin(r * 12.9 + s) * 43758.5, o = (n - Math.floor(n)) > 1 - 0.16 * fuzz ? (r % 2 ? 1 : -1) * Math.ceil(fuzz) : 0; g.drawImage(zeroCv, 0, r, 20, 1, x + o, y + r, 20, 1); }
  if (eyes > 0) { const q = e2 || g; q.globalAlpha = eyes; for (const ex of [6, 11]) { R(q, x + ex, y + 4, 3, 4, '#fff'); R(q, x + ex + 1, y + 5, 1, 2, '#07060c'); } q.globalAlpha = 1; }
}
