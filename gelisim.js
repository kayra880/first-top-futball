// Oyuncu gelişimi ve canlı piyasa değeri, gerçek teknik direktörler (tarihleriyle), çim durumu
const r2 = v => Math.round(v * 100) / 100;

// ---------- teknik direktörler ----------
// d/hoca.json: k kulüpler, n milli takımlar. Her biri [gün, ad] sırasıdır
DB.hocalar = function () { return this.once('hoca', async () => { this.H = await this.json('hoca.json'); this.Hd = null; return this.H; }); };
const hocaAt = (L1, d) => { let n = ''; for (const x of L1 || []) { if (x[0] > d) break; n = x[1]; } return n; };
const coach0 = WD.coach;
WD.coach = function (k, d = this.d) { const L1 = DB.H && DB.H.k[k], n = L1 && hocaAt(L1, d); return n || coach0.call(this, k); };
WD.ncoach = function (c, d = this.d) { return DB.H ? hocaAt(DB.H.n[c], d) : ''; };
// o gün göreve başlayan hocalar
const hocaGun = d => { if (!DB.H) return []; if (!DB.Hd) { DB.Hd = new Map(); for (const [t, O] of [['k', DB.H.k], ['n', DB.H.n]]) for (const k in O) O[k].forEach((x, i) => { if (i && x[1]) { const q = DB.Hd.get(x[0]) || []; q.push([t, +k, x[1], O[k][i - 1][1]]); DB.Hd.set(x[0], q); } }); } return DB.Hd.get(d) || []; };

// ---------- reyting, potansiyel, değer ----------
WD.ratF = function (p, d = this.d) { const C = this.own, q = C && C.sq[p.id]; return clamp(ratOf(p, clampY(d)) + (q ? q.dr || 0 : 0), 20, 99); };
// gerçek oyuncuda ileriki yılların en iyi hâli, gençlerde kişiye özel pay; kendi oyuncumuzda form da oynatır
WD.pot = function (p, d = this.d) {
  const y = clampY(d), C = this.own, q = C && C.sq[p.id], a = ageAt(p, d), r = this.ratF(p, d); let m;
  if (p.rg) { const g = C && C.gen && C.gen[p.id]; m = g ? g.pot || r : r; } else { if (!p._pt || p._pt[0] !== y) { let v = 0; for (let i = y; i < y + 10; i++) v = Math.max(v, ratOf(p, i)); const b = a < 19 ? 9 : a < 21 ? 7 : a < 23 ? 4 : a < 25 ? 2 : 0; v += Math.pow(seeded('pot' + p.id)(), 1.6) * b * clamp((95 - v) / 14, 0, 1); p._pt = [y, v]; } m = p._pt[1]; }
  return Math.round(clamp(Math.max(m + (q ? q.pd || 0 : 0), r), 25, 97));
};
WD.val = function (p, d = this.d) {
  const y = clampY(d), a = ageAt(p, d), r = this.ratF(p, d), t = this.pot(p, d), C = this.own, s = C && C.sq[p.id]; const M = q => mval(q, a, y, p.pos, p.fm) * (1 + clamp((t - q) * .075, 0, 1) * (a < 22 ? 1 : a < 25 ? .7 : a < 28 ? .3 : 0)); let v = M(r); if (p._pz === undefined) p._pz = !p.gen && p.fm > 40 && PIYASA[norm(p.full)] || 0; if (p._pz && y >= p._pz[0][0]) { const r0 = ratOf(p, y); v = Math.exp(egri(p._pz, y)) * M(r) / M(r0); }
  if (s) { const l = s.l5 || []; if (l.length) v *= 1 + clamp((l.reduce((x, z) => x + z, 0) / l.length - 6.7) * .13, -.16, .34); if (s.end <= dof(d).y) v *= .72; } else v *= .93 + seeded('pzr' + p.id + ayNo(d))() * .14; return v;
};
Car.val = function (p) { return WD.val(p, this.c.d); };
const yas = p => ageAt(p, Car.c.d);

Object.assign(Car, {
  // eski kayıtlara yeni alanlar
  yenile() {
    const c = this.c; c.pitch ??= 90; c.wl ??= []; c.kn ??= {}; c.sc ??= c.mode === 'td' ? [scoutMk('ilk1' + c.club, 2), scoutMk('ilk2' + c.club, 3)] : []; c.gz ??= []; c.raw ??= []; c.yol ??= []; c.tvh ??= []; c.nj ??= null; c.gor ??= {};
    for (const i in c.sq) { const s = c.sq[i]; s.l5 ??= []; s.vh ??= []; }
  },
  // maç sonrası: puana göre reyting ve potansiyel oynar. Genç hızlı yükselir, yaşlı hızlı düşer
  grow(s, p, mr) {
    const c = this.c, a = yas(p), r0 = WD.ratF(p), t = WD.pot(p), v0 = this.val(p), k = a < 19 ? .16 : a < 21 ? .145 : a < 23 ? .13 : a < 26 ? .115 : a < 30 ? .1 : .09; let d = (mr - 6.5) * k; if (d > 0) d *= clamp((t + 3 - r0) / 8, .15, 1.1) * clamp((98 - r0) / 12, .08, 1) * (p.id === c.me ? .8 : 1) * (a > 31 ? .5 : 1); else d *= a > 30 ? 1.35 : a < 21 ? .6 : 1;
    s.dr = clamp((s.dr || 0) + d, -8, p.id === c.me ? 26 : 12); s.l5 = [...(s.l5 || []), r1(mr)].slice(-5); if (s.l5.length === 5) { const m = s.l5.reduce((x, y) => x + y, 0) / 5; if (m >= 7.2 && a < 25) s.pd = Math.min(6, (s.pd || 0) + .14); else if (m < 5.9) s.pd = Math.max(-6, (s.pd || 0) - .12); } s.ld = r2(WD.ratF(p) - r0); s.lv = r2(this.val(p) - v0);
  },
  // her pazar: antrenman, yaşlanma ve değer geçmişi
  haftalik() {
    const c = this.c; for (const i in c.sq) { const s = c.sq[i], p = WD.P(isNaN(+i) ? i : +i); if (!p) continue; const a = yas(p), r = WD.ratF(p), t = WD.pot(p); if (a < 23 && t > r) s.dr = (s.dr || 0) + .03 * clamp((t - r) / 8, .1, 1) * (s.f > .5 ? 1 : .5); else if (a > 32) s.dr = (s.dr || 0) - .02; s.vh = [...(s.vh || []), [c.d, r2(this.val(p))]].slice(-26); }
    c.tvh = [...(c.tvh || []), [c.d, r2(this.tdVal())]].slice(-52);
  },
  // 1 Temmuz: gerçek reyting yeni yıla geçerken bizim eklediğimiz payın bir kısmı eriyip tabana karışır
  temmuz() { const c = this.c, y = dof(c.d).y; for (const i in c.sq) { const s = c.sq[i], p = WD.P(isNaN(+i) ? i : +i); if (!p || !s.dr) continue; const g = ratOf(p, y) - ratOf(p, y - 1); if (g * s.dr > 0) s.dr -= Math.sign(s.dr) * Math.min(Math.abs(g), Math.abs(s.dr)) * .6; } },
  // teknik direktörün piyasa değeri: itibar, galibiyet oranı, kupalar
  tdVal() { const c = this.c, w = (c.wins + 5) / (c.played + 12), n = c.tro.filter(t => !/Ballon/.test(t[1])).length; return Math.exp((c.rep - 55) * .092) * .4 * INFL[clamp(c.y - Y0, 0, 16)] * (.55 + w * .95) * (1 + Math.min(n, 15) * .06); },

  // ---------- çim ----------
  cimCost(k) { const b = Math.max(.004, kasa(this.c.club, this.c.y) * .018); return r2(b * { bak: 1, yeni: 3.4, hib: 7.5 }[k]) || .01; },
  cimDurum(v = this.c.pitch) { return v >= 85 ? ['Kusursuz', ''] : v >= 65 ? ['İyi', ''] : v >= 45 ? ['Yıpranmış', 'mv'] : v >= 25 ? ['Kötü', 'kr'] : ['Tarla gibi', 'kr']; },
  cimMac(m, wth) { const c = this.c; if (m.nat || m.neutral || m.h !== c.club) return; const q = dof(m.d).m, kis = q === 12 || q < 3 ? 1.5 : 1; c.pitch = clamp(c.pitch - (3.7 + (wth === 'yagmur' || wth === 'firtina' ? 3 : wth === 'kar' ? 4 : 0)) * kis * (c.hib > c.d ? .4 : 1), 5, 100); if (this.auto && c.mode === 'td' && c.pitch < 45 && this.cimYap('bak')) return; if (c.pitch < 45 && !c.cimU || c.pitch < 22 && c.cimU < 2) { c.cimU = (c.cimU || 0) + 1; if (c.mode === 'td') this.ask('Saha görevlisi', `“Hocam, çimler çok aşındı (%${Math.round(c.pitch)}). Top sekiyor, oyuncular kayıyor. Onaralım mı?”`, [[`Yamala, ${para(this.cimCost('bak'))}`, 'cim', 'bak'], [`Komple yenile, ${para(this.cimCost('yeni'))}`, 'cim', 'yeni'], ['Şimdilik kalsın', '']]); else { c.pitch = 82; c.cimU = 0; } } },
  cimYap(k) { const c = this.c, f = this.cimCost(k); if (f > c.money) return false; this.pay(-f, { bak: 'Çim bakımı', yeni: 'Yeni çim', hib: 'Hibrit zemin' }[k]); c.pitch = k === 'bak' ? Math.min(100, c.pitch + 28) : 100; if (k === 'hib') c.hib = c.d + 365; c.cimU = 0; this.news(k === 'bak' ? 'Çimler onarıldı' : k === 'yeni' ? 'Saha yenilendi' : 'Hibrit zemin serildi', `Zemin durumu şimdi %${Math.round(c.pitch)}.`, 'kulup'); return true; }
});
// eski işlevlere ekler
{
  const at0 = Car.attach, day0 = Car.day, wk0 = Car.week, op0 = Car.opts, act0 = Car.act, ap0 = Car.apply, st0 = Car.start, mv0 = Car.move;
  Car.attach = async function (c) { await Promise.all([at0.call(this, c), DB.hocalar().catch(() => 0)]); this.yenile(); };
  Car.start = async function (o) { await DB.hocalar().catch(() => 0); const c = await st0.call(this, o); this.yenile(); this.haftalik(); return c; };
  Car.move = async function (k, f) { await mv0.call(this, k, f); this.c.pitch = 78 + rnd(20); this.c.hib = 0; this.c.cimU = 0; this.c.gor = {}; this.yenile(); };
  Car.day = async function () {
    const c = this.c, q = dof(c.d); if (q.m === 7 && q.d === 1) this.temmuz(); c.pitch = Math.min(100, (c.pitch ?? 90) + (q.m > 5 && q.m < 9 ? .3 : q.m > 11 || q.m < 3 ? .03 : .11));
    if (!this.quiet) for (const [t, k, n, o] of hocaGun(c.d)) { if (t === 'n') { if (k === DB.K[c.club].c || WD.str && nation(k).nat && FAVC.includes(nation(k).nat)) this.news('Milli takımda yeni hoca', `${nation(k).n} ${o ? o + ' sonrası ' : ''}${n} ile anlaştı.`, 'milli'); } else if (k !== c.club && DB.K[k] && (c.ids.includes(k) || WD.str(k) > 80)) this.news('Hoca değişikliği', `${DB.K[k].short}: ${o ? o + ' gitti, ' : ''}${n} göreve başladı.`, 'hoca'); }
    return day0.call(this);
  };
  Car.week = function (q) { this.haftalik(); return wk0.call(this, q); };
  Car.opts = function (m) { const o = op0.call(this, m), c = this.c; o.wear = m.nat || m.neutral ? .04 : clamp(1 - (m.h === c.club ? c.pitch : 66 + seeded('cim' + m.h + dof(m.d).m)() * 30) / 100, 0, .9); return o; };
  Car.act = function (k, a) { if (k === 'cim') { if (!this.cimYap(a)) G.toast('Kasa yetmiyor'); return; } return act0.call(this, k, a); };
  Car.apply = function (m, r) { const c = this.c, t = this.mySide(m), d = m.nat ? 0 : this.ovr() - WD.str(t ? m.h : m.a) + (t ? -2 : 2), w = r.s[t] > r.s[1 - t] ? 1 : r.s[t] < r.s[1 - t] ? 0 : .5, v0 = this.tdVal(), o = ap0.call(this, m, r); c.rep = clamp(c.rep + (w - 1 / (1 + Math.exp(-d * .12))) * (m.dost ? .05 : .22), 38, 97); c.tvl = r2(this.tdVal() - v0); this.cimMac(m, Hub.env && Hub.envD === m.d ? Hub.env.wth : ''); return o; };
}
