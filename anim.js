// Animasyon kitaplığı. Bir hareket = "süre kol bacak gövde jN" karelerinden oluşan dizi. Yazılmayan parça önceki kareden kalır.
// ! parçayı aynalar, jN zıplama yüksekliği (m). Seçenekler: lN N. kareden döngü, mN ileri hız, fX efekt.
// Kanallar: kol [solOmuzX, solOmuzZ, solDirsek, sağ...] bacak [solKalçaX, solKalçaZ, solDiz, sağ...] gövde [eğim, yan, dönüş, belX, belY, belZ, başX, başY]
const ARM = {
  n: [4, 9, 16], up: [-172, 14, 8], vee: [-160, 32, 4], ww: [0, 90, 4], wup: [0, 122, 6], wdn: [0, 55, 8], bk: [38, 14, 10], bkw: [45, 42, 8], flex: [-88, 88, 100], flex1: [4, 9, 16, -88, 88, 100], fist: [4, 9, 30, -168, 14, 14], pump: [-20, 12, 95, -78, 20, 105], pump2: [-20, 12, 95, -12, 20, 112],
  sky: [-165, 8, 0], pt: [4, 9, 16, -164, 14, 0], ptf: [4, 9, 16, -92, 4, 0], bolt: [0, 128, 0, -62, 62, 128], ear: [4, 9, 16, -78, 52, 138], ears: [-78, 52, 138], shh: [4, 9, 16, -72, 4, 128], head: [-118, 48, 128], face: [-92, -4, 128], hip: [22, 42, 85], hip1: [4, 9, 16, 22, 42, 85], xar: [-48, -24, 98],
  sal: [4, 9, 16, -84, 66, 132], kis: [4, 9, 16, -76, -2, 132], kiso: [4, 9, 16, -85, 60, 20], bad: [4, 9, 16, -40, -22, 118], bad2: [-40, -22, 118], pry: [-72, -16, 88], pryu: [-122, -8, 50], clpo: [-72, 26, 30], clp: [-72, -12, 34], clpu: [-165, -2, 10], clpuo: [-165, 32, 10], bab: [-48, 6, 84, -48, -14, 92],
  phn: [4, 9, 16, -58, 30, 140], gui: [-38, 50, 62, -30, -14, 88], gui2: [-38, 50, 62, -20, -4, 62], arc: [-90, 14, 0, -88, 70, 118], dab: [0, 128, 0, -98, 20, 118], rob1: [-90, 12, 0, 0, 14, 0], rob2: [0, 14, 90, -90, 12, 90], bx1: [-80, -4, 20, -62, 14, 118], swm: [-170, 10, 4, 32, 14, 10], bfly: [-150, 60, 10],
  hrt: [-70, -24, 112], hrtu: [-165, -14, 52], bino: [-88, 10, 128], thr: [4, 9, 16, -130, 30, 60], thr2: [4, 9, 16, -60, 10, 10], lso: [4, 9, 16, -170, 30, 70], shr: [-28, 34, 92], stp: [4, 9, 16, -90, 6, 6], slp: [-96, 10, 140, -88, -10, 130], zen: [-28, 44, 92], egy: [-92, 30, 90, 40, 20, 80], drm: [-50, 10, 80, -84, 10, 60],
  wav: [4, 9, 16, -150, 40, 34], wav2: [4, 9, 16, -150, 8, 60], hug: [-74, 34, 38], beg: [-62, 28, 64], cuf: [40, -14, 62], roar: [-60, 52, 96], mic: [4, 9, 16, -62, -8, 128], card: [4, 9, 16, -168, 8, 0], trn: [-20, 14, 88, -62, 14, 88], wg1: [0, 112, 30], wg2: [0, 62, 20], rif: [-86, -8, 20, -70, 30, 118], kar: [-84, 6, 10, 20, 16, 110],
  thrw: [-160, 10, 60], thrw2: [-70, 10, 6], catch: [-96, 2, 34], catchl: [-34, 2, 20], hold: [-52, -6, 84], push: [-88, 12, 8], shld: [-10, 38, 70], swg: [30, 30, 20, -50, 24, 40], tea: [22, 42, 85, -84, 30, 90], prone: [-150, 40, 90], pln: [-90, 12, 6], sup: [30, 30, 10], coat: [-10, 18, 100, -10, -16, 104], ptd: [4, 9, 16, -40, 16, 0], watch: [-58, -10, 100, 4, 9, 16], gkr: [-34, 42, 48], gkw: [-20, 70, 30], ov1: [4, 9, 16, -175, 20, 10],
  fold: [-34, -14, 116], xup: [-58, -34, 122], earw: [4, 9, 16, -84, 74, 122], tmp: [4, 9, 16, -98, 44, 136], msk: [-74, -16, 130], dyb: [4, 9, 16, -80, 8, 130], n34: [-62, -6, 112, -72, 26, 118], ell: [-112, 44, 62], ibk: [4, 9, 16, -122, 26, 118], kr1: [-44, 12, 88, -62, 8, 56], kr2: [-44, 12, 88, -46, -20, 84], fin: [-166, -12, 22], flt: [-58, 14, 112, -72, 24, 116], flt2: [-58, 14, 118, -72, 24, 106],
  hva: [-64, 58, 62], tas: [-40, -6, 98], koya: [-58, -8, 10], brj: [-24, -22, 36], brj2: [-24, -22, 36, -98, -8, 130], dze: [-50, 6, 16], sil: [-74, -14, 122], yrk: [-30, 10, 6, -48, 8, 60], itm: [-88, 16, 72], den: [12, 78, 22, -24, 62, 40], flp: [-140, 56, 60, 4, 26, 30], kosk: [-20, 24, 92, 36, 22, 84], gogs: [4, 9, 16, -150, 26, 8], cek: [-44, 8, 118], cak: [4, 9, 16, -140, 20, 24], sarb: [-82, 46, 52, -60, 30, 74], omz: [-88, 70, 30, 4, 9, 16], dur: [-70, 24, 40], tkp: [-70, -30, 104],
  pst: [-86, 8, 12], ihy: [12, 12, 70, -44, 8, 14], ihy2: [12, 12, 70, -26, 8, 22], hng: [4, 9, 16, -118, 54, 58], bln: [-76, 2, 124], pnt: [-112, 6, 8, -54, 12, 46],
  dizk: [-26, 2, 58], ykl: [26, 30, 12], omk: [-14, 82, 22], sis1: [-66, -6, 74, -52, -2, 82], sis2: [-88, -6, 50, -74, -2, 60], kpt: [-62, -6, 58], kpu: [-170, 1, 10], kpu2: [-164, 4, 22], kpo: [-82, -10, 104], kpa: [-52, 4, 14], yuz1: [-76, -2, 108], bdy: [-150, 24, 60, 4, 9, 16], azr: [4, 9, 16, -96, 10, 12], azr2: [22, 42, 85, -96, 10, 12], azr3: [22, 42, 85, -70, 6, 64]
};
const LEG = {
  s: [0, 6, 4], w: [0, 20, 6], wd: [0, 32, 8], hs: [-42, 14, 62], sq: [-88, 22, 122], kn: [4, 10, 96], kw: [6, 26, 98], k1: [-92, 8, 92, 8, 6, 98], sit: [-86, 12, 16], sitc: [-84, 44, 118], ly: [0, 7, 6], lyb: [-42, 8, 82], r1: [-62, 4, 78, 26, 4, 34], st1: [-30, 5, 20, 22, 5, 12], hk: [0, 6, 6, -95, 8, 104], fl: [0, 4, 4, 20, 6, 120],
  kb: [-18, 6, 24, 48, 6, 78], kf: [14, 6, 14, -84, 4, 8], kh: [10, 6, 14, -128, 6, 6], tk: [-112, 12, 126], spl: [-78, 4, 4, 78, 4, 6], ssp: [0, 74, 4], lu: [-74, 8, 78, 34, 8, 20], sld: [-70, 6, 10, -40, 10, 96], cx: [4, -10, 4, -8, -10, 10], bi: [-100, 8, 100, -30, 8, 20], mw: [8, 4, 4, -24, 4, 50], dn: [-26, 22, 44, 0, 22, 6], out: [-24, 32, 40], jb: [16, 12, 62], star: [0, 46, 4],
  heel: [0, 8, 8, 30, 8, 86], rab: [-10, 6, 20, 24, -26, 60], scp: [0, 6, 12, -50, 6, 46], hvl: [-42, 8, 74, 12, 10, 66], hvs: [16, 10, 54, 6, 12, 60], dzt: [-30, 15, 40], yam: [-24, 8, 46, 0, 7, 6], gns: [0, 25, 3], tpk: [-20, 6, 26, 10, 6, 30], krk: [-96, 20, 118, 2, 8, 92], uz: [-58, 6, 30, 40, 6, 40], side: [0, 8, 14, -34, 26, 20], trv: [0, 6, 16, -52, -10, 16], bkO: [-50, 8, 30, -130, 6, 10], bkO2: [-130, 6, 14, -30, 8, 70], vol: [-10, 10, 24, -74, 40, 24], scr: [30, 10, 40, 60, 12, 116], gk: [-36, 20, 52], gkl: [-20, 30, 60, -10, 50, 6], tr: [0, 6, 10, -44, 12, 30], pa: [0, 6, 14, -20, 30, 26], bl: [0, 24, 8, -40, 34, 14],
  otr: [-84, 10, 84], otg: [-82, 24, 86], otu: [-76, 16, 46, -84, 20, 92]
};
const BOD = {
  o: [], fw: [10, 0, 0, 14], ff: [24, 0, 0, 22], bb: [-10, 0, 0, -14, 0, 0, -18], bbb: [-20, 0, 0, -24, 0, 0, -26], bw: [14, 0, 0, 62, 0, 0, 20], pn: [88], su: [-88], sd: [0, 86], tl: [0, 0, 0, 0, 0, 18], ltl: [0, 16, 0, 0, 0, 6], twl: [0, 0, 0, 0, 34], hu: [0, 0, 0, -6, 0, 0, -36], hd: [0, 0, 0, 12, 0, 0, 36], sad: [4, 0, 0, 24, 0, 0, 38], shk: [0, 0, 0, 0, 0, 0, 0, 34], nod: [0, 0, 0, 0, 0, 0, 26],
  bf: [-360], fr: [360], sp: [0, 0, 360], sp2: [0, 0, 720], cw: [0, 360], ht: [0, 0, 180], qt: [0, 0, 90], hst: [176], bck: [-62, 0, 0, -20], hor: [70, 0, 0, -10, 0, 0, -30], ln: [-26, 0, 0, 8], scn: [40, 0, 0, -20, 0, 0, -24], volb: [-8, -22, 0, 0, 20], gkf: [12, 0, 0, 12], lk: [0, 0, 0, 0, 10, 0, -10, 24], dzp: [30, 0, 0, 30, 0, 0, -34], dzh: [32, 0, 0, 36, 0, 0, 24], egl: [34, 0, 0, 58, 0, 0, 12], hvb: [-12, 0, 0, -24, 0, 0, -16], hvs: [16, 0, 0, 32, 0, 0, 24], hvy: [6, -8, 6, 18, 36, -8, 10, 30, 12], hvc: [-8, 6, -10, -18, -26, 6, -10, -22, -8], trs: [6, 14, 18, 10, 24, 8, 8, 10], kys: [12, -10, 0, 20, 0, -8, 24], frk: [18, 0, 30, 12, 24, 0, 6, -30], sld: [-38, 0, 0, 14], tw2: [0, 0, 0, 8, 30, 8], brg: [-34, 0, 0, -46, 0, 0, -40], pr2: [70, 0, 0, -26, 0, 0, -30], lsp: [0, 86, 360],
  os: [0, 0, 0, 36, 0, 0, 30], os2: [0, 0, 0, 42, 4, 0, 22, 10], ok: [0, 0, 0, -10, 0, 0, -26], od: [0, 0, 0, 6, 0, 0, 4], od2: [0, 0, 0, 12, 10, 0, 0, 22]
};

const SEVINC = `diz|Diz üstü kayma|.2 bk r1 ff;.25 ww kn bb;1.1 vee kn bbb;.5 up kn bb|m7 fgrass
diz2|Yumrukla diz kayması|.2 bk r1 ff;.3 fist kn bb;.9 pump kn bb;.4 fist kn hu|m7 fgrass
diz3|Kollar çapraz kayma|.2 bk r1 ff;.3 xar kn o;1.3 xar kn hu|m7 fgrass
karin|Göbek üstü kayma|.2 pln r1 ff;.2 pln ly pr2 j.4;1.2 pln ly pn;.4 prone ly pn|m8 fgrass
grup|Toplu göbek kayması|.3 vee r1 ff;.25 vee ly pr2 j.5;1.4 ww ly pn|m7 fgrass
ucak|Uçak|.4 ww r1 ltl;.4 ww r1! ltl!;.4 ww r1 ltl;.4 ww r1! ltl!|l0 m5
kus|Kanat çırpma|.18 wg1 r1 fw;.18 wg2 r1! fw|l0 m4
kartal|Kartal|.4 wup w hu;.4 wdn w o;.4 wup w hu;.8 bfly lu bb|
salto|Geriye salto|.25 bk sq fw;.5 tk bf up j1.5;.2 ww hs o;.8 vee s hu|fgrass
salto2|Çift salto|.2 bk sq fw;.42 tk bf up j1.4;.15 bk sq fw;.42 tk bf up j1.4;.8 vee w hu|fgrass
onsalto|Öne salto|.2 up r1 fw;.5 tk fr hug j1.4;.2 ww hs o;.8 flex w o|m3
perende|Perende|.25 up st1 o;.6 up star cw j.3;.2 up w o;.8 vee w hu|
elustu|Amuda kalkma|.3 up lu fw;.4 up ly hst;.6 up fl hst;.4 bk sq fw;.5 fist s hu|
don|Havada dönüp inme|.25 bk hs fw;.42 fist jb sp j1;.18 bkw w fw;1.4 bkw w bb|ffire
don2|Çift dönüş|.25 bk hs fw;.55 xar cx sp2 j1.2;.2 ww w o;.9 vee w hu|
simsek|Şimşek pozu|.3 xar hs twl;.3 bolt lu! ltl;1.4 bolt lu! ltl|fflash
sus|Sus işareti|.3 shh s o;1.6 shh s lk|
kulak|Kulak verme|.3 ear s twl;1 ear w fw;.6 ears w fw|
kulak2|İki kulak|.3 ears w o;.7 ears w twl;.7 ears w twl!|
kalp|Elle kalp|.3 hrt s o;1.6 hrt s o|fheart
kalp2|Büyük kalp|.3 hrtu w o;.6 hrtu w tl;.6 hrtu w tl!|l1 fheart
opucuk|Öpücük gönderme|.3 kis s o;.3 kiso s o;.3 kis! s o;.4 kiso! s o|l0 fheart
arma|Armayı öpme|.3 bad2 s hd;.5 bad2 s nod;.7 bad s o;.4 fist s hu|
arma2|Göğse vurma|.2 bad s bb;.2 fist s bb;.2 bad s bb;.2 fist s bb;.8 vee w bb|
bebek|Beşik|.4 bab w tl;.4 bab w tl!|l0
emzik|Parmak emme|.3 kis s o;1.5 kis fl o|
top|Topu karnına saklama|.3 hold s hd;.5 hold s o;1 hold w bb|
uyku|Uyku|.4 slp s tl;1.6 slp s ltl|fzzz
yat|Kestirme|.4 slp k1 fw;.4 slp lyb sd;1.4 slp lyb sd|fzzz
telefon|Telefonla konuşma|.3 phn s tl!;.7 phn st1 tl!;.7 phn st1! tl!|l1 m1
selfie|Özçekim|.3 ov1 s hu;.6 ptf w tl;.8 ptf hs tl|fflash
foto|Fotoğrafçı|.3 bino hs fw;.5 bino k1 o;.7 bino k1 twl|fflash
durbun|Dürbün|.3 bino s twl;.6 bino s twl!;.6 bino w twl|
gitar|Gitar|.16 gui w bb;.16 gui2 w bb|l0 fnote
gitar2|Diz çöküp gitar|.3 gui kn bb;.16 gui2 kn bbb;.16 gui kn bbb|l1 fnote
davul|Davul|.14 drm hs fw;.14 drm! hs fw|l0 fnote
keman|Keman|.25 arc s tl;.25 bow2 s tl|l0 fnote
piyano|Piyano|.18 rob1 hs fw;.18 rob1! hs hd|l0 fnote
mikrofon|Şarkıcı|.3 mic w bb;.5 mic w twl;.5 mic hs bb;.5 mic w twl!|l0 fnote
orkestra|Orkestra şefi|.3 wup s o;.3 pump s o;.3 wup! s twl;.3 pump! s o|l0 fnote
ok|Okçu|.4 arc lu! o;.5 arc lu! bb;.2 vee lu! o;.8 pt lu! o|
kovboy|Kovboy|.3 hip w o;.25 cuf w o;.2 ptf w fw;.2 ptf w bb;.5 hip w o|
kement|Kement|.2 lso w o;.2 ov1 w tl;.2 lso w o;.2 ov1 w tl!;.6 pump lu bb|l0
at|At binme|.2 rob2 hs fw j.25;.2 rob2 hs bb|l0 m4
boks|Gölge boksu|.14 bx1 hs twl;.14 bx1! hs twl!|l0
boks2|Köşe bayrağına yumruk|.2 bx1 st1 fw;.12 pump st1 twl;.16 bx1 st1 twl!;.12 bx1! st1 twl;.6 up w hu|
nakavt|Nakavt|.2 pump hs twl!;.18 ov1 w bb;.5 ww ly bck j.2;1.2 ww ly su|
karate|Karate|.3 kar hs o;.25 kar! st1 twl;.3 xar kh ltl;.6 kar hs o|
turna|Turna vuruşu|.4 bfly fl o;.6 bfly fl o;.25 bk kh o j.5;.6 kar hs o|
ninja|Ninja|.3 pry hs fw;.3 xar lu fw;.35 bk tk sp j.9;.8 pry k1 o|fsmoke
robot|Robot|.3 rob1 s o;.3 rob1 s twl;.3 rob2 s twl!;.3 rob2 s fw|l0
dab|Dab|.25 n hs fw;.2 dab w ltl;.8 dab w ltl;.2 dab! w ltl!;.6 dab! w ltl!|
moon|Ay yürüyüşü|.22 bk mw fw;.22 bk mw! fw|l0 m-2.4
twist|Twist|.2 zen hs twl;.2 zen hs twl!|l0 fnote
samba|Samba|.16 wdn dn tl;.16 wdn dn! tl!|l0 fnote
halay|Halay|.25 hug hk o;.25 hug s o;.25 hug hk! o;.25 hug kf o|l0
zeybek|Zeybek|.6 ww hk o;.6 wup s tl;.5 ww k1 o;.6 wup s tl!|l0
horon|Horon|.13 up dn fw;.13 up dn! fw;.13 vee hs fw|l0 fnote
kolbasti|Kolbastı|.15 clpo dn tl;.15 clp hk tl;.15 clpo dn! tl!;.15 clp hk! tl!|l0
cifte|Çiftetelli|.3 ww dn tl;.3 wup dn! tl!;.3 ww dn twl|l0 fnote
ankara|Oyun havası|.18 shr hs tl;.18 up hs tl!;.18 shr dn tl|l0
kazak|Kazak dansı|.22 xar sq o;.18 xar scp o;.18 xar sq o;.18 xar scp! o|l0
robotdans|Dalga dansı|.2 ww s o;.2 wup s tl;.2 wdn s o;.2 wup! s tl!|l0
floss|Kol sallama dansı|.16 bkw dn tl;.16 clp dn! tl!|l0
tavuk|Tavuk dansı|.15 shr hs fw;.15 zen hs bb|l0
solucan|Solucan|.2 pln ly pn;.2 prone jb pr2;.2 pln ly pn|l1 m1 fgrass
break|Yerde dönüş|.3 pln sq fw;.5 wup tk su;.6 wup ssp sp su;.5 flex k1 o|
maymun|Goril|.18 bad out fw;.18 bad! out fw|l0
aslan|Aslan kükremesi|.3 roar hs fw;.5 roar w bb;.8 roar w bbb|
kaplan|Kaplan pençesi|.3 roar lu fw;.3 thr2 lu twl;.3 roar lu fw;.3 thr2! lu twl!|
kurbaga|Kurbağa zıplaması|.2 catchl sq fw;.3 up jb o j.7|l0 m3
kanguru|Kanguru|.18 shr hs fw;.24 shr jb o j.6|l0 m4
penguen|Penguen|.2 wg2 cx ltl;.2 wg2 cx ltl!|l0 m1.4
yuzme|Yüzme|.22 swm hs fw;.22 swm! hs fw|l0
kelebek|Kelebek yüzme|.3 up ly pn;.3 bkw ly pr2|l0 fgrass
kurek|Kürek çekme|.35 pln sit fw;.35 shr sit bb|l0
balik|Balık tutma|.3 ptf w fw;.4 pump w bb;.3 ptf w fw;.4 pump lu bbb|
bisiklet|Bisiklet|.16 rob1 bi fw;.16 rob1 bi! fw|l0
araba|Direksiyon|.3 pln sit tl;.3 pln sit tl!|l0
tren|Tren|.2 trn r1 fw;.2 trn! r1! fw|l0 m3 fsmoke
basket|Smaç|.2 n r1 fw;.35 ov1 jb o j1.3;.15 thr2 hs fw;.7 flex w o|
beyzbol|Beyzbol vuruşu|.35 thr w twl!;.2 swg w twl;.9 sal w hu|
golf|Golf vuruşu|.4 thr w tw2;.2 catchl w fw;.4 swg w tw2;.8 sal s hu|
bowling|Bowling|.3 hold s o;.35 bk lu fw;.25 thr2 lu ff;.7 pump k1 o|
halter|Halter|.5 catchl sq fw;.35 shr hs o;.3 up lu o;.9 up w hu|
kas|Kas gösterme|.3 flex w o;.7 flex w twl;.7 flex w twl!|
kas2|Tek kol kas|.3 flex1 w tl;.8 flex1 w lk;.3 flex1! w tl!;.7 flex1! w o|
yumruk|Yumruk havaya|.25 fist hs bb;.2 fist jb o j.9;.2 pump2 hs fw;.7 fist w hu|
zipla|Yumrukla zıplama|.2 pump2 hs fw;.3 fist jb o j.8|l0 m2
gok|Gökyüzüne işaret|.4 sky s hu;1.5 sky s hu|
dua|Dua|.4 beg s hu;1 beg s hu;.5 face s hd|
secde|Şükür secdesi|.4 n kn fw;.5 pln kn bw;1.2 pln kn bw|
haklar|Kollar iki yana|.3 ww s hu;1.6 ww st1 hu|m1.5
kral|Kral|.4 ov1 s hu;.3 head s o;1.2 xar w hu|
tac|Taç takma|.4 up s o;.4 head s nod;1 hip w hu|
selam|Asker selamı|.3 sal s o;1.5 sal s o|
reverans|Reverans|.5 ww st1 o;.6 coat cx bw;.8 coat cx bw|
seyirci|Tribünü coşturma|.25 catchl w fw;.25 up w bb|l0
alkis|Tribünü alkışlama|.16 clpuo s hu;.16 clpu s hu|l0
sessiz|Soğukkanlı|.5 xar s o;1.6 xar w lk|
omuz|Omuz silkme|.35 shr s o;.6 shr s tl;.7 shr s tl!|
saat|Saate bakma|.3 watch s hd;.8 watch s nod;.6 ptf s o|
para|Para saçma|.16 thr2 w o;.16 kis w o|l0 fmoney
usume|Üşüme|.1 xar cx fw;.1 xar cx tl|l0 fsnow
ates|Ateş püskürtme|.3 mic w bb;.3 kiso w ff;.9 stp w ff|ffire
super|Süper kahraman|.3 fist lu fw;.25 fist r1 ff j.5;.3 fist ly pr2 j.9;.8 hip w hu|
orumcek|Örümcek|.3 stp sq o;.4 stp! k1 twl;.3 pln sq pr2;.9 stp k1 lk|
maske|Maske|.4 face s hd;.8 bino s o;.6 bino w hu|
sihir|Sihirbaz|.4 wdn s bw;.3 ov1 s o;.8 vee w hu|fsmoke
heykel|Heykel|.3 thr k1 hd;2 thr k1 hd|
bayrak|Bayrak sallama|.35 wav w tl;.35 wav2 w tl!|l0
kosu|Köşeye deli koşu|.14 bkw r1 ff;.14 bkw r1! ff|l0 m9
sarhos|Dizler titrek|.12 zen cx tl;.12 zen dn tl!|l0
yikil|Mutluluktan yığılma|.4 up kn hu;.5 vee kn brg;1.4 vee lyb su|
kucak|Kucak açma|.3 ww st1 o;1.6 hug w bb|m1
kollar|Kollar kavuşuk|.3 ww s o;.3 fold s hu;1.6 fold w lk
medit|Meditasyon|.35 zen sq fw;.35 zen sitc o;1.9 zen sitc hu
capraz|Çapraz kollar, havada parmaklar|.3 ww s o;.3 xup s o;1.6 xup s hu
kulakel|Kulakta el çevirme|.18 ear w o;.18 earw w tl|l0
tikac|Kulakları tıkama|.3 ears s hd;1.7 ears w hd
yuzuk|Yüzüğü öpme|.3 kis s hd;.7 kis s hd;.3 pt s hu;.8 pt s hu
sakak|Şakağa parmak|.3 tmp s o;1.7 tmp s lk
agiz|Eller ağızda maske|.3 msk s hd;1.8 msk s o
gladya|Gladyatör maskesi|.3 dyb s hd;1.8 dyb s o
kod304|304 işareti|.3 n34 s o;.7 n34 s tl;.8 n34 s tl!
dizselam|Diz kayması ve selam|.2 bk r1 ff;.4 ww kn bb;.45 pump kn bb;1.1 sal kn hu|m7 fgrass
asa|Asa sallama|.25 thr w twl!;.18 ptf lu twl;.3 thr w twl!;.18 ptf lu fw;.8 ptf lu fw|fflash
elharf|İki elle L harfi|.3 ell s o;1.7 ell s hu
horoz|Horoz ibiği|.3 ibk s o;.35 ibk w tl;.35 ibk w tl!|l1
asci|Tencere karıştırma|.2 kr1 s tl;.2 kr2 s tl!|l0 fsmoke
guvercin|Güvercin dansı|.15 shr hs fw;.15 wg2 hs bb|l0 m1
yuzgec|Köpekbalığı yüzgeci|.25 fin r1 ltl;.25 fin r1! ltl!|l0 m2.4
flut|Flüt çalma|.18 flt s tl;.18 flt2 s tl!|l0 fnote
silahsor|Silahşor|.3 xar w hd;.18 pst lu fw;.16 pst lu bb;.18 pst lu fw;.16 pst lu bb;.8 hip w o
perendetakla|Perende, takla ve silahşor|.25 up st1 o;.55 up star cw j.3;.45 hug tk fr j.3;.2 ww hs o;.2 pst lu fw;.16 pst lu bb;.6 pst lu fw
yasli|Yaşlı adam yürüyüşü|.4 ihy st1 bw;.4 ihy2 st1! bw|l0 m1
hang|Hang loose|.16 hng w tl;.16 hng w tl!|l0
sorf|Sörf|.35 ww out ltl;.4 wdn out ltl!|l0 m2
balon|Balon şişirme|.3 bln s fw;.35 bln s bb;.3 bln s fw;.35 bln s bb;.3 thr2 w hu;.6 up w hu
panter|Panter yürüyüşü|.3 roar lu fw;.3 pln kn bw;.32 pnt kn bw;.32 pnt! kn bw;.32 pnt kn bw;.8 roar kn bb|m1.6 fgrass
yerdon|Yan yatıp dönme|.3 ww r1 fw;.3 pln lyb sd;.6 pln lyb lsp;.6 pln lyb lsp;.3 pln lyb sd
dans|Gol dansı|.16 wdn dn tl;.16 clp dn! tl!;.16 wup dn tl;.16 clp dn! tl!|l0 fnote
formasal|Forma sallama|.2 lso r1 o;.2 ov1 r1! tl|l0 m3
kizak|Kızakla kayma|.25 up r1 ff;.3 swg sit bw;.9 up sit bw;.6 vee sit bb;.4 up kn hu|m6 fsnow
omuzda|Omuz titretme|.1 shr w ltl;.1 shr w ltl!;.1 shr hs ltl;.1 shr hs ltl!|l0 fnote
tekdiz|Tek diz, tek parmak|.25 bk r1 ff;.35 gogs k1 hu;1.6 gogs k1 hu|m5 fgrass
bayraktek|Köşe bayrağına uçan tekme|.2 swg r1 fw;.24 ww kh ln j.7;.24 wdn lu fw;.9 flex w hu|m4
ayna|Ayna karşısında saç düzeltme|.35 stp s lk;.35 head s tl;.4 head s tl!;.6 hip w hu|
satranc|Satranç hamlesi|.4 tmp sitc hd;.6 tmp sitc nod;.3 thr2 sitc fw;.9 xar sitc hu|
camera|Kameraya koşup öpücük|.2 wdn r1 fw;.2 wdn r1! fw;.3 kis w fw;.3 kiso w fw;.5 pt w fw|m3 fheart
dansci|Topuk dansı|.13 wdn dn tl;.13 ww heel tl!;.13 wdn dn! tl;.13 ww heel! tl!|l0 fnote
kollekalp|Kalp ve tribüne işaret|.3 hrt w o;.7 hrt w tl;.25 ptf w fw;.5 ptf! w twl|fheart
nefes|Gözünü kapatıp nefes|.5 ww s hu;1 ww s hu;.4 hip s hd;.5 fist s hu|
yerop|Çimi öpme|.35 n kn fw;.4 itm kn bw;.5 pln kn bw;.5 beg kn hu;.5 up kn hu|fgrass
kaykay|Kaykay|.3 ww out ltl;.25 wdn hs ltl!;.3 ww jb o j.6;.3 ww out ltl;.6 flex w o|m3
makine|Makineli dans|.14 rob2 hs twl;.14 rob2! hs twl!;.14 rob1 dn tl;.14 rob1! dn! tl!|l0 fnote
mektup|Mektup okuma|.35 cek s hd;.6 cek s nod;.3 cek s hd;.8 ww w hu|
kepce|Kepçe gibi kaldırma|.3 catchl sq fw;.3 clpuo hs bb;.3 catchl sq fw;.4 up w hu|l0`;
// Futbolcuların kendi sevinçleri: d/ klasöründeki oyuncu sıra numarası → sevinç
const IKON = {
  2: 'don', 1: 'gok', 6: 'kollar', 29: 'medit', 16: 'secde', 25: 'telefon', 3: 'hang', 73: 'samba', 34: 'kalp', 66: 'kalp', 61: 'ok', 13: 'opucuk', 78: 'haklar', 17: 'capraz', 9: 'haklar', 223: 'kulak2', 1506: 'panter', 41: 'kas', 382: 'robotdans', 436: 'robot', 24: 'nakavt', 47: 'formasal', 43: 'ok', 22: 'onsalto', 134: 'maske', 128: 'salto', 653: 'salto', 229: 'perendetakla', 231: 'boks2', 439: 'kulakel', 7: 'emzik', 82: 'gladya', 84: 'foto', 54: 'sakak', 30: 'yuzuk', 71: 'yuzuk', 36: 'dab', 462: 'flut',
  318: 'telefon', 307: 'kalp', 26: 'gok', 44: 'yasli', 172: 'tikac', 238: 'usume', 425: 'agiz', 21: 'kod304', 1096: 'ucak', 59: 'ucak', 2824: 'asa', 1459: 'asa', 40: 'dizselam', 113: 'dans', 317: 'kulak2', 877: 'ok', 20: 'diz', 261: 'salto', 2074: 'secde', 1054: 'secde', 9130: 'elharf', 906: 'horoz', 427: 'asci', 322: 'guvercin', 1551: 'silahsor', 1153: 'silahsor', 42: 'dans', 501: 'dans', 1724: 'dans', 270: 'dans', 1769: 'kas', 199: 'kas', 166: 'yuzgec', 268: 'saat', 213: 'orumcek', 126: 'penguen', 10: 'hang', 328: 'sorf', 955: 'balon', 156: 'kulak2'
};

const HAREKET = `pasi|İç pas|.07 swg kb fw;.1 swg side o;.14 wdn st1 o|u
pasd|Dış pas|.07 swg kb fw;.1 wdn trv twl;.14 wdn st1 o|u
pasu|Uzun pas|.1 swg kb bb;.1 wdn kf bb;.18 wdn kf ln|u
pasa|Aşırtma pas|.1 wdn kb bb;.12 wdn scp bb;.16 wdn st1 bb|u
past|Topuk pası|.08 wdn st1 fw;.14 bkw heel fw;.14 wdn s o|u
pasn|Bakmadan pas|.08 swg kb twl!;.12 wdn side shk;.16 n s shk|u
pask|Kafa pası|.1 bk hs bb j.2;.12 wdn s fw j.3;.14 n hs o|u
pasg|Göğüs pası|.12 bkw hs bbb;.12 wdn s fw;.14 n s o|u
pasr|Rabona pas|.09 wdn cx fw;.13 ww rab bb;.16 wdn s o|u
orta|Orta|.09 swg kb ltl;.11 wup kf ltl;.2 ww kf twl|u
orta2|Erken orta|.08 swg kb twl;.1 ww side twl!;.18 ww st1 twl|u
sut|Sert şut|.09 swg kb ln;.09 ww kf fw;.2 wdn kf ff|u
plase|Plase|.09 swg kb bb;.11 ww side ltl;.2 wdn side tw2|u
fuze|Füze|.13 bkw kb bbb;.08 ww kf ff;.26 bkw kh ff j.3|u ffire
knuc|Vuruşu kesik şut|.1 swg kb fw;.08 wdn scp fw;.24 wdn st1 fw|u
triv|Dış ayak şut|.1 swg kb twl;.1 ww trv twl;.22 bkw trv ltl!|u
asir|Aşırtma vuruş|.09 wdn kb bb;.12 ww scp bbb;.2 ww st1 bb|u
pane|Panenka|.14 wdn kb bb;.2 wdn scp bb;.3 wdn s hu|u
rabo|Rabona şut|.1 ww cx fw;.13 ww rab bbb;.24 ww s ltl|u
topk|Topuk şutu|.1 ww st1 fw;.13 bkw heel ff;.2 wdn s o|u
akre|Akrep vuruşu|.14 pln hs ff;.2 ww scr hor j.5;.3 pln ly pn|u
bur|Burun vuruşu|.07 swg kb fw;.08 wdn kf fw;.16 wdn st1 o|u
yari|Yarım vole|.1 ww kb ltl;.09 ww vol ltl;.22 ww kf ltl|u
vole|Vole|.12 ww kb volb;.1 wup vol volb j.3;.26 ww vol volb|u
donv|Dönerek vole|.12 xar kb twl!;.18 ww vol sp j.5;.26 ww w o|u
rov|Röveşata|.14 bk hs bb;.16 ww bkO bck j.9;.12 wup bkO2 su j1.1;.3 ww lyb su;.4 sup lyb su;.3 pln sq fw|
makas|Makas vuruşu|.14 bk hs ltl;.16 ww bkO bck j.8;.12 ww bkO2! sd j.9;.4 ww lyb sd;.3 pln sq fw|
kafa|Kafa vuruşu|.14 bk hs bb j.4;.12 wdn jb bbb j.8;.09 bkw jb ff j.85;.25 wdn hs o|u
kafy|Yere kafa|.14 wdn jb bbb j.8;.1 bkw jb bw j.8;.25 wdn hs fw|u
kafo|Ön direk kafası|.12 wdn r1 fw;.12 ww jb twl j.6;.1 bkw jb twl! j.6;.22 n hs o|u
kafu|Uçan kafa|.14 pln r1 ff;.2 pln ly hor j.7;.3 pln ly pn;.4 prone ly pn;.35 pln sq fw|
kafg|Geriye kafa|.14 bk hs fw j.4;.14 wdn jb bbb j.7;.25 n hs bb|u
kafs|Sıyırtma kafa|.12 n hs o j.3;.12 wdn s twl j.5;.2 n s twl!|u
diz_|Dizle vuruş|.1 wdn hs bb;.1 ww hk bb;.2 wdn s o|u
gogv|Göğüsle dönüp vuruş|.16 bkw hs bbb;.14 ww kb twl;.12 ww vol ltl;.26 wdn kf o|u
kay_v|Kayarak vuruş|.12 swg r1 bb;.12 sup sld sld;.4 sup sld sld;.3 pln sq fw|
kon|İçle kontrol|.12 wdn tr o;.14 wdn side fw|u
konb|Tabanla kontrol|.12 wdn tr fw;.18 wdn scp fw|u
kong|Göğüs kontrolü|.14 bkw hs bbb;.18 bkw s bb;.14 n st1 fw|u
kond|Diz kontrolü|.13 wdn hk o;.16 wdn st1 fw|u
konu|Havada yumuşatma|.14 ww hk bb;.2 ww scp o|u
kont|Dönerek kontrol|.14 ww tr twl;.2 wdn st1 twl!|u
makasc|Üstten geçiş|.13 wdn dn ltl;.13 wdn dn! ltl!;.13 wdn r1 fw|u
cmakas|Çift üstten geçiş|.1 wdn dn ltl;.1 wdn dn! ltl!;.1 wdn dn ltl;.13 wdn r1 fw|u
elastik|Elastik|.12 ww trv ltl!;.12 ww side ltl;.14 wdn r1 ff|u
rulet|Topla dönüş|.16 ww scp ff;.24 ww cx sp;.12 wdn r1 fw|u
topukc|Topukla geri çekiş|.12 wdn heel fw;.2 ww cx ht;.12 n s ht|u
cekis|Geri çekme|.12 wdn scp bb;.12 wdn hs fw;.12 wdn r1 ff|u
kopru|Bacak arası|.1 swg kb fw;.1 wdn st1 fw;.14 bkw r1 ff|u
sahte|Şut aldatması|.12 bkw kb bb;.1 wdn scp o;.14 wdn r1! ltl|u
vucut|Vücut aldatması|.13 wdn dn ltl;.13 wdn dn! ltl!;.12 bk r1 ff|u
gokk|Gökkuşağı|.12 wdn heel ff;.16 ww scr ff j.3;.16 bk r1 ff|u
sombre|Sombrero|.13 ww scp bbb;.18 ww s hu;.14 bk r1 ff|u
lakro|Yerinde sektirme|.12 wdn scp o;.12 wdn hs o;.12 bk r1 ff|u
ucgen|V çekişi|.12 wdn scp fw;.12 wdn side twl;.13 bk r1 twl!|u
kesik|Ani kesme|.13 ww lu ltl;.13 wdn r1! ltl!|u
tabany|Tabanla yuvarlama|.12 wdn pa o;.12 wdn pa! o;.12 wdn r1 fw|u
kroket|La Croqueta|.11 ww side ltl;.12 ww pa twl;.12 wdn side! ltl!;.12 bk r1 ff|u
mcg|McGeady dönüşü|.12 ww side twl;.3 ww cx sp;.12 bk r1 ff|u
berba|Berba dönüşü|.12 ww scp bb;.18 ww hs qt;.16 wdn cx ht;.12 n r1 ht|u
okocha|Okocha geçişi|.11 ww dn ltl;.12 ww hk ltl!;.12 wdn dn! fw;.12 bk r1 ff|u
topukt|Topuktan topuğa|.1 wdn scp fw;.12 bkw heel ff;.12 bk r1! ff|u
sahrab|Sahte rabona|.12 ww cx fw;.13 ww rab bb;.13 wdn side! twl!;.12 bk r1 ff|u
topa|Topun üstünde bekleme|.3 hip fl o;.3 hip fl lk|u
dondur|Topla sektirme|.14 wdn hk o;.14 wdn scp o;.14 wdn hk! o|u
atla|Müdahalenin üstünden atlama|.12 ww r1 ff;.22 wup sq fw j.55;.14 wdn r1 ff|u
omuza|Omuz omuza|.12 shld r1 ltl;.2 shld st1 ltl|u
omuzl|Yer tutma|.16 shld hs ltl!;.3 shld hs ltl!|u
kolit|Kolla saklama|.14 hug hs bb;.24 hug st1 bb|u
sendel|Sendeleme|.12 ww lu ff;.14 swg r1 ff;.14 wdn st1 fw|u
kay|Kayarak müdahale|.12 swg r1 bb;.14 sup sld sld;.42 sup sld sld;.3 pln sq fw|
kay2|Makas müdahale|.12 swg r1 bb;.14 sup bkO sld;.4 sup sld! sld;.3 pln k1 fw|
uzan|Yana ayak uzatma|.1 wdn lu ltl;.15 ww side ltl;.14 wdn st1 o|u
cekal|Tabanla çekip alma|.1 wdn lu fw;.14 ww scp fw;.18 wdn st1 bb|u
ikili|Ayak ayağa mücadele|.1 cuf lu ff;.18 cuf side ff;.16 wdn st1 o|u
sars|Dengesi sarsılma|.1 shld st1 ltl;.14 ww cx ltl;.16 wdn st1 o|u
formac|Formadan çekme|.12 catchl r1 fw;.24 catchl st1 bb;.14 wdn r1 fw|u
ayak|Ayakta müdahale|.1 wdn lu fw;.14 wdn side fw;.14 wdn st1 o|u
kes|Pas kesme|.1 wdn lu ltl;.16 ww side ltl;.14 wdn st1 o|u
blok|Şut bloklama|.1 cuf bl o;.24 cuf bl ltl|u
blok2|Yere yatıp blok|.12 ww lu ltl;.24 wup ly sd;.35 pln lyb sd;.3 pln sq fw|
uzak|Topu uzaklaştırma|.1 bkw kb bbb;.1 ww kh bb;.24 wdn kf fw|u
dus|Öne düşme|.14 pln r1 ff;.18 pln ly hor j.2;.5 pln ly pn;.35 pln sq fw|
dus2|Yan düşme|.14 ww lu ltl;.22 wup lyb sd;.5 slp lyb sd;.35 pln k1 fw|
dus3|Takla atarak düşme|.14 pln r1 ff;.36 hug tk fr j.3;.35 catchl sq fw;.25 n st1 fw|
dus4|Sırtüstü düşme|.14 ww hs bbb;.2 bkw lyb bck;.5 sup lyb su;.35 pln sq fw|
kalk|Yerden kalkma|.3 pln lyb pn;.3 pln k1 ff;.25 n s o|
tac|Taç atışı|.3 thrw s bbb;.12 thrw2 s fw;.25 thrw2 st1 fw|
tacu|Uzun taç|.2 thrw r1 bb;.16 thrw lu bbb;.12 thrw2 lu ff;.25 thrw2 st1 ff|
bas|Vuruş öncesi nefes|.5 hip w hu;.5 hip w hd;.4 n st1 fw|
hedef|Baraja bakış|.4 n w lk;.4 n w twl;.4 n s fw|
isin|Yerinde ısınma|.14 zen hk o;.14 zen hk! o|l0
esnet|Esneme|.4 up w tl;.4 up w tl!;.4 catchl w bw|
sprint|Patlayıcı çıkış|.1 swg lu ff;.12 swg! r1 ff;.12 swg r1! ff|u
fren|Ani duruş|.14 ww lu bbb;.18 wdn hs bb|u
gdur|Kaleci hazır duruş|.25 gkr gk gkf;.25 gkr gk fw|l0
gsek|Kaleci sekme|.14 gkr gk gkf j.08;.14 gkw gk gkf|l0
gtut|Göğüste tutuş|.12 catch hs o;.16 hold hs fw;.4 hold s o|
gtutz|Zıplayıp tutuş|.12 up hs o j.3;.18 up jb o j.7;.2 hold hs fw;.4 hold s o|
gtuty|Yerden tutuş|.12 catchl lu ff;.14 catchl k1 ff;.35 hold k1 fw;.3 hold s o|
gkap|Üstüne kapanma|.12 catchl hs ff;.18 catchl ly pr2;.6 hold lyb pn;.35 hold k1 fw|
guz|Alçak uçuş|.07 gkw gk ltl;.15 wup lyb sd;.3 up ly sd;.56 up lyb sd;.35 pln k1 fw|
guzo|Orta uçuş|.08 up gkl ltl;.5 up jb sd;.5 up lyb sd;.35 pln k1 fw|
guzy|Köşeye uçuş|.08 up sq ltl;.5 up r1 sd;.5 up lyb sd;.35 pln k1 fw|
gcel|Üst direkten çelme|.1 gkw hs o;.2 ov1 jb bbb j.9;.35 sup lyb su;.35 pln sq fw|
gyum|Yumruklama|.12 shr hs o j.3;.12 pln jb fw j.8;.25 n hs o|
gyum2|Tek yumruk|.12 shr r1 fw j.4;.12 ov1 jb twl j.8;.25 n hs o|
gayak|Ayakla kurtarış|.1 gkw bl ltl;.26 ww ssp ltl;.3 pln k1 fw|
gyil|Yıldız açılışı|.1 gkw hs o;.3 ww star o j.3;.25 gkr gk fw|
gbire|Bire bir kapama|.1 gkw lu ff;.3 ww sld ltl;.35 pln lyb sd;.3 pln k1 fw|
gat|Elle oyuna sokma|.24 thr st1 bb;.12 ov1 lu fw;.24 thr2 st1 ff|
gyuv|Yerden yuvarlama|.24 bk lu fw;.14 thr2 lu bw;.24 n k1 fw|
gdeg|Degaj|.2 catch s o;.14 bkw kb bb;.1 ww kh bbb;.26 wdn kf bb|
gbag|Savunmaya bağırma|.2 mic! w bb;.3 pt w bb;.3 pt! w twl|
gbar|Baraj kurma|.3 pt s lk;.4 wav s twl;.3 wav! s twl!|
gsev|Kaleci yumruğu|.18 pump2 hs bb;.2 fist w bb;.4 pump w bb|
gvur|Direğe dokunma|.3 ww s lk;.3 ww! s o;.3 clp hs fw|
hvz|Havaya yükselme|.1 catchl dzt fw;.15 hva hvl hvb;.34 hva hvl hvb @hx-8|
hvd|Kafaya hazırlanma|.13 bkw hs hvb;.2 bkw st1 hvb|u
hvf|Kafayı ileri vurma|.08 bk hvs hvs;.12 bkw hvs hvs;.24 wdn dzt fw;.2 wdn hs o|
hvy|Kafayı yana vurma|.08 hva hvs hvy;.13 ww hvs hvy;.24 wdn dzt fw;.2 n hs o|
hvg|Geriye sektirme|.09 ww hvl bbb;.14 wdn hvs bb;.24 wdn dzt fw;.2 n hs o|
hvk|Havada itilme|.13 wup hvs ltl;.2 den dzt ltl;.22 den st1 kys;.2 wdn st1 fw;.16 n s o|
hvk2|Dengesiz iniş|.14 ww jb trs;.18 den dzt trs;.24 yrk k1 fw;.3 yrk dzt fw;.2 n s o|
tasi|Topu elinde taşıma|.35 tas s hd;.35 tas s o|l1 b
koy|Topu yere koyma|.16 tas hs fw;.26 koya sq egl;.14 koya sq egl;.3 wdn hs fw|
baraj|Barajda bekleme|.25 brj s o;1.1 brj s lk;.4 brj hs o;.9 brj2 s o;.4 brj s fw|l1
barajz|Barajda zıplama|.1 brj dzt fw;.16 brj jb o;.28 brj jb kys;.22 n dzt fw;.2 n s twl|
aldan|Açıkta kalma|.12 ww lu! ltl!;.2 den lu trs;.2 den st1 frk;.18 wdn st1 o|u
sendel2|Ayakları dolanma|.12 den cx ltl;.14 ww cx! ltl!;.16 pln lu ff;.18 swg r1 fw;.16 wdn st1 o|u
kalky|Ağır ağır kalkma|.55 itm kn bw;.45 itm kn bw @hx-10;.5 yrk k1 ff;.45 yrk k1 fw;.45 dze dzt dzp;.55 dze dzt dzh;.4 hip s o|
kalky2|Oturup doğrulma|.5 sup sit bb;.7 catchl sit bw;.5 yrk krk ltl;.5 yrk k1 fw;.5 dze dzt dzp;.4 wdn st1 o|
kalky3|Yana dönüp kalkma|.45 flp lyb sd;.5 itm kn bw;.5 yrk k1 fw;.4 dze dzt dzh;.5 dze dzt dzp;.35 hip fl o;.3 hip s o|
kalky4|Bileğini yoklayarak kalkma|.5 catchl sit bw;.5 yrk krk ff;.5 hip1 st1 fw;.3 hip fl hd @aR40;.3 hip hk hd @aR-25;.3 hip fl hd @aR35;.35 hip s o|
yigil|Yere yığılma|.35 hip st1 kys;.35 dze dzt dzh;.4 pln kn bw;.4 itm kn bw;.5 catchl lyb sd|
omuzk|Omuz koyma|.12 cuf r1 kys;.16 shld st1 kys;.16 wdn r1 fw|u
yatay|Uzun adımlı koşu çıkışı|.13 swg uz ff;.13 swg! uz! ff;.12 swg uz fw|u
donus|Keskin dönüş|.13 den lu frk;.15 ww st1! kys;.14 swg r1 fw|u
ilkt|Yumuşak ilk dokunuş|.13 wdn tr hd @aR-18 @yR40;.16 wdn side fw @aR-8;.14 wdn st1 o|u
icd|Ayak içiyle açma|.13 ww tr tl;.16 ww side! ltl!;.14 wdn r1 fw|u
bekle|Yan yan karşılama|.16 dur hs fw;.16 dur gk fw|l0 b
elk|Korner işareti|.35 cak s o;.8 cak s lk;.3 n s o|
nisan|Geniş duruşla nefes|.5 wdn gns o;.7 wdn gns hu;.6 wdn gns hd;.9 wdn gns o|
nisan2|Topa bakıp adım sayma|.5 hip s hd;.5 hip s lk;.6 n st1 fw|
akro|Havada makasla uzaklaştırma|.12 bk hs bb;.16 ww bkO ln j.5;.2 ww bkO2 bb j.3;.3 wdn dzt fw|
saksaga|Topukla geriden alma|.12 ww cx fw;.14 bkw heel trs;.14 wdn side twl;.12 bk r1 ff|u
selam|Tribünü selamlama|.3 wav s lk;.25 wav2 s lk;.25 wav s lk;.25 wav2 s hu;.3 n s o|b
yavas|Topa basıp durma|.14 wdn pa bb @aR-20;.22 hip1 pa lk @aR-20;.14 wdn r1 fw|u
kayt1|Ayağı kayıp dengede kalma|.1 wup lu bb;.16 ww uz ltl;.18 wup bl fw;.2 wdn st1 o|u
kayt2|Kayıp eliyle destek alma|.12 ww sld bb;.18 pln k1 ff;.22 pln k1 fw;.2 wdn st1 o|
kayd1|Ayakları kayıp sırtüstü düşme|.12 wup kf bbb;.18 bkw bi bck j.22;.24 sup bi su;.5 sup lyb su|
kayd2|Yana kayıp düşme|.12 wup side ltl;.2 pln sld sd;.5 pln sld sd;.4 slp lyb sd|
kayd3|Dizlerinin üstünde kayma|.12 ww lu ff;.18 pln kw fw;.5 pln kw ff;.3 pln kn bw|
kalks1|Kayınca ağır doğrulma|.4 itm kn bw;.4 yrk k1 ff;.35 yrk k1 fw;.35 dze dzt dzp;.3 wdn st1 o|
kalks2|Ellerini silkeleyerek kalkma|.4 sup sit bb;.4 yrk krk ff;.35 yrk k1 fw;.3 clpo st1 hd;.2 clp s hd;.2 n s o|
gset|Kaleci yaylanıp kurulma|.1 gkr sq gkf;.1 gkw gk gkf j.1;.3 gkr gk gkf|
gkalk|Topu göğsünde saklayıp kalkma|.25 hold lyb sd;.35 hold k1 ff;.3 hold k1 fw;.3 hold s o|
gfir|Kaleci çabuk toparlanma|.12 pln lyb sd;.2 pln sq ff;.22 gkr gk gkf|`;

const TEPKI = `so1|Soyunma odası: dirsekler dizde|.5 dizk otg os;1.4 dizk otg os2;1.3 dizk otg os|oda
so2|Soyunma odası: eller yüzde|.5 yuz1 otg os;1.8 yuz1 otg os2;.9 dizk otg os|oda
so3|Soyunma odası: dinleyerek oturma|.5 dizk otr od;1.5 dizk otr od2;1.2 dizk otr od|oda
so4|Soyunma odası: oturduğu yerden konuşma|.3 shr otr od;.4 beg otr od2;.35 shr otr od;.4 itm otr od2;.5 dizk otr od|oda
so5|Soyunma odası: başını geriye yaslama|.6 ykl otu ok;2 ykl otu ok;.8 dizk otg od|oda
so6|Soyunma odası: bağcık çözme|.5 itm otg os2;.25 koya otg os2;.25 itm otg os2;.25 koya otg os2;.8 dizk otg os|oda
sm1|Kol kola zıplama|.17 omk hs o;.2 omk jb o j.32|sev l0
sm2|Şişeyi sallayıp püskürtme|.09 sis1 hs bb;.09 sis2 hs bb;.09 sis1 hs fw;.09 sis2 hs bb|sev l0
sm3|Kollar havada tezahürat|.2 up hs o;.16 up jb hu j.3;.2 vee hs tl;.16 vee jb hu j.3|sev l0
sm4|Havlu çevirme|.16 lso hs tl;.16 ov1 w tl!;.16 thr hs tl|sev l0
ok2|Kaptan şişeyi yere çalma|.3 thr w twl!;.14 thr2 lu fw;.5 shr lu fw;.3 azr2 w fw;.4 azr w ff|ofke
ok3|Kaptan bağırma|.2 azr w fw;.25 azr w ff;.25 beg w bb;.3 shr w fw;.2 azr2 w ff;.3 azr2 w twl|ofke
ok4|Kaptan parmak sallama|.22 azr2 w fw;.18 azr3 w fw;.22 azr2 w ff;.18 azr3 w o;.3 beg w fw;.25 shr w shk|ofke
ok5|Kovaya tekme|.35 bkw kb fw;.16 ww kf bb;.3 wdn lu o;.9 hip s shk|ofke
ku0|Kupaya uzanma|.5 kpa s fw;.8 kpt s hd|kupa
ku1|Kupayı kaldırma|.4 kpa hs ff;.25 kpt hs fw;.3 kpu w hu;.25 kpu jb hu j.25;.25 kpu w hu;.5 kpu2 w bb|kupa
ku2|Kupayı öpme|.35 kpt s hd;.5 kpo s nod;.5 kpo s nod;.5 kpt hs fw|kupa
ku3|Kupa havada sevinç|.24 kpu hs hu;.2 kpu jb hu j.22;.24 kpu2 hs tl;.24 kpu w tl!|kupa l0
foto1|Takım fotoğrafı|.4 dizk k1 o;1.5 dizk k1 o|kupa
ka1|Eller başta|.3 head s bb;1.5 head s hu|miss
ka2|Yüzünü kapatma|.3 face s hd;1.4 face s hd|miss
ka3|Diz çöküp hayıflanma|.35 head kn bb;1.4 head kn hd|miss
ka4|Yere vurma|.3 pln kn bw;.2 thr kn bb;.15 pln kn bw;1 pln kn bw|miss
ka5|Havaya tekme|.25 bkw kb bb;.2 bkw kh bb;.9 hip s hd|miss
ka6|İnanamama|.3 shr s o;.6 head s shk;.7 shr s hu|miss
ka7|Gökyüzüne bakış|.4 hip s hu;1.4 hip s hu|miss
ka8|Formayı ısırma|.35 kis s hd;1.3 kis s sad|miss
ka9|Az kalsın|.3 pln s o;.8 clp s nod;.6 hip s hd|miss
ka10|Sırtüstü uzanma|.4 bkw lyb bck;1.5 head lyb su|miss
ka11|Dizlere tutunma|.35 catchl hs bw;1.4 catchl hs bw|miss
ka12|Kendine kızma|.2 thr s hd;.2 bad s hd;.2 thr s hd;.9 hip s sad|miss
ka13|Gülümseyip geçme|.4 shr s tl;.5 ptf s o;.7 n s shk|miss
ka14|Pas için teşekkür|.3 ov1 s o;.5 clpuo s o;.3 clpu s o;.5 pt s o|miss
yed1|Boyun bükme|.5 n s sad;1.6 n s sad|down
yed2|Eller belde|.4 hip w hd;1.6 hip w shk|down
yed3|Çömelme|.4 head sq hd;1.6 head sq hd|down
yed4|Birbirine kızma|.3 shr w fw;.4 ptf w fw;.5 shr w bb|down
yed5|Topu alıp ortaya koşma|.3 hold r1 fw;.2 hold r1! fw;.2 hold r1 fw|down
yed6|Alkışla toparlama|.2 clpo w fw;.16 clp w fw;.2 clpo w fw;.16 clp w fw;.4 pump w fw|down
yed7|Kafa sallama|.35 hip s shk;.35 hip s shk!;.35 hip s shk;.6 hip s hd|down
yed8|Yere oturma|.4 n sit fw;1.6 catchl sit sad|down
yed9|Kolları açma|.35 ww s hu;1.4 shr s shk|down
yed10|Direğe yaslanma|.4 ptf cx ltl;1.6 ptf cx ltl|down
yed11|Yüzüstü yatma|.4 pln kn bw;.4 prone ly pn;1.4 prone ly pn|down
yed12|Suyunu içme|.4 kis w bb;.9 kis w hu;.4 n s hd|down
kg1|Kaleci yere yumruk|.3 pln kn bw;.18 thr kn fw;.14 pln kn bw;.9 pln kn bw|gkdown
kg2|Kaleci eldiven çırpma|.25 clpo s hd;.2 clp s hd;.9 hip s hd|gkdown
kg3|Kaleci ağlara bakma|.4 hip s twl;1.3 hip s hd|gkdown
kg4|Kaleci savunmaya kızma|.3 shr w bb;.4 ptf w fw;.4 ptf! w fw;.5 shr w bb|gkdown
kg5|Kaleci oturup kalma|.4 bkw sit bb;1.6 catchl sit hd|gkdown
kg6|Kaleci topu vurma|.3 n kb bb;.18 ww kh bb;.8 hip s hd|gkdown
gv1|Kaleci kükreme|.25 roar hs fw;.4 pump w bb;.6 roar w bbb|save
gv2|Kaleci göğse vurma|.18 bad s bb;.18 fist s bb;.18 bad s bb;.6 fist w bb|save
gv3|Kaleci el çırpma|.18 clpo w fw;.14 clp w fw;.18 clpo w fw;.14 clp w fw;.4 pt w fw|save
gv4|Kaleci parmak sallama|.25 stp s o;.2 wav2 s tl;.2 stp s tl!;.5 n s shk|save
gv5|Kaleci sakin işareti|.35 pln s o;.35 catchl s o;.35 pln s o;.35 catchl s o|save
gv6|Kaleci göğe işaret|.35 sky s hu;1 sky s hu|save
is1|İtiraz|.25 shr w fw;.3 beg w bb;.3 shr w shk;.4 beg w shk!|angry
is2|Kart isteme|.25 card w bb;.25 wav2 w bb;.25 card w bb;.5 shr w o|angry
is3|Topa değdim|.3 hug w fw;.4 catchl hs fw;.5 hug w o|angry
is4|Hakeme koşma|.14 wav r1 ff;.14 wav r1! ff;.3 shr w fw|angry
is5|Ellerini birleştirme|.3 pry s fw;.3 pryu s bb;.3 pry s fw;.4 pryu s bb|angry
is6|Dudak okuma|.3 mic s twl;.8 mic s twl|angry
is7|Alaycı alkış|.25 clpo s o;.2 clp s o;.25 clpo s o;.2 clp s o;.5 clpo s bb|angry
is8|Sırt dönme|.35 ww s hu;.5 cuf s ht;.7 cuf s ht|angry
is9|Yemin etme|.3 bad s o;.4 ov1 s o;.6 bad s o|angry
is10|Alnına vurma|.25 sal s hd;.4 sal s shk;.6 hip s o|angry
ac1|Bilek tutma|.4 catchl sit bw;1.6 catchl sit bw|hurt
ac2|Yerde yuvarlanma|.4 hug lyb sd;.5 hug lyb pn;.5 hug lyb sd;.5 catchl lyb su|hurt
ac3|Diz tutma|.4 hug lyb su;1.6 hug bi su|hurt
ac4|Topallama|.3 hip1 st1 ltl;.3 hip1 fl ltl;.3 hip1 st1 ltl;.3 hip1 fl ltl|hurt
ac5|Yere vurup kıvranma|.3 prone ly pn;.2 thr ly pn;.2 prone ly pn;.2 thr ly pn;.8 prone ly pn|hurt
ac6|Kalkıp devam|.3 pln k1 ff;.3 stp s o;.5 clp s fw|hurt
ac7|Sağlık ekibi isteme|.4 wav sit bb;.4 wav2 sit bb;.4 wav sit bb|hurt
ac8|Baldır kasılması|.4 up ly su;1 catchl bi su;.4 up ly su|hurt
hk1|Hakem düdük|.25 kis s o;.7 kis s o;.3 ptf s o|ref
hk2|Hakem sarı kart|.35 coat s hd;.3 card s bb;1.1 card s bb|ref
hk3|Hakem kırmızı kart|.35 coat s hd;.25 card w bb;1.3 card w bb|ref
hk4|Hakem avantaj|.3 pln st1 fw;1 pln st1 fw|ref
hk5|Hakem penaltı|.25 kis r1 fw;.3 ptd st1 fw;1.2 ptd s fw|ref
hk6|Hakem devam|.3 catchl s o;.3 ww s o;.5 catchl s o|ref
hk7|Hakem sakin olun|.3 pln s o;.4 catchl s o;.3 pln s o;.4 catchl s o|ref
hk8|Hakem kulaklık|.3 ear s hd;1.4 ear s hd|ref
hk9|Hakem VAR ekranı|.3 bfly s o;.4 wdn s o;.4 bfly s o|ref
hk10|Hakem santra|.3 kis s o;.3 ptf s fw;.9 ptf s fw|ref
hk11|Hakem maç bitti|.3 kis s bb;.6 up s bb;.9 up s o|ref
hk12|Yan hakem ofsayt|.3 ov1 s o;.6 ov1 s o;.6 ptf s o|ref
td1|Hoca kollar bağlı|.5 xar s o;1.6 xar s lk|coach
td2|Hoca not alma|.4 coat s hd;1.4 coat s nod|coach
td3|Hoca bağırma|.3 mic! w bb;.6 beg w fw;.6 mic! w bb|coach
td4|Hoca yön gösterme|.3 ptf w lk;.5 ptf! w o;.5 ptf w twl|coach
td5|Hoca topla|.3 wup w o;.5 clp w fw;.3 wup w o;.5 clp w fw|coach
td6|Hoca yavaş işareti|.4 pln w o;.4 catchl w o|coach
td7|Hoca saate bakma|.4 watch s hd;.8 watch s hd;.5 ptf s o|coach
td8|Hoca gol sevinci|.2 pump2 hs fw;.3 fist jb o j.6;.3 pump w bb;.3 fist jb o j.6|coachgoal
td9|Hoca yumruk sıkma|.25 pump w bb;.3 pump2 hs fw;.8 pump w bb|coachgoal
td10|Hoca çizgi koşusu|.14 fist r1 ff;.14 fist r1! ff;.14 fist r1 ff;.4 vee w bb|coachgoal
td11|Hoca yardımcıya sarılma|.3 ww st1 o;1.2 hug w fw|coachgoal
td12|Hoca başını tutma|.35 head s bb;1.3 head s hu|coachsad
td13|Hoca şişe tekmesi|.25 bkw kb fw;.2 ww kf bb;.8 hip s shk|coachsad
td14|Hoca çömelme|.4 pry sq fw;1.6 pry sq hd|coachsad
td15|Hoca ceketini savurma|.25 swg w bb;.2 ww st1 ff;.3 shr s hd;.9 hip s shk|coachsad
td16|Hoca dizlerinin üstünde haykırma|.2 pump2 hs fw;.25 ww kn bb;1.2 roar kn bbb|coachgoal
td17|Hoca kollarını açıp itiraz|.25 shr w bb;.5 beg w fw;.25 shr! w bb;.5 beg st1 fw|coachitiraz
td18|Hoca dördüncü hakeme söylenme|.3 ptf w twl;.35 beg w fw;.3 ptf! w twl;.5 hip s shk|coachitiraz
td19|Hoca alkışlama|.2 clpo w fw;.16 clp w fw;.2 clpo w fw;.16 clp w fw;.2 clpo w o;.16 clp w fw|coachalk
td20|Hoca baş parmağını kaldırma|.3 thr s o;.8 ptd s nod;.3 n s o|coachalk
td21|Hoca kaçan gole dövünme|.14 up jb bb j.25;.2 head hs bb;.7 head kw bbb;.5 face w hd|coachkac
td22|Hoca ellerini ovuşturma|.2 clp s fw;.2 pry s fw;.2 clp s fw;.2 pry s fw;.4 mic s fw|coachsog
td23|Hoca arkasını dönüp eliyle yüzünü kapama|.3 face s twl;1 face s hd|coachkac
td24|Hoca parmaklarıyla diziliş gösterme|.3 cak s o;.4 wav s lk;.3 cak! s o;.4 stp s nod|coach
td25|Hoca ıslık çalma|.25 mic s o;.5 mic s ff;.4 ptf w fw|coach
td26|Hoca ileri çıkın işareti|.25 push w fw;.2 itm w ff;.25 push w fw;.2 itm w ff;.3 pt s o|coach
td27|Hoca sakin olun işareti|.35 pln s o;.35 catchl s o;.35 pln s o;.3 stp s nod|coach
td28|Hoca yumruğunu çizgiye sallama|.2 roar w ff;.3 fist w fw;.2 roar w ff;.5 fist! w bb|coachgoal
bk1|Çorap çekme|.4 catchl k1 bw;.8 catchl k1 bw;.3 n s o|idle
bk2|Saç düzeltme|.35 head s o;.5 head s tl;.3 n s o|idle
bk3|Omuz ısıtma|.3 ww s o;.3 up s o;.3 bkw s o|idle
bk4|Zıplayarak bekleme|.18 n hs o;.2 n jb o j.35|idle
bk5|Boyun esnetme|.4 hip s tl;.4 hip s tl!;.4 hip s nod|idle
bk6|Derin nefes|.6 wdn s hu;.7 n s hd|idle
bk7|El ovuşturma|.2 clp s fw;.2 pry s fw;.2 clp s fw;.2 pry s fw|idle
bk8|Arkadaşa işaret|.3 pt s twl;.5 ptf s twl;.3 n s o|idle
bk9|Kaptanlık bandı|.35 watch s hd;.7 watch s hd|idle
bk10|Dua edip başlama|.4 beg s hd;.6 face s hd;.4 fist s hu|idle
bk11|Bacak sallama|.25 n kf o;.25 n kb o;.25 n kf o|idle
bk12|Yerinde diz çekme|.25 hug hk o;.25 hug hk! o|idle
kz1|Maç sonu kucaklaşma|.3 ww st1 o;1.6 hug w fw|win
kz2|Maç sonu halka|.25 hug dn o;.25 hug hk o;.25 hug dn! o;.25 hug hk! o|win
kz3|Forma sallama|.2 lso w o;.2 ov1 w tl;.2 lso w o;.2 ov1 w tl!|win
kz4|Tribüne üçlü|.4 up s o;.25 clpu s o;.25 clpuo s o;.25 clpu s o;.25 clpuo s o;.25 clpu s o|win
kz5|Dizlere çöküp şükür|.4 beg kn hu;1.5 beg kn hu|win
kz6|Omuzda taşıma hali|.3 vee w hu;.4 vee w tl;.4 vee w tl!|win
kz7|Zıplayan takım|.18 up hs o;.24 up jb o j.6|win
kz8|Rakibi teselli|.3 hug s fw;.5 bad s nod;.5 clp s o|win
kp1|Yere çökme|.4 n kn hd;1.6 face kn hd|lose
kp2|Forma ile yüz silme|.4 face s hd;.8 face s nod;.5 hip s hd|lose
kp3|Çimde oturma|.4 catchl sitc sad;1.6 catchl sitc sad|lose
kp4|Tribünü alkışlama|.3 clpuo s o;.2 clpu s o;.3 clpuo s o;.2 clpu s o;.6 n s sad|lose
kp5|Yalnız yürüyüş|.35 cuf st1 sad;.35 cuf st1! sad|lose
kp6|Rakibi kutlama|.3 stp s o;.6 ptd s nod;.5 clp s o|lose
yo1|Elleri dizinde soluklanma|.45 dze dzt dzp;.7 dze dzt dzh;.7 dze dzt dzp;.7 dze dzt dzh;.4 hip s o|tired
yo2|Eller belde derin nefes|.45 hip w hu;.6 hip w o;.6 hip w hu;.6 hip w hd;.3 n s o|tired
yo3|Yüzünü formasıyla silme|.4 sil hs hd;.5 sil hs nod;.45 cek s hd;.4 hip s o|tired
yo4|Çömelip dinlenme|.5 catchl sq hd;1.1 catchl sq hd;.5 dze dzt dzp;.4 n s o|tired
yo5|Başını geriye atma|.45 head s hu;.9 head s hu;.4 hip s bb;.4 hip s hd|tired
sk1|Ayağını silkeleme|.3 hip fl o @aR40;.22 hip hk o @aR-25;.22 hip fl o @aR40;.22 hip hk o @aR-25;.3 hip s hd|limp
sk2|Baldırını sıkma|.45 catchl krk bw;.9 catchl krk bw;.5 dze dzt dzp;.35 n s o|limp
sk3|Kulübeye işaret|.35 wav w o;.4 wav2 w o;.35 wav w hd;.5 dze dzt dzh|limp
yerde|Yerde yatma|.9 catchl bi su;.9 face yam su;.9 flp yam su;.8 catchl bi su|yerde l0
gk1|Sarılma|.3 sarb st1 fw;.9 sarb w fw;.3 cak w hu;.6 clpo w o|grup
gk2|Arkadan sarılma|.25 up st1 fw;1 sarb hs kys;.5 fist w hu|grup
gk3|Beşlik çakma|.25 cak st1 o;.15 cak w bb;.3 cak! w o;.15 cak! w bb;.6 hug w fw|grup
gk4|Sırtına atlama|.2 up hs fw;.3 sarb jb fw j.7;.9 sarb jb fw j.55;.4 vee w hu|grup
gk5|Üstüne yığılma|.25 pln r1 ff;.3 pln ly pr2 j.5;1.6 prone ly pn;.5 itm kn bw|grup
gk6|Kafa kafaya|.35 sarb hs kys;1.2 sarb hs kys;.5 fist w hu|grup
gs1|Kollar açık koşu|.15 ww r1 fw;.15 ww r1! fw|l0 m8 goskos
gs2|Yumruk sallayarak koşu|.15 kosk r1 fw;.15 pump r1! hu|l0 m8 goskos
gs3|Parmağıyla göğü göstererek koşu|.15 gogs r1 hu;.15 gogs r1! hu|l0 m8 goskos
gs4|Armasını çekerek koşu|.15 cek r1 fw;.15 tkp r1! fw|l0 m8 goskos
gs5|Kollarını savurarak koşu|.15 wup r1 ltl;.15 wdn r1! ltl!|l0 m8 goskos
gs6|Bağırarak koşu|.15 roar r1 bb;.15 roar r1! bb|l0 m8 goskos
gi1|İlk sevinç: yumruk|.18 pump2 hs fw;.3 fist w bb|ilk
gi2|İlk sevinç: haykırma|.16 roar hs fw;.35 roar w bbb|ilk
gi3|İlk sevinç: eller başta|.2 head w bb;.3 head w hu|ilk
gi4|İlk sevinç: sıçrama|.14 catchl hs fw;.34 up jb bb j.6|ilk`;

// 6 kol, 6 bacak, 8 gövde, 20 zıplama, 21 baş yatırma, 22-25 ayak bileği (sol burun aşağı, sol dışa, sağ...), 26-29 el bileği (sol bükme, sol öne, sağ...), 30-31 kalçadan dışa dönüş
const CH = 32, D2R = Math.PI / 180;
// pozların bilek, el ve kalça karşılığı. Bacak: [sol burun, sol dışa, sağ burun, sağ dışa, sol kalça, sağ kalça], kol: [bükme, öne] ya da iki el ayrı
const AYAK = { kb: [-4, 10, 34, 4], kf: [-4, 12, 50, 4], kh: [18, 10, 44, 2], scp: [0, 8, -24, 4], side: [-2, 6, -10, 58, 0, 34], trv: [0, 12, 30, -34, 0, -24], heel: [0, 8, -22, 0], rab: [4, 6, 34, -20], tr: [0, 8, -14, 46, 0, 26], pa: [0, 8, -26, 16], bkO: [26, 0, 48, 0], bkO2: [46, 0, 20, 0], vol: [0, 14, 44, 12, 0, 20], scr: [8, 8, -22, 0], jb: [40, 0], star: [34, 6], r1: [-16, 2, 42, 4], uz: [-20, 2, 48, 4], st1: [-12, 6, 22, 6], lu: [-8, 4, 30, 4], tk: [34, 0], fl: [0, 8, 38, 0], hk: [0, 8, 14, 2], ly: [38, 4], lyb: [18, 4], sld: [-22, 4, 20, 20], ssp: [10, 16], spl: [30, 0], sq: [-14, 14], sit: [-16, 10], sitc: [10, 30], kn: [44, 2], kw: [44, 10], k1: [-4, 6, 42, 2], krk: [-6, 10, 42, 2], gk: [-10, 18], gkl: [-6, 10, 26, 20], hvl: [22, 0, 40, 0], hvs: [44, 0], w: [0, 12], wd: [0, 16], dn: [6, 24, 0, 8], out: [0, 26], bi: [20, 0, 6, 0], mw: [0, 6, 30, 4], bl: [0, 10, -12, 24], gns: [0, 16], cx: [0, 14], dzt: [-8, 12] };
const EL = { ww: [-22, 4], up: [-14, 0], vee: [-24, 4], wup: [-26, 6], wdn: [-14, 6], bk: [-38, 0], bkw: [-42, 0], flex: [56, 0], flex1: [8, 6, 56, 0], fist: [8, 6, 18, 0], sky: [-8, 0], stp: [8, 6, -74, 0], wav: [8, 6, -30, 24], wav2: [8, 6, 26, -20], catch: [-34, 18], catchl: [-20, 20], hold: [34, 24], tas: [30, 22], koya: [18, 14], pln: [-52, 0], push: [-72, 0], itm: [-80, 0], head: [30, 0], face: [26, 0], hip: [-46, 0], hip1: [8, 6, -46, 0], clp: [-12, 16], clpo: [-26, 16], clpu: [-10, 10], swg: [-30, 0, 18, 10], thrw: [-36, 0], thrw2: [34, 0], sup: [-64, 0], prone: [-20, 0], dze: [-34, 0], sil: [34, 0], brj: [24, 0], gkr: [-34, 14], gkw: [-36, 14], roar: [44, 0], beg: [-50, 0], bfly: [44, 0], egy: [-70, 0, -70, 0], shr: [-46, 0], hva: [-20, 0], den: [-34, 0, 20, 0], bab: [30, 0], sal: [8, 6, 0, 10], dab: [-10, 0, 26, 0], tmp: [8, 6, 10, 0], ibk: [8, 6, -30, 0], yrk: [-76, 0, -30, 0], cak: [8, 6, -28, 0], sarb: [30, 0], n: [10, 8] };
const full6 = a => (a.length === 3 ? [...a, ...a] : a), mir6 = a => [a[3], a[4], a[5], a[0], a[1], a[2]], mirB = a => a.map((v, i) => ([1, 2, 4, 5, 7, 8].includes(i) ? -v : v));
const yay = (a, n) => (!a ? [] : a.length === n ? a : n === 4 ? [...a, ...a] : a.length === 2 ? [...a, ...a, 0, 0] : [...a, 0, 0]), KOD = { aL: 22, yL: 23, aR: 24, yR: 25, wL: 26, vL: 27, wR: 28, vR: 29, kL: 30, kR: 31, hx: 18, hy: 19, hr: 21 }, TEKME = ['kb', 'kf', 'kh', 'side', 'trv', 'scp', 'vol', 'tr', 'pa', 'rab'];
ARM.bow2 = [-90, 14, 0, -70, 40, 90]; ARM.zen2 = ARM.zen;
const ZERO = new Float32Array(CH); for (let i = 0; i < 6; i++) { ZERO[i] = full6(ARM.n)[i] * D2R; ZERO[6 + i] = full6(LEG.s)[i] * D2R; } ZERO[23] = ZERO[25] = .14; ZERO[26] = ZERO[28] = .17; ZERO[27] = ZERO[29] = .14;
const CLIP = {};
// her karede, her kanalın hızı: komşu iki aralığın harmonik ortalaması. Eklemler karelerde durup kalkmaz, akar
function egim(o) {
  const K = o.K, n = K.length; for (let i = 0; i < n; i++) { const m = K[i].m = new Float32Array(CH), a = i ? K[i - 1] : o.loop === 0 ? K[n - 1] : null, b = i < n - 1 ? K[i + 1] : o.loop === 0 ? K[0] : null; if (!b) continue; const A = a ? a.v : ZERO, h0 = K[i].t - (i ? K[i - 1].t : 0), h1 = i < n - 1 ? K[i + 1].t - K[i].t : K[0].t; for (let c = 0; c < CH; c++) { let p = K[i].v[c] - A[c], q = b.v[c] - K[i].v[c]; if (c > 11 && c < 15) { const w = 2 * Math.PI; if (!i && a) p -= Math.round(p / w) * w; if (i === n - 1) q -= Math.round(q / w) * w; } const d0 = p / h0, d1 = q / h1; m[c] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); } }
}
function parseClips(src, kind) {
  const ids = [];
  for (const line of src.split('\n')) {
    const [id, name, fr, opt = ''] = line.split('|'); let a = full6(ARM.n), l = full6(LEG.s), b = BOD.o, T = 0, an = yay(0, 6), el = yay(EL.n, 4); const K = [], off = [0, 0, 0];
    for (const f of fr.split(';')) {
      let j = 0, d = .3, bk = ''; const ek = []; for (const tk of f.trim().split(' ')) {
        const m = tk.endsWith('!'), k = m ? tk.slice(0, -1) : tk; if (tk[0] === '@') ek.push(tk); else if (/^[\d.]/.test(tk)) d = +tk; else if (/^j[\d.]/.test(tk)) j = +tk.slice(1);
        else if (ARM[k]) { a = m ? mir6(full6(ARM[k])) : full6(ARM[k]); const e = yay(EL[k] || EL.n, 4); el = m ? [e[2], e[3], e[0], e[1]] : e; } else if (LEG[k]) { l = m ? mir6(full6(LEG[k])) : full6(LEG[k]); const e = yay(AYAK[k], 6); an = m ? [e[2], e[3], e[0], e[1], e[5], e[4]] : e; bk = k; } else if (BOD[k]) b = m ? mirB(BOD[k]) : BOD[k]; else throw new Error('poz yok: ' + id + ' ' + tk);
      }
      const v = new Float32Array(CH); for (let i = 0; i < 6; i++) { v[i] = a[i] * D2R; v[6 + i] = l[i] * D2R; } for (let i = 0; i < 8; i++) v[12 + i] = (b[i] || 0) * D2R; for (let i = 0; i < 4; i++) { v[22 + i] = (an[i] || 0) * D2R; v[26 + i] = (el[i] || 0) * D2R; } v[30] = (an[4] || 0) * D2R; v[31] = (an[5] || 0) * D2R;
      // baş gövdeden ayrı çalışır: gövde yatınca dik kalmaya, dönünce hedefe bakmaya çalışır; vuruşta göz topta
      if (Math.abs(b[1] || 0) < 45 && Math.abs(b[2] || 0) < 95) { v[21] = clamp(-((b[1] || 0) + (b[5] || 0)) * .55 + (b[8] || 0), -26, 26) * D2R; v[19] += clamp(-((b[2] || 0) + (b[4] || 0)) * .32, -22, 22) * D2R; } if (kind === 'hareket' && TEKME.includes(bk) && Math.abs(b[0] || 0) < 45) v[18] += 13 * D2R; for (const q of ek) { const m = q.match(/^@(\w\w)(-?\d+)$/); v[KOD[m[1]]] += +m[2] * D2R; }
      // tam turlar birikir ki karakter geri dönmesin
      for (let i = 0; i < 3; i++) { const t = b[i] || 0; v[12 + i] += off[i]; if (Math.abs(t) >= 360) off[i] += t * D2R; }
      if (Math.abs(b[0]) >= 360 || Math.abs(b[1]) >= 360 || Math.abs(b[2]) >= 360) b = BOD.o; v[20] = j; T += d; K.push({ t: T, v, m: null });
    }
    const o = { id, name, kind, K, T, tag: '', loop: -1, mv: 0, fx: '', up: 0, ust: 0 }; for (const w of opt.split(' ')) if (/^l\d+$/.test(w)) o.loop = +w.slice(1); else if (/^m-?[\d.]+$/.test(w)) o.mv = +w.slice(1); else if (w === 'u') o.up = 1; else if (w === 'b') o.ust = 1; else if (/^f(grass|fire|heart|zzz|flash|note|smoke|money|snow)$/.test(w)) o.fx = w.slice(1); else o.tag = w;
    if (kind === 'tepki' && ['idle', 'win'].includes(o.tag) && /kz2|kz3|kz6|kz7|bk4|bk12/.test(id)) o.loop = 0; egim(o);
    CLIP[kind[0] + ':' + id] = o; ids.push(kind[0] + ':' + id);
  } return ids;
}
const ANIMS = { s: parseClips(SEVINC, 'sevinc'), h: parseClips(HAREKET, 'hareket'), t: parseClips(TEPKI, 'tepki') };
const tagged = tag => ANIMS.t.filter(i => CLIP[i].tag === tag);
const pickR = tag => pick(tagged(tag));
// klibi t anında out'a yazar
function sample(c, t, out) {
  const K = c.K; let n = K.length;
  if (c.loop >= 0) { const s = c.loop ? K[c.loop - 1].t : 0, D = c.T - s; if (t > s) { t = s + (t - s) % D; } if (t < K[0].t && c.loop === 0) return akis(K[n - 1], K[0], t / K[0].t, K[0].t, out, 1); }
  if (t >= c.T) { out.set(K[n - 1].v); return out; } let i = 0; while (K[i].t < t) i++;
  const a = i ? K[i - 1] : null, b = K[i], t0 = a ? a.t : 0; return akis(a || BAS, b, (t - t0) / (b.t - t0), b.t - t0, out);
}
const BAS = { v: ZERO, m: new Float32Array(CH) };
// iki kare arasında Hermite eğrisi
function akis(a, b, u, h, out, wrap) { const u2 = u * u, u3 = u2 * u, c0 = 2 * u3 - 3 * u2 + 1, c1 = (u3 - 2 * u2 + u) * h, c2 = 3 * u2 - 2 * u3, c3 = (u3 - u2) * h, A = a.v, B = b.v, M = a.m, N = b.m; for (let i = 0; i < CH; i++) { let p = A[i]; const q = B[i]; if (wrap && i > 11 && i < 15) p -= Math.round((p - q) / (2 * Math.PI)) * 2 * Math.PI; out[i] = c0 * p + c1 * M[i] + c2 * q + c3 * N[i]; } return out; }
const sm = x => x * x * (3 - 2 * x);
function mix(a, b, u, out, wrap) { for (let i = 0; i < CH; i++) { let p = a[i], q = b[i]; if (wrap && i > 11 && i < 15) { const w = 2 * Math.PI; p -= Math.round((p - q) / w) * w; } out[i] = p + (q - p) * u; } return out; }
