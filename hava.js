// Hava topu mücadelesi, maçın ivmesi, sakatlık ve duran top akışı. Match sınıfına eklenir, sim.js'ten sonra yüklenir.
// Sakatlık: inj 0 sağlam, 1 hafif (kendi geçer), 2 orta (değişmezse yere yığılır), 3 ağır (kalkamaz). yerde: artık oynayamıyor
const SAKYER = ['Ayak bileği', 'Diz', 'Arka adale', 'Baldır', 'Kasık', 'Ayak tarağı'];
const ELZ = 1.42; // elde taşınan topun yüksekliği

Object.assign(Match.prototype, {
  // ---------- hava topu ----------
  // top merkezinin alna değdiği yükseklik (ayakta) ve sıçrama payı: boy, fizik, genel güç, yorgunluk
  kafaZ(p) { return 2.2 * p.boy / 181; },
  sicra(p) { return clamp(.5 + (p.a.fiz - 65) * .009 + (p.r0 - 70) * .003 - (1 - p.st) * .2 - (p.inj ? .25 : 0), .2, 1); },
  // oyuncunun topa kafayla (kaleci eliyle) en erken yetişeceği nokta
  havaNok(p) {
    const K = p.role === 'K', top = this.kafaZ(p) + this.sicra(p) * .92 + (K ? .7 : 0), v = p.max * (p.gas ? 1 : 1.06); let o = null;
    // örnekler arası ara değer: hızlı inen top kafa hizasını iki örnek arasında geçer
    const dene = (a, c, z) => { const u = a && a.z > z ? (a.z - z) / (a.z - c.z || 1) : 1, x = a ? lerp(a.x, c.x, u) : c.x, y = a ? lerp(a.y, c.y, u) : c.y, t = a ? lerp(a.t, c.t, u) : c.t; return t > .04 && hyp(x - p.x, y - p.y) <= v * Math.max(0, t - .1) + .5 ? { x, y, z, t } : null; };
    for (const c of this.traj) { if (o && o.z > 1.5 && c.z < o.z && c.z <= top) { const q = o.z > top ? dene(o, c, Math.max(1.5, top - .04)) : null, w = q || (c.z > 1.5 ? dene(o, c, c.z) : dene(o, c, 1.55)); if (w) return w; } else if (c.z > 1.5 && c.z <= top && o && c.z >= o.z) { const w = dene(null, c, c.z); if (w) return w; } o = c; } return null;
  },
  // ikili mücadele gücü: fizik, genel güç, boy, koşu ivmesi, topun altına erken girme, tam zamanında zıplama
  havaGuc(p, x, y, t) { const e = hyp(x - p.x, y - p.y); return this.eff(p, 'fiz') * .46 + p.r * .3 + (p.boy - 181) * .7 + (p.mom || 0) * 5 + clamp((t - e / p.max) * 12, -14, 7) + (p.ziT > 0 ? 9 : 0) + (p.role === 'K' ? 20 : 0); },
  havaOran(a, c) { return 1 / (1 + Math.exp(-(a - c) / 11)); },
  // iniş noktası, iki takımın topa çıkacak oyuncusu ve kazanma oranı. Ekrandaki işaretler bunu gösterir
  havaKur() {
    const b = this.ball, T = this.traj, old = this.hava; let tepe = 0; for (const c of T) if (c.z > tepe) tepe = c.z; if (b.owner || b.kind === 'shot' || tepe < 2.05 || !T.length) { this.hava = null; return; }
    let yer = null, up = 0; for (const c of T) { if (c.z > 1) up = 1; else if (up && c.z < .5) { yer = c; break; } } yer = yer || T[T.length - 1];
    const k = [0, 1].map(t => {
      const e = old && old.k[t]; if (e && e.p.zip > 0 && !(e.p.down > 0)) return e; let q = null, s = 99; for (const p of this.teams[t].players) { if (p.off || p.yerde || p.down > .2 || p.dv) continue; if (p.role === 'K' && !this.inBox(yer.x, yer.y, -this.teams[t].dir)) continue; if (Math.abs(p.x - yer.x) + Math.abs(p.y - yer.y) > 46) continue; const c = this.havaNok(p); if (!c) continue; const m = c.t + hyp(c.x - p.x, c.y - p.y) * .012 - (p === b.recv ? .22 : 0) - (this.ctlOf(p) ? .08 : 0); if (m < s) { s = m; q = { p, x: c.x, y: c.y, z: c.z, t: c.t }; } } return q;
    });
    const ilk = Math.min(k[0] ? k[0].t : 99, k[1] ? k[1].t : 99), on = k[0] && k[0].t === ilk ? k[0] : k[1]; let w = .5; if (k[0] && k[1]) w = Math.abs(k[0].t - k[1].t) > .5 ? (k[0].t < k[1].t ? .95 : .05) : this.havaOran(this.havaGuc(k[0].p, on.x, on.y, ilk + .15), this.havaGuc(k[1].p, on.x, on.y, ilk + .15)); else if (k[0] || k[1]) w = k[0] ? .97 : .03;
    this.hava = { x: on ? on.x : yer.x, y: on ? on.y : yer.y, z: on ? on.z : 0, t: on ? ilk : yer.t, yx: yer.x, yy: yer.y, yt: yer.t, T0: old ? Math.max(old.T0, yer.t) : yer.t, tepe, k, w };
  },
  // doğru anda yerden kesilme: tepe noktası topla aynı ana denk gelir
  havaAdim(dt) {
    const H = this.hava, b = this.ball; if (!H) return; if (b.owner || b.kind === 'shot') { this.hava = null; return; } H.t -= dt; H.yt -= dt;
    for (const q of H.k) { if (!q) continue; q.t -= dt; const p = q.p; if (p.zip > 0 || p.down > 0 || p.lock > 0 || p.dv || p.z > 0 || p.role === 'K' || q.t > .7) continue; const e = hyp(q.x - p.x, q.y - p.y), need = q.z - this.kafaZ(p); if (e > .95 + q.t * p.max * .8) continue; if (need > .06) { const vz = Math.sqrt(22 * (need + .04)); if (q.t <= vz / 11 + .012) { p.vz = vz; p.z = .01; p.zip = .85; this.play(p, 'h:hvz', rnd() < .5); p.ayr = clamp(.42 / Math.max(.2, vz / 11), .8, 1.7); this.emit('zipla', { p }); } } else if (q.t < .24 && e < 1.1) { p.zip = .5; this.play(p, 'h:hvd', rnd() < .5); } }
  },
  // top kafa hizasından geçerken kim dokunur
  havaTemas() {
    const b = this.ball, A = [null, null], E = [9, 9]; if (b.kt < .16 || !b.by) return false;
    for (const p of this.all) { if (p.off || p.down > 0 || p.dv || p.yerde || p === b.by && b.kt < .7 || p.lock > 0 && !(p.zip > 0) || b.tried.has(p)) continue; const e = hyp(p.x - b.x, p.y - b.y), K = p.role === 'K' && this.inBox(p.x, p.y, -this.teams[p.t].dir), kz = this.kafaZ(p) + (p.z || 0); if (e > (K ? 1.2 : .9) || b.z > kz + (K ? .75 + this.sicra(p) : .36) || b.z < kz - .52) continue; if (e < E[p.t]) { E[p.t] = e; A[p.t] = p; } }
    if (!A[0] && !A[1]) return false; const yan = t => { const k = this.hava && this.hava.k[t]; return A[t] || (k && !(k.p.down > 0) && !b.tried.has(k.p) && hyp(k.p.x - b.x, k.p.y - b.y) < 1.45 && (k.p.zip > 0 || k.p.role === 'K') ? k.p : null); }, x = yan(0), y = yan(1); let p = A[0] || A[1];
    if (x && y) {
      const w = clamp(this.havaOran(this.havaGuc(x, b.x, b.y, .1), this.havaGuc(y, b.x, b.y, .1)), .05, .95); p = rnd() < w ? x : y; const q = p === x ? y : x, d = hyp(q.x - p.x, q.y - p.y) || 1; b.tried.add(q); this.stats.hava[p.t]++; this.rate(p, .05); if (q.role !== 'K') { q.lock = .5; q.vx += (q.x - p.x) / d * 1.6; q.vy += (q.y - p.y) / d * 1.6; this.play(q, 'h:' + pick(['hvk', 'hvk2']), rnd() < .5); } this.emit('ikili', { p, q, w: p === x ? w : 1 - w });
      if (p.role !== 'K' && q.role !== 'K' && rnd() < .035) { this.trip(q, p, 'hava'); if (this.state !== 'play') return true; } if (A[p.t] !== p) return false;
    }
    return this.kafaVur(p, !!(x && y));
  },
  kafaVur(p, ikili) {
    const b = this.ball, T = this.teams[p.t], d = T.dir, dg = hyp(b.x, d * L - b.y), fy = b.y * d, by = b.by, bizim = by && by.t === p.t; if (this.offCheck(p)) return true; this.hava = null; p.zip = 0;
    if (p.role === 'K') { const kal = this.opp(p.t).players.filter(q => !q.off && !(q.down > 0) && hyp(q.x - p.x, q.y - p.y) < 1.7).length, tut = clamp(.84 + (p.r - 78) * .008 - kal * .2 - (b.z > 2.9 ? .12 : 0), .1, .96); this.rate(p, .08); if (rnd() < tut) { this.gain(p); if (b.owner === p) p.hold = .01; this.play(p, 'h:gtutz'); } else { p.face = Math.atan2(d, b.x > 0 ? .5 : -.5); this.head(p, -d); this.play(p, pick(['h:gyum', 'h:gyum2'])); } this.emit('save', { p, high: 1 }); return true; }
    const Q = this.queue && this.t - this.queue.T < 2.4 && this.queue.c.t === p.t ? this.queue : null, a = Q && Q.a, c = this.ctlOf(p), m = a && a.m ? { x: a.m[0], y: a.m[1] } : c && c.mv && hyp(c.mv.x, c.mv.y) > .3 ? { x: c.mv.x, y: c.mv.y } : null, rahat = !ikili && !this.opp(p.t).players.some(q => !q.off && hyp(q.x - p.x, q.y - p.y) < 2.6); this.queue = null; let ne;
    if (a) ne = a.goal || a.k === 'shoot' ? (dg < 25 ? 'sut' : 'uzak') : a.k === 'cross' ? 'uzak' : 'pas'; else if (dg < 17 && Math.abs(b.x) < 14) ne = c && c.lock ? 'indir' : rnd() < .86 ? 'sut' : 'pas'; else if (rahat && b.z < 2.5) ne = 'indir'; else ne = fy < -L * .42 && !rahat ? 'uzak' : 'pas';
    if (bizim) { this.stats.ok[p.t]++; this.lastPass = { p: by, to: p }; this.rate(by, .02); } this.emit('kafa', { p, ne, ikili });
    if (ne === 'indir') { b.vx *= .25; b.vy *= .25; this.gain(p); return true; }
    if (ne === 'sut') { const g = this.keeper(d), far = (g.x > 0 ? -1 : 1) * rnd(1.3, GW - .4), X = a && a.goal ? a.goal.x : m && Math.abs(m.x) > .3 ? Math.sign(m.x) * GW * .8 : far, Z = a && a.goal ? a.goal.z : a && a.pow !== undefined ? .3 + a.pow * 1.9 : rnd(.3, 2.1); this.doShot(p, X, Z, { err: (ikili ? 1.15 : 1) * (p.ziT > 0 ? .8 : 1), pow: a ? Math.max(.45, a.pow || .6) : .7, curl: 0 }); return true; }
    if (ne === 'pas') { let q = a && a.to !== undefined && a.to >= 0 ? T.players[a.to] : m ? this.mate(p, m, { d: 11, w: .5 }) : null; if (!q) { let s = -99; for (const r of T.players) { if (r === p || r.off || r.yerde || r.role === 'K' || r.down > 0) continue; const D = hyp(r.x - b.x, r.y - b.y); if (D < 4 || D > 21) continue; let n = 9; for (const o of this.opp(p.t).players) if (!o.off) n = Math.min(n, hyp(o.x - r.x, o.y - r.y)); const v = n * 1.2 + (r.y - b.y) * d * .22 - Math.abs(D - 10) * .25 + rnd(2); if (v > s) { s = v; q = r; } } } if (q) { this.kafaPas(p, q); return true; } }
    this.head(p, d, m); return true;
  },
  // kafayla arkadaşın önüne
  kafaPas(p, q) { const b = this.ball, D = hyp(q.x - b.x, q.y - b.y), e = D * .05 * (1.7 - (this.eff(p, 'fiz') * .5 + this.eff(p, 'pas') * .5) / 100), k = D / 14, tx = clamp(q.x + q.vx * k + gauss() * e, -W + .8, W - .8), ty = clamp(q.y + q.vy * k + gauss() * e, -L + .8, L - .8), v = solveKick(b, { x: tx, y: ty, z: .35 }, clamp(8.5 + D * .5, 9, 18), { wx: 0, wy: 0, wz: 0 }, false, 4); this.stats.pass[p.t]++; this.kick(p, 'pass', v, {}, q, null); this.kafaOyna(p, Math.atan2(ty - b.y, tx - b.x)); },
  // topun gideceği yöne göre kafa vuruşu hareketi
  kafaOyna(p, a) { const u = adiff(a, p.face0 ?? p.face); this.play(p, Math.abs(u) > 2 ? 'h:hvg' : Math.abs(u) > .6 ? 'h:hvy' : 'h:hvf', u > 0); p.at = .07; },

  // ---------- sahaya çıkış: iki takım tünelden yan yana gelir, yerlerine koşar ----------
  girBas() { this.gir = { t: 0, T: 9.5 }; for (const p of this.all) { p.kx = p.x; p.ky = p.y; const s = p.i * .32; p.gt = s; p.x = -W - 7.2 - p.i * .95; p.y = (p.t ? 1 : -1) * .75; p.face = 0; p.an = null; } },
  girAdim(dt) {
    const g = this.gir; g.t += dt; let n = 0; for (const p of this.all) { const dis = p.x < -W - 4.6, tx = dis ? -W - 4 : p.kx, ty = dis ? (p.t ? 1 : -1) * .75 : p.ky, dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy), son = hyp(p.kx - p.x, p.ky - p.y), kal = Math.max(.4, g.T - g.t), v = g.t < p.gt ? 0 : son < .1 ? 0 : Math.min(dis ? 3 : Math.max(4.2, son / kal * 1.08), .4 + son * 2.2), k = ease(5, dt); p.vx += (d > .01 ? dx / d * v - p.vx : -p.vx) * k; p.vy += (d > .01 ? dy / d * v - p.vy : -p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; if (son > .25) n++; this.turn(p, son > 1 ? Math.atan2(dy, dx) : Math.atan2(-p.y, -p.x), dt, 7); if (son > .6 && p.i % 3 === 1 && !p.an && g.t > 2 && g.t < 7 && rnd() < dt * .25) this.play(p, 'h:selam', rnd() < .5); if (p.an) this.anim(p, dt); }
    if (n && g.t < g.T + 3) return true; this.girBit(1); return false;
  },
  girBit(son) { if (!this.gir) return; this.gir = null; for (const p of this.all) { if (!son) { p.x = p.kx; p.y = p.ky; } p.vx = p.vy = 0; if (!son) p.face = Math.atan2(-p.y, -p.x); p.an = null; } this.st = .9; if (!son) this.emit('cut'); this.emit('girbit'); },

  // ---------- maçın ivmesi ----------
  // mo: -1 (deplasman bastırıyor) .. 1 (ev sahibi bastırıyor). Olaylar iter, zamanla söner, oyuncuların anlık gücüne işler
  ivme(t, v) { this.mo = clamp((this.mo || 0) + (t ? -v : v), -1, 1); },
  ivmeOlay(k, d) {
    if (this.drill || !d && k !== 'goal') return; switch (k) { case 'shot': this.ivme(d.p.t, .06); break; case 'save': if (d.p) this.ivme(1 - d.p.t, d.hold ? .01 : .05); break; case 'goal': this.ivme(d.t, .42); break; case 'post': if (this.ball.by) this.ivme(this.ball.by.t, .08); break; case 'tackle': this.ivme(d.p.t, .025); break; case 'trick': if (d.win) this.ivme(d.p.t, .035); break; case 'ikili': this.ivme(d.p.t, .018); break; case 'dead': if (d.kind === 'corner') this.ivme(d.t, .05); else if (d.kind === 'penalty') this.ivme(d.t, .14); break; case 'foul': if (d.card) this.ivme(1 - d.p.t, .05); break; }
  },

  // ---------- sakatlık ----------
  sakatla(p, sev, neden) {
    if (p.role === 'K' || p.off || p.yerde || p.inj >= sev || this.drill || this.opt.sakat === 0) return false; p.inj = sev; p.sakY = pick(SAKYER); p.sakT = p.sakT0 = (sev === 1 ? rnd(24, 40) : rnd(36, 58)) * clamp(this.opt.half / 220, .45, 1); p.sakB = rnd() < .5 ? 0 : 1; this.stops += .7; this.emit('injury', { p, sev, yer: p.sakY, neden });
    if (sev > 2) this.yat(p); else { p.down = sev > 1 ? rnd(4.2, 5.4) : rnd(2.8, 3.8); this.sirala(p, [pick(['t:ac1', 't:ac2', 't:ac3', 't:ac5', 't:ac8']), pick(['h:kalky', 'h:kalky2', 'h:kalky3'])], p.down); if (this.ball.owner === p) this.loose(p, 0, 0); } return true;
  },
  // dayanamayıp yere bırakır; değiştirilene kadar kalkmaz
  yat(p) { p.yerde = 1; p.inj = 3; p.down = 1e8; p.slide = p.burst = 0; p.vx *= .3; p.vy *= .3; p.yatT = this.t; if (this.ball.owner === p) this.loose(p, p.vx, p.vy); this.sirala(p, ['h:yigil', 't:yerde']); this.levels(); this.emit('collapse', { p }); },
  // hareketleri arka arkaya oynatır; toplam süre verilirse son hareket (kalkış) tam zamanında biter
  sirala(p, L1, T, m = rnd() < .5) { const n = L1.length, k = n > 2 ? 1 : 0, D = L1.map((x, i) => (n > 2 && !i ? Math.min(.8, CLIP[x].T) : CLIP[x].T)); if (T) D[k] = Math.max(.3, T - D.reduce((s, v, i) => s + (i === k ? 0 : v), 0)); p.sira = L1.slice(1).map((x, i) => [x, D[i + 1]]); p.siT = D[0]; this.play(p, L1[0], m); },
  sakatAdim(dt) {
    for (const p of this.all) { if (!p.inj || p.off || p.yerde) continue; p.sakT -= dt * (p.spr ? 1.5 : 1); if (p.sakT > 0) continue; if (p.inj === 1) { p.inj = 0; this.emit('heal', { p }); } else this.yat(p); }
    // yerde kalan varsa ve top tehlikeli yerde değilse hakem oyunu durdurur
    const b = this.ball, y = this.all.find(p => p.yerde && !p.off && !p.durdu && this.t - p.yatT > 3.2); if (y && Math.abs(b.y) < L - 32 && b.z < 1.5 && (this.queueSub.length || !this.teams[y.t].human || this.t - y.yatT > 7)) { y.durdu = 1; const t = b.owner ? b.owner.t : b.last; this.emit('whistle', 1); this.stops += .6; this.dead('freekick', t, clamp(b.x, -W + 2, W - 2), b.y, 'Sakatlık'); this.sp.shootable = false; }
  },

  // ---------- duran top: kimse ışınlanmaz ----------
  // f: 0 top serbest, 1 top oyuncuya gelir, 2 elinde taşır, 3 yere koyar, 4 geri çekilir, 5 hazır
  olu(dt) {
    const s = this.sp, p = this.taker, b = this.ball; s.T = (s.T || 0) + dt; if (s.f === undefined) { s.f = 0; s.rx = p.gx; s.ry = p.gy; if (s.kind !== 'throw') { const q = hyp(p.gx - s.x, p.gy - s.y) || 1; p.gx = s.x + (p.gx - s.x) / q * .62; p.gy = s.y + (p.gy - s.y) / q * .62; } }
    this.place(dt); const e = hyp(p.gx - p.x, p.gy - p.y), son = { corner: 8.5, freekick: 7.5, penalty: 8.5, goalkick: 6, throw: 5.5 }[s.kind]; if (s.f === 0) { stepBall(b, PDT); stepBall(b, PDT); if (s.T > .45 && !(p.down > 0) && (e < 15 || s.T > 3)) { s.f = 1; s.b0 = [b.x, b.y, b.z]; s.bt = 0; s.bT = clamp(hyp(b.x - p.x, b.y - p.y) / 17, .35, 1); } }
    const hx = p.x + Math.cos(p.face) * .42, hy = p.y + Math.sin(p.face) * .42, git = (x, y, z) => { b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; b.vz = 0; b.wx = -b.vy; b.wy = b.vx; b.wz = 0; b.x = x; b.y = y; b.z = z; };
    if (s.f === 1) { s.bt += dt; const u = Math.min(1, s.bt / s.bT); git(lerp(s.b0[0], hx, u), lerp(s.b0[1], hy, u), lerp(s.b0[2], ELZ, u) + 4 * u * (1 - u) * s.bT * 1.9); if (u >= 1) { s.f = 2; this.play(p, 'h:tasi'); } }
    else if (s.f === 2) { git(hx, hy, ELZ); if (p.an !== 'h:tasi') this.play(p, 'h:tasi'); if (e < .3) { if (s.kind === 'throw') { s.f = 4; s.g = 0; } else { s.f = 3; s.pt = 0; this.play(p, 'h:koy'); } } }
    else if (s.f === 3) { s.pt += dt; const u = sm(clamp(s.pt / .55, 0, 1)); git(lerp(hx, s.x, u), lerp(hy, s.y, u), lerp(ELZ, BR, u)); if (s.pt > .8) { s.f = 4; s.g = 0; this.freeBall(s.x, s.y); p.gx = s.rx; p.gy = s.ry; if (p.an === 'h:koy') p.an = null; } }
    else if (s.f === 4) { s.g += dt; if (s.kind === 'throw') git(hx, hy, ELZ); let uz = 0; for (const q of this.all) if (q !== p && !q.off && !(q.down > 0) && hyp(q.gx - q.x, q.gy - q.y) > 3) uz++; if ((e < .22 || s.g > 2.6) && (uz < 3 || s.T > son)) { s.f = 5; this.st = .5; } }
    if (s.T > son + 5 && s.f < 5) { p.down = 0; p.x = s.rx; p.y = s.ry; p.gx = s.rx; p.gy = s.ry; this.freeBall(s.x, s.y); s.f = 5; this.st = .5; } return s.f === 5 && (this.st -= dt) <= 0;
  },
  // kısa koşu, destek ayağı topun yanına basar. Gövde bir kez, yumuşakça kaleye döner
  kosuVur(dt) {
    const w = this.wind, p = w.p, b = this.ball, d = this.state === 'pens' ? 1 : this.teams[p.t].dir, ga = Math.atan2(d * L - b.y, -b.x); if (w.T === undefined) { w.x0 = p.x; w.y0 = p.y; const a0 = Math.atan2(b.y - p.y, b.x - p.x), r = hyp(b.x - p.x, b.y - p.y); w.a0 = a0; w.T = w.t = clamp(.22 + r * .15, .4, .85); w.bx = b.x - Math.cos(ga) * .42; w.by = b.y - Math.sin(ga) * .42; }
    w.t -= dt; const u = clamp(1 - w.t / w.T, 0, 1), e = u * u * (1.6 - .6 * u), x = lerp(w.x0, w.bx, e), y = lerp(w.y0, w.by, e); p.vx = (x - p.x) / dt; p.vy = (y - p.y) / dt; p.x = x; p.y = y; p.face = w.a0 + adiff(ga, w.a0) * sm(clamp((u - .35) / .6, 0, 1)); if (w.t <= 0) { this.wind = null; p.face = ga; w.f(); }
  }
});
