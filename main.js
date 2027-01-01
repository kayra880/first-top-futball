// Açılış: yazı tipleri, dünya verisi, arkadaki canlı maç, ana ekran
const boot = async () => {
  try {
    G.init(); const y = Y1, say = t => { const b = $('boot'); if (b) b.textContent = t; }; say('Ligler ve kulüpler okunuyor…'); await Promise.all([DB.init(), Promise.race([Logo.init(), new Promise(r => setTimeout(r, 2500))])]); await DB.year(y); say('Kadrolar geliyor…');
    const last = Car.list().find(x => x.k), a = last ? last.k : clubBy('Galatasaray', y), r = clubBy('Fenerbahçe', y), b = r === a ? clubBy('Galatasaray', y) : r; WD.own = null; WD.setDate(dn(y, 12, 1)); await WD.need([a, b]); G.startDemo(WD.side(a), WD.side(b), Etk.acik() ? { tod: 'gece', wth: 'kar' } : undefined); Menu.home();
  } catch (e) { console.error(e); const b = $('boot'); if (b) b.textContent = 'Oyun dosyaları yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; }
};
Promise.race([document.fonts ? Promise.all([document.fonts.load('800 42px "Barlow Condensed"', 'KĞŞİ'), document.fonts.load('italic 800 42px "Barlow Condensed"', 'G')]).catch(() => 0) : 0, new Promise(r => setTimeout(r, 1800))]).then(boot);
