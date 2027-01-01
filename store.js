// Kayıtlar ve armalar. Ayarlar tek anahtarda, kariyerler ayrı anahtarlarda durur.
const KEY = 'kaydir-gol-v1', LOGOS = 'ftf-logo';
const SET0 = { snd: 1, tri: 1, mus: 1, half: 120, level: 5, speed: 1.1, tod: 'oto', wth: 'oto', cam: 'oto', d3: 0, q: 'oto', ef: 'oto', fps: 90, cele: '', touch: 'oto', pitch: 'buyuk', grass: 'orta', mow: 'duz', hint: 1, radar: 1, rep: 1, talk: 1, spk: 1, ev: 1, nisan: 1, giris: 1, sin: 2, onm: 2, yb: 'oto', keys: null };
let S = { v: 3, set: { ...SET0 }, tut: 0, wins: 0, drill: {}, eski: null, last: null };
try {
  const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 3) S = Object.assign(S, s, { set: { ...SET0, ...s.set } });
  else if (s && s.set) { S.set.snd = s.set.snd ?? 1; S.set.cele = s.set.cele || ''; if ([60, 90, 150, 240].includes(s.set.half)) S.set.half = s.set.half; S.wins = s.wins || 0; S.eski = s; localStorage.setItem(KEY + '-yedek', JSON.stringify(s)); } // önceki sürümün kaydı saklanır, kariyer ondan devam eder
} catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
let logos = {}; try { logos = JSON.parse(localStorage.getItem(LOGOS)) || {}; } catch (e) { }
const saveLogos = () => { try { localStorage.setItem(LOGOS, JSON.stringify(logos)); return true; } catch (e) { return false; } };

// Arma çizimi crest.js dosyasında