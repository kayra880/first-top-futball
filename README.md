# First Top Futball

Tarayıcıda çalışan 2D ve 3D futbol oyunu. Maç oynanır, teknik direktör ya da oyuncu olarak kariyer yapılır, turnuva kurulur. Sezonlar 2010-2026 arasını kapsar.

## İndirme (Windows)

1. [Releases](https://github.com/kayra880/first-top-futball/releases/latest) sayfasından `First-Top-Futball.zip` dosyasını indir.
2. ZIP dosyasına sağ tıklayıp "Tümünü ayıkla" de.
3. `First Top Futball.exe` dosyasına çift tıkla. Kurulum yok.

Windows 10 ya da 11 ile Microsoft Edge veya Google Chrome gerekir. EXE dijital imzalı olmadığı için Windows uyarı gösterebilir.

## Kaynak koddan çalıştırma

Oyun veri dosyalarını `d/` klasöründen okur, bu yüzden küçük bir yerel sunucu gerekir:

```
python -m http.server 8765 --bind 127.0.0.1
```

Sonra tarayıcıda `http://localhost:8765` adresini aç.

## Bilmen gerekenler

- Kurulum ya da derleme adımı yok, düz JavaScript. 2D görünüm Canvas, 3D görünüm WebGL2 ile çizilir (Ayarlar, Görünüm).
- Kayıtlar tarayıcının kendi deposunda durur.
- Online maç hesap istemez: biri oda kurar, diğerleri oda koduyla girer (en çok 8 kişi, herkeste aynı sürüm olmalı).
- Oyuncular WebRTC ile doğrudan birbirine bağlanır, bu yüzden IP adresleri birbirine görünebilir. Oda kodunu eşlemek için genel PeerJS sunucusu, adres bulmak için Google ve Cloudflare STUN sunucuları kullanılır. Aktarma sunucusu yoktur, çok kısıtlı ağlarda bağlantı kurulamayabilir.
- Yazı tipleri Google Fonts'tan gelir. İnternet yoksa sistem yazı tipi kullanılır.

## Dosyalar

| Dosya | İş |
|---|---|
| `sim.js`, `physics.js` | Maç motoru ve top fiziği |
| `game.js`, `input.js`, `stage.js` | Maç ekranı, kontroller, çizim |
| `career.js`, `season.js`, `hub.js`, `ekran.js` | Kariyer |
| `pazar.js`, `piyasa.js`, `gelisim.js` | Transfer, değer, gelişim |
| `online.js`, `baglanti.js` | Online maç ve oyuncular arası bağlantı |
| `uc.js` | 3D görünüm |
| `turnuva.js` | Kupalar ve kendi turnuvanı kurma |
| `kariyer.js` | Hazırlık maçları, paralı turnuvalar, sponsor, görevler, milli davetler |
| `hava.js` | Hava topları, kafa, momentum, sakatlık, sahaya çıkış |
| `top.js` | Lige, turnuvaya ve yıla göre toplar |
| `etkinlik.js` | Yılbaşı etkinliği ve menüsü |
| `android/` | Android uygulamasının kaynağı |
| `takvim.js` | Takvim, gün gün simülasyon, yönetim kurulu |
| `kol.js` | Oyun koluyla menü |
| `milli.js` | Milli takımlar ve turnuvalar |
| `d/` | Kulüp, oyuncu ve sezon verileri |

## Haklar

Hayran yapımıdır, resmî bir oyun değildir. Kulüp, lig ve oyuncu adları sahiplerine aittir.

Eski kulüp logoları Wikimedia Commons'tan alındı. Dosya adları ve lisansları [eski-logo-listesi.md](eski-logo-listesi.md) içinde.
