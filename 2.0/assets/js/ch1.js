/* chapter one: The Repairman. Monday 12 October 2009.
   A man comes to fix some televisions. Somebody has already cut his pancakes up. */
'use strict';
const CH1 = {}, EXAM = {};
/* the same thing, looked at more than once */
const nth = (k, L) => { const n = Tale.said[k] || 0; Tale.said[k] = n + 1; return L[Math.min(n, L.length - 1)]; };
const linked = id => Tale.links.includes(id), late = () => Tale.at === 'late';

/* ---------- what he writes down ---------- */
Object.assign(FACTS, {
  order: { t: 'The work order asks for me by name. Why me?', src: 'Before I got here' },
  poster: { t: 'Poster: the old signal ends Saturday. My sheet: it doesn\'t.', src: 'Notice board' },
  eleven: { t: 'Last guest at the motel: eleven days ago. He was lost.', src: 'Nora\'s guest book' },
  four: { t: 'Somebody goes in room four every day. Nobody\'s staying in room four.', src: 'The key board' },
  tags: { t: 'Everything in the Lost and Found window was lost in 1989.', src: 'Lost and Found' },
  clock: { t: 'The town clock says 11:46. It wasn\'t.', src: 'The square, Monday night' },
  nofix: { t: 'I told Pike the clock\'s stopped. He didn\'t look round to check.', src: 'The diner' },
  eggs: { t: 'I ordered eggs. Dot brought me pancakes, cut into squares.', src: 'The diner' },
  squares: { t: 'Only Mum ever cut my pancakes into squares.', src: 'Me' },
  typing: { t: 'Dot does the council\'s typing.', src: 'Dot' },
  gap: { t: 'There\'s a photo missing off the diner wall. Not for long.', src: 'The diner' },
  umbrella: { t: 'Otto\'s umbrella has a kid\'s name on it. R. Vance, Class 4.', src: 'Otto' },
  tune: { t: 'A children\'s tune came through on my set. Eight notes, twice.', src: 'Room six' },
  photo: { t: 'Mum wrote "Summer fair, 1989" on the back of my photo.', src: 'My bag' },
  poster90: { t: 'The banner behind me in the photo says 1990.', src: 'My bag' },
  hill: { t: '3 a.m. Every house on the hill, flickering. All in time.', src: 'Outside room six' }
});
LINKS.push(
  { id: 'clock', a: 'clock', b: 'nofix', say: 'They all know it\'s stopped. They\'ve just agreed not to mention it.' },
  { id: 'squares', a: 'eggs', b: 'squares', say: 'Dot did it before I said a word. So who told her?' },
  { id: 'name', a: 'order', b: 'typing', say: 'Then Dot typed my name. And somebody had to give it to her.' },
  { id: 'tune', a: 'tune', b: 'hill', say: 'You only get that if every set\'s on the same channel. At three in the morning.' },
  { id: 'photo', a: 'photo', b: 'poster90', say: 'Mum got the year wrong. Mum never got anything wrong.' }
);
Object.assign(WHO, {
  nora: () => did('nora_four') ? 'Runs the motel. Counts everything. Went quiet when I asked about room four.' : 'Runs the motel. Took a long time to find a key that was right in front of her.',
  dot: () => linked('squares') ? 'Runs the diner, the post and the council\'s typing. Knew about the squares.' : 'Runs the diner. And the post. And the council\'s typing.',
  otis: () => 'Eats at the counter. Leaves at five to nine, exactly.',
  otto: () => did('umbrella') ? 'Sold me a child\'s umbrella for four pounds.' : 'Tried to sell me a child\'s umbrella.',
  pike: () => 'The constable. Very keen to know when I\'ll be finished.',
  alder: () => did('alder_tick') ? 'Retired teacher. No television. Does the crossword like it owes her money.' : 'Does the crossword with Pike. Against Pike.',
  joey: () => 'Works at the arcade. One of their machines is broken.'
});
const icon = f => g => { g.save(); g.scale(2, 2); f(g); g.restore(); };
Object.assign(BAG, {
  toolbox: { name: 'Toolbox', d: 'Screwdrivers, side cutters, solder, spare parts. "T.W." scratched in the lid. It was Dad\'s.', draw: icon(g => g.drawImage(EWP.toolbox(), -14, -10)) },
  meter: { name: 'Signal meter', d: 'Finds a signal, or finds where one stops. The little screen on the back shows whatever\'s on air.', draw: icon(g => { R(g, -9, -14, 18, 27, '#e8b040'); R(g, -9, -14, 18, 2, '#ffd98a'); R(g, -7, -11, 14, 9, '#1c2430'); R(g, -6, -10, 12, 7, '#2f4a48'); limb(g, [[0, -4], [4, -9]], 1, '#ffe0a0'); ell(g, 0, 5, 4, 4, '#2a2030'); R(g, -1, 2, 2, 4, '#e8dcc8'); limb(g, [[-5, 13], [-12, 18]], 1, '#ff8a3c'); limb(g, [[5, 13], [12, 18]], 1, '#1a1426'); }) },
  order: { name: 'Work order', d: 'From Evenwater Town Council. Two pages, one staple.', open: () => Game.push(new Paper('order')), draw: icon(g => { R(g, -10, -14, 20, 27, '#f4ecd8'); for (let i = 0; i < 7; i++) R(g, -7, -9 + i * 3, 12 - (i % 3) * 2, 1, '#8a7a80'); R(g, -9, -13, 3, 1, '#8a8f98'); }) },
  list: { name: 'Dot\'s list', d: 'Every household with a television, in walking order. She\'s drawn a little hill.', open: () => Game.push(new Paper('list')), draw: icon(g => { R(g, -10, -14, 20, 27, '#d8ecea'); for (let i = 0; i < 8; i++) R(g, -7, -10 + i * 3, 10 - (i % 2) * 3, 1, '#4a6a78'); }) },
  key: { name: 'Key to room six', d: 'Heavy brass tag. Somebody\'s polished it recently.', draw: icon(g => { ell(g, -4, -3, 6, 6, '#e8b850'); ell(g, -4, -3, 2, 2, '#efe4cc'); R(g, 1, -4, 12, 3, '#e8b850'); R(g, 9, -1, 2, 4, '#e8b850'); R(g, 12, -1, 1, 3, '#e8b850'); }) },
  photo: { name: 'Photo of me and Mum', d: 'At a fair. I\'m seven. I don\'t remember it.', open: () => Game.push(new Paper('photo')), draw: g => { R(g, -44, -34, 88, 66, '#f4ead4'); g.drawImage(fairPhoto(), 0, 0, 120, 82, -40, -30, 80, 55); } },
  token: { name: 'Arcade token', d: '"GOOD FOR ONE MORE." It\'s been in my coat as long as I\'ve had a coat.', draw: icon(g => { ell(g, 0, 0, 13, 13, '#8a6428'); ell(g, 0, 0, 12, 12, '#e0b050'); ell(g, 0, 0, 10, 10, '#c89438'); ell(g, 0, 0, 9, 9, '#e0b050'); tiny(g, 'GOOD', 0, -6, '#7a5420', { align: 'c' }); tiny(g, 'FOR', 0, 0, '#7a5420', { align: 'c' }); }) },
  umbrella: { name: 'Yellow umbrella', d: 'Child\'s size. The tag says R. VANCE, CLASS 4.', draw: icon(g => { for (let i = 0; i < 9; i++) R(g, -14 + i * 0.8 - (i < 4 ? 0 : 0), 0 - i * 1.3, 28 - i * 1.6, 2, i % 3 ? '#ffd040' : '#e8b020'); R(g, 0, 1, 1, 14, '#8a5a3a'); R(g, -3, 14, 4, 1, '#8a5a3a'); R(g, 6, 3, 8, 5, '#f4ead4'); }) }
});
/* the photograph. Look behind him */
let _fair; function fairPhoto() {
  return _fair || (_fair = make(120, 82, g => {
    for (let y = 0; y < 82; y++) R(g, 0, y, 120, 1, mix('#a8c8d0', '#e8d8b0', Math.min(1, y / 44))); for (let i = 0; i < 9; i++) { R(g, i * 14, 6 + Math.sin(i) * 2 + (i % 2), 8, 6, ['#e89ab0', '#8ac8c0', '#f0c878'][i % 3]); } limb(g, [[0, 5], [60, 9], [120, 4]], 1, '#8a7a78');
    // the big wheel, the stall and the banner
    g.strokeStyle = '#b89a98'; g.lineWidth = 1; for (const r of [17, 13]) { g.beginPath(); g.arc(94, 32, r, 0, TAU); g.stroke(); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; limb(g, [[94, 32], [94 + Math.cos(a) * 17, 32 + Math.sin(a) * 17]], 1, '#b89a98'); R(g, 92 + Math.cos(a) * 17, 31 + Math.sin(a) * 17, 4, 4, ['#d88aa0', '#7ab8b0'][i % 2]); }
    R(g, 0, 52, 120, 30, '#a8b078'); for (let i = 0; i < 90; i++) R(g, hash2(i, 1) * 120, 52 + hash2(i, 2) * 30, 2, 1, i % 2 ? '#98a068' : '#b8c088'); R(g, 4, 26, 46, 30, '#c8a078'); for (let i = 0; i < 6; i++) R(g, 2 + i * 8.4, 20, 8, 8, i % 2 ? '#f4ead8' : '#d87a90'); R(g, 5, 34, 44, 9, '#6a4a48'); R(g, 4, 13, 76, 10, '#f8f0dc'); R(g, 4, 13, 76, 1, '#d8ccb0'); tiny(g, 'SUMMER', 7, 16, '#8a4a68'); tiny(g, '1990', 60, 16, '#8a4a68');
    // Eli, seven, and somebody's arm
    ell(g, 66, 79, 13, 3, '#8a9060'); R(g, 60, 63, 6, 16, '#5a6a8a'); R(g, 67, 63, 6, 16, '#5a6a8a'); R(g, 59, 78, 7, 3, '#7a4a38'); R(g, 67, 78, 7, 3, '#7a4a38'); R(g, 57, 44, 19, 21, '#4f8f5a'); for (let i = 0; i < 6; i++) { R(g, 57 + i * 3 + (i % 2), 51 + (i % 2) * 2, 3, 2, '#f0a040'); R(g, 57 + i * 3 + (i % 2), 57 + (i % 2) * 2, 3, 2, '#f4e4c0'); } R(g, 53, 46, 5, 14, '#4f8f5a'); R(g, 75, 46, 5, 9, '#4f8f5a'); R(g, 53, 59, 4, 4, '#e8bc98'); R(g, 77, 53, 4, 4, '#e8bc98'); ell(g, 81, 46, 6, 6, '#f0b8cc'); ell(g, 79, 43, 4, 4, '#f8d0dc'); R(g, 79, 50, 1, 8, '#e8dcc0');
    ell(g, 66, 34, 10, 11, '#e8bc98'); ell(g, 66, 28, 11, 7, '#6a4438'); R(g, 55, 28, 4, 9, '#6a4438'); R(g, 73, 28, 4, 8, '#6a4438'); R(g, 60, 34, 2, 3, '#2a1a20'); R(g, 69, 34, 2, 3, '#2a1a20'); R(g, 63, 41, 6, 1, '#a86a5a'); R(g, 57, 47, 5, 4, '#f4f0e8'); // a bandaged hand on the shoulder side
    R(g, 40, 24, 15, 58, '#6a8a68'); R(g, 38, 26, 5, 34, '#5a7a58'); ell(g, 47, 16, 8, 10, '#e4b894'); ell(g, 45, 11, 9, 7, '#4a2e34'); R(g, 37, 10, 6, 22, '#4a2e34'); R(g, 50, 16, 2, 2, '#2a1a20'); R(g, 48, 22, 5, 1, '#a86a5a'); R(g, 53, 44, 9, 4, '#6a8a68'); R(g, 60, 44, 5, 4, '#e4b894'); R(g, 53, 59, 5, 5, '#fbf7ee'); R(g, 53, 61, 5, 1, '#d8d0c0');
    g.globalAlpha = 0.22; R(g, 0, 0, 120, 82, '#d8a058'); g.globalAlpha = 0.1; for (let i = 0; i < 200; i++) R(g, hash2(i, 9) * 120, hash2(i, 8) * 82, 1, 1, i % 2 ? '#ffffff' : '#5a3a28'); g.globalAlpha = 1;
  }));
}
/* something held up to the light: a sheet of paper, or a photograph */
class Paper {
  get full() { return true; }
  constructor(k, done) { this.k = k; this.t = 0; this.back = false; this.done = done; Sound.play('paper'); if (k === 'order') learn('order'); }
  close() { Sound.play('paper'); Game.pop(); if (this.done) this.done(); }
  update(dt) { this.t += dt; if (this.t < 0.25) return; if (this.k === 'photo' && (Input.hit('left') || Input.hit('right') || (Input.hit('act') || Mouse.hit) && !this.back)) { this.back = !this.back; Sound.play('paper'); this.t = 0.26; if (this.back) learn('photo'); else learn('poster90'); this.seen = 1; return; } if (Input.hit('ok') || Input.hit('pause') || Input.hit('bag') || Mouse.hit) this.close(); }
  draw(g) {
    dimmer(g, 0.88); const e = ease(Math.min(1, this.t * 4)), oy = Math.round((1 - e) * 40), ink = '#3a2c4a', y0 = 24 + oy;
    if (this.k === 'photo') { const x = 88, y = 26 + oy; R(g, x - 12, y - 10, 328, 200, '#0c0614'); R(g, x - 14, y - 12, 328, 200, '#f6eeda'); if (!this.back) { g.drawImage(fairPhoto(), 0, 0, 120, 82, x, y, 300, 164); if (this.seen) { g.globalAlpha = 0.5 + Math.sin(T * 4) * 0.3; R(g, x + 18, y + 47, 134, 1, '#c8508a'); g.globalAlpha = 1; } } else { R(g, x, y, 300, 164, '#e8dcc0'); for (let i = 0; i < 40; i++) R(g, x + hash2(i, 3) * 296, y + hash2(i, 4) * 160, 3, 1, '#ddd0b2'); caps.draw(g, 'Summer fair, 1989', x + 150, y + 56, '#4a5a8a', { align: 'c' }); text(g, 'Eli, 7. First day out.', x + 150, y + 88, '#4a5a8a', { align: 'c' }); } text(g, this.back ? 'Her handwriting.' : this.seen ? '' : '', W / 2, 232, C.dim, { align: 'c' }); text(g, this.back ? (Input.touch ? 'TAP: put it away' : 'E  Put it away      \u25c0 \u25b6  Turn it over') : (Input.touch ? 'TAP: turn it over' : 'E  Turn it over'), W / 2, 246, C.amber, { align: 'c' }); return; }
    const x = 108, w = 264; R(g, x + 3, y0 + 3, w, 212, '#0c0614'); R(g, x, y0, w, 212, this.k === 'order' ? '#f4ecd8' : '#dcecea'); R(g, x, y0, w, 1, '#ffffff');
    if (this.k === 'order') { R(g, x + 8, y0 + 7, 12, 2, '#9aa0a8'); caps.draw(g, 'Evenwater Town Council', x + w / 2, y0 + 14, '#4a4a6a', { align: 'c' }); R(g, x + 20, y0 + 36, w - 40, 1, '#8a8a9a'); const L = [['WORK ORDER', '#a8663a'], ['Contractor: Mr. E. Marsh (requested by name)', ink], ['', ink], ['Monday to Friday: visit every household. Check', ink], ['every television. All sets to be left ON.', ink], ['', ink], ['Saturday 17 October: attend the transmitter.', ink], ['EXTEND the service past midnight.', ink], ['', ink], ['Room and meals provided. Paid on completion.', ink]]; L.forEach(([s, c], i) => text(g, s, x + 20, y0 + 46 + i * 13, c)); text(g, 'Page 1 of 2', x + w - 20, y0 + 192, '#8a7a80', { align: 'r' }); }
    else { caps.draw(g, 'Households', x + 20, y0 + 10, '#2a6a70'); const L = [['PIKE, L.', 'One set. Loud.'], ['ALDER, Miss', 'None. Tick the box.'], ['OTIS', 'By the lake. Knock twice.'], ['CLINIC', 'Waiting room. Be kind.'], ['ARCADE', 'Flat upstairs. Ask Ruben.'], ['LOST & FOUND', 'Eleven sets. Good luck.'], ['HILL ROAD, 1 to 40', 'Start at the bottom.'], ['ME', 'Leave mine till last.']]; L.forEach(([a, b], i) => { R(g, x + 20, y0 + 39 + i * 18, 8, 8, '#2a6a70'); R(g, x + 21, y0 + 40 + i * 18, 6, 6, '#dcecea'); text(g, a, x + 36, y0 + 39 + i * 18, ink); text(g, b, x + w - 16, y0 + 39 + i * 18, '#5a7a88', { align: 'r' }); }); text(g, 'Leave them on when you\'re done, love. D.', x + 20, y0 + 192, '#2a6a70'); }
    text(g, Input.touch ? 'TAP: put it away' : 'E  Put it away', W / 2, 250, C.amber, { align: 'c' });
  }
}

/* ---------- things to look at ---------- */
Object.assign(EXAM, {
  shop: () => { const s = nth('shop', ['> Lost and Found. Umbrellas, mostly. One roller skate. A lunch box with a dinosaur on it.', '> Every label\'s written by hand. Every label says 1989.', '> You\'d think somebody would\'ve come back for the lunch box.']); if (Tale.said.shop === 2) learn('tags'); return s; },
  arcade: () => nth('arcade', ['> Shut. Nobody\'s told the machines.', '> Six of them are lit up. The one on the end\'s dark.', '> There\'s a mop leaning on the dark one. It\'s dusty. The mop, I mean.', '> The high scores have come up. Six names. The seventh line\'s empty, and it\'s flashing.', '> Just the machines now.'].map((s, i) => i === 3 ? (Tale.said.arcade === 4 && found('names'), s) : s)),
  room: n => n === 6 ? '> Six. I\'ll need a key.' : { 4: nth('r4', ['> Room four. Curtain\'s closed. Somebody\'s swept the step.', '> It\'s the only step that\'s been swept.']), 5: '> Five. Dark.', 7: '> Seven. There\'s one flip-flop outside. Just the one.', 8: '> Eight. The number\'s fallen off and somebody\'s drawn it back on.' }[n],
  ice: () => { const s = nth('ice', ['> It sounds like somebody dropping cutlery down a well.', '> No ice. Plenty of noise.', '> I was told not to do this.', '> One ice cube. There\'s a ten pence piece in the middle of it. It says 1989.', '> It\'s stopped. It looks pleased with itself.']); if (Tale.said.ice === 4) found('ice'); return s; },
  flip: () => { found('flip'); return nth('flip', ['> A flip-flop. Just the one. Left foot.\neli: You all right?\n> It\'s October. It\'s not all right.', '> Still on its own.']); },
  sign: () => nth('sign', ['> There\'s a NO next to VACANCY. The glass is spotless. I don\'t think it\'s ever been on.', '> The neon\'s nice, though. Somebody looks after it.']),
  van: () => nth('van', [did('checkedIn') ? '> It\'s warm, it\'s dry, and it smells of solder. No. I\'ve got a room.' : '> Nine hours in that. I can still feel the road.', '> MARSH TV REPAIRS. I should get a new sign. There\'s not going to be much TV left to repair.']),
  low: () => nth('low', ['> It\'s flat and dark down there, all the way to the river. No lights at all.', '> There\'s a big square of concrete with nothing on it. That\'s a strange thing to build.']),
  lid: () => nth('lid', ['> An old iron lid. A "C", then it\'s worn away, then "OW". And "M.W." underneath.', 'eli: Somebody\'s cow.']),
  bench: () => nth('bench', ['> There\'s a plaque. "For anyone waiting." It doesn\'t say what for.', '> It faces the river. You\'d think it\'d face the shops.']),
  cat: () => nth('cat', ['> It\'s watching the hill.\neli: Anything good on?', '> It still hasn\'t looked round.']),
  sofa: () => nth('sofa', ['> There\'s a dip at one end. Somebody sits here a lot, and always on the same side.', '> The other end\'s good as new.']),
  lobbyTV: () => nth('ltv', ['> Unplugged. The plug\'s been taped to the back, so nobody can be helpful.']),
  guestbook: () => { learn('eleven'); return did('checkedIn') ? '> Two names in October. One of them\'s mine.' : '> The last guest signed it eleven days ago. He\'s drawn a little map next to his name, with a question mark.'; },
  tape: () => nth('tape', ['> There\'s a videotape wedged between the phone books. "GIRLS ON TV", in biro.\nnora/worried: That\'s just an old one.', '> She\'s pushed it further in.']),
  notice: () => nth('notice', ['> "Guests are kindly asked: no television on Saturday nights. Thank you. Sorry. N."']),
  lakePic: () => nth('lake', ['> The lake, on a sunny day. It\'s got a very straight edge, for a lake.']),
  keys: () => { const s = nth('keys', ['> Twelve hooks. There\'s dust on all of them except number four.']); learn('four'); return s; },
  bell: () => nth('bell', ['nora: I\'m right here.', 'nora/annoyed: Still here.', '> I think that\'s enough bell.']),
  bath: () => nth('bath', ['> A bath, a mirror, and a very small soap.', '> I look like I\'ve been driving for nine hours. So that\'s accurate.']),
  drawer: () => nth('drawer', ['> A biro, a phone book, and a leaflet. "Evenwater Dam: Nineteen Safe Years."', '> You\'d think they\'d wait and do it at twenty.']),
  mumBox: () => nth('mumbox', ['> Mum\'s box. She taped it up herself, all six sides. She never used one bit of tape if she could use nine.', '> She died in April. It\'s been in the van since. Not tonight.']),
  tools: () => nth('tools', ['> Dad\'s toolbox. "T.W." on the lid. It\'s about the only thing of his I\'ve got.']),
  roomPic: () => nth('rpic', ['> A painting of the dam. Somebody looked at a dam and thought: bedroom.']),
  stool: () => Tale.at === 'morning' ? '> That one\'s taken.' : nth('stool', ['> The cushion\'s worn into the shape of one particular person.', '> I\'ll take a different one.']),
  juke: () => Tale.at === 'morning' ? '> It\'s switched off. So\'s everybody.' : nth('juke', ['> Forty songs, and one of the buttons has gone white from being pressed. B7.', '> "B7: Stay Another Night." Somebody means it.']),
  photos: () => { const s = nth('photos', ['> The town, mostly. Fetes. A football team. A man holding a fish like it\'s a baby.', '> There\'s a square where the wall\'s a better colour. One\'s been taken down, and not long ago.']); if (Tale.said.photos === 2) learn('gap'); return s; },
  dinerTV: () => nth('dtv', ['> It\'s off. There\'s a stool pulled right up to it, on Dot\'s side.']),
  pie: () => nth('pie', ['> Three pies. Cherry, apple, and one that just says "pie".'])
});
EXAM.clock = w => w.run(function* () {
  if (!did('clock1')) { flag('clock1'); learn('clock'); w.look = { x: 684, y: 170 }; yield 1.1; yield* scene('> Fourteen minutes to twelve.\n> My watch says 8:52.\neli: One of us is having a bad day.'); return; }
  if (late() && !did('clock2')) { flag('clock2'); w.look = { x: 684, y: 170 }; yield 0.9; yield* scene('> Still fourteen minutes to twelve. It\'s nearly half nine.\n> There\'s moss on the hands. It\'s been like that for years.'); return; }
  yield* scene(late() ? '> 11:46.' : '> 11:46. It\'s consistent, I\'ll give it that.');
});
EXAM.board = w => w.run(function* () {
  for (;;) {
    const o = [['tort', '"LOST: tortoise"'], ['gala', '"Swimming gala"'], ['dig', '"TV is changing!"'], ['flood', '"Flood Day"']].filter(([k]) => !did('nb_' + k)), L = o.map(q => q[1]).concat('(Leave it.)');
    const k = yield* scene(o.length === 4 ? '> The town notice board. Somebody irons these.' : '> What else is there?', L, { duo: false }); if (k >= o.length) return; const q = o[k][0]; flag('nb_' + q);
    if (q === 'tort') yield* scene('> "LOST: tortoise. Answers to Geoffrey. Not fast."\n> Underneath, in the same pen: "Found him." And under that: "Lost him again."' + (did('geoffrey') ? '\n> I write: "By the railings. Heading your way. Allow a week."' : ''), null, { duo: false });
    if (q === 'gala') yield* scene('> "Swimming gala, Saturday, 2 p.m. Any questions, ask D. Reed at the pool."\n> "Please don\'t have any questions."', null, { duo: false });
    if (q === 'dig') { yield* scene('> "TV IS CHANGING! Your old signal ends for good this Saturday at midnight."\n> That\'s not what my sheet says. My sheet says keep it going.', null, { duo: false }); learn('poster'); }
    if (q === 'flood') yield* scene('> "Wednesday 14 October. Flood Day. Everything closed from noon."\n> No picture. No "come and join us". Just the time.', null, { duo: false });
    if (o.length === 1) return;
  }
});

/* ---------- where he is meant to be going ---------- */
goal = () => {
  const a = Tale.at; if (a === 'evening') return !did('checkedIn') ? 'Check in. It\'s the building with MOTEL on it.' : !did('ate') ? 'Get something to eat. Nora said Dot\'s, past the clock.' : 'Back to room six.';
  if (a === 'late') return !did('tvFixed') ? 'Back to room six. The TV in there\'s dead, and I can\'t leave a dead TV.' : !did('unpacked') ? 'Unpack. A bit.' : 'Bed.'; if (a === 'night') return did('outside') ? '' : 'Something woke me up.'; if (a === 'morning') return 'Breakfast.'; return '';
};
now = () => ({ evening: 'Monday 12 October 2009, evening', late: 'Monday 12 October 2009, nearly half nine', night: 'Tuesday, 3 a.m.', morning: 'Tuesday 13 October 2009, morning' })[Tale.at] || 'Monday 12 October 2009';

/* ---------- the street ---------- */
CH1.enterTown = w => {
  CH1.critters(w);
  if (Tale.at === 'evening' && !did('arrived')) { w.veil = 1; w.run(CH1.arrive); return; }
  if (Tale.at === 'late' && !did('walkback')) w.run(function* () { flag('walkback'); Sound.play('doorbell'); yield 1; yield* scene('> It\'s stopped raining. Everybody\'s gone in.'); w.hint = 3; w.hintKeys = [['Q', 'READ BACK MY NOTES']]; });
  if (Tale.at === 'night') w.run(CH1.hill); if (Tale.at === 'morning') w.run(CH1.dawn);
};
CH1.tickTown = (w, dt) => {
  if (Tale.at === 'late' && !did('hillsaw') && w.x < 640 && w.t > 5) { flag('hillsaw'); w.run(function* () { w.look = { x: w.x, y: 150 }; yield 1.4; yield* scene('> Lot of lights on, up there. Early town, I\'d have said.'); }); }
};
/* the van comes down the hill into all that light. The camera has been here a while already */
CH1.arrive = function* () {
  const w = this, van = w.props.find(p => p.spr === PC.ewvan); flag('arrived'); if (!Tale.bag.includes('order')) Tale.bag.push('order'); van.gone = 1; van.solid.off = true; w.ghost = true; w.x = 262; w.y = 352; w.bars = 1; w.look = { x: 1080, y: 104 }; w.camTo(9, true); w.shotTitle = 0; yield 0.6; yield* tween(2.2, t => w.veil = 1 - t); w.veil = 0; let k = 0; yield dt => { k = Math.min(1, k + dt / 10.5); const e = ease(k); w.cam.x = lerp(840, 90, e); w.cam.y = lerp(0, EWH - H, ease(clamp((k - 0.34) / 0.66, 0, 1))); w.look = { x: w.cam.x + W / 2, y: w.cam.y + H / 2 }; w.shotTitle = k; return k >= 1; };
  // headlights first
  const V = { x: -120, y: 332 }; w.extra = [{ get y() { return 332; }, draw(g, E, cx, cy) { const x = Math.round(V.x - cx), y = Math.round(332 - cy); const s = PC.ewvan; g.fillStyle = 'rgba(10,4,20,.5)'; g.fillRect(x + 2, y - 3, 74, 5); g.drawImage(s, x, y - s.height); w.cut(E, s, x, y - s.height); if (V.lit !== 0) { E.globalAlpha = 0.5; for (let i = 0; i < 46; i++) R(E, x + 75 + i * 2, y - 16 - i * 0.22, 2, 5 + i * 0.5, i % 2 ? '#ffe2a0' : '#fff0c8'); E.globalAlpha = 1; R(E, x + 72, y - 18, 5, 5, '#fffbe8'); R(E, x, y - 18, 3, 6, '#ffb05a'); } } }]; const L = w.light(0, 326, 90, '#e0a860', 0.9, () => V.lit === 0 ? 0 : 1); Sound.play('brake'); let v = 0; yield dt => { v += dt; const u = Math.min(1, v / 3.2); V.x = lerp(-120, 262, 1 - Math.pow(1 - u, 2.4)); L.x = V.x + 120; return u >= 1; }; Sound.play('engineoff'); yield 0.9; V.lit = 0; yield 0.8; w.extra = null; van.gone = 0; van.solid.off = false; Sound.play('cardoor'); w.x = 306; w.y = 342; w.dir = 'down'; w.ghost = false; yield 0.9; w.look = { x: 306, y: 320 }; w.zc = { x: 306, y: 326 }; w.zoomTo = 1.6; w.act2 = 'scratch'; yield 1.4; w.act2 = null; w.dir = 'left'; yield 0.7; w.dir = 'right'; yield 0.8; w.dir = 'up'; yield 0.6; yield* scene('> Nine hours. Four hundred roundabouts. One sandwich.\neli: This\'ll do.'); w.zoomTo = 1; yield* tween(0.7, t => w.bars = 1 - t); w.bars = 0; w.shotTitle = null; w.card = { t: 0, a: 'Monday 12 October 2009', b: 'Ten to nine. Raining.' }; w.hint = 11;
};
CH1.overTown = (w, g) => { };
/* sit on the bench and let the town get on with it */
CH1.bench = w => w.run(function* () {
  yield* scene(EXAM.bench(), null, { duo: false }); if (Tale.at === 'morning') return; yield* w.glide(w, 709, 409, 50); w.x = 709; w.y = 405; w.dir = 'down'; w.sit = true; w.z = 5; yield* tween(1.2, t => w.bars = t); let t = 0, st = 0, ev = 0; w.look = { x: 709, y: 340 };
  yield dt => { t += dt; if (t > 1.5 && (Input.any || Mouse.hit)) return true; if (Tale.at === 'late' && t > 14 && !did('benchlight')) { if (!ev) { ev = 1; w.look = { x: 830, y: 400 }; } if (t > 17 && ev === 1) { ev = 2; w.lowLight = 0.01; } if (ev === 2) { w.lowLight = t < 20 ? Math.min(1, w.lowLight + dt * 0.7) : 0; if (t > 20) { ev = 3; Sound.play('off'); } } if (t > 23) { st = 1; return true; } } return t > 60; }; w.sit = false; w.z = 0; w.y = 412; w.look = null; w.lowLight = 0; yield* tween(0.6, t2 => w.bars = 1 - t2); w.bars = 0; w.y = 398; if (st) { flag('benchlight'); found('bench'); yield* scene('> There was a light down there. On the concrete.\n> There isn\'t now.', null, { duo: false }); }
});
/* 3 a.m. Nobody moves. Everybody's in. */
CH1.hill = function* () {
  const w = this; w.lock = true; w.dir = 'down'; w.bars = 0; yield 0.9; yield* tween(0.8, t => w.bars = t); yield* w.glide(w, w.x, 324, 30); w.dir = 'down'; yield 1.1; w.dir = 'left'; yield 0.8; w.zc = { x: w.x, y: 304 }; w.zoomTo = 1.7; w.dir = 'up'; yield 1.8;
  // he looks up, so you do
  w.zoomK = 0.8; w.zoomTo = 1; w.look = { x: 330, y: 205 }; yield 1.6; w.look = { x: 470, y: 128 }; yield 2.6; Sound.play('kidsfar'); w.look = { x: 650, y: 122 }; yield 3.4; learn('hill'); yield 0.6; yield* cine('hill', SCENES.hill.make());
  w.dark = true; Sound.ambience(''); w.look = { x: 470, y: 128 }; w.camTo(9, true); yield 3; w.look = { x: 330, y: 200 }; yield 3.2; w.dir = 'down'; yield 1.4; w.look = { x: 257, y: 236 }; w.zc = { x: 257, y: 268 }; w.zoomK = 0.6; w.zoomTo = 2.1; yield 4.6; Sound.play('tvoff'); w.veil = 1; flag('outside'); yield 1.8; Tale.at = 'morning'; Tale.f.roomTV = 0; Tale.f.lampOff = 0; goPlace('ew_town', { x: 257, y: BASE + 12, dir: 'down' });
};
CH1.dawn = function* () {
  const w = this; if (did('dawn')) return; flag('dawn'); w.veil = 1; yield 1.2; w.card = { t: 0, a: 'Tuesday 13 October 2009', b: 'Morning.' }; yield* tween(1.6, t => w.veil = 1 - t); w.veil = 0; yield 1.4; yield* scene('> I slept. I think I slept.\n> Breakfast\'s from six.'); w.hint = 4; w.hintKeys = [['Q', 'READ BACK MY NOTES']];
};

/* ---------- the motel ---------- */
CH1.enterMotel = w => { if (Tale.at === 'late' && !w.who('nora') && !did('noraNote')) { flag('noraNote'); w.run(function* () { yield 0.6; yield* scene('> "Back in five." The ink\'s faded.'); }); } w.gate = null; if (!did('checkedIn')) w.gate = () => { w.look1('> I should check in first. I\'ve got as far as the mat.'); return false; };  };
CH1.talkNora = w => {
  const n = w.who('nora'); if (did('checkedIn')) return w.run(CH1.noraMore); Life.S.nora.lock = 1;
  w.run(function* () {
    flag('met_nora'); yield* Life.fetch(w, 'nora', 236, 112, 60, 'down'); w.dir = 'up';
    let k = yield* scene('nora: If it\'s about the ice machine, I know.\neli: It\'s about a room.\nnora/happy: Oh! Sorry. It\'s nearly always the ice machine.', ['It should be under Marsh.', 'Do you not get many people?', HUSH]);
    if (k === 1) { yield* scene('nora: We get loads.\n> She looks at the guest book. She turns it slightly, so I can\'t see it.\nnora/happy: We get you.\neli/happy: It should be under Marsh.'); trust('nora', 1); } if (k === 2) yield* scene('nora: ...It\'ll be under Marsh, then. You\'re the only one it could be.');
    yield* scene('nora: Marsh. Council\'s paying, so I\'ve given you the good one.\neli: What\'s good about it?\nnora: The door shuts.');
    k = yield* scene('nora: Sign there for me?\n> The last guest signed eleven days ago.', ['Eleven days?', '(Sign it.)']); learn('eleven'); if (k === 0) yield* scene('nora: He was lost.\neli: Did he find where he was going?\nnora: He left. So I hope so.');
    Sound.play('scribble'); yield 0.6; yield* scene('nora: That\'s everything. I\'ll just get your...\n> She\'s stopped. She\'s looking at my toolbox.');
    yield 0.5; k = yield* scene('nora/worried: "T.W."', ['It was my dad\'s.', 'It\'s just a toolbox.', HUSH]);
    if (k === 0) { yield* scene('eli: It was my dad\'s.\nnora/worried: Does he not want it back?\neli/sad: No.\nnora/sad: No. Sorry.'); flag('toldDad'); trust('nora', 1); } if (k === 1) yield* scene('nora/neutral: Course it is.'); if (k === 2) yield* scene('nora: Nice old box, that\'s all.');
    n.noface = true; n.dir = 'right'; n.x = 250; yield 0.4; n.dir = 'up'; yield 2.2; Sound.play('tinkle'); yield 1.4; yield* scene('> There are twelve keys on that board. She\'s been looking at them for quite a while.'); yield 0.8; n.dir = 'down'; n.x = 236; n.noface = false; flag('key'); flag('checkedIn'); if (!Tale.bag.includes('key')) Tale.bag.push('key'); Sound.play('coins');
    yield* scene('nora: Six. Past the ice machine. Don\'t use the ice machine.\nnora: The telly in there\'s dead, I\'m afraid. I\'d say I\'ll get a man in.\neli/happy: I\'m the man.\nnora/happy: You\'re the man.'); w.gate = null; Life.S.nora.lock = 0; Life.S.nora.i = 11; Life.S.nora.t = 0; yield* CH1.noraMore.call(w);
  });
};
CH1.noraMore = function* () {
  const w = this, Q = [
    ['food', 'Is there anywhere to eat?', 'nora: Dot\'s. Turn right, past the clock, look for the only place with lights on.\nnora: Don\'t bother ordering. She\'ll have decided.'],
    ['work', 'Do you know why they want every telly checked?', 'nora: They\'re switching something off. There was a leaflet.\neli: My sheet says I\'m keeping it going.\nnora/worried: Oh. Well. Somebody\'ll know.'],
    ['sat', 'What\'s the notice about Saturdays?', 'nora/neutral: I like a quiet Saturday.\neli: It\'s quiet now.\nnora: It\'s Monday.', () => Tale.said.notice],
    ['tape', 'What\'s "Girls on TV"?', 'nora/sad: My sisters. They were on once. For about an hour.\neli: Were they any good?\nnora/happy: They were terrible.\n> She\'s still smiling when she looks back at the desk. It takes a while to go.', () => Tale.said.tape],
    ['four', 'Is somebody in room four?', 'nora/neutral: No.\n> She says it very quickly.\nnora: It\'s got damp.', () => Tale.said.keys]
  ]; let firstT = !did('noraHub'); flag('noraHub');
  for (;;) { const L = Q.filter(q => !did('nora_' + q[0]) && (!q[3] || q[3]())); if (!L.length) { yield* scene(did('nora_bye') ? 'nora: Night, Mr. Marsh.' : 'nora: You want extra towels?\neli: I\'m all right for towels.\nnora: Everyone says that.'); flag('nora_bye'); return; }
    const k = yield* scene(firstT ? 'nora: Anything else, just ring the bell. I\'ll be stood right behind it.' : 'nora: Was there something else?', L.map(q => q[1]).concat(firstT ? '(Take the key.)' : 'No, that\'s it. Goodnight.')); firstT = false; if (k >= L.length) { yield* scene('nora: Night, Mr. Marsh.'); return; } flag('nora_' + L[k][0]); if (L[k][0] === 'tape') trust('nora', 1); yield* scene(L[k][2]); }
};

/* ---------- Dot's ---------- */
CH1.fillDiner = w => {
  const m = Tale.at === 'morning'; w.babbleT = 1;
  if (!m) w.zone(190, 158, 20, 14, { label: 'Sit at the counter', dot: [198, 150], when: () => !did('ate'), act: () => CH1.dinner(w) });
};
CH1.enterDiner = w => {
  if (Tale.at === 'morning') return CH1.breakfast(w); w.gate = null; if (!did('ate')) w.gate = () => { w.look1('> I\'m not leaving till I\'ve eaten something hot.'); return false; }; else if (!did('ottoDone')) w.gate = () => { CH1.talkOtto(w, true); return false; }; else w.gate = CH1.leaveDiner;
  if (!did('diner1')) w.run(function* () { flag('diner1'); flag('met_alder'); flag('met_pike'); Sound.play('doorbell'); yield 0.8; w.look = { x: 90, y: 150 }; yield 0.9; yield* scene('alder: "It follows, reluctantly." Seven letters.\npike: Payday.\nalder/annoyed: That\'s six.\npike: Not in my house.', null, { duo: false }); w.look = null; yield 0.3; yield* scene('dot/happy: Sit anywhere you like, love. Not that one. Anywhere else.'); });
};
CH1.tickDiner = (w, dt) => {
  if (Tale.at === 'morning') { for (const f of w.folk) if (f.sit && f.id !== 'alder' && !w.quiet2) { const dx = w.x - f.x, dy = w.y - f.y; if (w.t > 0.4) f.dir = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } else if (f.id === 'dot') { f.dir = 'down'; f.noface = true; } return; }
  if (!did('ate') || Tale.at === 'late') void 0; Life.attend(w, dt, 'dot', 150, 316, 148, 182); w.babbleT -= dt; if (w.babbleT < 0) { w.babbleT = rnd(1.2, 3.4); Sound.play('babble'); }
};
CH1.leaveDiner = w => { flag('dinerShut'); if (Tale.at === 'evening') Tale.at = 'late'; return true; };
CH1.sitDown = function* (w, x) { yield* w.glide(w, x, 176, 60); w.dir = 'up'; yield 0.15; Sound.play('stoolup'); w.sit = true; w.y = 172; w.z = 6; yield 0.4; };
CH1.standUp = function* (w) { Sound.play('stoolup'); w.sit = false; w.z = 0; w.y = 182; yield 0.2; };
CH1.dinner = w => w.run(function* () {
  const dot = w.who('dot'), otis = w.who('otis'), pike = w.who('pike'); flag('met_dot'); Life.hold('dot'); Life.hold('otis'); Life.hold('pike'); yield* CH1.sitDown(w, 198); dot.noface = true; yield* Life.fetch(w, 'dot', 214, 121, 56, 'down'); w.zc = { x: 214, y: 140 }; w.zoomTo = 1.35;
  if (otis) { flag('met_otis'); yield 0.5; Sound.play('coins'); yield 0.7; otis.sit = false; otis.z = 0; otis.soft = 0; otis.y = 184; otis.dir = 'down'; Sound.play('stoolup'); yield 0.6; yield* w.glide(otis, 226, 192, 38); otis.ghost = true; yield* w.glide(otis, 226, 246, 38); Sound.play('doorbell'); Life.S.otis.gone = 1; w.folk = w.folk.filter(f => f !== otis); flag('otisGone'); yield 0.5; }
  yield* scene('eli: Was it something I said?\ndot/happy: He goes at five to nine.\neli: Every night?\ndot: You could set your watch by him. People do.');
  let k = yield* scene('dot/happy: Now then. What can I get you?', ['Eggs, please.', 'What\'s good?', 'Nora said you\'d have decided.']); if (k === 1) yield* scene('dot: Eggs.\neli: Eggs, then.'); if (k === 2) yield* scene('dot/annoyed: Did she.\neli/happy: Eggs, please.\ndot/happy: Eggs it is.'); 
  Sound.play('scribble'); yield 0.5; yield* scene('dot: You\'re the telly man.\neli: Is it that obvious?\ndot: It\'s on your van, love.'); Sound.play('paper'); if (!Tale.bag.includes('list')) Tale.bag.push('list');
  yield* scene('> She\'s put a sheet of paper in front of me. It\'s typed.\ndot/neutral: Every house with a set. I\'ve put them in order, so you\'re not up and down that hill all day.\neli/happy: You did this?\ndot/happy: I do the council\'s typing. And the post. And the pancakes.'); learn('typing');
  k = yield* scene('dot: You\'ll be busy.', ['How did the council find me?', 'The poster says it\'s all being switched off.', 'I\'ll manage.'].filter((s, i) => i !== 1 || Tale.facts.includes('poster'))); const hasP = Tale.facts.includes('poster'); if (k === 0) { yield* scene('dot/worried: You came recommended.\neli: Who by?\ndot/neutral: I\'d have to look it up.\n> She doesn\'t look it up.'); flag('askedName'); } else if (hasP && k === 1) yield* scene('dot/neutral: That\'s for everywhere else.\neli: Is this not part of everywhere?\ndot/happy: Not so you\'d notice.'); else { yield* scene('dot/happy: I bet you will.'); trust('dot', 1); }
  pike.dir = 'right'; yield* scene('pike: So it\'ll all be finished Saturday.\neli: That\'s the plan.\npike/neutral: Good.\n> He says it to his tea.'); yield 0.6; dot.dir = 'up'; yield 0.7; yield* w.glide(dot, 292, 121, 60); dot.dir = 'up'; dot.act = 'wipe'; yield 1.6; dot.act = 'tray'; dot.dir = 'left'; yield* w.glide(dot, 206, 121, 46); dot.dir = 'down'; yield 0.35; w.zoomTo = 2; w.zc = { x: 200, y: 146 }; dot.act = null; w.plate = 1; Sound.play('plate'); yield 1.5;
  yield* scene('eli: I ordered eggs.\ndot: You did.\n> Pancakes. Cut into squares.'); learn('eggs'); yield 0.5; yield* scene('eli/worried: Nobody\'s done that since I was a kid.|slow'); yield 0.4; w.zoomTo = 1.35; w.zc = { x: 210, y: 136 };
  k = yield* scene('dot/happy: You look like a squares man.', ['How did you know?', '(Eat them.)', 'I\'d still like the eggs.']); learn('squares');
  if (k === 0) { yield* scene('dot/neutral: Know what?\n> She\'s wiping a bit of the counter that\'s already clean.'); flag('askedSquares'); } if (k === 1) { yield* scene('> They\'re really good. That\'s the annoying part.\ndot/happy: There you go.'); trust('dot', 1); flag('atePancakes'); } if (k === 2) { yield* scene('dot/sad: Course you would.\n> She brings the eggs. She leaves the pancakes where they are.\n> I eat the pancakes.'); flag('gotEggs'); }
  flag('ate'); w.plate = 2; yield 0.5; yield* scene('dot: No, put that away. Council\'s paying. I should know, I typed it.'); dot.noface = false; w.plate = 0; yield* CH1.standUp(w); w.zoomTo = 1; w.gate = () => { CH1.talkOtto(w, true); return false; }; if (!did('met_otto')) { /* he will find you */ } else w.gate = CH1.leaveDiner;
});
CH1.talkDot = w => w.run(function* () {
  if (!did('ate')) { flag('met_dot'); yield* scene(nth('dot0', ['dot/happy: Sit down, love, you\'re making the place look untidy.', 'dot/happy: There\'s six stools. One of them\'s Otis\'s. That leaves five.'])); return; }
  const Q = [['photo', 'There\'s a photo missing.', 'dot/neutral: Is there?\n> She doesn\'t look at the wall.\ndot/worried: It\'ll be getting framed.', () => Tale.facts.includes('gap')], ['clock', 'Does anybody know the clock\'s stopped?', 'dot/happy: It\'s right twice a day, love. That\'s more than most of us.', () => did('clock1')], ['nora', 'Nora seems nice.', 'dot/happy: She is. She\'ll have told you about the ice machine.\neli: Twice.\ndot: It was new when she took over. She was sixteen.\n> She stops, like she\'s gone one stair too far.'], ['fam', 'Is it just you, running all this?', 'dot/neutral: Just me.\ndot/happy: I\'ve got a boy.\neli: Does he help out?\ndot/sad: He\'s nine.']];
  for (;;) { const L = Q.filter(q => !did('dot_' + q[0]) && (!q[3] || q[3]())); if (!L.length) { yield* scene('dot/happy: Go on, bed. Breakfast\'s from six.'); return; } const k = yield* scene(did('dotHub') ? 'dot: What else?' : 'dot/happy: You\'re still here.', L.map(q => q[1]).concat('Goodnight, Dot.')); flag('dotHub'); if (k >= L.length) { yield* scene('dot/happy: Breakfast\'s from six.'); return; } flag('dot_' + L[k][0]); yield* scene(L[k][2]); }
});
CH1.talkPike = w => w.run(function* () {
  if (first('pike1')) { yield* scene('pike/happy: Constable Pike. Len. Welcome to Evenwater.\neli: Eli.\npike: Here all week, then.\neli: Till Saturday.\npike/neutral: Saturday. Right.'); }
  const Q = [['clock', 'Your clock\'s stopped.', 'pike/neutral: Is it?\n> He doesn\'t look round to check.', () => did('clock1')], ['trouble', 'Do you get much trouble here?', 'pike/sad: No.\n> He sounds disappointed.'], ['cross', 'Who\'s winning?', 'pike/happy: It\'s not a competition.\nalder/happy: I am.']], L = Q.filter(q => !did('pike_' + q[0]) && (!q[3] || q[3]())); if (!L.length) { yield* scene('pike/neutral: Mind how you go.'); return; } const k = yield* scene('pike: Anything you need, you come to me.', L.map(q => q[1]).concat('Will do.')); if (k < L.length) { flag('pike_' + L[k][0]); yield* scene(L[k][2]); if (L[k][0] === 'clock') learn('nofix'); }
});
CH1.talkAlder = w => w.run(function* () {
  if (first('alder1')) { flag('alder_tick'); yield* scene('alder: You\'re the television man. I haven\'t got one.\neli: You don\'t want one?\nalder: I\'ve got a window.\nalder/happy: You\'ll need to come and tick a box all the same. I\'ll do you a cup of tea.'); trust('alder', 1); }
  if (did('alder_cross')) { yield* scene('alder/happy: Go and eat, before she decides you\'re having soup.'); return; } const k = yield* scene('alder: "It follows, reluctantly." Seven letters.', ['Tuesday.', 'Shadows?', 'I\'m no good at these.']); flag('alder_cross');
  if (k === 0) { yield* scene('alder/happy: T, U, E, S... Oh, that\'s very good.\npike/annoyed: That\'s not an answer.\nalder/happy: It fits, Leonard.'); flag('tuesday'); trust('alder', 1); } if (k === 1) yield* scene('alder: Good. Wrong, but good. The fourth letter\'s an S.\npike: I had an S.\nalder/annoyed: You had an S in the wrong place.'); if (k === 2) yield* scene('alder: Nobody is. You just have to be less bad than Leonard.');
});
CH1.talkOtis = w => w.run(function* () { flag('met_otis'); yield* scene(nth('otis', ['eli: Evening.\notis/worried: Is it?\n> He looks at the clock over the hatch.\notis/neutral: So it is.', '> He\'s cutting a piece of pie into very even pieces. He\'s not eating them.'])); });
CH1.talkOtto = (w, stop) => w.run(function* () {
  const o = w.who('otto'); Life.hold('otto'); if (did('ottoDone')) { yield* scene('otto/happy: Eleven televisions, dear boy! Bring biscuits!'); return; } if (stop) { o.noface = true; o.ghost = true; yield* Life.fetch(w, 'otto', w.x + 26, Math.min(216, w.y), 96); o.dir = 'left'; w.dir = 'right'; }
  flag('met_otto'); yield* scene('otto/happy: Young man! It is raining!\neli: I noticed.\notto/worried: And you are WITHOUT. It\'s a tragedy. It\'s four pounds.\n> It\'s a child\'s umbrella. Bright yellow. There\'s a tag tied to the handle.');
  let k = yield* scene('> "R. VANCE, CLASS 4."', ['There\'s a name on it.', 'Go on, then. Four pounds.', 'I\'m all right, thanks.']); learn('umbrella');
  if (k === 0) { yield* scene('otto/happy: They ALL come with a name. It\'s included.'); k = 1 + (yield* scene('otto: Four pounds.', ['All right. Four pounds.', 'I\'ll leave it, thanks.'])); }
  if (k === 1) { Sound.play('coins'); flag('umbrella'); if (!Tale.bag.includes('umbrella')) Tale.bag.push('umbrella'); yield* scene('otto/happy: A pleasure! A bargain! Somebody ought to be using it.'); trust('otto', 1); } else yield* scene('otto/walter: Suit yourself.\n> That was a completely different voice.\notto/happy: A dry night to you, sir!');
  flag('ottoDone'); o.ghost = false; o.noface = false; if (did('ate')) w.gate = CH1.leaveDiner;
});

/* ---------- room six ---------- */
CH1.enterRoom = w => {
  w.gate = null; if (Tale.at === 'night') { if (!did('woke')) return CH1.wake(w); w.gate = null; return; }
  if (did('tvFixed') && !did('unpacked')) w.gate = () => { w.look1('> I\'m in for the night.'); return false; }; if (did('tvFixed')) w.gate = () => { w.look1('> I\'m in for the night.'); return false; };
  if (!did('room1')) w.run(function* () { flag('room1'); yield 0.5; yield* scene('> Room six.\neli: I\'ve stayed in worse.\n> I have a think about where. I can\'t come up with one.'); });
  else if (did('justFixed')) { Tale.f.justFixed = 0; w.run(CH1.afterTune); }
};
CH1.tickRoom = (w, dt) => { if (did('roomTV') && Tale.at !== 'night') { w.mumble = (w.mumble || 0) - dt; if (w.mumble < 0) { w.mumble = rnd(0.5, 1.4); Sound.play('babble'); } } };
CH1.tv = w => {
  if (Tale.at === 'night') return w.look1('> No sound. No picture. Just blue.\n> I did leave it on. That part\'s me.');
  if (!did('tvFixed')) { if (!did('ate')) return w.look1(nth('tvearly', ['> Dead. I\'ll look at it when I\'ve eaten. I don\'t fix things hungry.', '> It\'s not going anywhere. Food.'])); return w.run(function* () { const k = yield* scene('> Dead. Not even a hum. It\'s been like that a while.', ['(Take the back off.)', '(In a minute.)'], { duo: false }); if (k === 0) Game.push(new Repair(() => { flag('tvFixed'); flag('roomTV'); flag('justFixed'); Tale.at = 'late'; Slots.save(); Game.go(() => new Place('ew_room6', { x: 52, y: 128, dir: 'up' })); })); }); }
  w.run(function* () {
    for (;;) { const on = did('roomTV'); if (!on) { const k = yield* scene('> It\'s off.', ['(Switch it on.)', '(Leave it.)'], { duo: false }); if (k === 0) { Tale.f.roomTV = 1; Sound.play('tvon'); } return; }
      const n = Tale.said.chan || 0, S = ['> A man\'s explaining how to fold a fitted sheet. He\'s doing it badly.', '> A quiz. Somebody\'s about to win a caravan. She doesn\'t want a caravan.', '> A programme about gravy. The same man. A different gravy.', '> A chair, in a studio. The lights are on. Nobody comes and sits in it.', '> A field, at night. No sound, no titles. There are sheep in it. They\'re all facing the same way.', '> Adverts. A carpet warehouse. It\'s closing down. It\'s been closing down since I was ten.'], s = S[n % S.length]; if (n % S.length === 4) found('field'); const k = yield* scene(s, ['(Change the channel.)', '(Switch it off.)', '(Leave it on.)'], { duo: false }); if (k === 0) { Tale.said.chan = n + 1; Sound.play('static'); yield 0.3; continue; } if (k === 1) { Tale.f.roomTV = 0; Sound.play('tvoff'); } return; }
  });
};
CH1.afterTune = function* () { const w = this; yield 0.7; yield* scene('> ...Eight notes. Kids singing. Then back to gravy, like nothing happened.\neli: Crossed signal.\n> There\'s nothing to cross it with, out here.'); learn('tune'); yield 0.4; w.hint = 5; w.hintKeys = [['Q', 'TWO NOTES CAN BE JOINED']]; };
CH1.unpack = w => w.run(function* () {
  if (!did('ate')) { yield* scene('> Later. If I sit down now, I won\'t get up.'); return; } if (!did('tvFixed')) { yield* scene('> TV first. I won\'t sleep next to a dead one.'); return; } if (did('unpacked')) { yield* scene('> Socks. That\'s the rest of it. It\'s all socks.'); return; }
  Sound.play('zip'); yield 0.4; yield* scene('> Shirts. Toothbrush. The photo I always bring.', null, { duo: false }); let ok = false; Tale.bag.includes('photo') || Tale.bag.push('photo'); Game.push(new Paper('photo', () => ok = true)); yield () => ok; learn('photo', 'poster90'); yield 0.3;
  yield* scene('> First day out of hospital, she used to say. I cut my hand on a tin can.\n> And the token\'s still in my coat pocket. "Good for one more." I\'ve never known one more what.', null, { duo: false }); Tale.bag.includes('token') || Tale.bag.push('token'); flag('unpacked'); yield 0.2; yield* scene('> That\'ll do. Bed.', null, { duo: false });
});
CH1.window = w => w.run(function* () { if (Tale.at === 'night') { yield* scene('> There\'s blue on the car park. It\'s moving.\n> It\'s not coming from my room. My curtain was shut.', null, { duo: false }); return; } yield* scene(nth('win', ['> The van, the sign, the road. Nobody.', '> Still nobody.']), null, { duo: false }); });
CH1.bed = w => w.run(function* () {
  if (Tale.at === 'night') { yield* scene('> No. I\'m awake now.', null, { duo: false }); return; } if (!did('ate')) { yield* scene('> If I lie down now I\'ll wake up on Thursday. Food first.', null, { duo: false }); return; } if (!did('tvFixed')) { yield* scene('> Not with that thing sat there broken.', null, { duo: false }); return; } if (!did('unpacked')) { yield* scene('> I should get my things out first. At least the toothbrush.', null, { duo: false }); return; }
  const on = did('roomTV'), k = yield* scene(on ? '> Bed. The telly\'s still on.' : '> Bed.', on ? ['(Leave it on.)', '(Switch it off.)', '(Not yet.)'] : ['(Go to sleep.)', '(Not yet.)'], { duo: false }); if ((on && k === 2) || (!on && k === 1)) return;
  const off = !on || k === 1; if (on && off) { Tale.f.roomTV = 0; Sound.play('tvoff'); yield 0.6; } yield* CH1.getIn(w); flag('lampOff'); Sound.play('ok'); Sound.music('none'); yield 1.4;
  if (off) { flag('switchedOff'); yield 2.6; yield* scene('> ...|slow', null, { duo: false }); yield 1.6; yield* scene('> It\'s very quiet.|slow', null, { duo: false }); yield 2; w.lie6 = 0; yield* w.glide(w, 176, 132, 40); yield* w.glide(w, 80, 128, 40); w.dir = 'up'; yield 0.5; Tale.f.roomTV = 1; Sound.play('tvon'); yield 1; yield* scene('eli: There.', null, { duo: false }); yield* w.glide(w, 176, 132, 40); yield* CH1.getIn(w); yield 1; } else { flag('leftOn'); yield* scene('> I always sleep with one on. It\'s company.', null, { duo: false }); }
  yield* tween(3, t => w.lids = t); Sound.ambience(''); yield 2.2; Tale.at = 'night'; goPlace('ew_room6', { x: 212, y: 128, dir: 'down' });
});
CH1.getIn = function* (w) { yield* w.glide(w, 178, 126, 50); w.dir = 'right'; yield 0.3; Sound.play('stoolup'); w.lie6 = 1; w.x = 213; w.y = 153; yield 0.6; };
CH1.wake = w => { w.lie6 = 1; w.x = 213; w.y = 153; w.veil = 1; w.run(function* () { flag('woke'); flag('lampOff'); yield 1.4; yield* cine('wake', SCENES.wake.make()); w.zc = { x: 213, y: 112 }; w.zoom = 2.2; w.zoomTo = 1; w.zoomK = 0.7; w.veil = 0; yield 2.6; yield* scene('> ...|slow\n> What time is it.', null, { duo: false }); yield 0.4; w.lie6 = 0; w.x = 174; w.y = 134; w.dir = 'left'; Sound.play('stoolup'); yield 0.8; yield* scene('> Ten past three.\n> The sound\'s gone off the telly.', null, { duo: false }); }); };

/* ---------- Tuesday, breakfast ---------- */
const DM = {};
CH1.breakfast = w => { w.gate = null; w.talked = {}; w.gate = () => { w.look1('> I haven\'t eaten. And now they\'d all watch me leave.'); return false; }; w.run(function* () { if (did('bfast')) { w.hush = 1; return; } flag('bfast'); Sound.play('doorbell'); for (let i = 0; i < 5; i++) Sound.play('babble'); yield 0.35; Sound.play('fork'); w.hush = 1; yield 1.5; yield* cine('looks', SCENES.looks.make()); yield 0.8; w.card = { t: 0, a: 'Dot\'s', b: 'Everybody\'s here.' }; yield 1.2; yield* scene('pike/happy: MORNING.'); yield 0.8; yield* scene('eli: ...Morning.\n> Nobody\'s eating. It\'s all gone cold.'); }); };
CH1.morningPike = w => w.run(function* () { yield* scene(nth('mpike', ['pike/happy: Sleep well?\neli: Did you?\npike/sad: Like a baby.\n> He\'s put his jumper on inside out.', '> He\'s stirring a cup with nothing in it.'])); });
CH1.morningAlder = w => w.run(function* () { yield* scene(nth('malder', ['alder/happy: Good morning! I slept beautifully.\n> She looks round the room.\nalder/neutral: They\'re not usually this well behaved.', did('tuesday') ? 'alder/happy: It IS Tuesday, you know. I checked.' : 'alder: Reluctantly. Isn\'t it.'])); });
CH1.morningOtis = w => w.run(function* () { yield* scene(nth('motis', ['eli: You\'re up early.\notis/afraid: I didn\'t go to bed.\n> Dot looks at him.\notis/neutral: I mean I did.', '> He\'s got both hands round his mug, and they\'re still shaking.'])); });
CH1.morningDot = w => w.run(function* () {
  const dot = w.who('dot'); if (first('mdot')) yield* scene('dot/sad: Morning, love. Eggs?\neli: Is it going to be eggs?\ndot/neutral: It might be.\n> She looks like she\'s been up all night with a baby.');
  const Q = [
    ['sleep', 'Did everybody sleep all right?', 'dot/happy: Like a log.\npike/happy: Like a log.\n> Somebody in the corner booth says "like a log" as well. Nobody asked them.', () => 1],
    ['tune', 'Every house on that hill was on. At three in the morning.', '> A fork goes down.\notis/afraid: Power cut.\neli: That\'s the opposite of a power cut.\notis/afraid: ...Yes.\ndot/worried: You must\'ve been dreaming, love.', () => linked('tune')],
    ['clock', 'What happened at 11:46?', '> It was quiet already. It gets quieter.\npike/angry: Who told you that?\neli: It\'s on the clock.\npike/worried: ...It\'s just where it stopped.', () => linked('clock')],
    ['squares', 'Who told you about the squares?', 'dot/worried: Everyone likes squares.\n> I look at Pike\'s plate. Triangles.\n> Dot moves the plate.', () => linked('squares')],
    ['name', 'You typed the form. Who gave you my name?', 'dot/worried: I type all sorts, love.\neli: You\'d remember that one. You asked for me.\ndot/sad: The council asked for you.\n> Pike\'s on the council. He\'s looking at his tea like it might help.', () => linked('name')],
    ['tv', 'Did anybody\'s telly play up last night?', '> Nobody says no. Nobody says anything.\npike/neutral: Not that I noticed.\n> He\'s the only person who\'s answered, and he\'s the only one who\'s sweating.', () => Tale.facts.includes('hill') && !linked('tune')]
  ];
  for (;;) { const L = Q.filter(q => !did('md_' + q[0]) && q[3]()); if (w.asked >= 1 && !L.length) break; const k = yield* scene(w.asked ? 'dot/neutral: Anything else?' : 'dot/neutral: What can I get you?', L.map(q => q[1]).concat(w.asked ? 'No. Just the eggs.' : 'Just the eggs, thanks.')); if (k >= L.length) break; w.asked = (w.asked || 0) + 1; flag('md_' + L[k][0]); Sound.play(L[k][0] === 'sleep' ? 'plate' : 'fork'); yield 0.5; yield* scene(L[k][2]); if (L[k][0] !== 'sleep') flag('pushed'); }
  yield* CH1.joey.call(w, w, dot);
});
CH1.joey = function* (w, dot) {
  Life.hold('dot'); yield* CH1.sitDown(w, 198); w.zoomTo = 1.35; w.zc = { x: 206, y: 146 }; yield 0.8; dot.act = 'tray'; yield 0.7; dot.act = null; w.plate = did('gotEggs') ? 3 : 1; Sound.play('plate'); yield 1; yield* scene(did('gotEggs') ? '> Eggs. And one pancake, on the side. In squares.' : '> It\'s not eggs.', null, { duo: false }); yield 1.4; Sound.play('doorbell'); const j = w.resident('joey', 226, 236, { noface: true, dir: 'up', ghost: true, st: {} }); flag('met_joey'); yield 0.3; yield* w.glide(j, 226, 194, 70); j.dir = 'left'; w.sit = false; w.z = 0; w.y = 184; w.dir = 'right'; Sound.play('stoolup'); yield 0.6;
  yield* scene('joey: You the telly man? One of our machines is broken.\neli: What\'s wrong with it?\njoey/happy: Dunno. It\'s older than me.'); yield 0.3; const k = yield* scene('joey: It\'s the end one. It\'s never worked. Ruben says leave it.', ['Then why are you asking me?', 'Give me five minutes.', HUSH]); if (k === 0) yield* scene('joey/neutral: \'Cause last night it was on.'); else yield* scene((k === 1 ? 'joey/happy: Cool.\n' : '') + '> He leans in.\njoey/neutral: It was on last night, though.');
  yield 0.4; for (const f of w.folk) f.stare = 1; Sound.play('fork'); yield 1.6; yield* scene('eli: I\'ll come and have a look.'); w.ghostWalk = 1; Sound.play('stoolup'); const me = w; let done = 0; yield* w.glide(j, 226, 240, 74); j.gone = true; w.folk = w.folk.filter(f => f !== j); yield* w.glide(me, 226, 196, 70); w.look = { x: 225, y: 126 }; yield* w.glide(me, 226, 250, 70); w.ghost = true; Sound.play('doorbell'); void done;
  // he has gone. Stay here a minute
  w.y = 900; w.quiet2 = 1; w.look = { x: 225, y: 126 }; yield* tween(1, t => w.bars = t); yield 1.6; for (const f of w.folk) if (f.sit) { yield 0.16; f.dir = f.x < 200 ? 'right' : 'left'; } w.zoomK = 0.5; w.zoomTo = 1.7; w.zc = { x: 70, y: 146 }; yield 3; yield* scene('pike/neutral: That\'s him, then.', null, { duo: false }); yield 1.6; w.zc = { x: 214, y: 130 }; w.zoomK = 9; yield 0.4; w.zoomK = 0.5; yield* scene('dot/sad: Eat your breakfast, Len.', null, { duo: false }); dot.act = 'wipe'; yield 2.2; yield* cine('glass', SCENES.glass.make()); w.veil = 1; Sound.play('clunk'); flag('done1'); if (!TMeta.done.includes(1)) { TMeta.done.push(1); saveT(); } Slots.save(); yield 2.2; Game.cut(new ChapterEnd());
};
/* people who live here. Everyone in this room was up at three */
Object.assign(LOOKS, {
  town1: { tall: 38, sh: 11, leg: 16, hair: 'comb', hc: '#6a4a3a', fit: 'cardigan', top: '#5a6a9a', in: '#e8dcc8', legs: '#4a4458', shoes: '#2a2030', skin: '#dba888' }, town2: { tall: 36, sh: 9, leg: 15, hair: 'bob', hc: '#a88a70', fit: 'dress', top: '#8a5a8a', in: '#f0e4d4', legs: '#d8a888', shoes: '#3a2438', skin: '#e4b898', skirt: 1 },
  town3: { tall: 39, sh: 12, leg: 17, hair: 'crop', hc: '#2a2028', fit: 'flannel', top: '#3f7a70', in: '#e8dcc8', legs: '#3a4058', shoes: '#2a2030', skin: '#9a6a4a', stubble: 1 }, town4: { tall: 37, sh: 10, leg: 15, hair: 'long', hc: '#c8a868', fit: 'cardigan', top: '#c8784a', in: '#f4e8d8', legs: '#4a3a58', shoes: '#2a2030', skin: '#ecc4a4', skirt: 1 }, town5: { tall: 38, sh: 13, leg: 15, hair: 'crop', hc: '#8a8088', fit: 'jacket', top: '#4a5a3f', in: '#d8c8a8', legs: '#4a4a58', shoes: '#3a2c24', skin: '#d8a080', wide: 1 }
});
