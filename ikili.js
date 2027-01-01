// İkili mücadele. Müdahale üç aşamalı: ayak uzanır, top gerçekten ayağın yolundaysa temas olur, sonuç temasa göre çıkar.
// Sonuçlar: topu çekip alma, dokunup uzaklaştırma, iki ayak arasında sıkışma, gövdeye takılma, boşa çıkma, faul.
// Yan yana koşuda omuz omuza mücadele dengeyi (1 dolu, 0 düşmek üzere) yer; dengesi biten topu kaybeder.
const IKI = { T: .36, a: .09, b: .27, al: .34 };
Object.assign(Match.prototype, {
  saklar(o) { const c = this.ctlOf(o); return c ? !!c.shield : o.skl > 0; },
  // ayakta müdahale. oto: oyuncu koşarken kendiliğinden uzandı
  poke(p, m, oto) {
    if (this.state !== 'play' || p.role === 'K' || p.down > 0 || p.pokeCd > 0 || p.slide > 0) return false; const b = this.ball, o = b.owner, ex = b.x + b.vx * .12 - p.x, ey = b.y + b.vy * .12 - p.y, e = hyp(ex, ey), a = m && e > 2.6 ? Math.atan2(m.y, m.x) : Math.atan2(ey, ex), yan = Math.sin(a - p.face); p.poke = IKI.T; p.pokeCd = oto ? .62 : .75; p.mud = { v: 0, oto: oto ? 1 : 0, h: p.hazir || 0 }; this.turn(p, a, .1, 12); const it = clamp((e - .9) * 3.2, oto ? 0 : .8, 3.4); p.vx += Math.cos(a) * it; p.vy += Math.sin(a) * it; this.play(p, Math.abs(yan) > .55 ? 'h:uzan' : rnd() < .5 ? 'h:ayak' : 'h:kes', yan > 0);
    // topu süren yapay zekâ ayağın geldiğini görüp çalımla kaçabilir
    if (o && o.t !== p.t && e < 1.7 && !this.ctlOf(o) && o.role !== 'K' && o.burstCd <= 0 && !(o.lock > 0) && rnd() < clamp((this.eff(o, 'cal') - 64) * .008, 0, .24)) { const y = (p.x - o.x) * Math.sin(o.face) - (p.y - o.y) * Math.cos(o.face) > 0 ? 1 : -1, w = o.face + y * .9; this.trick(o, { x: Math.cos(w) * 3, y: Math.sin(w) * 3 }); } return true;
  },
  // uzanan ayağın topa değip değmediği. true dönerse o karede başka temas aranmaz
  mudahale(q, o) {
    const b = this.ball, M = q.mud, g = IKI.T - q.poke; if (!M || M.v || g < IKI.a) return false; const c = Math.cos(q.face), s = Math.sin(q.face), uz = 1.06 + (q.boy - 181) * .006 + Math.min(.12, M.h * .12), say = (k, x) => this.emit('mucadele', { k, p: q, o, ...x }); if (g < IKI.b) { this.turn(q, Math.atan2(b.y - q.y, b.x - q.x), 1 / 60, 13); const u = hyp(b.x - q.x, b.y - q.y); if (u > .75) { const k = ease(9, 1 / 60); q.vx += (o.vx + (b.x - q.x) / u * 2.6 - q.vx) * k; q.vy += (o.vy + (b.y - q.y) / u * 2.6 - q.vy) * k; } }
    if (b.z > .7 || segDist(b, q.x + c * .1, q.y + s * .1, .15, q.x + c * uz, q.y + s * uz, .15) > .2 + BR) { if (g >= IKI.b) { M.v = 1; q.lock = Math.max(q.lock, M.oto ? .16 : .3); if (!M.oto) { this.play(q, 'h:aldan', rnd() < .5); say('bosa'); } } return false; }
    M.v = 1; const arka = Math.cos(q.face - o.face), df = clamp(this.eff(q, 'def') - this.eff(o, 'cal') + 4, -34, 34), oc = this.ctlOf(o);
    // top gövdenin öbür yanındaysa ayak adama takılır
    const go = segDist({ x: o.x, y: o.y, z: .2 }, q.x, q.y, .2, b.x, b.y, .2), one = (o.x - q.x) * c + (o.y - q.y) * s, sak = this.saklar(o) ? .1 : 0; if (go < .24 + sak && one > .1 && one < hyp(b.x - q.x, b.y - q.y)) { o.denge = Math.max(.1, o.denge - .14); if (rnd() < .13 + (arka > .5 ? .13 : 0) + (M.oto ? -.05 : .04)) { this.trip(q, o, 'ayak'); return true; } q.lock = .34; this.play(o, 'h:kolit', rnd() < .5); say('govde'); return true; }
    const sans = clamp(.53 + df * .0095 + M.h * .13 + (1 - o.denge) * .22 + (o.spr ? .06 : 0) - (o.prot > 0 ? .34 : 0) - (o.burst > 0 ? .08 : 0) - sak * .6, .07, .9), r = rnd(); this.rate(q, r < sans ? .07 : -.01);
    if (r < sans) { const te = clamp(.44 + df * .008 + M.h * .2, .2, .8); o.lock = .5; if (rnd() < .26 + (1 - o.denge) * .25) { o.down = rnd() < .3 ? .6 : 0; this.play(o, o.down ? 'h:sendel' : 'h:sars', rnd() < .5); } if (rnd() < te) this.topAl(q, o); else this.dokun(q, o, c, s); return true; }
    if (r < sans + .17) { this.sik = { p: q, o, t: .26 }; for (const p of [q, o]) { p.vx *= .25; p.vy *= .25; p.aT = .27; this.play(p, 'h:ikili', p === o); } q.lock = .26; say('sikis'); return true; }
    if (r < sans + .25 + (arka > .5 ? .09 : 0)) { this.trip(q, o, 'ayak'); return true; } q.lock = M.oto ? .3 : .42; this.play(q, 'h:aldan', rnd() < .5); o.prot = Math.max(o.prot, .3); say('bosa'); return true;
  },
  // topu ayağından alır: top yeni sahibine kayar, ışınlanmaz
  topAl(q, o) { const b = this.ball, geri = Math.cos(Math.atan2(b.y - q.y, b.x - q.x) - q.face) < .5, yan = Math.sin(Math.atan2(b.y - q.y, b.x - q.x) - q.face) > 0; this.gain(q); if (b.owner !== q) return; q.al = IKI.al; q.prot = Math.max(q.prot, .45); this.play(q, geri || rnd() < .45 ? 'h:cekal' : 'h:kon', yan); this.emit('tackle', { p: q, o, tip: 'al' }); },
  dokun(q, o, c, s) { const y = rnd(-.75, .75), v = rnd(3.2, 6.8), cx = c * Math.cos(y) - s * Math.sin(y), cy = s * Math.cos(y) + c * Math.sin(y); this.loose(q, cx * v + q.vx * .3, cy * v + q.vy * .3, rnd() < .25 ? rnd(.6, 2) : 0); this.ball.kt = .25; q.aT = .07; o.lock = .46; this.emit('tackle', { p: q, o, tip: 'dokun' }); },
  sikis(dt) {
    const S = this.sik, b = this.ball; if (!S) return false; if (b.owner !== S.o || S.p.down > 0) { this.sik = null; return false; } const { p, o } = S; for (const q of [p, o]) { q.vx *= .86; q.vy *= .86; } if ((S.t -= dt) > 0) return true; this.sik = null; const guc = q => q.a.fiz * .8 + this.eff(q, q === p ? 'def' : 'cal') * .35 + (q.boy - 181) * .3 + q.denge * 8 + rnd(-16, 16), f = guc(p) - guc(o);
    if (f > 7) { o.lock = .5; this.topAl(p, o); } else if (f > -7) { const a = rnd(0, 6.28), m = Math.atan2(p.y - o.y, p.x - o.x) + (a > 3.14 ? 1.57 : -1.57), v = rnd(3, 6.5); this.loose(rnd() < .5 ? p : o, Math.cos(m) * v, Math.sin(m) * v, rnd(.4, 2.6)); p.lock = .2; o.lock = .2; b.kt = .3; this.emit('mucadele', { k: 'seken', p, o }); } else { p.lock = .4; this.play(p, 'h:sars', rnd() < .5); o.prot = .4; } return true;
  },
  // omuz omuza: o topu süren ya da topa koşan, q rakibi
  omuz(o, q, dt) {
    const b = this.ball, dx = q.x - o.x, dy = q.y - o.y, e = hyp(dx, dy), v = hyp(o.vx, o.vy), w = hyp(q.vx, q.vy), c = Math.cos(o.face), s = Math.sin(o.face), on = dx * c + dy * s, sol = dy * c - dx * s; if (e > 1.12 || q.slide > 0 || q.lock > 0 || o.slide > 0) return false;
    // arkadan formaya asılma
    if (on < -.35 && v > 4.5 && (q.mom || 0) < (o.mom || 0) + .15 && rnd() < dt * .2 * (1.5 - q.a.hiz / 100)) { this.play(q, 'h:formac'); o.vx *= .66; o.vy *= .66; o.denge = Math.max(.05, o.denge - .2); q.omC = .8; this.emit('mucadele', { k: 'forma', p: q, o }); if (b.owner === o && rnd() < .34) { this.trip(q, o, 'ayak'); return true; } return false; }
    if ((o.omC -= dt) > 0 || v < 2.4 || w < 2 || o.vx * q.vx + o.vy * q.vy < v * w * .45 || Math.abs(sol) < .28) return false; o.omC = rnd(.42, .8); const oc = this.ctlOf(o), qc = this.ctlOf(q), guc = (p, k) => p.a.fiz + (p.mom || 0) * 14 + (p.boy - 181) * .45 + p.st * 7 + (k ? (k.shield || k.contain ? 7 : k.mv ? 2 : 0) : 0) + rnd(-13, 13), f = guc(q, qc) - guc(o, oc), y = Math.sign(sol), nx = -s * y, ny = c * y, k = .7 + Math.min(1.5, Math.abs(f) * .05), g = f > 0 ? o : q, z = f > 0 ? -1 : 1;
    g.vx += nx * k * z; g.vy += ny * k * z; (g === o ? q : o).vx -= nx * k * .25 * z; (g === o ? q : o).vy -= ny * k * .25 * z; o.denge = clamp(o.denge - Math.max(.03, .11 + f * .012), 0, 1); q.denge = clamp(q.denge - Math.max(.03, .11 - f * .012), 0, 1); const klip = p => !(p.an && p.lock > 0) && !(p.poke > 0) && !(p.burst > 0); if (klip(o)) this.play(o, pick(['h:omuza', 'h:omuzl', 'h:omuzk']), y > 0); if (klip(q)) this.play(q, pick(['h:omuza', 'h:omuzk']), y < 0); this.emit('mucadele', { k: 'omuz', p: q, o, f });
    if (q.denge <= 0) { q.denge = .55; q.lock = .5; this.play(q, 'h:sendel', y < 0); if (rnd() < .3) q.down = .5; return false; }
    if (o.denge <= 0) { o.denge = .55; o.lock = .5; if (b.owner === o) { if (rnd() < .2) { this.trip(q, o, 'ayak'); return true; } this.play(o, 'h:sendel', y > 0); if (rnd() < .35) { o.down = .55; } this.rate(q, .07); if (rnd() < .4 && hyp(q.x - b.x, q.y - b.y) < 1.5) this.topAl(q, o); else { this.loose(o, o.vx * .75 - nx * rnd(1, 3), o.vy * .75 - ny * rnd(1, 3)); b.kt = .2; this.emit('tackle', { p: q, o, tip: 'omuz' }); } return true; } this.play(o, 'h:sars', y > 0); } return false;
  },
  // topun sahibi varken bütün temaslar
  ikiliTemas(dt) {
    const b = this.ball, o = b.owner; if (o.role === 'K' && o.hold > 0) return; if (this.sikis(dt)) return; const oc = this.ctlOf(o), guard = (this.saklar(o) ? .6 : 1) * (o.spr ? 1.2 : 1); let yk = null, ye = 1.9;
    for (const q of this.opp(o.t).players) {
      if (q.down > 0 || q.off || q.dv || q.slide > 0) { q.hazir = 0; continue; } const e = hyp(q.x - b.x, q.y - b.y), k = q.role === 'K', eo = hyp(q.x - o.x, q.y - o.y); if (eo < ye) { ye = eo; yk = q; } if (k) { if (!(q.lock > 0) && e < 1.5 && rnd() < dt * 4) { o.lock = .55; if (rnd() < .3) { o.down = .5; this.play(o, 'h:sendel'); } this.rate(q, .07); this.gain(q); q.hold = .01; this.play(q, 'h:gkap'); this.emit('tackle', { p: q, o, tip: 'al' }); return; } continue; }
      // rakibin önünde dengeli bekleyen savunmacı hazırlanır, müdahalesi daha isabetli olur
      const yuz = Math.cos(Math.atan2(b.y - q.y, b.x - q.x) - q.face); q.hazir = clamp((q.hazir || 0) + (e < 3 && yuz > .5 && hyp(q.vx - o.vx, q.vy - o.vy) < 3.4 ? dt * 1.1 : -dt * 2), 0, 1);
      if (q.lock > 0) continue; if (q.poke > 0) { if (e < 1.7 && this.mudahale(q, o)) return; continue; } if (eo < 1.12 && this.omuz(o, q, dt)) return; if (b.owner !== o || this.state !== 'play') return;
      if (e < 1.22 && yuz > -.1 && !(o.prot > 0) && !(q.pokeCd > 0)) { const c = this.ctlOf(q); if (rnd() < dt * TUNE.tackle * (c ? 1 : this.teams[q.t].ai.press) * guard * (c && (c.mv || c.to) ? 1.5 : 1) * (.65 + (q.hazir || 0) * .6)) this.poke(q, null, 1); }
    }
    // top rakibe uzak ayakta taşınır
    let h = 0; if (yk) { const c = Math.cos(o.face), s = Math.sin(o.face), sol = (yk.y - o.y) * c - (yk.x - o.x) * s; h = -clamp(sol * 2.2, -1, 1) * (1.9 - ye) * (this.saklar(o) ? .5 : .26); } o.sak = (o.sak || 0) + (h - (o.sak || 0)) * ease(7, dt);
  },
  dengeAdim(dt) { const b = this.ball; for (const p of this.all) if (p.denge < 1) p.denge = Math.min(1, p.denge + dt * .3); if (!b.owner && this.chase && this.state === 'play' && b.z < 1.4) { const [p, q] = this.chase; if (p && q && !(p.down > 0) && !(q.down > 0) && p.role !== 'K' && q.role !== 'K' && hyp(p.x - b.x, p.y - b.y) < 9) this.omuz(p, q, dt); } }
});