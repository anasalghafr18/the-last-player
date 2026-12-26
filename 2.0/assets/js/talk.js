/* talk: conversations. Two people, face to face, and a strip of dark glass with the words on it.
   A line is only ever left by the player pressing a key, and the last line stays up while the choices are open. */
'use strict';
const Log = [];
/* ---------- finished faces, kept so nobody is drawn twice ---------- */
const Faces = {
  bank: new Map(), queue: [],
  key: (id, mood, v) => id + '|' + mood + '|' + v,
  /* v: '' still, 'b' blink, '1' '2' mouth shapes */
  get(id, mood = 'neutral', v = '') { if (!CAST[id]) return null; if (id === 'sat') v = ''; const k = this.key(id, mood, v); let c = this.bank.get(k); if (c) { this.bank.delete(k); this.bank.set(k, c); return c; } const o = { blink: v === 'b', talk: +v || 0 }; c = MAINCAST.has(id) ? paintPerson(id, 1.4, mood, o) : paintPixel(id, mood, o); this.bank.set(k, c); if (this.bank.size > 90) this.bank.delete(this.bank.keys().next().value); return c; },
  has(id, mood, v) { return id === 'sat' || this.bank.has(this.key(id, mood, v)); },
  want(id, mood) { for (const v of ['', '1', '2', 'b']) if (!this.has(id, mood, v) && !this.queue.some(q => q[0] === id && q[1] === mood && q[2] === v)) this.queue.push([id, mood, v]); },
  tick() { const q = this.queue.shift(); if (q) this.get(...q); }
};
const FACEW = 112, FACEH = 132.5; const FW = () => W < 440 ? 88 : 112, FH = () => W < 440 ? 104 : 132.5;                   // on screen, in world pixels
/* old names for moods, so everything already written still works */
const MOODS = { calm: 'neutral', cross: 'annoyed', sleepy: 'sad', smile: 'neutral', wide: 'angry', open: 'happy', flat: 'annoyed', sad: 'worried', crack: 'close', scared: 'afraid' };
const faceOf = s => !s ? null : s.face || (CAST[s.id] ? s.id : null);
/* a small framed picture of somebody, for lists and the website */
const thumbs = new Map();
function drawPortrait(g, s, x, y, o = {}) {
  const id = faceOf(s) || 'eli', k = id + (o.mood || '') + (o.talk ? 1 : 0); let c = thumbs.get(k);
  if (!c) { const src = Pen.pal ? null : paintPixel(id, MOODS[o.mood] || o.mood || 'neutral', { talk: o.talk ? 1 : 0 }); c = make(64, 64, q => { const b = ramp(s.bg || '#4a3a70'); R(q, 0, 0, 64, 64, b[1]); for (let i = 0; i < 64; i += 2) R(q, 0, i, 64, 1, mix(b[1], b[2], i / 90)); if (id === 'sat') { q.drawImage(src, 8, 6, 80, 80, -10, -4, 84, 84); } else q.drawImage(src, 10, 12, 80, 80, -8, 0, 80, 80); }); thumbs.set(k, c); } g.drawImage(c, x, y);
}
class Talk {
  constructor(lines, o = {}) { this.L = lines.slice(); this.o = o; this.i = 0; this.t = 0; this.inT = 0; this.right = o.right || null; this.setup(); }
  setup() {
    let l = this.L[this.i]; if (typeof l === 'string') l = { t: l }; this.l = l; const o = this.o, sat = o.sat; this.eli = l.eli || (l.who === 'ELI'); this.who = this.eli ? 'ELI' : l.who != null ? l.who.trim() : o.who || (sat ? 'MISTER SATURDAY' : ''); this.spec = l.spec || (this.eli ? null : o.spec); this.id = l.who != null && !l.who.trim() ? null : this.eli ? null : sat ? 'sat' : l.face || faceOf(this.spec);
    const raw = l.m || l.e || (this.eli ? 'neutral' : o.m || o.e || (this.spec && this.spec.mood)) || 'neutral'; this.mood = MOODS[raw] || raw; if (this.eli) { this.eliMood = this.mood; this.hasEli = true; } else if (this.id) { this.left = this.id; this.leftMood = this.mood; } if (o.duo || this.hasEli) this.hasEli = true;
    if (this.id) Faces.want(this.id, this.mood); if (this.eli) Faces.want('eli', this.mood);
    this.wrapd = big.wrap(l.t, W - 62); this.full = this.wrapd.join('\n'); this.n = Settings.text === 2 ? this.full.length : 0; this.doneAt = this.n ? 0 : -1; this.menu = null; if (this.who) { Log.push([this.who, l.t]); if (Log.length > 60) Log.shift(); } if (l.sfx) Sound.play(l.sfx); if (l.fx) l.fx();
  }
  get typing() { return this.n < this.full.length; }
  update(dt) {
    this.t += dt; this.inT = Math.min(1, this.inT + dt * 5); if (this.doneAt >= 0) this.doneAt += dt; const press = Input.hit('ok') || Mouse.hit;
    if (this.menu) { if (this.doneAt > 0.2) this.menu.update(dt); return; }
    if (this.typing) { const w = Math.floor(this.n), ch = this.full[w], sp = (this.o.sat ? 26 : this.l.slow ? 20 : 48) * (Settings.text ? 1 : 0.55) * ('.?!'.includes(ch) ? 0.16 : ch === ',' ? 0.35 : 1); this.n += dt * sp; if (Math.floor(this.n) > w && w % 2 === 0 && /\w/.test(ch)) Sound.play(this.o.sat ? 'satvoice' : this.who ? 'talk' : 'type', this.o.voice || (this.eli ? 165 : this.spec && this.spec.voice) || 180); if (press && this.t > 0.15) this.n = this.full.length; if (!this.typing) this.doneAt = 0; return; }
    if (this.doneAt < 0) this.doneAt = 0; if (this.o.choices && this.i === this.L.length - 1) { if (this.doneAt > 0.12) { const ch = this.o.choices(); this.menu = new Choice(ch, this); } return; }
    if (press && this.doneAt > 0.18) this.next();
  }
  next() { if (++this.i >= this.L.length) { Game.pop(); if (this.o.done) this.o.done(); } else this.setup(); }
  /* one person. Whoever is speaking is lit; the other one listens in the shade */
  face(id, mood, side, live, y) {
    const t = this.t, talk = live && this.typing ? ['1', '', '2', '1', ''][Math.floor(T * 9) % 5] : '', bl = (T + id.length * 1.7) % 4.1 < 0.12; let v = talk || (bl ? 'b' : ''); if (!Faces.has(id, mood, v)) v = ''; const c = Faces.get(id, mood, v), e = ease(this.inT), w = FW(), h = FH(), bob = live && this.typing ? Math.round(Math.sin(t * 7) * 0.8) : 0, x = side ? W - w - 8 + (1 - e) * 26 : 8 - (1 - e) * 26, yy = y - h + bob + 1, a = live ? 1 : 0.94, px = !MAINCAST.has(id), k = `${id}${mood}${v}${side}${live ? 1 : 0}${(e * 20) | 0}`;
    Hi.paint(k + bob, g => { g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.globalAlpha = a * e; if (side) { g.translate(x + w, 0); g.scale(-1, 1); g.translate(-x, 0); } g.imageSmoothingEnabled = !px; if (px) g.drawImage(c, Math.round(x + (w - 96) / 2), y - 113 + bob, 96, 113.6); else g.drawImage(c, x, yy, w, h); if (!live) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.fillStyle = '#160a26'; g.fillRect(x - 2, 0, w + 4, y); } });
  }
  draw(g) {
    const s = this.o.sat, h = 60, x = 8, w = W - 16, y = H - h - 8, col = s ? '#5a86ff' : this.eli ? '#4ae0dc' : this.id && CAST[this.id] ? CAST[this.id].rim : '#8a7ab0', top = this.o.top && !this.left;
    const Y = top ? 12 : y; if (this.left || this.hasEli) { for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(10,4,20,${0.05})`; g.fillRect(0, y - 130 + i * 10, W, 150); } }
    if (this.left) this.face(this.left, this.leftMood, 0, !this.eli && !this.menu, y); if (this.hasEli) this.face('eli', this.eliMood || 'neutral', 1, this.eli || !!this.menu, y);
    glass(g, x, Y, w, h, col); const tx = x + 18; if (this.who) { const ww = big.width(this.who) + 16, nx = this.eli ? x + w - ww - FW() - 4 : x + (this.left ? FW() + 6 : 12); R(g, nx, Y - 7, ww, 13, '#0e0818'); R(g, nx, Y - 7, ww, 1, col); R(g, nx, Y + 5, ww, 1, mix(col, '#0e0818', 0.6)); text(g, this.who, nx + 8, Y - 4, col); }
    let left = Math.floor(this.n); const c = this.who ? '#fbf2e4' : this.o.col || '#cfe6ea'; this.wrapd.forEach((l, i) => { if (left > 0) text(g, l.slice(0, left), tx, Y + 12 + i * 12, c, { sh: '#000' }); left -= l.length + 1; });
    if (!this.typing && !this.menu && !(this.o.choices && this.i === this.L.length - 1)) { const b = Math.round(Math.sin(this.t * 5)); if (Input.touch) tiny(g, 'TAP', x + w - 32, Y + h - 12, mix(col, '#0e0818', 0.25)); text(g, '\u25b6', x + w - 15 + b, Y + h - 14, col); }
    if (this.menu) this.menu.draw(g, y);
  }
}
/* dark glass with a thin tube of light along the top */
function glass(g, x, y, w, h, col) { g.fillStyle = 'rgba(12,6,22,.93)'; g.fillRect(x, y, w, h); R(g, x, y, w, 1, col); R(g, x, y + 1, w, 1, mix(col, '#0c0616', 0.72)); R(g, x, y + h - 1, w, 1, mix(col, '#0c0616', 0.6)); R(g, x, y, 1, h, mix(col, '#0c0616', 0.6)); R(g, x + w - 1, y, 1, h, mix(col, '#0c0616', 0.6)); shade(g, x + 2, y + h - 5, w - 4, 3, '#1c1030', 2); }
/* what Eli could say. Written the way he would say it */
class Choice {
  constructor(L, talk) { this.L = this.items = L; this.i = 0; this.t = 0; this.talk = talk; const lh = 11; this.rows = L.map(c => ({ ...c, w: big.wrap(c.label, (W < 440 ? 176 : 214) - (c.right ? big.width(c.right) + 14 : 0)) })); this.w = Math.min(W < 440 ? 206 : 244, Math.max(...this.rows.map(r => Math.max(...r.w.map(s => big.width(s))) + (r.right ? big.width(r.right) + 20 : 0))) + 30); this.h = this.rows.reduce((a, r) => a + r.w.length * lh + 5, 0) + 9; if (typeof this.talk.o.open === 'function') this.talk.o.open(); }
  place(y) { this.x = Math.round(W / 2 - this.w / 2); this.y = Math.max(8, y - this.h - 6); }
  update(dt) {
    this.t += dt; const n = this.L.length, mv = d => { this.i = (this.i + d + n) % n; Sound.play('move'); }; if (Input.hit('up')) mv(-1); if (Input.hit('down')) mv(1); if (Mouse.wheel) mv(Math.sign(Mouse.wheel)); this.place(H - 68); let y = this.y + 6, over = -1; this.rows.forEach((r, k) => { const h = r.w.length * 11 + 5; if (Mouse.x > this.x && Mouse.x < this.x + this.w && Mouse.y >= y - 2 && Mouse.y < y + h - 2) over = k; y += h; });
    if ((Mouse.moved || Mouse.hit) && over >= 0 && over !== this.i) { this.i = over; Sound.play('move'); } if (Input.hit('ok') || (Mouse.hit && over >= 0)) { const c = this.L[this.i]; Sound.play('ok'); Game.pop(); c.go(); }
  }
  draw(g, y) { this.place(y); glass(g, this.x, this.y, this.w, this.h, '#4ae0dc'); let yy = this.y + 7; this.rows.forEach((r, k) => { const on = k === this.i, h = r.w.length * 11 + 5, c = r.off ? C.faint : on ? '#fff' : r.col || '#c4b8d4'; if (on) { R(g, this.x + 3, yy - 3, this.w - 6, h - 1, '#2a1c48'); R(g, this.x + 3, yy - 3, 2, h - 1, '#4ae0dc'); } r.w.forEach((s, i) => text(g, s, this.x + 14, yy + i * 11, c, { sh: '#000' })); if (r.right) text(g, r.right, this.x + this.w - 10, yy, on ? '#ffd88a' : C.dim, { align: 'r' }); yy += h; }); }
}
