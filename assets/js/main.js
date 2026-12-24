/* main: loading, title, transitions, the loop */
'use strict';
const PP = { h: '#5d3f45', H: '#85605f', s: '#f0bf9c', S: '#c98a6c', e: '#201820', y: '#f2ad35', Y: '#b86f22', w: '#efe8d8', b: '#4c6f9a', B: '#334d70', f: '#e4e0d4' };
/* the loading screen does real work: it paints the town */
class Boot {
  constructor() { this.t = 0; this.i = 0; this.jobs = [...Object.keys(BLD).map(k => () => BCACHE[k] = BLD[k]()), () => frames(heroSpec()), ...Object.values(SPEC).map(s => () => frames(s)), () => townGround(), () => { for (const k of ['oak', 'pine', 'cherry', 'birch', 'gold']) for (let v = 0; v < 4; v++) PC['tr' + k + v] = treeSprite(k, v * 13 + k.length); }, () => { fogSprite(); cloudSprite(); }]; this.done = false; this.line = pick(['PAINTING THE ROAD', 'WINDING THE CLOCK TO 11:59', 'POURING THE COFFEE', 'PUTTING THE MOON BACK', 'COUNTING THE PLAYERS']); }
  onEnter() { Post.res(480, 270); }
  update(dt) { this.t += dt; if (this.i < this.jobs.length) { this.jobs[this.i++](); if (this.i === this.jobs.length) { this.done = true; window.READY = true; } } else if (this.t > 0.5 && (Input.any || Mouse.hit)) { Sound.play('coin'); Game.go(() => new Title()); } }
  draw(g) {
    R(g, 0, 0, W, H, '#120a1e'); const B = ['#f4e4c6', '#ffd45e', '#6fe0cc', '#8ac979', '#ff9ec4', '#e5574f', '#7d6bd0']; B.forEach((c, i) => R(g, i * W / 7, 0, W / 7 + 1, 150, mix(c, '#120a1e', 0.35))); B.slice().reverse().forEach((c, i) => R(g, i * W / 7, 150, W / 7 + 1, 12, i % 2 ? '#120a1e' : mix(c, '#120a1e', 0.55))); ell(g, W / 2, 98, 82, 84, '#120a1e'); const u = this.i / this.jobs.length; satFace(g, W / 2, 100, 58, { expr: this.done ? 'smile' : 'flat', blink: !this.done && u < 0.5, lx: Math.sin(this.t * 1.3) }); R(g, 0, 180, W, 90, '#120a1e'); caps.draw(g, this.done ? 'Thank you for waiting' : 'Please stand by', W / 2, 190, '#ffe6ef', { align: 'c', sh: '#5a1638' });
    if (!this.done) { R(g, W / 2 - 90, 216, 180, 8, '#2b2040'); R(g, W / 2 - 89, 217, 178 * u, 6, C.amber); tiny(g, this.line, W / 2, 230, C.faint, { align: 'c' }); } else { if (Math.floor(T * 1.8) % 2) text(g, Input.touch ? 'TAP TO BEGIN' : 'PRESS ANY KEY', W / 2, 214, C.amber, { align: 'c' }); tiny(g, 'HEADPHONES ARE A GOOD IDEA.  FLASHING LIGHTS: SEE SETTINGS.', W / 2, 230, C.faint, { align: 'c' }); } anasMark(g, W / 2, 244);
  }
}
/* the signature hangs under the logo on its own little sign */
function ANAS_RIBBON(g, x, y) { const w = 118, l = Math.round(x - w / 2); for (const q of [-40, 40]) R(g, x + q, y - 5, 1, 7, '#2a1238'); R(g, l + 2, y + 3, w, 22, 'rgba(10,4,18,.5)'); R(g, l, y, w, 22, '#2a1238'); R(g, l + 1, y + 1, w - 2, 20, '#ffb95a'); R(g, l + 2, y + 2, w - 4, 18, '#2a1238'); anasMark(g, x, y + 2, { dim: '#f0d0e0' }); }
class Title {
  constructor() {
    const save = loadRun(), L = []; if (save) L.push({ label: 'CONTINUE', go: () => { Run = save; Game.go(() => new World(Run.area in AREAS ? Run.area : 'arcade', { x: Run.x, y: Run.y })); } }); L.push({ label: 'NEW GAME', go: () => save ? Game.push(new Confirm('This erases the Saturday you left running.', () => Game.newRun(), 'START OVER')) : Game.newRun() }, { label: 'SETTINGS', go: () => Game.push(new SettingsView()) }, { label: 'CREDITS', go: () => Game.go(() => new Credits(null)) }, { label: 'BACK TO THE WEBSITE', go: () => { Sound.music('none'); location.href = 'index.html'; } });
    this.m = new Menu(L, 40, save ? 144 : 156, { w: 130, gap: 17 }); this.t = 0; this.night = Meta.endings.length && !Meta.endings.includes('C') ? 1 : 0; this.idle = 0; this.sat = null; this.next = rnd(14, 22); this.dark = 0;
  }
  onEnter() { Post.res(480, 270); Sound.ambience(''); Sound.music('title'); Sound.heatTo = 0; }
  update(dt) { this.t += dt; this.m.update(dt); this.next -= dt; if (this.next < 0) { if (!this.sat) { this.dark = 0.3; Sound.play('off'); this.sat = { x: 1246, pose: 'lean', dir: -1, expr: 'smile' }; this.next = 5; } else { this.dark = 0.3; Sound.play('buzz'); this.sat = null; this.next = rnd(16, 28); } } if (this.dark > 0) this.dark -= dt; }
  draw(g) {
    const cam = 842 + Math.sin(this.t * 0.12) * 8; panorama(g, W, cam, this.t, { night: this.night, folk: Meta.endings.includes('C') ? RESIDENTS() : [], hero: { x: 1104, dir: 'up', walk: -1 }, cat: 1130, moonx: 440, moony: 108, moonr: 34, sat: this.sat, lx: (Mouse.x > 0 ? (Mouse.x - 400) / 240 : 0), stay: this.t % 11 > 9.4, sunday: Meta.endings.includes('C') }); if (this.dark > 0) R(g, 0, 0, W, H, '#06040c');
    g.fillStyle = 'rgba(18,8,30,.8)'; g.fillRect(0, 128, 186, 116); for (let i = 0; i < 4; i++) { g.fillStyle = g.createPattern(DITHER[13 - i * 4], 'repeat'); g.globalAlpha = 0.8; g.fillRect(186 + i * 5, 128, 5, 116); } g.globalAlpha = 1; R(g, 0, 128, 186, 1, '#ffb95a'); R(g, 0, 243, 186, 1, '#ffb95a'); const bob = Math.round(Math.sin(this.t * 0.9) * 1.5); logo.draw(g, 'THE LAST PLAYER', W / 2, 16 + bob, '#5a1f46', { align: 'c', sh: '#1a0a24', sx: 4, sy: 6 }); const lg = logo.bake('THE LAST PLAYER'), x = Math.round(W / 2 - lg.width / 2); if (!this.lg) { this.lg = make(lg.width, lg.height, q => { q.drawImage(lg, 0, 0); q.globalCompositeOperation = 'source-atop'; for (let y = 0; y < lg.height; y++) R(q, 0, y, lg.width, 1, mix('#fff6dc', '#ff8fb4', clamp((y - 8) / 24, 0, 1))); q.globalCompositeOperation = 'source-atop'; R(q, 0, 18, lg.width, 1, '#ffd9b0'); }); } g.drawImage(this.lg, x, 13 + bob); ANAS_RIBBON(g, W / 2, 56 + bob);
    this.m.draw(g); if (Meta.endings.length) tiny(g, `ENDINGS ${Meta.endings.length}/3   AWARDS ${Meta.ach.length}/${Object.keys(AWARDS).length}`, 40, 232, C.dim, { sh: '#000' });
  }
}
/* stepping away from a machine. Once, the dead glass shows who is behind you */
class PowerOff {
  constructor(id, won) { const [c, x] = mk(W, H); x.drawImage(frame, 0, 0); this.img = c; this.t = 0; this.id = id; this.won = won; this.ref = won && lamps() === 2 && !Run.scared; Sound.play('off'); Sound.music('none'); this.ev = 0; }
  update(dt) { this.t += dt; const t = this.t; if (this.ref) { if (t > 1.3 && this.ev < 1) { this.ev = 1; Sound.play('breath'); } if (t > 3 && this.ev < 2) { this.ev = 2; Sound.play('swell'); } if (t > 5.3 && this.ev < 3) { this.ev = 3; Sound.play('cane'); } } if (t > (this.ref ? 7.4 : 0.95)) { if (this.ref) { Run.scared = true; Sound.play('clunk'); } Game.cut(new World('arcade', { x: rowX({ runner: 1, pixels: 2, look: 3 }[this.id]) + 16, y: 110, dir: this.won ? 'down' : 'up', won: this.won ? this.id : null })); } }
  draw(g) {
    R(g, 0, 0, W, H, '#000'); const t = this.t; if (t < 0.16) { const h = Math.max(2, H * (1 - t / 0.16)); g.drawImage(this.img, 0, (H - h) / 2, W, h); g.globalAlpha = t / 0.16 * 0.8; R(g, 0, (H - h) / 2, W, h, '#fff'); g.globalAlpha = 1; } else if (t < 0.34) { const w = Math.max(2, W * (1 - (t - 0.16) / 0.18)); R(g, (W - w) / 2, H / 2 - 1, w, 2, '#fff'); }
    if (this.ref && t > 1) { const a = clamp((t - 1) / 1.6, 0, 1); g.globalAlpha = a * 0.5; R(g, 0, 0, W, H, '#0d0a18'); for (let i = 0; i < 40; i++) R(g, 0, H - i * 2, W, 1, `rgba(60,50,90,${0.1 - i * 0.002})`); g.globalAlpha = a * 0.34; const s = frames(heroSpec()).down[t % 3 < 0.15 ? 'blink' : 'idle']; g.drawImage(Array.isArray(s) ? s[0] : s, 0, 0, 22, 45, W / 2 - 88, 10, 176, 360); const k = ease(clamp((t - 2.6) / 3, 0, 1)); g.globalAlpha = 0.5 * k; const y = lerp(150, 78, k); satFace(g, W / 2 - 92 + k * 18, y, 44, { expr: t > 6 ? 'smile' : 'flat', lx: 1, tilt: 0.12 * k }); if (t > 5.3) { g.globalAlpha = 0.5; for (let i = 0; i < 4; i++) R(g, W / 2 - 76 + i * 11, 168 + (i % 2) * 2, 9, 26, '#fbf5ea'); ell(g, W / 2 - 56, 166, 24, 9, '#fbf5ea'); } g.globalAlpha = 0.05; limb(g, [[40, H], [130, 0]], 14, '#fff'); g.globalAlpha = 1; }
  }
}
const Secrets = { seq: [], key(c) { this.seq.push(c); if (this.seq.length > 10) this.seq.shift(); const s = this.seq.join(); if (s === 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,KeyB,KeyA') { Run.seen.konami = 1; Toast.push('ANAS SAYS HI', 'Dryer seven is open.'); Sound.play('jingle'); if (Game.scene instanceof World && once('konamiT')) gain(30); } if (s.endsWith('KeyA,KeyN,KeyA,KeyS')) { Toast.push('MADE BY ANAS', 'He heard you.'); Sound.play('meow'); FX.hit(0.3); } } };
const Game = {
  scene: null, over: [], tr: null,
  push(o) { this.over.push(o); }, pop() { this.over.pop(); }, clear() { this.over.length = 0; },
  cut(s) { this.clear(); this.scene = s; Sound.heatTo = 0; FX.glitch = Math.min(FX.glitch, 0.3); if (s.onEnter) s.onEnter(); }, go(make) { if (!this.tr) this.tr = { t: 0, make, d: 0.36 }; },
  newRun() { Run = freshRun(); Log.length = 0; store.set('tlp2.run', null); Sound.music('none'); this.go(() => { Run = freshRun(); return new World('arcade', { wake: true, quiet: true }); }); }, leaveMachine(id, won) { this.cut(new PowerOff(id, won)); },
  onBlur() { const s = this.scene; if (this.over.length || this.tr || !s) return; if (s instanceof World && !s.lock) this.push(new Pause('world')); else if (['play'].includes(s.mode)) this.push(new Pause('machine')); },
  tick(dt) {
    T += dt; Pad.poll(); FX.update(dt); Toast.update(dt); if (Input.hit('mute')) { Settings.mute = !Settings.mute; saveSettings(); Sound.volumes(); Toast.push(Settings.mute ? 'SOUND OFF' : 'SOUND ON', 'M switches it back.'); }
    if (this.tr && this.tr.make) { this.tr.t += dt; if (this.tr.t >= this.tr.d) { const m = this.tr.make; this.tr.make = null; this.tr.t = 0; this.cut(m()); } }
    else { if (this.tr) { this.tr.t += dt; if (this.tr.t >= this.tr.d) this.tr = null; } const s = this.scene; if (Run.intro && !(this.over[0] instanceof Pause) && (s instanceof World || s.mode === 'play')) Run.time += dt; const top = this.over[this.over.length - 1]; if (top) { top.update(dt); if (s instanceof World && !(this.over[0] instanceof Pause) && !(this.over[0] instanceof Bag)) s.ambient(dt); } else s.update(dt); }
    Sound.muffle(this.over.some(o => o instanceof Pause || o instanceof Bag || o instanceof NoteView)); Input.eat();
  },
  draw() { FX.bloom = lerp(FX.bloom, this.over.some(o => o instanceof NoteView) ? 0.12 : this.scene instanceof World && this.scene.A.outdoor ? 0.34 : 0.75, 0.3); const s = this.scene, sat = s instanceof World && s.A.outdoor && !Run.sunday ? [1.05, 0.95, 0.82, 0.55][Run.act] : 1; FX.sat = lerp(FX.sat, sat, 0.05); s.draw(G); for (const o of this.over) o.draw(G); Toast.draw(G); if (this.tr) dissolve(G, this.tr.make ? this.tr.t / this.tr.d : 1 - this.tr.t / this.tr.d); Post.present(); }
};
Post.init(); bindPointer(); Game.scene = new Boot(); Game.scene.onEnter();
let last = 0, acc = 0; const STEP = 1 / 60;
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; acc += dt; while (acc >= STEP) { acc -= STEP; Game.tick(STEP); } Sound.tick(); Game.draw(); }
requestAnimationFrame(loop);
console.log("%cTHE LAST PLAYER%c  made by ANAS\n%cYou're looking behind the screen. He can see you there too.", 'font:700 20px serif;color:#ff8fb4', 'color:#ffb95a', 'color:#8a7ca4');
