// Girişler: klavye, FIFA düzeninde oyun kolu, dokunmatik düğmeler. Hepsi aynı mantıksal düğmelere bağlanır.
const KEYDEF = { shoot: ['Space', 'KeyK'], pass: ['KeyX', 'KeyJ'], cross: ['KeyC', 'KeyL'], thru: ['KeyV', 'KeyI'], sprint: ['ShiftLeft', 'ShiftRight'], skill: ['KeyE', 'KeyO'], r1: ['KeyF', 'KeyU'], l1: ['KeyQ', 'KeyY'], shield: ['KeyZ', 'KeyN'], power: ['KeyR', 'KeyH'], knock: ['Tab', 'KeyM'], fall: ['KeyG'], appeal: ['KeyT'], cam: ['KeyB'], pause: ['Escape', 'KeyP'], planm: ['Digit1'], planp: ['Digit2'] };
const BTN_TR = { shoot: ['Şut', 'Ayakta müdahale'], pass: ['Pas', 'Rakibi markaj (basılı tut)'], cross: ['Orta / uzun top', 'Kayarak müdahale'], thru: ['Ara pası', 'Kaleciyi aç (basılı tut)'], sprint: ['Depar', 'Depar'], skill: ['Çalım', 'Oyuncu değiştir'], r1: ['Plase (şutla birlikte)', 'Yardım çağır (basılı tut)'], l1: ['Aşırtma / havadan ara pası', 'Oyuncu değiştir'], shield: ['Topu sakla', 'Yavaş takip'], power: ['Power şut (şutla birlikte)', '—'], knock: ['Topu önüne at', '—'], fall: ['Kendini yere at', '—'], appeal: ['Hoca itiraz etsin', 'Hoca itiraz etsin'], cam: ['Kamera', 'Kamera'], pause: ['Duraklat', 'Duraklat'], planm: ['Daha savunmacı', 'Daha savunmacı'], planp: ['Daha hücumcu', 'Daha hücumcu'] };
// standart oyun kolu: PlayStation adıyla. ○ şut, × pas, □ orta, △ ara pası
const PADMAP = { 0: 'pass', 1: 'shoot', 2: 'cross', 3: 'thru', 4: 'l1', 5: 'r1', 6: 'shield', 7: 'sprint', 8: 'appeal', 9: 'pause', 10: 'fall', 11: 'knock', 12: 'planp', 13: 'planm', 14: 'cam', 15: 'cam' };
const PADNAME = { ps: { pass: '✕', shoot: '○', cross: '□', thru: '△', l1: 'L1', r1: 'R1', shield: 'L2', sprint: 'R2', appeal: 'Create', pause: 'Options', fall: 'L3', knock: 'R3', skill: 'Sağ çubuk', power: 'L1+R1+○' }, xb: { pass: 'A', shoot: 'B', cross: 'X', thru: 'Y', l1: 'LB', r1: 'RB', shield: 'LT', sprint: 'RT', appeal: 'View', pause: 'Menu', fall: 'L3', knock: 'R3', skill: 'Sağ çubuk', power: 'LB+RB+B' } };
const ARROWS = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };

const In = {
  dir: {}, held: {}, ch: null, src: 'kb', joy: null, pad: null, padType: 'ps', pb: [], rs: 0, km: null, cap: null,
  keymap() { const k = {}; const o = (typeof S !== 'undefined' && S.set.keys) || {}; for (const b in KEYDEF) for (const c of (o[b] || KEYDEF[b])) k[c] = b; this.km = k; return k; },
  // ekran yönü: x sağ, y yukarı
  stick() { let x = 0, y = 0; for (const k in this.dir) if (this.dir[k]) { x += ARROWS[k][0]; y += ARROWS[k][1]; } if (x || y) { const m = Math.hypot(x, y); return { x: x / m, y: y / m }; } if (this.joy && (this.joy.x || this.joy.y)) return this.joy; const p = this.pad; if (p) { const a = p.axes[0] || 0, b = -(p.axes[1] || 0), m = Math.hypot(a, b); if (m > .2) { const k = Math.min(1, (m - .2) / .7) / m; return { x: a * k, y: b * k }; } } return null; },
  world(s) { if (!s) return null; const c = G.stage.cam; return { x: s.x * c.rx + s.y * c.ux, y: s.x * c.ry + s.y * c.uy }; },
  m() { const w = this.world(this.stick()); return w ? [w.x, w.y] : null; },
  down(b) {
    if (typeof G !== 'undefined' && G.M && G.M.gir && !G.demo && b !== 'pause' && b !== 'cam') return void G.M.girBit();
    if (this.held[b]) return; this.held[b] = 1; if (b === 'pause') return G.togglePause(); if (G.rep) return G.endReplay(); if (b === 'cam') return G.nextCam(); if (!G.act()) return; const M = G.M, c = G.me, who = M.aimer(c), st = M.state;
    if (b === 'appeal') return G.send({ k: 'appeal' }); if (b === 'planp' || b === 'planm') return G.shiftPlan(b === 'planp' ? 1 : -1);
    if (who === 'dive') { if (['shoot', 'pass', 'cross', 'thru'].includes(b)) G.send({ k: 'gdive', m: this.m(), up: b === 'thru' || (this.stick() || {}).y > .3 }); return; }
    const near = !M.ball.owner && !M.ball.recv && hyp(c.p.x - M.ball.x, c.p.y - M.ball.y) < 6, atk = M.attacking(c) || near; this.atk = atk;
    if (atk) { if (['shoot', 'pass', 'cross', 'thru'].includes(b)) this.ch = { b, t: 0 }; else if (b === 'skill') G.send(near && st === 'play' ? { k: 'q' } : { k: 'skill', m: this.m() }); else if (b === 'knock') G.send({ k: 'knock', m: this.m() }); else if (b === 'fall') G.send({ k: 'fall' }); }
    else if (st === 'play') { if (b === 'shoot') G.send({ k: 'tackle', m: this.m() }); else if (b === 'cross') G.send({ k: 'slide', m: this.m() }); else if (b === 'l1' || b === 'skill') G.send({ k: 'q' }); }
  },
  up(b) { if (!this.held[b]) return; this.held[b] = 0; if (this.ch && this.ch.b === b) this.fire(); },
  fire() {
    const c = this.ch; this.ch = null; if (!c || !G.act()) return; const h = this.held, pow = clamp((c.t - .04) / .8, 0, 1), a = { k: c.b, pow, m: this.m() }; if (c.b === 'shoot') { if (h.power || h.r1 && h.l1) a.mod = 'power'; else if (h.r1) a.mod = 'fine'; else if (h.l1) a.mod = 'chip'; a.ns = S.set.nisan; } if (c.b === 'thru' && h.l1) a.lob = 1; if (c.b === 'cross' && h.r1) a.low = 1; G.send(a);
  },
  tick(dt) {
    this.poll(); const c = G.me; if (!c) return; if (!G.act()) { c.mv = null; c.sprint = c.contain = c.call = c.rush = c.shield = false; this.ch = null; return; } if (this.ch && (this.ch.t += dt) > 1.05) this.fire();
    const h = this.held, s = this.stick(); if (s) { this.stik = 1; this.stikP = c.p; } const atk = G.M.attacking(c), w = this.world(s), f = { sprint: !!h.sprint, contain: !atk && !!(h.pass || h.shield), call: !atk && !!h.r1, rush: !atk && !!h.thru && !this.ch, shield: atk && !!h.shield, dur: !s && !!this.stik && this.src !== 'touch' && (atk || this.stikP === c.p) }; if (G.net && Net.guest) return Net.stick(w, f); c.mv = w; Object.assign(c, f);
  },
  poll() {
    if (!navigator.getGamepads) return; let p = null; for (const q of navigator.getGamepads()) if (q && q.connected && q.buttons.length > 9) { p = q; break; } const had = !!this.pad; this.pad = p; if (!p) return; if (!had) { this.padType = /xbox|xinput|microsoft|045e/i.test(p.id) ? 'xb' : 'ps'; if (G.toast) G.toast('Oyun kolu bağlandı', this.padType === 'xb' ? 'Xbox düzeni' : 'PlayStation düzeni, FIFA kontrolleri'); }
    const menu = !G.act() && !G.rep; for (const i in PADMAP) { const b = p.buttons[i], on = !!b && (b.pressed || b.value > .35), was = this.pb[i]; this.pb[i] = on; if (on && !was) { this.kip('pad'); if (menu && (+i !== 9 || G.demo) && this.nav(+i)) continue; this.down(PADMAP[i]); } else if (!on && was) this.up(PADMAP[i]); }
    // sağ çubuk: hücumda çalım, savunmada o yöndeki oyuncuya geçiş
    const x = p.axes[2] || 0, y = -(p.axes[3] || 0), m = Math.hypot(x, y); if (m > .7 && !this.rs) { this.rs = 1; if (G.act()) { const w = this.world({ x, y }); G.send(G.M.attacking(G.me) ? { k: 'skill', m: [w.x, w.y] } : { k: 'q', yon: 1, m: [w.x, w.y] }); } } else if (m < .35) this.rs = 0;
    if (menu) this.menuGez(p); else if (this.src !== 'pad' && Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > .6) this.kip('pad');
  },
  // menülerde kolla gezinme: kol.js
  rumble(s, d) { const p = this.pad, v = p && p.vibrationActuator; if (v && v.playEffect) try { v.playEffect('dual-rumble', { duration: d, strongMagnitude: s, weakMagnitude: s * .6 }).catch(() => { }); } catch (e) { } },
  clear() { this.dir = {}; this.held = {}; this.ch = null; this.joy = null; }
};
addEventListener('keydown', e => {
  if (In.cap) { e.preventDefault(); return In.cap(e.code); } if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = (In.km || In.keymap())[e.code]; const play = G.act() || G.rep; if (play || b === 'pause') { if (ARROWS[e.code]) { In.dir[e.code] = 1; In.src = 'kb'; e.preventDefault(); return; } if (b) { In.src = 'kb'; e.preventDefault(); if (!e.repeat) In.down(b); return; } if (G.rep && e.code === 'Enter') G.endReplay(); }
  else if (ARROWS[e.code] && /^Arrow/.test(e.code)) { const v = ARROWS[e.code]; const t = document.activeElement; if (t && t.closest && t.closest('#ui') && t.type !== 'range') { e.preventDefault(); In.move(v[0], -v[1]); } }
});
addEventListener('keyup', e => { if (ARROWS[e.code]) In.dir[e.code] = 0; const b = (In.km || In.keymap())[e.code]; if (b) In.up(b); });
addEventListener('blur', () => In.clear());

// dokunmatik düğmeler ve sol çubuk
const Pad = {
  B: [['shoot', 'Şut', 'Kap'], ['pass', 'Pas', 'Markaj'], ['cross', 'Orta', 'Kay'], ['thru', 'Ara', 'Kaleci'], ['sprint', 'Depar', 'Depar'], ['skill', 'Çalım', 'Değiş'], ['r1', 'Plase', 'Yardım'], ['power', 'Power', '']],
  init() { const el = document.getElementById('pad'); el.innerHTML = '<div id="joy"><i></i></div><div id="btns">' + this.B.map(([k, a]) => `<button data-b="${k}" class="b-${k}"><span>${a}</span></button>`).join('') + '</div>'; const joy = document.getElementById('joy'), nub = joy.firstChild; let id = null, cx = 0, cy = 0; const mv = e => { const x = e.clientX - cx, y = e.clientY - cy, d = Math.hypot(x, y), m = Math.min(1, d / 48), k = d ? m / d : 0; In.joy = d > 9 ? { x: x * k, y: -y * k } : { x: 0, y: 0 }; nub.style.transform = `translate(${x * k * 44}px,${y * k * 44}px)`; }; joy.addEventListener('pointerdown', e => { id = e.pointerId; try { joy.setPointerCapture(id); } catch (x) { } const r = joy.getBoundingClientRect(); cx = r.x + r.width / 2; cy = r.y + r.height / 2; In.src = 'touch'; Snd.start(); mv(e); e.preventDefault(); }); joy.addEventListener('pointermove', e => e.pointerId === id && mv(e)); const end = e => { if (e.pointerId !== id) return; id = null; In.joy = null; nub.style.transform = ''; }; joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    for (const b of el.querySelectorAll('[data-b]')) { const k = b.dataset.b; b.addEventListener('pointerdown', e => { e.preventDefault(); In.src = 'touch'; Snd.start(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('on'); if (k === 'power') { In.held.power = 1; In.down('shoot'); } else In.down(k); }); const up = () => { b.classList.remove('on'); if (k === 'power') { In.up('shoot'); In.held.power = 0; } else In.up(k); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); } this.el = el; },
  tick() { const on = G.act() && S.set.touch !== 'kaydir' && (S.set.touch === 'tus' || matchMedia('(pointer:coarse)').matches); if (this.el.hidden === on) this.el.hidden = !on; if (!on) return; const a = G.M.attacking(G.me) || !!In.ch ? 0 : 1; if (a !== this.a) { this.a = a; for (const [k, x, y] of this.B) { const b = this.el.querySelector(`[data-b="${k}"]`); b.firstChild.textContent = a ? y : x; b.classList.toggle('off', a && !y); } } }
};