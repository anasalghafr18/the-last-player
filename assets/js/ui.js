/* ui: panels, menus, dialogue that waits for you, notes, bag */
'use strict';
const C = { ink: '#0b0912', bone: '#f3e9da', dim: '#a89db6', faint: '#6a6080', amber: '#ffb95a', red: '#ff5a6a', teal: '#6fe0cc', pink: '#ff9ec4', panel: '#171024', edge: '#4a3c62' };
function panel(g, x, y, w, h, col = C.panel, edge = C.edge) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); R(g, x + 1, y, w - 2, h, '#08050d'); R(g, x, y + 1, w, h - 2, '#08050d'); R(g, x + 1, y + 1, w - 2, h - 2, edge); R(g, x + 2, y + 2, w - 4, h - 4, col); for (const [a, b] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) R(g, x + a, y + b, 1, 1, '#08050d'); }
function fancy(g, x, y, w, h) { panel(g, x, y, w, h); x = Math.round(x); y = Math.round(y); R(g, x + 4, y + 4, w - 8, 1, '#2b2040'); R(g, x + 4, y + h - 5, w - 8, 1, '#2b2040'); R(g, x + 4, y + 4, 1, h - 8, '#2b2040'); R(g, x + w - 5, y + 4, 1, h - 8, '#2b2040'); for (const [a, b] of [[4, 4], [w - 7, 4], [4, h - 7], [w - 7, h - 7]]) R(g, x + a, y + b, 3, 3, C.amber); }
function keycap(g, k, x, y, col = C.amber) { const w = big.width(k) + 6; x = Math.round(x); y = Math.round(y); R(g, x, y, w, 12, '#7a4a18'); R(g, x, y, w, 10, col); R(g, x, y, w, 1, '#fff0c8'); text(g, k, x + 3, y + 2, C.ink); return w; }
/* the signature. Same mark on the site, the title, the credits and the settings */
function anasMark(g, x, y, o = {}) { const w = small.width('MADE BY') + 6 + 15 + caps.width('ANAS'), a = o.align || 'c'; let px = Math.round(a === 'c' ? x - w / 2 : a === 'r' ? x - w : x); tiny(g, 'MADE BY', px, y + 6, o.dim || C.dim); px += small.width('MADE BY') + 5; ell(g, px + 6, y + 8, 6, 6, '#8a4a1c'); ell(g, px + 6, y + 8, 5, 5, '#ffb95a'); ell(g, px + 5, y + 7, 4, 4, '#ffd88a'); text(g, 'A', px + 4, y + 5, '#8a4a1c'); px += 15; const gl = Math.sin(T * 1.6) * 0.5 + 0.5; caps.draw(g, 'ANAS', px, y, mix('#ff9ec4', '#ffe0ee', gl), { sh: '#5a1f46' }); return w; }

class Menu {
  constructor(items, x, y, o = {}) { this.items = items; this.x = x; this.y = y; this.gap = o.gap || 15; this.w = o.w || 120; this.align = o.align || 'l'; this.i = o.i || 0; this.col = o.col || C.bone; this.hot = o.hot || C.amber; this.t = 0; this.drag = -1; this.off = 0; this.view = o.view || 99; }
  row(k) { return this.y + (k - this.off) * this.gap; } rect(k) { const x = this.align === 'c' ? this.x - this.w / 2 : this.x; return [x - 11, this.row(k) - 4, this.w + 18, this.gap]; }
  slide(it, v) { v = clamp(Math.round(v * 10) / 10, 0, 1); if (v !== it.get()) { it.set(v); Sound.play('move'); } }
  sel(k) { if (k !== this.i) { this.i = k; Sound.play('move'); } if (this.i < this.off) this.off = this.i; if (this.i >= this.off + this.view) this.off = this.i - this.view + 1; }
  update(dt) {
    this.t += dt; const n = this.items.length, L = this.items; if (!n) return; if (Input.hit('up')) this.sel((this.i + n - 1) % n); if (Input.hit('down')) this.sel((this.i + 1) % n); if (Mouse.wheel && n > this.view) this.sel(clamp(this.i + Math.sign(Mouse.wheel), 0, n - 1)); const it = L[this.i];
    if (it.type === 'slider') { if (Input.hit('left')) this.slide(it, it.get() - 0.1); if (Input.hit('right')) this.slide(it, it.get() + 0.1); } else if (it.type && (Input.hit('left') || Input.hit('right'))) { it.flip(Input.hit('left') ? -1 : 1); Sound.play('ok'); }
    if (Mouse.moved || Mouse.hit) for (let k = this.off; k < Math.min(n, this.off + this.view); k++) { const [x, y, w, h] = this.rect(k); if (Mouse.x >= x && Mouse.x < x + w && Mouse.y >= y && Mouse.y < y + h) { if (this.drag < 0) this.sel(k); if (Mouse.hit) { const m = L[k]; if (m.type === 'slider') this.drag = k; else return this.fire(m); } } }
    if (this.drag >= 0) { if (Mouse.down || Mouse.hit) { const s = L[this.drag]; this.slide(s, (Mouse.x - s._x) / s._w); } else this.drag = -1; } if (Input.hit('ok') && it.type !== 'slider') this.fire(it);
  }
  fire(it) { if (it.type) { it.flip(1); Sound.play('ok'); } else if (it.go) { Sound.play(it.sfx || 'ok'); it.go(); } }
  draw(g) {
    const n = Math.min(this.items.length, this.off + this.view); for (let k = this.off; k < n; k++) {
      const it = this.items[k], on = k === this.i, y = this.row(k), col = it.off ? C.faint : on ? this.hot : it.col || this.col, x = this.align === 'c' && !it.type ? this.x - big.width(it.label) / 2 : this.x; if (on) text(g, '\u25b6', x - 10 + Math.round(Math.sin(this.t * 7)), y, this.hot, { sh: '#000' }); text(g, it.label, x, y, col, { sh: '#000' });
      if (it.right) text(g, it.right, this.x + this.w, y, on ? this.hot : C.dim, { align: 'r' }); if (it.type === 'slider') { const sw = 60, sx = this.x + this.w - sw - 26, v = it.get(); it._x = sx; it._w = sw; for (let j = 0; j < 10; j++) R(g, sx + j * 6, y, 4, 7, j < Math.round(v * 10) ? col : '#352a4a'); text(g, String(Math.round(v * 100)), this.x + this.w, y, col, { align: 'r' }); } else if (it.type) { const v = it.val(); text(g, v, this.x + this.w, y, v === 'OFF' ? C.faint : on ? C.amber : C.teal, { align: 'r' }); }
    }
    if (this.items.length > this.view) { const h = this.view * this.gap - 6, b = Math.max(8, h * this.view / this.items.length), p = this.off / (this.items.length - this.view); R(g, this.x + this.w + 9, this.y - 2, 2, h, '#2b2040'); R(g, this.x + this.w + 9, this.y - 2 + (h - b) * p, 2, b, C.edge); }
  }
}
const toggle = (k, label, f) => ({ type: 'toggle', label, val: () => Settings[k] ? 'ON' : 'OFF', flip: () => { Settings[k] = !Settings[k]; saveSettings(); if (f) f(); } });
const dimmer = (g, a = 0.86) => { g.fillStyle = `rgba(8,4,14,${a})`; g.fillRect(0, 0, W, H); };

class SettingsView {
  constructor() {
    const s = (k, label) => ({ type: 'slider', label, get: () => Settings[k], set: v => { Settings[k] = v; Sound.volumes(); saveSettings(); } });
    this.m = new Menu([toggle('mute', 'MUTE EVERYTHING', () => Sound.volumes()), s('master', 'MASTER VOLUME'), s('music', 'MUSIC'), s('sfx', 'SOUND EFFECTS'), { type: 'x', label: 'TEXT SPEED', val: () => ['SLOW', 'NORMAL', 'INSTANT'][Settings.text], flip: d => { Settings.text = (Settings.text + d + 3) % 3; saveSettings(); } }, toggle('crt', 'CRT SCREEN'), toggle('shake', 'SCREEN SHAKE', () => FX.hit(0, 4)), toggle('calm', 'REDUCE FLASHING'),
    { type: 'x', label: 'FULLSCREEN', val: () => document.fullscreenElement ? 'ON' : 'OFF', flip: () => { const d = document; try { const p = d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }, { label: 'BACK', sfx: 'back', go: () => Game.pop() }], 0, 0, { w: 220, gap: 14 });
  }
  update(dt) { this.m.x = W / 2 - 104; this.m.y = H / 2 - 74; if (Input.hit('pause')) { Sound.play('back'); Game.pop(); return; } this.m.update(dt); }
  draw(g) { dimmer(g, 0.93); const y = H / 2 - 104; fancy(g, W / 2 - 134, y, 268, 208); caps.draw(g, 'Settings', W / 2, y + 8, C.amber, { align: 'c' }); this.m.draw(g); R(g, W / 2 - 60, y + 180, 120, 1, '#2b2040'); anasMark(g, W / 2, y + 184); }
}
class Confirm {
  constructor(q, yes, lab = 'YES') { this.q = q; this.m = new Menu([{ label: 'NO, GO BACK', sfx: 'back', go: () => Game.pop() }, { label: lab, go: () => { Game.pop(); yes(); } }], 0, 0, { align: 'c', w: 150 }); }
  update(dt) { this.m.x = W / 2; this.m.y = H / 2 + 8; if (Input.hit('pause')) { Game.pop(); return; } this.m.update(dt); }
  draw(g) { dimmer(g, 0.9); fancy(g, W / 2 - 120, H / 2 - 46, 240, 92); big.wrap(this.q, 210).forEach((l, i) => text(g, l, W / 2, H / 2 - 32 + i * 12, C.bone, { align: 'c' })); this.m.draw(g); }
}
class Pause {
  constructor(kind) {
    const it = [{ label: 'RESUME', sfx: 'back', go: () => Game.pop() }]; this.kind = kind; const quit = { label: 'RETURN TO TITLE', go: () => { Game.clear(); saveRun(); Game.go(() => new Title()); } };
    if (kind === 'world') { if (Run.intro) it.push({ label: 'BAG', go: () => Game.push(new Bag()) }); it.push({ label: 'SETTINGS', go: () => Game.push(new SettingsView()) }, { label: 'ABOUT', go: () => Game.push(new About()) }, { label: 'START OVER', go: () => Game.push(new Confirm('Start the whole Saturday again?', () => { Game.clear(); Game.newRun(); }, 'YES, START OVER')) }, quit); }
    else it.push({ label: 'RESTART', go: () => { Game.clear(); Game.scene.restart(); } }, { label: 'SETTINGS', go: () => Game.push(new SettingsView()) }, { label: 'STEP AWAY', go: () => { Game.clear(); Game.scene.leave(); } });
    this.m = new Menu(it, 0, 0, { align: 'c', w: 160, gap: 16 }); this.t = 0; this.line = pick(['Paused', 'Paused', 'Paused', 'It does not pause']);
  }
  update(dt) { this.t += dt; this.m.x = W / 2; this.m.y = H / 2 - 36; if (Input.hit('pause')) { Sound.play('back'); Game.pop(); return; } this.m.update(dt); }
  draw(g) { dimmer(g, 0.8); caps.draw(g, this.t < 1.4 ? 'Paused' : this.line, W / 2, H / 2 - 76, '#fff3dc', { align: 'c', sh: '#5a1f46' }); this.m.draw(g); if (this.kind === 'world' && Run.intro) tiny(g, objective(), W / 2, H - 26, C.dim, { align: 'c' }); }
}
class About {
  constructor() { this.t = 0; } update(dt) { this.t += dt; if (this.t > 0.2 && (Input.hit('ok') || Input.hit('pause') || Mouse.hit)) { Sound.play('back'); Game.pop(); } }
  draw(g) { dimmer(g, 0.95); fancy(g, W / 2 - 150, H / 2 - 100, 300, 200); caps.draw(g, 'The Last Player', W / 2, H / 2 - 90, '#fff3dc', { align: 'c', sh: '#5a1f46' }); ['A town that only happens on Saturday.', '', 'Everything here is drawn, animated and', 'sounded by code. No pictures, no samples.', '', 'WALK  WASD or arrows     RUN  Shift', 'JUMP  Space     TALK, USE  E', 'BAG  Q     MUTE  M     PAUSE  Esc or P', '', 'Lettering: Caprasimo, SIL Open Font License.'].forEach((l, i) => text(g, l, W / 2, H / 2 - 62 + i * 11, i < 1 ? C.amber : C.dim, { align: 'c' })); anasMark(g, W / 2, H / 2 + 64); tiny(g, 'E  BACK', W / 2, H / 2 + 88, C.faint, { align: 'c' }); }
}

/* ---------- dialogue ----------
   A line is only ever left by the player pressing a key, and the last line stays
   on screen while the choices are open. */
const Log = [];
class Talk {
  constructor(lines, o = {}) { this.L = lines.slice(); this.o = o; this.i = 0; this.t = 0; this.setup(); }
  setup() { let l = this.L[this.i]; if (typeof l === 'string') l = { t: l }; this.l = l; const s = this.o.sat; this.who = l.who || this.o.who || (s ? 'MISTER SATURDAY' : ''); this.spec = l.spec || this.o.spec; this.wrapd = s ? wrapCaps(l.t, W - 158) : big.wrap(l.t, W - (this.spec ? 122 : 62)); this.full = this.wrapd.join('\n'); this.n = Settings.text === 2 ? this.full.length : 0; this.doneAt = this.n ? 0 : -1; this.menu = null; if (this.who) { Log.push([this.who, l.t]); if (Log.length > 60) Log.shift(); } if (l.sfx) Sound.play(l.sfx); if (l.fx) l.fx(); }
  get typing() { return this.n < this.full.length; }
  update(dt) {
    this.t += dt; if (this.doneAt >= 0) this.doneAt += dt; const press = Input.hit('ok') || Mouse.hit;
    if (this.menu) { if (this.doneAt > 0.2) this.menu.update(dt); return; }
    if (this.typing) { const w = Math.floor(this.n), ch = this.full[w], sp = (this.o.sat ? 24 : 46) * (Settings.text ? 1 : 0.55) * ('.?!'.includes(ch) ? 0.16 : ch === ',' ? 0.35 : 1); this.n += dt * sp; if (Math.floor(this.n) > w && w % 2 === 0 && /\w/.test(ch)) Sound.play(this.o.sat ? 'satvoice' : this.who ? 'talk' : 'type', this.o.voice || (this.spec && this.spec.voice) || 180); if (press && this.t > 0.15) this.n = this.full.length; if (!this.typing) { this.doneAt = 0; } return; }
    if (this.doneAt < 0) this.doneAt = 0; if (this.o.choices && this.i === this.L.length - 1) { if (this.doneAt > 0.12) { const ch = this.o.choices(); this.menu = new Menu(ch.map(c => ({ label: c.label, right: c.right, off: c.off, col: c.col, go: () => { Game.pop(); c.go(); } })), 0, 0, { gap: 13, w: Math.max(110, ...ch.map(c => big.width(c.label) + (c.right ? big.width(c.right) + 18 : 0))), view: 9 }); } return; }
    if (press && this.doneAt > 0.18) this.next();
  }
  next() { if (++this.i >= this.L.length) { Game.pop(); if (this.o.done) this.o.done(); } else this.setup(); }
  draw(g) {
    const s = this.o.sat, h = 78, x = 12, w = W - 24, y = this.o.top ? 14 : H - h - 10; if (s) { panel(g, x, y, w, h, '#2a1024', '#e793ae'); R(g, x + 4, y + 4, w - 8, 1, '#5a2444'); R(g, x + 4, y + h - 5, w - 8, 1, '#5a2444'); } else fancy(g, x, y, w, h); let tx = x + 14;
    if (s) { satFace(g, x + 50, y + 30, 36, { expr: this.l.e || this.o.e || 'smile', lx: Math.sin(this.t * 0.7) * 0.6, tilt: this.l.tilt || 0, blink: this.t % 5 > 4.86 }); tx = x + 108; } else if (this.spec) { panel(g, x + 6, y + 6, 68, 66, '#000', C.edge); drawPortrait(g, this.spec, x + 8, y + 7, { talk: this.typing, mood: this.l.m || this.o.m, noeyes: this.spec.noeyes }); tx = x + 84; }
    if (this.who) { const ww = big.width(this.who) + 14; panel(g, tx - 6, y - 9, ww, 15, s ? '#e793ae' : '#3a2050', s ? '#ffd9e6' : '#8a5fa8'); text(g, this.who, tx + 1, y - 5, s ? '#4a0f2c' : C.amber); }
    let left = Math.floor(this.n); if (s) { this.wrapd.forEach((l, i) => { if (left > 0) { let px = tx; [...l].slice(0, left).forEach((ch, k) => { if (ch === ' ') { px += caps.sp + 1; return; } const q = caps.bake(ch); g.drawImage(tinted(q, '#5a1638'), px + 1, y + 14 + i * 19 + 1); g.drawImage(tinted(q, '#ffe6ef'), px, y + 14 + i * 19 + Math.round(Math.sin(T * 3 + k * 0.6 + i) * 0.8)); px += q.width + 1; }); } left -= l.length + 1; }); }
    else this.wrapd.forEach((l, i) => { if (left > 0) text(g, l.slice(0, left), tx, y + 14 + i * 13, this.o.col || C.bone); left -= l.length + 1; });
    if (!this.typing && !this.menu && !(this.o.choices && this.i === this.L.length - 1)) { const b = Math.round(Math.sin(this.t * 6)); keycap(g, Input.touch ? 'TAP' : 'E', x + w - (Input.touch ? 38 : 27), y + h - 18, s ? '#ffb0cc' : C.amber); text(g, '\u25b6', x + w - 13 + b, y + h - 16, s ? '#ffd9e6' : C.amber); }
    if (this.menu) { const n = this.menu.items.length, mw = this.menu.w + 40, mh = n * 13 + 12, mx = W - 12 - mw, my = this.o.top ? y + h + 8 : y - mh - 6; fancy(g, mx, my, mw, mh); this.menu.x = mx + 22; this.menu.y = my + 10; this.menu.draw(g); }
  }
}
function wrapCaps(s, max) { const out = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (caps.width(t) > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; }
const think = (lines, done, top) => Game.push(new Talk([].concat(lines), { col: '#d8cfe6', done, top }));
const satSay = (lines, done, o = {}) => Game.push(new Talk([].concat(lines), { sat: 1, done, ...o }));

class NoteView {
  constructor(n, again, done) { this.n = n; this.t = 0; this.done = done; Sound.play('paper'); if (!again) Sound.play('note'); }
  update(dt) { this.t += dt; if (this.t > 0.35 && (Input.hit('ok') || Input.hit('pause') || Mouse.hit)) { Sound.play('paper'); Game.pop(); if (this.done) this.done(); } }
  draw(g) {
    const n = this.n, k = ease(this.t * 4), w = n.w || 200, L = n.lines, h = n.h || 26 + L.length * 12, x = Math.round((W - w) / 2), y = Math.round(lerp(H, (H - h - 30) / 2, k)); g.fillStyle = `rgba(8,4,14,${0.8 * k})`; g.fillRect(0, 0, W, H); R(g, x + 4, y + 5, w, h, 'rgba(0,0,0,.5)'); R(g, x, y, w, h, n.paper || '#d6cba9'); const s = seeded(n.title.length * 77); for (let i = 0; i < 40; i++) R(g, x + s() * (w - 6), y + s() * (h - 2), 1 + s() * 5, 1, '#00000012'); R(g, x, y + h - 1, w, 1, '#0004'); for (let i = 0; i < 7; i++) { R(g, x + w - 7 + i, y, 7 - i, 1, '#0c0814'); R(g, x + w - 7, y + i, i + 1, 1, '#b8ab88'); }
    if (n.draw) n.draw(g, x, y, w, h); L.forEach((l, i) => { const o = typeof l === 'string' ? { t: l } : l; text(g, o.t, o.c ? W / 2 : x + 14, y + 14 + i * 12, o.k || n.ink || '#1c1420', o.c ? { align: 'c' } : {}); if (o.x) R(g, x + 12, y + 17 + i * 12, w - 28, 1, '#a8323a'); }); if (k >= 1 && n.after) { const A = big.wrap(n.after, W - 60); A.forEach((l, i) => text(g, l, W / 2, y + h + 9 + i * 11, '#d8cfe6', { align: 'c', sh: '#000' })); if (this.t > 0.5) tiny(g, Input.touch ? 'TAP TO CLOSE' : 'E  CLOSE', W / 2, y + h + 14 + A.length * 11, C.faint, { align: 'c' }); }
  }
}
/* a full-screen look at a monitor */
class ScreenView {
  constructor(o) { this.o = o; this.t = 0; this.n = 0; this.full = o.lines.join(''); Sound.play('boot'); }
  update(dt) { this.t += dt; const L = this.full.length; if (this.t > 0.5 && this.n < L) { const w = Math.floor(this.n); this.n += dt * (this.o.cps || 22); if (Math.floor(this.n) > w) Sound.play('type'); } if (this.t > 0.4 && (Input.hit('ok') || Input.hit('pause') || Mouse.hit)) { if (this.n < L && !Input.hit('pause')) { this.n = L; return; } Sound.play('off'); FX.hit(0.35); Game.pop(); if (this.o.done) this.o.done(); } }
  draw(g) {
    const o = this.o, w = 300, h = 190, x = (W - w) / 2, y = 22; R(g, 0, 0, W, H, '#050309'); R(g, x - 26, y - 18, w + 52, h + 80, o.side || '#1a171f'); R(g, x - 26, y - 18, 3, h + 80, o.trim || '#2b2733'); R(g, x - 14, y - 11, w + 28, h + 22, '#0b0a0f'); R(g, x - 7, y - 6, w + 14, h + 12, '#16131d'); R(g, x, y, w, h, o.bg || '#060508'); const on = ease(this.t * 5);
    if (on < 1) { const hh = Math.max(1, h * on); R(g, x, y, w, h, '#000'); R(g, x, y + h / 2 - hh / 2, w, hh, o.col || C.bone); } else { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); if (o.art) o.art(g, x, y, w, h, this.t); for (let i = 0; i < 40; i++) R(g, x + rnd(0, w), y + rnd(0, h), rnd(1, 6), 1, 'rgba(255,255,255,.05)'); const s = o.s || 2; let left = Math.floor(this.n); const lh = 11 * s, top = y + (o.top != null ? o.top : (h - o.lines.length * lh) / 2 + 2); o.lines.forEach((l, i) => { if (left > 0) text(g, l.slice(0, left), x + w / 2, top + i * lh, o.col || C.bone, { align: 'c', s }); left -= l.length; }); R(g, x, y + (this.t * 40 % h), w, 2, 'rgba(255,255,255,.05)'); g.restore(); }
    R(g, x - 26, H - 34, w + 52, 34, '#241f2e'); R(g, x - 26, H - 34, w + 52, 1, '#4a4258'); if (this.t > 0.6) tiny(g, Input.touch ? 'TAP  STEP BACK' : 'E  STEP BACK', W / 2, H - 20, C.dim, { align: 'c' });
  }
}

/* ---------- the bag ---------- */
class Bag {
  constructor(tab = 0) { this.tab = tab; this.t = 0; this.load(); }
  load() {
    const T0 = [['TO DO', questList()], ['ITEMS', itemList()], ['PEOPLE', peopleList()], ['NOTES', NOTES.map((n, i) => Run.notes.includes(i) ? { label: n.title, d: 'Read it again?', go: () => Game.push(new NoteView(n, true)) } : { label: '- - -', off: 1, d: 'Somewhere in the arcade.' })], ['AWARDS', Object.keys(AWARDS).map(k => ({ label: Meta.ach.includes(k) ? AWARDS[k][0] : '? ? ?', off: !Meta.ach.includes(k), d: Meta.ach.includes(k) || !AWARDS[k][2] ? AWARDS[k][1] : 'A secret.' }))], ['HEARD', Log.slice(-40).reverse().map(([w, t]) => ({ label: w.slice(0, 16), d: t }))]];
    this.tabs = T0; const L = T0[this.tab][1]; this.L = L.length ? L : [{ label: 'NOTHING YET', off: 1, d: '' }]; this.m = new Menu(this.L.map(e => ({ label: e.label, right: e.right, off: e.off, col: e.col, go: e.go ? () => { e.go(); if (Game.over[Game.over.length - 1] === this) { const i = this.m.i, o = this.m.off; this.load(); this.m.i = Math.min(i, this.m.items.length - 1); this.m.off = o; } } : null })), 46, 76, { w: 158, gap: 13, view: 11 });
  }
  update(dt) { this.t += dt; if (Input.hit('pause') || Input.hit('bag')) { Sound.play('zip'); Game.pop(); return; } const n = this.tabs.length; if (Input.hit('left') || Input.hit('right')) { this.tab = (this.tab + (Input.hit('left') ? n - 1 : 1)) % n; Sound.play('page'); this.load(); return; } if (Mouse.hit) { let x = 34; for (let i = 0; i < n; i++) { const w = big.width(this.tabs[i][0]) + 16; if (Mouse.y > 34 && Mouse.y < 54 && Mouse.x > x && Mouse.x < x + w) { this.tab = i; Sound.play('page'); this.load(); return; } x += w + 2; } if (Mouse.x > W - 46 && Mouse.y < 32) { Game.pop(); return; } } this.m.update(dt); }
  draw(g) {
    dimmer(g, 0.88); caps.draw(g, 'Your Bag', 34, 12, '#fff3dc', { sh: '#5a1f46' }); ticketIcon(g, W - 92, 18); text(g, `${Run.tickets} tickets`, W - 78, 18, C.amber); let x = 34; this.tabs.forEach(([n], i) => { const w = big.width(n) + 16, on = i === this.tab; panel(g, x, on ? 36 : 39, w, 24, on ? C.panel : '#0f0a18', on ? C.amber : '#352a4a'); text(g, n, x + 8, on ? 43 : 45, on ? C.amber : C.faint); x += w + 2; });
    fancy(g, 26, 56, W - 52, H - 82); R(g, 26 + 196, 66, 1, H - 102, '#2b2040'); this.m.draw(g); const e = this.L[this.m.i]; if (e) { if (e.icon) { g.save(); e.icon(g, 236, 72); g.restore(); } const top = e.icon ? 150 : 74; big.wrap(e.label.length > 2 && !e.off ? e.head || e.label : '', 200).forEach((l, i) => text(g, l, 236, top + i * 11, C.amber)); big.wrap(e.d || '', 200).forEach((l, i) => text(g, l, 236, top + 16 + i * 12, C.bone)); if (e.go) text(g, 'E  ' + (e.verb || 'OPEN'), 236, H - 44, C.teal); }
    tiny(g, '\u2190 \u2192'.replace(/[^\x00-\x7f]/g, '') + 'LEFT AND RIGHT CHANGE PAGE   Q CLOSES', W / 2, H - 16, C.faint, { align: 'c' });
  }
}
/* achievements slide in from the corner */
const Toast = { q: [], t: 0, push(a, b) { this.q.push([a, b]); }, update(dt) { if (!this.q.length) return; if (this.t === 0) Sound.play('award'); this.t += dt; if (this.t > 3.6) { this.t = 0; this.q.shift(); } }, draw(g) { if (!this.q.length) return; const [a, b] = this.q[0], k = ease(Math.min(this.t * 4, (3.6 - this.t) * 4)), w = Math.max(big.width(a), big.width(b)) + 40, x = W - (w + 8) * k; fancy(g, x, 24, w, 32); ell(g, x + 17, 40, 8, 8, '#8a4a1c'); ell(g, x + 17, 40, 7, 7, '#ffb95a'); text(g, '*', x + 15, 37, '#8a4a1c'); text(g, a, x + 30, 31, C.amber); text(g, b, x + 30, 42, C.dim); } };
function award(k) { if (Meta.ach.includes(k)) return; Meta.ach.push(k); saveMeta(); const a = AWARDS[k]; if (a) Toast.push(a[0], a[1]); }
