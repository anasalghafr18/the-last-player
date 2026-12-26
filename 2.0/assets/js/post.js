/* post: every frame goes through a CRT shader, or plain 2D scaling if WebGL is missing */
'use strict';
const screenEl = document.getElementById('screen');
let frame = null, G = null, bloomA, bxA, bloomB, bxB;
const FX = {
  glitch: 0, shake: 0, ab: 0, dark: 0, invert: 0, roll: 0, bloom: 1, sat: 1, tube: 0, tubeTo: 0,   // tube: the picture is on a television

  hit(g, s = 0) { this.glitch = Math.max(this.glitch, Settings.calm ? Math.min(g, 0.3) : g); this.shake = Math.max(this.shake, s); },
  update(dt) { this.glitch = Math.max(0, this.glitch - dt * 1.6); this.shake = Math.max(0, this.shake - dt * 14); this.ab = Math.max(0, this.ab - dt * 1.2); this.roll = Math.max(0, this.roll - dt); }
};

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D tex,blm,hi;uniform float hon;uniform vec2 res;uniform vec2 R;uniform float t,crt,glitch,ab,invert,roll,bk,sat;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.77);}
vec2 curve(vec2 u){u=u*2.-1.;u*=1.+vec2(u.y*u.y*.022,u.x*u.x*.034);return u*.5+.5;}
vec3 px(vec2 u){vec2 p=u*R,i=floor(p-.5)+.5,f=p-i,s=max(res/R,1.);f=clamp((f-.5)*s+.5,0.,1.);return texture2D(tex,(i+f)/R).rgb;}
void main(){
  vec2 u=mix(v,curve(v),crt);
  vec2 e=smoothstep(vec2(0.),vec2(.0035),u)*smoothstep(vec2(0.),vec2(.0035),1.-u);float edge=mix(1.,e.x*e.y,crt);
  float k=floor(t*15.);
  if(roll>0.)u.y=fract(u.y+roll*roll*.9);
  if(glitch>.001){
    float n=mix(6.,34.,h(vec2(k,3.7))),b=floor(u.y*n),r=h(vec2(b*7.3+1.,k+11.));
    if(r>1.-glitch*.55)u.x+=(h(vec2(b+5.1,k+29.))-.5)*.26*glitch;
    u.x+=(h(vec2(floor(u.y*R.y),k))-.5)*.012*glitch;
  }
  float a=ab*.012+glitch*.009+.0006*crt;
  vec3 c=vec3(px(u+vec2(a,0.)).r,px(u).g,px(u-vec2(a,0.)).b);
  vec3 bl=texture2D(blm,u).rgb*.4+(texture2D(blm,u+vec2(.012,0.)).rgb+texture2D(blm,u-vec2(.012,0.)).rgb+texture2D(blm,u+vec2(0.,.02)).rgb+texture2D(blm,u-vec2(0.,.02)).rgb)*.15;
  c+=max(bl-.1,0.)*.62*bk;
  if(glitch>.25){float q=h(vec2(floor(u.x*24.),floor(u.y*13.))+k);if(q>1.-glitch*.07)c=c.gbr*1.5+.05;}
  if(hon>.5){vec4 q4=texture2D(hi,u);c=c*(1.-q4.a)+q4.rgb;}
  c=mix(c,1.-c,invert);
  float sc=res.y/R.y;
  float sl=.5+.5*cos(6.28318*(u.y*R.y-.5));
  c*=mix(1.,mix(.74,1.12,sl),crt*smoothstep(1.8,3.,sc));
  float m=mod(gl_FragCoord.x,3.);c*=mix(vec3(1.),vec3(m<1.?1.06:.96,m>=1.&&m<2.?1.06:.96,m>=2.?1.06:.96),crt);
  vec2 q=u-.5;c*=1.-crt*dot(q,q)*.75;
  c+=(h(gl_FragCoord.xy+k*17.)-.5)*(.022*crt+.12*glitch);
  c*=1.+crt*.015*sin(u.y*9.-t*2.4);
  float gy=dot(c,vec3(.3,.59,.11));c=mix(vec3(gy)*vec3(1.05,.98,1.02),c,sat);
  gl_FragColor=vec4(c*edge,1.);
}`;

/* Hi: three times sharper than the world, for things drawn by hand. It sits on top of the pixel picture and goes through the same glass.
   It is only sent to the graphics card when something on it changed. */
const HS = 3;
const Hi = {
  cv: null, g: null, on: false, sig: '', sent: '', W: 0, H: 0,
  begin() { if (!this.cv || this.W !== W || this.H !== H) { this.W = W; this.H = H; [this.cv, this.g] = mk(W * HS, H * HS); this.g.imageSmoothingEnabled = true; this.g.imageSmoothingQuality = 'high'; this.sent = '?'; } if (this.sig !== '' || this.dirty) { this.old = this.sig; } this.sig = ''; this.list = []; },
  /* x,y,w,h in world pixels */
  img(c, key, x, y, w, h, a = 1, crisp = false) { this.list.push([c, x, y, w, h, a, crisp]); this.sig += `${key},${x | 0},${y | 0},${w | 0},${h | 0},${a.toFixed(2)};`; },
  paint(key, f) { this.list.push(f); this.sig += key + ';'; },
  /* something opaque has been drawn over the whole picture: whatever is below it goes too */
  dim(a = 1) { if (!this.list || !this.list.length) return; if (a >= 0.99) { this.list = []; this.sig = ''; return; } this.list.push(g => { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = a; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }); this.sig += 'dim' + a.toFixed(2) + ';'; },
  end() { this.on = !!this.sig; if (this.sig === this.drawn) return; this.drawn = this.sig; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(HS, 0, 0, HS, 0, 0); for (const q of this.list) { if (typeof q === 'function') { g.save(); q(g); g.restore(); continue; } const [c, x, y, w, h, a, crisp] = q; g.imageSmoothingEnabled = !crisp; g.globalAlpha = a; g.drawImage(c, x, y, w, h); g.globalAlpha = 1; } g.imageSmoothingEnabled = true; },
  upload(gl, u) { gl.uniform1f(u.hon, this.on ? 1 : 0); if (!this.on || this.sent === this.drawn) return; this.sent = this.drawn; gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
};
const Post = {
  gl: null, flat: null, u: {}, tex: [], el() { return this.alt || screenEl; },
  init() {
    let gl = null; this.res(W, H);
    if (!/[?&]flat/.test(location.search)) { try { gl = screenEl.getContext('webgl', { alpha: false, antialias: false, depth: false }); } catch (e) {} }
    if (gl && this.build(gl)) {
      this.gl = gl;
      screenEl.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      screenEl.addEventListener('webglcontextrestored', () => { this.lost = !this.build(gl); });
    } else if (!gl) this.flat = screenEl.getContext('2d');
    else { // shader failed: swap in a clean canvas for 2D
      const c = screenEl.cloneNode(); screenEl.replaceWith(c); this.flat = c.getContext('2d'); this.alt = c;
    }
    addEventListener('resize', () => this.resize()); document.addEventListener('fullscreenchange', () => this.resize());
    this.resize();
  },
  build(gl) {
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const a = sh(gl.VERTEX_SHADER, VS), b = sh(gl.FRAGMENT_SHADER, FS); if (!a || !b) return false;
    const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['tex', 'blm', 'hi', 'hon', 'res', 't', 'crt', 'glitch', 'ab', 'invert', 'roll', 'bk', 'sat', 'R'].forEach(n => this.u[n] = gl.getUniformLocation(p, n));
    this.tex = [0, 1, 2].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); return t; });
    gl.uniform1i(this.u.tex, 0); gl.uniform1i(this.u.blm, 1); gl.uniform1i(this.u.hi, 2); Hi.sent = '?'; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); return true;
  },
  crt() { return Settings.crt ? FX.tube : 0; },
  curve(u, v) { u = u * 2 - 1; v = v * 2 - 1; const k = this.crt(), a = u * (1 + v * v * 0.022 * k), b = v * (1 + u * u * 0.034 * k); return [a * 0.5 + 0.5, b * 0.5 + 0.5]; },
  /* change the internal resolution: the world and the arcade machines use different ones */
  res(w, h) { if (frame && W === w && H === h) return; W = w; H = h;[frame, G] = mk(w, h);[bloomA, bxA] = mk(w >> 2, h >> 2);[bloomB, bxB] = mk(w >> 3, h >> 3); bxA.imageSmoothingEnabled = bxB.imageSmoothingEnabled = true; if (this.gl || this.flat) this.resize(); },
  resize() {
    const st = document.getElementById('stage'), el = this.alt || screenEl, bw = st.clientWidth, bh = st.clientHeight;
    const s = Math.max(0.5, Math.min(bw / W, bh / H)), cw = Math.floor(W * s), ch = Math.floor(H * s), d = Math.min(window.devicePixelRatio || 1, 2);
    el.style.width = cw + 'px'; el.style.height = ch + 'px'; const pw = Math.round(cw * d), ph = Math.round(ch * d);
    if (el.width !== pw || el.height !== ph) { el.width = pw; el.height = ph; }
    if (this.gl) this.gl.viewport(0, 0, pw, ph);
  },
  present() {
    const g = Settings.calm ? Math.min(FX.glitch, 0.3) : FX.glitch;
    if (FX.shake > 0.2 && Settings.shake) { const s = Math.min(FX.shake, 9); G.drawImage(frame, Math.round(rnd(-s, s)), Math.round(rnd(-s, s) * 0.7)); }
    if (this.gl) {
      if (this.lost) return; const gl = this.gl, u = this.u;
      bxA.drawImage(frame, 0, 0, bloomA.width, bloomA.height); bxB.drawImage(bloomA, 0, 0, bloomB.width, bloomB.height);
      gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame);
      gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bloomB);
      gl.uniform2f(u.res, screenEl.width, screenEl.height); gl.uniform1f(u.t, T % 997); gl.uniform1f(u.crt, this.crt()); Hi.upload(gl, u); gl.uniform1f(u.glitch, g); gl.uniform1f(u.ab, FX.ab); gl.uniform1f(u.invert, FX.invert); gl.uniform1f(u.roll, FX.roll); gl.uniform1f(u.bk, FX.bloom); gl.uniform1f(u.sat, FX.sat); gl.uniform2f(u.R, W, H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      const c = this.flat, w = c.canvas.width, h = c.canvas.height, k = w / W; c.imageSmoothingEnabled = false; c.drawImage(frame, 0, 0, w, h); if (Hi.on) { c.imageSmoothingEnabled = true; c.drawImage(Hi.cv, 0, 0, w, h); c.imageSmoothingEnabled = false; }
      if (g > 0.02) for (let i = 0; i < 10 * g; i++) { const y = irnd(0, H - 8), hh = irnd(2, 14); c.drawImage(frame, 0, y, W, hh, rnd(-40, 40) * g * k, y * k, w, hh * k); }
      if (this.crt() > 0.5 && k >= 2) { c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < H; y++) c.fillRect(0, Math.floor((y + 0.66) * k), w, Math.max(1, Math.floor(k / 3))); }
    }
  }
};
