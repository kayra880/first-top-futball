// Oyun koluyla menü gezintisi. Düzen EA FC gibi: çubuk ve yön tuşları gezer, ✕ seçer, ○ geri gider,
// L1/R1 ve L2/R2 sekme, ay ya da yıl değiştirir, □ △ ve Options alttaki düğmelerdir, sağ çubuk sayfayı kaydırır.
const GLIF = { ps: { 0: '✕', 1: '○', 2: '□', 3: '△', 4: 'L1', 5: 'R1', 6: 'L2', 7: 'R2', 9: 'OPT' }, xb: { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 9: '☰' } };
Object.assign(In, {
  fm: {}, yt: { k: '', n: 0, t: 0 },
  // hangi aygıt kullanılıyor: kol seçiliyken vurgu ve ipucu çubuğu görünür
  kip(s) { if (this.src === s && document.body.classList.contains('pad') === (s === 'pad')) return; this.src = s; document.body.classList.toggle('pad', s === 'pad'); if (s === 'pad' && ui.childElementCount) this.odak(); this.ipucu(); },
  kok() { const m = ui.querySelectorAll('.modal'); return m.length ? m[m.length - 1] : ui; },
  imza: e => e.dataset.a || e.id || (e.dataset.i !== undefined ? 'i' + e.dataset.i : ''),
  items() { const k = this.kok(), pad = this.src === 'pad' && k === ui; return [...k.querySelectorAll('button:not([disabled]),input:not([type=file]),select,[tabindex="0"]')].filter(e => e.offsetParent !== null && !(pad && e.matches('[data-tab],.sheet > header .x'))); },
  aktif() { const a = document.activeElement; return a && a !== document.body && this.kok().contains(a) && a.matches('button,input,select,[tabindex="0"]') ? a : null; },
  // ekran yeniden çizilince seçim kaldığı yerde durur
  odak() {
    const k = this.kok(); if (!ui.childElementCount || ui.querySelector('.busy')) return; if (k !== ui) { if (!this.aktif()) { const b = k.querySelector('.on,.mf button,button'); if (b) b.focus(); } return; } const L1 = this.items(); if (!L1.length) return; const s = this.fm[ui.dataset.k]; let e = s && (L1.find(x => this.imza(x) === s.a) || !/^pl:|^p:/.test(s.a) && L1[Math.min(s.i, L1.length - 1)]);
    if (!e || ui.querySelector('.secim .orta') && !e.closest('.sfl')) e = ui.querySelector('.secim .orta') ? ui.querySelector('[data-a="ok"]:not([disabled])') || L1[0] : L1.find(x => x.matches('.main,[data-ilk]')) || L1.find(x => x.closest('.body')) || L1[0]; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  },
  sekme(d) { const t = [...ui.querySelectorAll('[data-tab]')], k = t.findIndex(e => e.getAttribute('aria-selected') === 'true' || e.classList.contains('on')); if (!t.length) return false; t[(k + d + t.length) % t.length].click(); return true; },
  secKay(id, d) { const s = $(id); if (!s || s.options.length < 2) return false; s.selectedIndex = (s.selectedIndex + d + s.options.length) % s.options.length; s.dispatchEvent(new Event('change', { bubbles: true })); return true; },
  bas(q) { const e = this.kok().querySelector(q); if (!e || e.disabled) return false; e.click(); return true; },
  nav(i) {
    if (!ui.childElementCount) return false; if (ui.querySelector('.busy')) return true; const m = this.kok() !== ui, pk = !m && ui.querySelector('.secim');
    if (i === 0) { const a = this.aktif(); if (!a) this.odak(); else if (a.tagName === 'SELECT') this.liste(a); else if (a.tagName === 'INPUT' && !['checkbox', 'radio'].includes(a.type)) this.yon(0, 1); else a.click(); }
    else if (i === 1) { if (m) this.bas('[data-geri]') || this.bas('.mf button:last-child'); else this.bas('[data-back]'); }
    else if (i === 2 || i === 3 || i === 9) this.bas(`[data-pad="${i}"]`);
    else if (i === 4 || i === 5) { const d = i === 4 ? -1 : 1; if (!m) this.bas(d < 0 ? '[data-l1]' : '[data-r1]') || pk && this.secKay('pc', d) || this.sekme(d); }
    else if (i === 6 || i === 7) { const d = i === 6 ? -1 : 1; if (!m) this.bas(d < 0 ? '[data-l2]' : '[data-r2]') || pk && this.secKay('py', d) || this.sekme(d) || this.kaydir(d * 320); }
    return true;
  },
  kaydir(y) { const k = this.kok(), e = k !== ui ? k.firstElementChild : k.querySelector('.kayar') || k.querySelector('.sheet > .body,.home'); if (e) e.scrollTop += y; return true; },
  // yön basılı tutulunca giderek hızlanan tekrar
  menuGez(p) {
    const b = p.buttons, on = i => b[i] && b[i].pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0, m = Math.hypot(ax, ay), now = performance.now(), Y = this.yt; let x = (on(15) ? 1 : 0) - (on(14) ? 1 : 0), y = (on(13) ? 1 : 0) - (on(12) ? 1 : 0); if (!x && !y && m > (Y.k ? .42 : .58)) { if (Math.abs(ax) > Math.abs(ay)) x = Math.sign(ax); else y = Math.sign(ay); }
    const ry = p.axes[3] || 0, dt = Math.min(.05, (now - (this.ks || now)) / 1000); this.ks = now; if (Math.abs(ry) > .2) { this.kip('pad'); this.kaydir(ry * Math.abs(ry) * 1500 * dt); }
    if (x) y = 0; const k = x || y ? x + ',' + y : ''; if (k !== Y.k) { Y.k = k; Y.n = 0; Y.t = 0; } if (!k || now < Y.t) return; Y.n++; Y.t = now + (Y.n === 1 ? 300 : Y.n < 7 ? 120 : 70); this.kip('pad'); if (ui.childElementCount && !ui.querySelector('.busy')) this.yon(x, y);
  },
  yon(dx, dy) {
    const k = this.kok(), a = this.aktif(); if (k === ui && ui.querySelector('.secim .orta') && !(a && a.closest('.sfl'))) { this.bas(dx ? `[data-a="t:${dx}"]` : `[data-a="cat:${dy}"]`); return; } if (!a || !this.items().includes(a)) return this.odak();
    if (dx && a.tagName === 'SELECT') { const i = a.selectedIndex + dx; if (i >= 0 && i < a.options.length) { a.selectedIndex = i; a.dispatchEvent(new Event('change', { bubbles: true })); } return; }
    if (dx && a.type === 'range') { const s = (+a.max - +a.min) / 40; a.value = +a.value + dx * s; a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const sg = a.closest('.seg'); if (dx && sg) { const B = [...sg.querySelectorAll('button')], q = B[B.indexOf(a) + dx]; if (q) { q.focus(); q.click(); return; } }
    const r = a.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let b = null, bs = 1e9;
    for (const e of this.items()) { if (e === a || sg && sg.contains(e)) continue; const q = e.getBoundingClientRect(), qx = q.x + q.width / 2, qy = q.y + q.height / 2, gx = Math.max(0, q.left - r.right, r.left - q.right), gy = Math.max(0, q.top - r.bottom, r.top - q.bottom); let s; if (dx) { if ((qx - cx) * dx < 5 || gx <= 0 && gy > 0 || gy > 26) continue; s = gx + gy * 4 + Math.abs(qy - cy) * .3; } else { if ((qy - cy) * dy < 5 || gy <= 0 && gx > 0) continue; s = gy + gx * 1.3 + Math.abs(qx - cx) * .12; } if (s < bs) { bs = s; b = e; } }
    if (!b) { if (dx && a.closest('.cg')) this.bas(dx > 0 ? '[data-r1]' : '[data-l1]'); else if (dy) this.kaydir(dy * 130); return; } const g = b.closest('.seg'); if (g) b = g.querySelector('.on') || b; b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (Snd.ui) Snd.ui('gez');
  },
  move(dx, dy) { this.yon(dx, dy); },
  // açılır liste kolla açılamadığı için kendi listemiz
  liste(s) { const d = document.createElement('div'); d.className = 'modal liste'; d.innerHTML = `<div role="dialog" aria-modal="true"><h3>${esc((s.closest('.sel') || s).querySelector('span') ? s.closest('.sel').querySelector('span').textContent : 'Seç')}</h3><div class="mb">${[...s.options].map((o, i) => `<button data-i="${i}" class="${i === s.selectedIndex ? 'on' : ''}">${esc(o.textContent)}</button>`).join('')}</div><button data-geri hidden></button></div>`; ui.append(d); d.onclick = e => { const b = e.target.closest('button'); if (!b && e.target !== d) return; d.remove(); if (s.isConnected) s.focus(); if (b && b.dataset.i !== undefined && +b.dataset.i !== s.selectedIndex) { s.selectedIndex = +b.dataset.i; s.dispatchEvent(new Event('change', { bubbles: true })); } }; const o = d.querySelector('.on'); if (o) { o.focus(); o.scrollIntoView({ block: 'center' }); } },
  // alttaki düğmelere kol simgesi, ekranın altına ipucu çubuğu
  ipucu() {
    const el = $('padbar'); if (!el) return; const on = this.src === 'pad' && ui.childElementCount > 0 && !ui.querySelector('.boot'); el.hidden = !on; document.body.classList.toggle('padb', on); if (!on) return; const G1 = GLIF[this.padType], k = this.kok(), m = k !== ui;
    for (const e of ui.querySelectorAll('[data-gl]')) { e.removeAttribute('data-gl'); if (!e.hasAttribute('data-sabit')) e.removeAttribute('data-pad'); } if (!m) { const F = [...ui.querySelectorAll('.sheet > footer .btn:not(:disabled)')], pr = F.filter(b => !b.matches('.alt,.red')).pop(), al = F.filter(b => b !== pr).slice(-2); if (pr) pr.dataset.pad = 9; if (al[0]) al[0].dataset.pad = 2; if (al[1]) al[1].dataset.pad = 3; const v = !al[0] && ui.querySelector('.secim [data-a="all:1"]'); if (v) v.dataset.pad = 2; for (const e of ui.querySelectorAll('[data-pad]')) e.dataset.gl = G1[e.dataset.pad]; }
    const H = [[[0], 'Seç']], pk = !m && ui.querySelector('.secim'), tb = !m && ui.querySelector('[data-tab]'), l1 = !m && ui.querySelector('[data-l1]'); if (m ? k.querySelector('[data-geri],.mf button') : ui.querySelector('[data-back]')) H.push([[1], m ? 'Vazgeç' : 'Geri']); if (l1) H.push([[4, 5], l1.dataset.l1 || 'Ay']); else if (pk) H.push([[4, 5], 'Ülke']); else if (tb) H.push([[4, 5], 'Sekme']); if (!m && ui.querySelector('[data-l2]')) H.push([[6, 7], ui.querySelector('[data-l2]').dataset.l2 || 'Hız']); else if (pk && $('py')) H.push([[6, 7], 'Yıl']);
    el.innerHTML = H.map(([b, t]) => `<span>${b.map(i => `<kbd class="g${i}">${G1[i]}</kbd>`).join('')}${t}</span>`).join('') + '<span class="sg"><kbd>Sağ çubuk</kbd>Kaydır</span>';
  }
});
ui.addEventListener('focusin', e => { if (e.target.closest('.modal')) return; const L1 = In.items(); In.fm[ui.dataset.k] = { a: In.imza(e.target), i: Math.max(0, L1.indexOf(e.target)) }; });
new MutationObserver(() => { if (In.src === 'pad') In.odak(); In.ipucu(); }).observe(ui, { childList: true });
addEventListener('pointerdown', () => In.src === 'pad' && In.kip('kb'), true);
{ let x = null, y = 0; addEventListener('pointermove', e => { if (x !== null && In.src === 'pad' && Math.hypot(e.screenX - x, e.screenY - y) > 9) In.kip('kb'); x = e.screenX; y = e.screenY; }, { passive: true }); }
addEventListener('keydown', () => In.src === 'pad' && In.kip('kb'), true);
