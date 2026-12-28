# First Top Futball

Tarayıcıda çalışan 2D futbol oyunu. Maç oynanır, teknik direktör ya da oyuncu olarak kariyer yapılır. Sezonlar 2010-2026 arasını kapsar.

## Çalıştırma

Oyun veri dosyalarını `d/` klasöründen okur, bu yüzden küçük bir yerel sunucu gerekir:

```
python -m http.server 8765 --bind 127.0.0.1
```

Sonra tarayıcıda `http://localhost:8765` adresini aç.

## Bilmen gerekenler

- Kurulum ya da derleme adımı yok, düz JavaScript ve Canvas 2D.
- Kayıtlar tarayıcının kendi deposunda durur.
- Online maç yalnız Claude üzerindeki sayfada çalışır, bu sürümde kapalıdır.
- Yazı tipleri Google Fonts'tan gelir. İnternet yoksa sistem yazı tipi kullanılır.

## Dosyalar

| Dosya | İş |
|---|---|
| `sim.js`, `physics.js` | Maç motoru ve top fiziği |
| `game.js`, `input.js`, `stage.js` | Maç ekranı, kontroller, çizim |
| `career.js`, `season.js`, `hub.js`, `ekran.js` | Kariyer |
| `pazar.js`, `piyasa.js`, `gelisim.js` | Transfer, değer, gelişim |
| `milli.js` | Milli takımlar ve turnuvalar |
| `d/` | Kulüp, oyuncu ve sezon verileri |

## Haklar

Hayran yapımıdır, resmî bir oyun değildir. Kulüp, lig ve oyuncu adları sahiplerine aittir.

Eski kulüp logoları Wikimedia Commons'tan alındı. Dosya adları ve lisansları [eski-logo-listesi.md](eski-logo-listesi.md) içinde.
