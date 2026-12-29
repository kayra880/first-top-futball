// Online maç: odayı kuranın cihazı maçı oynatır, diğerleri kumandalarını yollar ve görüntüyü alır.
// Herkes yalnızca kendi durumunu (presence) yayınlar; başkasından gelen her şey denetlenir.
const Net = {
  api: undefined, room: null, code: '', guest: false, peers: [], me: {}, q: [], qn: 0, ev: [], en: 0, buf: [], off: null, tx: 0, k: 0, lastS: 0, seen: -1, evSeen: 0, start: 0, msg: '', cfg: null, applied: {},
  async load() { if (this.api !== undefined) return this.api; if (!window.claude || !claude.use) return (this.api = window.RTCPeerConnection ? P2P : null); try { this.api = await claude.use('room'); } catch (e) { this.api = null; } return this.api; },
  num: (v, a, b) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : 0),
  async open(code, host) {
    this.close(); const api = await this.load(); if (!api) throw new Error('yok'); const id = ++this.start, ad = 'ftf-' + code.toLowerCase(), room = await (api.p2p ? api.join(ad, host) : api.join(ad)); if (id !== this.start) { room.leave(); return; }
    this.code = code; this.guest = !host; this.room = room; this.me = { v: 4, n: S.name || 'Oyuncu', side: host ? 0 : 1, host: host ? 1 : 0, go: 0 }; if (host) this.me.cfg = this.cfg; this.offP = room.onPeers(({ peers }) => { this.peers = peers.slice(); this.changed(); }); this.put({});
  },
  put(p) { if (!this.room) return; Object.assign(this.me, p); try { const r = this.room.presence(this.me); if (r && r.catch) r.catch(() => { }); } catch (e) { } },
  reset() { this.buf = []; this.ev = []; this.q = []; this.qn = this.en = 0; this.seen = -1; this.evSeen = 0; this.off = null; this.tx = 0; this.applied = {}; this.ij = ''; this.lastS = performance.now(); },
  close() { this.start++; this.hid = null; this.msg = ''; if (this.room) { try { if (typeof this.offP === 'function') this.offP(); const r = this.room.leave(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } this.room = null; this.peers = []; G.net = null; this.k = 0; this.played = 0; this.reset(); },
  list() { const seen = new Set(), L1 = []; for (const p of this.peers) { const d = p.presence; if (d && d.v && d.v !== 4 && !this.eskiS) { this.eskiS = 1; G.toast('Oyun sürümleri farklı', 'Birlikte oynamak için ikiniz de en son sürümü indirin.'); } if (!d || d.v !== 4 || seen.has(p.peer)) continue; seen.add(p.peer); L1.push({ id: p.peer, me: !!p.isMe, n: String(d.n || 'Oyuncu').slice(0, 16), side: d.side ? 1 : 0, host: !!d.host, d }); } return L1; },
  hostP() { return this.list().find(p => p.host); }, myId() { const m = this.list().find(p => p.me); return m && m.id; },
  changed() {
    if (this.guest) {
      const h = this.hostP(); if (h) { this.hid = h.id; const c = this.clean(h.d.cfg); if (c) this.cfg = c; if (G.net && h.d.go) this.recv(h.d); else if (!G.net && !this.busy && h.d.go && h.d.go !== this.played) { this.played = h.d.go; this.begin(h.d); } else if (G.net && !h.d.go && G.M && G.M.state !== 'end') this.stop(); this.msg = ''; }
      else if (this.hid) { this.hid = null; this.msg = 'Odayı kuran ayrıldı.'; if (G.net) this.stop(); }
    } else if (G.net) { const L1 = this.list(), ids = new Set(L1.map(p => p.id)); for (const c of G.M.ctl.slice()) if (c.id !== 'ben' && !ids.has(c.id)) { caption(`${c.name} ayrıldı`, 3); G.M.dropCtl(c.id); } for (const p of L1) if (!p.me && !G.M.ctl.some(c => c.id === p.id) && G.M.ctl.length < 8 && G.M.state !== 'end') { G.M.addCtl(p.id, p.side).name = p.n; caption(`${p.n} oyuna girdi`, 3); } }
    if (!G.net && !this.busy && Menu.at === 'lobby') Lobby.room();
  },
  // takım: [sıra, yıl, milli]
  team(v) { return Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] >= Y0 && v[1] <= Y1 && (v[2] ? DB.C[v[0]] && DB.C[v[0]].nat : DB.K[v[0]]) ? [v[0], v[1], v[2] ? 1 : 0] : null; },
  clean(c) { if (!c || typeof c !== 'object') return null; const h = this.team(c.h), a = this.team(c.a); return h && a && Object.hasOwn(TODS, c.tod) && Object.hasOwn(WTHS, c.wth) ? { h, a, tod: c.tod, wth: c.wth, pitch: Object.hasOwn(PITCH, c.pitch) ? c.pitch : 'buyuk', level: clamp(c.level | 0, 0, LEVELS.length - 1), half: this.num(c.half, 30, 400) || 120 } : null; },
  async side(v) { const [k, y, nat] = v; WD.own = null; await DB.year(y); if (nat) await DB.players(k, true); else { WD.setDate(dn(y, 10, 15)); await WD.need([k], true); } return Menu.mk({ k, y, nat }); },
  // iki cihazda da aynı on bir: sıra kurucudan gelir
  line(T, L1) { if (!Array.isArray(L1)) return T; const all = [...T.eleven, ...T.bench], f = i => all.find(p => p.id === i), e = (Array.isArray(L1[0]) ? L1[0] : []).slice(0, 11).map(f), b = (Array.isArray(L1[1]) ? L1[1] : []).slice(0, 14).map(f).filter(Boolean); return e.length === 11 && e.every(Boolean) && new Set(e).size === 11 && FORMS[L1[2]] ? { ...T, eleven: e, bench: b, form: L1[2] } : T; },

  // ---------- maç başı ----------
  launch() { const go = 1 + Math.floor(Math.random() * 1e6), ros = this.list().slice(0, 8).map(p => [p.id, p.side, p.n]); return this.begin({ go, ros }); },
  async begin(d) {
    const c = this.cfg; this.busy = 1; const S1 = await busy('Kadrolar hazırlanıyor…', async () => { let a = await this.side(c.h), b = await this.side(c.a); if (this.guest && Array.isArray(d.ln)) { a = this.line(a, d.ln[0]); b = this.line(b, d.ln[1]); } return [a, b]; }); this.busy = 0; if (!S1 || !this.room) return;
    const y = Math.max(c.h[1], c.a[1]), my = this.myId(); this.reset(); Snd.start(S.set.snd); ui.innerHTML = ''; Menu.at = ''; document.body.classList.remove('menu'); G.demo = false; G.paused = false; G.watch = 0; G.me = null; G.stage.mode = S.set.cam || 'oto'; G.net = 1;
    G.cur = { name: 'Online maç', me: -1, mode: 'play', quit: () => this.stop() }; const M = G.build(S1[0], S1[1], { tod: c.tod, wth: c.wth }, { half: c.half, level: c.level, year: y, varOn: y >= 2018, pitch: c.pitch, ref: { n: mkName(seeded('net' + d.go), 'ESP').full, exp: 8, strict: 5 } }), k = [9, 9];
    if (!this.guest) this.put({ go: d.go, ros: d.ros, ln: S1.map(T => [T.eleven.map(p => p.id), T.bench.map(p => p.id), T.form]), s: '', ev: [], q: [], i: null }); else this.put({ q: [], i: null });
    for (const r of (Array.isArray(d.ros) ? d.ros : []).slice(0, 8)) if (Array.isArray(r)) { const mine = r[0] === my, t = r[1] ? 1 : 0, q = M.addCtl(mine ? 'ben' : String(r[0]).slice(0, 64), t); q.name = String(r[2] || 'Oyuncu').slice(0, 16); q.p = M.teams[t].players[k[t]--] || M.teams[t].players[5]; if (mine) this.mine(q); } G.stage.view(G.stage.mode, true); G.hudOn('Online maç');
  },
  mine(c) { G.me = c; G.cur.me = c.t; G.stage.dirU = G.M.teams[c.t].dir; },
  stop() { const m = this.msg; G.net = null; G.me = null; G.paused = false; if (!this.guest) this.put({ go: 0, s: '', ev: [], m: null }); Menu.demo(); if (this.room) Lobby.room(m); else Lobby.open(m); },

  // ---------- kuran taraf ----------
  enc(d) { const M = G.M, f = v => (v && v.src && v.role ? '#' + M.all.indexOf(v) : typeof v === 'number' ? Math.round(v * 100) / 100 : v && typeof v === 'object' ? (v.p && v.mv !== undefined ? 0 : Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x !== 'object' && typeof x !== 'function').map(([a, x]) => [a, f(x)]))) : v); return d && typeof d === 'object' ? Object.fromEntries(Object.entries(d).map(([a, v]) => [a, f(v)])) : d; },
  event(k, d) { if (this.guest || ['gain', 'bounce', 'select', 'burst', 'touch', 'heavy', 'slip', 'clear'].includes(k)) return; this.ev.push([++this.en, k, k === 'sub' ? { t: d.t, p: '#' + G.M.all.indexOf(d.p), oi: d.out.id, ii: d.in.id } : this.enc(d)]); if (this.ev.length > 10) this.ev.shift(); },
  FL: ['sprint', 'contain', 'call', 'rush', 'shield', 'dur'],
  host(dt) {
    const M = G.M, n = this.num, my = this.myId(); for (const p of this.list()) {
      if (p.me) continue; const c = M.ctl.find(q => q.id === p.id); if (!c) continue; const i = p.d.i; if (i && typeof i === 'object') { c.mv = Array.isArray(i.m) ? { x: n(i.m[0], -1, 1), y: n(i.m[1], -1, 1) } : null; c.to = Array.isArray(i.t) ? { x: n(i.t[0], -W, W), y: n(i.t[1], -L, L) } : null; this.FL.forEach((f, j) => (c[f] = !!((i.f | 0) >> j & 1))); } else { c.mv = c.to = null; for (const f of this.FL) c[f] = false; }
      const done = this.applied[p.id] || 0; if (Array.isArray(p.d.q)) for (const e of p.d.q.slice(-6)) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] > done) { this.applied[p.id] = e[0]; const a = this.act1(e[1]); if (a) this.take(M, c, a); }
    }
    if ((this.tx -= dt) > 0) return; this.tx = .05; const b = new Uint8Array(pack(M).buffer); let s = ''; for (const x of b) s += String.fromCharCode(x); const r = v => Math.round(v * 100) / 100, end = M.state === 'end' || M.state === 'half';
    this.put({ s: btoa(s), k: ++this.k, h: Math.round(performance.now()), ev: this.ev, m: { c: Math.round(M.clock * 10) / 10, hf: M.half, sc: M.score, tk: M.taker ? M.all.indexOf(M.taker) : -1, sp: M.sp ? [M.sp.kind, M.sp.t, r(M.sp.x), r(M.sp.y), M.sp.shootable ? 1 : 0] : null, x: M.spec ? [M.spec.t, M.spec.id] : null, l: M.label || '', w: M.wind ? 1 : 0, d: M.teams[0].dir, pn: M.pens ? [M.pens.turn, M.pens.ready ? 1 : 0, M.pens.k[0].join(''), M.pens.k[1].join('')] : null, of: M.all.map(p => (p.off ? 1 : 0)).join(''), ctl: M.ctl.map(c => [c.id === 'ben' ? my : c.id, M.all.indexOf(c.p), r(Math.max(0, c.p.burstCd)), r(c.p.en), r(c.p.st), c.p.yel, c.t]), st: end ? M.stats : null, pl: end ? M.all.map(p => [Math.round(p.mr * 10), p.g, p.as, Math.round(p.st * 100)]) : null } });
  },
  take(M, c, a) { if (a.k === 'sub') { const T = M.teams[c.t], q = T.bench.find(p => String(p.id) === a.id); if (q && T.players[a.o]) M.sub(c.t, a.o, q.id); } else if (a.k === 'plan') M.teams[c.t].plan = a.p; else M.act(c, a); },
  act1(a) {
    if (!a || typeof a !== 'object') return null; const n = this.num, k = a.k, m = Array.isArray(a.m) ? [n(a.m[0], -1, 1), n(a.m[1], -1, 1)] : null; if (k === 'sub') return Number.isInteger(a.o) && a.o >= 0 && a.o < 11 ? { k, o: a.o, id: String(a.id).slice(0, 40) } : null; if (k === 'plan') return PLANS[a.p] ? { k, p: a.p } : null;
    if (['shoot', 'pass', 'cross', 'thru', 'skill', 'knock', 'fall', 'tackle', 'slide', 'q', 'gdive', 'appeal'].includes(k)) return { k, m, pow: n(a.pow, 0, 1), mod: ['power', 'fine', 'chip', 'low'].includes(a.mod) ? a.mod : undefined, lob: a.lob ? 1 : 0, low: a.low ? 1 : 0, up: !!a.up };
    if (!['sw', 'tap', 'sl'].includes(k)) return null; return { k, x: n(a.x, -W - 2, W + 2), y: n(a.y, -L - 4, L + 4), goal: a.goal && typeof a.goal === 'object' ? { x: n(a.goal.x, -8, 8), z: n(a.goal.z, 0, 6) } : null, pow: n(a.pow, 0, 1), curl: n(a.curl, -1, 1), dx: n(a.dx, -1, 1), up: n(a.up, 0, 1), to: Number.isInteger(a.to) ? clamp(a.to, -1, 10) : undefined };
  },

  // ---------- katılan taraf ----------
  act(a) { this.q.push([++this.qn, a]); if (this.q.length > 5) this.q.shift(); this.put({ q: this.q }); },
  stick(w, f) { const c = G.me; if (!c) return; if (w !== undefined && !f.to) c.mv = w; Object.assign(c, f); if (!f.to && !G.aim) c.to = null; },
  recv(d) {
    if (typeof d.s !== 'string' || d.s.length < 200 || d.s.length > 900 || !(d.k > this.seen)) return; let a; try { const s = atob(d.s), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); a = new Int16Array(b.buffer); } catch (e) { return; }
    if (a.length !== 144 || a[6] < 0 || a[6] >= STATES.length || a[7] > 21 || a[11] > 21) return; for (let i = 0; i < 22; i++) if (((a[16 + i * 6] & 1023) >> 1) > CLIPS.length) return; this.seen = d.k; const now = performance.now(), t = this.num(d.h, 0, 1e12), o = now - t; this.lastS = now; this.off = this.off === null ? o : o < this.off ? lerp(this.off, o, .4) : lerp(this.off, o, .02); this.buf.push({ t, a, m: d.m && typeof d.m === 'object' ? d.m : {}, ev: Array.isArray(d.ev) ? d.ev : [] }); if (this.buf.length > 24) this.buf.shift();
  },
  play(dt) {
    const M = G.M, B = this.buf, now = performance.now(), idle = now - this.lastS; if (M.state !== 'end') { if (idle > 2500) tip('Bağlantı bekleniyor…', .4); if (idle > 15000) { this.msg = 'Bağlantı koptu.'; return this.stop(); } }
    if (B.length > 1) { const rt = now - this.off - 120; let i = B.length - 2; while (i > 0 && B[i].t > rt) i--; const p = B[i], q = B[i + 1], u = clamp((rt - p.t) / Math.max(1, q.t - p.t), 0, 1); M.hz = 1000 / Math.max(20, q.t - p.t); this.meta(p.m); unpack(p.a, M, q.a, u); M.t += dt; this.fire(p.ev); M.ct = M.state === 'goal' ? (M.ct || 0) + dt : 0; }
    if ((this.tx -= dt) <= 0 && G.me) { this.tx = .05; const c = G.me, r = v => Math.round(v * 100) / 100, f = this.FL.reduce((s, k, j) => s | (c[k] ? 1 << j : 0), 0), i = c.mv || c.to || f ? { m: c.mv ? [r(c.mv.x), r(c.mv.y)] : 0, t: c.to ? [r(c.to.x), r(c.to.y)] : 0, f } : null, j = JSON.stringify(i); if (j !== this.ij) { this.ij = j; this.put({ i }); } }
  },
  meta(m) {
    const M = G.M, n = this.num, idx = i => (Number.isInteger(i) && M.all[i]) || null; M.clock = n(m.c, 0, 200); M.half = n(m.hf, 1, 5) || 1; if (Array.isArray(m.sc)) { const a = n(m.sc[0], 0, 99) | 0, b = n(m.sc[1], 0, 99) | 0; if (a !== M.score[0] || b !== M.score[1]) { M.score = [a, b]; G.score(); } } if (m.d === 1 || m.d === -1) { M.teams[0].dir = m.d; M.teams[1].dir = -m.d; }
    M.taker = idx(m.tk); M.sp = Array.isArray(m.sp) ? { kind: String(m.sp[0]).slice(0, 12), t: m.sp[1] ? 1 : 0, x: n(m.sp[2], -60, 60), y: n(m.sp[3], -60, 60), shootable: !!m.sp[4] } : M.sp || { kind: '', t: 0, x: 0, y: 0 }; M.spec = Array.isArray(m.x) && SHOT[m.x[1]] ? { t: m.x[0] ? 1 : 0, id: m.x[1] } : null; M.label = String(m.l || '').slice(0, 30); M.wind = m.w ? {} : null; if (typeof m.of === 'string') M.all.forEach((p, i) => (p.off = m.of[i] === '1'));
    if (Array.isArray(m.pn)) M.pens = { turn: m.pn[0] ? 1 : 0, ready: !!m.pn[1], k: [2, 3].map(i => String(m.pn[i]).replace(/[^01]/g, '').slice(0, 30).split('').map(Number)) };
    if (Array.isArray(m.ctl)) { const my = this.myId(), L1 = m.ctl.slice(0, 8).filter(Array.isArray); for (const [id, i, cd, en, st, yel, t] of L1) { const mine = id === my, key = mine ? 'ben' : String(id), p = idx(i); let c = M.ctl.find(q => q.id === key); if (!c && p && M.ctl.length < 8) { c = M.addCtl(key, t ? 1 : 0); c.name = (this.list().find(q => q.id === id) || { n: 'Oyuncu' }).n; if (mine) this.mine(c); } if (c && p) { c.p = p; p.burstCd = n(cd, 0, 5); p.en = n(en, 0, 1); p.st = n(st, 0, 1); p.yel = n(yel, 0, 2); } } for (const c of M.ctl.slice()) if (c.id !== 'ben' && !L1.some(x => String(x[0]) === c.id)) M.dropCtl(c.id); }
    if (m.st && typeof m.st === 'object') for (const k in M.stats) if (Array.isArray(m.st[k])) M.stats[k] = [n(m.st[k][0], 0, 1e6), n(m.st[k][1], 0, 1e6)]; if (Array.isArray(m.pl)) M.all.forEach((p, i) => { const q = m.pl[i]; if (Array.isArray(q)) { p.mr = n(q[0], 0, 100) / 10; p.g = n(q[1], 0, 30) | 0; p.as = n(q[2], 0, 30) | 0; p.st = n(q[3], 0, 100) / 100; } });
  },
  fire(ev) {
    const M = G.M, T1 = (v, l) => String(v ?? '').slice(0, l); for (const e of ev) {
      if (!Array.isArray(e) || !(e[0] > this.evSeen)) continue; this.evSeen = e[0]; const k = T1(e[1], 12); let d = e[2]; if (d && typeof d === 'object') { d = { ...d }; for (const a in d) { if (typeof d[a] === 'string') d[a] = /^#\d+$/.test(d[a]) ? M.all[+d[a].slice(1)] || M.all[9] : d[a].slice(0, 60); } }
      try {
        if (k === 'goal') { M.scorer = d.p && d.p.src ? d.p : M.all[9]; M.scoreSide = d.t ? 1 : 0; M.ct = 0; const g = d.g || {}; M.goals.push(d.g = { t: d.t ? 1 : 0, n: M.scorer.name, own: !!d.own, id: M.scorer.src.id, m: this.num(g.m, 0, 130), mt: T1(g.mt, 8), as: T1(g.as, 30), type: T1(g.type, 24), d: this.num(g.d, 0, 99) }); }
        if (k === 'cancel') M.goals.pop(); if (k === 'special' && !SHOT[d.id]) continue; if (k === 'penturn' && !M.pens) M.pens = { turn: 0, k: [[], []] };
        if (k === 'sub') { const t = d.t ? 1 : 0, Q = M.teams[t], q = Q.bench.find(p => p.id === d.ii); if (!q || !d.p || !d.p.src || d.p.t !== t) continue; const old = d.p.src; Q.bench = Q.bench.filter(p => p !== q); M.subs[t]++; M.fill(d.p, q); d = { t, p: d.p, out: old, in: q }; } onEvent(k, d, M);
      } catch (x) { console.warn('online olay', k, x); }
    }
  }
};

// ---------- oda ekranları ----------
const Lobby = {
  SH: '<claude-share hidden><button class="btn alt">Sayfayı paylaş</button></claude-share>',
  ERR: { yok: 'Bu kodla açık oda yok. Kodu kontrol et, arkadaşının odası da açık kalsın.', dolu: 'Oda dolu. En çok 8 kişi oynayabilir.', dolukod: 'Bu oda kodu kullanılıyor. Yeniden Oda kur’a bas.', ag: 'Online sunucusuna ulaşılamadı. İnternetini kontrol edip yeniden dene.', yol: 'Arkadaşına bağlanılamadı. İkiniz de yeniden deneyin, olmazsa başka bir internetle (örneğin telefondan) bağlanın.' },
  open(msg = '') {
    Menu.demo(); Menu.at = 'online'; if (!S.name) { S.name = 'Oyuncu ' + (100 + (Math.random() * 900 | 0)); save(); } sheet({ t: 'Online', sub: 'Arkadaşınla aynı takımda ya da karşılıklı oyna.', key: 'online', cls: 'mid', body: `${msg ? `<p class="warn">${esc(msg)}</p>` : ''}<label class="sel"><span>Adın</span><input id="ad" maxlength="16" value="${esc(S.name)}" autocomplete="off"></label><div class="two"><div class="card"><h3>Oda kur</h3><p>Takımları, yılı ve havayı sen seçersin. Arkadaşın kodla girer.</p>${btn('new', 'Oda kur')}</div><div class="card"><h3>Odaya katıl</h3><label class="sel"><span>Oda kodu</span><input id="kod" maxlength="5" placeholder="Dört karakter" autocapitalize="characters" autocomplete="off"></label>${btn('join', 'Katıl')}</div></div><p class="note">${window.claude && claude.use ? 'Arkadaşının bu sayfayı açabilmesi için sayfayı onunla paylaşman ve ikinizin de Claude hesabıyla girmiş olması gerekir.' : 'Hesap gerekmez. Arkadaşında da oyunun bu sürümü açık olsun, oda kodunu ona söyle. Oyuncular doğrudan birbirine bağlandığı için internet (IP) adresleri birbirine görünebilir, kodu tanıdıklarınla paylaş.'}</p>${this.SH}` });
    const nm = () => { S.name = $('ad').value.trim().slice(0, 16) || S.name; save(); }, go = async (code, host) => { nm(); let err = ''; await busy('Bağlanıyor…', async () => { try { if (host && !Net.cfg) await this.first(); await Net.open(code, host); } catch (e) { err = e.k ? this.ERR[e.k] : Net.api ? 'Odaya bağlanılamadı. Biraz sonra yeniden dene.' : 'Online oyun burada açılamıyor. Sayfayı claude.ai üzerinden, hesabınla girip aç.'; } return 1; }); if (err) return this.open(err); if (Net.room) this.room(); };
    on({ back: () => { nm(); Menu.home(); }, new: () => { if (Net.guest) Net.cfg = null; go(Array.from({ length: 4 }, () => pick('ABCDEFGHJKLMNPRSTUVYZ23456789'.split(''))).join(''), true); }, join: () => { const k = $('kod').value.trim().toUpperCase().replace(/İ/g, 'I').replace(/[^A-Z0-9]/g, ''); if (k.length < 4) { $('kod').focus(); return G.toast('Dört karakterlik kodu yaz'); } go(k, false); } });
  },
  async first() { await DB.year(2026); const e = G.pickEnv(); Net.cfg = { h: [clubBy('Galatasaray', 2026), 2026, 0], a: [clubBy('Fenerbahçe', 2026), 2026, 0], tod: e.tod, wth: e.wth, level: S.set.level, half: S.set.half, pitch: S.set.pitch || 'buyuk' }; },
  T(v) { return v[2] ? WD.natTeam(v[0]) : DB.K[v[0]]; },
  room(msg = Net.msg || '') {
    if (!Net.room) return this.open(msg); Menu.at = 'lobby'; const L1 = Net.list(), host = !Net.guest, c = Net.cfg, my = Net.me.side, w = msg ? `<p class="warn">${esc(msg)}</p>` : '', out = () => { Net.close(); this.open(); };
    if (!host && (!Net.hostP() || !c)) { sheet({ t: 'Oda ' + esc(Net.code), sub: 'Kurucu bekleniyor…', key: 'oda', cls: 'mid', body: `${w}<p>Kod doğruysa, kurucu odaya girince takımlar burada görünür.</p>` }); return on({ back: out }); }
    const row = t => { const v = t ? c.a : c.h, T = this.T(v); return `<div class="card side"><div class="dh">${crest(T, 60)}<div><h3>${esc(T.short)}</h3><p>${v[1]}${v[2] ? ' milli takımı' : ''}</p></div></div><ul class="ppl">${L1.filter(p => p.side === t).map(p => `<li>${ic('man', 18)}${esc(p.n)}${p.me ? ' (sen)' : ''}${p.host ? ', kurucu' : ''}</li>`).join('') || '<li class="note">Yapay zekâ oynatır</li>'}</ul>${btn('side:' + t, my === t ? 'Buradasın' : 'Bu takıma geç', my === t ? '' : 'alt')}${host ? btn('pick:' + (t ? 'a' : 'h'), 'Takımı değiştir', 'alt') : ''}</div>`; }, R = (k, t) => `<div class="set"><h3>${t}</h3>${seg('c:' + k, c[k], OPT[k].filter(x => x[0] !== 'oto'))}</div>`;
    sheet({ t: 'Oda ' + esc(Net.code), sub: host ? 'Kodu arkadaşına söyle. Aynı takıma geçerseniz birlikte oynarsınız.' : 'Tarafını seç, kurucu başlatsın.', key: 'oda', body: `${w}<div class="two">${row(0)}${row(1)}</div>${host ? `<div class="grid2">${R('level', 'Yapay zekâ zorluğu')}${R('half', 'Devre süresi')}${R('tod', 'Saat')}${R('wth', 'Hava')}${R('pitch', 'Saha boyu')}</div>${this.SH}` : `<p class="note">${TODS[c.tod]}, ${WTHS[c.wth].toLocaleLowerCase('tr')}, zorluk: ${LEVELS[c.level].n}.</p>`}`, foot: host ? btn('go', L1.length > 1 ? 'Maçı başlat' : 'Tek başına başlat') : '' });
    const put = () => { Net.put({ cfg: Net.cfg }); this.room(); }; on({ back: out, side: t => { Net.put({ side: +t }); const m = L1.find(p => p.me); if (m) m.d.side = +t; this.room(); }, c: v => { const i = v.indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1); Net.cfg = { ...c, [k]: isNaN(+x) ? x : +x }; put(); }, pick: s => { Menu.at = 'pick'; Pick.open({ t: s === 'h' ? 'Ev sahibi' : 'Konuk takım', y: c[s][1], years: 1, nat: 1, back: () => this.room(), cb: (k, y, nat) => { Net.cfg = { ...Net.cfg, [s]: [k, y, nat ? 1 : 0] }; put(); } }); }, go: () => Net.launch() });
  }
};
