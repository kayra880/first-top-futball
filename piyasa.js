// Transfer merkezi: gözlemciler, bilgi düzeyi, aday listesi, kulüple pazarlık ve rakip hocayla münazara
let scN = 0;
const scoutMk = (k, q) => { const R = seeded('goz' + k), nat = pick2(R, ['TUR', 'ENG', 'ESP', 'ITA', 'GER', 'FRA', 'POR', 'NED', 'BRA', 'ARG', 'SRB', 'SWE']), n = mkName(R, nat); return { id: 's' + Date.now().toString(36) + scN++, n: n.full, nat, q: q || 1 + (R() * 5 | 0), h: 1 + (R() * 5 | 0) }; }; // q isabet, h hız

// oyuncunun önem verdiği şeyler
const ISTEK = { para: ['Maaş', 'Yüksek maaş istiyor'], sure: ['Forma', 'Düzenli oynamak istiyor'], kupa: ['Kupalar', 'Kupa kazanmak istiyor'], proje: ['Gelişim', 'Gelişeceği bir proje arıyor'], yuva: ['Şehir ve ülke', 'Yaşayacağı yeri önemsiyor'], hoca: ['Teknik direktör', 'Hocanın adına bakıyor'] };
const KOZ = {
  para: [['Maaşını artırıyoruz', 'Haftalık ücreti %20 yükseltirim.', 'zam'], ['İmza parası', 'İmzada tek seferlik ödeme yaparız.', 'imza']],
  sure: [['İlk 11 sözü', 'Haftaya ilk 11’desin, söz veriyorum.', 'ilk11'], ['Rekabet açık', 'Hak eden oynar, sen de hak ediyorsun.', '']],
  kupa: [['Müzemizi göster', 'Bu kulüp kupa kaldırmak için oynar.', ''], ['Avrupa sahnesi', 'Seni Avrupa gecelerinde görmek istiyorum.', '']],
  proje: [['Takımı etrafına kuracağım', 'Oyunumuzun merkezinde sen olacaksın.', 'merkez'], ['Gelişim planı', 'Sana özel antrenman programı hazırladık.', '']],
  yuva: [['Şehri anlat', 'Ailen burada rahat eder, taraftar seni bağrına basar.', ''], ['Vatandaşların burada', 'Soyunma odasında aynı dili konuşanlar var.', '']],
  hoca: [['Kendi geçmişini anlat', 'Benimle çalışan oyuncular hep bir üst seviyeye çıktı.', ''], ['Birebir konuş', 'Seni aylardır izliyorum, her hareketini biliyorum.', 'izle']]
};
const RAKIPSOZ = { para: 'Bizim kasamız geniş, rakamı sen yaz.', sure: 'Bizde o mevki boş, doğrudan oynarsın.', kupa: 'Kupa istiyorsan doğru adres biziz.', proje: 'Uzun vadeli bir planımız var, parçası ol.', yuva: 'Şehrimizi bir gör, bir daha ayrılmazsın.', hoca: 'Benim takımımda oyuncular büyür.' };

Object.assign(Car, {
  // ---------- bilgi ----------
  // 0-100: oyuncuyu ne kadar tanıyoruz
  bilgi(p) { const c = this.c; if (c.sq[p.id] || c.mode === 'oy') return 100; const k = WD.clubOf(p), f = clamp(p.fm * 1.1, 0, 48) + Math.max(0, WD.rat(p) - 78) * 2.2, l = k && c.ids.includes(k) ? 30 : k && DB.K[k].c === DB.K[c.club].c ? 16 : 0; return Math.round(clamp(Math.min(68, f + l) + (c.kn[p.id] || 0), 0, 100)); },
  // ekranda görünecek hâli: net değer, aralık ya da soru işareti
  gorunum(p) {
    const b = this.bilgi(p), r = WD.rat(p), t = WD.pot(p), R = seeded('sis' + p.id + this.c.club), A = attrs({ full: p.full, pos: p.pos, r, age: yas(p), x: this.c.sq[p.id] && this.c.sq[p.id].x }), g = b >= 60 ? 0 : b >= 35 ? 2 : b >= 15 ? 3 : 5, o = Math.round((R() - .5) * g * 1.2), lo = clamp(r + o - g, 30, 99), hi = clamp(r + o + g, 30, 99), pg = b >= 95 || yas(p) > 28 ? 0 : b >= 75 ? 2 : 4, po = Math.round((R() - .5) * pg), Z = {}; const ks = Object.keys(ATTR), n = b >= 80 ? 7 : b >= 60 ? 5 : b >= 35 ? 3 : b >= 15 ? 1 : 0, S1 = ks.map(k => [R(), k]).sort((x, y) => x[0] - y[0]).slice(0, n).map(x => x[1]); for (const k of ks) Z[k] = S1.includes(k) ? A[k] : null;
    return { b, r: g ? null : r, lo, hi, mid: (lo + hi) / 2, pot: b >= 95 || yas(p) > 28 && b >= 60 ? [t, t] : b >= 55 ? [clamp(t + po - pg, r, 97), clamp(t + po + pg, r, 97)] : null, A: Z, v: b >= 60 ? this.val(p) : null, val: this.val(p) };
  },
  // değer tahmini: tanımadığımız oyuncuda yuvarlak
  degerTx(p) { const g = this.gorunum(p); if (g.v !== null) return para(g.v); const k = seeded('dgr' + p.id)() * .5 + .75; return '~ ' + para(Math.max(.01, +(g.val * k).toPrecision(1))); },

  // ---------- gözlemciler ----------
  scUcret: s => r2(.02 + s.q * s.q * .035 + s.h * .02),
  scAday() { const c = this.c, k = ayNo(c.d) + ':' + c.club; if (!c.sca || c.sca.k !== k) c.sca = { k, L: [0, 1, 2, 3].map(i => scoutMk(k + i)) }; return c.sca.L; },
  scAl(id) { const c = this.c, s = this.scAday().find(x => x.id === id), f = s && this.scUcret(s); if (!s || c.sc.length >= 5) return 'dolu'; if (f > c.money) return 'para'; this.pay(-f, `Gözlemci: ${s.n}`); c.sc.push(s); c.sca.L = c.sca.L.filter(x => x !== s); return ''; },
  scSil(id) { const c = this.c; c.sc = c.sc.filter(s => s.id !== id); c.gz = c.gz.filter(g => g.s !== id); },
  bos() { const c = this.c; return c.sc.filter(s => !c.gz.some(g => g.s === s.id)); },
  // oyuncuyu izletme: hızlı gözlemci 2, yavaş gözlemci 6 günde döner
  izle(pid1, sid) { const c = this.c, s = c.sc.find(x => x.id === sid) || this.bos().sort((a, b) => b.q - a.q)[0]; if (!s || c.gz.some(g => g.s === s.id)) return null; if (c.gz.some(g => g.p === pid1)) return null; const g = { s: s.id, p: pid1, d0: c.d, d: c.d + clamp(7 - s.h + (rnd() < .4 ? 1 : 0), 2, 7) }; c.gz.push(g); return g; },
  // bölge taraması: ülke, mevki ve yaşa göre aday bulur
  tara(sid, o) { const c = this.c, s = c.sc.find(x => x.id === sid); if (!s || c.gz.some(g => g.s === sid)) return null; const g = { s: sid, a: o, d0: c.d, d: c.d + 12 - s.h }; c.gz.push(g); return g; },
  async gozGun() {
    const c = this.c; if (!c.gz || !c.gz.length) return; for (const g of c.gz.filter(x => x.d <= c.d)) {
      const s = c.sc.find(x => x.id === g.s); c.gz = c.gz.filter(x => x !== g); if (!s) continue; const up = 34 + s.q * 13;
      if (g.p !== undefined) { const p = WD.P(g.p); if (!p) continue; c.kn[p.id] = Math.min(100, (c.kn[p.id] || 0) + up); const v = this.gorunum(p); c.raw.unshift({ d: c.d, s: s.n, p: [p.id] }); this.news('Gözlemci raporu', `${s.n}: ${p.full} izlendi. ${v.pot ? `Reyting ${v.r ?? v.lo + '-' + v.hi}, potansiyel ${v.pot[0] === v.pot[1] ? v.pot[0] : v.pot.join('-')}.` : 'Bir kez daha izlemek gerek.'}`, 'goz'); if (!this.auto) this.ask('Gözlemci raporu', `${s.n}: “${this.scSoz(p)}”`, [['Aday listesine ekle', 'aday', p.id], ['Teşekkürler', '']], { p: p.id, g: 1 }); }
      else { await DB.players(g.a.c, true).catch(() => 0); const L1 = [], m = ayNo(c.d), my = this.ovr(); for (const p of DB.P.values()) { if (g.a.pos && p.pos !== g.a.pos || c.sq[p.id]) continue; const k = WD.clubOf(p); if (!k || DB.K[k].c !== g.a.c) continue; const a = yas(p); if (a < 16 || a > (g.a.age || 40)) continue; const r = WD.rat(p), t = WD.pot(p), e = (g.a.tip === 'genc' ? t - (a - 17) * .8 : r) + rnd(-1, 1) * (12 - s.q * 2); if (this.val(p) > Math.max(.3, c.money * 1.3) || r > my + 8) continue; L1.push([e, p]); } L1.sort((a, b) => b[0] - a[0]); const o = L1.slice(0, 4 + (s.q >> 1)).map(x => x[1]); for (const p of o) c.kn[p.id] = Math.min(100, (c.kn[p.id] || 0) + up * .6); if (o.length) c.raw.unshift({ d: c.d, s: s.n, p: o.map(p => p.id), b: `${nation(g.a.c).n} taraması` }); this.news('Gözlemci döndü', o.length ? `${s.n}, ${nation(g.a.c).n} taramasından ${o.length} adayla döndü: ${o.slice(0, 3).map(p => p.full).join(', ')}.` : `${s.n}, ${nation(g.a.c).n} taramasında uygun aday bulamadı.`, 'goz'); }
      c.raw = c.raw.slice(0, 20);
    }
  },
  scSoz(p) { const r = WD.rat(p), t = WD.pot(p), o = this.ovr(), a = yas(p), A = attrs({ full: p.full, pos: p.pos, r, age: a }), b = Object.keys(ATTR).filter(k => p.pos === 'K' ? k === 'fiz' || k === 'pas' : 1).sort((x, y) => A[y] - A[x]), n = ATTR[b[0]].toLocaleLowerCase('tr'), z = ATTR[b[b.length - 1]].toLocaleLowerCase('tr'); return `${p.full}, en güçlü yanı ${n}. Zayıf yanı ${z}. ${t - r >= 8 ? 'Büyük potansiyeli var, erken davranalım.' : t - r >= 4 ? 'Biraz daha gelişecek.' : a > 30 ? 'Zirvesini geçti.' : 'Gelişimini tamamlamış.'} ${r >= o + 3 ? 'Bizde doğrudan ilk 11 oynar.' : r >= o - 3 ? 'Kadromuza derinlik katar.' : t >= o ? 'Şimdilik kulübeye, geleceğe yatırım.' : 'Seviyemizin altında.'}`; },
  adayEk(id) { const c = this.c; if (!c.wl.includes(id)) c.wl.unshift(id); c.wl = c.wl.slice(0, 40); }, adayCik(id) { this.c.wl = this.c.wl.filter(x => x !== id); },

  // ---------- oyuncunun isteği ----------
  // 0-100: bu oyuncu bize gelmek ister mi? İyi takımda oynayan, zayıf takıma kolay kolay gelmez. N: nedenler, [etki, açıklama]
  ilgi(p) {
    const c = this.c, k = WD.clubOf(p), z = c.rev + ':' + c.d; if (this.ilK !== z) { this.ilK = z; this.ilS = this.st(c.club); } const me = this.ilS, r = WD.rat(p), a = yas(p), N = [], ek = (v, t) => { if (Math.abs(v) >= 3) N.push([Math.round(v), t]); return v; }, lv = l => (DB.L[l] || { lv: 3 }).lv; let s = 58 + (seeded('ilgi' + p.id + ':' + c.club + c.y)() - .5) * 18;
    if (k && DB.K[k]) { const f = WD.str(k) - me, sira = WD.squad(k).filter(x => x.pos === p.pos && x.r > r).length, need = { K: 1, D: 4, O: 4, F: 2 }[p.pos], yedek = sira >= need, dl = lv(c.lg) - lv(this.Y().of[k]), av = Object.values(this.Y().avr || {}).some(e => e.g && e.g.flat().includes(k)); s += f > 0 ? ek(-f * 4.4 * (yedek ? .55 : 1) * (a > 31 ? .7 : 1), `${DB.K[k].short} daha güçlü bir takım`) : ek(Math.min(20, -f * 2), 'Kariyerinde bir üst basamak olur'); if (yedek) s += ek(Math.min(24, 9 + (sira - need) * 5), 'Kulübünde az oynuyor'); else if (sira < need / 2 && f > -2) s += ek(-7, 'Kulübünün vazgeçilmezi'); if (dl) s += ek(clamp(-dl * 9, -24, 12), dl > 0 ? 'Alt lige inmek istemiyor' : 'Üst ligde oynamak istiyor'); const b5 = x => ['ENG', 'ESP', 'GER', 'ITA', 'FRA'].includes(DB.C[DB.K[x].c].nat); if (b5(k) && !b5(c.club) && lv(this.Y().of[k]) === 1) s += ek(yedek ? -6 : -12, 'Büyük ligden ayrılmak istemiyor'); if (!!c.eu !== av) s += ek(c.eu ? 7 : -7, c.eu ? 'Avrupa’da oynamak istiyor' : 'Avrupa kupalarını bırakmak istemiyor'); }
    else s += ek(9, 'Kulüpsüz, takım arıyor'); const g = r - me - 3; if (g > 0) s += ek(-g * (k ? 3 : 4), 'Kendini bu seviyenin üstünde görüyor'); if (p.nat === DB.K[c.club].c && (!k || DB.K[k] && DB.K[k].c !== p.nat)) s += ek(9, 'Ülkesinde oynamak istiyor'); if (p.sp && p.sp.some(x => x[0] === c.club && x[1] < ayNo(c.d))) s += ek(9, 'Eski takımını seviyor'); s += ek(clamp((c.rep - 58) * .35, -7, 12), c.rep > 58 ? 'Seninle çalışmak istiyor' : 'Hocayı pek tanımıyor');
    return { v: Math.round(clamp(s, 0, 100)), N: N.sort((x, y) => Math.abs(y[0]) - Math.abs(x[0])) };
  },
  ilgiTx: v => (v >= 75 ? ['Çok istekli', 'ok'] : v >= 55 ? ['Sıcak bakıyor', 'ok'] : v >= 38 ? ['Kararsız', 'or'] : v >= 22 ? ['Soğuk bakıyor', 'kt'] : ['Gelmez', 'kt']),

  // ---------- sözleşme masası ----------
  // başka kulüp yoksa mücadele de yok: şartlar konuşulur, oyuncu ikna olduysa imzalar
  sozlesme(p, fee, pay) { const q = this.quote(p), I = this.ilgi(p), W1 = this.oncelik(p), r = WD.rat(p), a = yas(p), ov1 = this.ilS, ay = this.squad().filter(x => x.pos === p.pos && x.r > r).length, need = { K: 1, D: 4, O: 4, F: 2 }[p.pos]; return { p: p.id, q, fee, pay: pay || 0, I, W: W1, a, w0: q.w, w: q.w, rol: ay < need ? 'ilk11' : 'rotasyon', yil: a > 31 ? 2 : 4, izin: { yildiz: r >= ov1 + 1, ilk11: r >= ov1 - 6, rotasyon: true, gelecek: a < 23 }, bek: ay < need ? 1 : 0 }; },
  sozSkor(M) { const W1 = M.W, k = clamp(W1.para * 6, .6, 1.7), s = clamp(W1.sure * 6, .6, 1.6), rl = { yildiz: 14, ilk11: 8, rotasyon: 0, gelecek: -3 }[M.rol] - (M.bek ? 8 : 0), y = M.a > 30 ? (M.yil - 2) * 4 : M.a < 24 ? (4 - M.yil) * 1.5 : (M.yil - 4) * 2; return Math.round(clamp(M.I.v + clamp((M.w / M.w0 - 1) * 66 * k, -45, 34) + rl * s + y, 0, 100)); },
  sozImza(M) { const c = this.c, p = WD.P(M.p); if (this.sozSkor(M) < 50) return false; this.sign(p, r2(M.fee), { ...M.q, w: r1(M.w) }); const s = c.sq[p.id]; if (s) { s.end = dof(c.d).y + M.yil; s.m = clamp(58 + (this.sozSkor(M) - 50) * .5, 50, 90); if (M.pay) s.pay = [M.q.k, M.pay]; if (M.rol === 'ilk11' || M.rol === 'yildiz') c.yol.push({ p: p.id, s: [M.rol], d: c.d + 90, ap: 0 }); } this.adayCik(p.id); return true; },

  // ---------- kulüple pazarlık ----------
  // sabır biterse kulüp 30 gün masaya oturmaz
  masa(p) { const c = this.c, q = this.quote(p); if (c.gor[p.id] > c.d) return { k: 'kus', d: c.gor[p.id] }; if (c.ban > c.d) return { k: 'yasak' }; if (!this.win() && q.k) return { k: 'kapali' }; if (Object.keys(c.sq).length >= 40) return { k: 'dolu' }; const R = seeded('masa' + p.id + c.y); return { k: 'ok', q, ask: r2(q.fee * (1.12 + R() * .22)), min: q.fee * (.93 + R() * .06), sab: 3 + (R() * 3 | 0), top: 3 }; },
  masaTeklif(M, f, pay) { const v = f * (1 + (pay || 0) * .6); if (v >= M.min) { M.fee = f; M.pay = pay || 0; M.ok = 1; return { k: 'evet' }; } const g = v / M.min; M.sab -= g < .6 ? 2 : 1; if (M.sab <= 0) return { k: 'kalk' }; M.ask = r2(Math.max(M.min * 1.01, M.ask - (M.ask - v) * (g > .85 ? .45 : .22))); return { k: g < .6 ? 'komik' : 'karsi', ask: M.ask }; },

  // ---------- münazara ----------
  // iki kulübün oyuncu gözündeki gerçek koşulları (0-1)
  kosul(k, p, me) {
    const c = this.c, s = me ? this.st(c.club) : WD.str(k), r = WD.rat(p), T = DB.K[k], S1 = me ? this.squad() : WD.squad(k), sm = S1.filter(x => x.pos === p.pos).sort((a, b) => b.r - a.r), need = { K: 1, D: 4, O: 4, F: 2 }[p.pos], sira = sm.filter(x => x.r > r).length, l = (DB.L[me ? c.lg : this.Y().of[k]] || { lv: 3 }).lv, tdr = me ? c.rep : s - 2 + seeded('hr' + WD.coach(k))() * 8;
    const avr = me ? !!c.eu : Object.values(this.Y().avr || {}).some(e => e.g && e.g.flat().includes(k)); return { para: clamp((s - 45) / 45, .05, 1), sure: clamp(1 - (sira - need + 2) * .22, .08, 1), kupa: clamp((s - 55) / 34 + (avr ? .15 : 0) - (l - 1) * .2, .03, 1), proje: clamp(.45 + (yas(p) < 23 ? .2 : 0) - (s - r) * .02 + seeded('prj' + k + c.y)() * .25, .1, 1), yuva: clamp((T.c === p.nat ? .85 : S1.some(x => x.ni === p.nat) ? .6 : .35) + (seeded('sehir' + k)() - .5) * .3, .05, 1), hoca: clamp((tdr - 48) / 42, .05, 1) };
  },
  oncelik(p) { const R = seeded('istek' + p.id), a = yas(p), W1 = { para: .7 + R() * .9 + (a > 29 ? .5 : 0), sure: .7 + R() * .8 + (a < 24 || a > 32 ? .3 : 0), kupa: .5 + R() + (WD.rat(p) > 80 ? .4 : 0), proje: .3 + R() * .8 + (a < 23 ? .6 : 0), yuva: .2 + R() * .9, hoca: .3 + R() * .8 }, s = Object.values(W1).reduce((x, y) => x + y, 0); for (const k in W1) W1[k] /= s; return W1; },
  // oyuncuyu gerçekten isteyen ikinci kulüp. Çoğu oyuncuda yoktur; ay boyunca değişmez
  rakipBul(p) {
    const c = this.c, m = ayNo(c.d), ev = WD.clubOf(p), n = p.sp && p.sp.filter(s => s[1] >= m && s[1] <= m + 3 && s[0] !== ev && s[0] !== c.club && DB.K[s[0]]).sort((a, b) => a[1] - b[1])[0]; if (n) return { k: n[0], ger: 1 };
    const R = seeded('talip' + p.id + ':' + m), r = WD.rat(p), t = WD.pot(p); if (R() > clamp(.04 + (r - 72) * .014 + (yas(p) < 24 ? (t - r) * .015 : 0), .02, .32)) return null; const L1 = [], Y = this.Y(), g = ev ? WD.str(ev) : 0; for (const k in Y.str) { const d = Y.str[k] - r; if (+k !== c.club && +k !== ev && DB.K[k] && d > -3 && d < 7 && Y.str[k] > g - 4) L1.push([+k, (DB.K[k].c === DB.K[c.club].c ? 3 : 1) + (Y.str[k] > 78 ? 2 : 0)]); } if (!L1.length) return null; let x = R() * L1.reduce((a, b) => a + b[1], 0), i = 0; while ((x -= L1[i][1]) > 0 && i < L1.length - 1) i++; return { k: L1[i][0], ger: 0 };
  },
  munazara(p, fee, pay, o = {}) {
    const c = this.c, q = this.quote(p), R = o.rakip === undefined ? this.rakipBul(p) : o.rakip, W1 = this.oncelik(p), A = this.kosul(c.club, p, 1), B = R && this.kosul(R.k, p), sc = X => Object.keys(W1).reduce((s, k) => s + W1[k] * X[k], 0); const ben = clamp(18 + sc(A) * 42 + (this.ilgi(p).v - 50) * .22 + (o.ek || 0), 8, 62), on = B ? clamp(18 + sc(B) * 42, 8, 62) : 0;
    return { p: p.id, fee, pay: pay || 0, q, W: W1, A, B, r: R && R.k, ger: R && R.ger, hoca: R ? WD.coach(R.k) || 'Rakip hoca' : '', me: ben, op: on, w: q.w, w0: q.w, tur: 0, son: R ? 4 : 3, kul: [], soz: [], log: [], esik: 58 };
  },
  // sıradaki turda oynanabilecek dört koz
  kozlar(M) { const top = Object.keys(M.W).sort((a, b) => M.W[b] - M.W[a]), R = seeded('koz' + M.p + M.tur + this.c.d), L1 = []; for (const k of [top[0], top[1], ...top.slice(2).sort(() => R() - .5)]) { const z = KOZ[k].filter((x, i) => !M.kul.includes(k + i)); if (z.length) { const x = z[(R() * z.length) | 0]; L1.push([k, KOZ[k].indexOf(x)]); } if (L1.length === 4) break; } return L1.sort(() => R() - .5); },
  kozOyna(M, k, i) {
    const p = WD.P(M.p), z = KOZ[k][i], c = this.c, w = M.W[k] * 6; let et = z[2], g = w * (.35 + M.A[k] * .95) * rnd(.75, 1.25) * 7; M.kul.push(k + i);
    if (et === 'zam') { M.w = r1(M.w * 1.2); g += w * 3.5; } else if (et === 'imza') { const f = r2(Math.max(.01, M.fee * .06 + M.w / 1000 * 10)); if (f <= c.money - M.fee) { M.imza = f; g += w * 3; } else g *= .3; } else if (et === 'ilk11') { M.soz.push('ilk11'); g += w * 3; } else if (et === 'merkez') { M.soz.push('merkez'); g += w * 2; } else if (et === 'izle') g += ((c.kn[M.p] || 0) >= 50 ? 5 : -3); const zayif = M.A[k] < .3 && !['zam', 'imza', 'ilk11'].includes(et); if (zayif) g = -rnd(1, 5);
    g = clamp(g, -6, 24); M.me = clamp(M.me + g, 0, 100); const yan = zayif ? pick(['Buna pek inanmadım.', 'Araştırdım, durum öyle değil.', 'Bu beni ikna etmiyor.']) : g > 14 ? pick(['İşte duymak istediğim buydu!', 'Bu beni çok heyecanlandırdı.', 'Harika, tam bunu arıyordum.']) : g > 7 ? pick(['Kulağa hoş geliyor.', 'Bunu düşüneceğim.', 'Güzel bir teklif.']) : pick(['Anlıyorum.', 'Benim için çok önemli değil.', 'Peki, başka ne var?']);
    const E = { ben: z[1], yan, g: Math.round(g) };
    if (M.B) { const T = Object.keys(M.W).sort((a, b) => M.W[b] * M.B[b] - M.W[a] * M.B[a]), rk = T[M.tur % 3], h = clamp(M.W[rk] * 6 * (.35 + M.B[rk] * .95) * rnd(.7, 1.25) * 7 * (.92 + S.set.level * .03), 1, 21); M.op = clamp(M.op + h, 0, 100); E.rak = RAKIPSOZ[rk]; E.rk = rk; E.h = Math.round(h); }
    M.tur++; M.log.push(E); return E;
  },
  bitti: M => M.tur >= M.son,
  // oyuncu kimi daha çok beğendiyse onu seçer
  karar(M) {
    const c = this.c, p = WD.P(M.p), win = M.r ? M.me >= M.op : M.me >= M.esik; if (win) { const top = r2(M.fee + (M.imza || 0)); this.sign(p, r2(M.fee), { ...M.q, w: M.w }); if (M.imza) this.pay(-M.imza, `${p.n} imza parası`); const s = c.sq[p.id]; if (s) { s.m = clamp(60 + (M.me - 50) * .6, 45, 95); if (M.pay) s.pay = [M.q.k, M.pay]; if (M.soz.length) c.yol.push({ p: p.id, s: M.soz, d: c.d + 90, ap: 0 }); } this.adayCik(p.id); return { k: 'evet', top }; }
    if (M.r) { c.div[p.id] = M.r; this.adayCik(p.id); c.rev++; this.news('Transferi kaybettik', `${p.full}, ${DB.K[M.r].short} takımını seçti.${M.ger ? ' Gerçekte de oraya gitmişti.' : ''}`, 'transfer'); return { k: 'rakip' }; } c.gor[p.id] = c.d + 40; return { k: 'hayir' };
  },
  // verilen forma sözü tutuldu mu
  sozler() { const c = this.c; for (const y of (c.yol || []).filter(x => x.d <= c.d)) { const s = c.sq[y.p], p = WD.P(y.p); if (!s || !p) continue; const n = c.ev.filter(e => e.done && e.res && e.d > y.d - 90 && e.d <= c.d && !e.res[7]).length; if (n >= 4 && s.ap < n * .5 && !(s.inj > c.d)) { s.m = Math.max(8, s.m - 30); this.ask('Tutulmayan söz', `${p.full}: “Hocam, bana ilk 11 sözü vermiştiniz.”`, [['Haklısın, telafi edeceğim', 'moral', [p.id, 14]], ['Daha çok çalışmalısın', 'moral', [p.id, -8]]], { p: p.id }); } } c.yol = (c.yol || []).filter(x => x.d > c.d && c.sq[x.p]); }
});
{
  const day1 = Car.day, act1 = Car.act, sell1 = Car.sell;
  Car.day = async function () { const n0 = this.c.dlg.length, r = await day1.call(this); if (this.c.mode === 'td') { await this.gozGun(); if (dof(this.c.d).w === 0) this.sozler(); } return r || this.c.dlg.length > n0; };
  Car.act = function (k, a) { if (k === 'aday') { this.adayEk(a); return; } return act1.call(this, k, a); };
  // sonraki satıştan pay verildiyse eski kulübüne gider
  Car.sell = function (id) { const s = this.c.sq[id], b = this.bid(id), y = s && s.pay, ok = sell1.call(this, id); if (ok && y && b && b.fee) this.pay(-r2(b.fee * y[1]), 'Satıştan pay'); return ok; };
}