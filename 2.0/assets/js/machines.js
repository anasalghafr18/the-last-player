/* machines: Glitch Runner and Dead Pixels */
'use strict';
const GY = 178, PX = 84;
const SLIDE = () => { const t = ramp(HERO_JACKETS[Run.jacket || 0]); return sprite(['..............hhh.', '....yyyyy....hhhhh', '..yyyyyyyyyyhhhsss', '.yyYYyyyyyyyshssse', 'bbyyyyyyyyyyssssss', 'bbbbbYYYyyys.SSSs.', '.bbbbbbbb.........', 'fffBBBbbbbb.......', 'fff...fffff.......'], { h: '#5d3f45', s: '#f0c09c', S: '#c98a6c', e: '#201820', y: t[2], Y: t[1], b: '#4c6f9a', B: '#334d70', f: '#e4e0d4' }); };
let _slide = null, _slideJ = -1;
const SKIES = [['#1a0a24', '#220c2d', '#320e36', '#4d133c', '#74203f', '#a3323f', '#d2543f'], ['#07142a', '#0b2038', '#0f3048', '#174a5a', '#24706e', '#3f9a86', '#86c8a0'], ['#160a2e', '#221043', '#35185c', '#55287a', '#823c94', '#b85aa0', '#f08ab0'], ['#0c0c0c', '#171417', '#251d22', '#3a2a30', '#573a40', '#7d5250', '#b07868']];
let SKY = SKIES[0].slice();
class Runner {
  constructor() { this.mode = 'ready'; this.t = 0; this.deaths = 0; this.won = false; this.reset(); }
  onEnter() { Post.res(384, 216); Sound.ambience(''); Sound.music('none'); }
  goal() { return this.deaths >= 6 ? 400 : this.deaths >= 3 ? 600 : 800; }
  reset() { this.dist = 0; this.bonus = 0; this.y = GY; this.vy = 0; this.ground = true; this.duck = false; this.coy = 0; this.buf = 0; this.obs = []; this.coins = []; this.next = 300; this.parts = []; this.rule = null; this.warn = null; this.ruleIn = 9; this.rules = []; this.calmFor = 0; this.trail = []; this.run = 0; this.banner = null; this.passed = Run.runner; this.fall = false; this.menu = null; this.ghostX = -30; this.p0 = 0; this.milestone = 0; this.zone = 0; this.paid = 0; SKY = SKIES[0].slice(); }
  restart() { this.reset(); this.mode = 'play'; this.t = 0; Sound.music('none'); Sound.music('runner'); }
  leave() { Game.leaveMachine('runner', this.won); }
  get score() { return Math.floor(this.dist / 9) + this.bonus; }
  get speed() { return 138 + 160 * (1 - Math.exp(-this.dist / 9 / 1000)); }

  update(dt) {
    this.t += dt; if (Input.hit('pause')) { Sound.play('back'); Game.push(new Pause('runner')); return; }
    if (this.mode === 'ready') { if (this.t > 0.4 && (Input.hit('jump') || Input.hit('ok') || Mouse.hit)) this.restart(); return; }
    if (this.mode === 'dead') return this.dead(dt);
    const v = this.speed, dx = v * dt, k = Sound.track; this.dist += dx; if (k && k.def === MUSIC.runner) { k.rate = 0.94 + (v - 138) / 420; k.warp = this.rule ? -2 + Math.sin(T * 6) * 0.5 : 0; }
    this.rulesTick(dt); this.spawn(dx, v);
    // jump with buffer, coyote time and variable height
    const g = this.rule && this.rule.id === 'float' ? 600 : 1120; if (Input.hit('jump') || Mouse.hit) this.buf = 0.13; else this.buf -= dt; const hold = Input.down('jump') || Mouse.down;
    this.duck = Input.down('duck'); if (this.duck && !this.ground) this.vy += 1500 * dt;
    if (this.ground) this.coy = 0.08; else this.coy -= dt;
    if (this.buf > 0 && this.coy > 0 && !this.fall) { this.vy = -336; this.ground = false; this.buf = 0; this.coy = 0; Sound.play('jump'); this.puff(4); }
    if (!hold && this.vy < -120 && !this.ground) this.vy = -120; this.vy += g * dt; this.y += this.vy * dt;
    const pit = this.obs.some(o => o.t === 'pit' && !o.fake && PX - 3 > o.x && PX + 3 < o.x + o.w);
    if (this.y >= GY && !this.fall) { if (pit) { this.fall = true; } else { if (!this.ground && this.vy > 120) { Sound.play('land'); this.puff(3); } this.y = GY; this.vy = 0; this.ground = true; } } else if (this.y < GY) this.ground = false; if (this.ground && pit) { this.ground = false; }
    if (this.fall && this.y > GY + 14) return this.die();
    this.run += dx * 0.13; const zn = Math.floor(this.score / 500) % 4; if (zn !== this.zone) { this.zone = zn; FX.hit(0.35, 1); this.say(['SUNSET', 'DEEP END', 'BIRTHDAY', 'NO SIGNAL'][zn], 1.4); } for (let i = 0; i < 7; i++) if (SKY[i] !== SKIES[zn][i]) SKY[i] = mix(SKY[i], SKIES[zn][i], 0.06); this.trail.push(this.y); if (this.trail.length > 40) this.trail.shift();
    // obstacles and coins
    const pw = this.duck && this.ground ? 7 : 4, top = this.y - (this.duck && this.ground ? 8 : 19);
    for (const o of this.obs) { o.x -= dx; if (o.t !== 'pit' && !o.fake && PX + pw > o.x + 2 && PX - pw < o.x + o.w - 2 && this.y - 1 > o.y + 2 && top < o.y + o.h - 1) return this.die(); }
    for (const c of this.coins) { c.x -= dx; if (!c.got && Math.abs(c.x - PX) < 10 && c.y > top - 5 && c.y < this.y + 4) { c.got = true; this.bonus += 10; Sound.play('coin'); for (let i = 0; i < 5; i++) this.parts.push({ x: c.x, y: c.y, vx: rnd(-40, 40), vy: rnd(-70, 10), l: 0.4, c: '#ffe08a' }); } }
    this.obs = this.obs.filter(o => o.x > -80); this.coins = this.coins.filter(c => c.x > -10 && !c.got); this.bits(dt);
    if (this.score > 300) this.ghostX = Math.min(46, this.ghostX + dt * 7);
    const m = Math.floor(this.score / 200); if (m > this.milestone) { this.milestone = m; if (!this.passed) this.say(`${this.goal() - m * 200 > 0 ? this.goal() - m * 200 + ' TO GO' : ''}`, 1.1); }
    if (!this.passed && this.score >= this.goal()) { this.passed = true; Sound.play('goal'); FX.hit(0.4); this.say('LAMP RELEASED', 2.8, 'KEEP GOING, OR LET GO'); if (!Run.runner) { Run.runner = true; this.won = true; saveRun(); } }
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
  }
  say(a, t, b) { if (a) this.banner = { a, b, t, m: t }; }
  puff(n) { for (let i = 0; i < n; i++) this.parts.push({ x: PX + rnd(-5, 3), y: GY - 1, vx: rnd(-60, -10), vy: rnd(-40, -5), l: 0.3, c: '#ffb08a' }); }
  bits(dt) { for (const p of this.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; } this.parts = this.parts.filter(p => p.l > 0); }

  /* the rules change, but always with a warning and a clear stretch of track */
  rulesTick(dt) {
    if (this.calmFor > 0) this.calmFor -= dt; if (this.warn) { this.warn.t -= dt; if (this.warn.t <= 0) { this.rule = { id: this.warn.id, t: 6.5 }; this.warn = null; FX.hit(0.9, 3); Sound.play('glitch', 1.5); } return; }
    if (this.rule) { this.rule.t -= dt; if (this.rule.t < 1.1 && !this.rule.end) { this.rule.end = true; this.calmFor = 1.7; } if (this.rule.t <= 0) { this.rule = null; this.ruleIn = rnd(7, 11); FX.hit(0.6, 1); Sound.play('glitch', 0.6); } return; }
    this.ruleIn -= dt; if (this.ruleIn <= 0 && this.score > 150) { if (!this.rules.length) this.rules = shuffle(['float', 'mirror', 'dark', 'fake']); this.warn = { id: this.rules.pop(), t: 1.6 }; this.calmFor = 2.5; Sound.play('warn'); }
  }
  spawn(dx, v) {
    this.next -= dx; if (this.next > 0) return; const s = this.score, X = W + 20; if (this.calmFor > 0) { this.next = 20; return; }
    const float = this.rule && this.rule.id === 'float', air = float ? 1.12 : 0.6, P = ['shard', 'tv']; if (s > 120) P.push('twin', 'shard'); if (s > 220) P.push('hand', 'coins'); if (s > 350) P.push('pit', 'tall', 'hand'); if (s > 600) P.push('pit', 'wide', 'high');
    const t = pick(P); let w = 12; const add = o => this.obs.push(o), arc = (x, span, h) => { for (let i = 0; i < 5; i++) { const u = i / 4; this.coins.push({ x: x + span * u, y: GY - 14 - Math.sin(u * Math.PI) * h, p: i }); } };
    if (t === 'shard') { add({ t, x: X, y: GY - 13, w, h: 13 }); if (Math.random() < 0.45) arc(X - v * 0.2, v * 0.4 + 12, 34); }
    if (t === 'twin') { w = 24; add({ t: 'shard', x: X, y: GY - 13, w: 12, h: 13 }); add({ t: 'shard', x: X + 12, y: GY - 13, w: 12, h: 13 }); }
    if (t === 'tv') { w = 18; add({ t, x: X, y: GY - 17, w, h: 17 }); if (Math.random() < 0.3) arc(X - v * 0.18, v * 0.36 + 18, 38); }
    if (t === 'tall') { w = 18; add({ t: 'tv', x: X, y: GY - 17, w, h: 17 }); add({ t: 'tv', x: X, y: GY - 31, w, h: 15 }); }
    if (t === 'wide') { w = 36; add({ t: 'tv', x: X, y: GY - 17, w: 18, h: 17 }); add({ t: 'tv', x: X + 18, y: GY - 17, w: 18, h: 17 }); }
    if (t === 'hand') { w = 24; add({ t, x: X, y: GY - 31, w, h: 19 }); } if (t === 'high') { w = 24; add({ t: 'hand', x: X, y: GY - 58, w, h: 19 }); arc(X - 10, 44, 0); }
    if (t === 'pit') { w = Math.round(v * rnd(0.2, 0.3)); add({ t, x: X, y: GY, w, h: 40 }); arc(X - 4, w + 8, 26); } if (t === 'coins') { w = 50; arc(X, 50, 0); }
    if (this.rule && this.rule.id === 'fake' && Math.random() < 0.6 && t !== 'coins') this.obs.forEach(o => { if (o.x >= X) o.fake = true; });
    this.next = w + v * (air + rnd(0.24, lerp(0.95, 0.5, clamp(s / 1500, 0, 1))));
  }
  die() { this.mode = 'dead'; this.t = 0; this.deaths++; Sound.play('crash'); Sound.music('none'); FX.hit(1, 7); this.p0 = this.ghostX; for (let i = 0; i < 26; i++) this.parts.push({ x: PX, y: Math.min(this.y, GY) - 10, vx: rnd(-120, 160), vy: rnd(-220, 20), l: rnd(0.4, 1), c: pick(['#f2ad35', '#4c6f9a', '#efe8d8', '#ff4d6d']) }); this.final = this.score; this.record = this.final > Meta.best; if (this.record) { Meta.best = this.final; saveMeta(); } Run.falls++; const pay = Math.floor(this.final / 40); if (pay) { Run.tickets += pay; Run.earned += pay; if (Run.earned >= 300) award('rich'); } this.pay = pay; saveRun(); this.easier = !Run.runner && (this.deaths === 3 || this.deaths === 6); }
  dead(dt) {
    this.bits(dt); this.p0 += this.speed * dt * 0.9; if (this.t > 0.9 && !this.menu) this.menu = new Menu([{ label: 'RUN AGAIN', go: () => this.restart() }, { label: 'STEP AWAY FROM MACHINE', sfx: 'back', go: () => this.leave() }], 192, 156, { align: 'c', w: 160, col: '#ffe9d0', hot: '#ffcf6a', i: Run.runner ? 1 : 0 });
    if (this.menu) { if (Input.hit('restart')) { this.restart(); return; } this.menu.update(dt); }
  }

  draw(g) {
    const flipX = this.rule && this.rule.id === 'mirror', dark = this.rule && this.rule.id === 'dark'; g.save(); if (flipX) { g.translate(W, 0); g.scale(-1, 1); }
    SKY.forEach((c, i) => R(g, 0, i * 27, W, 27, c)); for (let i = 1; i < 7; i++) { g.fillStyle = SKY[i]; for (let x = (i % 2) * 2; x < W; x += 4) g.fillRect(x, i * 27 - 2, 2, 2); }
    // the moon is asleep. It wakes up as you score
    const op = clamp(this.score / 800, 0, 1); ell(g, 268, 84, 58, 62, mix(SKY[5], '#ffe0b0', 0.35)); satFace(g, 268, 86, 48, { hat: false, blink: op < 0.12 || (T % 6 < 0.12), expr: op > 0.9 ? 'wide' : 'smile', lx: -1.2 * op, ly: op, mask: mix('#ffd9a0', SKY[6], 0.2) });
    // two layers of dead cabinets
    const tower = (off, h0, w, c, c2, sd, scr) => { const s0 = Math.floor(off / w); for (let i = 0; i < W / w + 2; i++) { const n = s0 + i, q = Math.abs(Math.sin(n * 12.9 + sd) * 43758.5) % 1, h = h0 + Math.floor(q * 40), x = Math.round(i * w - off % w); R(g, x, GY - h, w - 5, h, c); R(g, x, GY - h, w - 5, 2, c2); if (q > 0.35) R(g, x + 5, GY - h + 8, w - 15, 11, Math.floor(T * 3 + n) % 9 === 0 ? scr : c2); } };
    tower(this.dist * 0.18, 34, 34, '#581636', '#6d1d3d', 1, '#c4473f'); tower(this.dist * 0.42, 16, 46, '#2f0c2a', '#431233', 4, '#ff7a4a');
    // ground
    R(g, 0, GY, W, H - GY, '#14060f'); R(g, 0, GY, W, 2, '#ff6a4a'); R(g, 0, GY + 2, W, 1, '#7e1f3a'); for (let i = 0; i < 14; i++) { const x = Math.round((i * 32 - this.dist % 32)); R(g, x, GY + 7, 12, 1, '#4d133c'); R(g, x + 14, GY + 16, 18, 1, '#320e36'); R(g, x - 4, GY + 27, 24, 1, '#320e36'); }
    if (dark) { g.fillStyle = 'rgba(8,2,8,.88)'; g.fillRect(0, 0, W, H); R(g, 0, GY, W, 1, '#5a1c34'); }
    for (const o of this.obs) this.drawOb(g, o, dark);
    for (const c of this.coins) { const w = [4, 3, 1, 3][Math.floor(T * 8 + c.p) % 4]; R(g, c.x - w / 2, c.y - 3, w, 6, '#ffd970'); if (w > 1) R(g, c.x - w / 2, c.y - 3, 1, 6, '#fff3c4'); }
    // what follows
    const gx = this.mode === 'dead' ? this.p0 : this.ghostX; if (gx > -24 && gx < W + 20 && this.mode !== 'ready') { const gy = this.mode === 'dead' ? GY : (this.trail[Math.max(0, this.trail.length - 18)] || GY); drawSat(g, gx, Math.min(gy, GY) + 1, { pose: 'run', dir: 1, scale: 0.62, dark: !(this.score > 1000), expr: 'open' }); }
    if (this.mode !== 'dead') { const x = PX, y = Math.round(this.y); if (this.duck && this.ground) { if (_slideJ !== Run.jacket) { _slideJ = Run.jacket; _slide = SLIDE(); } g.drawImage(_slide, x - 9, y - 9); } else { const F = frames(heroSpec()).right, f = this.mode === 'ready' ? F.idle[0] : !this.ground ? F.jump : F.run[Math.floor(this.run) % 6]; g.drawImage(f, x - 11, y - PH + 1); } }
    for (const p of this.parts) R(g, p.x, p.y, 2, 2, p.c); g.restore(); this.hud(g);
  }
  drawOb(g, o, dark) {
    const x = Math.round(o.x), y = o.y; if (o.fake && Math.floor(T * 14 + o.x * 0.1) % 3 === 0) return; g.globalAlpha = o.fake ? 0.45 : 1; const jx = o.fake ? irnd(-1, 1) : 0;
    if (o.t === 'pit') { R(g, x, GY, o.w, H - GY, '#060206'); R(g, x - 2, GY, 2, 6, '#ffcf8a'); R(g, x + o.w, GY, 2, 6, '#ffcf8a'); for (let i = 0; i < 5; i++) R(g, x + ((i * 13 + T * 30) % o.w), GY + 10 + i * 5, 3, 1, '#3a1030'); }
    if (o.t === 'shard') { for (let i = 0; i < 13; i++) { const w = Math.max(1, Math.round(i * 0.85)); R(g, x + 6 - w / 2 + jx, y + i, w, 1, dark ? '#ff4d6d' : i < 4 ? '#fff' : (i + Math.floor(T * 10)) % 3 ? '#ff4d6d' : '#ffe9d0'); } }
    if (o.t === 'tv') { R(g, x + jx, y, o.w, o.h, dark ? '#ff7a4a' : '#0d0410'); R(g, x + 1 + jx, y + 1, o.w - 2, o.h - 2, dark ? '#14060f' : '#6d5a78'); R(g, x + 3 + jx, y + 3, o.w - 7, o.h - 7, '#150a1c'); for (let i = 0; i < 5; i++) R(g, x + 3 + irnd(0, o.w - 9), y + 3 + irnd(0, o.h - 8), 2, 1, '#bfb0cc'); R(g, x + o.w - 3 + jx, y + 4, 1, 2, '#ff4d6d'); }
    if (o.t === 'hand') { const c = dark ? '#63e0c8' : '#efe6d2', b = Math.round(Math.sin(T * 9 + o.x * 0.02) * 1); R(g, x, y + 3 + b, 24, 12, '#0d0410'); R(g, x + 6, y + 4 + b, 17, 10, c); for (let i = 0; i < 3; i++) R(g, x + 1, y + 4 + i * 4 + b, 8, 2, c); R(g, x + 10, y + 13 + b, 6, 5, c); R(g, x + 20, y + 4 + b, 3, 10, '#a89a86'); }
    g.globalAlpha = 1;
  }
  hud(g) {
    const s = this.mode === 'dead' ? this.final : this.score; if (this.mode !== 'ready') { text(g, String(s).padStart(5, '0'), W - 12, 12, '#fff3dc', { s: 2, align: 'r', sh: '#1a0a24' }); tiny(g, `BEST ${Math.max(Meta.best, s)}`, W - 12, 30, '#ffcf8a', { align: 'r', sh: '#1a0a24' }); const G2 = this.goal(), p = clamp(s / G2, 0, 1); tiny(g, this.passed ? 'LAMP RELEASED' : `LAMP AT ${G2}`, 12, 12, this.passed ? '#8affb8' : '#ffcf8a', { sh: '#1a0a24' }); R(g, 12, 20, 82, 5, '#1a0a24'); R(g, 13, 21, 80 * p, 3, this.passed ? '#5dffa0' : '#ff6a4a'); }
    const RN = { float: 'GRAVITY IS OFF', mirror: 'LEFT IS RIGHT', dark: 'LIGHTS OUT', fake: 'SOME OF THESE ARE NOT REAL' };
    const plate = () => { g.fillStyle = 'rgba(20,5,18,.78)'; g.fillRect(0, 48, W, 40); R(g, 0, 48, W, 1, '#ff4d6d'); R(g, 0, 87, W, 1, '#ff4d6d'); }; if (this.warn) plate();
    if (this.warn && Math.floor(this.warn.t * 8) % 2) { text(g, 'RULE CHANGE', 192, 52, '#fff', { align: 'c', s: 2, sh: '#a3182f' }); text(g, RN[this.warn.id], 192, 74, '#ffcf8a', { align: 'c', sh: '#1a0a24' }); } else if (!this.warn && this.rule && this.rule.t > 1.1) tiny(g, RN[this.rule.id], 192, 14, '#fff3dc', { align: 'c', sh: '#a3182f' });
    if (this.banner && !this.warn && this.mode === 'play') { plate(); text(g, this.banner.a, 192, 56, '#fff3dc', { align: 'c', s: 2, sh: '#a3182f' }); if (this.banner.b) text(g, this.banner.b, 192, 78, '#ffcf8a', { align: 'c', sh: '#1a0a24' }); }
    if (this.mode === 'ready') { g.fillStyle = 'rgba(14,4,16,.62)'; g.fillRect(0, 0, W, H); const j = Math.random() < 0.05 ? irnd(-4, 4) : 0; text(g, 'GLITCH', 192 + j, 26, '#ff4d6d', { align: 'c', s: 4, sh: '#1a0a24' }); text(g, 'RUNNER', 192 - j, 58, '#ffe9d0', { align: 'c', s: 4, sh: '#a3182f' }); let y = 104; for (const [k, l] of [['\u2191', 'JUMP. HOLD TO JUMP HIGHER. SPACE, W OR CLICK WORK TOO.'], ['\u2193', 'SLIDE UNDER THE HANDS'], ['R', 'RESTART AFTER A CRASH']]) { keycap(g, k, 48, y, '#ffcf8a'); text(g, l, 66, y + 2, '#ffe9d0'); y += 15; } text(g, `Score ${this.goal()} to light a lamp over the exit.`, 192, 156, '#ffcf8a', { align: 'c' }); if (Math.floor(T * 2.2) % 2) text(g, 'PRESS JUMP TO START', 192, 188, '#fff', { align: 'c' }); }
    if (this.mode === 'dead' && this.t > 0.9) { panel(g, 92, 38, 200, 148, '#1a0a24', '#a3323f'); text(g, 'YOU LET GO', 192, 48, '#ff4d6d', { align: 'c', s: 2 }); text(g, this.record ? `${this.final}   NEW BEST` : `${this.final}`, 192, 70, '#fff3dc', { align: 'c' }); const rows = [['PLAYER 0', '9999999'], ['ANAS', '777777'], ['JUNE', '4120'], ['RUBEN', '2980'], ['YOU', String(Meta.best)]].sort((a, b) => b[1] - a[1]); rows.forEach(([n, v], i) => { const c = n === 'YOU' ? '#ffcf6a' : n === 'PLAYER 0' ? '#ff4d6d' : n === 'ANAS' ? '#ff9ec4' : '#a88a9a'; tiny(g, n, 122, 82 + i * 8, c); tiny(g, v, 262, 82 + i * 8, c, { align: 'r' }); }); const L = this.passed ? 'The lamp is lit. You can step away.' : this.easier ? `Fine. ${this.goal()} will do.` : `${this.goal()} lights the lamp.`; text(g, L, 192, 127, this.passed ? '#8affb8' : '#ffcf8a', { align: 'c' }); text(g, `+${this.pay} tickets`, 192, 141, '#ffb45a', { align: 'c' }); if (this.menu) this.menu.draw(g); }
  }
}

const MAIN = 5;
const LEVELS = [
  { map: ['########', '# .   .#', '#      #', '#  $@  #', '#  $   #', '#   ####', '########'], sol: 'DLUDDLUUURRRDRU', tip: 'PUT THE DEAD PIXELS BACK.' },
  { map: ['#########', '#      ##', '#    ## #', '### . . #', '# $   ###', '#   $   #', '# @ #   #', '#########'], sol: 'ULURRURRDDLUDLDLULURRURRDDLU', tip: 'GOOD. SOME OF THE PICTURE CAME BACK.' },
  { map: ['#########', '##.    .#', '#       #', '# ###$@$#', '#       #', '#   $#  #', '#    # .#', '#########'], sol: 'URDDDULLUUDDLLDDRULURRRDRUUULULLL', tip: 'YOU HAVE STOOD IN THIS ROOM BEFORE.' },
  { map: ['#############', '#    ##    ##', '#   $ # . # #', '#  #  #  $0 #', '# @   #  #  #', '#  . ##     #', '#############'], sol: 'RLDRDRUURULLULDDDLDR', tip: 'THERE IS SOMEBODY ELSE IN THIS ONE.' },
  { map: ['#############', '#  # .#    ##', '#     #. $0 #', '##$   #     #', '#    ## #   #', '# @   ##  # #', '#############'], sol: 'URUULDRDDLLURRDRUULURDRU', tip: 'IT MOVES WHEN YOU MOVE.' },
  { map: ['########', '#     .#', '#  $$  #', '####.  #', '###   ##', '#   @  #', '########'], sol: 'UUULULLDRRURDUR', tip: 'BURN-IN 1. FOR FUN. HIS, MOSTLY.' },
  { map: ['#########', '#####   #', '#. $    #', '# # $ ###', '#   ## ##', '#       #', '#  @   .#', '#########'], sol: 'UULLUURRRRURRDLLDLRULLLRDDDLDRRRR', tip: 'BURN-IN 2.' },
  { map: ['########', '#.     #', '#$  $$ #', '# .##  #', '#  .  ##', '#    @##', '#      #', '########'], sol: 'UURUULDLLULDDLUDDRDRRURURULLLULD', tip: 'BURN-IN 3. NOBODY HAS FINISHED THIS ONE AWAKE.' }
];
const TS = 18, DV = { U: [0, -1, 'up'], D: [0, 1, 'down'], L: [-1, 0, 'left'], R: [1, 0, 'right'] };
/* the picture you are repairing: 56x56, shown a quarter at a time */
const portrait = (() => {
  const [c, g] = mk(56, 56), r = seeded(4); R(g, 0, 0, 56, 56, '#0e2a3a'); for (let i = 0; i < 300; i++) R(g, r() * 56, r() * 56, 2, 1, r() < 0.5 ? '#123446' : '#0b2230');
  R(g, 2, 10, 14, 46, '#143a50'); R(g, 4, 14, 10, 9, '#7fdcec'); R(g, 40, 4, 16, 52, '#081820');
  R(g, 30, 27, 26, 29, '#a85476'); for (let i = 0; i < 26; i += 4) R(g, 30 + i, 27, 2, 29, '#e793ae'); satFace(g, 43, 16, 11, { hat: false, expr: 'smile', lx: -1 });
  ell(g, 24, 29, 9, 10, '#f0bf9c'); ell(g, 24, 23, 10, 6, '#4a3340'); R(g, 14, 22, 4, 10, '#4a3340'); R(g, 31, 22, 3, 9, '#4a3340'); R(g, 19, 31, 4, 1, '#3a2028'); R(g, 26, 31, 4, 1, '#3a2028'); R(g, 23, 35, 4, 1, '#a8604c'); R(g, 11, 41, 27, 15, '#f2ad35'); R(g, 11, 47, 3, 9, '#b86f22'); R(g, 21, 40, 7, 4, '#efe8d8');
  for (let i = 0; i < 4; i++) R(g, 30 + i * 2, 41, 2, 7 + (i % 2) * 2, '#fbf5ea'); R(g, 30, 38, 10, 4, '#fbf5ea'); return c;
})();
const blockArt = [0, 1].map(on => { const [c, g] = mk(16, 17); R(g, 0, 0, 16, 17, '#02070b'); if (on) { R(g, 1, 1, 14, 12, '#dff9ff'); for (let i = 0; i < 4; i++) { R(g, 2 + i * 3, 2, 1, 10, ['#ff5d73', '#6dff9e', '#5aa8ff'][i % 3]); R(g, 3 + i * 3, 2, 1, 10, ['#ff9aa8', '#b4ffcb', '#a4d0ff'][i % 3]); } R(g, 1, 13, 14, 3, '#7fdcec'); } else { R(g, 1, 1, 14, 12, '#47596a'); R(g, 1, 1, 14, 1, '#7690a5'); R(g, 1, 1, 1, 12, '#647c90'); R(g, 1, 13, 14, 3, '#22303c'); g.fillStyle = '#17212a';[[4, 3], [5, 4], [5, 5], [6, 6], [7, 6], [8, 7], [9, 8], [9, 9], [10, 10], [8, 5], [9, 4], [10, 4], [5, 8], [4, 9]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); } return c; });

class Pixels {
  constructor() { this.mode = 'ready'; this.t = 0; this.won = false; this.lv = Run.pixels ? 0 : clamp(Run.pxLevel, 0, MAIN - 1); this.shown = Math.min(4, this.lv); this.load(); if (Run.pixels) this.toSelect(); }
  toSelect() { this.mode = 'select'; this.t = 0; Meta.px = Meta.px || {}; this.menu = new Menu(LEVELS.map((l, i) => ({ label: i < MAIN ? `PICTURE ${i + 1}` : `BURN-IN ${i - MAIN + 1}`, right: `${Meta.px[i] ? 'BEST ' + Meta.px[i] : '-'}  PAR ${Math.round(l.sol.length * 1.35)}`, col: Meta.px[i] && Meta.px[i] <= Math.round(l.sol.length * 1.35) ? '#8affb8' : '#bfeaf4', go: () => { this.lv = i; this.shown = 4; this.load(); this.mode = 'play'; this.menu = null; this.layer(); } })).concat([{ label: 'STEP AWAY FROM MACHINE', sfx: 'back', go: () => this.leave() }]), 100, 50, { w: 190, gap: 15, col: '#bfeaf4', hot: '#fff' }); }
  onEnter() { Post.res(384, 216); Sound.ambience(''); Sound.music('pixels'); this.layer(); }
  layer() { if (Sound.track) Sound.track.layer = Math.min(5, this.lv + (this.q ? 1 : 0)); }
  load() {
    const L = LEVELS[this.lv]; this.w = L.map[0].length; this.h = L.map.length; this.wall = new Set(); this.tg = []; this.b = []; this.q = null;
    L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') this.wall.add(x + ',' + y); if (c === '.') this.tg.push([x, y]); if (c === '$') this.b.push({ x, y, ox: x, oy: y }); if (c === '@') this.p = { x, y, ox: x, oy: y, dir: 'down' }; if (c === '0') this.q = { x, y, ox: x, oy: y, dir: 'down' }; }));
    this.tw = 1; this.hist = []; this.moves = 0; this.auto = null; this.solved = 0; this.fresh = this.fresh === this.lv ? this.fresh : (this.resets = 0, this.lvT = 0, this.lv); this.walk = 0;
  }
  restart() { this.resets++; Sound.play('undo'); FX.hit(0.25); this.load(); if (this.mode !== 'play') { this.mode = 'play'; this.menu = null; } }
  leave() { Game.leaveMachine('pixels', this.won); }
  canHelp() { return !this.auto && !this.solved && (this.resets >= 2 || this.lvT > 70); }
  help() { if (!this.canHelp()) return; this.load(); this.auto = { s: LEVELS[this.lv].sol, i: 0 }; Run.helped++; this.usedHelp = true; FX.hit(0.7, 2); Sound.play('glitch', 1.3); }
  full(x, y) { return this.wall.has(x + ',' + y); } box(x, y) { return this.b.find(b => b.x === x && b.y === y); } onT(b) { return this.tg.some(t => t[0] === b.x && t[1] === b.y); }
  /* one actor takes one step, pushing at most one block */
  stepOne(a, o, dx, dy, dir) { a.dir = dir; const nx = a.x + dx, ny = a.y + dy; if (this.full(nx, ny) || (o && o.x === nx && o.y === ny)) return 0; const b = this.box(nx, ny); if (b) { const bx = nx + dx, by = ny + dy; if (this.full(bx, by) || this.box(bx, by) || (o && o.x === bx && o.y === by)) return 0; const was = this.onT(b); b.x = bx; b.y = by; if (!was && this.onT(b)) this.litNow = true; } a.x = nx; a.y = ny; return b ? 2 : 1; }
  step(k) {
    const [dx, dy, dir] = DV[k], snap = { p: { ...this.p }, q: this.q && { ...this.q }, b: this.b.map(b => ({ x: b.x, y: b.y })) }; for (const a of [this.p, this.q, ...this.b]) if (a) { a.ox = a.x; a.oy = a.y; } this.litNow = false;
    const r1 = this.stepOne(this.p, this.q, dx, dy, dir), r2 = this.q ? this.stepOne(this.q, this.p, -dx, dy, dir === 'left' ? 'right' : dir === 'right' ? 'left' : dir) : 0;
    if (!r1 && !r2) { if (!this.auto) Sound.play('bump'); this.bumpT = 0.18; return; } this.hist.push(snap); this.moves++; this.tw = 0; this.walk++; Sound.play(r1 === 2 || r2 === 2 ? 'push' : 'step', 0); if (this.litNow) Sound.play('lit'); if (this.b.every(b => this.onT(b))) { this.solved = 0.001; this.auto = null; }
  }
  undo() { const s = this.hist.pop(); if (!s) return; Sound.play('undo'); const set = (a, v) => { a.ox = a.x; a.oy = a.y; a.x = v.x; a.y = v.y; if (v.dir) a.dir = v.dir; }; set(this.p, s.p); if (this.q) set(this.q, s.q); this.b.forEach((b, i) => set(b, s.b[i])); this.tw = 0; this.moves--; }
  update(dt) {
    this.t += dt; if (Input.hit('pause')) { Sound.play('back'); Game.push(new Pause('pixels')); return; }
    if (this.mode === 'ready') { if (this.t > 0.4 && (Input.hit('ok') || Mouse.hit)) { this.mode = 'play'; this.t = 0; Sound.play('ok'); } return; }
    if (this.mode === 'select') { this.menu.update(dt); return; } if (this.mode === 'done') { if (this.t > 2.6 && !this.menu) this.menu = new Menu([{ label: 'STEP AWAY FROM MACHINE', sfx: 'back', go: () => this.leave() }, { label: 'MORE PICTURES', go: () => this.toSelect() }], 192, 176, { align: 'c', w: 160, col: '#bfeaf4', hot: '#fff' }); if (this.menu) this.menu.update(dt); return; }
    this.lvT += dt; this.tw = Math.min(1, this.tw + dt * 8.5); if (this.bumpT > 0) this.bumpT -= dt;
    if (this.solved) { const was = this.solved; this.solved += dt; if (was < 0.3 && this.solved >= 0.3) { Sound.play('solve'); FX.hit(0.25); } if (was < 0.7 && this.solved >= 0.7) this.shown = Math.min(4, Math.max(this.shown, this.lv + 1)); if (this.solved > 2) this.nextLevel(); return; }
    if (this.auto) { const a = this.auto; if (this.tw >= 1) { a.w = (a.w || 0) + dt; if (a.w > 0.05) { a.w = 0; if (a.i < a.s.length) this.step(a.s[a.i++]); else this.auto = null; } } return; }
    if (Input.hit('restart') || this.btn(0)) { this.restart(); return; } if (Input.hit('undo') || this.btn(1)) { this.undo(); return; } if ((Input.hit('help') || this.btn(2)) && this.canHelp()) { this.help(); return; }
    if (this.tw >= 1) { const m = [['up', 'U'], ['down', 'D'], ['left', 'L'], ['right', 'R']], h = m.find(([a]) => Input.hit(a)) || (this.queued && [0, this.queued]); this.queued = null; if (h) this.step(h[1]); else { const c = m.find(([a]) => Input.down(a)); if (c && !(this.bumpT > 0)) this.step(c[1]); } } else { const h = [['up', 'U'], ['down', 'D'], ['left', 'L'], ['right', 'R']].find(([a]) => Input.hit(a)); if (h) this.queued = h[1]; }
  }
  nextLevel() { Meta.px = Meta.px || {}; const par = Math.round(LEVELS[this.lv].sol.length * 1.35), had = Meta.px[this.lv]; if (!this.usedHelp && (!had || this.moves < had)) { Meta.px[this.lv] = this.moves; saveMeta(); } const pay = this.usedHelp ? 1 : this.moves <= par ? (had && had <= par ? 2 : 10) : had ? 1 : 5; Run.tickets += pay; Run.earned += pay; Sound.play('ticket'); saveRun(); this.usedHelp = false; if (Run.pixels) { this.toSelect(); return; } if (this.lv + 1 < MAIN) { this.lv++; if (!Run.pixels) { Run.pxLevel = this.lv; saveRun(); } this.load(); this.layer(); FX.hit(0.5, 1); Sound.play('glitch', 0.7); } else { this.mode = 'done'; this.t = 0; this.solved = 0; if (!Run.pixels) { Run.pixels = true; this.won = true; Run.pxLevel = 0; saveRun(); } Sound.play('goal'); } }
  btnRect(i) { return [8, 92 + i * 18, 62, 14]; }
  btn(i) { const [x, y, w, h] = this.btnRect(i); return Mouse.hit && Mouse.x >= x && Mouse.x < x + w && Mouse.y >= y && Mouse.y < y + h; }

  draw(g) {
    R(g, 0, 0, W, H, '#04121b'); for (let y = 0; y < H; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) R(g, x, y, 2, 2, '#07202c'); const sw = T * 26 % 260 - 20; g.fillStyle = 'rgba(127,220,236,.025)'; g.fillRect(0, sw, W, 14);
    if (this.mode === 'done') return this.drawDone(g); if (this.mode === 'select') { caps.draw(g, 'Dead Pixels', 192, 18, '#dff9ff', { align: 'c', sh: '#ff5d73' }); this.menu.draw(g); return; }
    const ox = Math.round(192 - this.w * TS / 2), oy = Math.round(100 - this.h * TS / 2), L = this;
    R(g, ox - 3, oy - 3, this.w * TS + 6, this.h * TS + 9, '#02070b'); R(g, ox - 2, oy - 2, this.w * TS + 4, this.h * TS + 4, '#1d5268');
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const X = ox + x * TS, Y = oy + y * TS; if (this.full(x, y)) { R(g, X, Y, TS, TS, '#14485e'); R(g, X, Y, TS, 1, '#2a7690'); R(g, X + 1, Y + TS - 5, TS - 2, 5, '#0b2c3b'); if ((x * 7 + y * 5) % 4 === 0) { R(g, X + 4, Y + 4, 6, 1, '#2a7690'); R(g, X + 9, Y + 4, 1, 5, '#2a7690'); } } else { R(g, X, Y, TS, TS, (x + y) % 2 ? '#071c27' : '#082230'); R(g, X, Y, 1, 1, '#0f3a4c'); if (this.full(x, y - 1)) R(g, X, Y, TS, 3, '#04111a'); } }
    for (const [x, y] of this.tg) { const X = ox + x * TS, Y = oy + y * TS, c = Math.sin(T * 4 + x) > 0 ? '#ff5d73' : '#b23c50'; R(g, X + 3, Y + 3, 4, 1, c); R(g, X + 3, Y + 3, 1, 4, c); R(g, X + 11, Y + 3, 4, 1, c); R(g, X + 14, Y + 3, 1, 4, c); R(g, X + 3, Y + 14, 4, 1, c); R(g, X + 3, Y + 11, 1, 4, c); R(g, X + 11, Y + 14, 4, 1, c); R(g, X + 14, Y + 11, 1, 4, c); R(g, X + 8, Y + 8, 2, 2, c); }
    const k = ease(this.tw), pos = a => [ox + lerp(a.ox, a.x, k) * TS, oy + lerp(a.oy, a.y, k) * TS], D = []; for (const b of this.b) D.push({ y: lerp(b.oy, b.y, k), f: () => { const [x, y] = pos(b), on = this.onT(b) && k > 0.6; g.drawImage(blockArt[on ? 1 : 0], Math.round(x) + 1, Math.round(y)); if (on && this.solved) { g.globalAlpha = 0.5 + 0.5 * Math.sin(this.solved * 14); R(g, x + 2, y + 1, 14, 12, '#fff'); g.globalAlpha = 1; } } });
    const wf = this.tw < 1 ? (this.walk % 2 ? 0.5 : 2.5) : -1; D.push({ y: lerp(this.p.oy, this.p.y, k) + 0.1, f: () => { const [x, y] = pos(this.p), z = this.bumpT > 0 ? Math.sin(this.bumpT * 40) : 0; R(g, x + 4, y + 13, 11, 3, 'rgba(0,0,0,.45)'); const F = frames(heroSpec())[this.p.dir]; g.drawImage(wf < 0 ? F.idle[0] : F.walk[wf < 2 ? 1 : 4], Math.round(x + 9 - 11 + z), Math.round(y + 16 - PH + 1)); if (this.auto) drawSat(g, x + 9, y - 6, { scale: 0.34, pose: 'tilt', lean: [this.p.dir === 'left' ? -1 : this.p.dir === 'right' ? 1 : 0, 0] }); } });
    if (this.q) D.push({ y: lerp(this.q.oy, this.q.y, k) + 0.1, f: () => { const [x, y] = pos(this.q); R(g, x + 4, y + 13, 11, 3, 'rgba(0,0,0,.45)'); drawSat(g, x + 9, y + 15, { scale: 0.42, pose: this.tw < 1 ? 'walk' : 'idle', dir: this.q.dir === 'left' ? -1 : 1, cane: false }); } }); D.sort((a, b) => a.y - b.y).forEach(d => d.f());
    // left column
    tiny(g, 'DEAD PIXELS', 8, 12, '#7fdcec'); text(g, `${this.lv + 1}/${this.lv < MAIN ? MAIN : LEVELS.length}`, 8, 24, '#dff9ff', { s: 2 }); tiny(g, `MOVES ${this.moves}`, 8, 44, '#5a9ab0');
    const B = [['R', 'RESTART'], ['Z', 'UNDO'], ['H', 'LET IT HELP']]; B.forEach(([c, l], i) => { const on = i === 0 || (i === 1 && this.hist.length && !this.auto) || (i === 2 && this.canHelp()); if (i === 2 && !this.canHelp()) return; const [x, y, w, h] = this.btnRect(i), hv = Mouse.x >= x && Mouse.x < x + w && Mouse.y >= y && Mouse.y < y + h; g.globalAlpha = on ? 1 : 0.4; panel(g, x, y, w, h, hv && on ? '#14485e' : '#0a2330', i === 2 ? '#ff5d73' : '#1d5268'); tiny(g, c, x + 5, y + 5, i === 2 ? '#ff5d73' : '#ffcf6a'); tiny(g, l, x + 13, y + 5, '#dff9ff'); g.globalAlpha = 1; });
    // right column: the picture so far
    this.picture(g, 318, 12, 1); tiny(g, 'PICTURE', 318, 74, '#5a9ab0'); tiny(g, `${this.shown * 25}%`, 374, 74, '#dff9ff', { align: 'r' });
    const tip = this.auto ? 'SIT BACK. I HAVE DONE THIS BEFORE.' : this.solved > 0.5 ? 'RESTORED.' : LEVELS[this.lv].tip; text(g, tip, 192, 186, this.auto ? C.red : this.q ? '#ff9aa8' : '#9fe8f2', { align: 'c' }); tiny(g, this.q ? 'HE STEPS THE OTHER WAY. HE CAN PUSH TOO.' : 'PUSH EVERY BLOCK ONTO A RED MARK. YOU CANNOT PULL.', 192, 201, '#3f7f96', { align: 'c' });
    if (this.mode === 'ready') { g.fillStyle = 'rgba(2,9,14,.95)'; g.fillRect(0, 0, W, H); text(g, 'DEAD', 192, 28, '#dff9ff', { align: 'c', s: 4, sh: '#ff5d73' }); text(g, 'PIXELS', 192, 60, '#7fdcec', { align: 'c', s: 4, sh: '#0b2c3b' }); g.drawImage(blockArt[0], 134, 104); text(g, '\u2192', 158, 109, '#dff9ff'); [[176, 104], [186, 104], [176, 114], [186, 114]].forEach(([x, y]) => R(g, x, y, 5, 5, '#ff5d73')); R(g, 178, 106, 11, 11, '#04121b'); text(g, '\u2192', 200, 109, '#dff9ff'); g.drawImage(blockArt[1], 218, 104); text(g, 'Push each dead block onto a red mark.', 192, 134, '#bfeaf4', { align: 'c' }); text(g, 'You can push one block. You can never pull.', 192, 147, '#bfeaf4', { align: 'c' }); let x = 86; for (const [c, l] of [['WASD', 'MOVE'], ['Z', 'UNDO'], ['R', 'RESTART']]) { x += keycap(g, c, x, 166, '#7fdcec') + 4; text(g, l, x, 168, '#dff9ff'); x += big.width(l) + 14; } if (Math.floor(T * 2.2) % 2) text(g, 'PRESS E TO START', 192, 192, '#fff', { align: 'c' }); }
  }
  picture(g, x, y, s) { R(g, x - 2, y - 2, 56 * s + 4, 56 * s + 4, '#1d5268'); R(g, x, y, 56 * s, 56 * s, '#02070b'); const Q = [[0, 28], [0, 0], [28, 28], [28, 0]]; Q.forEach(([a, b], i) => { if (i < this.shown) g.drawImage(portrait, a, b, 28, 28, x + a * s, y + b * s, 28 * s, 28 * s); else for (let j = 0; j < 22; j++) R(g, x + (a + irnd(0, 26)) * s, y + (b + irnd(0, 26)) * s, 2 * s, s, pick(['#0a2330', '#123c52', '#02070b'])); }); }
  drawDone(g) { this.shown = 4; this.picture(g, 136, 16, 2); if (this.t > 2) { const wide = clamp((this.t - 2) * 2, 0, 1); satFace(g, 136 + 86, 16 + 32, 22, { hat: false, expr: wide > 0.5 ? 'wide' : 'smile', lx: 0 }); } text(g, this.t < 1.6 ? 'PICTURE RESTORED.' : 'You were asleep when this was taken.', 192, 140, '#dff9ff', { align: 'c' }); if (this.t > 2.6) text(g, 'A lamp lights up over the exit.', 192, 154, '#8affb8', { align: 'c' }); if (this.menu) this.menu.draw(g); }
}
