// Küçük yardımcılar, dizilişler ve oyuncu özellikleri
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seeded = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const pick2 = (R, a) => a[(R() * a.length) | 0];
const r1 = v => Math.round(v * 10) / 10;
const norm = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ROLE_TR = { K: 'Kaleci', D: 'Defans', O: 'Orta saha', F: 'Forvet' };
// [yatay -1..1, ileri -1..1, mevki]
const FORMS = {
  '4-3-3': [[0, -.96, 'K'], [-.78, -.54, 'D'], [-.27, -.64, 'D'], [.27, -.64, 'D'], [.78, -.54, 'D'], [-.42, -.08, 'O'], [0, -.2, 'O'], [.42, -.08, 'O'], [-.72, .32, 'F'], [0, .42, 'F'], [.72, .32, 'F']],
  '4-4-2': [[0, -.96, 'K'], [-.78, -.56, 'D'], [-.27, -.64, 'D'], [.27, -.64, 'D'], [.78, -.56, 'D'], [-.78, -.04, 'O'], [-.25, -.16, 'O'], [.25, -.16, 'O'], [.78, -.04, 'O'], [-.27, .38, 'F'], [.27, .38, 'F']],
  '4-2-3-1': [[0, -.96, 'K'], [-.78, -.54, 'D'], [-.27, -.64, 'D'], [.27, -.64, 'D'], [.78, -.54, 'D'], [-.28, -.2, 'O'], [.28, -.2, 'O'], [0, .1, 'O'], [-.7, .18, 'F'], [0, .42, 'F'], [.7, .18, 'F']],
  '4-1-4-1': [[0, -.96, 'K'], [-.78, -.55, 'D'], [-.27, -.64, 'D'], [.27, -.64, 'D'], [.78, -.55, 'D'], [0, -.28, 'O'], [-.75, .02, 'O'], [-.28, -.02, 'O'], [.28, -.02, 'O'], [.75, .02, 'O'], [0, .42, 'F']],
  '3-5-2': [[0, -.96, 'K'], [-.5, -.62, 'D'], [0, -.66, 'D'], [.5, -.62, 'D'], [-.85, -.06, 'O'], [-.38, -.16, 'O'], [0, 0, 'O'], [.38, -.16, 'O'], [.85, -.06, 'O'], [-.25, .38, 'F'], [.25, .38, 'F']],
  '3-4-3': [[0, -.96, 'K'], [-.5, -.62, 'D'], [0, -.66, 'D'], [.5, -.62, 'D'], [-.82, -.08, 'O'], [-.26, -.14, 'O'], [.26, -.14, 'O'], [.82, -.08, 'O'], [-.66, .32, 'F'], [0, .42, 'F'], [.66, .32, 'F']],
  '5-3-2': [[0, -.96, 'K'], [-.85, -.5, 'D'], [-.42, -.64, 'D'], [0, -.68, 'D'], [.42, -.64, 'D'], [.85, -.5, 'D'], [-.45, -.12, 'O'], [0, -.2, 'O'], [.45, -.12, 'O'], [-.25, .34, 'F'], [.25, .34, 'F']]
};
// oyun anlayışı: hat yüksekliği, baskı, genişlik, risk
const PLANS = { denge: { n: 'Dengeli', line: 0, press: 1, wide: 1, risk: 1 }, hucum: { n: 'Hücum', line: 5, press: 1.06, wide: 1.06, risk: 1.35 }, savun: { n: 'Savunma', line: -6, press: .92, wide: .88, risk: .7 }, baski: { n: 'Önde baskı', line: 8, press: 1.14, wide: 1, risk: 1.1 }, kontra: { n: 'Kontra atak', line: -5, press: .95, wide: .95, risk: 1.5 } };

// Alt özellikler: genel güçten, mevkiden, yaştan ve addan türetilir (aynı oyuncu hep aynı sonucu verir)
const ATTR = { hiz: 'Hız', sut: 'Şut', pas: 'Pas', cal: 'Çalım', def: 'Savunma', fiz: 'Fizik', kon: 'Kondisyon' };
const ABASE = { K: [-16, -34, -10, -24, -30, 1, -4], D: [-2, -20, -7, -9, 4, 4, 1], O: [-2, -5, 4, 3, -9, -3, 3], F: [4, 5, -5, 4, -33, 0, -1] };
function attrs(p) {
  if (p.a && p.ar === p.r) return p.a; const R = seeded((p.full || p.n) + 'öz'), b = ABASE[p.pos] || ABASE.O, ks = Object.keys(ATTR), a = {};
  ks.forEach((k, i) => { let v = p.r + b[i] + (R() - .5) * 13; if (k === 'hiz' && p.age) v -= Math.max(0, p.age - 29) * 1.5 - Math.max(0, 24 - p.age) * .5; if (k === 'kon' && p.age) v -= Math.max(0, p.age - 32) * 1.8; if (p.x && p.x[k]) v += p.x[k]; a[k] = Math.round(clamp(v, 18, 99)); });
  a.yild = p.pos === 'K' ? 1 : clamp(Math.round((a.cal - 48) / 10), 1, 5); a.sol = R() < .24 ? 1 : 0; p.a = a; p.ar = p.r; return a;
}
const effR = (p, pos) => (p.pos === pos ? p.r : p.pos === 'K' || pos === 'K' ? p.r - 30 : p.r - 5);
const teamOvr = (eleven, form) => Math.round(eleven.reduce((s, p, i) => s + effR(p, FORMS[form][i][2]), 0) / 11);
function bestEleven(squad, form, ok) {
  const L0 = squad.filter(p => !ok || ok(p)), left = (L0.length >= 11 ? L0 : squad).slice().sort((a, b) => b.r * (.7 + .3 * (b.fit ?? 1)) - a.r * (.7 + .3 * (a.fit ?? 1))), out = [];
  for (const s of FORMS[form]) { let i = left.findIndex(p => p.pos === s[2]); if (i < 0) i = left.findIndex(p => p.pos !== 'K'); if (i < 0) i = 0; if (left[i]) out.push(left.splice(i, 1)[0].id); }
  return out;
}
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const cdist = (a, b) => { a = hex(a); b = hex(b); return Math.hypot((a[0] - b[0]) * .8, a[1] - b[1], (a[2] - b[2]) * .7); };
const luma = c => { const [r, g, b] = hex(c); return (r * .3 + g * .59 + b * .11) / 255; };
const shade = (c, k) => { const f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return '#' + hex(c).map(v => f(v).toString(16).padStart(2, '0')).join(''); };