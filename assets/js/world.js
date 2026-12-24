/* world: movement, camera, collisions, light, weather. Every place in the game runs through here */
'use strict';
const AREAS = {};
const WALK = 74, RUN = 128, RUNPLUS = 148, GRAV = 560, HOP = 158;
let [lightCv, LX] = mk(480, 270), [emisCv, EX] = mk(480, 270);
const shadowCache = new WeakMap();
/* long dusk shadows, sheared from each sprite's own outline */
function shadowOf(s) { let c = shadowCache.get(s); if (!c) { const kx = 0.5, ky = 0.3; const [d, g] = mk(s.width + s.height * kx + 2, s.height * ky + 2); g.setTransform(1, 0, -kx, -ky, s.height * kx, s.height * ky); g.drawImage(tinted(s, '#1b0e30'), 0, 0); shadowCache.set(s, c = d); } return c; }

class Folk {                                 // a resident
  constructor(o) { Object.assign(this, { dir: 'down', walk: -1, hx: o.x, hy: o.y, t: rnd(1, 4), mode: 0, z: 0 }, o); }
  update(dt, w) {
    this.t -= dt; const d = dist(this.x, this.y, w.x, w.y); if (this.busy) return; const near = d < 44 && !this.noface; if (near && !this.away) { this.walk = -1; const dx = w.x - this.x, dy = w.y - this.y; this.dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; return; }
    if (!this.roam) return; if (this.t <= 0) { this.t = rnd(1.2, 3.6); if (this.mode) this.mode = 0; else { const a = rnd(0, TAU); this.mode = 1; this.ax = Math.cos(a); this.ay = Math.sin(a) * 0.7; if (dist(this.x, this.y, this.hx, this.hy) > this.roam) { const k = Math.atan2(this.hy - this.y, this.hx - this.x); this.ax = Math.cos(k); this.ay = Math.sin(k); } } }
    if (this.mode) { const nx = this.x + this.ax * 26 * dt, ny = this.y + this.ay * 26 * dt; if (!w.hits(nx, ny, 0, this)) { this.x = nx; this.y = ny; this.walk += dt * 6; this.dir = Math.abs(this.ax) > Math.abs(this.ay) ? (this.ax > 0 ? 'right' : 'left') : this.ay > 0 ? 'down' : 'up'; } else this.mode = 0; } else this.walk = -1;
  }
  sprite() { const f = frames(this.spec)[this.dir]; if (this.cheer) return f.cheer; if (this.walk >= 0) return f.walk[Math.floor(this.walk) % 6]; if ((T + this.hx) % 3.9 < 0.13) return f.blink; return f.idle[Math.floor(T * 1.5 + this.hx) % 2]; }
}

class World {
  constructor(id, o = {}) {
    this.id = id; this.A = AREAS[id]; this.x = o.x == null ? this.A.start[0] : o.x; this.y = o.y == null ? this.A.start[1] : o.y; this.dir = o.dir || 'down'; this.z = 0; this.vz = 0; this.vx = this.vy = 0; this.walk = -1; this.running = false; this.cam = { x: 0, y: 0 }; this.lead = [0, 0]; this.look = null; this.lock = false; this.script = null; this.near = null; this.t = 0;
    this.props = []; this.solids = []; this.folk = []; this.lights = []; this.zones = []; this.parts = []; this.fx = []; this.bars = 0; this.black = 0; this.power = 1; this.caption = null; this.shadow = null; this.sat = null; this.idle = 0; this.tilt = null; this.hearts = null; this.dimHud = 0; this.nextEvent = rnd(24, 40); this.deck = []; this.still = 0; this.coyote = 0; this.radioT = 0; this.radio = 0; this.jbuf = 0; this.flash = 0;
    this.W = this.A.w; this.H = this.A.h; this.title = o.quiet ? null : { t: 0, a: this.A.name, b: typeof this.A.sub === 'function' ? this.A.sub() : this.A.sub }; this.A.build(this, o); this.camTo(9, true); if (this.A.enter) this.A.enter(this, o); this.weatherInit();
  }
  get act() { return Run.act; }
  onEnter() { Post.res(480, 270); if (!this.quiet) this.music(); if (!this.A.outdoor) Sound.ambience(typeof this.A.amb === 'string' ? this.A.amb : ''); if (['hall', 'stage', 'anas'].includes(this.id) || Run.sunday) return; Run.area = this.id; Run.x = this.x; Run.y = this.y; if (Run.intro) saveRun(); }
  music() { const m = this.A.music; Sound.music(typeof m === 'function' ? m(this) : m); }

  /* ---- building helpers used by the areas ---- */
  prop(s, x, base, o = {}) { const spr = s, p = { spr, x: Math.round(x), base: Math.round(base), y: Math.round(base) - spr.height, w: spr.width, h: spr.height, a: 1, cast: true, ...o }; if (o.solid) p.solid = { x: p.x + o.solid[0], y: p.base + o.solid[1], w: o.solid[2], h: o.solid[3], low: o.low }; if (p.solid) this.solids.push(p.solid); this.props.push(p); return p; }
  wall(x, y, w, h, low) { const s = { x, y, w, h, low }; this.solids.push(s); return s; }
  zone(x, y, w, h, o) { const z = { x, y, w, h, ...o }; this.zones.push(z); return z; }
  light(x, y, r, c, a = 1, f = null) { const l = { x, y, r, c, a, f }; this.lights.push(l); return l; }
  person(o) { const f = new Folk(o); this.folk.push(f); return f; }
  who(id) { return this.folk.find(f => f.id === id); }
  building(id, x, base, area, o = {}) {
    const B = BCACHE[id] || (BCACHE[id] = BLD[id]()); const p = this.prop(B.spr, x, base, { solid: o.solid || [2, -26, B.w - 4, 24], bld: B, bid: id, fade: true, ...o.p }); for (const [dx, dy, r, c, a] of B.lights) this.light(x + dx, base - B.h + dy, r, c, a, () => this.lampsOn(id)); const [dx, dw] = B.door;
    this.zone(x + dx + 2, base - 5, dw - 4, 12, { label: o.label || 'ENTER', doorway: true, act: () => o.act ? o.act() : this.enterDoor(area, x + dx + dw / 2, base), ...o.z }); return p;
  }
  lampsOn(id) { return this.power * (this.off && this.off(id) ? 0 : 1); }
  enterDoor(area, dx, dy) { this.lock = true; this.dir = 'up'; Sound.play('door'); const me = this; this.script = new Script((function* () { yield* tween(0.28, t => { me.x = lerp(me.x, dx, 0.3); me.y = lerp(me.y, dy - 3, 0.2); me.walk = t * 3; }); Game.go(() => new World(area, { from: me.id })); })()); }

  /* ---- movement ---- */
  hits(x, y, z = 0, who) { const l = x - 5, t = y - 5; if (l < 4 || l + 10 > this.W - 4 || t < 4 || t + 5 > this.H - 2) return true; for (const s of this.solids) if (!(s.off) && !(s.low && z > 7) && l < s.x + s.w && l + 10 > s.x && t < s.y + s.h && t + 5 > s.y) return s; if (who !== undefined) return false; for (const f of this.folk) if (!f.ghost && !(f.soft > 0) && Math.abs(f.x - x) < 11 && Math.abs(f.y - y) < 6 && z < 8 && !(Math.abs(f.x - this.x) < 11 && Math.abs(f.y - this.y) < 6)) return f; return false; }
  /* somebody put furniture where you are standing: step out of it instead of being trapped */
  unstick() { if (this.z > 0 || !this.hits(this.x, this.y, 0, null)) return; for (let r = 2; r < 60; r += 2) for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, x = this.x + Math.cos(a) * r, y = this.y + Math.sin(a) * r; if (!this.hits(x, y, 0, null)) { this.x = x; this.y = y; return; } } }
  move(dx, dy) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.9)); let bx = 0, by = 0;
    for (let i = 0; i < n; i++) { const sx = dx / n, sy = dy / n; if (sx) { if (!this.hits(this.x + sx, this.y, this.z)) this.x += sx; else { bx = 1; if (Math.abs(dy) < 0.05) for (const k of [2, 4, 6, 8]) { const u = !this.hits(this.x + sx, this.y - k, this.z), d = !this.hits(this.x + sx, this.y + k, this.z); if (u !== d || (u && k > 2)) { const q = u ? -0.7 : 0.7; if (!this.hits(this.x, this.y + q, this.z)) this.y += q; break; } } } } if (sy) { if (!this.hits(this.x, this.y + sy, this.z)) this.y += sy; else { by = 1; if (Math.abs(dx) < 0.05) for (const k of [2, 4, 6, 8]) { const u = !this.hits(this.x - k, this.y + sy, this.z), d = !this.hits(this.x + k, this.y + sy, this.z); if (u !== d || (u && k > 2)) { const q = u ? -0.7 : 0.7; if (!this.hits(this.x + q, this.y, this.z)) this.x += q; break; } } } } }
    if (bx) this.vx *= 0.4; if (by) this.vy *= 0.4;
  }
  surf() { return this.A.surf ? this.A.surf(this.x, this.y, this) : 'wood'; }
  steer(dt) {
    let ix = (Input.down('right') ? 1 : 0) - (Input.down('left') ? 1 : 0), iy = (Input.down('down') ? 1 : 0) - (Input.down('up') ? 1 : 0); const raw = ix || iy; if (this.reverse) { ix = -ix; iy = -iy; }
    if (this.tilt) { ix += this.tilt[0]; iy += this.tilt[1]; }                       // somebody else's hand on the stick
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } this.running = !!raw && Input.down('run'); let top = this.running ? (has('sneakers') ? RUNPLUS : RUN) : WALK; if (this.slow) top *= this.slow;
    const air = this.z > 0, acc = air ? 5 : raw ? 13 : 16; this.vx = lerp(this.vx, ix * top, Math.min(1, dt * acc)); this.vy = lerp(this.vy, iy * top * 0.86, Math.min(1, dt * acc)); if (!ix && Math.abs(this.vx) < 4) this.vx = 0; if (!iy && Math.abs(this.vy) < 4) this.vy = 0;
    this.unstick(); const px = this.x, py = this.y; if (this.vx || this.vy) this.move(this.vx * dt, this.vy * dt); const went = Math.hypot(this.x - px, this.y - py);
    // lean on somebody for a moment and they let you by
    for (const f of this.folk) { if (f.soft > 0) f.soft -= dt; if (raw && !f.ghost && went < Math.hypot(this.vx, this.vy) * dt * 0.5 + 0.1 && Math.abs(f.x - this.x) < 15 && Math.abs(f.y - this.y) < 10) { f.push = (f.push || 0) + dt; if (f.push > 0.3) { f.push = 0; f.soft = 0.9; } } else f.push = 0; }
    if (raw) { const h = (Input.down('right') ? 1 : 0) - (Input.down('left') ? 1 : 0), v = (Input.down('down') ? 1 : 0) - (Input.down('up') ? 1 : 0); if (v && !h) this.dir = v > 0 ? 'down' : 'up'; else if (h && !v) this.dir = h > 0 ? 'right' : 'left'; else if (h && v && ((this.dir === 'left' && h > 0) || (this.dir === 'right' && h < 0) || (this.dir === 'up' && v > 0) || (this.dir === 'down' && v < 0))) this.dir = h > 0 ? 'right' : 'left'; }
    // hop, with a little forgiveness on both sides
    if (Input.hit('hop')) this.jbuf = 0.12; else this.jbuf -= dt; if (this.jbuf > 0 && this.z <= 0 && !this.nojump) { this.vz = HOP * (has('sneakers') ? 1.1 : 1); this.z = 0.01; this.jbuf = 0; Sound.play('hop'); this.dust(4); this.hopped = (this.hopped || 0) + 1; }
    if (this.z > 0) { if (!Input.down('hop') && this.vz > 60) this.vz = 60; this.vz -= GRAV * dt; this.z += this.vz * dt; if (this.z <= 0) this.land(); }
    if (went > 0.12 && this.z <= 0) this.stepWalk(went, this.running); else if (this.z <= 0) { this.walk = -1; this.stepAcc = 0; } return went;
  }
  land() { this.z = 0; this.vz = 0; Sound.play('landing', this.surf()); this.dust(5); let k = 0; while (this.hits(this.x, this.y, 0) && k++ < 40) { const a = Math.atan2(this.vy || (this.dir === 'up' ? -1 : this.dir === 'down' ? 1 : 0), this.vx || (this.dir === 'left' ? -1 : this.dir === 'right' ? 1 : 0)); this.x += Math.cos(a); this.y += Math.sin(a); if (k > 20) { this.x -= 2 * Math.cos(a); this.y -= 2 * Math.sin(a); } } if (this.onLand) this.onLand(); }
  stepWalk(px, run) { if (this.walk < 0) this.walk = 0; const a = Math.floor(this.walk); this.walk += px * (run ? 0.135 : 0.2); const b = Math.floor(this.walk); if (b !== a && (b % 6 === 1 || b % 6 === 4)) { Sound.play('step', [this.surf(), run]); if (run && this.A.dusty !== false) this.dust(2); if (this.onStep) this.onStep(run); } }
  dust(n) { const s = this.surf(); if (s === 'tile' || s === 'carpet') return; for (let i = 0; i < n; i++) this.parts.push({ x: this.x + rnd(-4, 4), y: this.y - 1, vx: rnd(-14, 14) - this.vx * 0.1, vy: rnd(-12, -2), l: rnd(0.2, 0.45), c: s === 'water' ? '#bfe6f2' : s === 'grass' ? '#8ac979' : '#cbb8c4', s: irnd(1, 2) }); }

  /* ---- what is within reach ---- */
  findNear() {
    const fx = this.dir === 'left' ? -7 : this.dir === 'right' ? 7 : 0, fy = this.dir === 'up' ? -7 : this.dir === 'down' ? 6 : 0; let best = 17, n = null;
    const t = (r, o, bias = 0) => { const ax = this.x + fx * 0.5, ay = this.y - 3 + fy * 0.5, d = Math.hypot(Math.max(r.x - ax, 0, ax - r.x - r.w), Math.max(r.y - ay, 0, ay - r.y - r.h)) + bias; if (d < best) { best = d; n = o; } };
    for (const z of this.zones) if (z.act && !(z.when && !z.when())) t(z, z, z.doorway ? 1 : 0); for (const p of this.props) if (p.act && !(p.when && !p.when()) && !p.gone) t(p.solid || { x: p.x, y: p.base - 6, w: p.w, h: 6 }, p, p.bias || 0); for (const f of this.folk) if (f.talk && !f.gone) t({ x: f.x - 6, y: f.y - 6 + (f.reachY || 0), w: 12, h: 6 }, f, -3);
    this.near = n;
  }

  /* ---- frame ---- */
  update(dt) {
    this.t += dt; if (this.script) { this.script.update(dt); if (this.script && this.script.done) this.script = null; } if (Game.scene !== this) return; this.ambient(dt);
    if (!this.lock) {
      if (Input.hit('pause')) { Sound.play('back'); Game.push(new Pause('world')); return; } if (Input.hit('bag') && Run.intro) { Sound.play('zip'); Game.push(new Bag()); return; }
      if (Input.any || this.vx || this.vy) this.idle = 0; if (this.demo) this.autopilot(dt); else { this.steer(dt); this.autopilot(dt); this.findNear(); if (has('radio')) radioTick(this, dt); const click = Mouse.hit && !Input.touch; if (this.near && this.z <= 0 && (Input.hit('act') || click)) { const n = this.near; this.vx = this.vy = 0; this.walk = -1; if (n instanceof Folk) n.talk(this, n); else n.act(n, this); return; } }
      for (const z of this.zones) if (z.auto && !(z.when && !z.when()) && this.x > z.x && this.x < z.x + z.w && this.y > z.y && this.y < z.y + z.h) { z.auto(z, this); if (Game.scene !== this || this.lock) return; }
      if (this.A.update) this.A.update(this, dt);
    } else if (this.A.locked) this.A.locked(this, dt);
    this.camTo(dt);
  }
  ambient(dt) {
    for (const f of this.folk) f.update(dt, this); for (const p of this.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; } if (this.parts.length) this.parts = this.parts.filter(p => p.l > 0); this.weather(dt); if (this.black > 0) this.black -= dt; if (this.flash > 0) this.flash -= dt * 1.7; if (this.title) { this.title.t += dt; if (this.title.t > 4.4) this.title = null; }
    for (const q of this.fx) q.t += dt; this.fx = this.fx.filter(q => q.t < q.d); if (this.sat && this.sat.update) this.sat.update(dt, this); if (this.A.ambient) this.A.ambient(this, dt); if (this.director) this.director(dt);
  }
  camTo(dt, snap) { const L = this.look, k = snap ? 1 : 1 - Math.exp(-dt * (L ? 3 : 8)); this.lead[0] = lerp(this.lead[0], clamp(this.vx * 0.3, -34, 34), snap ? 1 : dt * 2.4); this.lead[1] = lerp(this.lead[1], clamp(this.vy * 0.24, -20, 20), snap ? 1 : dt * 2.4); const tx = (L ? L.x : this.x + this.lead[0]) - W / 2, ty = (L ? L.y : this.y - 14 + this.lead[1]) - H / 2; const cx = this.W < W ? (this.W - W) / 2 : clamp(tx, 0, this.W - W), cy = this.H < H ? (this.H - H) / 2 : clamp(ty, 0, this.H - H); this.cam.x = lerp(this.cam.x, cx, k); this.cam.y = lerp(this.cam.y, cy, k); }
  play(fn) { this.lock = true; this.demo = null; this.walk = -1; this.vx = this.vy = 0; this.script = new Script(fn.call(this, this)); }
  *say(lines, o) { let ok = false; Game.push(new Talk([].concat(lines), { ...o, done: () => ok = true })); yield () => ok; }
  *glide(o, x, y, sp) { const me = this; yield dt => { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < sp * dt + 0.2) { o.x = x; o.y = y; if (o === me) me.walk = -1; else if (o.walk != null) o.walk = -1; return true; } o.x += dx / d * sp * dt; o.y += dy / d * sp * dt; o.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (o === me) me.stepWalk(sp * dt, sp > 100); else if (o.walk != null) o.walk = Math.max(0, o.walk) + dt * sp * 0.2; return false; }; }

  /* leave the stick alone and something else picks it up */
  autopilot(dt) { if (!Run.intro || this.id === 'hall' || this.id === 'stage' || this.sat || this.carry) { this.idle = 0; return; } this.idle += dt; const d = this.demo; if (d) { if (Input.any) { this.demo = null; FX.hit(0.5); Sound.play('glitch', 0.6); this.idle = 0; if (!Run.idled) { Run.idled = true; award('idle'); think('Your legs are yours again.'); } return; } d.t += dt; if (d.i < d.path.length && Math.floor(d.t * 6) % 7) { const [tx, ty] = d.path[d.i], dx = tx - this.x, dy = ty - this.y, m = Math.hypot(dx, dy), s = 50 * dt; if (m <= s) { this.x = tx; this.y = ty; d.i++; } else { this.x += dx / m * s; this.y += dy / m * s; this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } this.stepWalk(s, false); } else if (d.i >= d.path.length) { this.dir = 'up'; this.walk = -1; } return; }
    if (this.idle < 22) return; const goal = this.A.demoGoal || this.A.start, p = this.path(goal[0], goal[1]); if (!p) { this.idle = 0; return; } this.demo = { path: p, i: 0, t: 0 }; FX.hit(0.4); Sound.play('glitch', 1); }
  path(gx, gy) { const S = 8, w = Math.ceil(this.W / S), K = (a, b) => b * w + a, s = [Math.round(this.x / S), Math.round(this.y / S)], X = Math.round(gx / S), Y = Math.round(gy / S), prev = new Map([[K(...s), -1]]), q = [s]; for (let i = 0; i < q.length; i++) { const [a, b] = q[i]; if (a === X && b === Y) { const P = []; let k = K(a, b); while (k !== -1) { P.push([k % w * S, Math.floor(k / w) * S]); k = prev.get(k); } return P.reverse(); } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + dx, d = b + dy, k = K(c, d); if (prev.has(k) || this.hits(c * S, d * S)) continue; prev.set(k, K(a, b)); q.push([c, d]); } } return null; }

  /* ---- weather ---- */
  weatherInit() { const o = this.A.outdoor; this.wx = o ? (Run.weather || ['petals', 'fog', 'rain', 'static'][Math.min(3, this.act)]) : 'none'; this.drops = []; const n = { petals: 40, leaves: 40, fog: 14, rain: 230, snow: 90, static: 90, none: 0 }[this.wx] || 0; for (let i = 0; i < n; i++) this.drops.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(0.6, 1.3), p: rnd(0, TAU) }); }
  weather(dt) { const k = this.wx, cx = this.cam.x, cy = this.cam.y, ox = cx - (this.lcx == null ? cx : this.lcx), oy = cy - (this.lcy == null ? cy : this.lcy); this.lcx = cx; this.lcy = cy; for (const d of this.drops) { d.x -= ox * d.s; d.y -= oy * d.s; if (k === 'petals' || k === 'leaves') { d.x += (14 + Math.sin(T * 1.3 + d.p) * 16) * dt; d.y += 15 * d.s * dt; } if (k === 'fog') d.x += 7 * d.s * dt; if (k === 'rain') { d.x -= 70 * dt; d.y += 420 * d.s * dt; if (Math.random() < dt * 1.6) this.fx.push({ k: 'splash', x: cx + rnd(0, W), y: cy + rnd(0, H), t: 0, d: 0.3 }); } if (k === 'snow') { d.x += Math.sin(T + d.p) * 9 * dt; d.y += 24 * d.s * dt; } if (k === 'static') { if (Math.random() < dt * 6) { d.x = rnd(0, W); d.y = rnd(0, H); } d.y -= 12 * dt; } d.x = (d.x % (W + 40) + W + 40) % (W + 40); d.y = (d.y % (H + 20) + H + 20) % (H + 20); } }
  drawWeather(g) {
    const k = this.wx; if (k === 'petals' || k === 'leaves') for (const d of this.drops) { const f = Math.sin(T * 4 + d.p) > 0; R(g, d.x - 20, d.y - 10, f ? 3 : 2, f ? 1 : 2, k === 'leaves' ? '#e8a84e' : d.s > 1 ? '#ffd9e6' : '#f2a9c4'); }
    if (k === 'rain') { g.fillStyle = 'rgba(190,214,246,.55)'; for (const d of this.drops) { const l = 5 + d.s * 5; for (let i = 0; i < l; i++) g.fillRect(Math.round(d.x - 20 + i * 0.17), Math.round(d.y - 10 - i), 1, 1); } } if (k === 'snow') { for (const d of this.drops) R(g, d.x - 20, d.y - 10, d.s > 1 ? 2 : 1, d.s > 1 ? 2 : 1, '#f4f0ff'); } if (k === 'static') for (const d of this.drops) R(g, d.x - 20, d.y - 10, d.s * 3, 1, Math.random() < 0.5 ? '#ffffff' : '#5a4a78');
    if (k === 'fog' || k === 'rain' || (this.A.outdoor && this.act === 3)) { g.globalAlpha = k === 'fog' ? 0.16 : 0.08; for (let i = 0; i < 6; i++) { const x = ((i * 137 + T * (6 + i) - this.cam.x * 0.4) % 720 + 720) % 720 - 170, y = ((i * 71 - this.cam.y * 0.4) % 360 + 360) % 360 - 60; g.drawImage(fogSprite(), Math.round(x), Math.round(y)); } g.globalAlpha = 1; }
  }

  /* ---- drawing ---- */
  draw(g) {
    const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), E = EX; E.globalCompositeOperation = 'source-over'; E.globalAlpha = 1; E.clearRect(0, 0, W, H); R(g, 0, 0, W, H, this.A.back || '#07050b'); g.drawImage(this.ground.c, -cx, -cy); if (this.A.under) this.A.under(this, g, E, cx, cy);
    const vis = p => p.x - cx < W + 4 && p.x + p.w + p.h * 0.5 > cx - 4 && p.y - cy < H + 4 && p.base + p.h * 0.3 > cy - 4;
    if (this.A.outdoor) { g.globalAlpha = this.act >= 2 ? 0.16 : 0.27; for (const p of this.props) if (p.cast && !p.gone && vis(p)) g.drawImage(shadowOf(p.spr), p.x + 2 - cx, p.base - 3 - cy); g.globalAlpha = 1; }
    const D = []; for (const p of this.props) if (!p.gone && vis(p)) D.push([p.base + (p.lift || 0), 0, p]); for (const f of this.folk) if (!f.gone) D.push([f.y, 1, f]); for (const q of this.fx) D.push([q.y - 200, 2, q]); if (this.shadow) D.push([this.shadow.y, 3, this.shadow]); if (this.sat && !this.sat.hidden) D.push([this.sat.y + (this.sat.lift || 0), 4, this.sat]); if (!this.ghost) D.push([this.y + (this.lift || 0), 5, this]); if (this.extra) for (const e of this.extra) D.push([e.y, 6, e]); D.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of D) k === 0 ? this.drawProp(g, E, o, cx, cy) : k === 1 ? this.drawFolk(g, E, o, cx, cy) : k === 2 ? this.drawFx(g, o, cx, cy) : k === 3 ? drawZero(g, o.x - cx, o.y - cy, o.eyes, 1.2, E) : k === 4 ? this.drawSatur(g, E, o, cx, cy) : k === 5 ? this.drawHero(g, E, cx, cy) : o.draw(g, E, cx, cy);
    for (const p of this.parts) R(g, p.x - cx, p.y - cy, p.s || 1, p.s || 1, p.c); if (this.A.over) this.A.over(this, g, E, cx, cy); this.lightPass(g, cx, cy); g.drawImage(emisCv, 0, 0); this.drawWeather(g); if (this.A.top) this.A.top(this, g, cx, cy); this.hud(g, cx, cy);
  }
  cut(E, s, x, y, a = 1) { E.globalCompositeOperation = 'destination-out'; E.globalAlpha = a; E.drawImage(s, Math.round(x), Math.round(y)); E.globalCompositeOperation = 'source-over'; E.globalAlpha = 1; }
  drawProp(g, E, p, cx, cy) {
    if (p.fade) { const inside = this.y < p.base - 2 && this.y > p.y + 6 && this.x > p.x - 4 && this.x < p.x + p.w + 4; p.a = lerp(p.a, inside ? 0.34 : 1, 0.16); } let x = p.x - cx, y = p.y - cy; if (p.sway) { const s = Math.sin(T * 1.1 + p.x) * (this.act >= 2 ? 1.6 : 0.9); g.globalAlpha = p.a; const hh = Math.round(p.h * 0.62); g.drawImage(p.spr, 0, 0, p.w, hh, Math.round(x + s), y, p.w, hh); g.drawImage(p.spr, 0, hh, p.w, p.h - hh, x, y + hh, p.w, p.h - hh); g.globalAlpha = 1; if (p.a > 0.9) this.cut(E, p.spr, x, y); return; }
    if (!p.flat) { g.fillStyle = 'rgba(20,8,34,.28)'; g.fillRect(x + 1, p.base - cy - 2, p.w - 2, 4); } g.globalAlpha = p.a; g.drawImage(p.spr, x, y); g.globalAlpha = 1; if (p.a > 0.9) this.cut(E, p.spr, x, y); if (p.bld) { E.globalAlpha = p.a; const L = this.lampsOn(p.bid); p.bld.emis(E, x, y, L > 0.3 ? (this.stay && p.bid === 'arcade' ? 2 : 1) : 0, T); E.globalAlpha = 1; } if (p.draw) p.draw(g, E, x, y, p, this);
  }
  body(g, E, s, x, y, z, lit) { const sx = Math.round(x) - 11, sy = Math.round(y) - PH + 1 - Math.round(z); const w = z > 0 ? 5 : 7; g.fillStyle = 'rgba(16,6,28,.42)'; g.fillRect(Math.round(x) - w, Math.round(y) - 2, w * 2, 3); g.fillRect(Math.round(x) - w + 1, Math.round(y) - 3, w * 2 - 2, 5); g.drawImage(s, sx, sy); this.cut(E, s, sx, sy); if (lit) { E.globalAlpha = lit; E.drawImage(s, sx, sy); E.globalAlpha = 1; } }
  heroSprite() { const F = frames(heroSpec())[this.dir]; if (this.z > 0) return F.jump; if (this.walk >= 0) return (this.running ? F.run : F.walk)[Math.floor(this.walk) % 6]; if (T % 4.2 < 0.12) return F.blink; return F.idle[Math.floor(T * 1.6) % 2]; }
  drawHero(g, E, cx, cy) {
    const x = this.x - cx, y = this.y - cy; if (this.lie) { const s = heroLying(); g.fillStyle = 'rgba(16,6,28,.4)'; g.fillRect(Math.round(x) - 16, Math.round(y) - 2, 32, 4); g.drawImage(s, Math.round(x) - 18, Math.round(y) - 19); E.globalAlpha = 0.3; E.drawImage(s, Math.round(x) - 18, Math.round(y) - 19); E.globalAlpha = 1; return; }
    if (this.surf() === 'water' && this.A.outdoor) { const s = this.heroSprite(); g.save(); g.beginPath(); g.rect(0, 0, W, Math.round(y) - 3); g.clip(); g.drawImage(s, Math.round(x) - 11, Math.round(y) - PH + 5); g.restore(); return; } this.body(g, E, this.heroSprite(), x, y, this.z, 0.3); if (this.carry) { const b = Math.sin(this.walk * 1.05) * 1; R(g, x + (this.dir === 'left' ? -13 : this.dir === 'right' ? 7 : -4), y - 17 + b, 8, 7, '#f4f0ec'); R(g, x + (this.dir === 'left' ? -12 : this.dir === 'right' ? 8 : -3), y - 17 + b, 6, 2, '#6a3a2a'); if (Math.floor(T * 5) % 3) R(g, x + (this.dir === 'left' ? -10 : this.dir === 'right' ? 10 : -1), y - 22 - (T * 6 % 4), 1, 2, '#ffffffaa'); }
  }
  drawFolk(g, E, f, cx, cy) { const x = f.x - cx, y = f.y - cy; if (x < -30 || x > W + 30 || y < -20 || y > H + 60) return; if (f.draw) { f.draw(g, E, x, y, f, this); } else { const s = f.sprite(); this.body(g, E, s, x, y, f.z, 0.14); } const m = f.mark && f.mark(); if (m && !this.lock) { const b = Math.round(Math.sin(T * 4) * 1.5), q = tiny; const yy = y - PH + 6 - f.z + b + (f.kidmark || 0); panel(E, x - 6, yy - 8, 13, 13, '#1a1226', '#ffd970'); text(E, m, x + 1, yy - 5, '#ffd970', { align: 'c' }); } }
  drawFx(g, q, cx, cy) { const u = q.t / q.d, x = q.x - cx, y = q.y - cy; if (q.k === 'splash') { g.fillStyle = 'rgba(200,224,255,.5)'; const r = Math.round(1 + u * 4); g.fillRect(Math.round(x - r), Math.round(y), 1, 1); g.fillRect(Math.round(x + r), Math.round(y), 1, 1); g.fillRect(Math.round(x - r / 2), Math.round(y + 1), r, 1); if (u < 0.4) g.fillRect(Math.round(x), Math.round(y - 3 + u * 4), 1, 2); } if (q.k === 'ring') { g.strokeStyle = q.c || '#cfeaf4'; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 2 + u * (q.r || 16), 1 + u * (q.r || 16) * 0.45, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } if (q.k === 'pop') text(g, q.s, x, y - u * 16, q.c || C.amber, { align: 'c', sh: '#000' }); }
  drawSatur(g, E, s, cx, cy) { const x = s.x - cx, y = s.y - cy; if (s.draw) { s.draw(g, E, x, y); return; } g.fillStyle = 'rgba(16,6,28,.4)'; g.fillRect(Math.round(x) - 14, Math.round(y) - 2, 28, 5); const o = drawSat(g, x, y, s); if (!s.cut) { const k = s.scale || 1; E.globalCompositeOperation = 'destination-out'; E.globalAlpha = s.alpha == null ? 1 : s.alpha; E.drawImage(o, Math.round(x - 76 * k), Math.round(y - 147 * k), Math.round(152 * k), Math.round(152 * k)); E.globalCompositeOperation = 'source-over'; E.globalAlpha = s.glow == null ? 0.22 : s.glow; E.drawImage(o, Math.round(x - 76 * k), Math.round(y - 147 * k), Math.round(152 * k), Math.round(152 * k)); E.globalAlpha = 1; } }
  lightPass(g, cx, cy) {
    const L = LX, pw = this.black > 0 ? 0 : this.power, A = this.A; let amb = typeof A.ambientCol === 'function' ? A.ambientCol(this) : A.ambientCol || '#8a84a4'; if (pw < 1) amb = mix('#0e0b1a', amb, Math.max(0.06, pw)); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.fillStyle = amb; L.fillRect(0, 0, W, H);
    if (A.outdoor && this.act < 2) { L.globalAlpha = 0.2; for (let i = 0; i < 3; i++) { const x = ((i * 420 + T * 9 - this.cam.x) % 1300 + 1300) % 1300 - 420, y = ((i * 260 + T * 3 - this.cam.y) % 700 + 700) % 700 - 260; L.drawImage(cloudSprite(), Math.round(x), Math.round(y)); } L.globalAlpha = 1; }
    L.globalCompositeOperation = 'lighter'; const put = (x, y, r, c, a) => { if (a <= 0.02) return; x -= cx; y -= cy; if (x < -r || y < -r || x > W + r || y > H + r) return; const s = lightSprite(r, c); L.globalAlpha = Math.min(1, a); L.drawImage(s, Math.round(x - r), Math.round(y - s.height / 2)); }; this.put = put;
    for (const l of this.lights) { const f = l.f ? l.f(l, this) : pw; put(l.x, l.y, l.r, l.c, l.a * f * (l.fl ? this.flick(l) : 1)); } if (A.lit) A.lit(this, put); const dark = hex2(amb)[1] < 90; if (dark) { put(this.x, this.y - 12, has('flashlight') ? 104 : 66, has('flashlight') ? '#a59a80' : '#6f6880', 0.9); if (has('flashlight')) { const dx = this.dir === 'left' ? -1 : this.dir === 'right' ? 1 : 0, dy = this.dir === 'up' ? -1 : this.dir === 'down' ? 1 : 0; for (let i = 1; i < 4; i++) put(this.x + dx * i * 34, this.y - 8 + dy * i * 26, 34 + i * 12, '#8a8060', 0.6 - i * 0.1); } } if (this.sat && this.sat.lit) put(this.sat.x, this.sat.y - 40, 90, this.sat.lit, 0.8);
    L.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(lightCv, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = A.punch == null ? 0.2 : A.punch; g.drawImage(lightCv, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  flick(l) { const n = Math.sin(T * 13 + l.x) * Math.sin(T * 7.7 + l.y); return Settings.calm ? 0.85 + 0.15 * Math.sin(T * 2 + l.x) : n > 0.86 ? 0.25 : 1; }

  /* ---- heads-up display ---- */
  hud(g, cx, cy) {
    if (this.flash > 0) { g.globalAlpha = clamp(this.flash, 0, 1) * (Settings.calm ? 0.35 : 1); R(g, 0, 0, W, H, '#fff'); g.globalAlpha = 1; } const over = Game.over.length;
    if (this.near && !this.lock && !over && !this.demo) { const n = this.near, r = n instanceof Folk ? { x: n.x, y: n.y - PH - 4 - n.z + (n.markY || 0) } : n.doorway ? { x: n.x + n.w / 2, y: n.y - 54 } : n.spr ? { x: n.x + n.w / 2, y: Math.min(n.y, this.y - 34) - 6 } : { x: n.x + n.w / 2, y: Math.min(n.y, this.y - 34) - 10 }; const lb = n instanceof Folk ? (n.label || n.name) : (typeof n.label === 'function' ? n.label(n) : n.label); const w = big.width(lb) + 26, bx = clamp(r.x - cx, w / 2 + 4, W - w / 2 - 4), by = clamp(r.y - cy + Math.sin(T * 4), 18, H - 22); panel(g, bx - w / 2, by - 4, w, 16); keycap(g, 'E', bx - w / 2 + 3, by - 2); text(g, lb, bx - w / 2 + 18, by + 1, C.bone); }
    if (this.caption && !(this.hiding && this.hiding.at)) { const s = this.caption, w = big.width(s); R(g, 240 - w / 2 - 8, H - 36, w + 16, 15, 'rgba(6,4,10,.75)'); text(g, s, 240 - w / 2, H - 32, this.capCol || C.red); } if (this.bars > 0) { const h = Math.round(24 * this.bars); R(g, 0, 0, W, h, '#000'); R(g, 0, H - h, W, h, '#000'); }
    if (this.demo) { if (Math.floor(T * 2) % 2) text(g, 'DEMO', 240, 30, C.red, { align: 'c', s: 2, sh: '#000' }); tiny(g, 'PRESS ANY KEY TO TAKE OVER', 240, H - 18, C.bone, { align: 'c', sh: '#000' }); }
    if (this.lids > 0) { const h = Math.round(H / 2 * this.lids); R(g, 0, 0, W, h, '#000'); R(g, 0, H - h, W, h, '#000'); if (this.lids < 1) for (let k = 0; k < 4; k++) { g.fillStyle = g.createPattern(DITHER[13 - k * 4], 'repeat'); g.fillRect(0, h + k * 4, W, 4); g.fillRect(0, H - h - 4 - k * 4, W, 4); } }
    if (this.title && this.title.a && !this.lock) { const t = this.title.t, a = clamp(Math.min(t * 2, (4.4 - t) * 1.6), 0, 1); g.globalAlpha = a; caps.draw(g, this.title.a, 240, 34, '#fff3dc', { align: 'c', sh: '#2a1238' }); if (this.title.b) text(g, this.title.b, 240, 55, C.dim, { align: 'c', sh: '#000' }); g.globalAlpha = 1; }
    if (this.lock || over || !Run.intro) return; if (this.id === 'hall' || this.id === 'stage' || this.rl || this.hiding) { if (this.A.hud) this.A.hud(this, g); return; } const o = objective(); g.fillStyle = 'rgba(8,5,14,.6)'; const ow = small.width(o) + 8; g.fillRect(6, 6, ow, 11); tiny(g, o, 10, 9, C.amber); const tk = String(Run.tickets), tw = big.width(tk) + 22; g.fillStyle = 'rgba(8,5,14,.6)'; g.fillRect(W - 6 - tw, 5, tw, 13); ticketIcon(g, W - 4 - tw, 8); text(g, tk, W - 10, 8, '#fff3dc', { align: 'r' });
    if (this.hint > 0) { this.hint -= 1 / 60; g.globalAlpha = clamp(this.hint, 0, 1); const K = Input.touch ? [] : [['WASD', 'WALK'], ['SHIFT', 'RUN'], ['SPACE', 'JUMP'], ['E', 'INTERACT'], ['Q', 'BAG']]; let ww = 0; K.forEach(([a, b]) => ww += big.width(a) + big.width(b) + 22); let x = 240 - ww / 2; for (const [a, b] of K) { x += keycap(g, a, x, H - 20) + 4; text(g, b, x, H - 18, C.bone, { sh: '#000' }); x += big.width(b) + 12; } g.globalAlpha = 1; }
    if (has('radio')) drawRadio(g, this); if (this.A.hud) this.A.hud(this, g);
  }
}

let _fog, _cloud, _lying = new Map();
function fogSprite() { if (_fog) return _fog; return _fog = make(260, 90, g => { const im = g.createImageData(260, 90); for (let y = 0; y < 90; y++) for (let x = 0; x < 260; x++) { const d = 1 - Math.hypot((x - 130) / 130, (y - 45) / 45), n = vnoise(x / 26, y / 13), a = clamp(d * 1.4 * n * 1.6, 0, 1), k = (y * 260 + x) * 4; im.data[k] = 214; im.data[k + 1] = 204; im.data[k + 2] = 236; im.data[k + 3] = Math.floor(a * 8 + BAYER[(y & 3) * 4 + (x & 3)] / 16) / 8 * 255; } g.putImageData(im, 0, 0); }); }
function cloudSprite() { if (_cloud) return _cloud; return _cloud = make(420, 260, g => { const im = g.createImageData(420, 260); for (let y = 0; y < 260; y++) for (let x = 0; x < 420; x++) { const d = 1 - Math.hypot((x - 210) / 210, (y - 130) / 130), n = vnoise(x / 60 + 5, y / 44), k = (y * 420 + x) * 4; im.data[k] = 40; im.data[k + 1] = 20; im.data[k + 2] = 70; im.data[k + 3] = d + n * 0.9 > 0.95 ? 255 : 0; } g.putImageData(im, 0, 0); }); }
function heroLying() { const k = JSON.stringify(heroSpec()); let c = _lying.get(k); if (!c) { const s = frames(heroSpec()).up.idle[0]; const [d, x] = mk(PH + 2, PW + 2); x.translate(PH + 2, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0); _lying.set(k, c = d); } return c; }
function ticketIcon(g, x, y) { R(g, x, y, 11, 7, '#ffb45a'); R(g, x, y, 11, 1, '#ffe0a0'); R(g, x + 3, y + 1, 1, 6, '#b86a2a'); R(g, x + 6, y + 3, 3, 1, '#b86a2a'); R(g, x, y + 3, 1, 1, '#1a1226'); R(g, x + 10, y + 3, 1, 1, '#1a1226'); }
function gain(n, w = Game.scene) { Run.tickets += n; Run.earned += n; Sound.play('ticket'); if (w instanceof World) w.fx.push({ k: 'pop', s: `+${n}`, x: w.x, y: w.y - 40, t: 0, d: 1.1 }); if (Run.earned >= 300) award('rich'); saveRun(); }
