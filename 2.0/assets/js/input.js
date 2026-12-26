/* input: keyboard (layout independent), mouse, touch, gamepad */
'use strict';
const BIND = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  run: ['ShiftLeft', 'ShiftRight'], hop: ['Space'], act: ['KeyE', 'Enter', 'NumpadEnter'], ok: ['KeyE', 'Enter', 'NumpadEnter', 'Space'],
  jump: ['ArrowUp', 'KeyW', 'Space'], duck: ['ArrowDown', 'KeyS'], pause: ['Escape', 'KeyP'], bag: ['KeyQ', 'Tab', 'KeyI'], mute: ['KeyM'],
  restart: ['KeyR'], undo: ['KeyZ', 'KeyU'], help: ['KeyH']
};
const GAMEKEYS = new Set(Object.values(BIND).flat());
const Mouse = { x: -99, y: -99, hit: false, down: false, moved: false, wheel: 0 };
const Input = {
  held: new Set(), fresh: new Set(), any: false, touch: false,
  down(a) { return BIND[a].some(k => this.held.has(k)); },
  hit(a) { return BIND[a].some(k => this.fresh.has(k)); },
  eat() { this.fresh.clear(); this.any = false; Mouse.hit = false; Mouse.moved = false; Mouse.wheel = 0; },
  press(c) { if (!this.held.has(c)) { this.fresh.add(c); this.any = true; } this.held.add(c); },
  release(c) { this.held.delete(c); },
  clear() { this.held.clear(); this.fresh.clear(); Mouse.down = false; }
};
/* standard gamepad layout mapped onto the same keys */
const Pad = {
  was: {}, map: { 0: 'KeyE', 1: 'Space', 2: 'ShiftLeft', 3: 'KeyQ', 5: 'ShiftLeft', 8: 'KeyQ', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' },
  poll() {
    if (!navigator.getGamepads) return; let p = null; try { p = [...navigator.getGamepads()].find(Boolean); } catch (e) { return; } if (!p) return;
    const now = {}; for (const i in this.map) if (p.buttons[i] && p.buttons[i].pressed) now[this.map[i]] = 1;
    const [ax = 0, ay = 0] = p.axes; if (ax < -0.4) now.ArrowLeft = 1; if (ax > 0.4) now.ArrowRight = 1; if (ay < -0.4) now.ArrowUp = 1; if (ay > 0.4) now.ArrowDown = 1;
    for (const k in now) if (!this.was[k]) { Input.press(k); Sound.unlock(); } for (const k in this.was) if (!now[k]) Input.release(k); this.was = now;
  }
};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (GAMEKEYS.has(e.code)) e.preventDefault(); Sound.unlock(); if (e.repeat) return; Input.press(e.code); if (typeof Secrets !== 'undefined') Secrets.key(e.code);
});
addEventListener('keyup', e => Input.release(e.code));
addEventListener('blur', () => { Input.clear(); Game.onBlur(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { Input.clear(); Game.onBlur(); } });
function mouseAt(e) { const el = Post.el(), r = el.getBoundingClientRect(); let u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; if (Post.gl && Post.crt()) [u, v] = Post.curve(u, v); Mouse.x = u * W; Mouse.y = v * H; Mouse.moved = true; }
function showTouch() { if (!Input.touch) { Input.touch = true; document.body.classList.add('touch'); Post.resize(); } }
/* On itch.io the game runs in an iframe, and keys only reach a frame that has focus. Clicking gives it focus by itself, as long as nobody
   calls preventDefault() on the canvas pointerdown. This also asks for it on load, on the touch buttons, and when the page goes fullscreen.
   Opened directly (GitHub Pages) it does nothing. */
const embedded = window.parent !== window;
function takeFocus() { if (embedded && !document.hasFocus()) window.focus(); }
function fullscreenFocus() { if ((window.matchMedia && matchMedia('(display-mode: fullscreen)').matches) || (innerWidth >= screen.width - 2 && innerHeight >= screen.height - 2)) takeFocus(); }
function bindPointer() {
  takeFocus(); addEventListener('load', takeFocus); addEventListener('pointerdown', takeFocus, true); addEventListener('resize', fullscreenFocus);
  const el = Post.el();
  el.addEventListener('pointermove', mouseAt);
  el.addEventListener('pointerdown', e => { Sound.unlock(); mouseAt(e); Mouse.hit = true; Mouse.down = true; Input.any = true; if (e.pointerType === 'touch') showTouch(); });
  addEventListener('pointerup', () => { Mouse.down = false; }); addEventListener('pointercancel', () => { Mouse.down = false; });
  el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('wheel', e => { e.preventDefault(); Mouse.wheel += Math.sign(e.deltaY); }, { passive: false });
  document.querySelectorAll('[data-key]').forEach(b => {
    const c = b.dataset.key, off = e => { e.preventDefault(); if (b.dataset.latch) return; b.classList.remove('on'); Input.release(c); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); if (b.dataset.latch) { const on = b.classList.toggle('on'); on ? Input.press(c) : Input.release(c); return; } b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) {} Input.press(c); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off)); b.addEventListener('contextmenu', e => e.preventDefault());
  });
  ['pointerup', 'touchend', 'click'].forEach(n => addEventListener(n, () => Sound.unlock(), { passive: true }));
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) showTouch();
}
