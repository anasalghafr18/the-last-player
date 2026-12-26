/* the arcade: where you wake up, and the oldest room in the game */
'use strict';
const CAB = [
  { id: 'breath', name: 'BREATH', side: '#2f5d50', trim: '#8fd8a8', mq: '#0c2a22', body: '#1d3a33' },
  { id: 'runner', name: 'GLITCH', side: '#8e2b4f', trim: '#ff7a4a', mq: '#ff6a3c', body: '#5b1c37', on: 1 },
  { id: 'pixels', name: 'PIXELS', side: '#2a5f86', trim: '#9fe8f2', mq: '#7fdcec', body: '#1c4060', on: 1 },
  { id: 'look', name: 'LOOK', side: '#6a5a2c', trim: '#e3c66a', mq: '#e3c66a', body: '#453a1c' },
  { id: 'gravity', name: 'ZERO-G', side: '#4b3c86', trim: '#b9a5ff', mq: '#1a1533', body: '#32285c' },
  { id: 'memory', name: 'MEMORY', side: '#6b3d63', trim: '#e89ad6', mq: '#2a1526', body: '#472842' },
  { id: 'zero', name: '', side: '#1a171f', trim: '#2b2733', mq: '#0a090d', body: '#131117' }
];
const CW = 32, CH = 52;
function cabinet(c, dead) {
  const [cv, g] = mk(CW, CH);
  R(g, 1, 0, 30, 51, '#0b0910'); R(g, 0, 2, 32, 48, '#0b0910');
  R(g, 1, 2, 30, 48, c.side); R(g, 1, 2, 1, 48, c.trim); R(g, 30, 2, 1, 48, '#0008');
  R(g, 3, 1, 26, 9, '#08070b'); R(g, 4, 2, 24, 7, dead ? '#1c1822' : c.mq);
  if (c.name) tiny(g, c.name, 16, 3, dead ? '#3b3344' : c.on ? '#1c0a14' : c.trim, { align: 'c' });
  R(g, 3, 11, 26, 20, '#0d0b12'); R(g, 5, 12, 22, 17, '#1b1821'); R(g, 6, 13, 20, 15, '#050408');
  R(g, 1, 31, 30, 6, '#2a2633'); R(g, 1, 31, 30, 1, '#4b4459'); R(g, 1, 36, 30, 1, '#0a0810');
  R(g, 8, 29, 1, 4, '#bdb6c8'); R(g, 7, 28, 3, 2, c.on || !dead ? '#e5484d' : '#6a3034'); [[17, '#f2c14e'], [21, '#58c4dd'], [25, '#e5484d']].forEach(([x, k]) => R(g, x, 33, 2, 2, dead ? '#4a4456' : k));
  R(g, 3, 37, 26, 13, c.body); R(g, 3, 37, 26, 1, '#0006'); R(g, 11, 40, 10, 8, '#17141d'); R(g, 12, 41, 3, 6, '#2c2836'); R(g, 17, 41, 3, 6, '#2c2836'); R(g, 13, 42, 1, 2, dead ? '#3b2224' : '#e5484d'); R(g, 18, 42, 1, 2, dead ? '#3b2224' : '#e5484d');
  R(g, 4, 39, 5, 1, c.trim); R(g, 4, 41, 3, 1, c.trim); R(g, 23, 39, 5, 1, c.trim); R(g, 25, 41, 3, 1, c.trim); R(g, 1, 49, 30, 2, '#08060b');
  if (dead) { g.fillStyle = '#6d6880'; [[8, 15], [9, 16], [10, 17], [11, 17], [12, 18], [13, 20], [14, 21], [12, 16], [13, 15], [10, 19], [9, 21]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); }
  return cv;
}
const CabArt = CAB.map(c => cabinet(c, false)), DeadArt = [0, 3, 5, 4].map(i => cabinet({ ...CAB[i], name: '' }, true));

/* what each little screen shows while nobody is near (20x15) */
function cabScreen(g, i, x, y, t, msg) {
  g.save(); g.beginPath(); g.rect(x, y, 20, 15); g.clip(); const f = Math.floor(t * 8);
  if (msg) { R(g, x, y, 20, 15, msg.bg || '#1a0509'); const L = msg.lines, top = Math.round((15 - L.length * 6 + 1) / 2); L.forEach((l, k) => tiny(g, l, x + 10, y + top + k * 6, msg.col || '#ff4d5a', { align: 'c' })); }
  else if (i === 1) { R(g, x, y, 20, 15, '#33102f'); R(g, x, y + 5, 20, 6, '#7e1f43'); ell(g, x + 14, y + 6, 3, 3, '#ff8a4a'); R(g, x, y + 11, 20, 4, '#16060f'); for (let k = 0; k < 3; k++) R(g, x + ((k * 9 - f * 2) % 27 + 27) % 27 - 3, y + 9, 2, 2, '#ff4d6d'); const j = (t * 1.4 % 1) < 0.4 ? 3 : 0; R(g, x + 4, y + 8 - j, 2, 3, '#fff'); if (Math.floor(t * 1.5) % 4 === 3) tiny(g, 'PLAY', x + 10, y + 2, '#ffe9d0', { align: 'c' }); }
  else if (i === 2) { R(g, x, y, 20, 15, '#07202e'); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { const v = (a * 7 + b * 13 + Math.floor(t * 1.3)) % 6; R(g, x + 1 + a * 4, y + 1 + b * 4, 3, 3, v === 0 ? '#9fe8f2' : v === 1 ? '#050a10' : '#123c52'); } R(g, x + 1 + (f % 5) * 4, y + 13, 3, 1, '#ff5d73'); }
  else if (i === 6) { R(g, x, y, 20, 15, '#020203'); if (Math.floor(t * 1.4) % 2) R(g, x + 3, y + 5, 2, 4, '#c8c2d4'); }
  else { R(g, x, y, 20, 15, '#08070b'); if (Math.floor(t * 0.7 + i * 1.7) % 5 < 3) { tiny(g, 'SORRY', x + 10, y + 5, '#5d5468', { align: 'c' }); } }
  g.restore();
}
const RW = 640, RH = 400, WALL = 80, SPR = {};
const rowX = i => 80 + i * 48;
const DOOR = { x: 444, y: 24, w: 56, h: 56 };

const roomCv = (() => {
  const [c, g] = mk(RW, RH), r = seeded(1989), q = (a, b) => a + r() * (b - a), qi = (a, b) => Math.floor(q(a, b + 1));
  // carpet
  R(g, 0, WALL, RW, RH - WALL, '#4e3f50'); for (let i = 0; i < 2600; i++) R(g, r() * RW, WALL + r() * 320, 1, 1, r() < 0.5 ? '#463848' : '#58485a');
  const cols = ['#3fa898', '#cf4f74', '#d9a53c', '#7d8fc4'];
  for (let i = 0; i < 230; i++) {
    const x = qi(18, 612), y = qi(WALL + 6, 382), k = cols[qi(0, 3)], t = qi(0, 4); g.fillStyle = k;
    if (t === 0) { let a = r() * TAU, px = x, py = y; for (let j = 0; j < 14; j++) { g.fillRect(px | 0, py | 0, 2, 1); a += Math.sin(j * 1.1 + i) * 0.9; px += Math.cos(a) * 1.6; py += Math.sin(a) * 1.2; } }
    else if (t === 1) { for (let j = 0; j < 5; j++) g.fillRect(x - j, y + j, j * 2 + 1, 1); g.fillStyle = '#4e3f50'; for (let j = 2; j < 4; j++) g.fillRect(x - j + 2, y + j, j * 2 - 3, 1); }
    else if (t === 2) { ell(g, x, y, 4, 3, k); ell(g, x, y, 2, 1, '#4e3f50'); } else if (t === 3) { for (let j = 0; j < 3; j++) g.fillRect(x + j * 3, y + (j % 2) * 2, 1, 1); } else { g.fillRect(x, y, 5, 1); g.fillRect(x + 2, y - 2, 1, 5); }
  }
  // snack corner tiles
  for (let y = 278; y < 388; y += 11) for (let x = 474; x < 624; x += 14) R(g, x, y, 14, 11, ((x - 474) / 14 + (y - 278) / 11) % 2 ? '#7d7488' : '#463c58'); R(g, 472, 276, 152, 2, '#8a6a3a'); R(g, 472, 276, 2, 112, '#8a6a3a');
  // stains, tickets, tokens, worn paths
  g.globalAlpha = 0.22; for (let i = 0; i < 20; i++) ell(g, q(30, 610), q(110, 380), qi(6, 18), qi(4, 9), '#140f26'); g.globalAlpha = 1;
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.45; const x = rowX(i) + 16; ell(g, x - 4, 104, 3, 5, '#241d42'); ell(g, x + 4, 104, 3, 5, '#241d42'); g.globalAlpha = 1; }
  for (let i = 0; i < 26; i++) { const x = qi(24, 606), y = qi(100, 380); R(g, x, y, 4, 2, '#e8935a'); R(g, x + 1, y, 1, 2, '#a85a34'); } for (let i = 0; i < 14; i++) { const x = qi(24, 606), y = qi(100, 380); R(g, x, y, 2, 2, '#ffd970'); }
  // cables: every machine feeds the last one
  for (let i = 0; i < 6; i++) { const y0 = 95 + (i % 3); g.fillStyle = '#15111f'; let y = y0; for (let x = rowX(i) + 26; x < rowX(6) + 8; x++) { y = y0 + Math.round(Math.sin(x * 0.07 + i) * 1.5) + 1; g.fillRect(x, y, 1, 1); } }
  // back wall
  R(g, 0, 0, RW, WALL, '#5a4a5c'); for (let x = 0; x < RW; x += 16) { R(g, x, 6, 1, 58, '#4b3d4e'); R(g, x + 1, 6, 1, 58, '#67566a'); } R(g, 0, 0, RW, 5, '#1a1426'); R(g, 0, 5, RW, 1, '#2c223d');
  R(g, 0, 60, RW, 20, '#3f3142'); R(g, 0, 59, RW, 1, '#80697c'); R(g, 0, 78, RW, 2, '#1c1529'); for (let x = 8; x < RW; x += 32) R(g, x, 64, 24, 10, '#4a3b4d');
  // side walls and front lip
  R(g, 0, 0, 16, RH, '#16101f'); R(g, 15, 5, 1, RH, '#3b2e50'); R(g, 624, 0, 16, RH, '#16101f'); R(g, 624, 5, 1, RH, '#3b2e50'); R(g, 0, 388, RW, 12, '#16101f'); R(g, 16, 388, 608, 1, '#3b2e50');
  g.fillStyle = 'rgba(10,6,20,.45)'; g.fillRect(16, 80, 608, 5); g.fillRect(16, 80, 4, 308);
  R(g, 300, 388, 40, 12, '#ffe9c0'); R(g, 302, 383, 36, 8, '#a85a48'); R(g, 304, 385, 32, 4, '#c97a5c');
  // wall dressing: faded posters, a pennant string
  [[26, 14, '#7a3a52'], [586, 14, '#3a6a72'], [606, 30, '#7a6a3a']].forEach(([x, y, k], i) => { R(g, x, y, 14, 20, '#d9cfb8'); R(g, x + 1, y + 1, 12, 13, k); R(g, x + 3, y + 16, 8, 1, '#554'); });
  for (let i = 0; i < 12; i++) { const x = 330 + i * 9, y = 9 + Math.round(Math.sin(i / 11 * Math.PI) * 6); R(g, x - 4, y, 9, 1, '#cfc4b0'); g.fillStyle = cols[i % 4]; for (let j = 0; j < 5; j++) g.fillRect(x - 2 + (j >> 1), y + 1 + j, 5 - (j >> 1) * 2, 1); }
  return c;
})();

(function buildProps() {
  let c, g;
  [c, g] = mk(34, 58); R(g, 0, 0, 34, 57, '#0c0a11'); R(g, 1, 1, 32, 55, '#a33446'); R(g, 1, 1, 32, 2, '#d85a64'); R(g, 3, 4, 20, 36, '#0f1420'); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { R(g, 5 + x * 4 + x, 6 + y * 7, 3, 5, '#d9486a'); R(g, 5 + x * 5, 7 + y * 7, 3, 1, '#f3d9c0'); } R(g, 25, 8, 6, 9, '#241f2b'); R(g, 26, 20, 4, 1, '#ddd'); R(g, 4, 43, 18, 8, '#16121c'); R(g, 0, 56, 34, 2, '#07060a'); SPR.vend = c;
  [c, g] = mk(24, 42); R(g, 0, 0, 24, 41, '#0c0a11'); R(g, 1, 1, 22, 39, '#6d7884'); R(g, 1, 1, 22, 2, '#9aa6b1'); R(g, 3, 4, 18, 8, '#1d2530'); tiny(g, 'COINS', 12, 6, '#f2c14e', { align: 'c' }); R(g, 5, 16, 14, 2, '#22262d'); R(g, 6, 24, 12, 8, '#181c22'); R(g, 0, 40, 24, 2, '#07060a'); SPR.change = c;
  [c, g] = mk(58, 68); R(g, 0, 0, 58, 67, '#0c0a11'); R(g, 1, 1, 56, 65, '#3e8f94'); R(g, 1, 1, 56, 2, '#7fd0cf'); R(g, 3, 4, 52, 11, '#123238'); R(g, 4, 18, 14, 46, '#2c6b70'); R(g, 6, 21, 10, 14, '#0f1c20'); R(g, 7, 22, 8, 5, '#c9b9a0'); R(g, 7, 29, 8, 5, '#a89a86'); R(g, 20, 17, 35, 49, '#050508'); R(g, 20, 17, 35, 2, '#8a8f98'); for (let x = 0; x < 34; x += 4) { R(g, 21 + x, 19, 3, 37, '#7e2342'); R(g, 23 + x, 19, 1, 37, '#4f1429'); } R(g, 26, 58, 22, 5, '#3a2b22'); R(g, 0, 66, 58, 2, '#07060a'); SPR.booth = c;
  [c, g] = mk(34, 56); R(g, 0, 0, 34, 55, '#0c0a11'); R(g, 1, 1, 32, 53, '#d08a2e'); R(g, 1, 1, 32, 8, '#f0b04a'); tiny(g, 'WINNER', 17, 3, '#7a1d2c', { align: 'c' }); R(g, 3, 10, 28, 25, '#101826'); R(g, 4, 11, 26, 1, '#3a4a60'); R(g, 1, 36, 32, 4, '#8a5418'); R(g, 8, 34, 1, 4, '#ddd'); R(g, 7, 33, 3, 2, '#e5484d'); R(g, 20, 42, 9, 9, '#0f0c14'); R(g, 0, 54, 34, 2, '#07060a'); SPR.claw = c;
  [c, g] = mk(98, 56); R(g, 1, 0, 96, 42, '#0c0a11'); R(g, 2, 1, 94, 40, '#24506e'); R(g, 6, 5, 86, 32, '#c9dbe2'); for (let x = 10; x < 90; x += 6) for (let y = 8; y < 36; y += 6) R(g, x, y, 1, 1, '#9fb6c0'); R(g, 48, 5, 2, 32, '#d8504f'); ell(g, 49, 21, 8, 7, '#d8504f'); ell(g, 49, 21, 7, 6, '#c9dbe2'); R(g, 4, 13, 3, 16, '#0c0a11'); R(g, 91, 13, 3, 16, '#0c0a11'); R(g, 1, 42, 96, 7, '#17384f'); R(g, 8, 49, 6, 6, '#0c0a11'); R(g, 84, 49, 6, 6, '#0c0a11'); SPR.hockey = c;
  [c, g] = mk(26, 86); R(g, 0, 0, 26, 85, '#0c0a11'); R(g, 1, 0, 24, 84, '#6a5a6e'); R(g, 1, 0, 3, 84, '#86748a'); R(g, 21, 0, 4, 84, '#52444f'); R(g, 0, 78, 26, 7, '#3d313d'); SPR.pillar = c;
  [c, g] = mk(26, 86); g.drawImage(SPR.pillar, 0, 0); R(g, 5, 34, 15, 20, '#e8b04a'); R(g, 6, 36, 13, 2, '#a3182f'); R(g, 6, 40, 13, 3, '#3a1420'); for (let i = 0; i < 4; i++) R(g, 7, 45 + i * 2, 9 + (i % 2) * 2, 1, '#8a5a2a'); R(g, 11, 33, 3, 2, '#eee'); SPR.pillarF = c;
  [c, g] = mk(116, 54); R(g, 0, 0, 116, 53, '#0c0a11'); R(g, 1, 1, 114, 51, '#6b4a34'); for (let k = 0; k < 3; k++) { R(g, 4, 4 + k * 16, 108, 13, '#2a1a18'); R(g, 4, 16 + k * 16, 108, 1, '#93684a'); } const s = seeded(7), pc = ['#e58aa8', '#8ac6e5', '#e5cf8a', '#a8e58a', '#c08ae5']; for (let k = 0; k < 3; k++) for (let x = 0; x < 9; x++) { if (s() < 0.2) continue; const px = 8 + x * 11, py = 7 + k * 16, q = pc[Math.floor(s() * 5)]; ell(g, px + 3, py + 6, 4, 3, q); ell(g, px + 3, py + 2, 3, 2, q); R(g, px + 1, py + 1, 1, 1, '#1a1118'); R(g, px + 4, py + 1, 1, 1, '#1a1118'); } R(g, 48, 4, 20, 12, '#2a1a18'); R(g, 49, 5, 18, 10, '#f3e6c4'); tiny(g, 'WAY', 58, 5, '#a3182f', { align: 'c' }); tiny(g, 'OUT', 58, 10, '#a3182f', { align: 'c' }); SPR.shelf = c;
  [c, g] = mk(142, 36); R(g, 0, 0, 142, 35, '#0c0a11'); R(g, 1, 1, 140, 11, '#a98660'); R(g, 1, 1, 140, 2, '#cba980'); R(g, 1, 12, 140, 21, '#5c3f2f'); R(g, 5, 14, 132, 14, '#1c2a38'); R(g, 5, 14, 132, 1, '#6f8ba0'); const s2 = seeded(12); for (let x = 0; x < 20; x++) { const k = pc[Math.floor(s2() * 5)], w = 3 + Math.floor(s2() * 3), h = 3 + Math.floor(s2() * 5); R(g, 9 + x * 6.4, 27 - h, w, h, k); } R(g, 14, 15, 1, 12, '#9fb6c0'); R(g, 70, 14, 2, 14, '#5c3f2f'); R(g, 0, 33, 142, 3, '#07060a'); R(g, 14, 3, 16, 6, '#e8e0cc'); tiny(g, 'BELL', 15, 4, '#a3182f'); ell(g, 38, 6, 3, 2, '#f2c14e'); SPR.counter = c;
  [c, g] = mk(16, 21); R(g, 1, 3, 14, 18, '#0c0a11'); R(g, 2, 4, 12, 16, '#5a6470'); for (let x = 3; x < 13; x += 3) R(g, x, 5, 1, 14, '#444d57'); R(g, 0, 2, 16, 3, '#7b8794'); R(g, 5, 0, 5, 3, '#e9dcd8'); R(g, 7, 1, 2, 1, '#b5a5a0'); SPR.trash = c;
  [c, g] = mk(58, 22); R(g, 0, 6, 58, 6, '#0c0a11'); R(g, 1, 7, 56, 3, '#b0573c'); R(g, 1, 10, 56, 1, '#7e3a28'); R(g, 4, 12, 4, 9, '#2b2731'); R(g, 50, 12, 4, 9, '#2b2731'); R(g, 34, 0, 13, 10, '#1d2f63'); R(g, 35, 1, 11, 8, '#3f63c4'); R(g, 37, 4, 7, 4, '#2d4a98'); R(g, 38, 0, 5, 1, '#6f8fe0'); R(g, 40, 5, 1, 1, '#f2c14e'); SPR.bench = c;
  [c, g] = mk(46, 32); ell(g, 23, 12, 22, 11, '#0c0a11'); ell(g, 23, 11, 21, 10, '#e9dfd0'); ell(g, 23, 12, 20, 9, '#d9ccc0'); R(g, 21, 22, 4, 9, '#2b2731'); R(g, 15, 30, 16, 2, '#0c0a11'); R(g, 14, 4, 18, 11, '#fff2dc'); R(g, 14, 4, 18, 3, '#f08aa8'); R(g, 14, 10, 18, 1, '#f08aa8'); for (let i = 0; i < 9; i++) R(g, 14 + i * 2, 1, 1, 3, i % 2 ? '#8ac6e5' : '#e5cf8a'); for (const [x, k] of [[4, '#d8508c'], [37, '#3fb0a6']]) for (let j = 0; j < 6; j++) R(g, x - (j >> 1) + 2, 5 + j, (j >> 1) * 2 + 1, 1, k); SPR.table = c;
  [c, g] = mk(14, 14); ell(g, 7, 4, 6, 3, '#0c0a11'); ell(g, 7, 3, 5, 2, '#c23a3f'); R(g, 6, 6, 2, 6, '#8a8f98'); R(g, 3, 12, 8, 1, '#0c0a11'); SPR.stool = c;
  [c, g] = mk(18, 9); R(g, 0, 2, 18, 6, '#7e2230'); R(g, 1, 1, 16, 5, '#c23a3f'); R(g, 8, 1, 2, 5, '#ece4d2'); R(g, 11, 2, 5, 3, '#f3e6c4'); R(g, 13, 3, 1, 1, '#a3182f'); SPR.vest = c;
  [c, g] = mk(9, 7); R(g, 0, 1, 8, 6, '#0006'); R(g, 1, 0, 8, 6, '#efe6d2'); R(g, 2, 2, 5, 1, '#7d7488'); R(g, 2, 4, 4, 1, '#7d7488'); SPR.paper = c;
})();
AREAS.arcade = {
  w: 640, h: 400, name: "Saturday's", sub: () => ['Family fun since Saturday.', 'One lamp lit.', 'Two lamps lit.', 'All three lamps are lit.'][lamps()], music: w => 'arcade' + (Run.act >= 3 ? 3 : Run.act ? 1 : 0), amb: 'hum', start: [320, 372], demoGoal: [384, 110], punch: 0.28,
  ambientCol: () => ['#5a5470', '#4a4664', '#403c5a', '#34304c'][Run.act], surf: (x, y) => x > 474 && y > 278 ? 'tile' : 'carpet',
  build(w) {
    w.ground = { c: roomCv }; w.wall(0, 0, 640, 84); w.wall(0, 0, 18, 400); w.wall(622, 0, 18, 400); w.wall(0, 387, 300, 13); w.wall(340, 387, 300, 13); const st = Run.act; w.zone(300, 388, 40, 14, { auto: () => arcadeLeave(w), when: () => Run.intro }); w.zone(300, 388, 40, 14, { auto: () => { w.y = 382; think('Not yet. Look around first.'); }, when: () => !Run.intro });
    const say = (k, L) => { const n = Run.seen[k] || 0; Run.seen[k] = n + 1; think(L[Math.min(n, L.length - 1)]); };
    CAB.forEach((c, i) => w.prop(CabArt[i], rowX(i), 94, { solid: [0, -16, CW, 16], act: () => useCabinet(w, i), label: () => cabLabel(i), cab: i, draw: drawCabinet }));
    w.prop(SPR.vend, 26, 94, { solid: [0, -16, 34, 16], label: 'VENDING MACHINE', act: () => say('vend', ['Every can is the same flavour: SATURDAY.', 'Your reflection in the glass stands a little closer to it than you do.', 'Sold out. All of it, every row, sold out.']), draw(g, E, x, y, p, w) { if (w.power > 0.25 && Run.act < 3) { E.globalAlpha = 0.28; R(E, x + 3, y + 4, 20, 36, '#8fd0ff'); E.globalAlpha = 1; } } });
    w.prop(SPR.change, 560, 94, { solid: [0, -14, 24, 14], label: 'CHANGE MACHINE', act: () => { if (once('changeT')) { think('Nine tickets in the tray, and one token. GOOD FOR ONE MORE.', () => { gain(9); if (!has('token')) Run.items.push('token'); saveRun(); }); } else say('change', ['The tray is empty now. You never took them.']); } });
    w.prop(SPR.booth, 20, 216, { solid: [0, -28, 58, 28], label: 'PHOTO BOOTH', act: () => useBooth(w), draw(g, E, x, y, p, w) { if (w.boothFeet) for (const q of [30, 39]) { R(g, x + q, y + 58, 5, 8, '#e4e0d4'); R(g, x + q, y + 56, 4, 3, '#334d70'); } if (w.power > 0.25) { E.globalAlpha = 0.9; tiny(E, 'PHOTOS', x + 29, y + 7, Math.sin(T * 2) > -0.7 ? '#bff4ec' : '#4a8a88', { align: 'c' }); E.globalAlpha = 1; } } });
    w.prop(SPR.claw, 128, 218, { solid: [0, -18, 34, 18], label: 'CLAW MACHINE', act: () => Game.over.length || Game.push(new Claw(w)), draw(g, E, x, y, p, w) { const s = seeded(3); for (let i = 0; i < 9; i++) { const k = ['#e58aa8', '#8ac6e5', '#a8e58a', '#c08ae5'][Math.floor(s() * 4)], px = x + 5 + (i % 5) * 5 + (i > 4 ? 2 : 0), py = y + 29 - (i > 4 ? 5 : 0); ell(g, px + 2, py + 3, 3, 2, k); ell(g, px + 2, py, 2, 2, k); R(g, px + 1, py, 1, 1, '#111'); R(g, px + 3, py, 1, 1, '#111'); } const hx = x + 17 + Math.round(Math.sin(T * 0.4) * 6); R(g, hx, y + 11, 1, 3, '#ccd'); R(g, hx - 2, y + 14, 5, 1, '#ccd'); R(g, hx - 2, y + 14, 1, 3, '#ccd'); R(g, hx + 2, y + 14, 1, 3, '#ccd'); } });
    w.puck = { x: 0.5, y: 0.5, vx: 0, vy: 0 }; w.prop(SPR.hockey, 231, 226, { solid: [0, -42, 98, 42], label: 'PLAY AIR HOCKEY', act: () => { Sound.play('boot'); saveRun(); Game.go(() => new Hockey()); }, draw(g, E, x, y, p, w) { const q = w.puck; ell(g, x + 6 + q.x * 86, y + 5 + q.y * 32, 3, 2, '#1b1420'); ell(g, x + 6 + q.x * 86, y + 4 + q.y * 32, 2, 1, '#e5484d'); for (const [a, c] of [[80, '#3fb0a6'], [18, '#f2ad35']]) { ell(g, x + a, y + 21, 4, 3, '#1b1420'); ell(g, x + a, y + 19, 3, 2, c); } tiny(E, `${Math.min(7, Meta.hockey || 0)}  7`, x + 49, y + 43, '#ff6a5a', { align: 'c' }); } });
    w.prop(SPR.pillarF, 170, 302, { solid: [0, -16, 26, 16], fade: true, label: 'READ FLYER', act: () => getNote(w, 1) }); w.prop(SPR.pillar, 420, 256, { solid: [0, -16, 26, 16], fade: true });
    for (let i = 0; i < 4; i++) w.prop(DeadArt[i], 232 + i * 35, 322, { solid: [0, -14, 35, 14], fade: true, label: 'DEAD MACHINE', act: () => say('dead', ['Dead. Your face is in the cracked glass. It blinks a moment after you do.', 'Unplugged, and still warm.', 'The high score table is burned into the glass. First place: ANAS. The rest is scratched out.']), draw(g, E, x, y, p) { if (Run.act >= 1 && Math.floor(T * 0.35 + i * 1.3) % 6 === 0 && p.a > 0.9) { R(E, x + 11, y + 17, 3, 5, '#cfd4e8'); R(E, x + 18, y + 17, 3, 5, '#cfd4e8'); R(E, x + 12, y + 18, 1, 3, '#000'); R(E, x + 19, y + 18, 1, 3, '#000'); } } });
    w.prop(SPR.shelf, 500, 172, { solid: [0, -16, 116, 16], label: 'PRIZES', act: () => say('shelf', ['Top prize: ONE (1) WAY OUT. 9,999,999 tickets.', 'The toys on the bottom row have been turned to face the wall. By themselves, you think.']) }); w.prop(SPR.counter, 482, 264, { solid: [0, -22, 142, 22], fade: true, label: () => st >= 3 ? 'LOOK' : 'PRIZE COUNTER', act: () => st >= 3 ? say('vest', ['His vest, folded neatly. The name tag just says 8.', 'He folded it a long time ago. There is dust on it.']) : talkAttendant(w) });
    w.prop(SPR.trash, 408, 332, { solid: [1, -9, 14, 9], label: 'SEARCH TRASH', act: () => Run.notes.includes(6) ? think('Popcorn, cups, and about a hundred more invoices.') : getNote(w, 6) }); w.prop(SPR.bench, 40, 342, { solid: [0, -11, 58, 11], label: 'BACKPACK', act: () => Run.notes.includes(3) ? think("A child's backpack. The lunch inside is still cold.") : getNote(w, 3) });
    w.prop(SPR.table, 522, 346, { solid: [2, -12, 42, 12], label: 'BIRTHDAY TABLE', act: () => say('table', st >= 2 ? ['Someone has blown out the candles.', 'One slice is gone. The knife is clean.'] : ['HAPPY 9TH BIRTHDAY MILO. The candles are lit.', 'Nine candles. The wax is not getting any lower.']), draw(g, E, x, y) { if (Run.act < 2) for (let i = 0; i < 9; i++) R(E, x + 14 + i * 2, y - (Math.floor(T * 9 + i * 3) % 3 === 0 ? 1 : 0), 1, 1, i % 2 ? '#ffd27a' : '#fff1c0'); } }); for (const [x, y] of [[292, 342], [206, 246], [352, 132]]) w.prop(SPR.stool, x, y, { solid: [2, -5, 10, 5], low: true });
    for (const [i, x, y] of [[0, 342, 348], [2, 598, 238], [5, 296, 296]]) if (!Run.notes.includes(i)) { const p = w.prop(SPR.paper, x, y, { flat: true, cast: false, bias: -6, label: 'PICK UP', act: () => { p.gone = true; getNote(w, i); }, draw(g, E, px, py) { const k = (T * 0.8 + i) % 2; if (k < 0.3) { const s = k < 0.1 || k > 0.2 ? 0 : 1; R(E, px + 6 - s, py + 1, 1 + s * 2, 1, '#fff'); R(E, px + 6, py + 1 - s, 1, 1 + s * 2, '#fff'); } } }); }
    w.zone(DOOR.x + 8, 76, 40, 12, { label: () => st >= 3 ? 'LEAVE' : 'EXIT', act: () => useExit(w) }); w.zone(520, 76, 18, 10, { label: 'CLOCK', act: () => say('clock', ['11:59. The second hand keeps trying.', 'Still 11:59.']) });
    [[120, 170], [300, 150], [500, 200], [180, 320], [400, 330], [570, 330]].forEach(([x, y], i) => w.light(x, y, 124, i === 5 ? '#8a7460' : '#7f8c84', [1, 0.75, 0.6, 0][Math.min(3, st)], l => w.power * w.flick(l))); w.light(rowX(1) + 16, 98, 74, '#c2486a', 0.9); w.light(rowX(2) + 16, 98, 74, '#3f9cc2', 0.9); if (Run.items.includes('stick') || Run.seen.stickin) w.light(rowX(3) + 16, 98, 66, '#a88a3a', 0.8); w.light(43, 96, 62, '#5a7da8', st < 3 ? 0.9 : 0); w.light(50, 206, 56, '#3f8f8c', 0.7); w.light(145, 214, 46, '#9a6a30', 0.7); w.light(556, 232, 84, '#b08a54', st < 3 ? 1 : 0); w.light(545, 326, 78, '#e08a3a', st < 2 ? 0.9 : 0, l => 0.9 + 0.1 * Math.sin(T * 13)); w.light(240, 24, 130, '#8a2f58', 0.8);
    w.doorOpen = 0; w.lampLit = [Run.runner, Run.pixels, Run.look].map(v => v ? 1 : 0); w.lampLit.sort((a, b) => b - a); w.boothFeet = st === 1 && !Run.seen.feet; w.stay = 0; if (st < 3) FOLK.attendant(w); if (st >= 3) { w.figs = [0, 1, 2, 3, 4, 5]; w.doorOpen = 1; w.power = 0.75; w.stay = 1e9; }
  },
  enter(w, o) { if (o.wake) wakeUp(w); else if (o.won) lampScene(w, o.won); },
  update(w, dt) { if (!Run.intro && w.y < 236 && w.x > 60 && w.x < 470) sevenScreens(w); if (w.figs && !w.figTurn && w.x > 396 && w.y < 170) { w.figTurn = 1; Sound.play('sting'); FX.hit(0.35, 2); } },
  ambient(w, dt) { if (w.stay > 0) w.stay -= dt; else if (Math.random() < dt * 0.02) w.stay = rnd(1.4, 3.5); const p = w.puck; if (p && (p.vx || p.vy)) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0.05 || p.x > 0.95) { p.vx *= -0.86; p.x = clamp(p.x, 0.05, 0.95); Sound.play('puck', 0); } if (p.y < 0.08 || p.y > 0.92) { p.vy *= -0.86; p.y = clamp(p.y, 0.08, 0.92); } p.vx *= 1 - dt * 0.35; p.vy *= 1 - dt * 0.35; if (Math.abs(p.vx) < 0.08) p.vx = p.vy = 0; } if (w.lampGlow > 0) w.lampGlow -= dt * 0.5; },
  under: drawArcadeWall,
  lit(w, put) { if (w.msg) for (const i in w.msg) put(rowX(+i) + 16, 92, 64, '#c23044', 0.95); if (w.lampGlow > 0) put(472, 30, 120, '#3cf08a', w.lampGlow * 0.8); if (w.doorOpen > 0) { put(472, 90, 120, '#e8c88a', 0.95 * w.doorOpen); put(472, 130, 170, '#b08a54', 0.7 * w.doorOpen); const cx = Math.round(w.cam.x), cy = Math.round(w.cam.y); for (let i = 0; i < 60; i++) { LX.globalAlpha = 0.34 * w.doorOpen * (1 - i / 60); LX.fillStyle = '#f0d49a'; const q = 44 + i * 1.5; LX.fillRect(Math.round(472 - q / 2 - cx - i * 0.35), Math.round(82 + i * 1.8 - cy), Math.round(q), 2); } } else put(472, 40, 50, '#8a2a34', 0.7); if (w.figs) for (const i of w.figs) put(rowX(i) + 16, 98, 42, '#33405e', 0.7 + 0.3 * Math.random()); }
};
function cabLabel(i) { if (Run.act >= 3) return 'LOOK'; if (i === 1) return 'PLAY GLITCH RUNNER'; if (i === 2) return 'PLAY DEAD PIXELS'; if (i === 3) return Run.seen.stickin ? "PLAY DON'T LOOK BACK" : has('stick') ? 'FIT THE STICK' : 'LOOK'; return 'LOOK'; }
function drawCabinet(g, E, x, y, p, w) {
  const i = p.cab, c = CAB[i], m = w.msg && w.msg[i], live = c.on || (i === 3 && Run.seen.stickin), dark3 = Run.act >= 3; if (i === 3 && !Run.seen.stickin) R(g, x + 6, y + 27, 5, 6, c.body);
  if (m || (w.power > 0.25 && !w.hushed) || dark3) { if (dark3 && i < 6 && !m) { for (let k = 0; k < 15; k++) for (let q = 0; q < 20; q += 2) R(E, x + 6 + q, y + 13 + k, 2, 1, Math.random() < 0.5 ? '#26304a' : '#8fa0c8'); } else if (i === 3 && live && !m) { R(E, x + 6, y + 13, 20, 15, '#1a1408'); R(E, x + 13, y + 17, 6, 8, '#3a3014'); limb(E, [[x + 6, y + 13], [x + 13, y + 17]], 1, '#6a5a2c'); limb(E, [[x + 26, y + 13], [x + 19, y + 17]], 1, '#6a5a2c'); limb(E, [[x + 6, y + 28], [x + 13, y + 25]], 1, '#6a5a2c'); limb(E, [[x + 26, y + 28], [x + 19, y + 25]], 1, '#6a5a2c'); if (Math.floor(T) % 5 === 0) { R(E, x + 14, y + 19, 1, 2, '#fff'); R(E, x + 17, y + 19, 1, 2, '#fff'); } } else cabScreen(E, i, x + 6, y + 13, T + i, m); }
  if (live && w.power > 0.25 && !w.hushed && !dark3) { E.globalAlpha = 0.75 + 0.25 * Math.sin(T * 3 + i); R(E, x + 4, y + 2, 24, 7, c.mq); tiny(E, c.name, x + 16, y + 3, '#1c0a14', { align: 'c' }); E.globalAlpha = 1; } if (i === 6 && dark3 && !m) { R(E, x + 6, y + 13, 20, 15, '#020203'); satFace(E, x + 16, y + 20, 6, { hat: false, expr: 'wide' }); }
}
function drawArcadeWall(w, g, E, cx, cy) {
  if (cy > 84) return; const open = w.doorOpen, stay = w.stay > 0, L = 'SATURDAY', keep = [0, 2, 6, 7]; for (let i = 0; i < 8; i++) { const n = neon(L[i], 3, '#ff6f9c', '#7a1f45'), x = 168 + i * 18 - cx, y = 7 - cy; let on = stay || w.hushed ? keep.includes(i) : (i === 4 ? (T * 1.7 % 5 > 0.5) : true); if (w.power < 0.3 && !w.hushed && !w.figs) on = false; g.drawImage(tinted(n.tube, '#4a2a44'), x, y); if (on) { E.globalAlpha = 0.9; E.drawImage(n.core, x, y); E.drawImage(n.tube, x, y); E.globalAlpha = 1; } }
  const kx = 529 - cx, ky = 36 - cy; ell(g, kx, ky, 9, 9, '#1a1426'); ell(g, kx, ky, 7, 7, '#e9e0cc'); R(g, kx, ky - 6, 1, 6, '#2b2230'); R(g, kx - 1, ky - 4, 1, 4, '#2b2230'); R(g, kx - 1 - Math.floor(T) % 2, ky - 6, 1, 6, '#c22');
  const x = DOOR.x - cx, y = DOOR.y - cy; R(g, x - 4, y - 2, 64, 58, '#1a1426'); R(g, x - 3, y - 1, 62, 57, '#6b6474'); R(g, x, y + 2, 56, 54, '#07060b'); if (open > 0) { const q = Math.round(52 * open), gx = x + 28 - q / 2; for (let i = 0; i < 6; i++) { E.globalAlpha = 0.5 + i * 0.08; R(E, gx + i * 2, y + 2 + i, Math.max(0, q - i * 4), 54 - i, ['#6e5a3c', '#a98a58', '#d8b87c', '#f3dba4', '#fdeecb', '#fff8e6'][i]); } E.globalAlpha = 1; }
  const dw = Math.round(27 * (1 - open * 0.78)); for (const s of [0, 1]) { const dx = s ? x + 56 - dw - 1 : x + 1; R(g, dx, y + 3, dw, 53, '#8c3440'); R(g, dx, y + 3, dw, 1, '#c25a60'); R(g, s ? dx : dx + dw - 1, y + 3, 1, 53, '#4a1a24'); if (dw > 14) { R(g, dx + 5, y + 9, dw - 10, 15, '#1c1a28'); R(g, dx + 6, y + 10, 3, 13, '#39374c'); R(g, dx + 2, y + 32, dw - 4, 4, '#c9c4cf'); R(g, dx + 2, y + 35, dw - 4, 1, '#77727e'); } E.clearRect(dx, y + 3, dw, 53); }
  R(g, x + 12, y - 17, 32, 11, '#0d0b12'); tiny(E, 'EXIT', x + 28, y - 14, open > 0.5 ? '#5dffa0' : '#ff4d5a', { align: 'c' }); [-2, 5, 47].forEach((lx, i) => { const q = x + [0, 6, 48][i] - (i === 0 ? 4 : 0); R(g, q, y - 14, 6, 7, '#0d0b12'); R(g, q + 1, y - 13, 4, 5, '#3a2226'); if (w.lampLit[i]) { R(E, q + 1, y - 13, 4, 5, '#3cf08a'); R(E, q + 2, y - 12, 1, 2, '#e8fff0'); } });
  if (w.figs) for (const i of w.figs) { const fx = rowX(i) + 16 - cx, fy = 106 - cy, d = Math.hypot(rowX(i) + 16 - w.x, 106 - w.y); if (d < 30) { w.figs = w.figs.filter(q => q !== i); Sound.play('glitch', 0.4); continue; } const h = [0, 1, 6, 2, 1, 0][i], hh = 24 - h, c = '#0a0812'; R(g, fx - 4, fy - hh, 8, 7, c); R(g, fx - 6, fy - hh + 8, 12, 10 - (h >> 1), c); R(g, fx - 5, fy - 7, 4, 7, c); R(g, fx + 1, fy - 7, 4, 7, c); R(g, fx - 6, fy - hh + 6, 2, 4, c); R(g, fx + 4, fy - hh + 6, 2, 4, c); if (w.figTurn) { R(E, fx - 3, fy - hh + 2, 2, 3, '#fff'); R(E, fx + 1, fy - hh + 2, 2, 3, '#fff'); } }
}
