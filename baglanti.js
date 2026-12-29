// Doğrudan bağlantı: hesap istemeden, oda koduyla oyuncuları birbirine bağlar (WebRTC).
// Genel PeerJS sunucusu yalnız tanıştırır; maç verisi oyuncular arasında gider. Aktarma (TURN) sunucusu yok, çok kısıtlı ağlarda bağlantı kurulamayabilir.
// Odayı kuran merkezdedir: herkes ona bağlanır, o da herkesin durumunu diğerlerine iletir.
const P2P = {
  p2p: true, WS: 'wss://0.peerjs.com/peerjs', MAX: 7,
  ice: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] },
  err: k => Object.assign(new Error(k), { k }),
  rnd: () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join(''),
  join(name, host) { return new Promise((ok, no) => new P2PRoom(name, host, ok, no)); }
};

class P2PRoom {
  constructor(name, host, ok, no) {
    this.host = host; this.hid = name; this.id = host ? name : 'ftfg-' + P2P.rnd(); this.token = P2P.rnd(); this.me = {}; this.links = new Map(); this.others = new Map(); this.cbs = new Set(); this.dead = false; this.ready = false;
    this.ok = () => { if (this.ready || this.dead) return; this.ready = true; clearTimeout(this.lim); ok(this); }; this.no = k => { if (this.ready || this.dead) return; this.leave(); no(P2P.err(k)); };
    this.lim = setTimeout(() => this.no(this.opened ? 'yol' : 'ag'), 25000); this.bye = () => this.leave(); addEventListener('pagehide', this.bye); this.tm = setInterval(() => this.tick(), 1000); this.dial();
  }

  // ---------- tanıştırma sunucusu ----------
  dial() {
    if (this.dead) return; const w = this.ws = new WebSocket(`${P2P.WS}?key=peerjs&id=${this.id}&token=${this.token}&version=1.5.4`);
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (w === this.ws && m && typeof m === 'object') this.signal(m); };
    w.onclose = () => { if (w !== this.ws || this.dead) return; if (!this.ready && this.host) return this.no('ag'); if (this.host || !this.ready) this.redial = setTimeout(() => this.dial(), 2500); };
  }
  say(type, dst, payload) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ type, dst, payload })); }
  signal(m) {
    const src = String(m.src || '');
    if (m.type === 'OPEN') { this.opened = true; if (this.host) this.ok(); else if (!this.links.size) this.call(); }
    else if (m.type === 'ID-TAKEN') this.no('dolukod');
    else if (m.type === 'ERROR') this.no('ag');
    else if (m.type === 'EXPIRE') { if (!this.host) this.no('yok'); }
    else if (m.type === 'OFFER' && this.host && /^ftfg-[0-9a-f]{20}$/.test(src) && m.payload) { if (this.links.has(src)) this.drop(src); if (this.links.size > P2P.MAX + 2) return; const l = this.link(src, String(m.payload.connectionId || '').slice(0, 60)); l.pc.ondatachannel = e => this.wire(l, e.channel); this.sdp(l, m.payload); }
    else if (m.type === 'ANSWER' && !this.host && src === this.hid && m.payload) { const l = this.links.get(src); if (l) this.sdp(l, m.payload); }
    else if (m.type === 'CANDIDATE' && m.payload) { const l = this.links.get(src); if (l) l.job = l.job.then(() => l.pc.addIceCandidate(m.payload.candidate)).catch(() => { }); }
  }

  // ---------- oyuncuya bağlantı ----------
  link(id, cid) {
    const pc = new RTCPeerConnection(P2P.ice), l = { id, pc, cid: cid || 'dc_' + P2P.rnd(), dc: null, sent: {}, seen: performance.now(), n: 0, job: Promise.resolve() }; this.links.set(id, l);
    pc.onicecandidate = e => { if (e.candidate) this.say('CANDIDATE', id, { candidate: e.candidate.toJSON(), type: 'data', connectionId: l.cid }); }; pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.lost(l); }; return l;
  }
  sdp(l, d) {
    l.job = l.job.then(async () => { await l.pc.setRemoteDescription({ type: this.host ? 'offer' : 'answer', sdp: String(d.sdp && d.sdp.sdp) }); if (this.host) { await l.pc.setLocalDescription(await l.pc.createAnswer()); this.say('ANSWER', l.id, { sdp: l.pc.localDescription, type: 'data', connectionId: l.cid }); } }).catch(() => this.lost(l));
  }
  async call() { const l = this.link(this.hid); this.wire(l, l.pc.createDataChannel('ftf')); try { await l.pc.setLocalDescription(await l.pc.createOffer()); this.say('OFFER', this.hid, { sdp: l.pc.localDescription, type: 'data', connectionId: l.cid, label: 'ftf', reliable: true, serialization: 'json' }); } catch (e) { this.no('yol'); } }
  wire(l, dc) {
    l.dc = dc; dc.onclose = () => this.lost(l); dc.onmessage = e => this.get(l, e.data);
    dc.onopen = () => { l.seen = performance.now(); if (this.host) { if ([...this.links.values()].filter(x => x.in).length >= P2P.MAX) { dc.send('{"t":"dolu"}'); setTimeout(() => this.drop(l.id), 1500); return; } l.in = true; dc.send('{"t":"hos"}'); } this.flush(); };
  }
  get(l, s) {
    if (typeof s !== 'string' || s.length > (this.host ? 6000 : 60000) || this.links.get(l.id) !== l) return; l.seen = performance.now(); if (this.host && (++l.n > 400 || !l.in)) return; let m; try { m = JSON.parse(s); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hos' && !this.host) { l.in = true; this.ok(); this.flush(); return; } if (m.t === 'dolu' && !this.host) return this.no('dolu');
    if (m.t !== 'd' || !m.d || typeof m.d !== 'object') return;
    if (this.host) { const p = { ...this.others.get(l.id) }; for (const k of ['v', 'n', 'side', 'i', 'q']) if (Object.hasOwn(m.d, k)) p[k] = m.d[k]; this.others.set(l.id, p); this.flush(); }
    else for (const [id, d] of Object.entries(m.d).slice(0, 10)) { if (id === this.id) continue; if (!d || typeof d !== 'object') this.others.delete(id); else this.others.set(id, { ...this.others.get(id), ...d, host: id === this.hid ? 1 : 0 }); }
    this.tell();
  }
  // yalnız değişen alanlar gider; hat doluysa beklenir, sonra en son hâli yollanır
  diff(l, id, d, skip) { const o = l.sent[id] || (l.sent[id] = {}), r = {}; let n = 0; for (const k in d) { if (skip && (k === 'i' || k === 'q') || d[k] === undefined) continue; const j = JSON.stringify(d[k]); if (o[k] !== j) { o[k] = j; r[k] = d[k]; n++; } } return n ? r : null; }
  flush() {
    for (const l of this.links.values()) {
      if (!l.in || !l.dc || l.dc.readyState !== 'open' || l.dc.bufferedAmount > 24000) continue; let d;
      if (this.host) { d = {}; const a = this.diff(l, this.id, this.me); if (a) d[this.id] = a; for (const [id, p] of this.others) if (id !== l.id) { const b = this.diff(l, id, p, true); if (b) d[id] = b; } for (const id in l.sent) if (id !== this.id && !this.others.has(id)) { delete l.sent[id]; d[id] = null; } if (!Object.keys(d).length) d = null; } else d = this.diff(l, this.id, this.me);
      if (d) try { l.dc.send(JSON.stringify({ t: 'd', d })); } catch (e) { l.sent = {}; }
    }
  }
  tick() {
    const now = performance.now(); this.t = (this.t || 0) + 1; if (this.t % 5 === 0 && this.ws && this.ws.readyState === 1) this.ws.send('{"type":"HEARTBEAT"}');
    for (const l of [...this.links.values()]) { l.n = 0; if (now - l.seen > 25000) { this.lost(l); continue; } if (this.t % 3 === 0 && l.dc && l.dc.readyState === 'open') try { l.dc.send('{"t":"p"}'); } catch (e) { } } this.flush();
  }
  drop(id) { const l = this.links.get(id); if (!l) return; this.links.delete(id); try { l.pc.close(); } catch (e) { } }
  lost(l) { if (this.dead || this.links.get(l.id) !== l) return; this.drop(l.id); if (!this.host && !this.ready) return this.no('yol'); if (this.host) this.others.delete(l.id); else this.others.clear(); this.flush(); this.tell(); }

  // ---------- oyunun kullandığı yüz ----------
  peers() { return [{ peer: this.id, isMe: true, presence: this.me }, ...[...this.others].map(([peer, presence]) => ({ peer, isMe: false, presence }))]; }
  tell() { if (this.told) return; this.told = true; queueMicrotask(() => { this.told = false; if (!this.dead) for (const f of this.cbs) f({ peers: this.peers() }); }); }
  onPeers(f) { this.cbs.add(f); this.tell(); return () => this.cbs.delete(f); }
  presence(d) { this.me = { ...d }; this.flush(); this.tell(); }
  leave() { if (this.dead) return; this.dead = true; clearTimeout(this.lim); clearTimeout(this.redial); clearInterval(this.tm); removeEventListener('pagehide', this.bye); this.cbs.clear(); for (const id of [...this.links.keys()]) this.drop(id); try { this.ws.close(); } catch (e) { } }
}
