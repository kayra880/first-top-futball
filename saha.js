// Sahanın katı parçaları, ıslak ve karlı zeminde kayma, kenardaki teknik direktörlerin tepkileri.
Object.assign(Match.prototype, {
  // korner direği, kale direği ve fileler oyuncular için de katıdır: kimse içinden geçemez
  engeller() {
    for (const p of this.all) { if (!p.off && !p.dv && Math.abs(p.y) > L - 1) this.engel(p); } this.engel(this.official);
  },
  engel(p) {
    const ax = Math.abs(p.x), ay = Math.abs(p.y); if (ay < L - 1 || ay > L + NETD + 1 || ax > W + 1) return; const sx = p.x < 0 ? -1 : 1, sy = p.y < 0 ? -1 : 1;
    const it = (cx, cy, R) => {
      const dx = p.x - cx, dy = p.y - cy, d = hyp(dx, dy); if (d >= R) return 0; const nx = d > 1e-4 ? dx / d : -sx, ny = d > 1e-4 ? dy / d : 0, vn = p.vx * nx + p.vy * ny; p.x = cx + nx * R; p.y = cy + ny * R; if (vn >= 0) return .01;
      // direğe takılıp kalmasın: hızın bir kısmı yana döner, oyuncu etrafından dolaşır
      const yn = p.vx * -ny + p.vy * nx >= 0 ? 1 : -1, k = Math.min(3, -vn) * .7; p.vx += -vn * nx - ny * yn * k; p.vy += -vn * ny + nx * yn * k; return -vn;
    };
    if (ax > W - 1) { const h = it(sx * W, sy * L, .36); if (h > 1.4 && !(p.bayT > this.t)) { p.bayT = this.t + .9; this.emit('bayrak', { x: p.x, y: p.y, v: h * 1.4 }); } return; }
    if (ax > GW + 1) return; it(sx * GW, sy * L, .4);
    // file: dışarıdaki dışarıda, içerideki içeride kalır
    if (ay > L) { const o = Math.abs(p.qx ?? p.x) > GW, q = .34; if (ay < L + NETD + q && Math.abs(ax - GW) < q) { p.x = sx * (GW + (o ? q : -q)); p.vx *= .2; } if (ax < GW + q && Math.abs(ay - L - NETD) < q) { const u = Math.abs(p.qy ?? p.y) > L + NETD; p.y = sy * (L + NETD + (u ? q : -q)); p.vy *= .2; } }
  },
  // ayağı kayma. nasil: duz, yan (keskin dönüş), fren, vur (şutta destek ayağı)
  kay(p, nasil) {
    const b = this.ball, v = hyp(p.vx, p.vy), zor = clamp((v - 4) / 6, 0, 1), dus = nasil === 'vur' || rnd() < .3 + zor * .3 + (1 - p.st) * .15, top = b.owner === p; this.wear.add(p.x, p.y, .05);
    if (!dus) { this.play(p, rnd() < .6 ? 'h:kayt1' : 'h:kayt2', rnd() < .5); p.lock = .32; p.ayil = .7; p.vx *= .72; p.vy *= .72; if (top && rnd() < .3) this.loose(p, p.vx * 1.3 + rnd(-2, 2), p.vy * 1.3 + rnd(-2, 2)); this.emit('slip', { p }); return; }
    const ks = { yan: 'h:kayd2', fren: rnd() < .5 ? 'h:kayd1' : 'h:kayd2', vur: 'h:kayd1', duz: rnd() < .5 ? 'h:kayd3' : 'h:kayd1' }[nasil], kalk = pick(['h:kalks1', 'h:kalks2', 'h:kalks1']), gec = nasil === 'vur' ? .2 : 0, T = CLIP[ks].T, m = nasil === 'yan' ? p.vx * Math.sin(p.face) - p.vy * Math.cos(p.face) > 0 : rnd() < .5;
    if (top) this.loose(p, p.vx * 1.15 + rnd(-1.5, 1.5), p.vy * 1.15 + rnd(-1.5, 1.5)); p.burst = p.run = 0; p.kayT = .95 + gec; p.down = gec + T + CLIP[kalk].T; p.ayil = p.down + 1.6; if (this.hz && this.hz.p === p) this.hz = null;
    if (gec) { p.sira = [[ks, T], [kalk, CLIP[kalk].T]]; p.siT = gec; } else this.sirala(p, [ks, kalk], p.down, m); this.emit('slip', { p, dus: 1 });
    // ters düşen sakatlanabilir: yorgun oyuncuda ve kötü zeminde risk artar
    if (rnd() < .045 * ENV.s.sak * (1.5 - p.st * .6)) this.sakatla(p, rnd() < .7 ? 1 : rnd() < .8 ? 2 : 3, 'kay');
  }
});
{ // frikikte kaleci barajı kurar
  const eski = Match.prototype.setAI; Match.prototype.setAI = function (dt) { const s = this.sp; if (s && s.kind === 'freekick' && s.shootable) { const k = this.keeper(this.teams[s.t].dir); if (k && !k.an && !k.dv && rnd() < dt * .8) this.play(k, rnd() < .7 ? 'h:gbar' : 'h:gbag', rnd() < .5); } return eski.call(this, dt); };
}

// ---------- teknik direktörler ----------
Object.assign(Stage.prototype, {
  hocaOyna(t, id, o = {}) { for (const F of this.ext) if (F.kind === 'coach' && F.p.t === t) { const p = F.p; if (p.an && !o.kes && p.on > (o.on || 1)) return; p.an = id; p.at = 0; p.am = Math.random() < .5 ? 1 : 0; p.on = o.on || 1; if (o.kos) p.kos = o.kos; if (o.sonra) p.sonra = o.sonra; } },
  // olaya göre tepki: kaçan gole dövünür, kararı beğenmezse itiraz eder, golde çizgi boyunca koşar
  hoca(k, d) {
    const m = this.m, P = d.p && d.p.t, dk = m.clock, gec = dk > 75, sans = q => Math.random() < q, y = (t, tag, o) => this.hocaOyna(t, pickR(tag), o);
    if (k === 'goal') { const t = d.t, fk = m.score[t] - m.score[1 - t], buyuk = gec && fk >= 0 && fk < 2 || fk === 1 && sans(.4); this.hocaOyna(t, buyuk ? pick(['t:td8', 't:td16', 't:td28']) : pickR('coachgoal'), { on: 5, kes: 1, ...(buyuk ? { kos: { y: (t ? 1 : -1) * (24 + rnd(10)), t: 5 } } : {}) }); y(1 - t, 'coachsad', { on: 5, kes: 1 }); }
    else if (k === 'miss' && d.p) { if (sans(.75)) y(P, 'coachkac', { on: 3 }); if (sans(.25)) y(1 - P, 'coachalk', { on: 2 }); for (const q of this.bench) if (q.p.t === P && sans(.45)) q.up = rnd(.7, 1.3); }
    else if (k === 'post') { const t = m.ball.by ? m.ball.by.t : 0; y(t, 'coachkac', { on: 4, kes: 1 }); for (const q of this.bench) if (q.p.t === t && sans(.7)) q.up = rnd(.8, 1.5); }
    else if (k === 'save' && d.p) { if (sans(.6)) y(P, 'coachalk', { on: 2 }); if (!d.hold && sans(.6)) y(1 - P, 'coachkac', { on: 3 }); }
    else if (k === 'foul') { y(d.o.t, 'coachitiraz', { on: 3 }); if (d.card && P !== undefined) this.hocaOyna(P, d.card > 1 ? 't:td12' : pickR('coachitiraz'), { on: 3 }); }
    else if (k === 'nocall') y(d.o.t, 'coachitiraz', { on: 3, kes: 1 }); else if (k === 'offside' && sans(.5)) y(P, 'coachitiraz', { on: 2 });
    else if (k === 'appeal' || k === 'coach') y(d.t, 'coachitiraz', { on: 4, kes: 1 }); else if (k === 'injury' || k === 'collapse') this.hocaOyna(P, 't:td12', { on: 3 }); else if (k === 'sub') this.hocaOyna(d.t, 't:td19', { on: 2 });
    else if (k === 'tackle' && sans(.05) || k === 'trick' && d.win && sans(.12)) this.hocaOyna(P, pick(['t:td19', 't:td20']), { on: 1 }); else if (k === 'slip' && d.dus && sans(.4)) this.hocaOyna(P, 't:td23', { on: 1 });
    else if (k === 'varend') y(d.turn ? d.c.t : 1 - d.c.t, 'coachitiraz', { on: 3 }); else if (k === 'end') { const w = m.winner ? m.winner() : -1; if (w >= 0) { y(w, 'coachgoal', { on: 6, kes: 1 }); y(1 - w, 'coachsad', { on: 6, kes: 1 }); } }
  },
  hocaAdim(F, dt) {
    const p = F.p, m = this.m, b = m.ball, s = p.t ? 1 : -1, fk = m.score[p.t] - m.score[1 - p.t], gec = m.clock > 70, hazir = m.state === 'play';
    if (p.an) { p.at += dt; if (p.at > CLIP[p.an].T + .25) { p.an = null; p.on = 0; } }
    else if (!p.kos && Math.random() < dt * (hazir ? gec && fk < 1 ? .5 : .28 : .18)) { const w = this.env.wth, L1 = gec && fk < 0 ? ['t:td26', 't:td3', 't:td25', 't:td7', 't:td4'] : gec && fk > 0 ? ['t:td27', 't:td7', 't:td6', 't:td19', 't:td1'] : null; p.an = (w === 'kar' || w === 'yagmur' || w === 'firtina') && Math.random() < .3 ? 't:td22' : L1 && Math.random() < .7 ? pick(L1) : pickR('coach'); p.at = 0; p.on = 0; p.am = Math.random() < .5 ? 1 : 0; }
    // yer: top neredeyse o yana yürür, gergin anlarda çizgiye yaklaşır, golde koşar
    const K = p.kos; if (K && (K.t -= dt) <= 0) p.kos = null; const ileri = hazir && b.y * m.teams[p.t].dir > L * .45, tx = -W - (K ? 2 : ileri || gec ? 2 : 2.9), ty = K ? K.y : clamp(s * 9 + b.y * .16, s > 0 ? 3.4 : -16, s > 0 ? 16 : -3.4), dy = ty - p.y, dx = tx - p.x, dur = p.an && !K && CLIP[p.an].tag !== 'coachgoal', h = K ? 5.4 : Math.abs(dy) > 5 ? 2.6 : 1.5, vy = dur || Math.abs(dy) < (p.yur ? .25 : 1.5) ? 0 : Math.sign(dy) * Math.min(h, Math.abs(dy) * 2); p.yur = vy ? 1 : 0;
    p.vy += (vy - p.vy) * ease(4, dt); p.vx += (clamp(dx, -.7, .7) * (dur ? 0 : 1) - p.vx) * ease(4, dt); p.x += p.vx * dt; p.y += p.vy * dt; if (K && p.an && Math.abs(p.vy) > 2) p.an = Math.abs(dy) > 2 ? 't:gs2' : p.an; if (K && !p.an) { p.an = 't:gs2'; p.at = 0; } if (!K && p.an === 't:gs2') p.an = null;
    const a = Math.abs(p.vy) > .9 ? Math.atan2(p.vy, p.vx) : Math.atan2(b.y - p.y, b.x - p.x); p.face += adiff(a, p.face) * ease(6, dt);
  }
});
