// Maç motoru: ekrandan bağımsız. step(1/60) ile ilerler, top içeride 120 Hz'dir. Takımların hücum yönü T.dir, devrede yer değişir.
const LEVELS = [
  { n: 'Çaylak', d: 'Rakip yavaş, kalecisi geç kalır.', adj: -12, s: -.42, he: .6, gk: 0 }, { n: 'Kolay', d: 'Rahat maçlar.', adj: -6, s: -.24, he: .74, gk: .3 }, { n: 'Normal', d: 'Rakip kendi gücünün biraz altında oynar.', adj: -3, s: -.1, he: .86, gk: .6 },
  { n: 'Usta', d: 'Rakip kendi gücünün üstünde oynar.', adj: 1, s: .07, he: 1, gk: 1 }, { n: 'Efsane', d: 'Hata affetmez.', adj: 4, s: .2, he: 1.12, gk: 1.25 }, { n: 'Gerçek güç', d: 'Rakibin gerçek gücü ve kondisyonu neyse zorluğu da odur.', adj: 0, s: 0, he: .96, gk: .85 }
];
// takım gücünden yapay zekâ becerisi
const aiOf = (R, s = 0) => { const k = clamp((R - 50) / 42 + s, 0, 1); return { k, think: lerp(1.45, .6, k), err: lerp(1.8, .85, k), press: lerp(.85, 1.08, k), gk: lerp(.11, -.03, k) }; };
// Vuruş çeşitleri: ad, hız, hata, falso çarpanı, öne dönüş, özel mi
const SHOT = {
  sut: ['Sert şut', 1, 1, 1, 16], plase: ['Plase', .84, .7, 1.25, 6], power: ['Power şut', 1.3, 1.18, .5, 8, 1], fuze: ['Füze', 1.22, 1.1, .5, 6, 1], knuc: ['Falsosuz füze', 1.1, 1, 0, 0, 1], triv: ['Trivela', .95, 1, 1.5, 4, 1], asir: ['Aşırtma', .6, .8, .3, -20, 1],
  pane: ['Panenka', .5, .4, 0, -12, 1], rabo: ['Rabona', .88, 1.1, 1.2, 4, 1], topk: ['Topuk golü', .68, 1.1, 0, 0, 1], bur: ['Burun vuruşu', 1.04, 1.15, .2, 0], yari: ['Yarım vole', 1.06, 1.1, .8, 14], vole: ['Vole', 1.1, 1.15, .8, 14, 1], donv: ['Dönerek vole', 1.08, 1.2, .8, 12, 1],
  rov: ['Röveşata', 1, 1, .3, 8, 1], makas: ['Makas vuruşu', .96, 1.05, .3, 8, 1], akre: ['Akrep vuruşu', .72, 1, 0, 0, 1], gogv: ['Göğüsle indirip vuruş', 1.04, 1.05, .6, 12], kay_v: ['Kayarak vuruş', .86, 1, .3, 0], diz_: ['Diz', .62, 1, 0, 0],
  kafa: ['Kafa', .7, 1, 0, 0], kafy: ['Yere kafa', .72, .95, 0, 14], kafo: ['Ön direk kafası', .68, .95, 0, 0], kafu: ['Uçan kafa', .8, 1, 0, 0, 1], kafg: ['Geriye kafa', .52, 1.1, 0, -6], kafs: ['Sıyırtma kafa', .6, .95, 0, 0]
};
// çalımlar: ad, gereken yıldız, yön: i ileri, g geri, y yana
const TRICK = { makasc: ['Üstten geçiş', 1, 'y'], sahte: ['Şut aldatması', 1, 'y'], vucut: ['Vücut aldatması', 1, 'y'], cekis: ['Geri çekme', 1, 'g'], tabany: ['Tabanla yuvarlama', 2, 'y'], kesik: ['Ani kesme', 2, 'y'], cmakas: ['Çift üstten geçiş', 2, 'y'], kopru: ['Bacak arası', 2, 'i'], ucgen: ['V çekişi', 3, 'g'], topukc: ['Topukla geri çekiş', 3, 'g'], rulet: ['Rulet', 3, 'i'], elastik: ['Elastik', 4, 'y'], sombre: ['Sombrero', 4, 'i'], gokk: ['Gökkuşağı', 5, 'i'],
  okocha: ['Okocha geçişi', 3, 'i'], topukt: ['Topuktan topuğa', 3, 'i'], kroket: ['La Croqueta', 4, 'y'], mcg: ['McGeady dönüşü', 4, 'i'], berba: ['Berba dönüşü', 4, 'g'], sahrab: ['Sahte rabona', 5, 'y'], lakro: ['Yerinde sektirme', 5, 'g'] };
// iki açının farkı (-pi..pi)
const adiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; return d; };
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.35;
// denge ayarları (ölçülerek bulundu)
const EVK = [2.5, 1]; // iç saha: ev sahibine ve deplasmana işleyen güç puanı
const TUNE = { cut: .6, cutV: .021, top: 3.85, react: .26, reach: 1.3, tackle: 2.15, tip: .36, gkr: .08, gkt: 1.05, gkb: .045 };
const AID = [1, .93, .82]; // nişan desteği açıkken sapma payı
const FOOT = 1.12; // ayakla topa uzanma mesafesi (m)
const PHASE = [0, 45, 90, 105, 120];

// ivme kaydı: dakikada bir örnek, maç sonu grafiği için
const moYaz = M => { const m = M.clock | 0; if (m === M.moD) return; M.moD = m; (M.moL = M.moL || []).push([m, M.half, +(M.mo || 0).toFixed(3)]); };
class Match {
  // teams: [{team, kit, eleven, bench, form, plan, mor}], opt: aşağıdaki varsayılanlar
  constructor(teams, opt = {}) {
    const o = this.opt = Object.assign({ half: 90, level: 5, ko: false, et: true, surf: 'dry', grass: 'orta', wear: null, wind: [0, 0], ref: null, bias: 0, varOn: true, off: true, pens: false, drill: '', agg: null, year: 2026, heat: 0, ev: 0, emit() { } }, opt); this.home = [EVK[0] * o.ev, -EVK[1] * o.ev]; this.lv = LEVELS[o.level] || LEVELS[5];
    setGround(o.surf, o.grass, o.wind, o.wth); this.wear = WEAR = new Wear(o.wear); this.ref = Object.assign({ n: 'Hakem', exp: 6, strict: 5 }, o.ref);
    this.t = 0; this.clock = 0; this.half = 1; this.over = 0; this.add = 0; this.stops = 0; this.score = [0, 0]; this.goals = []; this.cards = []; this.subsLog = []; this.ctl = []; this.spec = null; this.specT = rnd(20, 40); this.subs = [0, 0]; this.maxSub = o.year >= 2020 ? 5 : 3; this.queueSub = []; this.appeals = [2, 2]; this.coachYel = [0, 0]; this.call = null; this.ofs = null; this.build = null;
    this.stats = { shots: [0, 0], on: [0, 0], pos: [1, 1], pass: [0, 0], ok: [0, 0], fouls: [0, 0], corners: [0, 0], saves: [0, 0], cards: [0, 0], off: [0, 0], var: [0, 0], hava: [0, 0] }; this.mo = 0; this.hava = null;
    this.teams = teams.map((T, ti) => ({ ...T, bench: (T.bench || []).slice(), plan: T.plan || 'denge', dir: ti ? -1 : 1, human: false, mood: 0, players: FORMS[T.form].map((f, i) => this.man(ti, i, T.eleven[i], f)) }));
    this.all = [...this.teams[0].players, ...this.teams[1].players]; this.ball = Object.assign(newBall(), { owner: null, by: null, last: 0, recv: null, kind: '', kn: 0, kt: 0, tried: new Set() });
    this.official = { x: 6, y: 0, vx: 0, vy: 0, face: 0, z: 0, tilt: 0, an: null, at: 0, am: 0 }; this.lines = [-1, 1].map(s => ({ x: s * (W + 1.4), y: s * 20, vx: 0, vy: 0, face: s < 0 ? 0 : Math.PI, z: 0, tilt: 0, an: null, at: 0, am: 0, flag: 0, s }));
    this.traj = []; this.trajT = 0; this.chase = [null, null]; this.queue = null; this.wind = null; this.dive = null; this.kickTeam = rnd() < .5 ? 0 : 1; this.firstKick = this.kickTeam; this.levels();
    if (o.drill) this.startDrill(o.drill); else if (o.pens) this.startPens(); else this.toKickoff(true);
  }
  emit(k, d) { this.ivmeOlay(k, d); this.opt.emit(k, d, this); }
  man(t, i, src, f) { const p = { t, i, role: f[2], bx: f[0], by: f[1], x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: t ? -Math.PI / 2 : Math.PI / 2, tilt: 0, dv: null, an: null, at: 0, am: 0, off: false, wall: 0 }; this.fill(p, src); return p; }
  fill(p, src) { const r = effR(src, p.role); Object.assign(p, { boy: lookOf(src).h, yerde: 0, sira: null, siT: 0, zip: 0, ziT: 0, kayT: 0, ayil: 0, sakT: 0, durdu: 0, ayr: 1, mom: 0, src, name: src.n, no: src.no, a: attrs(src), r0: r, r, st: clamp(src.fit ?? 1, .3, 1), en: 1, inj: 0, mr: 6, g: 0, as: 0, yel: 0, lock: 0, prot: 0, run: 0, rx: 0, burst: 0, burstCd: 0, re: -.3, slide: 0, slideCd: 0, poke: 0, pokeCd: 0, down: 0, think: 0, hold: 0, react: 0, dsign: 1 }); }
  // koşu hızı: hız özelliği, yorgunluk ve sakatlık
  spd(p) { return (6.9 + (clamp(p.a.hiz + this.home[p.t], 35, 99) - 50) * .047) * (.84 + .16 * p.st) * (p.inj ? p.inj > 1 ? .62 + .1 * Math.sin(clamp(p.sakT / p.sakT0, 0, 1) * Math.PI) : .84 - .12 * clamp(p.sakT / p.sakT0, 0, 1) : 1) * (p.ai || 1); }
  // yetenek + kondisyon: vuruş, pas ve ikili mücadelede kullanılan anlık güç
  eff(p, k) { return p.a[k] * .8 + p.r0 * .2 + (this.mo || 0) * (p.t ? -3.2 : 3.2) - (1 - p.st) * 16 - (p.inj ? 12 : 0) + (p.adj || 0) + (this.teams[p.t].mor || 0) + this.home[p.t]; }
  opp(t) { return this.teams[1 - t]; }
  // iç saha: tribün ev sahibini iter. Son bölümde gol gerekiyorsa destek büyür, fark açılınca azalır
  crowdLift() { const e = this.opt.ev; if (!e) return; const d = this.score[0] - this.score[1]; this.home[0] = e * (this.clock > 74 && d <= 0 && d > -3 ? 1.45 : d <= -3 ? .55 : 1) * EVK[0]; this.home[1] = -e * (this.clock > 74 && d === 0 ? 1.4 : 1) * EVK[1]; }
  z(v) { return v * ZK; }

  // ---------- kumandalar ----------
  addCtl(id, t, lock) { const c = { id, t, p: lock || this.teams[t].players[9], lock: lock || null, mv: null, to: null, sprint: false, man: 0, ax: 0, az: 1 }; this.ctl.push(c); this.levels(); return c; }
  dropCtl(id) { this.ctl = this.ctl.filter(c => c.id !== id); this.levels(); }
  // rakibin becerisi gerçek güç ve o anki kondisyondan gelir
  levels() {
    const any = this.ctl.length; this.teams.forEach((T, t) => { T.human = this.ctl.some(c => c.t === t); const L1 = T.players.filter(p => !p.off && !p.yerde), R = L1.reduce((s, p) => s + p.r0 - (1 - p.st) * 14, 0) / (L1.length || 1), foe = any && !T.human; T.ai = aiOf(R + (T.mor || 0) + this.home[t], foe ? this.lv.s : 0); for (const p of T.players) { p.adj = foe ? this.lv.adj : 0; p.r = clamp(p.r0 + p.adj + this.home[t] - (1 - p.st) * 10, 30, 99); p.ai = foe ? clamp(1 + this.lv.s * .22, .9, 1.05) : 1; p.max = this.spd(p); } });
  }
  ctlOf(p) { for (const c of this.ctl) if (c.p === p) return c; return null; }
  play(p, id, m = 0, at = 0) { p.an = id; p.at = at; p.am = m ? 1 : 0; p.ayr = 1; }
  strike(p, id, m) { this.play(p, id, m, CLIP[id].K[0].t * .75); }
  rate(p, v) { if (p) p.mr = clamp(p.mr + v, 1, 10); }

  // ---------- duran toplar ----------
  toKickoff(snap) {
    this.state = 'kickoff'; this.st = snap ? .7 : .8; this.label = ''; this.scorer = null; this.ofs = this.build = null;
    for (const p of this.all) { const d = this.teams[p.t].dir; this.calm(p); p.gx = p.bx * W * .82 * d; p.gy = Math.min(p.by * L * .82, p.role === 'F' ? -2.5 : -5) * d; if (p.role === 'K') p.gy = -d * (L - 1.4); if (p.t !== this.kickTeam && p.role === 'F') p.gy = -d * 10.5; }
    const k = this.teams[this.kickTeam].players.filter(p => p.role === 'F' && !p.off && !p.yerde)[0] || this.teams[this.kickTeam].players[9]; k.gx = 0; k.gy = -.7 * this.teams[k.t].dir; this.taker = k; this.offs(); this.doSubs(true); this.snap(); this.emit('cut'); this.freeBall(0, 0); Object.assign(this.official, { x: 9, y: 0 });
  }
  calm(p) { p.sira = null; p.zip = p.kayT = p.ayil = 0; p.slide = p.down = p.run = p.burst = p.poke = p.z = p.vz = p.tilt = p.lock = p.wall = 0; p.dv = null; p.an = null; if (p.off) p.down = 1e9; if (p.yerde) { p.down = 1e8; this.play(p, 't:yerde'); } }
  offs() { for (const p of this.all) if (p.off) { p.gx = -(W + 8.5); p.gy = (p.t ? 1 : -1) * 30; } else if (p.yerde) { const k = this.state === 'dead'; p.gx = k ? p.x : -W - 1.6; p.gy = k ? p.y : (p.t ? 1 : -1) * 16; } }
  freeBall(x, y) { Object.assign(this.ball, newBall(), { x, y, owner: null, by: null, recv: null, kind: '', kn: 0, kt: 0 }); this.queue = null; }
  dead(kind, t, x, y, label) {
    if (this.drill && !this.drill.arm) return this.drillEnd(0);
    this.state = 'dead'; this.st = { throw: .55, goalkick: .7, corner: 1.1, freekick: 1.2, penalty: 1.5 }[kind]; this.sp = { kind, t, x, y }; this.hava = null; this.label = label; this.queue = null; this.wind = null; this.dive = null; this.ofs = null; this.build = null; this.stops += { throw: .1, goalkick: .1, corner: .25, freekick: .5, penalty: 1 }[kind]; if (kind === 'corner') this.stats.corners[t]++;
    const d = this.teams[t].dir, ps = this.teams[t].players.filter(p => !p.off && !p.yerde), os = this.teams[1 - t].players.filter(p => !p.off && !p.yerde), gy = d * L, big = this.sp.big = !['throw', 'goalkick'].includes(kind);
    for (const p of this.all) { p.gx = p.x; p.gy = p.y; p.wall = 0; p.burst = 0; p.run = 0; p.slide = 0; if (big && !p.off && !(p.sira || p.an && p.down > .8)) p.down = Math.min(p.down, .4); }
    const near = (l, X, Y) => l.filter(p => p.role !== 'K' && !(p.down > 1.5 || p.inj > 1)).sort((a, b) => hyp(a.x - X, a.y - Y) - hyp(b.x - X, b.y - Y))[0], ok = os.find(p => p.role === 'K') || os[0], pk = ps.find(p => p.role === 'K') || ps[0]; let tk; ok.gx = 0; ok.gy = gy - d * .8; pk.gx = 0; pk.gy = -d * (L - 4);
    if (kind === 'goalkick') { tk = pk; tk.gx = x; tk.gy = y - d * .8; for (const p of this.all) if (p !== tk && p.role !== 'K') { const D = this.teams[p.t].dir; p.gx = p.bx * W * .8 * D; p.gy = p.t === t ? D * (p.by * L * .75 - 2) : D * (p.by * L * .7 + 4); } }
    else if (kind === 'corner') {
      tk = near(ps, x, y); tk.gx = x + Math.sign(x) * 1.5; tk.gy = y - d * .8; const A = ps.filter(p => p.role !== 'K' && p !== tk).sort((a, b) => b.by - a.by || b.a.fiz - a.a.fiz), D = os.filter(p => p.role !== 'K').sort((a, b) => a.by - b.by), S = [[-4, 6], [0, 8.5], [4, 6.5], [-1.5, 12], [7, 11], [-8, 16], [6, 20], [-8, 44], [8, 44]];
      A.forEach((p, i) => { const s = S[i] || [0, 45]; p.gx = s[0] + rnd(-1, 1); p.gy = gy - d * (s[1] + rnd(-.8, .8)); }); D.forEach((p, i) => { const s = [[-3, 4.5], [0, 6.5], [3.4, 5], [-1, 10], [6, 9.5], [-3.4, 1.6], [-7, 13], [5, 18], [0, 27], [0, 52]][i] || [0, 30]; p.gx = s[0] + rnd(-.6, .6); p.gy = gy - d * s[1]; });
    } else if (kind === 'freekick') {
      const a = Math.atan2(gy - y, -x), wall = this.sp.shootable = hyp(x, gy - y) < 38; tk = wall && !this.lockIn(t) ? ps.filter(p => p.role !== 'K' && !(p.down > 2.5)).sort((a, b) => b.a.sut - a.a.sut)[0] : near(ps, x, y); { const sl = tk.a.sol ? .5 : -.5; tk.gx = x - Math.cos(a + sl) * 3.1; tk.gy = y - Math.sin(a + sl) * 3.1; } const D = os.filter(p => p.role !== 'K').sort((p, q) => hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y)), n = this.opt.wall ?? (Math.abs(x) > 17 ? 3 : hyp(x, gy - y) < 27 ? 5 : 4);
      D.forEach((p, i) => { if (wall && i < n) { p.gx = x + Math.cos(a) * 9.4 - Math.sin(a) * (i - (n - 1) / 2) * .92; p.gy = y + Math.sin(a) * 9.4 + Math.cos(a) * (i - (n - 1) / 2) * .92; p.wall = 1; } else p.gy = d * Math.min(L - 7, Math.max(p.gy * d, y * d + 9)); });
      if (wall) ps.filter(p => p.role !== 'K' && p !== tk).sort((p, q) => q.by - p.by).slice(0, 5).forEach((p, i) => { p.gx = [-9, 9, -4, 5, 0][i] + rnd(-1, 1); p.gy = gy - d * [10, 10, 12, 13, 25][i]; });
    } else if (kind === 'penalty') { tk = this.lockIn(t) || ps.filter(p => p.role !== 'K').sort((a, b) => b.a.sut + b.r - a.a.sut - a.r)[0]; tk.gx = -1; tk.gy = gy - d * (SPOT + 3); let i = 0; for (const p of this.all) if (p !== tk && p.role !== 'K' && !p.off) { p.gx = -16 + (i % 10) * 3.5; p.gy = gy - d * (BOXD + 3 + (i % 2) * 2 + (i > 9 ? 3 : 0)); i++; } }
    else { tk = near(ps, x, y); tk.gx = x; tk.gy = y; ps.filter(p => p.role !== 'K' && p !== tk).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y)).slice(0, 2).forEach((p, i) => { p.gx = x - Math.sign(x) * (6 + i * 3); p.gy = clamp(y + d * (i ? -4 : 5), -L + 3, L - 3); }); }
    for (const p of os) if (p.role !== 'K' && !p.wall) { const q = hyp(p.gx - x, p.gy - y), m = kind === 'throw' ? 4.5 : 9; if (q < m) { p.gx = x + (p.gx - x) / (q || 1) * m; p.gy = y + (p.gy - y) / (q || 1) * m; } }
    this.offs(); this.taker = tk; for (const c of this.ctl) { c.ax = 0; c.az = 1.2; } this.doSubs(); this.emit('dead', { kind, t });
  }
  lockIn(t) { const c = this.ctl.find(c => c.t === t && c.lock && !c.lock.off); return c ? c.lock : null; }
  place(dt) {
    for (const p of this.all) {
      if (p.dv) { this.diving(p, dt); continue; } if (p.down > 0) { p.vx *= .9; p.vy *= .9; continue; } if (p.lock > 0 && p.an && p.sira) continue; const s = this.sp, al = p === this.taker, geri = al && s.f === 4, dx = p.gx - p.x, dy = p.gy - p.y, d = hyp(dx, dy), v = d < .08 ? 0 : Math.min(al ? (geri ? 2.3 : p.inj ? 4 : 8.6) : (p.inj ? 3.4 : 5.4 + p.i * .22 + (p.st > .5 ? .6 : 0)), (d > 2.5 ? 1.6 : .5) + d * 1.5), k = ease(al ? 7 : 5, dt); p.vx += ((d ? dx / d : 0) * v - p.vx) * k; p.vy += ((d ? dy / d : 0) * v - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; const bx = s && s.x - p.x, by = s && s.y - p.y; this.turn(p, d > .8 && !geri ? Math.atan2(dy, dx) : hyp(bx, by) > .3 ? Math.atan2(by, bx) : p.face, dt, d > .8 && !geri ? 9 : 6); if (p.wall && d < .4 && p.an !== 'h:baraj') this.play(p, 'h:baraj', p.i & 1);
    }
  }
  snap() { for (const p of this.all) { p.x = p.gx; p.y = p.gy; p.vx = p.vy = p.z = 0; p.dv = null; p.tilt = 0; p.face = Math.atan2(this.ball.y - p.y, this.ball.x - p.x); if (p.an && p.an[0] !== 't') p.an = null; } }

  // ---------- ofsayt ----------
  offLine(t) { const d = this.teams[t].dir; let a = -99, b = -99; for (const p of this.opp(t).players) if (!p.off) { const y = p.y * d; if (y > a) { b = a; a = y; } else if (y > b) b = y; } return Math.max(b, this.ball.y * d, 0); }
  offBy(q, line = this.offLine(q.t)) { return q.y * this.teams[q.t].dir - line; }
  markOff(p, free) { this.ofs = null; if (!this.opt.off || free) return; const line = this.offLine(p.t), m = new Map(); for (const q of this.teams[p.t].players) if (q !== p && !q.off && q.role !== 'K') { const e = this.offBy(q, line); if (e > -.6) m.set(q, e); } this.ofs = { t: p.t, m, line: line * this.teams[p.t].dir }; }
  // ofsayttaki oyuncu topa dokundu mu; bayrak kalkarsa true
  offCheck(p) {
    const o = this.ofs; if (!o || o.t !== p.t || !o.m.has(p)) { if (o && o.t !== p.t) this.ofs = this.build = null; return false; } const e = o.m.get(p), x = this.ref.exp, b = this.bias(p.t); this.ofs = null; const real = e > 0, flag = real ? rnd() < clamp(.55 + x * .025 + e * .35 - b * .3, 0, .995) : rnd() < clamp(.07 - x * .006 - b * .05, 0, .1);
    if (!flag) { if (real) this.build = { k: 'goal', real: false, p, e, line: o.line, why: 'ofsayt' }; return false; } this.stats.off[p.t]++; const L1 = this.lines[p.y * this.teams[p.t].dir > 0 && this.teams[p.t].dir > 0 ? 1 : 0]; L1.flag = 2; this.setCall({ k: 'offside', t: 1 - p.t, real, p, e, line: o.line, x: p.x, y: p.y }); this.emit('offside', { p, e, line: o.line }); this.emit('whistle', 1); this.dead('freekick', 1 - p.t, clamp(p.x, -W + 1, W - 1), clamp(p.y, -L + 2, L - 2), 'Ofsayt'); return true;
  }

  // ---------- vuruşlar ----------
  kick(p, kind, v, spin, recv, clip, mirror) {
    const b = this.ball, set = this.state === 'set' ? this.sp.kind : ''; if (kind !== 'shot') this.markOff(p, ['throw', 'goalkick', 'corner'].includes(set) || kind === 'loose'); b.owner = null; b.by = p; b.last = p.t; b.kind = kind; b.recv = recv || null; b.kt = 0; b.kn = 0; b.inNet = 0; b.tried.clear(); b.x0 = b.x; b.y0 = b.y; Object.assign(b, { vx: v.vx, vy: v.vy, vz: v.vz, wx: 0, wy: 0, wz: 0 }, spin); p.lock = .38; p.prot = 0; p.hold = 0; this.trajT = 0; this.queue = null; this.wind = this.hz = null;
    if (kind !== 'shot') p.face = Math.atan2(v.vy, v.vx); if (clip) this.strike(p, clip, mirror); if (this.state === 'set') this.state = 'play'; for (const q of this.all) if (q.wall) { q.wall = 0; if (q.an === 'h:baraj') q.an = null; if (kind === 'shot' && !q.off && rnd() < .88) { q.z = .01; q.vz = rnd(2.5, 3.5); q.zip = .6; this.play(q, 'h:barajz', rnd() < .5); } } this.hava = null;
    const c = this.ctlOf(p); if (c && !c.lock && recv && recv !== p && !this.ctlOf(recv)) { c.p = recv; c.man = 1.2; } const rc = recv && this.ctlOf(recv); if (rc) { rc.k0 = rc.mv ? { x: rc.mv.x, y: rc.mv.y } : null; rc.fresh = 0; rc.go = null; } this.emit('kick', { p, kind, power: hyp(v.vx, v.vy, v.vz) });
  }
  // o: {recv, curl, high, z, sp}
  doPass(p, tx, ty, o = {}) {
    const b = this.ball, T = this.teams[p.t], d0 = hyp(tx - b.x, ty - b.y), hum = !!this.ctlOf(p), e = d0 * .034 * (1.44 - this.eff(p, 'pas') / 100) * (this.pressure(p) ? 1.35 : 1) * (hum ? .75 : T.ai.err ** .6);
    tx = clamp(tx + gauss() * e, -W + .6, W - .6); ty = clamp(ty + gauss() * e, -L + .6, L - .6); const dx = tx - b.x, dy = ty - b.y, d = hyp(dx, dy) || .01, curl = clamp(o.curl || 0, -1, 1), set = this.state === 'set' ? this.sp.kind : '', hand = p.role === 'K' && p.hold > 0 || set === 'throw'; this.stats.pass[p.t]++;
    const beh = Math.cos(Math.atan2(dy, dx) - p.face), air = b.z > 1.3, m = Math.sin(Math.atan2(dy, dx) - p.face) > 0 ? 1 : 0;
    if (hand && p.role === 'K' && set !== 'throw' && d > 5 && d < 19 && rnd() < .6 && !this.opp(p.t).players.some(q => this.lane(b, dx, dy, d, q) < 1.6)) { b.z = .45; const sp = rollSpeed(d, 6.5); return this.kick(p, 'pass', { vx: dx / d * sp, vy: dy / d * sp, vz: 0 }, { wx: -dy / d * sp / BR * .8, wy: dx / d * sp / BR * .8, wz: 0 }, o.recv, 'h:gyuv', m); }
    if (hand && (d < 34 || set === 'throw')) { b.z = 2.5; const far = Math.min(1, (set === 'throw' ? 21 : 38) / d); const v = solveKick(b, { x: b.x + dx * far, y: b.y + dy * far, z: .5 }, clamp(9 + d * .45, 11, 23), { wx: 0, wy: 0, wz: 0 }, false, 4); return this.kick(p, 'pass', v, {}, o.recv, set === 'throw' ? (d > 13 ? 'h:tacu' : 'h:tac') : 'h:gat', m); }
    const cross = o.high || !o.low && Math.abs(b.x) > W * .42 && Math.abs(tx) < BOXW * .7 && ty * T.dir > L - 18 && b.y * T.dir > L - 38, block = !o.low && d > 13 && this.opp(p.t).players.some(q => q.role !== 'K' && this.lane(b, dx, dy, d, q) < 1.15);
    if (cross || o.lob || d > 40 && !o.low || hand || block && !hum && (d > 19 || rnd() < .5) || set === 'goalkick') {
      const sp = cross ? clamp(15 + d * .32, 17, 31) : clamp(13 + d * .4, 16, 36), z = cross ? rnd(2, 2.75) : .5, S = makeSpin(dx, dy, curl * 75, cross ? 8 : -22), v = solveKick(b, { x: tx, y: ty, z }, sp, { ...S, wz: S.wz * .95 }, !cross && d < 40 && (block || o.lob), 5); if (o.recv && !o.lob) o.recv.run = 0;
      return this.kick(p, cross ? 'cross' : 'loft', v, S, o.recv, hand ? 'h:gdeg' : cross ? pick(['h:orta', 'h:orta2']) : d < 22 ? 'h:pasa' : 'h:pasu', m);
    }
    const sp = clamp(rollSpeed(d, o.end ?? 8 + d * .12) * (o.sp || 1), 9, 33), a = Math.atan2(dy, dx) - curl * clamp(d / 40, .05, .42), S = { wx: -dy / d * sp / BR * .6, wy: dx / d * sp / BR * .6, wz: curl * 80 };
    this.kick(p, 'pass', { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: b.z > .5 ? -1 : d > 16 ? .8 : 0 }, S, o.recv, air ? 'h:pask' : b.z > .85 ? 'h:pasg' : beh < -.55 ? 'h:past' : rnd() < .03 ? 'h:pasr' : rnd() < .07 ? 'h:pasn' : pick(['h:pasi', 'h:pasi', 'h:pasd']), m);
  }
  // koşu yoluna pas
  doThrough(p, q, o = {}) { const d = this.teams[p.t].dir, b = this.ball, D = hyp(q.x - b.x, q.y - b.y), t = clamp(D / 17, .5, 1.9), lead = clamp(q.max * t * .95, 5, 17), room = L - 5 - q.y * d, k = Math.min(lead, Math.max(2, room)); q.run = 2.2; q.rx = -q.x * .02; this.doPass(p, q.x + q.vx * .15 - q.x * .06, q.y + d * k, { recv: q, low: !o.lob, lob: o.lob, curl: o.curl, sp: o.sp || .97 }); }
  // topu öne vurup rakibi geçme
  knock(p, a) { const b = this.ball, sp = 13.5; p.face = a; this.play(p, 'h:sprint'); this.kick(p, 'knock', { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: .5 }, { wx: -Math.sin(a) * 30, wy: Math.cos(a) * 30 }, p, null); p.lock = .12; p.burst = 1; p.bdir = a; p.burstCd = 2.4; const c = this.ctlOf(p); if (c) c.p = p; this.emit('burst', { p }); return true; }
  lane(b, dx, dy, d, q) { const u = ((q.x - b.x) * dx + (q.y - b.y) * dy) / (d * d); return u < .08 || u > .92 ? 9 : hyp(b.x + dx * u - q.x, b.y + dy * u - q.y); }
  // s yönündeki kaleyi koruyan kaleci
  keeper(s) { const T = this.state === 'pens' ? this.teams[1 - this.pens.turn] : this.teams.find(t => t.dir === -s); return T.players.find(p => p.role === 'K' && !p.off) || T.players[0]; }
  pressure(p) { for (const q of this.opp(p.t).players) if (hyp(q.x - p.x, q.y - p.y) < 2.1 && !(q.down > 0)) return true; return false; }
  shotType(p, o, s) {
    const b = this.ball, z = b.z, dg = hyp(b.x, s * L - b.y), fg = Math.sin(p.face) * s, R = rnd(), sp = this.spec && this.spec.t === p.t ? this.spec : null, g = this.keeper(s), out = hyp(g.x, s * L - g.y), fl = p.a.yild > 3 ? 1.5 : 1;
    if (o.pen) return o.mod === 'chip' || o.pow < .22 && R < .7 ? 'pane' : o.mod === 'power' ? 'power' : R < .6 ? 'plase' : 'sut';
    if (z > 1.45) { if (z < 2.3 && !(p.z > .12) && (sp || fg < -.1 && R < .24 * fl || R < .06 * fl)) return rnd() < .35 ? 'makas' : 'rov'; if (fg < -.2 && rnd() < .45) return 'kafg'; if (Math.abs(b.x) > 2.2 && dg < 7.5 && R < .5) return pick(['kafo', 'kafs']); return R < .45 ? 'kafy' : 'kafa'; }
    if (z > .8) { if (sp || R < .05 * fl) return pick(['akre', 'rov', 'donv']); return dg < 13 && R < .38 ? 'kafu' : R < .56 ? 'vole' : R < .7 ? 'donv' : R < .82 ? 'makas' : 'gogv'; }
    if (z > .45) return dg < 4.5 && R < .5 ? 'diz_' : R < .55 ? 'vole' : 'yari';
    if (o.mod === 'power') return 'power'; if (o.mod === 'chip') return 'asir'; if (sp) return sp.id; const set = this.state === 'set'; if (o.mod === 'fine') return R < .12 * fl ? 'triv' : 'plase';
    if (!set && !o.hum && out > 4.5 && dg > out + 3 && dg < 45 && Math.abs(o.curl || 0) < .3 && R < .6) return 'asir'; if (!set && fg < -.45 && dg < 10) return 'topk';
    if (Math.abs(o.curl || 0) > .3) return R < .16 ? 'triv' : 'plase'; if (R < .02 * fl && !set) return 'rabo'; if (R < .045 && !set) return 'bur'; if (!set && dg < 6.5 && R < .3) return 'kay_v'; if (dg > 24 && R < .22) return 'knuc'; if (o.pow > .85 && R < .3) return 'fuze'; return o.pow > .5 ? 'sut' : 'plase';
  }
  // o: {pow 0..1, curl -1..1, pen, side, err, type, mod}
  doShot(p, x, z, o = {}) {
    const b = this.ball, T = this.teams[p.t], s = o.side || T.dir, d = hyp(x - b.x, s * L - b.y), pow = o.pow ?? .7, hum = !!o.hum, id = o.type || this.shotType(p, { ...o, pow }, s), K = SHOT[id], head = id.startsWith('kaf'), q = head ? this.eff(p, 'sut') * .4 + this.eff(p, 'fiz') * .6 : this.eff(p, 'sut'), aid = hum ? this.lv.he * (o.pen || this.state === 'set' ? .8 : 1 + Math.max(0, hyp(p.vx, p.vy) - 5) * .05) : T.ai.err ** .55, set0 = this.state === 'set' || o.pen, hava = ['rov', 'makas', 'topk', 'kafg', 'akre', 'donv'].includes(id) || head, ters = set0 || hava ? 0 : Math.max(0, Math.abs(adiff(Math.atan2(s * L - b.y, x - b.x), p.face)) - 1.15), tat = hum && !set0 ? (pow > .52 && pow < .84 ? .84 : 1) : 1; // gövde kaleye dönük değilse isabet ve hız düşer; ölçülü güçte isabet artar
    if (this.state === 'play' && b.owner === p && !o.go && !o.pen && b.z < .6) { this.hz = { p, x, z, t: id === 'power' || id === 'fuze' ? .16 : id === 'asir' || id === 'plase' ? .1 : .085, o: { ...o, type: id, go: 1 } }; p.lock = .14; p.prot = Math.max(p.prot, .12); this.play(p, 'h:' + (id === 'power' ? 'fuze' : id), this.ayakSec(p, x, s)); return; }
    const kys = !set0 && !head && !hava && !this.drill && rnd() < ENV.s.kay * (hum ? 1.5 : 2.4); // ıslak ya da karlı zeminde destek ayağı kayabilir
    const iv = set0 ? 0 : (p.mom || 0) * Math.max(0, Math.cos(adiff(Math.atan2(s * L - b.y, x - b.x), p.face))), ayak = this.ayakSec(p, x, s, set0 || hava), zayif = ayak !== (p.a.sol ? 1 : 0); // yetenek farkı belirgin: 60'lık oyuncu 90'lığın iki katı sapar; zayıf ayak ve hızlı koşu isabeti düşürür, ivme topu sertleştirir
    const e = (.46 + d * .058) * Math.max(.5, 1.96 - q * .0148) * (1 + iv * .12) * (zayif && !head ? 1.16 : 1) * K[2] * (this.pressure(p) ? 1.25 : 1) * (o.err || 1) * aid * (o.pen ? .45 : 1) * (.8 + pow * .35) * (1 + ters * .7) * tat * (this.spec && this.spec.id === id ? .7 : 1) * (kys ? 1.75 : 1);
    let X = x + gauss() * e, Z = Math.max(.3, z + gauss() * e * .75 + (pow > .9 ? rnd(.35) : 0)); if (id === 'kafy') Z = .3; if (id === 'asir') Z = rnd(1, 1.9); if (id === 'pane') { X *= .15; Z = rnd(1, 1.7); }
    let sp = (21.6 + q * .123) * (.76 + .3 * pow) * (1 + iv * .05) * (zayif && !head ? .94 : 1) * K[1] * (1 - Math.min(.3, ters * .22)); const curl = clamp(o.curl || 0, -1, 1), S = makeSpin(X - b.x, s * L - b.y, curl * 88 * K[3], K[4]); let v = solveKick(b, { x: X, y: s * (L + .1), z: Z }, sp, { ...S, wz: S.wz * .93 }, id === 'asir' || id === 'pane', 6);
    // serbest vuruşta yükseğe nişan alan usta, topu barajın üstünden aşırır: gerekirse daha yavaş ve kavisli vurur
    if (this.state === 'set' && this.sp.kind === 'freekick' && z > 1.35 && id !== 'power' && id !== 'fuze' && rnd() < (hum ? .55 : .35) + (q - 60) * .009) for (let i = 0; i < 9 && this.wallHit(v, S); i++) v = solveKick(b, { x: X, y: s * (L + .1), z: Math.min(Z, GH - .3) }, sp *= .95, { ...S, wz: S.wz * .93 }, false, 6);
    this.stats.shots[p.t]++; this.shotLive = p.t; const side = head || hava ? Math.sin(Math.atan2(s * L - b.y, X - b.x) - p.face) > 0 : ayak; p.face0 = p.face; if (id !== 'rov' && id !== 'makas' && id !== 'topk' && id !== 'kafg' && id !== 'akre') p.face = Math.atan2(v.vy, v.vx); else p.face = Math.atan2(-v.vy, -v.vx);
    this.kick(p, 'shot', v, S, null, 'h:' + (id === 'power' ? 'fuze' : id), side); if (id === 'knuc') b.kn = 1; b.type = id; if (head && id !== 'kafu') this.kafaOyna(p, Math.atan2(v.vy, v.vx)); if (['rov', 'makas', 'kafu', 'akre', 'kay_v'].includes(id)) { p.down = CLIP['h:' + id].T - .2; p.lock = 1; } else if (head) p.lock = .5; if (this.spec && this.spec.t === p.t) this.spec = null; b.pen = o.pen ? 1 : 0; if (kys) this.kay(p, 'vur'); const c = this.ctlOf(p); if (c) c.man = Math.max(c.man, .8);
    const g = this.keeper(s); g.react = o.pen ? this.dive != null ? rnd(.02, .1) : rnd(.21, .44) : TUNE.react - .02 + rnd(.2) + (rnd() < .1 ? .12 : 0) + (88 - this.eff(g, 'fiz') * .3 - g.r * .7) * .0036 + (this.teams[g.t].human ? 0 : this.teams[g.t].ai.gk) + (head ? -.03 : 0) - (hum && !o.pen ? this.lv.gk * TUNE.gkr : 0); if (!o.pen) g.react *= clamp(d / 17, .6, 1); g.guess = null; g.seen = 0; g.sharp = hum && !o.pen ? this.lv.gk : 0;
    if (o.pen && this.dive == null) g.guess = rnd() < .08 ? X : pick([-3.1, -2.4, 0, 2.4, 3.1]); this.emit('shot', { p, id, name: K[0], sp: !!K[5] });
  }

  // vuruşta hangi ayak: güçlü ayak, hedef iyice ters taraftaysa zayıf ayak (0 sağ, 1 sol)
  ayakSec(p, x, s, serbest) { const g = p.a.sol ? 1 : 0; if (serbest) return g; const u = adiff(Math.atan2(s * L - this.ball.y, x - this.ball.x), p.face); return g ? (u > .55 ? 0 : 1) : (u < -.55 ? 1 : 0); }
  wallHit(v, S) { const B = this.all.filter(p => p.wall); if (!B.length) return false; const c = Object.assign(copyBall(this.ball), v, S); for (let i = 0; i < 140; i++) { stepAir(c, PDT); for (const p of B) if (hyp(c.x - p.x, c.y - p.y) < .72 && c.z < 3.06) return true; } return false; }

  // ---------- oyuncu girişi ----------
  aimer(c) {
    const b = this.ball, o = b.owner; if (this.wind || this.hz && this.hz.p === o) return null;
    if (this.state === 'pens') return this.pens.ready ? (this.pens.turn === c.t ? this.taker : 'dive') : null;
    if (this.state === 'set') return this.taker.t === c.t ? (c.lock && this.taker !== c.lock ? null : this.taker) : this.sp.kind === 'penalty' && (!c.lock || c.lock.role === 'K') ? 'dive' : null; if (this.state !== 'play') return null;
    if (o) return o.t === c.t && (!this.ctlOf(o) || o === c.p) && (!c.lock || o === c.p) ? o : null; return b.recv && b.recv.t === c.t && b.kind !== 'shot' && (b.recv === c.p || !c.lock && !this.ctlOf(b.recv)) ? b.recv : null;
  }
  // takım hücumda mı (tuşların anlamı buna göre değişir)
  attacking(c) { const b = this.ball; if (this.state === 'set' || this.state === 'pens') return this.aimer(c) !== 'dive' && !!this.aimer(c); if (b.owner) return b.owner.t === c.t; return b.recv ? b.recv.t === c.t : false; }
  // tuş ve kol komutları. a: {k, pow, mod, m:[x,y], ...}
  act(c, a) {
    { const H = this.hava, q = H && H.k[c.t]; if (q && q.p === c.p && ['shoot', 'pass', 'cross', 'thru', 'sw'].includes(a.k) && q.t < .5 && q.t > .03) { c.p.ziT = .8; this.emit('zaman', { p: c.p }); } }
    const m = a.m && hyp(a.m[0], a.m[1]) > .2 ? { x: a.m[0], y: a.m[1] } : null, b = this.ball, k = a.k;
    if (k === 'sw') return this.swipe(c, a); if (k === 'tap') return this.tap(c, a.x, a.y); if (k === 'sl') return this.slideTo(c, a.x, a.y); if (k === 'q') return this.switchTo(c, a.yon ? m : null); if (k === 'appeal') return this.appeal(c.t);
    if (k === 'ps') { const p = this.aimer(c); if (p && p !== 'dive' && this.state !== 'pens' && (b.owner || this.state === 'set')) this.doPass(p, a.x, a.y, { recv: this.assist(p, a.x, a.y), high: a.high }); return true; }
    if (k === 'gdive') { if (this.aimer(c) === 'dive') { this.dive = clamp((m ? m.x : 0) * 3.7, -3.7, 3.7); this.diveH = a.up ? 1 : .4; } return true; }
    if (k === 'fall') return this.simulate(c.p);
    if (k === 'tackle') return this.poke(c.p, m); if (k === 'slide') { const p = c.p, D = m || { x: Math.cos(p.face), y: Math.sin(p.face) }; return this.slideTo(c, p.x + D.x * 5, p.y + D.y * 5); }
    const p = this.aimer(c); if (!p && !b.owner && this.state === 'play' && ['shoot', 'pass', 'cross', 'thru'].includes(k)) { this.queue = { c, a, T: this.t }; return true; } if (!p || p === 'dive') { if (c.lock && b.owner && b.owner.t === c.t && b.owner !== c.p) { if (k === 'shoot') b.owner.nudge = { k: 'shoot', t: 1.5 }; else { c.want = { t: 1.6, thru: k === 'thru', high: k === 'cross' }; this.emit('want', { p: c.p }); } return true; } return false; }
    const s = this.teams[p.t].dir, set = this.state === 'set' ? this.sp.kind : ''; if (this.state === 'pens' || set === 'penalty') { if (k !== 'shoot') return false; const X = clamp((m ? m.x : 0) * 1.05, -1, 1) * (GW - .35) + (m ? 0 : rnd(-.6, .6)), Z = a.az ?? .35 + clamp(a.pow, 0, 1) * 2.1, f = () => this.doShot(p, a.ax ?? X, Z, { side: this.state === 'pens' ? 1 : s, pen: true, hum: 1, pow: clamp(.35 + a.pow * .65, .2, 1), mod: a.mod, err: a.pow > .92 ? 1.7 : 1 }); this.run(p, f); if (this.state === 'pens') { this.pens.ready = false; this.pens.done = true; this.pens.over = false; } return true; }
    if (!b.owner && this.state !== 'set') { this.queue = { c, a, T: this.t }; return true; }
    if (k === 'skill') return this.trick(p, m, a.id); if (k === 'knock') return b.owner && p.role !== 'K' && p.burstCd <= 0 ? this.knock(p, m ? Math.atan2(m.y, m.x) : p.face) : false;
    if (k === 'shoot') return this.humanShot(c, p, a, m, set); const D = m || { x: Math.cos(p.face), y: Math.sin(p.face) }, pw = clamp(a.pow || 0, 0, 1);
    if (k === 'cross') {
      const inHalf = b.y * s > this.z(6), wide = Math.abs(b.x) > W * .28; if (set === 'corner' || inHalf && (wide || set === 'freekick')) { // orta
        const far = m ? (m.x * -Math.sign(b.x) > .55 ? 1 : m.x * -Math.sign(b.x) < -.1 ? -1 : 0) : 0, L1 = this.teams[p.t].players.filter(q => q !== p && !q.off && q.role !== 'K' && q.y * s > L - BOXD - 5 && Math.abs(q.x) < BOXW), tx = -Math.sign(b.x || 1) * (far * 4.2 + (pw - .4) * 7), ty = s * (L - 8 + (far < 0 ? 2 : 0)); let q = null, bd = 1e9; for (const t of L1) { const e = hyp(t.x - tx, t.y - ty); if (e < bd) { bd = e; q = t; } }
        const X = q ? lerp(tx, q.x + q.vx * .8, .72) : tx, Y = q ? lerp(ty, clamp((q.y + q.vy * .8) * s, L - 15, L - 4) * s, .72) : ty; if (a.low) this.doPass(p, X, Y, { recv: q, low: 1, sp: 1.25 }); else this.doPass(p, X, Y, { recv: q, high: 1, curl: clamp(-Math.sign(b.x) * s * .35, -1, 1) }); return true;
      }
      const q = this.mate(p, D, { d: lerp(20, 58, pw), w: .3 }); if (q) this.doPass(p, q.x + q.vx * .9, q.y + q.vy * .9 + s * 1.5, { recv: q, lob: 1 }); else this.doPass(p, b.x + D.x * lerp(20, 50, pw), b.y + D.y * lerp(20, 50, pw), { lob: 1 }); return true;
    }
    if (k === 'thru') { const q = this.mate(p, m || { x: 0, y: s }, { d: lerp(10, 45, pw), w: .12, fwd: s }); if (q) this.doThrough(p, q, { lob: a.lob, sp: .9 + pw * .25 }); else this.doPass(p, b.x + D.x * 16, b.y + D.y * 16, { low: 1 }); return true; }
    const q = this.mate(p, D, { d: lerp(6, 40, pw), w: pw > .15 ? .4 : .12 }); if (q) { const t = hyp(q.x - b.x, q.y - b.y) / 19; this.doPass(p, q.x + q.vx * t, q.y + q.vy * t, { recv: q, low: set !== 'goalkick' && !(p.role === 'K' && p.hold > 0), sp: .94 + pw * .28, curl: a.curl || 0 }); } else this.doPass(p, b.x + D.x * 12, b.y + D.y * 12, { low: 1 }); return true;
  }
  // nişan desteği: direğin az dışına giden nişanı içeri alır, kalecinin üstüne gideni köşeye doğru biraz iter. ns: 0 kapalı, 1 hafif, 2 güçlü
  goalAid(g, s, ns = 1, pen) {
    if (!ns) return g; const k = ns > 1 ? .85 : .5, R = GW - .4; let { x, z } = g; if (Math.abs(x) > R) x = lerp(x, Math.sign(x) * R, k); else if (!pen) { const kx = this.keeper(s).x, d = x - kx; if (Math.abs(d) < 1.5) x = clamp(x + (Math.abs(d) > .2 ? Math.sign(d) : kx > 0 ? -1 : 1) * (1.5 - Math.abs(d)) * k * .7, -R, R); } if (z > GH - .3) z = lerp(z, GH - .4, k); return { x, z };
  }
  // yön çubuğu kale içinde köşe seçer. m: yön, a: {pow, mod, curl, ns}
  shotAim(m, a, s) {
    const b = this.ball, pow = clamp(a.pow, 0, 1), dy = s * L - b.y; let x, z, curl = a.curl || 0;
    if (m) { const u = m.y * s; x = u > .2 ? b.x + m.x / u * Math.abs(dy) : Math.sign(m.x) * GW * 1.1; x = clamp(x, -GW * .8, GW * .8); if (Math.abs(m.x) > .3) x = lerp(x, Math.sign(m.x) * GW * .76, .75); else x = lerp(x, (Math.abs(b.x) > 3 ? Math.sign(b.x) : this.keeper(s).x > 0 ? -1 : 1) * GW * .7, .7); } else x = (this.keeper(s).x > 0 ? -1 : 1) * GW * .66;
    z = .3 + pow ** 1.5 * 1.5 + (pow > .95 ? (pow - .95) * 4 : 0); if (a.mod === 'fine') { z = Math.min(z, 2.1); curl = curl || clamp((x > b.x ? 1 : -1) * s * .55, -1, 1); } if (a.mod === 'low') z = .3; return { ...this.goalAid({ x, z }, s, a.ns), curl };
  }
  humanShot(c, p, a, m, set) {
    const b = this.ball, s = this.teams[p.t].dir, pow = clamp(a.pow, 0, 1); if (set === 'throw' || p.role === 'K' && p.hold > 0 || set === 'goalkick') { const D = m || { x: 0, y: s }, q = this.mate(p, D, { d: lerp(20, 60, pow), w: .3 }); this.doPass(p, q ? q.x : b.x + D.x * 35, q ? q.y : b.y + D.y * 35, { recv: q, lob: set !== 'throw' }); return true; }
    const { x, z, curl } = a.ax !== undefined ? { x: a.ax, z: a.az, curl: a.curl || 0 } : this.shotAim(m, a, s);
    const f = () => this.doShot(p, x, z, { hum: 1, pow: a.mod === 'power' ? 1 : .35 + pow * .65, curl, mod: a.mod, err: (1 + Math.max(0, pow - .92) * 1.2) * AID[a.ns ?? 1] }); if (set === 'freekick') this.run(p, f); else f(); return true;
  }
  // yöne en uygun arkadaş
  mate(p, D, o) { const b = this.ball, l = hyp(D.x, D.y) || 1, line = this.opt.off ? this.offLine(p.t) : 1e9; let q = null, bs = 1e9; for (const t of this.teams[p.t].players) { if (t === p || t.off || t.down > 1) continue; const dx = t.x + t.vx * .3 - b.x, dy = t.y + t.vy * .3 - b.y, d = hyp(dx, dy) || 1, cs = (dx * D.x + dy * D.y) / (d * l); if (cs < .3) continue; let s = d * .32 + (1 - cs) * 46 + Math.abs(d - o.d) * o.w + (t.role === 'K' ? 14 : 0); if (o.fwd) { s -= clamp((t.y - b.y) * o.fwd, -10, 22) * .35; if (this.offBy(t, line) > .1) s += 7; } if (s < bs) { bs = s; q = t; } } return q; }
  // fareyle ve parmakla vuruş. s: {x, y, goal:{x,z}|null, curl, pow, dx}
  swipe(c, s) {
    const p = this.aimer(c); if (!p) return false; if (p === 'dive') { this.dive = clamp(s.dx * 3.7, -3.7, 3.7); this.diveH = s.up || .5; return true; }
    if (this.state === 'pens') { if (!s.goal) return false; this.run(p, () => this.doShot(p, s.goal.x, s.goal.z, { side: 1, pen: true, hum: 1, curl: s.curl, pow: s.pow })); this.pens.ready = false; this.pens.done = true; this.pens.over = false; return true; }
    if (!this.ball.owner && this.state !== 'set') { this.queue = { c, a: { ...s, k: 'sw' }, T: this.t }; return true; }
    const set = this.state === 'set' ? this.sp.kind : '', b = this.ball;
    if (s.goal && set !== 'throw' && set !== 'goalkick' && !(p.role === 'K' && p.hold > 0)) { const f = () => this.doShot(p, s.goal.x, s.goal.z, { hum: 1, curl: s.curl, pow: s.pow, pen: set === 'penalty', mod: s.mod, err: AID[s.ns ?? 1] }); if (set === 'penalty' || set === 'freekick') this.run(p, f); else f(); return true; }
    if (set === 'penalty') return false;
    let r = s.to === undefined ? this.assist(p, s.x, s.y) : this.teams[p.t].players[s.to] || null; if (r && (r === p || r.off)) r = null; let tx = s.x, ty = s.y; if (r) { const k = hyp(r.x - b.x, r.y - b.y) / 19; tx += (clamp(r.x + r.vx * k, -W + 1, W - 1) - tx) * .18; ty += (r.y + r.vy * k - ty) * .18; } else r = this.runner(p, tx, ty); const gap = r ? hyp(r.x - tx, r.y - ty) : 9; // arkadaş uzaktaysa top imlecin orada yavaşlar
    this.doPass(p, tx, ty, { recv: r, curl: s.curl, high: set === 'corner', end: gap > 2.5 ? Math.max(3, 8 - gap * .5) : undefined }); return true;
  }
  // duran topta kısa koşu, sonra vuruş
  run(p, f) { this.wind = { t: .42, p, f }; }
  // yalnız nişan alınan yöndeki arkadaş seçilir (yaklaşık 40 derece); arkada kalan seçilmez
  assist(p, x, y, ok) { const b = this.ball, ax = x - b.x, ay = y - b.y, al = hyp(ax, ay) || 1; let best = null, bd = 9; for (const q of this.teams[p.t].players) if (q !== p && !q.off) { const d = Math.min(hyp(q.x - x, q.y - y), hyp(q.x + q.vx * .8 - x, q.y + q.vy * .8 - y)), qx = q.x - b.x, qy = q.y - b.y; if (d > 1.5 && (qx * ax + qy * ay) / (al * (hyp(qx, qy) || 1)) < .77 || ok && !ok(q)) continue; if (d < bd) { bd = d; best = q; } } return best; }
  // pasın düşeceği yere en yakın arkadaş: nişan hattında kimse yoksa topa o koşar
  runner(p, x, y) { const line = this.opt.off ? this.offLine(p.t) : 1e9; let r = null, bd = 1e9; for (const q of this.teams[p.t].players) { if (q === p || q.off || q.down > 1) continue; const d = hyp(q.x + q.vx * .4 - x, q.y + q.vy * .4 - y) + (q.role === 'K' ? 8 : 0) + (this.offBy(q, line) > .1 ? 10 : 0); if (d < bd) { bd = d; r = q; } } return r; }
  near(t, x, y, R, skip) { let q = null; for (const m of this.teams[t].players) if (m !== skip && !m.off) { const d = hyp(m.x - x, m.y - y); if (d < R) { R = d; q = m; } } return q; }
  // boşa ya da oyuncuya dokunma
  tap(c, x, y) {
    const b = this.ball, a = this.aimer(c);
    if (a && a !== 'dive' && (b.owner || this.state === 'set') && this.state !== 'pens') {
      const q = this.near(c.t, x, y, 2.7, a); if (q && this.state === 'set' && this.sp.kind === 'penalty') return;
      if (q) { const k = hyp(q.x - b.x, q.y - b.y) / 19; this.doPass(a, q.x + q.vx * k, q.y + q.vy * k, { recv: q, high: this.state === 'set' && this.sp.kind === 'corner' }); return 'pass'; }
      if (b.owner && a.role !== 'K') return this.trick(a, { x: x - a.x, y: y - a.y }) ? 'burst' : ''; return;
    }
    if (this.state !== 'play') return; const q = this.near(c.t, x, y, 2.9); if (q && !this.ctlOf(q) && !c.lock) { c.p = q; c.man = 5; this.emit('select', { c, p: q }); return 'select'; }
    if (b.owner && b.owner.t === c.t && b.owner !== c.p && !this.ctlOf(b.owner)) { const k = c.p, o = b.owner; this.doPass(o, k.x + k.vx * .5, k.y + k.vy * .5, { recv: k }); return 'call'; }
    c.go = { x, y, t: 1.1 }; return 'go';
  }
  // çalım: yön çubuğuna göre hareket seçilir, yetenek yıldızı yetmeyen hareket çıkmaz
  trick(p, m, want) {
    if (p.burstCd > 0 || p.lock > 0) return false; const D = m || { x: Math.cos(p.face), y: Math.sin(p.face) }, a = Math.atan2(D.y, D.x), rel = Math.cos(a - p.face), way = rel > .6 ? 'i' : rel < -.5 ? 'g' : 'y', q = this.opp(p.t).players.filter(q => q.role !== 'K' && !(q.down > 0) && hyp(q.x - p.x, q.y - p.y) < 3.4)[0], ok = Object.keys(TRICK).filter(k => TRICK[k][1] <= p.a.yild && TRICK[k][2] === way), id = want && TRICK[want] && TRICK[want][1] <= p.a.yild ? want : ok.length ? pick(ok) : 'makasc';
    const ben = this.eff(p, 'cal') * .75 + p.a.hiz * .1 + p.r0 * .15, o1 = q ? this.eff(q, 'def') * .7 + q.r0 * .2 + q.a.hiz * .1 : 0, fark = ben - o1 + TRICK[id][1] * 1.6 + (p.mom || 0) * 4 - (q && (q.mom || 0) > .6 ? -5 : 0), zor = clamp((74 - ben) * .006 + TRICK[id][1] * .018 - .04, 0, .3); p.bdir = a; p.burst = way === 'g' ? .45 : .62 + clamp((ben - 60) * .009, 0, .34); p.burstCd = 2.05 - clamp((ben - 60) * .014, 0, .5); p.prot = .55; p.st = Math.max(.1, p.st - .004);
    // ayağına dolanma: zor hareketi beceremeyen oyuncu topu kaçırır
    if (rnd() < zor) { this.play(p, 'h:' + id, rnd() < .5); p.ayr = .85; this.loose(p, Math.cos(a) * rnd(3, 7) - p.vy * .3, Math.sin(a) * rnd(3, 7) + p.vx * .3, rnd(.4)); p.lock = .42; p.burst = 0; this.emit('trick', { p, name: TRICK[id][0], win: false, kacti: 1 }); return true; }
    const win = !q || rnd() < clamp(.52 + fark * .014, .14, .95), tam = win && rnd() < clamp(.12 + fark * .012, .05, .6); this.play(p, 'h:' + id, rnd() < .5); p.ayr = clamp(.82 + (ben - 50) * .0085, .8, 1.25); if (tam) { p.burst += .18; p.prot = .8; } if (q) { if (win) { q.lock = tam ? 1 : .62; this.rate(p, .06); if (rnd() < (tam ? .6 : .14)) { q.down = .7; this.play(q, 'h:' + pick(['sendel', 'sendel2', 'dus2']), rnd() < .5); } else this.play(q, 'h:aldan', rnd() < .5); } else p.prot = .1; } this.emit('trick', { p, name: TRICK[id][0], win, tam }); return true;
  }
  // ayakta müdahale
  poke(p, m) { if (this.state !== 'play' || p.role === 'K' || p.down > 0 || p.pokeCd > 0 || p.slide > 0) return false; p.poke = .32; p.pokeCd = .75; const b = this.ball, a = m && hyp(b.x - p.x, b.y - p.y) > 2.6 ? Math.atan2(m.y, m.x) : Math.atan2(b.y - p.y, b.x - p.x); p.face = a; p.vx += Math.cos(a) * 3.2; p.vy += Math.sin(a) * 3.2; this.play(p, 'h:ayak'); return true; }
  slideTo(c, x, y) { const p = c.p; if (this.state !== 'play' || p.role === 'K' || p.down > 0 || p.slideCd > 0 || this.ball.owner && this.ball.owner.t === c.t) return false; this.slide(p, Math.atan2(y - p.y, x - p.x), hyp(x - p.x, y - p.y)); c.man = 3; return true; }
  slide(p, a, dist = 4) { p.sdir = a; p.slide = clamp(dist / 11.5, .3, .72); p.slideCd = 1.5; p.hitB = 0; this.play(p, rnd() < .75 ? 'h:kay' : 'h:kay2', rnd() < .5); this.wear.add(p.x + Math.cos(a) * 2, p.y + Math.sin(a) * 2, this.opt.surf === 'dry' ? .05 : .1); this.emit('slide', { p }); }
  // topa en yakın arkadaşa geçer; kumandadaki zaten en yakınsa sıradakine. Sağ çubukta m yönündeki oyuncu seçilir
  switchTo(c, m) { if (c.lock) return; const b = this.ball, me = c.p, l = this.teams[c.t].players.filter(p => p !== me && p.role !== 'K' && !p.off && !(p.down > 0) && !this.ctlOf(p)).map(p => { const dx = p.x - me.x, dy = p.y - me.y, d = hyp(dx, dy) || 1; return [m ? d * .5 + (1 - (dx * m.x + dy * m.y) / (d * hyp(m.x, m.y))) * 30 : hyp(p.x - b.x, p.y - b.y), p]; }).sort((p, q) => p[0] - q[0]); if (l[0]) { c.p = l[0][1]; c.man = 3; this.emit('select', { c, p: c.p }); } }

  // ---------- hakem, VAR, itiraz, kendini atma ----------
  bias(t) { return (this.opt.bias ? (t === (this.opt.bt || 0) ? 1 : -1) * this.opt.bias : 0) + (this.opt.ev ? (t ? -.05 : .05) * this.opt.ev : 0); } // hakem satın alındıysa 0. takım lehine
  setCall(c) { this.call = Object.assign({ T: this.t, n: (this.call ? this.call.n : 0) + 1 }, c); }
  foul(p, o, how) {
    const d = this.teams[o.t].dir, x = o.x, y = o.y, box = this.inBox(x, y, d), beh = Math.cos((p.slide > 0 ? p.sdir : p.face) - o.face) > .6, R = this.ref, b = this.bias(o.t), real = how !== 'yok'; const see = real ? rnd() < clamp(.84 + R.exp * .014 + b * .15 - (box ? .05 : 0), .2, 1) : true;
    if (!see) { this.setCall({ k: box ? 'nopen' : 'nofoul', t: p.t, real: false, p, o, x, y }); this.emit('nocall', { p, o, box }); if (box && this.opt.varOn) this.later = { T: 1.1, c: this.call }; return false; }
    this.stats.fouls[p.t]++; let card = 0; const hard = (how === 'kay' ? .14 : 0) + (beh ? .24 : .05) + R.strict * .012 - b * .12; if (real && rnd() < hard) card = ++p.yel >= 2 || rnd() < (beh && how === 'kay' ? .12 : .025) ? 2 : 1; if (card) this.booking(p, card);
    const sk = real && rnd() < ({ kay: .1, ayak: .03, hava: .05 }[how] || 0) * (card === 2 ? 2.2 : 1) * (1.25 - o.st * .35) * ENV.s.sak; this.rate(p, -.08);
    this.setCall({ k: box ? 'pen' : 'foul', t: o.t, real, p, o, x, y, card }); this.emit('foul', { p, o, card, box }); this.play(this.official, card ? (card === 2 ? 't:hk3' : 't:hk2') : box ? 't:hk5' : 't:hk1'); if (!(p.down > 0)) this.play(p, pickR('angry')); else this.sirala(p, [p.an || 'h:kay', pickR('angry')]);
    if (!(sk && this.sakatla(o, rnd() < .55 ? 1 : rnd() < .78 ? 2 : 3, how))) { const f = o.an && o.an.startsWith('h:dus') ? o.an : 'h:dus', m = o.am, kl = pick(['h:kalky', 'h:kalky2', 'h:kalky3', 'h:kalky4']); o.down = CLIP[kl].T + rnd(1.5, 2.8); this.sirala(o, [f, pick(['t:ac1', 't:ac2', 't:ac3', 't:ac5']), kl], o.down, m); }
    if (box) this.dead('penalty', o.t, 0, d * (L - SPOT), 'Penaltı!'); else this.dead('freekick', o.t, clamp(x, -W + 1, W - 1), clamp(y, -L + 2, L - 2), 'Serbest vuruş');
    if (this.opt.varOn && (box && (!real || rnd() < .22) || card === 2 && p.yel < 2 && rnd() < .5)) this.later = { T: .5, c: this.call }; return true;
  }
  booking(p, card) {
    const T = this.teams[p.t]; if (card === 2 && T.players.filter(q => !q.off).length <= 7) card = 1; this.stats.cards[p.t]++; this.cards.push({ t: p.t, n: p.name, id: p.src.id, m: this.min(), c: card }); this.rate(p, card === 2 ? -1.6 : -.35); if (card !== 2) return;
    let g = p; if (p.role === 'K') { const q = T.bench.find(b => b.pos === 'K'); g = T.players.filter(q => !q.off && q.role !== 'K').pop(); const src = q || g.src; if (q) T.bench = T.bench.filter(b => b !== q); this.fill(p, src); } g.off = true; g.down = 1e9; g.gx = -(W + 8.5); g.gy = (g.t ? 1 : -1) * 30; this.levels();
  }
  min() { return clamp(Math.ceil(this.clock), 1, 120); }
  // kendini yere atma
  simulate(p) {
    if (this.state !== 'play' || p.role === 'K' || p.down > 0 || p.z > 0) return false; const b = this.ball, had = b.owner === p, q = this.opp(p.t).players.filter(q => !q.off).map(q => [hyp(q.x - p.x, q.y - p.y), q]).sort((a, c) => a[0] - c[0])[0], d = this.teams[p.t].dir, box = this.inBox(p.x, p.y, d), R = this.ref, bi = this.bias(p.t); p.down = 1.6; this.play(p, 'h:' + pick(['dus', 'dus3', 'dus4']), rnd() < .5); if (had) { b.owner = null; b.kind = 'loose'; b.by = p; b.kt = 0; b.recv = null; b.tried.clear(); this.trajT = 0; }
    const fool = q[0] < 2.6 && had ? clamp(.56 - R.exp * .042 - (q[0] - .8) * .12 + bi * .4, .02, .95) : .01 + Math.max(0, bi) * .1, r = rnd(); this.emit('fall', { p, q: q[1] });
    if (r < fool) { this.stats.fouls[q[1].t]++; this.setCall({ k: box ? 'pen' : 'foul', t: p.t, real: false, p: q[1], o: p, x: p.x, y: p.y, dive: 1 }); this.emit('foul', { p: q[1], o: p, card: 0, box }); this.play(this.official, box ? 't:hk5' : 't:hk1'); this.play(q[1], pickR('angry')); if (box) { this.dead('penalty', p.t, 0, d * (L - SPOT), 'Penaltı!'); if (this.opt.varOn) this.later = { T: .5, c: this.call }; } else this.dead('freekick', p.t, clamp(p.x, -W + 1, W - 1), clamp(p.y, -L + 2, L - 2), 'Serbest vuruş'); }
    else if (rnd() < .22 + R.exp * .05 - bi * .3) { const card = ++p.yel >= 2 ? 2 : 1; this.booking(p, card); this.setCall({ k: 'foul', t: 1 - p.t, real: true, p, o: q[1], x: p.x, y: p.y }); this.emit('foul', { p, o: q[1], card, dive: 1 }); this.play(this.official, card === 2 ? 't:hk3' : 't:hk2'); this.dead('freekick', 1 - p.t, clamp(p.x, -W + 1, W - 1), clamp(p.y, -L + 2, L - 2), 'Aldatmaya sarı kart'); } return true;
  }
  // teknik direktörün itirazı: hakkı varsa VAR izlenir
  appeal(t) {
    const c = this.call; if (!c || this.t - c.T > 12 || c.t === t || c.seen || ['var', 'pens', 'end', 'half'].includes(this.state)) { this.emit('appeal', { t, ok: -1 }); return false; } this.emit('coach', { t, m: 'appeal' });
    if (!this.opt.varOn || !this.appeals[t]) { c.seen = 1; const turn = !c.real && c.k !== 'goal' && rnd() < .16 + this.ref.exp * .012; if (turn) { this.emit('appeal', { t, ok: 1 }); this.overturn(c); return true; } if (rnd() < .18 + this.ref.strict * .03) { this.coachYel[t]++; this.emit('coachcard', { t, n: this.coachYel[t] }); this.play(this.official, this.coachYel[t] > 1 ? 't:hk3' : 't:hk2'); } this.emit('appeal', { t, ok: 0 }); return false; }
    this.startVar(c, t); return true;
  }
  startVar(c, by) { if (c.seen || !['play', 'dead', 'set', 'goal', 'kickoff'].includes(this.state)) return; c.seen = 1; this.later = null; this.stops += 1.2; this.varS = { c, by: by ?? -1, T: rnd(3.4, 4.6), t: 0, prev: this.state, st: this.st }; this.state = 'var'; this.stats.var[c.t]++; this.play(this.official, 't:hk9'); for (const p of this.all) { p.vx = p.vy = 0; } this.emit('var', { c, by: by ?? -1 }); }
  // yapay zekâ teknik direktörü kendi aleyhine karara itiraz eder
  aiCoach() { const c = this.call; if (!c || c.ai || this.t - c.T < 1.4) return; c.ai = 1; const t = 1 - c.t; if (!c.seen && !this.later && !this.teams[t].human && !this.drill && rnd() < (c.real ? .05 : this.opt.varOn ? .6 : .3)) this.appeal(t); }
  stepVar(dt) { const v = this.varS; v.t += dt; for (const p of this.all) { if (p.dv) { this.diving(p, dt); continue; } p.vx *= .9; p.vy *= .9; } if (v.t < v.T) return; const c = v.c, turn = !c.real && rnd() < .975; if (v.by >= 0 && !turn) this.appeals[v.by]--; this.emit('varend', { c, turn, by: v.by }); this.state = v.prev; this.st = Math.max(v.st, .9); this.varS = null; if (turn) this.overturn(c); else if (v.prev === 'play') { const b = this.ball; this.dead('freekick', b.last, clamp(b.x, -W + 1, W - 1), clamp(b.y, -L + 6, L - 6), 'Hakem atışı'); } }
  overturn(c) {
    const o = 1 - c.t, X = clamp(c.x ?? 0, -W + 1, W - 1), Y = clamp(c.y ?? 0, -L + 6, L - 6); this.play(this.official, 't:hk6');
    if (c.k === 'goal') { this.score[c.t]--; const i = this.goals.indexOf(c.g); if (i >= 0) this.goals.splice(i, 1); if (c.g && c.g.pl) { c.g.pl.g--; this.rate(c.g.pl, -1); } if (c.g && c.g.asp) { c.g.asp.as--; this.rate(c.g.asp, -.6); } this.emit('cancel', { c }); this.dead('freekick', o, X, Y, 'Gol iptal'); }
    else if (c.k === 'pen') { if (c.dive) { const k = ++c.o.yel >= 2 ? 2 : 1; this.booking(c.o, k); this.emit('foul', { p: c.o, o: c.p, card: k, dive: 1 }); } this.dead('freekick', o, X, Y, 'Penaltı iptal'); }
    else if (c.k === 'nopen') this.dead('penalty', o, 0, this.teams[o].dir * (L - SPOT), 'Penaltı!'); else if (c.k === 'nofoul') { this.stats.fouls[c.p.t]++; this.dead('freekick', o, X, Y, 'Karar değişti: faul'); } else this.dead('freekick', o, X, Y, 'Karar değişti');
  }

  // ---------- oyuncu değişikliği ----------
  // out: sahadaki sıra, id: yedeğin kimliği. İlk duran topta uygulanır
  sub(t, out, id) { const T = this.teams[t], p = T.players[out], q = T.bench.find(b => b.id === id); if (!q || p.off || this.subs[t] + this.queueSub.filter(s => s.t === t).length >= this.maxSub) return false; this.queueSub.push({ t, out, q }); if (['half', 'kickoff', 'dead'].includes(this.state)) this.doSubs(); return true; }
  doSubs() { for (const s of this.queueSub.splice(0)) { const T = this.teams[s.t], p = T.players[s.out]; if (p.off) continue; const old = p.src; T.bench = T.bench.filter(b => b !== s.q); (T.gone = T.gone || []).push({ src: old, mr: p.mr, g: p.g, as: p.as, st: p.st, yel: p.yel, inj: p.inj }); this.subs[s.t]++; this.subsLog.push({ t: s.t, out: old.n, in: s.q.n, m: this.min(), oid: old.id, iid: s.q.id }); this.fill(p, s.q); if (this.state !== 'half') { p.x = -(W + 1); p.y = (s.t ? 1 : -1) * 4; } this.stops += .5; this.levels(); this.emit('sub', { t: s.t, p, out: old, in: s.q }); } }
  aiSubs(t) { const T = this.teams[t], sk = T.players.find(p => !p.off && (p.yerde || p.inj > 1)); if (sk && this.subs[t] < this.maxSub) { const q = T.bench.filter(b => b.pos === sk.role).sort((a, b) => b.r - a.r)[0] || T.bench.filter(b => b.pos !== 'K').sort((a, b) => b.r - a.r)[0]; if (q) this.sub(t, sk.i, q.id); return; } if (this.clock < 55 || this.subs[t] >= this.maxSub || rnd() > .55) return; const tired = T.players.filter(p => !p.off && p.role !== 'K' && (p.st < .7 || p.inj)).sort((a, b) => (b.inj - a.inj) || a.st - b.st)[0]; if (!tired) return; const q = T.bench.filter(b => b.pos === tired.role).sort((a, b) => b.r - a.r)[0]; if (q && (tired.inj || q.r > tired.r0 - 12)) this.sub(t, tired.i, q.id); }

  // ---------- ana adım ----------
  step(dt) { this.adim(dt); this.engeller(); }
  adim(dt) {
    this.t += dt; const b = this.ball; b.qx = b.x; b.qy = b.y; b.qz = b.z;
    for (const p of this.all) { p.qx = p.x; p.qy = p.y; for (const k of TICKS) if (p[k] > 0) p[k] -= dt; if (p.an) { if (p.an[0] === 't' && ['idle', 'tired', 'limp'].includes(CLIP[p.an].tag) && hyp(p.vx, p.vy) > 1.1) p.an = null; else this.anim(p, dt); } else if (p.vx * p.vx + p.vy * p.vy < .2 && !p.off && !p.wall && this.state !== 'pens' && p !== b.owner && p !== this.taker && p.role !== 'K' && !(p.down > 0) && rnd() < dt * (this.state === 'play' ? (hyp(b.x - p.x, b.y - p.y) > (p.st < .6 ? 20 : 32) ? .05 : 0) * (p.st < .6 ? 3 : 1) : p.st < .6 ? .4 : .13)) this.play(p, pickR(p.inj ? 'limp' : rnd() < (.75 - p.st) * 1.6 ? 'tired' : 'idle'), rnd() < .5); if (!p.dv && (p.z > 0 || p.tilt)) this.settle(p, dt); } this.officials(dt);
    if (this.later && (this.later.T -= dt) <= 0) { const c = this.later.c; this.later = null; if (['play', 'dead', 'set', 'goal'].includes(this.state)) { this.startVar(c); return; } }
    this.aiCoach(); if (this.state === 'var') return this.stepVar(dt);
    if (this.wind) { const p = this.wind.p; this.kosuVur(dt); if (this.state === 'set') { this.idle(p, dt); return; } }
    if (this.state === 'kickoff') { if (this.gir && this.girAdim(dt)) return; for (const p of this.all) { p.vx = p.vy = 0; } if ((this.st -= dt) <= 0) { const k = this.taker; this.state = 'play'; this.gain(k); k.prot = 1.1; this.kickTeam = 1 - this.kickTeam; this.emit('whistle', 1); } return; }
    if (this.state === 'dead') {
      if (!this.olu(dt)) return;
      const s = this.sp, p = this.taker; this.freeBall(s.x, s.y); p.vx = p.vy = 0; p.down = p.z = p.tilt = 0; p.dv = null; p.sira = null; p.an = null; b.last = p.t; if (s.kind === 'throw') b.z = 2.4; for (const c of this.ctl) if (c.t === p.t && !c.lock && !this.ctlOf(p)) c.p = p; this.state = 'set'; this.wait = 0; this.st = { throw: .35, goalkick: .5 }[s.kind] || 1; p.face = Math.atan2(this.teams[p.t].dir * L - s.y, -s.x); if (s.kind === 'throw') p.face = Math.atan2(0, -s.x); for (const t of [0, 1]) if (!this.teams[t].human) this.aiSubs(t); this.emit('set', s); return;
    }
    if (this.state === 'set') { this.idle(this.taker, dt); for (const c of this.ctl) if (c.mv && c.t === this.taker.t) { const v = 5.5 * dt; c.ax = clamp(c.ax + c.mv.x * v, -GW - 1.5, GW + 1.5); c.az = clamp(c.az + c.mv.y * this.teams[c.t].dir * v * .6, .2, GH + .8); } return this.setAI(dt); }
    if (this.state === 'goal') { this.celebrate(dt); this.fly(dt, true); if ((this.st -= dt) <= 0) { if (this.opt.drill) this.drillEnd(1); else this.toKickoff(); } return; }
    if (this.state === 'drill') { this.fly(dt, true); for (const p of this.all) { if (p.dv) this.diving(p, dt); p.vx *= .92; p.vy *= .92; } if ((this.st -= dt) <= 0) this.drillNext(); return; }
    if (this.state === 'pens') return this.stepPens(dt); if (this.state !== 'play') { for (const p of this.all) { if (p.dv) { this.diving(p, dt); continue; } p.vx *= .92; p.vy *= .92; p.x += p.vx * dt; p.y += p.vy * dt; } return; }
    if (this.drill) this.drillT(dt); else this.time(dt); if (this.state !== 'play') return;
    if (!this.spec && !this.drill && (this.specT -= dt) <= 0) { const t = b.owner ? b.owner.t : -1; if (t >= 0 && b.y * this.teams[t].dir > 0) { this.spec = { t, id: pick(['fuze', 'fuze', 'knuc', 'triv', 'rabo']), left: 14 }; this.specT = rnd(35, 70); this.emit('special', this.spec); } } else if (this.spec && (this.spec.left -= dt) <= 0) this.spec = null;
    for (const c of this.ctl) if (c.want && (c.want.t -= dt) <= 0) c.want = null; this.select(dt); this.brain(dt); this.movePlayers(dt); if (this.state !== 'play') return; if (this.hz) { const h = this.hz; if (b.owner !== h.p || h.p.down > 0) this.hz = null; else { this.turn(h.p, Math.atan2((h.o.side || this.teams[h.p.t].dir) * L - b.y, h.x - b.x), dt, 14); if ((h.t -= dt) <= 0) { this.hz = null; this.doShot(h.p, h.x, h.z, h.o); } } } this.fly(dt); if (this.state === 'play') { this.havaAdim(dt); this.contacts(dt); }
  }
  time(dt) {
    const b = this.ball, mm = dt * 45 / this.opt.half, lim = PHASE[this.half]; this.clock += mm; if (b.owner) { this.stats.pos[b.owner.t] += dt; const q = b.y * this.teams[b.owner.t].dir; if (q > L * .35) this.ivme(b.owner.t, dt * .011); } this.mo *= Math.exp(-dt * 2.2 / this.opt.half); moYaz(this); this.sakatAdim(dt); if (this.state !== 'play') return; this.tire(mm, dt);
    if (!this.add && this.clock > lim - 1.5) { this.add = clamp(Math.round(1 + this.stops * .22 + rnd(-.4, .8)), 1, 8); this.stops = 0; this.emit('added', { n: this.add }); }
    if (this.clock >= lim) this.over = 1; if (this.clock >= lim + this.add) { this.late = (this.late || 0) + dt; const danger = b.kind === 'shot' && !b.owner || b.owner && b.y * this.teams[b.owner.t].dir > L - 26; if (!danger || this.late > 8) this.whistle(); }
  }
  // yorgunluk: koştukça düşer; kondisyonu yüksek oyuncu daha geç yorulur
  tire(mm, dt) {
    const w = this.opt.surf === 'snow' ? 1.2 : this.opt.heat ? 1.15 : 1; for (const p of this.all) { if (p.off) continue; const sr = clamp(hyp(p.vx, p.vy) / 8, 0, 1.3), k = 1.42 - p.a.kon / 125; p.st = Math.max(.12, p.st - mm * (.0018 + .0062 * sr * sr) * k * w * (p.role === 'K' ? .3 : 1) * (p.t ? 1 : 1 - .05 * this.opt.ev)); const fast = p.spr || sr > 1.02; p.en = clamp(p.en + (fast ? -dt / 5.5 * (1.5 - p.st * .5) : dt / 6.5), 0, 1); if (p.spr && p.en < .2 && p.st < .5 && !p.inj && rnd() < dt * .004 * ENV.s.sak) this.sakatla(p, rnd() < .6 ? 1 : 2, 'kas'); if (p.en < .02) p.gas = 1; else if (p.en > .3) p.gas = 0; p.max = this.spd(p); }
    if ((this.lvT = (this.lvT || 0) - dt) <= 0) { this.lvT = 5; this.crowdLift(); this.levels(); }
  }
  // atlayış ya da kafa vuruşu bitince gövde doğrulur, ayaklar yere iner
  settle(p, dt) { if (p.z > 0) { p.vz -= 11 * dt; p.z += p.vz * dt; if (p.z <= 0) p.z = p.vz = 0; } if (p.tilt && (p.tilt *= Math.exp(-10 * dt)) < .04) p.tilt = 0; }
  anim(p, dt) { const c = CLIP[p.an]; p.at += dt * (p.ayr || 1); if (p.sira) { if ((p.siT -= dt) <= 0) { const q = p.sira.shift(); if (q) { this.play(p, q[0], p.am); p.siT = q[1]; } else if (!p.yerde) p.sira = p.an = null; } return; } if (c.loop < 0 && p.at > c.T + (c.kind === 'hareket' ? 0 : .5) || c.loop >= 0 && this.state === 'play' && c.kind !== 'hareket' && !(p.down > 0) || c.loop >= 0 && (c.tag === 'idle' || c.tag === 'tired') && p.at > 3.4) p.an = null; }
  // orta hakem topu izler, yan hakemler ofsayt çizgisinde koşar
  officials(dt) {
    const b = this.ball, o = this.official, still = ['var', 'half', 'end', 'goal', 'pens'].includes(this.state); let tx = clamp(b.x * .55 + 7, -W + 6, W - 6), ty = clamp(b.y * .8 - Math.sign(b.y || 1) * 7, -L + 10, L - 10); if (this.state === 'var') { tx = -(W - 1); ty = 0; } else if (this.state === 'pens') { tx = 8; ty = L - 10; } else if (still) { tx = o.x; ty = o.y; }
    const go = (q, x, y, m) => { const dx = x - q.x, dy = y - q.y, d = hyp(dx, dy), v = d < .6 ? 0 : Math.min(m, d * 1.6), k = ease(5, dt); q.vx += ((d ? dx / d : 0) * v - q.vx) * k; q.vy += ((d ? dy / d : 0) * v - q.vy) * k; q.x += q.vx * dt; q.y += q.vy * dt; if (hyp(q.vx, q.vy) > 1.2) this.turn(q, Math.atan2(q.vy, q.vx), dt, 8); else this.turn(q, Math.atan2(b.y - q.y, b.x - q.x), dt, 6); if (q.an) { const c = CLIP[q.an]; q.at += dt; if (q.at > c.T + .4) q.an = null; } }; go(o, tx, ty, 7.4);
    for (const l of this.lines) { if (l.flag > 0) { l.flag -= dt; if (!l.an) this.play(l, 't:hk12'); } const T = this.teams.find(t => t.dir === l.s), i = this.teams.indexOf(T); go(l, l.s * (W + 1.4), l.s * clamp(this.offLine(i), 2, L), 7.6); l.x = l.s * (W + 1.4); }
  }
  idle(skip, dt) { for (const p of this.all) if (p !== skip) { if (p.dv) { this.diving(p, dt); continue; } p.vx *= .8; p.vy *= .8; if (p.role === 'K' && !p.off) this.turn(p, Math.atan2(this.ball.y - p.y, this.ball.x - p.x), dt); } }
  setAI(dt) {
    const p = this.taker, T = this.teams[p.t], d = T.dir, b = this.ball, k = this.sp.kind, mine = this.ctl.some(c => c.t === p.t && (!c.lock || c.lock === p)); p.vx = p.vy = 0; this.wait += dt; if (this.wind || (this.st -= dt) > 0) return; const quick = k === 'throw' || k === 'goalkick'; if (mine && (this.drill || this.wait < (quick ? 4.5 : 22))) return;
    if (k === 'penalty') return this.run(p, () => this.doShot(p, pick([-1, 1]) * rnd(2, GW - .45), rnd(.3, 2), { pen: true, pow: rnd(.4, .9) }));
    if (k === 'freekick' && hyp(b.x, d * L - b.y) < 33) return this.run(p, () => this.doShot(p, pick([-1, 1]) * rnd(2, GW - .3), rnd(1.3, 2.5), { curl: pick([-1, 1]) * rnd(.3, .9), pow: rnd(.5, .9) }));
    const L1 = T.players.filter(q => q !== p && q.role !== 'K' && !q.off), q = k === 'corner' ? pick(L1.filter(q => Math.abs(d * L - q.y) < 14)) || L1[8] || L1[0] : quick && k === 'throw' ? L1.sort((a, c) => hyp(a.x - b.x, a.y - b.y) - hyp(c.x - b.x, c.y - b.y))[rnd() < .7 ? 0 : 1] : this.open(p); this.doPass(p, q.x, q.y + (k === 'corner' ? 0 : q.vy * .4), { recv: q, high: k === 'corner', curl: k === 'corner' ? rnd(-.6, .6) : 0 });
  }
  open(p) { const O = this.opp(p.t).players; return this.teams[p.t].players.filter(q => (q !== p && q.role !== 'K' || this.drill) && !q.off).map(q => ({ q, s: O.reduce((n, e) => Math.min(n, hyp(e.x - q.x, e.y - q.y)), 12) + rnd(4) - Math.abs(hyp(q.x - p.x, q.y - p.y) - 27) * .12 })).sort((a, c) => c.s - a.s)[0].q; }
  tie() { const s = this.score, g = this.opt.agg; return g ? s[0] + g[0] === s[1] + g[1] : s[0] === s[1]; }
  whistle() {
    this.clock = PHASE[this.half]; this.over = 0; this.add = 0; this.late = 0; this.emit('whistle', 3); this.queue = null; this.later = null; const h = this.half, more = this.opt.ko && this.tie();
    if (h === 1 || h === 3 || h === 2 && more && this.opt.et) { this.half++; this.state = 'half'; this.kickTeam = h === 1 ? 1 - this.firstKick : h === 2 ? this.firstKick : 1 - this.firstKick; for (const T of this.teams) T.dir *= -1; if (h === 1) for (const p of this.all) p.st = Math.min(1, p.st + .05); this.emit('half', { h }); }
    else if (more) { this.state = 'half'; this.wantPens = 1; this.emit('pens'); } else { this.state = 'end'; this.finale(); this.emit('end'); }
  }
  winner() { const s = this.score, g = this.opt.agg || [0, 0], a = s[0] + g[0], b = s[1] + g[1]; return this.penW ?? (a === b ? -1 : a > b ? 0 : 1); }
  finale() { const w = this.winner(); for (const p of this.all) if (!p.off) { p.down = p.z = p.tilt = 0; p.dv = null; this.play(p, w < 0 ? pick(['t:kz1', 't:kp4', 't:kp6']) : p.t === w ? (rnd() < .5 ? pickR('win') : pick(ANIMS.s)) : pickR('lose'), rnd() < .5, -rnd(.6)); p.at = 0; } }
  resume() { if (this.wantPens) { this.wantPens = 0; return this.startPens(); } this.toKickoff(true); }
  turn(p, a, dt, k = 13) { let d = a - p.face; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.face += d * ease(k, dt); }
  select(dt) {
    const b = this.ball, o = b.owner;
    for (const c of this.ctl) {
      if (c.lock) { if (c.lock.off) c.p = c.lock; continue; } if (c.man > 0) c.man -= dt; if (c.go && ((c.go.t -= dt) <= 0 || hyp(c.go.x - c.p.x, c.go.y - c.p.y) < .8)) c.go = null; if (c.p.off || c.p.yerde || c.p.role === 'K' && o !== c.p) c.man = 0; else if (c.man > 0 || c.to || c.go) continue; if (o && o.t === c.t) continue;
      let best = null, bd = 1e9; for (const p of this.teams[c.t].players) { if (p.role === 'K' || p.off || p.down > 0) continue; const q = this.ctlOf(p); if (q && q !== c) continue; const d = o ? hyp(p.x - o.x, p.y - o.y) + ((p.y - o.y) * this.teams[c.t].dir > 0 ? 3.5 : 0) : p === this.chase[c.t] ? 0 : hyp(p.x - b.x, p.y - b.y) + 2; if (d < bd) { bd = d; best = p; } }
      if (best && best !== c.p && (c.p.off || c.p.yerde || c.p.role === 'K' || hyp(c.p.x - b.x, c.p.y - b.y) > bd + (c.mv ? 6 : 1.8))) c.p = best;
    }
  }

  // ---------- yapay zekâ ----------
  brain(dt) {
    const b = this.ball, o = b.owner, pt = o ? o.t : b.recv ? b.recv.t : b.last; if (!o && (this.trajT -= dt) <= 0) this.predict();
    for (let ti = 0; ti < 2; ti++) {
      const T = this.teams[ti], d = T.dir, O = this.opp(ti), P = PLANS[T.plan] || PLANS.denge, has = pt === ti, bf = b.y * d, ai = T.human ? 1 : T.ai.press * P.press, line = this.offLine(ti); T.line = line;
      let p1 = null, p2 = null; if (o && !has && !(o.role === 'K' && o.hold > 0)) { let a = 1e9, c = 1e9; for (const p of T.players) { if (p.role === 'K' || p.down > 0 || p.off || p.inj > 1) continue; const e = hyp(p.x - o.x, p.y - o.y) + (p.y * d > o.y * d ? 4 : 0); if (e < a) { c = a; p2 = p1; a = e; p1 = p; } else if (e < c) { c = e; p2 = p; } } }
      const help = T.human && this.ctl.some(c => c.t === ti && c.call); T.p1 = p1;
      for (const p of T.players) {
        if (p.off || p.yerde) continue; const ctl = this.ctlOf(p), inp = ctl && this.input(ctl, p); p.spr = 0; if (p.role === 'K') { this.gk(p, d, dt); continue; } if (p === o) { this.carry(p, d, dt, inp); continue; }
        if (ctl && ctl.contain && o && !has) { const gx = -o.x, gy = -d * L - o.y, g = hyp(gx, gy) || 1, R = ctl.sprint ? .8 : 1.9; p.tx = o.x + o.vx * .25 + gx / g * R; p.ty = o.y + o.vy * .25 + gy / g * R; p.sp = p.max * (ctl.sprint && !p.gas ? 1.12 : 1); continue; }
        if (ctl && !o && b.recv === p && b.kind !== 'shot' && !ctl.to) { const c = this.guide(ctl, p); if (c) { p.tx = c.x; p.ty = c.y; p.sp = p.max * (p.gas ? 1 : 1.16); continue; } }
        if (inp) { p.tx = p.x + inp.x * 6; p.ty = p.y + inp.y * 6; const hv = !o && this.hava && this.hava.k[ti]; if (hv && hv.p === p && hv.t < .8 && hyp(hv.x - p.x, hv.y - p.y) < 2.6) { p.tx = lerp(p.tx, p.x + (hv.x - p.x) * 3, .75); p.ty = lerp(p.ty, p.y + (hv.y - p.y) * 3, .75); } const run = ctl.sprint && !p.gas; p.spr = run ? 1 : 0; p.sp = p.max * (run ? 1.14 : ctl.shield ? .62 : ctl.mv ? .94 : 1.12) * inp.m; continue; }
        if (!o && (this.chase[ti] === p || b.recv === p) && b.kind !== 'shot') { const c = this.meet(p); p.tx = c.x; p.ty = c.y; p.sp = p.max * (p.gas ? 1 : b.recv === p ? 1.16 : 1.1); continue; }
        if (ctl && (ctl.lock || ctl.dur)) { p.tx = p.x; p.ty = p.y; p.sp = 0; continue; }
        let tx = p.bx * W * P.wide * (has ? .9 : .6) * d + b.x * (has ? .14 : .38), ty, sp = p.max * .72;
        if (has) {
          ty = p.by * L * .7 + bf * .55 + 9 + P.line * .5; if (p.role === 'F') ty = Math.min(Math.max(ty + 7, bf + 10), Math.max(line - .7, bf + 1), L - 6); if (p.role === 'D') ty = Math.min(ty, bf - 3, L * .4 + P.line);
          if (p.run > 0) { p.run -= dt; ty = Math.min(L - 5, Math.max(line + (o ? p.re : 10), o ? 0 : bf + 10)); tx = p.x * .75 + p.rx; sp = p.max * 1.06; } else if (o && p.role !== 'D' && bf > -L * .6 && rnd() < dt * P.risk * (p.role === 'F' ? .5 : .2)) { p.run = 1.7; p.rx = rnd(-3, 3); p.re = rnd(-1, .75); }
          if (bf > L - 26 && Math.abs(b.x) > W * .45 && p.role !== 'D') { ty = L - 5.5 - (p.i % 4) * 3; if (this.opt.off) ty = Math.min(ty, Math.max(line, bf) - .2); tx = [-3.5, 0, 4, 1, -6][p.i % 5]; sp = p.max; } if (o && hyp(o.x - p.x, o.y - p.y) < 6) tx += Math.sign(p.x - o.x || 1) * 5;
        } else {
          p.run = 0; ty = p.role === 'F' ? Math.min(line - 1, p.by * L * .7 + bf * .42 + 9 + P.line) : p.by * L * .74 + bf * .5 - 5 + P.line;
          if (p.role !== 'F') { let m = null, md = 12.5; for (const q of O.players) if (q.role !== 'K' && q !== o && !q.off) { const e = hyp(q.x - tx, q.y * d - ty); if (e < md) { md = e; m = q; } } if (m) { const gx = -m.x, gy = -d * L - m.y, g = hyp(gx, gy) || 1; tx += (m.x + gx / g * 1.8 - tx) * .68; ty += ((m.y + gy / g * 1.8) * d - ty) * .68; sp = p.max * .88; } }
          const press = p === p1 || help && p === p2; if (p.role === 'F' && p !== p1 && bf < -L * .3) { } else if (press && (!T.human || help || !this.ctl.some(c => c.t === ti && c.p === p1))) { const gx = -o.x, gy = -d * L - o.y, g = hyp(gx, gy) || 1; tx = o.x + o.vx * .22 + gx / g * .7; ty = (o.y + o.vy * .22 + gy / g * .7) * d; sp = p.max * (help ? 1.08 : ai * 1.02); } else if (p === p2 || p === p1) { tx = o.x * .85; ty = o.y * d - 5; sp = p.max * .95 * ai; }
        }
        p.tx = clamp(tx, -W + 1, W - 1); p.ty = clamp(ty, -L + 3, L - 3) * d; p.sp = hyp(p.tx - p.x, p.ty - p.y) > 8 ? p.max * .96 : sp;
      }
      if (p1 && !this.ctlOf(p1) && !T.human && hyp(p1.x - b.x, p1.y - b.y) < 3.2) { if (p1.slideCd <= 0 && rnd() < dt * .3 * ai * (this.inBox(b.x, b.y, -d) ? .35 : 1)) this.slide(p1, Math.atan2(b.y + o.vy * .25 - p1.y, b.x + o.vx * .25 - p1.x), 4); else if (p1.pokeCd <= 0 && rnd() < dt * .8 * ai) this.poke(p1); }
    }
  }
  input(c, p) { let x, y, k = 1; if (c.mv) { x = c.mv.x; y = c.mv.y; k = clamp(hyp(x, y) * 1.15, .35, 1); } else { const g = c.to || c.go; if (!g) return null; x = g.x - p.x; y = g.y - p.y; if (hyp(x, y) < .5) return { x: 0, y: 0, m: 0 }; } const m = hyp(x, y); return m > .05 ? { x: x / m, y: y / m, m: k } : null; }
  predict() {
    this.trajT = .08; this.traj = trace(this.ball, 3.2, 12); this.havaKur();
    for (const t of [0, 1]) { let best = null, bt = 99; for (const p of this.teams[t].players) { if (p.down > 0 || p.off) continue; const m = this.meet(p); if (p.role === 'K' && !this.inBox(m.x, m.y, -this.teams[t].dir)) continue; const c = m.t + hyp(m.x - p.x, m.y - p.y) * .02 + (this.ofs && this.ofs.t === t && this.ofs.m.get(p) > .3 ? .8 : 0); if (c < bt) { bt = c; best = p; } } this.chase[t] = best; }
  }
  // pas yoldayken alıcı topa kendisi koşar. Pastan sonra çubuk bilerek ters yöne çevrilirse kumanda oyuncuya döner
  guide(c, p) { const m = this.meet(p), g = c.mv; if (!g) { c.k0 = null; return m; } if (!c.fresh && (!c.k0 || hyp(g.x - c.k0.x, g.y - c.k0.y) > .6)) c.fresh = 1; const dx = m.x - p.x, dy = m.y - p.y, d = hyp(dx, dy); return c.fresh && d > .5 && (g.x * dx + g.y * dy) / (d * (hyp(g.x, g.y) || 1)) < -.2 ? null : m; }
  inBox(x, y, s) { return Math.abs(x) < BOXW && y * s > L - BOXD && y * s < L + 1; }
  // topla buluşma noktası: rakip de geliyorsa ya da ceza sahasına ortaysa kafaya çıkar, rahatsa topun inmesini bekler
  meet(p) {
    const T = this.traj, H = this.hava, k = H && H.k[1 - p.t], el = k ? k.t : 99, d = this.teams[p.t].dir, sah = H && (H.yy * d > L - 19 && Math.abs(H.yx) < 15); if (H && p.zip > 0) { const q = H.k[p.t]; if (q && q.p === p) return q; } const hi = H ? this.havaNok(p) : null;
    for (const c of T) { if (hi && hi.t <= c.t && (sah || el < hi.t + .35)) return hi; if (c.z > 1.5 || hyp(c.x - p.x, c.y - p.y) > p.max * c.t + .8) continue; return c; } return hi || T[T.length - 1] || this.ball;
  }
  carry(p, d, dt, inp) {
    const T = this.teams[p.t], O = this.opp(p.t), fy = p.y * d, dg = hyp(p.x, L - fy), c = this.ctlOf(p), P = PLANS[T.plan] || PLANS.denge; let ax = -p.x * (fy > L - 30 ? .05 : .01), ay = 1, sp = p.max * .86;
    if (inp) { ax = inp.x; ay = inp.y * d; const run = c.sprint && !p.gas; p.spr = run ? 1 : 0; sp = p.max * (run ? 1.12 : c.shield ? .55 : .96) * inp.m; if (!ax && !ay) sp = 0; }
    else if (c && (c.lock || c.dur)) { sp = 0; ax = 0; ay = 1; }
    else {
      if (fy > L - 9) { ax = -Math.sign(p.x); ay = Math.abs(p.x) > GW ? -.1 : .5; }
      for (const q of O.players) { const dx = p.x - q.x, dy = (p.y - q.y) * d, e = hyp(dx, dy); if (e < 6 && dy < 1.5 && !(q.down > 0)) { const w = (6 - e) / 6; ax += Math.sign(dx || rnd(-1, 1)) * 1.5 * w; ay -= w * .35; } } if (Math.abs(p.x) > W - 4) ax -= Math.sign(p.x) * 1.4 * (Math.abs(p.x) - W + 4) / 3; let nq = 99; for (const q of O.players) if (q.y * d > fy - 2) nq = Math.min(nq, hyp(q.x - p.x, q.y - p.y)); if (nq > 9 && !p.gas) { sp = p.max * 1.02; }
    }
    if (p.burst > 0) { ax = Math.cos(p.bdir); ay = Math.sin(p.bdir) * d; sp = p.max * 1.34; }
    const m = hyp(ax, ay) || 1; p.tx = clamp(p.x + ax / m * 5, -W + .7, W - .7); p.ty = clamp(fy + ay / m * 5, -L + 1, L - 1.4) * d; p.sp = sp; if (this.hz && this.hz.p === p) { p.sp *= .8; return; } if (c) return;
    const want = this.ctl.find(k => k.t === p.t && k.want && k.p !== p); if (want && p.prot < .3) { const q = want.p, w = want.want, D = hyp(q.x - p.x, q.y - p.y); if (D < 45) { want.want = null; if (w.high) return this.doPass(p, q.x + q.vx * .8, q.y + q.vy * .8, { recv: q, lob: 1 }); return w.thru ? this.doThrough(p, q) : this.doPass(p, q.x + q.vx * D / 19, q.y + q.vy * D / 19, { recv: q }); } }
    if ((p.think -= dt) > 0) return; const Z = ZK; p.think = rnd(.16, .38) * (T.human ? 1 : T.ai.think);
    let pr = 99, prq = null; for (const q of O.players) { const e = hyp(q.x - p.x, q.y - p.y); if (e < pr) { pr = e; prq = q; } } const open = Math.atan2(GW * 2, Math.max(1, L - fy)) * Math.cos(Math.atan2(Math.abs(p.x), L - fy)), nud = p.nudge && p.nudge.t > 0; if (p.nudge && (p.nudge.t -= .3) <= 0) p.nudge = null;
    if (nud && dg < 40 || dg < 38 && open > .12 && rnd() < clamp((41 - dg) / 24, 0, .94) * (pr < 2 ? 1 : .8) * (.8 + p.a.sut / 400)) { const g = this.keeper(d), side = rnd() < .7 ? (g.x > 0 ? -1 : 1) : pick([-1, 1]); return this.doShot(p, side * rnd(GW * .4, GW * .97), rnd(.3, 2.3), { curl: rnd() < .4 ? pick([-1, 1]) * rnd(.3, 1) : rnd(-.25, .25), pow: rnd(.4, 1) }); }
    if (p.role === 'D' && fy < -L + 24 && pr < 3 && rnd() < .3) { const a = Math.atan2(d, Math.sign(p.x || 1) * rnd(.2, 1.6)), v = rnd(17, 25); this.emit('clear', { p }); return this.kick(p, 'loose', { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(6, 10) }, {}, null, 'h:uzak'); }
    if (fy > L - 28 && Math.abs(p.x) > W * .42 && rnd() < .6) { const q = pick(T.players.filter(q => q !== p && Math.abs(q.x) < 10 && q.y * d > L - 18 && !q.off)); if (q) return this.doPass(p, q.x + q.vx * .5, q.y + q.vy * .5, { recv: q, high: true, curl: rnd(-.5, .5) }); }
    if (pr < 2.6 && p.burstCd <= 0 && prq.role !== 'K' && rnd() < .1 + p.a.yild * .035) return this.trick(p, { x: p.x > prq.x ? 3 : -3, y: d * 5 });
    if (this.inBox(p.x, p.y, d) && pr < 1.8 && this.clock > 20 && rnd() < .006) return this.simulate(p);
    let best = null, thr = 0, bs = pr < 2.6 ? -1 : pr < 5 ? 5.5 : 9.5; const line = T.line; for (const q of T.players) { if (q === p || q.role === 'K' || q.off) continue; const dx = q.x - p.x, dy = (q.y - p.y) * d, D = hyp(dx, dy); if (D < 5 || D > 44) continue; const of = this.opt.off ? this.offBy(q, line) : -9; if (of > rnd(.1, 1.1) && rnd() < .97) continue; let s = dy * .4 - Math.abs(D - 16) * .09 + rnd(3), nd = 9; for (const e of O.players) { nd = Math.min(nd, hyp(e.x - q.x, e.y - q.y)); if (this.lane(p, dx, dy * d, D, e) < 1.6) s -= 4.5; } s += Math.min(nd, 7) * .8; const tq = q.run > .3 && q.y * d > fy && of > -4 && L - line > 14; if (tq) s += 3 * P.risk; if (s > bs) { bs = s; best = q; thr = tq; } }
    if (best) { if (thr && rnd() < .72) return this.doThrough(p, best, { lob: rnd() < .22 }); const k = hyp(best.x - p.x, best.y - p.y) / 19; this.doPass(p, best.x + best.vx * k, best.y + best.vy * k + d * 1.2, { recv: best }); }
  }
  gk(p, d, dt) {
    const b = this.ball, s = -d, gy = s * L, o = b.owner; if (p.dv) return this.diving(p, dt); if (p.down > 0) { p.sp = 0; p.tx = p.x; p.ty = p.y; return; }
    if (o === p) { const c = this.ctlOf(p), i = c && this.input(c, p); p.tx = i ? clamp(p.x + i.x * 3, -BOXW + 1, BOXW - 1) : p.x; p.ty = i ? s * clamp((p.y + i.y * 3) * s, L - BOXD + 1, L - 1) : p.y; p.sp = i ? 4.5 : 0; p.hold += dt; this.turn(p, d * Math.PI / 2, dt); if (p.hold > (this.teams[p.t].human ? 6 : .9)) { const q = this.open(p); this.doPass(p, q.x, q.y, { recv: q }); } return; }
    if (b.kind === 'shot' && !o && b.vy * s > 0 && (b.last !== p.t || b.y * s > L - 20)) { p.sp = 0; p.tx = p.x; p.ty = p.y; if (!p.an) this.play(p, 'h:gset', 0, .1); if ((p.react -= dt) <= 0 && !p.seen) this.launch(p, s); return; }
    if (!o && this.chase[p.t] === p && this.inBox(b.x, b.y, s) && !(b.recv && b.recv.t === p.t && b.kind === 'pass')) { const c = this.meet(p); p.tx = c.x; p.ty = c.y; p.sp = p.max * 1.02; return; }
    // kaleciyi açma: tuş basılıyken topa çıkar
    if (this.ctl.some(c => c.t === p.t && c.rush) && b.y * s > L - 34 && !(o && o.t === p.t)) { p.tx = b.x + (o ? o.vx * .15 : 0); p.ty = s * Math.max(b.y * s, L - BOXD - 5); p.sp = p.max * 1.1; if (o && !p.an) this.play(p, 'h:gsek'); return; }
    const bd = hyp(b.x, gy - b.y) || 1; let adv = clamp(bd * .08, .7, 5.5); if (o && o.t !== p.t && bd < 16) { const cover = this.teams[p.t].players.some(q => q.role !== 'K' && !q.off && hyp(q.x - o.x, q.y - o.y) < 2.2 && q.y * s > o.y * s); adv = cover ? 1.7 : Math.min(bd - .4, 7.5); } else if ((!o || o.t === p.t) && b.y * s < 0) adv = 9;
    p.tx = b.x / bd * adv; p.ty = gy + (b.y - gy) / bd * adv; p.sp = p.max * .86; this.turn(p, Math.atan2(b.y - p.y, b.x - p.x), dt); if (this.hz && o && this.hz.p === o && o.t !== p.t && bd < 34 && p.an !== 'h:gset') this.play(p, 'h:gset'); if (bd < 28 && !p.an && o && o.t !== p.t) this.play(p, hyp(p.vx, p.vy) > 1.6 ? 'h:gsek' : 'h:gdur'); else if (p.an === 'h:gdur' && bd > 30) p.an = null;
  }
  // topun kaleci hizasından geçeceği yeri okur; falso okumayı zorlaştırır
  launch(p, s) {
    p.seen = 1; const b = this.ball, P = trace(b, 2.4, 2); let c = null; for (let i = 1; i < P.length; i++) if ((P[i].y - p.y) * s >= 0) { const a = P[i - 1], q = P[i], u = clamp((p.y - a.y) / ((q.y - a.y) || 1), 0, 1); c = { x: lerp(a.x, q.x, u), z: lerp(a.z, q.z, u), t: lerp(a.t, q.t, u), y: p.y }; break; }
    let G1 = null; for (let i = 1; i < P.length; i++) if (P[i].y * s >= L) { G1 = P[i]; break; } if (c && G1 && c.z > 2.3 && this.state !== 'pens') { c = { x: G1.x, z: G1.z, t: G1.t, y: s * (L - .35) }; for (const q of P) if ((q.y - p.y) * s > 0 && q.y * s < L - .35 && q.z < 2.2 && q.t > .2) { c = { x: q.x, z: q.z, t: q.t, y: q.y }; break; } }
    const pen = this.state === 'pens' || p.guess != null || this.dive != null; if (!c) { if (!pen) return; c = { x: b.x, z: .5, t: .5 }; }
    const er = (.1 + Math.abs(b.wz) * .011 + (b.kn ? .35 : 0) + Math.max(0, hyp(b.vx, b.vy) - 26) * .02) * (1.7 - p.r / 100); let x = c.x + gauss() * er, z = c.z + gauss() * er * .6; if (this.dive != null && (this.state === 'pens' ? this.pens.turn !== p.t : true)) { x = this.dive; z = lerp(z, .3 + this.diveH * 1.6, .5); } else if (p.guess != null) x = p.guess; if (this.state !== 'pens') this.dive = null;
    const X = G1 || { x, z }; if (!pen && (Math.abs(X.x) > GW + .9 || X.z > GH + .55)) { p.sp = 0; if (rnd() < .4) this.play(p, 'h:gvur', x > 0); return; }
    this.jump(p, x - p.x, z, Math.max(.12, c.t), c.y === undefined ? 0 : c.y - p.y);
  }
  jump(p, dx, z, t, dy = 0) {
    const a = Math.abs(dx), sg = Math.sign(dx) || 1; let top = TUNE.top + (p.r - 60) * .05 + (p.sharp || 0) * TUNE.gkt; top *= this.state === 'pens' ? 1 : rnd(.72, 1.04); const low = z < .8; p.dsign = sg; const D = p.dv = { t: 0, T: t, w: Math.max(0, t - .62), vx: 0, tilt: 0, arms: 1, h: 0, id: 'h:gtut', land: .1 };
    if (a < .75) { const kal = this.opp(p.t).players.some(q => !q.off && hyp(q.x - p.x, q.y - p.y) < 2.6); if (z > 1.55 && z < 2.9 && rnd() < (kal ? .55 : 0) + ENV.s.kgn * 4) { D.h = clamp(z - 2.1, .06, .9); D.id = rnd() < .6 ? 'h:gyum' : 'h:gyum2'; D.land = .15; D.yum = 1; } else if (t < .3 && z > .45 && z < 1.7 && rnd() < .5) { D.id = 'h:gyil'; D.arms = 1; } else if (z > 2.3) { D.h = clamp(z - 2.35, .1, 1); D.id = z > 2.6 && rnd() < .6 ? 'h:gcel' : 'h:gtutz'; D.land = .15; } else { D.id = z < .8 ? 'h:gtuty' : z < 1 && a > .3 ? 'h:gayak' : 'h:gtut'; D.arms = z > .8 ? 1 : 0; D.low = z < .8; } D.vx = clamp(dx / Math.max(t, .1), -3.5, 3.5); }
    else { const need = Math.max(.2, a - TUNE.reach); D.tilt = a > 1.3 ? 1.42 : .95; D.vx = sg * Math.min(top, need / Math.max(.12, t - .02)); D.h = low ? .06 : clamp(z - .75, .15, 1.25); D.id = low ? 'h:guz' : z > 1.65 ? 'h:guzy' : 'h:guzo'; if (low && a < 1.5 && t < .28) { D.id = 'h:gayak'; } D.land = .75; D.full = 1; }
    D.vy = clamp(dy / Math.max(t, .15), -4.2, 4.2); D.m = sg * p.y > 0 ? 1 : 0; if (D.w > .04) { D.T -= D.w; this.play(p, 'h:gsek'); } else { D.w = 0; this.play(p, D.id, D.m, 0); } p.vx = p.vy = 0;
  }
  diving(p, dt) {
    const D = p.dv, B = this.ball; if (D.w > 0) { this.turn(p, p.y > 0 ? -Math.PI / 2 : Math.PI / 2, dt, 26); p.x += D.vx * dt; p.y = clamp(p.y + (D.vy || 0) * dt, -L + .3, L - .3); p.z = p.tilt = p.sp = 0; p.tx = p.x; p.ty = p.y; if (this.state === 'play' && (B.owner || B.kind !== 'shot')) { p.dv = p.an = null; return; } if ((D.w -= dt) <= 0) { D.w = 0; this.play(p, D.id, D.m, 0); } return; }
    D.t += dt; this.turn(p, p.y > 0 ? -Math.PI / 2 : Math.PI / 2, dt, 26); const u = clamp(D.t / Math.max(.16, Math.min(D.T, .42)), 0, 1); p.tilt = D.tilt * sm(u); p.x += D.vx * dt * (D.t > D.T + .1 ? Math.exp(-(D.t - D.T - .1) * 9) : 1); if (D.vy && D.t < D.T) p.y = clamp(p.y + D.vy * dt, -L + .3, L - .3); p.vx = p.vy = 0; const air = Math.max(.34, D.T + .12); p.z = D.h * Math.max(0, Math.sin(Math.min(1, D.t / air * .5 + (D.t < air ? 0 : (D.t - air) * 2)) * Math.PI)); p.sp = 0; p.tx = p.x; p.ty = p.y;
    if (D.full && D.t < D.T + .1) { const q = L - .8; if (Math.abs(p.y) > q) p.x = clamp(p.x, -GW + .25, GW - .25); }
    if (D.t > D.T + .32) { p.dv = null; p.z = 0; p.down = D.full ? D.land : .05; p.tilt = 0; if (D.full) { if (B.owner === p) { p.down = 1; this.play(p, 'h:gkalk', D.m, .25); } else if (!B.owner && this.state === 'play' && hyp(B.x - p.x, B.y - p.y) < 8) { p.down = .48; this.play(p, 'h:gfir', D.m, .12); } } }
  }
  // kaleci gövdesi ve kolları: kalçadan ele uzanan kapsül. Çizimle aynı ölçü
  kSeg(g) { const D = g.dv, sx = Math.sin(g.tilt) * g.dsign, cz = Math.cos(g.tilt), hz = g.z + lerp(1.2, .38, Math.min(1, g.tilt / 1.4)), up = D && D.arms ? 1.72 : 1.1; return [g.x - sx * .95, g.y, Math.max(.12, hz - cz * 1.05), g.x + sx * up, g.y, hz + cz * up]; }
  keeperHit(g) {
    const b = this.ball, S = this.kSeg(g), r = (g.dv ? .4 : .36) + (g.r - 70) * .002 + (g.sharp || 0) * TUNE.gkb; const far = b.kt < .05 ? 9 : segDist(b, ...S); if (far > r + BR) return false; const v = hyp(b.vx, b.vy, b.vz), s = this.teams[g.t].dir, full = g.dv && g.dv.full;
    // parmak ucu: top yön değiştirir ama durmaz
    const u = Math.abs(b.vy) > 1 ? (g.y - b.y) / b.vy : 0, off = segDist({ x: b.x + b.vx * u, y: g.y, z: b.z + b.vz * u }, ...S);
    if (full && v > 16 && off > (r + BR) * (1 - TUNE.tip) && rnd() < .8) { b.vx += (Math.sign(b.x - g.x) || 1) * rnd(1, 3.5); b.vz += rnd(-1, 2.5); b.vy *= .84; b.wz *= .4; g.lock = .4; this.emit('touch', { p: g }); return false; }
    const c = clamp(.92 - Math.max(0, v - 14) * .035 - (full ? .22 : 0) - Math.abs(b.wz) * .002 + (g.r - 75) * .009 - ENV.s.kgn, .05, .97), yum = g.dv && g.dv.yum, shot = b.kind === 'shot'; if (shot) { this.stats.on[1 - g.t]++; this.stats.saves[g.t]++; this.rate(g, .3); } b.saved = true;
    if (rnd() < c && !yum && !(this.state === 'pens')) { this.gain(g); b.owner = g; g.hold = .01; if (!g.dv) this.play(g, b.z > 1.9 ? 'h:gtutz' : b.z < .8 ? 'h:gtuty' : 'h:gtut'); else g.dv.T = Math.min(g.dv.T, g.dv.t); if (shot) this.emit('save', { p: g, hold: 1 }); return true; }
    const out = Math.sign(b.x - g.x) || g.dsign, hz = hitSeg(b, ...S, r, .32, g.dv ? g.dv.vx : g.vx, g.vy); b.vx += out * rnd(2.5, 6.5) * (Math.abs(b.x) > 2 ? 1.2 : .7); b.vy = s * Math.max(rnd(-1, 5), Math.abs(b.vy) * .25) * (rnd() < .55 ? 1 : -1.4); b.vz = Math.max(b.vz, rnd(.5, 4)); if (yum) { b.vx = out * rnd(3, 9); b.vy = s * rnd(8, 14); b.vz = rnd(3, 6.5); } b.kind = 'loose'; b.last = g.t; b.recv = null; b.kn = 0; b.tried.clear(); g.lock = .5; this.trajT = 0; if (shot) this.emit('save', { p: g, v: hz }); if (this.state === 'pens') { b.vy = -Math.abs(b.vy); this.penDone(false); } return true;
  }

  // ---------- hareket ----------
  movePlayers(dt) {
    const b = this.ball, wk = .0062 * (90 / this.opt.half) * ({ wet: 1.8, snow: 1.35 }[this.opt.surf] || 1) * ({ kisa: 1.25, uzun: .78 }[this.opt.grass] || 1);
    for (const p of this.all) {
      if (p.off) { p.x += (p.gx - p.x) * dt; p.y += (p.gy - p.y) * dt; continue; } if (p.dv) continue; const wr = this.wear.at(p.x, p.y), grip = ENV.s.grip * (1 - wr * .22);
      if (p.slide > 0) {
        p.slide -= dt; const v = 12.8 * (p.slide > .18 ? 1 : .55) * (ENV.k === 'wet' ? 1.12 : 1); p.vx = Math.cos(p.sdir) * v; p.vy = Math.sin(p.sdir) * v; p.face = p.sdir; if (this.tackle(p)) return; if (p.slide <= 0) p.down = .45;
      } else if (p.down > 0) { const k = 1 - ease(p.kayT > 0 ? ENV.s.kf : 7, dt); p.vx *= k; p.vy *= k; }
      else {
        const o = b.owner, ctl = this.ctlOf(p), slow = p.lock > 0 && p !== o ? .55 : 1, dx = p.tx - p.x, dy = p.ty - p.y, d = hyp(dx, dy) || 1e-6, v0 = hyp(p.vx, p.vy); let v = d < .12 ? 0 : Math.min((p.sp || 0) * slow * (p.ayil > 0 ? 1 - .42 * Math.min(1, p.ayil / 1.4) : 1), d * 4);
        // toptan uzaktaki oyuncu yerini bulunca durur, yakın yere yürüyerek gider
        if (!ctl && p !== o && p !== b.recv && p.role !== 'K' && !(p.run > 0) && hyp(b.x - p.x, b.y - p.y) > 17) { if (p.rest) { if (d > 2.6) p.rest = 0; } else if (d < 1 && v0 < 3.4) p.rest = 1; v = p.rest ? 0 : Math.min(v, 1.3 + d * .95); } else p.rest = 0;
        // depar hızı birden gelmez: düz koşuda açılır, keskin dönüşte düşer
        const wa = d > .3 ? Math.abs(adiff(Math.atan2(dy, dx), Math.atan2(p.vy, p.vx))) : 0; const agir = clamp((p.a.fiz - 70) * .006 + (p.boy - 181) * .006, -.12, .2); p.mom = clamp((p.mom || 0) + (v0 > p.max * .68 && wa < .5 ? dt * (1.25 - agir) : -dt * (1 + wa * (2 + agir * 3))), 0, 1); if (v > p.max * .98 && !(p.burst > 0)) v *= .89 + .14 * p.mom;
        const wx = dx / d * v, wy = dy / d * v, hv = p.z > .05 ? .12 : 1, G = (p.burst > 0 ? 15 : 8 + p.a.hiz * .02) * grip * hv; let ax = (wx - p.vx) * G, ay = (wy - p.vy) * G; const A = hyp(ax, ay), fren = wx * p.vx + wy * p.vy < v0 * v0 * .7, lim = (p.burst > 0 ? 62 : (fren ? 33 - p.mom * 5 : 24 - p.mom * 3) + p.a.hiz * .1) * (1 - agir) * grip * hv * (ctl ? 1.12 : 1); if (A > lim) { ax *= lim / A; ay *= lim / A; } p.vx += ax * dt; p.vy += ay * dt; const sp = hyp(p.vx, p.vy);
        // savunmacı, topun yakınında yüzü topa dönük yan yan çekilir
        const yan = o && o.t !== p.t && p.role !== 'K' && sp < 5 && !(p.poke > 0) && hyp(o.x - p.x, o.y - p.y) < 11; if (sp > .8 && !yan && !(p.an && CLIP[p.an].kind === 'hareket' && p.lock > 0) && p.role !== 'K') this.turn(p, Math.atan2(p.vy, p.vx), dt, p.burst > 0 ? 18 : lerp(16, 8.5, clamp(sp / 9, 0, 1))); else if (p.role !== 'K' && p !== b.owner && !(p.lock > 0)) this.turn(p, Math.atan2(b.y - p.y, b.x - p.x), dt); else if (p.role === 'K' && sp > 5) this.turn(p, Math.atan2(p.vy, p.vx), dt);
        if (sp > 1.5) this.wear.add(p.x, p.y, sp * dt * wk); if (sp > 4 && p.role !== 'K' && hv === 1 && !this.drill && rnd() < dt * ENV.s.kay * (sp * sp / 64) * (.25 + 1.5 * Math.min(1, wa) + (A > lim ? .4 : 0)) * (1.5 - p.st * .5) * (1 + wr * 1.5) * (ctl ? .75 : 1)) this.kay(p, wa > .7 ? 'yan' : fren ? 'fren' : 'duz');
      }
      p.x = clamp(p.x + p.vx * dt, -W - 2.5, W + 2.5); p.y = clamp(p.y + p.vy * dt, -L - 1.4, L + 1.4);
    }
    // gövde çarpışması: iki daire, itme fizik gücüne göre paylaşılır
    const A = this.all, R = .84; for (let i = 0; i < 22; i++) { const p = A[i]; if (p.dv || p.slide > 0 || p.off) continue; for (let j = i + 1; j < 22; j++) { const q = A[j]; if (q.dv || q.slide > 0 || q.off) continue; const dx = q.x - p.x; if (dx > R || dx < -R) continue; const dy = q.y - p.y, e = dx * dx + dy * dy; if (e < R * R && e > 0) { const n = Math.sqrt(e), m = (R - n) * .5, gp = p.a.fiz + (p.mom || 0) * 16 + (p.boy - 181) * .4, gq = q.a.fiz + (q.mom || 0) * 16 + (q.boy - 181) * .4, w = clamp(.5 + (gp - gq) * .012, .2, .8), ux = dx / n, uy = dy / n; p.x -= ux * m * (1 - w) * 1.2; p.y -= uy * m * (1 - w) * 1.2; q.x += ux * m * w * 1.2; q.y += uy * m * w * 1.2; if (p.t !== q.t && !p.an && !q.an) { const k = p === b.owner ? p : q, f = (gp - gq) * (k === p ? -1 : 1); if (rnd() < .04) this.play(k, pick(['h:omuza', 'h:omuzl', 'h:kolit'])); else if (k === b.owner && f > 14 && !(k.prot > .3) && rnd() < .012 * (f - 10) / 10) { k.lock = .5; this.play(k, 'h:sendel'); this.loose(k, k.vx * .7 + rnd(-2, 2), k.vy * .7 + rnd(-2, 2)); this.emit('tackle', { p: k === p ? q : p }); } } } } }
  }
  loose(p, vx, vy, vz = 0) { const b = this.ball; b.owner = null; b.by = p; b.last = p.t; b.kind = 'loose'; b.recv = null; b.kt = 0; b.kn = 0; b.vx = vx; b.vy = vy; b.vz = vz; b.tried.clear(); this.trajT = 0; }
  // kayan ayak kapsülü önce topa mı, önce adama mı değdi
  tackle(p) {
    const b = this.ball, o = b.owner, ux = Math.cos(p.sdir), uy = Math.sin(p.sdir), S = [p.x - ux * .3, p.y - uy * .3, .2, p.x + ux * 1.35, p.y + uy * 1.35, .2]; if (p.hitB) return false;
    if (b.z < .9 && segDist(b, ...S) < .32 + BR && (!o || o.t !== p.t) && !(o && o.role === 'K' && o.hold > 0)) {
      p.hitB = 1; if (o && (o.prot > .3 && rnd() < .45 || rnd() < clamp(.12 + (o.a.cal - p.a.def) * .008, .03, .4))) { this.trip(p, o, 'kay'); return this.state !== 'play'; } if (o) { o.lock = .6; if (rnd() < .5) { o.down = .55; this.play(o, 'h:' + pick(['dus', 'dus2', 'sendel']), rnd() < .5); } }
      this.rate(p, .12); if (rnd() < .62) { this.gain(p); p.slide = Math.min(p.slide, .1); } else this.loose(p, ux * rnd(6, 13), uy * rnd(6, 13), rnd(0, 2.5)); this.emit('tackle', { p }); return true;
    }
    if (o && o.t !== p.t && o.role !== 'K' && segDist({ x: o.x, y: o.y, z: .2 }, ...S) < .52) { p.hitB = 1; this.trip(p, o, 'kay'); return this.state !== 'play'; } return false;
  }
  trip(p, o, how) { if (rnd() < .25) { this.play(o, 'h:atla'); return; } o.down = 1.3; this.play(o, 'h:' + pick(['dus', 'dus2', 'dus3', 'dus4']), rnd() < .5); if (!this.foul(p, o, how) && this.ball.owner === o) this.loose(o, o.vx * .6, o.vy * .6); }

  // ---------- top ----------
  fly(dt, net) {
    const b = this.ball, o = b.owner; b.kt += dt;
    if (o) {
      if (o.role === 'K' && o.hold > 0) { const D = o.dv, S = D ? this.kSeg(o) : null, k = ease(30, dt); b.x += ((S ? S[3] : o.x + Math.cos(o.face) * .5) - b.x) * k; b.y += ((S ? o.y + Math.sin(o.face) * .3 : o.y + Math.sin(o.face) * .5) - b.y) * k; b.z += ((S ? Math.max(BR, S[5]) : 1.45) - b.z) * k; b.vx = b.vy = b.vz = 0; return; }
      const v = hyp(o.vx, o.vy); o.tc = ((o.tc || 0) + dt * (o.spr ? 1.7 : 2.3) * clamp(v / 4.5, 0, 1.25)) % 1; const u = o.tc, q = u < .32 ? sm(u / .32) : 1 - sm((u - .32) / .68), Q = o.an && TOPYOL[o.an], n = Q ? clamp(o.at / CLIP[o.an].T, 0, 1) : 0, w = Q ? Math.sin(n * Math.PI) : 0, yn = (o.a.sol ? 1 : -1) * .13 + (Q ? Q[0] * Math.cos(n * Math.PI) * (o.am ? -1 : 1) * Math.min(1, w * 3) : 0), d = .58 + Math.min(1, v / 7.5) * (.08 + q * (o.burst > 0 ? .95 : o.spr ? .85 : .4)) + (Q ? Q[1] * w : 0), c = Math.cos(o.face), e = Math.sin(o.face), k = ease(Q ? 34 : 22, dt), x0 = b.x, y0 = b.y;
      b.x = clamp(b.x + (o.x + c * d - e * yn - b.x) * k, -W + .1, W - .1); b.y += (o.y + e * d + c * yn - b.y) * k; b.z = Q && Q[2] ? BR + Q[2] * w : Math.max(BR, b.z + (BR - b.z) * ease(14, dt)); if (Math.abs(b.y) > L - .15) { if (Math.abs(b.x) < GW - .25 && b.y * this.teams[o.t].dir > 0 && this.state === 'play') { this.stats.shots[o.t]++; return this.kick(o, 'shot', { vx: 0, vy: Math.sign(b.y) * 9, vz: 0 }, {}, null, 'h:pasi'); } b.y = Math.sign(b.y) * (L - .15); } b.vx = (b.x - x0) / dt; b.vy = (b.y - y0) / dt; b.vz = 0; b.wx = -b.vy / BR; b.wy = b.vx / BR; b.wz = 0; return;
    }
    for (let i = 0; i < 2; i++) {
      if (b.kn && b.z > .4) { const w = Math.sin(b.kt * 17 + b.x0) * 13; b.vx += w * PDT; b.vz += Math.cos(b.kt * 13 + b.y0) * 7 * PDT; } const v0 = hyp(b.vx, b.vy); stepBall(b, PDT);
      if (b.hit === 'bayrak') { this.emit('bayrak', { x: b.x, y: b.y, v: b.hv }); if (b.kind === 'shot') b.kind = 'loose'; this.trajT = 0; } else if (b.hit === 'post') { this.emit('post', { x: b.x, y: b.y, z: b.z, v: b.hv }); if (b.kind === 'shot') b.kind = 'loose'; b.recv = null; this.trajT = 0; } else if (b.hit === 'net') this.emit('net', { sd: Math.sign(b.y), x: b.x, z: b.z, v: b.hv }); else if (b.hit === 'side') this.emit('net', { sd: Math.sign(b.y), x: b.x, z: b.z, v: 5, out: 1 }); else if (b.hit === 'ground') this.emit('bounce', { x: b.x, y: b.y, v: v0 });
      if (net) continue; const s = b.y < 0 ? -1 : 1; if (b.inNet) return this.goal(s);
      if (this.state === 'pens') { const g = this.keeper(1); if (!this.pens.over && !b.saved && this.keeperHit(g)) return; if (Math.abs(b.y) > L + BR && !this.pens.over) { this.emit('miss', { p: b.by }); this.penDone(false); } continue; }
      if (Math.abs(b.y) > L + BR) { const def = this.teams[0].dir === -s ? 0 : 1; if (b.kind === 'shot') this.missed(b.by); if (b.last === def) this.dead('corner', 1 - def, Math.sign(b.x || 1) * (W - .3), s * (L - .3), 'Korner'); else this.dead('goalkick', def, Math.sign(b.x || 1) * 4, s * (L - SIXD + .4), 'Kale vuruşu'); return; }
      if (Math.abs(b.x) > W + BR) { this.dead('throw', 1 - b.last, Math.sign(b.x) * (W + .3), clamp(b.y, -L + 2, L - 2), 'Taç'); return; }
      if (this.bodies()) return;
    }
  }
  missed(p) { if (p && !p.off) { this.play(p, pickR('miss'), rnd() < .5); p.lock = 1; this.rate(p, -.05); } this.emit('miss', { p }); }
  // hızlı topun gövdelere ve kaleciye çarpması
  bodies() {
    const b = this.ball, g = this.keeper(b.y > 0 ? 1 : -1); if (!(g.lock > 0) && !(g.down > 0 && !g.dv) && (b.last !== g.t || b.kind === 'loose') && this.keeperHit(g)) return b.owner === g;
    if (b.kind !== 'shot' && b.kind !== 'loose') return false; const v = hyp(b.vx, b.vy); if (v < 9) return false;
    for (const p of this.all) { if (p.role === 'K' || p === b.by && b.kt < .5 || p.t === b.last && b.kind === 'shot' || p.off || p.dv) continue; const dx = p.x - b.x, dy = p.y - b.y; if (dx > 1 || dx < -1 || dy > 1 || dy < -1) continue; const low = p.down > 0 || p.slide > 0, k = this.govdeVur(p, low); if (k > .5) { const sh = b.kind === 'shot'; b.kind = 'loose'; b.last = p.t; b.recv = null; b.kn = 0; b.tried.clear(); this.trajT = 0; if (!low) this.play(p, 'h:blok'); if (sh) this.rate(p, .08); this.emit('block', { p, v: k }); return false; } }
    return false;
  }
  // çizimle aynı ölçüler: bacaklar r .11, gövde r .23, baş r .17; yerde yatan oyuncu yere paralel
  govdeVur(p, low) {
    const b = this.ball, z = p.z || 0, c = Math.cos(p.face), s = Math.sin(p.face), B = p.boy / 181, e = .34; if (low) { const q = p.slide > 0 ? 1 : -1; return hitSeg(b, p.x - c * .5 * q, p.y - s * .5 * q, .24, p.x + c * 1.15 * q, p.y + s * 1.15 * q, .2, .2, e, p.vx, p.vy); }
    if (b.z > 2.05 * B + z) return hitSeg(b, p.x + c * .06, p.y + s * .06, 2.08 * B + z, p.x + c * .06, p.y + s * .06, 2.2 * B + z, .17, e, p.vx, p.vy);
    if (b.z > 1.1 * B + z) return hitSeg(b, p.x, p.y, 1.2 * B + z, p.x, p.y, 1.82 * B + z, .23, e, p.vx, p.vy); let k = 0; for (const q of [-1, 1]) k = k || hitSeg(b, p.x - s * .12 * q, p.y + c * .12 * q, 1.15 * B + z, p.x - s * .19 * q + c * .06 * q, p.y + c * .19 * q + s * .06 * q, .1 + z, .12, e, p.vx, p.vy); return k;
  }
  stamp() { const l = PHASE[this.half] || 90; return this.clock > l ? l + '+' + Math.max(1, Math.ceil(this.clock - l)) : String(this.min()); }
  goal(s) {
    const b = this.ball; if (this.state === 'pens') { if (!this.pens.over) this.penDone(true); return; } const t = this.teams[0].dir === s ? 0 : 1, by = b.by, own = by && by.t !== t, type = b.type && b.by && !own ? b.type : ''; this.score[t]++; if (b.kind === 'shot') this.stats.on[t]++; const as = !own && by && this.lastPass && this.lastPass.to === by && this.lastPass.p !== by ? this.lastPass.p : null;
    const G = { t, n: by ? by.name : '', own, id: by && by.src.id, m: this.min(), mt: this.stamp(), type: type && SHOT[type][0], pen: b.pen ? 1 : 0, d: Math.round(hyp(b.x0 || 0, s * L - (b.y0 || 0)) / 1.18), as: as && as.name, aid: as && as.src.id, pl: by && !own ? by : null, asp: as }; this.goals.push(G); if (by) { if (own) this.rate(by, -1.2); else { by.g++; this.rate(by, 1.05); } } if (as) { as.as++; this.rate(as, .6); } this.rate(this.keeper(s), -.28); for (const p of this.teams[1 - t].players) if (p.role === 'D') this.rate(p, -.12);
    const sc = this.teams[t].players; this.scorer = own || !by || by.off ? sc.filter(p => !p.off && p.role !== 'K').pop() : by; this.scoreSide = t; this.state = 'goal'; this.ct = 0; const fk = this.score[t] - this.score[1 - t], E = this.sev = { ilk: pickR('ilk'), kos: pickR('goskos'), tC: this.drill ? .9 : fk < 0 ? 1.1 : rnd(1.7, 2.3), az: fk < 0, gec: !this.drill && fk === 1 && this.half >= 2 && this.clock > 82, b: 0 }; this.st = this.drill ? 1.7 : fk < 0 ? 4.8 : 7; this.kickTeam = 1 - t; this.spec = null; this.stops += .6; for (const p of this.all) { p.slide = 0; p.sad = rnd(.3, 1.6); p.jt = rnd(1.2, 2.4); p.joy = 0; } const ik = !own && by && this.scorer === by && IKON[by.src.id]; this.cele = this.opt.cele && this.teams[t].human ? this.opt.cele : ik ? 's:' + ik : E.az ? 's:yumruk' : pick(ANIMS.s); { const s = this.scorer; let i = 0; for (const p of sc.filter(p => !p.off && p !== s && (p.role !== 'K' || E.gec)).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y))) p.gi = i++; E.n = i; E.g = i ? [pick(['t:gk1', 't:gk6']), pick(['t:gk4', 't:gk2']), ...(E.gec ? ['t:gk5', 't:gk5', 't:gk5', 't:gk5'] : ['t:gk3', 't:gk2', 't:gk3'])] : []; }
    if (!this.drill) { const B = this.build; this.setCall({ k: 'goal', t, real: !(B && B.p.t === t), p: by, g: G, x: by ? by.x : 0, y: by ? by.y : 0, e: B && B.e, line: B && B.line, op: B && B.p, why: B ? B.why : '' }); if (this.opt.varOn && (!this.call.real && rnd() > this.bias(t) * .5 || this.call.real && rnd() < .12)) this.later = { T: 2.2, c: this.call }; } this.build = null; this.emit('goal', { t, p: by, own, g: G, special: type && SHOT[type][5] ? 1 : 0 });
  }
  // gol sevinci: ilk tepki, köşeye koşu, asıl sevinç, sonra arkadaşların sarılması
  celebrate(dt) {
    const s = this.scorer || this.all[9], d = this.teams[this.scoreSide].dir, cx = Math.sign(s.x || 1) * (W - 6), cy = d * (L - 7), E = this.sev || (this.sev = { ilk: 't:gi1', kos: 't:gs1', tC: 1.3, n: 0, g: [] }); this.ct += dt; const C = CLIP[this.cele], ct = this.ct; if (s.down > 0 && !E.dn) { E.dn = 1; E.tC += .5; } const run = ct < E.tC, tG = E.tC + clamp(C.loop >= 0 ? 1.3 : C.T * .7, .8, 1.7), son = clamp(ct - tG, 0, 1);
    for (const p of this.all) {
      if (p.off) continue; if (p.dv) { this.diving(p, dt); continue; } p.sp = 0; p.tx = p.x; p.ty = p.y;
      if (p === s) {
        if (run) { if (!(p.down > 0)) { E.b = E.b || ct; const ilk = ct - E.b < .42; p.tx = cx; p.ty = cy; p.sp = ilk ? 3.2 : hyp(cx - p.x, cy - p.y) < 1 ? 0 : E.az ? 6.5 : 8; const k = ilk ? E.ilk : E.kos; if (p.an !== k) this.play(p, k); } }
        else if (ct > tG + .25 && E.n && E.g.length && !this.drill) { if (p.joy < 2) { p.joy = 2; this.play(p, E.gec ? 't:gk6' : 't:gk1'); } }
        else { if (!p.joy) { p.joy = 1; p.down = 0; this.play(p, this.cele); this.emit('cele', { p, name: C.name, fx: C.fx }); } const v = C.mv * (C.loop >= 0 ? 1 : Math.max(0, 1 - p.at / 1.1)); if (v) { const e = Math.cos(p.face) * p.x > W - 3 || Math.sin(p.face) * p.y > L - 2; p.tx = p.x + Math.cos(p.face) * (e ? 0 : 4 * Math.sign(v)); p.ty = p.y + Math.sin(p.face) * (e ? 0 : 4 * Math.sign(v)); p.sp = Math.abs(v); } }
      } else if (p.t === this.scoreSide && (p.role !== 'K' || E.gec) && !this.drill) {
        // en yakın dört kişi sarılır, ötekiler çevrede halka olur
        const i = p.gi ?? p.i, q = i < 4 ? [[0, .8], [Math.PI, .66], [1.9, 1], [-1.9, 1]][i] : [i * 2.4, E.gec ? 1.15 + (i % 3) * .35 : 1.9 + (i % 3) * .5], a = s.face + q[0], rr = q[1] + (1 - son) * 1.5, x = clamp(s.x + Math.cos(a) * rr, -W - 2, W + 2), y = clamp(s.y + Math.sin(a) * rr, -L - 2, L + 2), u = hyp(x - p.x, y - p.y), bak = () => { p.face = Math.atan2(s.y - p.y, s.x - p.x); };
        if (ct < tG) { if (u > .9 && !p.joy) { p.tx = x; p.ty = y; p.sp = 8.2; } else if (ct > p.jt && !p.joy) { p.joy = 1; bak(); this.play(p, pickR('win')); } }
        else if (p.joy < 2) { if (u > .4 && ct < tG + 3) { if (p.an) p.an = null; p.joy = 0; p.tx = x; p.ty = y; p.sp = u > 4 ? 8 : 5; } else { p.joy = 2; bak(); this.play(p, E.g[i] || (rnd() < .5 ? pickR('win') : pick(['s:yumruk', 's:gok', 's:kas']))); } }
      } else if (ct > p.sad && !p.joy) { p.joy = 1; p.down = 0; this.play(p, p.t === this.scoreSide ? pick(['s:yumruk', 's:zipla', 's:gok', 's:kas']) : p.role === 'K' ? pickR('gkdown') : pickR('down'), rnd() < .5); }
      else if (p.joy && !p.an && p.t !== this.scoreSide && p.role !== 'K' && ct > 3.2) { p.tx = p.x * .9; p.ty = p.y * .5; p.sp = 1.7; }
      if (p.sp || !(p.an && p.joy)) this.mover(p, dt); else { p.vx *= .85; p.vy *= .85; }
    }
  }
  mover(p, dt) { const dx = p.tx - p.x, dy = p.ty - p.y, d = hyp(dx, dy) || 1e-6, v = Math.min(p.sp, d * 4), k = ease(8, dt); p.vx += (dx / d * v - p.vx) * k; p.vy += (dy / d * v - p.vy) * k; p.x = clamp(p.x + p.vx * dt, -W - 3.4, W + 3.4); p.y = clamp(p.y + p.vy * dt, -L - 3, L + 3); if (hyp(p.vx, p.vy) > .8 && !(p.joy === 1 && p === this.scorer && CLIP[this.cele].mv < 0)) this.turn(p, Math.atan2(p.vy, p.vx), dt); }
  gain(p) {
    const b = this.ball, prev = b.last, by = b.by; if (this.build && this.build.p.t !== p.t) this.build = null; if (by && by !== p && by.t === p.t && b.kind !== 'loose') { this.stats.ok[p.t]++; this.lastPass = { p: by, to: p }; this.rate(by, .012); } else if (by !== p) { this.lastPass = null; if (by && by.t !== p.t && ['pass', 'loft', 'cross'].includes(b.kind)) { this.rate(by, -.03); this.rate(p, .04); } }
    const v = hyp(b.vx, b.vy), z = b.z; b.owner = p; b.last = p.t; b.recv = null; b.kind = ''; b.kn = 0; b.type = ''; b.pen = 0; b.saved = false; this.ofs = null; p.run = 0; p.hold = 0; p.prot = this.teams[p.t].human ? .6 : .42; p.think = this.pressure(p) ? rnd(.12, .4) : rnd(.35, .95); p.slide = Math.min(p.slide, .12); if (p.nudge) p.nudge = null;
    const c = this.ctl.filter(c => c.t === p.t && !c.lock); if (c.length && !this.ctlOf(p)) { const k = c.find(k => k.p === by) || c.filter(k => !k.mv && !k.to)[0] || c.sort((a, d) => hyp(a.p.x - p.x, a.p.y - p.y) - hyp(d.p.x - p.x, d.p.y - p.y))[0]; if (k && !(k.p !== by && this.ctl.length > 1 && k.mv)) { k.p = p; k.man = 0; k.go = null; } }
    // ilk kontrol: sert gelen top tekniği zayıf oyuncudan seker
    if (this.state === 'play' && p.role !== 'K' && v > 13 && by !== p && rnd() < clamp((v - 13) * .02 + (74 - this.eff(p, 'cal')) * .0075 + this.wear.at(p.x, p.y) * .1, 0, .4)) { b.owner = null; b.by = p; b.kind = 'loose'; b.kt = 0; b.vx *= .32; b.vy *= .32; b.vz = rnd(1, 2.4); b.tried.clear(); this.trajT = 0; p.lock = .22; this.emit('heavy', { p }); return; }
    if (this.state === 'play' && p.role !== 'K' && !(p.an && p.slide > 0) && v > 6) this.play(p, z > 1.3 ? 'h:kong' : z > .8 ? 'h:konu' : z > .5 ? 'h:kond' : pick(['h:kon', 'h:konb', 'h:kont']), rnd() < .5); this.emit('gain', { p, turnover: prev !== p.t });
    const q = this.queue; this.queue = null; if (q && this.t - q.T < 2.2 && q.c.t === p.t && this.state === 'play' && (!q.c.lock || q.c.lock === p)) { q.c.p = p; this.act(q.c, q.a); }
  }
  contacts(dt) {
    const b = this.ball, o = b.owner;
    if (o) {
      if (o.role === 'K' && o.hold > 0) return; const oc = this.ctlOf(o), guard = (oc && oc.shield ? .45 : 1) * (o.spr ? 1.25 : 1);
      for (const q of this.opp(o.t).players) {
        const e = hyp(q.x - b.x, q.y - b.y), k = q.role === 'K', pk = q.poke > 0; if (q.down > 0 || q.lock > 0 || q.slide > 0 || q.off || e > (k ? 1.5 : pk ? 1.42 : .98) || !k && !pk && Math.cos(adiff(Math.atan2(b.y - q.y, b.x - q.x), q.face)) < -.1 || o.prot > 0 && !k && !pk || q.dv) continue; const c = this.ctlOf(q), ai = c ? 1 : this.teams[q.t].ai.press, df = clamp(this.eff(q, 'def') - this.eff(o, 'cal') + 6, -34, 34);
        if (pk && !k) { q.poke = 0; if (rnd() < clamp(.52 + df * .008 - (o.prot > 0 ? .3 : 0), .1, .86) * (guard < 1 ? .7 : 1)) { o.lock = .55; this.rate(q, .09); this.gain(q); this.emit('tackle', { p: q }); return; } if (rnd() < .2 + (Math.cos(q.face - o.face) > .5 ? .14 : 0)) { this.trip(q, o, 'ayak'); if (this.state !== 'play' || !b.owner) return; } q.lock = .4; continue; }
        if (rnd() < dt * (k ? 4 : TUNE.tackle * ai * guard * Math.exp(df / 42) * (c && (c.mv || c.to) ? 1.5 : 1))) { o.lock = .55; if (rnd() < .3) { o.down = .5; this.play(o, 'h:sendel'); } if (!k && rnd() < .13) { this.trip(q, o, 'ayak'); return; } this.rate(q, .07); this.gain(q); if (k) { q.hold = .01; this.play(q, 'h:gkap'); } else this.play(q, 'h:ayak'); this.emit('tackle', { p: q }); return; }
      } return;
    }
    if (b.kind !== 'shot' && b.z > 1.5) { if (this.havaTemas()) return; if (b.z > 1.8) return; }
    if (b.kind === 'shot' && b.z < .5 && b.kt > .4 && hyp(b.vx, b.vy) < 8) { b.kind = 'loose'; this.trajT = 0; }
    const near = []; for (const p of this.all) { if (p.down > 0 || p.lock > 0 || p.off || p.dv) continue; const e = hyp(p.x - b.x, p.y - b.y); if (e < (p === b.recv ? FOOT + .2 : FOOT - .1) + (p.role === 'K' ? .25 : 0)) near.push([e, p]); } if (!near.length) return; near.sort((a, c) => a[0] - c[0]);
    const v = hyp(b.vx, b.vy); if (b.kind === 'shot') { if (v < 8 && b.kt > .4) { b.kind = 'loose'; b.type = ''; } return; }
    for (const [, p] of near) {
      if (b.z > (p.role === 'K' ? 2.7 : 1.75)) continue; if (p === b.by && b.kt < (b.kind === 'knock' ? .3 : .45)) continue;
      if (b.by && p.t !== b.by.t && b.recv && b.kt < 3) { if (b.tried.has(p)) continue; b.tried.add(p); const c = this.ctlOf(p); if (rnd() > clamp(TUNE.cut - v * TUNE.cutV + (this.eff(p, 'def') + p.r - 140) * .0025 + (c ? .25 : 0) + (b.kind === 'knock' ? .15 : 0), .08, .92)) { if (v > 9 && b.z < 1.4 && hyp(p.x - b.x, p.y - b.y) < .5 && rnd() < .3) { this.loose(p, b.vx * rnd(.25, .5) + rnd(-3, 3), b.vy * rnd(-.2, .4) + rnd(-3, 3), rnd(.5, 3)); p.lock = .35; this.play(p, 'h:blok'); this.emit('block', { p, v }); return; } continue; } this.play(p, 'h:kes'); }
      if (b.recv && p !== b.recv && p.t === b.recv.t && v > 9 && hyp(b.recv.x - b.x, b.recv.y - b.y) < 5) continue; if (this.offCheck(p)) return; const sv = p.role === 'K' && p.t !== b.last; const byp = b.by; this.gain(p); if (p.role === 'K' && b.owner === p && this.inBox(p.x, p.y, -this.teams[p.t].dir) && (sv || byp && byp.t !== p.t)) { p.hold = .01; this.play(p, b.z < .8 ? 'h:gtuty' : 'h:gtut'); } return;
    }
  }
  head(p, d, m) { const w = m && m.y * d > -.3 ? Math.atan2(m.y, m.x) + rnd(-.2, .2) : Math.atan2(d, rnd(-1, 1)), v = rnd(9.5, 12.5) + this.eff(p, 'fiz') * .065; p.face0 = p.face; this.kick(p, 'loose', { vx: Math.cos(w) * v, vy: Math.sin(w) * v, vz: rnd(4, 7) }, {}, null); if (p.role !== 'K') this.kafaOyna(p, w); this.rate(p, .05); this.emit('clear', { p }); }

  // ---------- seri penaltılar ----------
  startPens() { for (const p of this.all) if (p.yerde) { p.off = true; p.down = 1e9; } this.pens = { k: [[], []], turn: this.firstKick }; this.state = 'pens'; this.queue = null; this.later = null; this.penNext(); }
  penNext() {
    const P = this.pens, t = P.turn, o = this.teams[t].players.filter(p => p.role !== 'K' && !p.off).sort((a, b) => b.a.sut + b.r - a.a.sut - a.r), k = o[P.k[t].length % o.length], g = this.teams[1 - t].players.find(p => p.role === 'K'); P.ready = P.done = P.over = false; P.wait = 1; this.taker = k; this.dive = null; this.diveH = .5; this.wind = null; for (const p of this.all) this.calm(p); this.freeBall(0, L - SPOT); this.ball.saved = false; let i = 0;
    for (const p of this.all) { if (p.role !== 'K') { const n = p.t ? i - 10 : i; p.gx = (p.t ? 1 : -1) * (3.5 + (n % 10) * 1.15); p.gy = 1; i++; } else { p.gx = -BOXW - 2; p.gy = L - 6; } } k.gx = -1.2; k.gy = L - SPOT - 3.2; g.gx = 0; g.gy = L - .4; this.offs(); this.snap(); for (const p of this.all) if (p.role !== 'K' && p !== k) p.face = Math.PI / 2; for (const c of this.ctl) if (!c.lock) c.p = c.t === t ? k : g; this.st = .7; this.emit('cut'); this.emit('penturn', { t, k });
  }
  stepPens(dt) {
    const P = this.pens, b = this.ball, k = this.taker, g = this.keeper(1), hum = this.teams[P.turn].human;
    if (P.ready) { g.x = Math.sin(this.t * 3.2) * .55; if (!g.an) this.play(g, 'h:gsek'); g.face = -Math.PI / 2; if (!hum && (this.st -= dt) <= 0 && (this.dive != null || !this.teams[g.t].human || this.st < -4)) { P.ready = false; P.done = true; this.run(k, () => this.doShot(k, pick([-3.4, -3, -2.6, 0, 2.6, 3, 3.4]) + rnd(-.3, .3), rnd(.3, 2.2), { side: 1, pen: true, pow: rnd(.3, .9) })); } return; }
    if (!P.done) { if ((this.st -= dt) <= 0) { P.ready = true; this.st = rnd(.5, 1); } return; } if (this.wind) return;
    if (!P.over) { if (g.dv) this.diving(g, dt); else if ((g.react -= dt) <= 0 && !g.seen) this.launch(g, 1); this.fly(dt); if (!P.over && b.kt > 1 && hyp(b.vx, b.vy) < .6) this.penDone(false); }
    else { if (g.dv) this.diving(g, dt); this.fly(dt, true); if ((P.wait -= dt) <= 0) { const w = this.penWinner(); if (w >= 0) { this.penW = w; this.state = 'end'; this.finale(); this.emit('end'); } else { P.turn = 1 - P.turn; this.penNext(); } } }
  }
  penDone(ok) { const P = this.pens; if (P.over) return; P.over = true; P.wait = 1.9; P.k[P.turn].push(ok ? 1 : 0); const k = this.taker, g = this.keeper(1); k.lock = 0; k.down = 0; this.play(k, ok ? pick(ANIMS.s.filter(i => !CLIP[i].mv)) : pickR('miss')); if (!ok && !g.dv) this.play(g, pickR('save')); this.emit('pen', { ok, t: P.turn }); }
  penWinner() { const [a, b] = this.pens.k, s = k => k.reduce((x, y) => x + y, 0), A = s(a), B = s(b), n = 5; if (a.length <= n && b.length <= n) { if (A > B + n - b.length) return 0; if (B > A + n - a.length) return 1; if (a.length < n || b.length < n) return -1; } return a.length === b.length && A !== B ? (A > B ? 0 : 1) : -1; }

  // ---------- antrenman ----------
  startDrill(k) { this.drill = { k, n: 0, hit: 0, run: 0, best: 0, arm: 0 }; this.kickTeam = this.firstKick = 0; for (const p of this.all) { p.gx = p.x = p.bx * W * .8 * this.teams[p.t].dir; p.gy = p.y = p.by * L * .7 * this.teams[p.t].dir; } this.drillNext(); }
  drillNext() {
    const D = this.drill, k = D.k, me = this.lockIn(0) || this.teams[0].players[9]; D.done = 0; D.left = 9; D.shot = 0; D.arm = 1; this.dive = null; this.diveH = .5; this.wind = null; for (const p of this.all) { p.off = false; this.calm(p); p.st = 1; p.en = 1; p.yel = 0; } this.levels();
    if (k === 'fk') this.dead('freekick', 0, rnd(-19, 19), L - rnd(19, 31), 'Serbest vuruş'); else if (k === 'pen') this.dead('penalty', 0, 0, L - SPOT, 'Penaltı'); else if (k === 'gk') this.dead('penalty', 1, 0, -(L - SPOT), 'Kurtar!'); else if (k === 'cross') this.dead('corner', 0, pick([-1, 1]) * (W - .3), L - .3, 'Korner');
    else { // bitiricilik ve bire bir
      const n = k === 'duel' ? 2 : 1, y = L - (k === 'duel' ? 36 : rnd(17, 24)), x = rnd(-13, 13), ds = this.teams[1].players.filter(p => p.role === 'D').slice(1, 1 + n), g1 = this.teams[1].players[0]; for (const p of this.all) if (p !== me && !ds.includes(p) && p !== g1 && p !== this.teams[0].players[0]) p.off = true; this.offs(); me.gx = x; me.gy = y - .8; g1.gx = 0; g1.gy = L - 1.5; this.teams[0].players[0].gx = 0; this.teams[0].players[0].gy = -L + 2; ds.forEach((p, i) => { p.gx = x + (k === 'duel' ? (i ? 4 : -2) : pick([-4, 4])); p.gy = k === 'duel' ? y + 9 + i * 6 : y - 2.5; }); this.snap(); me.face = Math.PI / 2; this.freeBall(x, y); this.state = 'play'; this.gain(me); me.prot = .8; for (const c of this.ctl) c.p = me; D.arm = 0; this.emit('cut'); this.emit('drill', D); return;
    }
    D.arm = 0; this.freeBall(this.sp.x, this.sp.y); this.snap(); this.sp.f = 5; this.sp.T = 0; this.st = .5; this.emit('cut'); this.emit('drill', D);
  }
  drillT(dt) { const D = this.drill, b = this.ball, set = !['shoot', 'duel'].includes(D.k), foe = b.owner && b.owner.t !== (D.k === 'gk' ? 1 : 0); if ((D.left -= dt * (set ? 2 : 1)) <= 0 || foe && b.owner.hold !== 0 || foe && !set || set && D.k !== 'cross' && b.owner) this.drillEnd(0); }
  drillEnd(ok) { const D = this.drill; if (D.k === 'gk') ok = 1 - ok; if (D.done) return; D.done = 1; D.n++; if (ok) { D.hit++; D.run++; D.best = Math.max(D.best, D.run); } else D.run = 0; const g = this.state === 'goal'; this.state = 'drill'; this.st = g ? .1 : 1.3; this.queue = null; this.emit('drillend', { ok, D }); }
}
// çalım sırasında topun izlediği yol: [yana, ileri, yukarı] metre
const TOPYOL = { 'h:kroket': [.62, 0, 0], 'h:elastik': [.6, .1, 0], 'h:tabany': [.5, 0, 0], 'h:rulet': [.3, -.35, 0], 'h:mcg': [.45, .1, 0], 'h:berba': [.3, -.5, 0], 'h:ucgen': [.4, -.5, 0], 'h:cekis': [0, -.75, 0], 'h:topukc': [0, -.9, 0], 'h:topukt': [0, .55, 0], 'h:kopru': [0, .8, 0], 'h:sombre': [0, .5, 2.3], 'h:gokk': [0, -.3, 2.7], 'h:lakro': [0, 0, .5], 'h:sahrab': [.5, 0, 0], 'h:okocha': [.35, .2, 0] };
const TICKS = ['kayT', 'ayil', 'zip', 'ziT', 'lock', 'prot', 'burst', 'burstCd', 'slideCd', 'poke', 'pokeCd', 'down'];

// Oynanmayan maçlar: skoru takım gücü ve kondisyon belirler. a, b: güç; o: {home, fa, fb, ko}
function poisson(l) { let k = 0, p = 1; const e = Math.exp(-l); do { k++; p *= Math.random(); } while (p > e); return k - 1; }
const goalRate = d => 1.33 * Math.exp(clamp(d, -45, 45) * .05);
function quickScore(a, b, o = {}) { const d = a + (o.home ?? 2.6) - (1 - (o.fa ?? 1)) * 15 - b + (1 - (o.fb ?? 1)) * 15, s = [poisson(goalRate(d)), poisson(goalRate(-d))]; if (o.ko && s[0] === s[1]) { const e = [poisson(goalRate(d) / 3.2), poisson(goalRate(-d) / 3.2)]; s[0] += e[0]; s[1] += e[1]; s.et = 1; if (s[0] === s[1]) s.pen = Math.random() < clamp(.5 + d * .006, .35, .65) ? 0 : 1; } return s; }
// ---------- anlık görüntü: tekrar gösterimi ve online için 22 oyuncu + top, 12 bayt/oyuncu ----------
const CLIPS = Object.keys(CLIP), STATES = ['kickoff', 'dead', 'set', 'play', 'goal', 'half', 'end', 'pens', 'var', 'drill'];
function pack(m) {
  const n = 22, a = new Int16Array(12 + n * 6), b = m.ball, q = (v, k) => clamp(Math.round(v * k), -32768, 32767); a[0] = q(b.x, 400); a[1] = q(b.y, 400); a[2] = q(b.z, 400); a[3] = q(b.wx, 60); a[4] = q(b.wy, 60); a[5] = q(b.wz, 60); a[6] = STATES.indexOf(m.state); a[7] = b.owner ? m.all.indexOf(b.owner) : -1; a[8] = q(b.vx, 200); a[9] = q(b.vy, 200); a[10] = q(b.vz, 200); a[11] = b.recv ? m.all.indexOf(b.recv) : -1;
  for (let i = 0; i < n; i++) { const p = m.all[i], o = 12 + i * 6; a[o] = q(p.x, 400); a[o + 1] = q(p.y, 400); a[o + 2] = q(p.z, 400); a[o + 3] = q(((p.face % 6.28319) + 6.28319) % 6.28319, 5000); a[o + 4] = (p.an ? (CLIPS.indexOf(p.an) + 1) * 2 + p.am : 0) + (Math.round(clamp(p.tilt, 0, 1.5) * 10) << 11); a[o + 5] = q(Math.min(p.at % 60, 60), 500); } return a;
}
function unpack(a, m, c, u) { // c: sonraki kare, u: ara oran
  const f = (i, k) => (c ? a[i] + (c[i] - a[i]) * u : a[i]) / k, b = m.ball, jump = c && hyp(c[0] - a[0], c[1] - a[1]) > 2400; const F = jump ? (i, k) => a[i] / k : f; b.x = F(0, 400); b.y = F(1, 400); b.z = F(2, 400); b.wx = a[3] / 60; b.wy = a[4] / 60; b.wz = a[5] / 60; m.state = STATES[a[6]]; b.owner = a[7] < 0 ? null : m.all[a[7]]; b.vx = a[8] / 200; b.vy = a[9] / 200; b.vz = a[10] / 200; b.recv = a[11] < 0 ? null : m.all[a[11]];
  for (let i = 0; i < 22; i++) { const p = m.all[i], o = 12 + i * 6, far = c && hyp(c[o] - a[o], c[o + 1] - a[o + 1]) > 800, G = far ? (i, k) => a[i] / k : f, x = G(o, 400), y = G(o + 1, 400); if (c && !far) { p.vx = (c[o] - a[o]) / 400 * m.hz; p.vy = (c[o + 1] - a[o + 1]) / 400 * m.hz; } p.x = x; p.y = y; p.z = G(o + 2, 400); let h = a[o + 3] / 5000; if (c) { let d = c[o + 3] / 5000 - h; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; h += d * u; } p.face = h; const k0 = a[o + 4], k = k0 & 2047; p.tilt = (k0 >> 11) / 10; if (c && (c[o + 4] >> 11)) p.tilt = lerp(p.tilt, (c[o + 4] >> 11) / 10, u); p.an = k ? CLIPS[(k >> 1) - 1] : null; p.am = k & 1; p.at = a[o + 5] / 500 + (c ? u / m.hz : 0); }
}
