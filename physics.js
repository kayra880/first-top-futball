// Fizik motoru. x yana, y ileri, z yukarı (metre). Top 120 Hz'de adımlanır.
// Kuvvetler: yerçekimi, karesel hava direnci, Magnus (falso), rüzgâr. Temas: sekme, sürtünmeyle falso aktarımı, yuvarlanma.
// Saha ölçüsü seçilebilir: oyuncular 1.3 kat çizildiği için 124x80 gerçek 105x68'e denk gelir.
const PITCH = { normal: { n: 'Normal', L: 54, W: 35 }, buyuk: { n: 'Büyük', L: 62, W: 40 }, dev: { n: 'Dev', L: 70, W: 45 } };
let L = 62, W = 40, BOXW = 20.5, BOXD = 17, SIXW = 9.6, SIXD = 6, SPOT = 11.6, ZK = 62 / 47, WEAR = null;
const GW = 4.3, GH = 2.85, NETD = 2.1, BR = .27, POSTR = .08, GRAV = 11.5, HT = 2.35, PDT = 1 / 120, MAG = .0052, DRAG = .0088;
function setPitch(id) { const p = PITCH[id] || PITCH.buyuk, k = p.L / 62; L = p.L; W = p.W; BOXW = 20.5 * Math.min(1, .3 + .7 * k); BOXD = 17 * k; SIXW = 9.6; SIXD = 6 * k; SPOT = 11.6 * k; ZK = L / 47; }
const hyp = Math.hypot;
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

// zemin: e sekme, mu sürtünme, roll yuvarlanma direnci, grip oyuncu tutunması
const SURF = {
  dry: { e: .6, mu: .55, roll: 2.1, grip: 1, ds: 1.6, kv: .012, tut: 1, kay: .0016, kf: 4, kgn: 0, sak: 1 },
  wet: { e: .5, mu: .3, roll: 1.35, grip: .84, ds: 1, kv: .007, tut: .9, kay: .012, kf: 1.5, kgn: .07, sak: 1.35 },
  snow: { e: .36, mu: .5, roll: 3.6, grip: .8, ds: 2.7, kv: .02, tut: .93, kay: .0145, kf: 2.3, kgn: .05, sak: 1.5 }
};
// zemin ek ayarları: ds yerde dönme kaybı, kv dönen topun yerde kıvrılması, tut ayağın topa verdiği falso, kay kayma riski, kf düşünce sürtünme, kgn ıslak topta kaleci kaybı, sak sakatlık çarpanı
// hava: m falso kuvveti, d hava direnci, sd havada dönme kaybı. Soğuk ve sisli hava yoğundur, sıcak hava incedir, yağmur damlaları topu ve dönmesini yavaşlatır
const AIR = { gunes: [1, 1, .28], sicak: [.93, .93, .24], parcali: [1, 1, .28], bulut: [1.01, 1.01, .29], yagmur: [.92, 1.07, .46], firtina: [.88, 1.1, .56], kar: [1.03, 1.08, .4], sis: [1.05, 1.04, .32] };
// çim boyu: kısa çimde top hızlı kayar ve seker, uzun çimde yavaşlar
const GRASS = { kisa: { n: 'Kısa', mm: 22, roll: .74, e: 1.1, grip: 1.02 }, orta: { n: 'Orta', mm: 28, roll: 1, e: 1, grip: 1 }, uzun: { n: 'Uzun', mm: 38, roll: 1.42, e: .84, grip: .95 } };
const ENV = { s: SURF.dry, k: 'dry', wx: 0, wy: 0, m: MAG, d: DRAG, sd: .28 };
function setGround(surf, grass, wind, wth) { const h = AIR[wth] || AIR[{ wet: 'yagmur', snow: 'kar' }[surf]] || AIR.gunes; ENV.m = MAG * h[0]; ENV.d = DRAG * h[1]; ENV.sd = h[2]; const s = SURF[surf] || SURF.dry, g = GRASS[grass] || GRASS.orta; ENV.k = surf; ENV.s = { ...s, e: s.e * g.e, mu: s.mu, roll: s.roll * g.roll, grip: s.grip * g.grip }; ENV.wx = wind[0]; ENV.wy = wind[1]; }

// zemin aşınması: 2 metrelik kareler, 0 sağlam 1 toprak
class Wear {
  constructor(from) { this.nx = Math.ceil(W * 2 / 2) + 2; this.ny = Math.ceil(L * 2 / 2) + 2; this.a = new Float32Array(this.nx * this.ny); if (from && from.length === this.a.length) for (let i = 0; i < from.length; i++) this.a[i] = from[i] / 100; else if (typeof from === 'number' && from > .02) this.eski(from); this.dirty = []; }
  // önceki maçlardan kalan aşınma: kale önleri ve orta saha daha kötü
  eski(k) { for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const x = (i - .5) * 2 - W, y = (j - .5) * 2 - L, g = Math.max(0, 1 - hyp(x / 11, (L - 4 - Math.abs(y)) / 13)), o = Math.max(0, 1 - hyp(x / 20, y / 24)), z = Math.random(); this.a[i + j * this.nx] = clamp(k * (z * z * .75 + g * .85 + o * .4), 0, .85); } }
  i(x, y) { return clamp(((x + W) / 2 | 0) + 1, 0, this.nx - 1) + clamp(((y + L) / 2 | 0) + 1, 0, this.ny - 1) * this.nx; }
  at(x, y) { return this.a[this.i(x, y)]; }
  add(x, y, v) { const i = this.i(x, y); this.a[i] = Math.min(1, this.a[i] + v); }
  pack() { return Array.from(this.a, v => Math.round(v * 100)); }
  mean() { let s = 0; for (const v of this.a) s += v; return s / this.a.length; }
}

// hava kuvveti: direnç hızla değişir (hızlı topta akım kopar, direnç düşer; yavaşlayınca artar), Magnus a = m * (w x v)
function havaKuvvet(b, dt) {
  const rx = b.vx - ENV.wx, ry = b.vy - ENV.wy, h = hyp(rx, ry, b.vz), q = h / 12.5, q2 = q * q, k = ENV.d * (.87 + .33 / (1 + q2 * q2)) * h, M = ENV.m;
  const ax = M * (b.wy * b.vz - b.wz * b.vy) - k * rx, ay = M * (b.wz * b.vx - b.wx * b.vz) - k * ry, az = M * (b.wx * b.vy - b.wy * b.vx) - k * b.vz - GRAV;
  b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt; const s = 1 - ENV.sd * dt; b.wx *= s; b.wy *= s; b.wz *= s;
}
const newBall = () => ({ x: 0, y: 0, z: BR, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, inNet: 0, hit: null });

function stepBall(b, dt, ghost) {
  const s = ENV.s, y0 = b.y, v = hyp(b.vx, b.vy, b.vz), air = b.z > BR + .03, wr = WEAR && !air ? WEAR.at(b.x, b.y) : 0;
  b.hit = null;
  if (air) havaKuvvet(b, dt); else b.vz -= GRAV * dt;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  if (b.z <= BR) {
    b.z = BR; const ux = b.vx - BR * b.wy, uy = b.vy + BR * b.wx, u = hyp(ux, uy); let jn;
    if (b.vz < -.9) { const e = s.e * (1 - wr * .25); jn = (1 + e) * -b.vz; if (b.vz < -3) b.hit = 'ground'; if (wr > .25 && !ghost && b.vz < -2) { const q = wr * -b.vz * .11; b.vx += (Math.random() - .5) * q * 2; b.vy += (Math.random() - .5) * q * 2; } b.vz *= -e; b.wz *= 1 - s.mu * .3; } else { jn = GRAV * dt; b.vz = 0; }
    if (u > .001) { const d = Math.min(s.mu * jn, u * .4) / u, dx = -ux * d, dy = -uy * d; b.vx += dx; b.vy += dy; b.wx += 1.5 / BR * dy; b.wy -= 1.5 / BR * dx; }
    if (b.vz === 0) {
      const h = hyp(b.vx, b.vy); if (h > .001) {
        const n = Math.max(0, h - (s.roll * (1 + wr * .35) + DRAG * h * h) * dt) / h, sw = b.wz * s.kv * dt; const x = b.vx * n, y = b.vy * n; b.vx = x - y * sw; b.vy = y + x * sw;
      }
      b.wz *= 1 - s.ds * dt;
    }
  }
  // top çizgiyi direklerin arasından geçtiyse artık içeridedir
  if (!b.inNet) { const q = b.y < 0 ? -1 : 1; if (q * b.y > L + .12 && q * y0 <= L + .12 && Math.abs(b.x) < GW && b.z < GH) b.inNet = 1; }
  frame(b); return v;
}
// kürenin doğru parçasına çarpması (direkler, vücut kapsülleri). Dönen değer: çarpma hızı ya da 0
function hitSeg(b, ax, ay, az, bx, by, bz, r, e, vx = 0, vy = 0, vz = 0) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1, t = clamp(((b.x - ax) * dx + (b.y - ay) * dy + (b.z - az) * dz) / l2, 0, 1);
  let nx = b.x - ax - dx * t, ny = b.y - ay - dy * t, nz = b.z - az - dz * t; const d = hyp(nx, ny, nz), R = r + BR;
  if (d >= R || d === 0) return 0; nx /= d; ny /= d; nz /= d; b.x += nx * (R - d); b.y += ny * (R - d); b.z = Math.max(BR, b.z + nz * (R - d));
  const vn = (b.vx - vx) * nx + (b.vy - vy) * ny + (b.vz - vz) * nz; if (vn >= 0) return .001;
  b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; b.vz -= (1 + e) * vn * nz; b.wx *= .5; b.wy *= .5; b.wz *= .5; return -vn;
}
const segDist = (b, ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((b.x - ax) * dx + (b.y - ay) * dy + (b.z - az) * dz) / (dx * dx + dy * dy + dz * dz || 1), 0, 1); return hyp(b.x - ax - dx * t, b.y - ay - dy * t, b.z - az - dz * t); };
// kale direkleri, file ve reklam panoları
const BAYH = 1.62;
function frame(b) {
  const s = b.y < 0 ? -1 : 1, Y = s * b.y;
  // korner direği: esner, topu yavaşlatıp geri gönderir
  if (Y > L - 1 && Y < L + 1 && b.z < BAYH + BR) { const q = b.x < 0 ? -1 : 1, X = q * b.x; if (X > W - 1 && X < W + 1) { const h = hitSeg(b, q * W, s * L, 0, q * W, s * L, BAYH, .04, .32); if (h > .4) { b.vx *= .82; b.vy *= .82; b.hit = 'bayrak'; b.hv = h; } } }
  if (Y > L - 1 && Math.abs(b.x) < GW + 1 && b.z < GH + 1) {
    let h = 0; for (const e of [-1, 1]) h = Math.max(h, hitSeg(b, e * GW, s * L, 0, e * GW, s * L, GH, POSTR, .62)); h = Math.max(h, hitSeg(b, -GW, s * L, GH, GW, s * L, GH, POSTR, .62));
    if (h > .5) { b.hit = 'post'; b.hv = h; }
    if (b.inNet) {
      const back = L + NETD - (b.z / GH) * 1.1 - BR; let n = 0;
      if (s * b.y > back) { b.y = s * back; if (s * b.vy > 0) { n = Math.abs(b.vy); b.vy *= -.09; b.vx *= .45; b.vz *= .5; } }
      if (Math.abs(b.x) > GW - BR) { b.x = Math.sign(b.x) * (GW - BR); if (b.vx * b.x > 0) { n = Math.max(n, Math.abs(b.vx)); b.vx *= -.12; b.vy *= .5; } }
      if (b.z > GH - BR) { b.z = GH - BR; if (b.vz > 0) { n = Math.max(n, b.vz); b.vz *= -.1; b.vy *= .6; } }
      if (s * b.y < L + BR + .05 && s * b.vy < 0) { b.y = s * (L + BR + .05); b.vy *= -.2; }
      if (n > 1.5) { b.hit = 'net'; b.hv = n; b.wx *= .3; b.wy *= .3; b.wz *= .3; }
    }
  }
  if (!b.inNet && Y > L + .2 && Y < L + NETD && Math.abs(b.x) < GW + BR && b.z < GH) {
    // yan ve arka file, dışarıdan
    if (Math.abs(b.x) > GW - .4) { b.x = Math.sign(b.x) * (GW + BR); b.vx = Math.sign(b.x) * Math.abs(b.vx) * .15; b.vy *= .4; b.hit = 'side'; b.hv = 4; } else if (s * b.vy < 0) { b.y = s * (L + NETD + BR); b.vy *= -.1; }
  }
  if (b.z < 1.15) {
    if (Y > L + 5.6 - BR && Y < L + 6.4) { b.y = s * (L + 5.6 - BR); if (s * b.vy > 0) { b.vy *= -.45; b.hit = 'board'; } }
    const q = Math.sign(b.x); if (Math.abs(b.x) > W + 4.6 - BR && Math.abs(b.x) < W + 5.4) { b.x = q * (W + 4.6 - BR); if (q * b.vx > 0) { b.vx *= -.45; b.hit = 'board'; } }
  }
}
const copyBall = b => ({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, wx: b.wx, wy: b.wy, wz: b.wz, inNet: 0, hit: null });
// topun gelecekteki yolu
function trace(b, T, every = 6) { const s = copyBall(b), o = []; for (let i = 0, n = T / PDT; i < n; i++) { if (i % every === 0) o.push({ x: s.x, y: s.y, z: s.z, t: i * PDT }); stepBall(s, PDT, 1); } return o; }

// Hedefe hız ve falsoyla giden vuruşu fizikle dener, hatayı düzelterek bulur.
// to: {x,y,z}, sp: çıkış hızı, spin: {wx,wy,wz}, high: uzun havadan yol
function solveKick(from, to, sp, spin, high, it = 6) {
  let ax = to.x, ay = to.y, az = to.z, v = null, t = 0;
  for (let k = 0; k < it; k++) {
    const dx = ax - from.x, dy = ay - from.y, d = hyp(dx, dy) || .01, h = az - from.z; let s2 = sp * sp, q = s2 * s2 - GRAV * (GRAV * d * d + 2 * h * s2);
    while (q < 0) { sp *= 1.06; s2 = sp * sp; q = s2 * s2 - GRAV * (GRAV * d * d + 2 * h * s2); }
    const el = Math.atan2(s2 + (high ? 1 : -1) * Math.sqrt(q), GRAV * d), c = Math.cos(el) * sp;
    v = { vx: dx / d * c, vy: dy / d * c, vz: Math.sin(el) * sp }; const b = Object.assign(copyBall(from), v, spin), D = hyp(to.x - from.x, to.y - from.y), ux = (to.x - from.x) / D, uy = (to.y - from.y) / D;
    t = 0; while (t < 4 && (b.x - from.x) * ux + (b.y - from.y) * uy < D) { stepAir(b, PDT * 1.5); t += PDT * 1.5; }
    ax += (to.x - b.x) * .9; ay += (to.y - b.y) * .9; az += (to.z - b.z) * .9;
  }
  return Object.assign(v, { t });
}
function stepAir(b, dt) { havaKuvvet(b, dt); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; }
// yerden pas: hedefe ve hızıyla varacak çıkış hızı
const rollSpeed = (d, ve) => Math.sqrt(ve * ve + 2 * ENV.s.roll * d) * (1 + DRAG * d * .9);
// yana falso ve üst/geri falso: yöne göre dönme ekseni. side>0 top sola kıvrılır, top>0 aşağı dalar
const makeSpin = (dx, dy, side, top) => { const d = hyp(dx, dy) || 1, k = ENV.s.tut; return { wx: -dy / d * top * k, wy: dx / d * top * k, wz: side * k }; };
