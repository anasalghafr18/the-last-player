/* the town's buildings. Each one is drawn for itself. Every painter returns
   {spr, w, h, door:[x,w], emis(E,x,y,on), lights:[[dx,dy,r,color,a]]} with the base line at the sprite's foot */
'use strict';
const BCACHE = {};
const BLD = {};
const neonStrip = (E, s, x, y, col, o = {}) => { caps.draw(E, s, x, y, col, o); };
function parapet(g, x, y, w, h, col) { const r = ramp(col); R(g, x, y, w, h, r[2]); R(g, x, y, w, 2, r[4]); R(g, x, y + h - 2, w, 2, r[1]); for (let i = 4; i < w - 4; i += 8) R(g, x + i, y + 4, 4, h - 8, r[1]); }
function flatRoof(g, x, y, w, h, col) { const r = ramp(col); R(g, x, y, w, h, r[1]); R(g, x + 3, y + 3, w - 6, h - 3, mix(col, r[1], 0.35)); for (let i = 0; i < w * h / 40; i++) R(g, x + 4 + hash2(i, 1) * (w - 9), y + 4 + hash2(i, 2) * (h - 6), 2, 1, hash2(i, 3) < 0.5 ? r[1] : r[3]); }
function acUnit(g, x, y) { R(g, x, y, 22, 14, '#9b93a8'); R(g, x, y, 22, 2, '#cfc8d6'); R(g, x + 20, y, 2, 14, '#6d6480'); ell(g, x + 8, y + 8, 5, 4, '#4a4260'); for (let i = 0; i < 4; i++) R(g, x + 15, y + 4 + i * 2, 4, 1, '#5e5674'); }

BLD.arcade = () => {
  const w = 250, h = 178, spr = make(w, h, g => {
    flatRoof(g, 4, 6, w - 8, 44, '#7a5a7c'); acUnit(g, 22, 18); acUnit(g, 200, 14); R(g, 60, 12, 16, 22, '#8a7f9c'); R(g, 58, 10, 20, 4, '#b8aec6'); // vent
    parapet(g, 0, 44, w, 14, '#9a5a7c'); Mat.brick(g, 2, 58, w - 4, 116, '#a3506a'); // facade
    for (const x of [2, 60, w - 72, w - 12]) { Mat.brick(g, x, 58, 10, 116, '#7d3c5a', { bw: 5 }); R(g, x, 58, 1, 116, '#c4748c'); }
    // the marquee, a big stepped sunburst
    for (let i = 0; i < 5; i++) R(g, 40 + i * 6, 40 - i * 7, w - 80 - i * 12, 8, i % 2 ? '#e8b04a' : '#e5574f'); R(g, 34, 40, w - 68, 34, '#241430'); R(g, 36, 42, w - 72, 30, '#3a1c48'); R(g, 34, 40, w - 68, 2, '#ffd970'); R(g, 34, 72, w - 68, 3, '#ffd970'); R(g, 34, 75, w - 68, 2, '#8a4a34');
    caps.draw(g, "SATURDAY'S", w / 2, 48, '#6a3a5a', { align: 'c', gap: 2 });
    // canopy with bulbs, ticket booth, doors
    R(g, 78, 104, 94, 10, '#e5574f'); R(g, 78, 104, 94, 2, '#ff9a84'); R(g, 78, 112, 94, 3, '#8a2f3c'); for (let i = 0; i < 12; i++) R(g, 82 + i * 7.6, 108, 3, 3, '#ffe9a8'); R(g, 84, 115, 82, 56, '#2a1830');
    for (const x of [88, 126]) { R(g, x, 118, 36, 52, '#d8b04a'); R(g, x + 2, 120, 32, 50, '#1c1228'); R(g, x + 3, 121, 30, 40, '#5a2f6a'); R(g, x + 3, 121, 30, 14, '#8a3f7a'); R(g, x + 3, 146, 30, 15, '#38204c'); limb(g, [[x + 6, 158], [x + 18, 122]], 1, '#c48ac0'); R(g, x + (x < 100 ? 28 : 5), 142, 2, 10, '#ffe9a8'); } R(g, 80, 170, 90, 4, '#c9bfce'); R(g, 80, 170, 90, 1, '#efe6f0');
    // display windows with cabinets glowing inside
    for (const [x, k] of [[18, 0], [184, 1]]) { R(g, x - 3, 108, 48, 50, '#3a2038'); R(g, x - 2, 109, 46, 48, '#efe0ea'); R(g, x, 111, 42, 44, '#1a1030'); R(g, x, 111, 42, 44, '#241844'); for (let i = 0; i < 3; i++) { const cx = x + 3 + i * 13; R(g, cx, 121, 11, 34, ['#c2486a', '#3f9cc2', '#e0b04a', '#5fae7a', '#8a6fd8', '#d86a9c'][i + k * 3]); R(g, cx + 2, 125, 7, 7, '#0d0a14'); R(g, cx + 1, 134, 9, 3, '#17121f'); } R(g, x - 4, 157, 50, 4, '#c98a5e'); R(g, x - 4, 157, 50, 1, '#ffd9a8'); }
    for (const [x, c] of [[20, '#e8b04a'], [38, '#8ac6e5'], [190, '#e58aa8'], [208, '#a8e58a']]) { R(g, x, 80, 14, 19, '#efe6d6'); R(g, x + 1, 81, 12, 12, c); R(g, x + 3, 95, 8, 1, '#5a4a5a'); } satFace(g, 197, 87, 4, { hat: false });
    R(g, 226, 60, 4, 112, '#6a5a70'); R(g, 226, 60, 1, 112, '#a596ac'); Mat.ivy(g, 0, 60, 16, 60, 3); R(g, 0, h - 4, w, 4, '#5a3a52');
  });
  return { spr, w, h, door: [92, 66], emis(E, x, y, on, t) { const stay = on === 2, s = "SATURDAY'S"; let px = x + w / 2 - caps.width(s, 2) / 2; [...s].forEach((c, i) => { const q = caps.g[c].width; const keep = [0, 2, 6, 7].includes(i), lit = stay ? keep : !(i === 4 && t * 1.7 % 6 < 0.4); if (lit && on) { E.globalAlpha = 0.4; caps.draw(E, c, px, y + 49, '#ff4f8f'); E.globalAlpha = 1; caps.draw(E, c, px, y + 48, '#ffd0e4'); } px += q + 2; }); if (on) { for (let i = 0; i < 12; i++) if ((i + Math.floor(t * 5)) % 3) R(E, x + 82 + i * 7.6, y + 108, 3, 3, '#fff3c4'); for (let i = 0; i < 24; i++) { if ((i + Math.floor(t * 4)) % 4 === 0) R(E, x + 36 + i * 7.6, y + 40, 2, 2, '#fff6d0'); } for (const [q, k] of [[18, 0], [184, 1]]) for (let i = 0; i < 3; i++) { const cx = x + q + 3 + i * 13; R(E, cx + 2, y + 125, 7, 7, ['#ff9a6a', '#8af0ff', '#ffe08a', '#a8ffb0', '#c8b0ff', '#ff9ad0'][(i + k * 3 + Math.floor(t * 0.7)) % 6]); } } }, lights: [[125, 150, 110, '#c25a8a', 0.9], [38, 160, 60, '#8a5ac2', 0.7], [205, 160, 60, '#5a8ac2', 0.7], [125, 60, 120, '#a03a6a', 0.6]] };
};
BLD.diner = () => {
  const w = 196, h = 128, spr = make(w, h, g => {
    flatRoof(g, 6, 14, w - 12, 34, '#8f98a8'); acUnit(g, 150, 20); for (let i = 0; i < 6; i++) R(g, 8, 44 + i, w - 16, 1, ['#f7fbff', '#c9d8e0', '#8fb0c0', '#5f8aa0', '#b8ccd6', '#7f9cac'][i]);
    // rounded chrome body
    for (let y = 50; y < 122; y++) { const k = y < 58 ? (58 - y) * 0.8 : 0; R(g, 2 + k, y, w - 4 - k * 2, 1, '#d8e2e8'); } for (const [y, c] of [[52, '#e5574f'], [55, '#e5574f'], [104, '#3fa89c'], [107, '#3fa89c'], [110, '#3fa89c']]) R(g, 4, y, w - 8, 2, c); for (let x = 6; x < w - 6; x += 5) { R(g, x, 90, 1, 30, '#b0c0ca'); R(g, x + 1, 90, 1, 30, '#f4f9fc'); }
    R(g, 10, 60, 112, 32, '#2a1830'); for (let i = 0; i < 4; i++) { const x = 12 + i * 28; R(g, x, 62, 25, 28, '#ffc868'); R(g, x, 62, 25, 8, '#ffe6a8'); R(g, x, 82, 25, 8, '#c4604a'); R(g, x + 3, 74, 6, 10, '#e5574f'); R(g, x + 16, 74, 6, 10, '#e5574f'); R(g, x + 9, 78, 7, 2, '#f4f0ec'); R(g, x + 11, 62, 3, 6, '#8a4a34'); ell(g, x + 12, 69, 3, 2, '#fff3c4'); } R(g, 8, 91, 116, 3, '#f7fbff'); R(g, 8, 94, 116, 1, '#7f8f9c');
    Mat.door(g, 134, 66, 24, 54, '#3fa89c', { glass: '#ffd68a', frame: '#f7fbff' }); R(g, 128, 118, 36, 4, '#c9bfce'); Mat.window(g, 168, 66, 18, 20, { lit: 1, frame: '#f7fbff' }); R(g, 0, 122, w, 6, '#4a4260'); R(g, 0, 122, w, 1, '#7d7494');
    // sign on stilts
    R(g, 40, 26, 3, 24, '#4a4260'); R(g, 98, 26, 3, 24, '#4a4260'); R(g, 20, 2, 102, 26, '#2a1830'); R(g, 22, 4, 98, 22, '#8a2f4c'); R(g, 20, 2, 102, 2, '#ffd9a8'); caps.draw(g, "DOT'S", 34, 7, '#c4728a', {}); ell(g, 106, 14, 8, 8, '#ffd45e'); ell(g, 106, 14, 5, 5, '#fff3c4'); R(g, 98, 20, 17, 3, '#f4f0ec'); // egg
    R(g, 138, 52, 18, 9, '#2a1830'); tiny(g, 'OPEN', 147, 54, '#5a3a4a', { align: 'c' });
  });
  return { spr, w, h, door: [134, 24], emis(E, x, y, on, t) { if (!on) return; caps.draw(E, "DOT'S", x + 34, y + 7, Math.sin(t * 9) > -0.97 ? '#ffe0c8' : '#8a3a4c'); if (Math.floor(t * 1.5) % 4) tiny(E, 'OPEN', x + 147, y + 54, '#7affc8', { align: 'c' }); R(E, x + 6, y + 55, w - 12, 1, '#ff9a84'); R(E, x + 6, y + 107, w - 12, 1, '#8affe8'); }, lights: [[66, 104, 90, '#e0a050', 0.95], [146, 116, 50, '#d8a860', 0.8], [70, 16, 60, '#c4486a', 0.7]] };
};
BLD.shop = () => {
  const w = 150, h = 166, spr = make(w, h, g => {
    // crooked gable roof
    for (let j = 0; j < 58; j++) { const hw = 14 + j * 1.18, cx = 72 + Math.sin(j * 0.07) * 4 - (57 - j) * 0.12; R(g, cx - hw, 8 + j, hw * 2, 1, '#4f7f86'); } const tmp = make(w, 66, q => Mat.shingle(q, 0, 0, w, 66, '#4f8a90')); g.globalCompositeOperation = 'source-atop'; g.drawImage(tmp, 0, 4); g.globalCompositeOperation = 'source-over'; R(g, 58, 5, 26, 4, '#8ac0c0'); R(g, 102, 6, 13, 30, '#8a5a58'); Mat.brick(g, 102, 6, 13, 30, '#a3655a'); R(g, 100, 3, 17, 4, '#c98a78'); limb(g, [[4, 66], [146, 66]], 4, '#8a5f4a'); R(g, 3, 64, 144, 1, '#d8a884');
    Mat.plank(g, 8, 68, 134, 94, '#c99a5e', { pw: 8 }); for (const x of [8, 70, 136]) { R(g, x, 68, 6, 94, '#7a4f3e'); R(g, x, 68, 1, 94, '#b07a5c'); } R(g, 8, 92, 134, 4, '#7a4f3e');
    // round attic window
    ell(g, 71, 48, 12, 12, '#7a4f3e'); ell(g, 71, 48, 10, 10, '#ffca74'); ell(g, 68, 44, 5, 4, '#fff0bc'); R(g, 70, 38, 1, 20, '#7a4f3e'); R(g, 61, 47, 20, 1, '#7a4f3e');
    // sign, hung slightly wrong
    g.save(); g.translate(76, 80); g.rotate(-0.03); Mat.sign(g, -66, -10, 132, 20, '#5a3a68', '#e8b04a'); g.restore(); caps.draw(g, 'Lost & Found', 77, 73, '#ffe0a0', { align: 'c', sh: '#2a1830' });
    // window crammed with things
    R(g, 14, 100, 54, 42, '#efe0c8'); R(g, 16, 102, 50, 38, '#4a2f4a'); R(g, 16, 102, 50, 12, '#7a4a5a'); const s = seeded(31), cs = ['#e58aa8', '#8ac6e5', '#ffd45e', '#a8e58a', '#c08ae5', '#f4f0ec', '#e5574f']; for (let r = 0; r < 3; r++) { for (let i = 0; i < 9; i++) { const q = 3 + s() * 4, hh = 4 + s() * 7; R(g, 17 + i * 5.4, 114 + r * 12.5 - hh, q, hh, pick2(s, cs)); } R(g, 16, 114 + r * 12.5, 50, 2, '#2a1830'); } ell(g, 58, 108, 4, 4, '#ffe9b8'); R(g, 12, 141, 58, 3, '#7a4f3e');
    Mat.awning(g, 11, 95, 60, 8, '#b85a6a', '#f4e6d4'); Mat.door(g, 88, 104, 28, 56, '#4f7f6a', { glass: '#ffca74', frame: '#7a4f3e' }); Mat.window(g, 124, 108, 10, 18, { lit: 1, frame: '#7a4f3e', bars: false }); R(g, 82, 160, 40, 4, '#a596a8'); // step
    for (const [x, y, c] of [[120, 140, '#5f7a9c'], [128, 146, '#c4566e']]) { R(g, x, y, 14, 20, ramp(c)[1]); R(g, x + 1, y + 1, 12, 18, c); R(g, x + 5, y - 2, 4, 3, '#2a1830'); } ell(g, 20, 156, 7, 6, '#8a5238'); PROPflower(g, 20, 148);
    limb(g, [[86, 100], [80, 100]], 1, '#2a1830'); R(g, 76, 101, 9, 11, '#ffca74'); R(g, 76, 101, 9, 1, '#2a1830'); Mat.ivy(g, 134, 96, 10, 44, 9); R(g, 4, h - 4, w - 8, 4, '#5a3a42');
  });
  return { spr, w, h, door: [88, 28], emis(E, x, y, on, t) { if (!on) return; R(E, x + 77, y + 103, 7, 8, Math.sin(t * 6) > 0 ? '#ffe9b8' : '#ffd98a'); ell(E, x + 58, y + 108, 4, 4, '#fff3d0'); }, lights: [[40, 128, 70, '#d09050', 0.9], [102, 144, 60, '#d09050', 0.8], [80, 106, 34, '#ffb860', 0.7]] };
};
function PROPflower(g, x, y) { for (let i = 0; i < 9; i++) { const a = hash2(i, x) * 12 - 6; R(g, x + a, y - hash2(x, i) * 5, 1, 6, '#4f8a55'); R(g, x + a - 1, y - hash2(x, i) * 6, 3, 2, ['#ff8fab', '#ffd45e', '#f4f0ff'][i % 3]); } }
BLD.cinema = () => {
  const w = 200, h = 186, spr = make(w, h, g => {
    flatRoof(g, 6, 12, w - 12, 40, '#6a5a7a'); // art deco tower
    Mat.stucco(g, 4, 50, w - 8, 132, '#6f7fb0'); for (let i = 0; i < 4; i++) { R(g, 4 + i * 5, 46 + i * 0, 3, 136, i % 2 ? '#8f9fd0' : '#5a6898'); R(g, w - 7 - i * 5, 46, 3, 136, i % 2 ? '#8f9fd0' : '#5a6898'); } R(g, 0, 46, w, 6, '#a5b4e0'); R(g, 0, 51, w, 2, '#4a5680');
    for (let i = 0; i < 4; i++) R(g, 76 + i * 5, 8 - i * 2, 48 - i * 10, 112, ['#e8b04a', '#d8566f', '#e8b04a', '#3a1c48'][i]); R(g, 94, 6, 12, 90, '#2a1438'); [...'REEL'].forEach((c, i) => caps.draw(g, c, 100, 14 + i * 19, '#7a4a78', { align: 'c' }));
    // marquee
    for (let j = 0; j < 30; j++) { const k = Math.abs(j - 15) < 15 ? 0 : 1; R(g, 22 - j * 0.3 + k, 98 + j, w - 44 + j * 0.6, 1, '#f4ecd8'); } R(g, 20, 96, w - 40, 3, '#e5574f'); R(g, 13, 127, w - 26, 4, '#e5574f'); for (let i = 0; i < 24; i++) { R(g, 22 + i * 6.7, 95, 2, 2, '#ffe9a8'); R(g, 15 + i * 7.2, 128, 2, 2, '#ffe9a8'); } text(g, 'THE SATURDAY SHOW', 100, 104, '#2a1438', { align: 'c' }); text(g, 'ALL DAY   EVERY DAY', 100, 115, '#a3283c', { align: 'c' });
    // foyer
    R(g, 40, 131, 120, 48, '#2a1438'); R(g, 78, 134, 44, 44, '#a3506a'); R(g, 80, 136, 40, 10, '#ffe0a0'); R(g, 82, 148, 36, 14, '#3a5070'); R(g, 84, 149, 14, 1, '#a5c4e0'); R(g, 78, 162, 44, 16, '#d8904a'); for (let i = 0; i < 5; i++) R(g, 80 + i * 8.5, 164, 6, 12, '#b8703a'); tiny(g, 'TICKETS', 100, 139, '#a3283c', { align: 'c' });
    for (const x of [46, 128]) { R(g, x, 134, 26, 44, '#d8b04a'); R(g, x + 2, 136, 22, 42, '#8a2f4c'); R(g, x + 4, 138, 18, 24, '#ffb868'); R(g, x + 4, 138, 18, 8, '#ffe0a0'); R(g, x + 11, 136, 2, 42, '#d8b04a'); R(g, x + 9, 156, 1, 6, '#fff3c4'); R(g, x + 14, 156, 1, 6, '#fff3c4'); }
    for (const [x, c] of [[24, '#d8566f'], [164, '#4fb3a6']]) { R(g, x - 1, 136, 16, 24, '#e8b04a'); R(g, x + 1, 138, 12, 20, c); satFace(g, x + 7, 146, 4, { hat: false }); R(g, x + 3, 154, 8, 1, '#fff'); } R(g, 0, h - 5, w, 5, '#4a4064'); R(g, 38, h - 8, 124, 4, '#c9bfce');
  });
  return { spr, w, h, door: [46, 26], emis(E, x, y, on, t) { if (!on) return; const k = Math.floor(t * 2.2) % 6;[...'REEL'].forEach((c, i) => { if (k > i || k === 5) caps.draw(E, c, x + 100, y + 14 + i * 19, '#ffe0a8', { align: 'c' }); }); for (let i = 0; i < 24; i++) { if ((i + Math.floor(t * 8)) % 3) { R(E, x + 22 + i * 6.7, y + 95, 2, 2, '#fff6d8'); R(E, x + 15 + i * 7.2, y + 128, 2, 2, '#fff6d8'); } } }, lights: [[100, 150, 110, '#d89a58', 0.95], [100, 50, 90, '#a04a78', 0.7]] };
};
BLD.laundry = () => {
  const w = 136, h = 122, spr = make(w, h, g => {
    flatRoof(g, 4, 6, w - 8, 34, '#8a98a0'); acUnit(g, 96, 14); R(g, 20, 8, 12, 20, '#a5aebc'); R(g, 18, 6, 16, 4, '#d8e0ea'); parapet(g, 0, 36, w, 10, '#6fb0b8'); Mat.tile(g, 2, 46, w - 4, 72, '#cfe6e4', '#bcdcdc', 8);
    R(g, 8, 48, w - 16, 18, '#2a4a68'); R(g, 9, 49, w - 18, 16, '#3a6a90'); caps.draw(g, 'Spin Cycle', w / 2, 49, '#7fa4c0', { align: 'c' });
    R(g, 8, 72, 72, 36, '#f7fbff'); R(g, 10, 74, 68, 32, '#d8f0ec'); R(g, 10, 74, 68, 10, '#f4fff8'); for (let i = 0; i < 4; i++) { const x = 12 + i * 17; R(g, x, 86, 14, 20, '#f4f8fa'); R(g, x + 12, 86, 2, 20, '#a8bcc4'); R(g, x, 86, 14, 3, '#8ab0c0'); ell(g, x + 7, 97, 5, 5, '#5a7a90'); ell(g, x + 7, 97, 4, 4, '#2a4258'); } Mat.awning(g, 6, 67, 76, 5, '#58b0b0', '#f7fbff');
    Mat.door(g, 94, 68, 24, 48, '#e5574f', { glass: '#d8f0ec', frame: '#f7fbff' }); R(g, 90, 116, 32, 3, '#c9bfce'); R(g, 122, 76, 8, 12, '#ffd45e'); tiny(g, '24', 123, 79, '#a3283c'); R(g, 0, h - 4, w, 4, '#4a6470');
  });
  return { spr, w, h, door: [94, 24], emis(E, x, y, on, t) { if (!on) return; caps.draw(E, 'Spin Cycle', x + w / 2, y + 49, '#c8fff4', { align: 'c' }); for (let i = 0; i < 4; i++) { const a = t * (i % 2 ? 5 : -4) + i; if (i !== 2) R(E, x + 18 + i * 17 + Math.cos(a) * 2, y + 97 + Math.sin(a) * 2, 2, 2, '#8ac6e5'); else R(E, x + 18 + i * 17, y + 96, 2, 3, '#e8f8ff'); } }, lights: [[44, 100, 74, '#88c8c0', 0.95], [106, 108, 46, '#88c0b8', 0.7]] };
};
BLD.home = () => {
  const w = 154, h = 150, spr = make(w, h, g => {
    // roof, dormer and chimney
    Mat.brick(g, 112, 4, 16, 34, '#a3655a'); R(g, 110, 2, 20, 4, '#d09a84'); for (let j = 0; j < 56; j++) { const k = Math.max(0, 22 - j * 0.42); R(g, 2 + k, 14 + j, w - 4 - k * 2, 1, '#8a4a5c'); } const q = make(w, 60, a => Mat.shingle(a, 0, 0, w, 60, '#a8586a')); g.globalCompositeOperation = 'source-atop'; g.drawImage(q, 0, 38 - 26); g.globalCompositeOperation = 'source-over'; Mat.brick(g, 112, 4, 16, 14, '#a3655a'); R(g, 110, 2, 20, 4, '#d09a84');
    R(g, 24, 12, w - 48, 2, '#d08a94'); R(g, 0, 68, w, 5, '#f4e8e0'); R(g, 0, 72, w, 2, '#a88f98'); for (let j = 0; j < 14; j++) R(g, 58 - j, 24 + j, 34 + j * 2 - 28 + 28, 1, '#c87a88'); R(g, 50, 38, 48, 28, '#f4e2c4'); R(g, 46, 36, 56, 3, '#f4e8e0'); Mat.window(g, 64, 44, 20, 16, { lit: 0, curtain: '#e793ae' });
    Mat.siding(g, 6, 74, w - 12, 72, '#f0dcb4'); R(g, 6, 74, 4, 72, '#fff4e0'); R(g, w - 10, 74, 4, 72, '#c4a888'); Mat.window(g, 20, 88, 26, 24, { lit: 1, curtain: '#8ac6e5', box: '#ff8fab' }); Mat.window(g, 108, 88, 26, 24, { lit: 1, curtain: '#8ac6e5', box: '#ffd45e' });
    // porch
    for (let j = 0; j < 9; j++) R(g, 56 - j, 76 + j, 42 + j * 2, 1, j % 3 === 0 ? '#c87a88' : '#a8586a'); R(g, 46, 85, 62, 3, '#f4e8e0'); R(g, 50, 88, 4, 58, '#f4e8e0'); R(g, 100, 88, 4, 58, '#d8c4c0'); Mat.door(g, 65, 94, 24, 50, '#4f8f9a', { frame: '#fff4e0' }); R(g, 74, 100, 6, 8, '#ffd970'); text(g, '7', 75, 99, '#7a4a2a'); R(g, 44, 144, 66, 6, '#b8a5ae'); R(g, 44, 144, 66, 1, '#efe2e8'); R(g, 66, 142, 22, 3, '#c9743a'); // mat
    R(g, 6, 142, 38, 6, '#8a7a88'); R(g, 110, 142, 38, 6, '#8a7a88'); Mat.ivy(g, 128, 74, 18, 46, 14);
  });
  return { spr, w, h, door: [65, 24], emis(E, x, y, on, t) { if (on) { R(E, x + 58, y + 90, 4, 5, '#ffe9b8'); } }, lights: [[33, 104, 50, '#d8a060', 0.8], [121, 104, 50, '#d8a060', 0.8], [77, 130, 56, '#d89a58', 0.8]] };
};
BLD.pool = () => {
  const w = 260, h = 150, spr = make(w, h, g => {
    // vaulted glass roof
    for (let j = 0; j < 60; j++) { const u = 1 - j / 60, hw = Math.sqrt(1 - u * u) * 124; R(g, 130 - hw, 4 + j, hw * 2, 1, j < 3 ? '#e8fbff' : mix('#a8dce0', '#5a9aac', j / 60)); } for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2; limb(g, [[130 + a * 122, 63], [130 + a * 92, 26], [130 + a * 40, 6]], 1, '#f4fbfc'); } for (const y of [22, 42]) { const u = 1 - (y - 4) / 60, hw = Math.sqrt(1 - u * u) * 124; R(g, 130 - hw, y, hw * 2, 1, '#f4fbfc'); } shade(g, 160, 30, 70, 30, '#4a8a9c', 2);
    R(g, 0, 62, w, 8, '#f0e6dc'); R(g, 0, 69, w, 2, '#a5949c'); Mat.stucco(g, 4, 71, w - 8, 74, '#9cc9c4'); R(g, 4, 120, w - 8, 25, '#5f9ca4'); Mat.tile(g, 4, 121, w - 8, 24, '#6fb0b6', '#5a98a0', 6); for (let i = 0; i < 9; i++) R(g, 4 + i * 31.4, 71, 5, 74, '#e8f4ee');
    for (const x of [14, 44, 196, 226]) { ell(g, x + 9, 88, 9, 9, '#e8f4ee'); R(g, x, 88, 18, 22, '#e8f4ee'); ell(g, x + 9, 88, 7, 7, '#3a6a80'); R(g, x + 2, 88, 14, 20, '#3a6a80'); limb(g, [[x + 4, 106], [x + 12, 84]], 1, '#8ac0d0'); }
    R(g, 74, 74, 112, 18, '#2a5a6a'); R(g, 75, 75, 110, 16, '#f4fbf8'); caps.draw(g, 'Public Pool', 130, 75, '#2f7f8c', { align: 'c' }); R(g, 100, 96, 60, 49, '#e8f4ee'); for (const x of [103, 131]) { R(g, x, 99, 26, 46, '#d8894a'); R(g, x + 2, 101, 22, 30, '#28505e'); limb(g, [[x + 5, 128], [x + 15, 102]], 1, '#7fb4c0'); R(g, x + (x < 110 ? 21 : 3), 118, 2, 10, '#ffe9a8'); } R(g, 94, 145, 72, 4, '#c9bfce'); R(g, 0, h - 5, w, 5, '#4a7078'); R(g, 94, 145, 72, 5, '#d8cedc'); R(g, 94, 145, 72, 1, '#fff'); R(g, 168, 100, 15, 16, '#efe6d6'); tiny(g, 'NO', 172, 102, '#a3283c'); tiny(g, 'RUN', 170, 109, '#a3283c');
  });
  return { spr, w, h, door: [103, 54], emis(E, x, y, on, t) { if (!on) return; for (let i = 0; i < 7; i++) { const a = Math.sin(t * 0.8 + i * 1.3); if (a > 0) { E.globalAlpha = a * 0.5; R(E, x + 40 + i * 26, y + 26 + (i % 3) * 9, 16, 1, '#e8fffb'); E.globalAlpha = 1; } } }, lights: [[130, 130, 90, '#6fc4c0', 0.8], [130, 30, 110, '#4f9aa8', 0.7]] };
};
BLD.tower = () => {
  const w = 86, h = 236, spr = make(w, h, g => {
    for (let j = 0; j < 46; j++) R(g, 43 - j * 0.8, 6 + j, j * 1.6 + 1, 1, '#5a7a80'); const q = make(w, 46, a => Mat.shingle(a, 0, 0, w, 46, '#5f8f92')); g.globalCompositeOperation = 'source-atop'; g.drawImage(q, 0, 6); g.globalCompositeOperation = 'source-over'; R(g, 42, 3, 2, 8, '#8a7a88'); ell(g, 43, 3, 3, 3, '#ffd970'); R(g, 41, 1, 2, 1, '#fff3c4');
    R(g, 4, 50, 78, 6, '#e8d8c8'); R(g, 4, 55, 78, 2, '#8a7a88'); Mat.brick(g, 9, 57, 68, 175, '#b0867a', { bw: 9, bh: 5 }); R(g, 9, 57, 5, 175, '#d8b0a0'); R(g, 72, 57, 5, 175, '#7d5a5e'); ell(g, 43, 86, 24, 24, '#6a4a52'); ell(g, 43, 86, 22, 22, '#e8b04a'); ell(g, 43, 86, 20, 20, '#f7ecd2'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; R(g, 42 + Math.cos(a) * 16, 85 + Math.sin(a) * 16, i % 3 ? 2 : 3, i % 3 ? 2 : 3, '#4a2a3a'); }
    R(g, 6, 116, 74, 5, '#e8d8c8'); R(g, 6, 120, 74, 1, '#8a7a88'); for (const y of [132, 160]) { ell(g, 43, y, 7, 7, '#5a3a46'); R(g, 36, y, 14, 14, '#5a3a46'); ell(g, 43, y, 5, 5, '#ffca74'); R(g, 38, y, 10, 12, '#ffca74'); R(g, 42, y - 5, 1, 18, '#5a3a46'); } ell(g, 43, 196, 15, 14, '#e8d8c8'); R(g, 28, 196, 30, 36, '#e8d8c8'); ell(g, 43, 197, 12, 12, '#3a2438'); R(g, 31, 197, 24, 35, '#3a2438'); Mat.plank(g, 32, 200, 22, 32, '#7a4a4a', { pw: 5 }); R(g, 49, 214, 2, 3, '#ffd970'); R(g, 0, h - 5, w, 5, '#6a5a6c'); Mat.ivy(g, 9, 122, 16, 90, 21); Mat.ivy(g, 62, 160, 14, 60, 22);
  });
  return { spr, w, h, door: [32, 22], emis(E, x, y, on, t) { const back = Run.act >= 3 ? 1 : 0; E.globalAlpha = 0.9; ell(E, x + 43, y + 86, 18, 18, back ? '#ffd8d0' : '#fff6e0'); E.globalAlpha = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; R(E, x + 42 + Math.cos(a) * 15, y + 85 + Math.sin(a) * 15, 2, 2, '#4a2a3a'); } limb(E, [[x + 43, y + 86], [x + 43, y + 72]], 2, '#2a1626'); limb(E, [[x + 43, y + 86], [x + 41, y + 76]], 2, '#2a1626'); const tk = Math.floor(t) % 2 ? 0.06 : -0.02; limb(E, [[x + 43, y + 86], [x + 43 + Math.sin(-0.1 + tk) * 15, y + 86 - Math.cos(-0.1 + tk) * 15]], 1, '#e5394a'); }, lights: [[43, 86, 70, '#e0b878', 0.8], [43, 140, 44, '#d89a58', 0.7]] };
};
/* the way out: a door with no building */
BLD.sunday = () => {
  const w = 108, h = 138, spr = make(w, h, g => { const c = ramp('#efe4d4'); R(g, 4, 10, 100, 126, c[1]); R(g, 6, 12, 96, 124, c[2]); R(g, 6, 12, 3, 124, c[4]); R(g, 0, 4, 108, 10, c[2]); R(g, 0, 4, 108, 2, c[4]); R(g, 0, 13, 108, 2, c[1]); R(g, 18, 34, 72, 102, '#3a2a44'); for (const x of [20, 55]) { const d = ramp('#d8b46a'); R(g, x, 36, 33, 100, d[2]); R(g, x, 36, 33, 1, d[4]); R(g, x, 36, 1, 100, d[3]); R(g, x + 32, 36, 1, 100, d[1]); for (const [y, q] of [[42, 24], [72, 24], [102, 28]]) { R(g, x + 5, y, 23, q, d[1]); R(g, x + 6, y + 1, 22, q - 1, d[3]); R(g, x + 7, y + 2, 20, q - 3, d[2]); } } R(g, 50, 84, 2, 8, '#8a5a2a'); R(g, 56, 84, 2, 8, '#8a5a2a'); caps.draw(g, 'SUNDAY', 54, 17, '#b8963f', { align: 'c', sh: '#fff6e0', sy: 1, sx: 0 }); R(g, 0, 132, 108, 6, '#a596a8'); R(g, 0, 132, 108, 1, '#e8dce8'); });
  return { spr, w, h, door: [20, 68], emis() {}, lights: [[54, 90, 60, '#c4a878', 0.6]] };
};
