/* type: hand-made bitmap faces (5x7 and 3x5) plus Caprasimo lettering */
'use strict';
const F5 = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhe', H: 'hhhvhhh', I: 's88888s', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hppljjh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh168gv', 3: 'u11e11u', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
  a: '00e1fhf', b: 'gguhhhu', c: '00eggge', d: '11fhhhf', e: '00ehvge', f: '68s8888', g: '00fhhhf1e', h: 'gguhhhh', i: 'g0ggggg', j: '404444kk8', k: 'ggikoki', l: 'gggggg8', m: '00qllll', n: '00uhhhh', o: '00ehhhe', p: '00uhhhugg', q: '00fhhhf11', r: '00moggg', s: '00fge1u', t: '88s8886', u: '00hhhhf', v: '00hhha4', w: '00hhlla', x: '00ha4ah', y: '00hhhhf1e', z: '00v248v',
  '.': '000000g', ',': '0000088g', '!': 'ggggg0g', '?': 'eh12404', "'": 'gg', '"': 'kk', ':': '00g000g', ';': '008008g', '-': '000s', _: '000000v', '/': '11248gg', '\\': 'gg84211', '(': '8ggggg8', ')': 'g88888g', '[': 'ogggggo', ']': 'o88888o', '+': '044v44', '=': '00u0u', '*': '0a4v4a', '#': 'aavavaa', '%': 'pq248bj', '&': 'cik8lid', '<': '248g842', '>': 'g84248g',
  '\u2192': '0042v24', '\u2190': '0048v84', '\u2191': '04el444', '\u2193': '0444le4', '\u25b6': 'gosusog', '\u25c0': '137f731', '\u25bc': '00ve4', '\u2588': 'vvvvvvv', '\u2022': '000oo', '\u00d7': '00ha4ah'
};
const F3 = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716', '?': '61202', '!': '22202', '.': '00002', '-': '00700', '/': '11244', ':': '02020', "'": '22', '%': '51245', _: '00007', '<': '12421', '>': '42124', '+': '02720', ',': '00024' };

class Font {
  constructor(src, w, h, line, gap) {
    this.h = h; this.line = line; this.w = {}; this.pos = {}; this.gap = gap; const ks = Object.keys(src); this.cell = w + 1; const [c, x] = mk(ks.length * this.cell, h); x.fillStyle = '#fff';
    ks.forEach((k, i) => { let m = 0; [...src[k]].forEach((d, y) => { const v = parseInt(d, 32); for (let b = 0; b < w; b++) if (v >> (w - 1 - b) & 1) { x.fillRect(i * this.cell + b, y, 1, 1); m = Math.max(m, b + 1); } }); this.w[k] = m; this.pos[k] = i * this.cell; });
    this.w[' '] = w === 5 ? 3 : 2; this.base = c; this.tint = new Map();
  }
  sheet(col) { let s = this.tint.get(col); if (!s) { const [c, x] = mk(this.base.width, this.h); x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(this.base, 0, 0); if (this.tint.size > 90) this.tint.clear(); this.tint.set(col, s = c); } return s; }
  width(str, s = 1) { let n = 0; for (const ch of str) n += (this.w[ch] == null ? this.w['?'] : this.w[ch]) + this.gap; return Math.max(0, (n - this.gap) * s); }
  draw(g, str, x, y, col = '#fff', o = {}) {
    const s = o.s || 1; str = String(str); if (o.align === 'c') x -= this.width(str, s) / 2; else if (o.align === 'r') x -= this.width(str, s); x = Math.round(x); y = Math.round(y);
    if (o.sh) this.draw(g, str, x + s, y + s, o.sh, { s });
    const sh = this.sheet(col);
    for (const ch of str) { if (ch !== ' ') { const k = this.pos[ch] == null ? '?' : ch, w = this.w[k]; g.drawImage(sh, this.pos[k], 0, w, this.h, x, y, w * s, this.h * s); x += (w + this.gap) * s; } else x += (this.w[' '] + this.gap) * s; }
    return x;
  }
  wrap(str, max) { const out = []; for (const para of String(str).split('\n')) { let l = ''; for (const w of para.split(' ')) { const t = l ? l + ' ' + w : w; if (this.width(t) > max && l) { out.push(l); l = w; } else l = t; } out.push(l); } return out; }
}
const big = new Font(F5, 5, 9, 11, 1), small = new Font(F3, 3, 5, 7, 1);
const text = (g, s, x, y, c, o) => big.draw(g, s, x, y, c, o);
const tiny = (g, s, x, y, c, o) => small.draw(g, String(s).toUpperCase(), x, y, c, o);

/* scaled text turned into a hollow neon tube sprite: {tube, core} */
const neonCache = new Map();
function neon(str, s, col, core) {
  const key = str + s + col + core; if (neonCache.has(key)) return neonCache.get(key);
  const w = big.width(str, s) + 4, h = 7 * s + 4, [a, ax] = mk(w, h); big.draw(ax, str, 2, 2, '#fff', { s });
  const d = ax.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const [t, tx] = mk(w, h), [c, cx] = mk(w, h); tx.fillStyle = col; cx.fillStyle = core;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) tx.fillRect(x, y, 1, 1); else cx.fillRect(x, y, 1, 1); }
  const r = { tube: t, core: c, w, h }; neonCache.set(key, r); return r;
}

/* storybook lettering for signs, titles and one particular voice */
class Lettering {
  constructor(d) { this.h = d.h; this.g = {}; for (const k in d.g) { const [w, rows] = d.g[k]; const [c, x] = mk(w, d.h); x.fillStyle = '#fff'; rows.split('.').forEach((r, y) => { for (let i = 0; i < r.length; i++) { const v = parseInt(r[i], 16); for (let b = 0; b < 4; b++) if (v >> (3 - b) & 1) x.fillRect(i * 4 + b, y, 1, 1); } }); this.g[k] = c; } this.sp = Math.round(d.h * 0.28); this.cache = new Map(); }
  width(s, gap = 1) { let n = 0; for (const ch of s) n += (ch === ' ' ? this.sp : (this.g[ch] || this.g[ch.toUpperCase()] || { width: this.sp }).width) + gap; return Math.max(0, n - gap); }
  /* whole string baked to one white sprite, then tinted */
  bake(s, gap = 1) { const k = s + gap; let c = this.cache.get(k); if (c) return c; const w = this.width(s, gap);[c] = mk(w, this.h); const x = c.getContext('2d'); let px = 0; for (const ch of s) { if (ch === ' ') { px += this.sp + gap; continue; } const q = this.g[ch] || this.g[ch.toUpperCase()]; if (q) { x.drawImage(q, px, 0); px += q.width + gap; } } if (this.cache.size > 160) this.cache.clear(); this.cache.set(k, c); return c; }
  draw(g, s, x, y, col, o = {}) { const b = this.bake(s, o.gap == null ? 1 : o.gap); if (o.align === 'c') x -= b.width / 2; else if (o.align === 'r') x -= b.width; x = Math.round(x); y = Math.round(y); if (o.sh) g.drawImage(tinted(b, o.sh), x + (o.sx == null ? 1 : o.sx), y + (o.sy == null ? 1 : o.sy)); g.drawImage(tinted(b, col), x, y); return b.width; }
}
const tintCache = new WeakMap();
function tinted(c, col) { let m = tintCache.get(c); if (!m) tintCache.set(c, m = new Map()); let t = m.get(col); if (!t) { const [d, x] = mk(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, d.width, d.height); if (m.size > 40) m.clear(); m.set(col, t = d); } return t; }
const caps = new Lettering(CAPR.s), logo = new Lettering(CAPR.l);
