// Kulüp armaları. Hepsi bu oyun için sıfırdan çizildi: gerçek armaların kopyası ya da değiştirilmiş hâli değildir.
// Her kulüp kendi renklerini, lakabından ya da adından gelen bir simgeyi, kısaltmasını ve kuruluş yılını taşır.

// Simge katmanları: F ana renk, C zemin rengi (oyuk), A üçüncü renk, S ana renk çizgi, X zemin renginde çizgi, B üçüncü renk çizgi.
// * katmanı x=24 ekseninde aynalar; harften sonraki sayı çizgi kalınlığıdır.
const SIMGE = {
  aslan: 'F*M24.3 3L20 7 14 5l-1 6-6 1 2 6-5 4 4 4-3 6 6 2v6h6l2 5 5.3-2z|X*1.5 M24 12c-7 0-10 4-10 10 0 7 4 14 10 16|C*M15.500 20.500l5.500 2-1.500 2.200-4-1.200z|C*M24.300 28h-4.300l2 4h2.300z|X*1.3 M24 32v3l-4 1.500',
  kaplan: 'F*M24.3 8c-4 0-7 .800-9 2L9 5 7 14c-2 4-3 8-2 13 2 7 7 12 12 15l7.300 2z|C*M24.300 9v9l-2.300-7zM13 12l6 6-7-2.500zM6 20l7 2-7.500 2zM6.500 30l7.500-1-5.500 5z|C*M14 24l6 2-1 2.500-4-1z|C*M24.300 31h-4l2.500 4h1.500z|X*1.3 M24 34v3l-4 2',
  kurt: 'F*M24.3 12l-6-2L10 3 9 16 4 26l7 2 2 7 6 3 5.300 8z|C*M12 23l8 3-2 2-5-1z|C*M24.300 37h-3.300l2 4h1.300z|X*1.4 M12.500 9.500l.500 7|X*1.2 M19.500 29l2 7',
  tilki: 'F*M24.3 14l-6-1L6 3l1 16-4 9 11 5 10.300 13z|C*M6 28l9-2 5.500 10-6-4z|C*M12 21.500l7 3-2 2-4-1.500z|C*M24.300 39h-3l2 4h1z|X*1.3 M9.500 9l1.500 7',
  ayi: 'F*M24.3 9c-3 0-6 .500-8 2-2-4.500-10-3-10 3 0 3 2 5 3 5-2 4-3 8-2 12 2 8 9 12 17 12z|C*M10.500 11.500a2.600 2.600 0 1 0 .1 0z|C*M16.500 21.500a2.100 2.100 0 1 0 .1 0z|X*1.5 M24 27c-5 0-8 3-8 7s3 6 8 6|C*M24.300 29.500h-4c0 3 2 4.500 4 4.500z',
  boga: 'F*M24.3 14h-7C13 14 7 12 5 3c-5 8-1 17 7 18l-7 3 7 3c1 8 5 17 12.300 18z|C*M14 24l6 2.500-1.500 2-4.500-1.500z|C*M19.500 36a1.800 1.800 0 1 0 .1 0z|X*1.4 M24 33c-4 0-7 1-9 3',
  koc: 'F*M24.3 9c-5 0-7.300 3-7.300 8l2 17 5 11h.3z|S*4 M18 11C8 5 3 15 5 24s11 9 12 2-6-7-7-2|C*M18.500 21l4 2-1 2-3-1z|C*M24.300 37h-2.300l1.300 3h1z',
  fil: 'F*M17 8C8 3 2 10 3 20s8 14 13 13z|F*M24.3 5c-4 0-6.300 3-6.300 8l1 15c1 6 1.500 11 1.500 16h3.800z|C*M20.500 16a1.500 1.500 0 1 0 .1 0z|A*M18 30c-4 3-6 8-4 13 1-4 3-7 5.500-8z|X*1.200 M21 33l3 .600M21.200 37l2.800.600',
  at: 'F34 45c2-14-1-25-8-33l-1-9-5 6C13 12 9 20 5 28c-1 3 1 6 4 6l7-4c4 0 6-2 8-4 0 8-5 12-6 19z|A28 7c11 6 18 21 15 38h-6c2-14 0-26-9.500-34z|C17.500 16.500a1.600 1.600 0 1 0 .1 0z|C8.500 28a1.100 1.100 0 1 0 .1 0z',
  zebra: 'F34 45c2-14-1-25-8-33l-1-9-5 6C13 12 9 20 5 28c-1 3 1 6 4 6l7-4c4 0 6-2 8-4 0 8-5 12-6 19z|F28 7c11 6 18 21 15 38h-6c2-14 0-26-9.500-34z|C17.500 16.500a1.600 1.600 0 1 0 .1 0z|C5 28c-1 3 1 6 4 6l2.500-1.500-3-8.500z|X2.2 M23 12l-4 8M28 17l-7 4M31 24l-8 2M33 31l-9 1M34 38l-11 1M36 14l-4 4M40 23l-5 3M42 32l-6 2M43 39l-6 1',
  geyik: 'F*M24.3 21c-4 0-5 1-6 2l-9-2 6 6c0 7 4 14 9 18z|S*2.600 M20.500 21C14 18 12 12 13 3M12.500 12L6 7M15.500 17L6 17|C*M17.500 28l4 1.800-1 1.800-3-1z|C*M24.300 39h-2.300l1.300 3h1z',
  keci: 'F*M24.3 14c-5 0-6.300 3-6.300 6l-10-1 8 7 2 11 6 9h.3z|S*4 M20.500 14C19 7 13 3 8 5|C*M19 24l4 1.800-1 1.800-3-1z|C*M24.300 34h-2.300l1.300 3h1z',
  domuz: 'F*M24.3 8c-4 0-6 1-8 3L8 5l1 10c-4 5-4 12 0 17l8 8 7.300 3z|C*M13 20l6 2-1 2.200-4.500-.700z|X*1.5 M24 29c-4 0-6 2-6 5s3 5 6 5|C*M21.500 32.500a1.300 1.500 0 1 0 .1 0z|A*M15.500 36c-5 0-7-4-6-9 2 3 5 4 8 5z',
  gergedan: 'F2 21l6 4 4-10c1 4 2 6 5 7 4-4 8-5 12-5l2-8 4 7c8 3 12 13 11 28H21c2-6-1-9-6-9-6 1-10-2-12-10z|C15.500 25.500a1.500 1.500 0 1 0 .1 0z|X1.5 M29 21c4 2 6 6 6 11M6 30l5 1',
  deve: 'F3 13c3-4 8-3 9 1l2 10c2-6 4-11 8-11s5 5 7 7c3-6 8-5 10 1 4 7 5 14 5 23h-3.500L38 31l-4 2-1 11h-3.500V34H21l-1 10h-3.500L15 31C9 30 7 24 7 18l-4-1z|C7.500 13.500a1.100 1.100 0 1 0 .1 0z',
  kanguru: 'F31 3l2 5 6 3-1 3-6 1c0 4 2 7 5 10 4 6 3 12 0 16l5 3H29l2-5c-6 0-9-2-11-5-3 7-8 10-17 11 7-4 9-9 11-15 2-7 8-10 12-15 1-3 2-5 2-7l1-5z|X1.6 M31 21l-5 4 3 3M31 39c-3-4-3-8 0-11',
  kedi: 'F*M24.3 11c-4 0-7 0-9 1L8 3 7 17c-2 5-2 10 0 14 3 8 9 12 17.300 13z|C*M10 22l10 3.500-3 3.500c-4 0-6-3-7-7z|C*M24.300 32h-3.300l2 3h1.300z|X*1.2 M24 35v2l-4 2M12 34l-9-1M12 37l-8 3',
  jaguar: 'F*M24.3 10c-4 0-7 .500-9 2-2-5-9-5-9 1 0 3 1 5 2 6-3 5-3 10-1 14 3 7 9 10 17 11z|C*M12 23l8 3-2.500 2.500-4-1z|C*M24.300 32h-4l2.500 3.500h1.500z|X*1.3 M24 35v2.500l-4 1.500|C*M17 15a1.400 1.400 0 1 0 .1 0zM22 17a1.200 1.200 0 1 0 .1 0zM11 29a1.400 1.400 0 1 0 .1 0zM13 34a1.300 1.300 0 1 0 .1 0z',
  kopek: 'F*M24.3 8c-6 0-9 1-11 4-5-1-9 2-10 8l5 7 3-2c0 9 5 17 13 19z|C*M16 20a2 2 0 1 0 .1 0z|X*1.5 M24 25c-5 0-8 3-8 8s4 7 8 7|C*M24.300 26h-4.300c0 3 2 5 4.300 5z',
  tavsan: 'F*M24.3 21h-2C22 12 19 3 14 3s-3 12 3 20c-5 4-6 9-5 13 2 6 6 9 12.300 9z|C*M17 29a1.900 1.900 0 1 0 .1 0z|C*M24.300 34h-2.300l1.300 2.500h1z|X*1.4 M16 7c1 4 2 7 4 11',
  yarasa: 'F*M24.3 14l-2-5-3 6c0 2-2 3-4 2C14 12 10 9 2 9c3 6 4 13 3 21 4-3 7-2 9 3 4-1 7 1 10.300 7z|C*M21.500 15.500a1 1 0 1 0 .1 0z|X*1.4 M15 18l-1 13M13 16L6 27',
  kartal: 'F*M24.3 17h-4C15 9 9 6 2 6c0 4 1 6 3 8H2c1 4 3 6 6 7l-3 1c2 4 5 5 9 5l-2 3c3 1 5 0 8-1l-3 9 4-2 3 8h.3z|F21 19V11c0-5 6-7 9-3l5 3-6 1-2 8z|C25.500 8.500a1.200 1.200 0 1 0 .1 0z',
  ciftkartal: 'F*M24.3 19h-4C15 10 9 7 2 7c0 4 1 6 3 8H2c1 4 3 6 6 7l-3 1c2 4 5 5 9 5l-2 3c3 1 5 0 8-1l-3 9 4-2 3 8h.3z|F*M24.3 21V13c-1-6-7-7-9-3l-5 3 6 1 3 6z|C*M18.500 9.800a1.100 1.100 0 1 0 .1 0z|A*M24.300 2l-4 4 4 1.500z',
  sahin: 'F40 45c3-10 1-21-3-28C32 7 22 3 13 7c-5 2-8 8-8 17 2-3 5-4 9-3 0 3-1 5-1 7 6-1 9 2 9 6l-4 11z|A13 7c-5 2-8 8-8 17 2-3 5-4 9-3l1-7z|C17 13l8 1.500-4 3z|X1.700 M28 27l4 15M34 23l3 15M23 27l3 8',
  baykus: 'F*M24.3 8C20 8 16 7 11 3c-1 6-4 9-4 17 0 13 8 22 17.300 25z|C*M17 13a6 6 0 1 0 .1 0z|F*M17 16.300a2.700 2.700 0 1 0 .1 0z|A*M24.300 20l-3 2.500 3 5.500z|X*1.6 M24 34l-6-3.500M24 40l-6-4M10 27l3 6',
  horoz: 'F12 14c3-4 9-3 10 1 1 6 6 8 12 6 0-7 3-14 10-16-3 3-2 5-1 8 3 11-3 21-12 23l1 8h-3l-3-7h-2l1 7h-3l-3-8C12 33 9 26 11 19l-6-1z|A11 13c-2-3 0-7 3-6 0-4 5-4 6-1 3-1 5 3 2 7-3-3-7-3-11 0z|A9 19c-1 3 0 6 2 6s2-3 1.500-5.500z|C16 15a1.300 1.300 0 1 0 .1 0z|X1.700 M22 27c3 4 8 4 12 0',
  kus: 'F7 16c0-8 9-12 15-7 4 3 5 7 8 10l15 14-8 0 5 8-14-7c-10 4-19-3-18-14l-8-3z|C15 12.500a1.300 1.300 0 1 0 .1 0z|X1.800 M18 21c1 8 8 10 15 9|S1.800 M20 34l-1 9M25 34l1 9M15 43h7M23 43h7|A9.500 14L1 17.500 9.500 19z',
  marti: 'F24 30C20 20 12 14 1 14c9-6 19-5 24 4C29 9 37 5 47 6c-8 4-12 10-13 17 0 8-4 13-10 19l-9 2 4-6-9-1c6-1 11-3 14-7z|C36 12.500l4-3-2 5z|X1.4 M25 19c2 4 3 7 3 11',
  kirlangic: 'F24 24C18 14 11 9 1 8c5 7 10 12 16 16-5 1-9 3-13 7 7-2 12-2 16 0l-5 14 10-11 13 4-9-10c8-5 14-12 17-21-9 2-17 8-22 17z',
  kugu: 'F11 9c-2-7 9-9 12-2 3 8-4 11-4 17 6-8 16-9 27-5-2 3-4 5-6 5l4 1c-2 3-4 5-7 5l3 1c-6 11-27 13-32 2C6 22 19 17 17 10z|A12 6L4 10.500l8 2z|X1.700 M20 32c5 2 12 0 16-6',
  leylek: 'F13 8c1-6 9-6 10 0 1 5-3 9-2 14 6-2 13 0 24 9-10 1-13 4-20 4-8 0-13-5-10-14 2-5 1-8-2-11z|A13.500 5L2 13l12-2z|S1.900 M25 34l-1 11M29 34l1 11M20 45h7M27 45h7|C17.500 7a1.100 1.100 0 1 0 .1 0z',
  yunus: 'F2 29c4-1 6-3 8-6C15 14 23 11 30 13l5-8c2 3 3 6 1 10 7 5 9 13 8 21l3 6c-5 0-8-2-9-4-4 2-7 2-10 1 4-1 7-3 8-5-1-8-6-12-14-11l-4 9c-2-3-3-6-2-8-5 2-9 5-14 5z|C12.500 23.500a1.200 1.200 0 1 0 .1 0z',
  kopekbaligi: 'F1 28c8-8 16-11 23-11l8-12c2 5 2 9 1 12 4 2 7 4 9 7l5-8c0 6 0 12-1 17l-5-6c-6 5-12 6-18 5l-6 8c-1-4-1-6 0-9-6-1-12-2-16-3z|C9 23.500a1.200 1.200 0 1 0 .1 0z|C5 28.500l9 .500-8 1z|X1.4 M19 21c1 3 1 5 0 8M22.500 21c1 3 1 5 0 8',
  balik: 'F2 24c8-13 22-15 31-4l12-10c-3 9-3 19 0 28L33 28C24 39 10 37 2 24z|C10.500 20a1.600 1.600 0 1 0 .1 0z|X1.6 M16 15c4 6 4 12 0 18M23 18c3 4 3 8 0 12',
  denizati: 'F12 9c4-7 15-6 16 2 9 3 11 13 5 20-4 5-8 5-8 9 0 3 4 3 4 0l3 1c0 6-10 7-10 0 0-6 4-8 4-14 0-4-5-5-7-10-1-3 0-5-2-6l-10 1v-3z|C18.500 8.500a1.300 1.300 0 1 0 .1 0z|X1.5 M27 17l7 1M28 22l7 1M27 27l5 3|A20 4l3-4 2 4z',
  yilan: 'S6 M31 8C22 3 11 6 13 14s22 5 21 15-16 12-25 6|F28 5c4-5 13-4 14 1s-6 8-13 5z|C36 5.500a1.200 1.200 0 1 0 .1 0z|B1.500 M41 8l5 2-2 3M46 10l1-3',
  timsah: 'F2 20l22-4c2-6 9-6 11-1l11 5v15H27L4 34l-2-5 25-1-25-3z|C30.500 16a1.600 1.600 0 1 0 .1 0z|A7 25.600l2 4 2-4zM13 26l2 4 2-4zM19 26.500l2 4 2-4z|X1.5 M34 24l9 1M33 30h11|C5 21a1 1 0 1 0 .1 0z',
  kaplumbaga: 'F*M24.3 2c-4 0-5 3-5 5l1 5h4z|F*M15 16L7 9c-4 3-3 9 4 12zM13 33l-7 5c1 5 6 5 10 0z|F*M24.3 12c-8 0-13 6-13 14s5 14 13 14z|X*1.700 M24 18l-6 4v8l6 4M18 22l-6-2M18 30l-5 3M24 34v6M24 12v6',
  yengec: 'F*M24.3 20c-9 0-14 4-14 9s6 10 14 10z|S*2.600 M13 34l-9 3M15 37l-7 7M12 29L4 28|F*M9 24C0 18 2 7 10 4c-1 4-1 6 0 8l5-4c2 7 0 13-4 16z|C*M20 24.500a1.500 1.500 0 1 0 .1 0z|X*1.4 M24 34h-5',
  akrep: 'S4 M24 28V19c0-4 3-4 6-4 5 0 8-3 7-8s-9-6-12-2|F24 3l-7 3 7 4z|F24 25c-6 0-8 4-8 9s4 11 8 11 8-6 8-11-2-9-8-9z|S*2.600 M18 41C8 43 4 38 6 30|F*M6 31c-5-2-5-8-1-10l1 5 4-3c1 4-1 7-4 8z|S*1.900 M17 33l-6-1M17 29l-5-4|X1.500 M18 32h12M18 37h12',
  orumcek: 'F*M24.3 20c-7 0-9 5-9 11s4 12 9 12z|F*M24.3 11c-3 0-5 2-5 5s2 5 5 5z|S*2.200 M19 17L10 13 5 4M17 22L6 20 1 13M16 29L6 31 2 40M17 35l-7 4-1 7|A*M24.300 26l-4 3 2 3-2 3 4 3z',
  ari: 'F*M24.3 14c-6 0-9 5-9 12s4 15 9 20z|A*M16 19C8 7 0 11 1 18s9 10 14 7z|C*M24.300 21h-9v3.500h9zM24.300 29h-8.500l1.200 3.500h7.300z|F*M24.3 6c-4 0-5.300 3-5.300 5s2 4 5.300 4z|S*1.700 M21.500 7L17 1',
  kelebek: 'F*M23 20C18 7 6 2 2 7c-3 6 3 16 11 17-7 3-9 11-5 17 6 4 13-3 15-12z|F*M24.3 14h-1.800v28l1.800 3z|S*1.500 M23 14l-5-9|C*M9 12a3 3 0 1 0 .1 0z|C*M13 31a2.500 2.500 0 1 0 .1 0z',
  ejderha: 'F45 46C46 30 42 17 33 11l6-9-12 6-8-1 3 4C14 14 7 19 2 27l4 6 8-2-6 4 5 4c6-4 11-5 13-2 2 2 0 5-2 9z|A35 13l10-1-6 6 8 3-6 4 6 6-5 1c-1-8-3-14-7-19z|C19 18l6-1-3 4z|C6.500 26.500a1 1 0 1 0 .1 0z|X1.500 M16 30c5-2 10-2 13 1',
  anka: 'F*M24.3 15c-3 0-4 2-4 4C12 17 7 11 7 3 2 11 2 21 9 27l-6-1c2 6 8 9 13 8l-4 12 8-6 4.300 7z|A*M24.300 3c-3 3-4 6-3 10h3z|A*M24.300 34c-3 3-4 7-2 11l2 3z|C*M22 18.500a1 1 0 1 0 .1 0z',
  kanat: 'F*M22 38C10 38 3 30 2 13c6 5 12 7 20 7z|X*1.800 M4 20c5 4 10 6 18 6M7 28c4 3 9 4 15 4|A24 8a5 5 0 1 0 .1 0z|F22 20h4v24h-4z',
  tac: 'F*M24.300 6h-1l-7 15L4 12l4 23h16.300z|F*M24.300 38H8v5h16.300z|F*M4 6.500a3 3 0 1 0 .1 0z|F24 2.500a3 3 0 1 0 .1 0z|C24 24l3.500 4-3.500 4-3.500-4z|C*M13 26a1.900 1.900 0 1 0 .1 0z',
  kale: 'F*M24.3 4H20v4h-3V4h-4v12h3v7h-4v-4H8v4H7v-4H3v26h16V35c0-4 2-6 5.300-6z|C*M24.300 13h-2.300v7h2.300zM10 28h3v6h-3z|X*1.300 M17 20h7',
  kule: 'F*M24.3 2l-7 7v5h2l-5 31h10zM10 45h5|C*M24.300 9h-3.300v5h3.300z|C*M24.300 19h-5.800l-.800 5h6.600zM24.300 30h-7.600l-.900 5.500h8.500z|A*M15 8L3 4v10l12-2z',
  kopru: 'F*M10 8h4.500v32H10z|F2 30h44v4.500H2z|S*2 M24 26C18 26 14 20 12 10 10 18 7 24 2 27M18 24v7M7 25v6M24 26v5|F*M8 38h8v5H8z',
  capa: 'S3 M24 4.500a4 4 0 1 0 .1 0z|F22 12h4.200v32H22z|F13 16h22v4.200H13z|S*4 M24 42C14 42 8 36 7 28|F*M1.500 31L6 20l7.500 9z',
  gemi: 'F22 4v24H5C12 22 18 14 22 4zM26 7c8 6 13 13 15 21H26z|F2 31h44l-7 11H9z|A22.500 2h3v28h-3z|X1.500 M8 36h32',
  dalga: 'S4.600 M1 13c7-8 11-8 16 0s10 8 15 0 9-8 15-1|S4.600 M1 25c7-8 11-8 16 0s10 8 15 0 9-8 15-1|S4.600 M1 37c7-8 11-8 16 0s10 8 15 0 9-8 15-1',
  cekic: 'S*4 M38 45L15 13|F*M4 15L17 4l6 7-13 11z',
  kazma: 'S*4 M39 45L14 14|S*4.600 M4 24C5 13 12 6 24 5',
  kilic: 'S*3.600 M41 4L15 35|S*3.200 M8 28l12 11|S*4.400 M13 37L6 45',
  balta: 'S*3.600 M39 45L13 9|F*M10 3c9 0 14 5 15 13-4-3-7-3-10-1l-3-2c0 3 0 5-3 8C1 17 2 8 10 3z',
  top: 'F2 14l30 1c6 1 7 9 1 11L5 27z|F29 30l17 9-2 4-19-8z|C24 22a10 10 0 1 0 .1 0z|S3 M24 24a8 8 0 1 0 .1 0z|S2.200 M24 24v16M16 32h16|A40 14a4 4 0 1 0 .1 0z',
  yildiz: 'F24 2l6.500 14.500L46 18 34.500 28.500 38 44 24 36 10 44l3.500-15.500L2 18l15.500-1.500z',
  ay: 'F31 4C18 1 5 10 5 24s13 23 26 20C22 41 16 33 16 24S22 7 31 4z|A34 16l2.500 5.500 6 .500-4.500 4 1.500 6-5.500-3-5.500 3 1.500-6-4.500-4 6-.500z',
  gunes: 'F24 14a10 10 0 1 0 .1 0z|F*M24.3 1l-3 9h3zM11 5l3 9 5-3zM3 16l6 7 3-6zM1 27l9 1v-5zM5 40l8-5-3-5zM17 46l3-8-6-2z|F24 47l3-9h-6z',
  simsek: 'F29 1L7 27h13l-5 20 26-28H27z',
  alev: 'F25 1c2 10 15 15 15 29 0 10-7 17-16 17S8 39 8 31c0-7 3-10 7-14 0 3 1 5 3 7 0-9 1-15 7-23z|C24 27c1 5 7 7 7 13 0 4-3 6-7 6s-7-2-7-6c0-5 5-7 7-13z',
  dag: 'F1 42L18 8l9 15 5-8 15 27z|C18 13.500l-6.500 12.500 4.500-2 2.500 4 3-4.500 3 2z',
  yanardag: 'F2 44l15-25h14l15 25z|A17 19h14l3 5c-1 5-4 4-5 1-1 7-5 6-5 0-1 5-4 5-5 0-1 3-4 3-5 0z|F19 15a5 5 0 0 1 1-8 6 6 0 0 1 11-1 5 5 0 0 1-1 9z',
  cam: 'F*M24.3 1L13 15h5L9 27h6L4 39h17v8h3.300z',
  mese: 'F24 2c5 0 8 3 8 6 5 0 8 4 7 8 5 1 7 6 4 10-2 4-7 5-11 3-1 3-3 4-5 4v9l5 4H16l5-4v-9c-2 0-4-1-5-4-4 2-9 1-11-3-3-4-1-9 4-10-1-4 2-8 7-8 0-3 3-6 8-6z|X1.500 M24 33V20M24 27l-6-5M24 24l6-6',
  palmiye: 'S4 M25 18c-3 9-3 18-2 27|F24 18C19 8 9 6 3 13c7-1 12 1 17 6-8-1-13 4-13 13 4-6 9-9 17-12zM25 18C29 7 39 5 45 11c-7 0-12 2-16 7 8-1 13 4 14 12-5-6-10-8-18-10zM24 17c-2-7 0-12 5-15 1 5 0 10-3 15z|F14 43h20v3H14z',
  bugday: 'S2.400 M24 16v31|F*M24.3 1c-3 4-4 8-0 14zM22 22c-6 0-9-4-9-10 5 1 8 4 9 10zM22 31c-6 0-9-4-9-10 5 1 8 4 9 10zM22 40c-6 0-9-4-9-10 5 1 8 4 9 10z',
  uzum: 'F*M19 16a4.400 4.400 0 1 0 .1 0zM14.500 23.500a4.400 4.400 0 1 0 .1 0zM19.500 31a4.400 4.400 0 1 0 .1 0z|F24 23.500a4.400 4.400 0 1 0 .1 0zM24 38a4.400 4.400 0 1 0 .1 0zM10 16a4.400 4.400 0 1 0 .1 0zM38 16a4.400 4.400 0 1 0 .1 0z|A23 14C22 6 30 1 40 4c-1 8-8 12-17 10z|S2 M23 15l-4-9',
  zambak: 'F*M24.3 2c-6 6-7 12-4 19 1 3 1 6 0 8-1-9-5-14-11-14-7 0-9 8-4 13 1-4 4-5 6-3s4 4 3 6h-3v5h7c0 4-2 7-5 9 5 0 8-1 11 3z|X*1.400 M24 33.500H12',
  gul: 'F*M24.300 6C17 1 8 6 9 14c-7 3-8 13-1 17 0 8 9 12 16.300 7z|C24 14a8.500 8.500 0 1 0 .1 0z|F24 17a5.500 5.500 0 1 0 .1 0z|A*M9 33l-7 6 9 1zM24.300 39l-4 8h4z|X*1.500 M20 14L14 8M16 25l-8 3',
  lale: 'F*M24.3 3c-3 4-5 6-6 9-2-3-5-5-8-6-3 12 1 24 14 25z|S3 M24 30v16|F*M23 44C14 44 8 39 6 30c9 0 15 5 17 14z',
  yonca: 'F*M23 25C17 33 4 31 4 23c0-5 4-7 7-6-1-4 1-7 5-7z|F24 25C12 18 12 3 21 3c1 0 2 1 3 2 1-1 2-2 3-2 9 0 9 15-3 22z|F*M24.300 25C32 32 44 31 44 23c0-5-4-7-7-6 1-4-1-7-5-7z|S3 M24 24c0 10 2 16 7 21',
  akcaagac: 'F*M24.3 2l-4 8-5-2 2 11-7-6-2 4-6-1 3 8-3 2 11 9-1 4 11-1-1 8h2z',
  defne: 'S*2.200 M24 45C12 43 6 33 9 14|F*M9 17C4 14 4 8 7 3c4 4 5 9 2 14zM8 26c-5-1-7-5-7-11 5 2 8 6 7 11zM10 35c-5 1-9-2-11-7 6-1 10 2 11 7zM16 42c-4 3-9 2-12-1 5-4 9-3 12 1zM11 24c0-5 2-9 7-11 1 5-2 9-7 11zM13 33c0-5 3-8 8-9 0 5-3 8-8 9z',
  disli: 'F20 2h8l1 5 5 2 4-3 5 5-3 5 2 4 5 1v7l-5 1-2 5 3 4-5 5-5-3-4 2-1 5h-8l-1-5-5-2-4 3-5-5 3-5-2-4-5-1v-7l5-1 2-5-3-4 5-5 5 3 4-2z|C24 15a9 9 0 1 0 .1 0z|F24 20a4 4 0 1 0 .1 0z',
  tren: 'F*M24.3 3C14 3 10 8 10 16v18h14.300z|C*M24.300 9H16v9h8.300z|C*M16 25a2.700 2.700 0 1 0 .1 0z|F*M24.300 36H8v4h16.300zM14 41l-7 6h6l5-6z|X2 M20 29h8|C24 4.500a1.500 1.500 0 1 0 .1 0z',
  ucak: 'F*M24.3 1c-4 3-4 8-4 13L2 27v5l18-5 1 12-7 5v3l10.300-2z',
  araba: 'F2 27l6-2 6-10h18l8 10 6 2v10H2z|C16.500 18.500L13 25h9v-6.500zM25 18.500V25h10l-5-6.500z|C12 31a6 6 0 1 0 .1 0zM36 31a6 6 0 1 0 .1 0z|F12 33a4 4 0 1 0 .1 0zM36 33a4 4 0 1 0 .1 0z',
  kitap: 'F*M24.3 13C18 8 11 7 2 8v30c9-1 16 0 22.300 5z|X*1.600 M24 13v29M19 17c-4-2-8-3-12-3M19 23c-4-2-8-3-12-3M19 29c-4-2-8-3-12-3|A22 2h4v7h-4z',
  anahtar: 'F13 4a11 11 0 1 0 .1 0zM19 21l5-5 21 21-3 8-7-1 0-6-6 0 0-6-4 0z|C12 9.500a4.500 4.500 0 1 0 .1 0z',
  mesale: 'F24 1c1 6 9 9 9 17 0 5-4 8-9 8s-9-3-9-8c0-5 3-6 4-10 1 2 2 3 2 4 1-3 1-7 3-11z|F13 27h22l-3 5H16z|F19 33h10l-3 14h-4z',
  arp: 'S3.600 M11 44V15C11 5 18 3 23 7s9 6 15 1c2 16-10 24-27 36z|S1.500 M17 11v27M22 12v22M27 15v14M32 15v9',
  hac: 'F*M24.3 4H18.500v14.500H4v11h14.500V44h5.800z',
  yaba: 'F22 14h4.200v33H22z|S*3.600 M24 29C14 29 10 24 10 11|F*M10 1l-5 12h10z|F24 0l-6 14h12z',
  seytan: 'F*M24.3 12c-5 0-7 1-9 3C10 14 7 9 7 2 1 11 2 20 9 24c0 11 8 18 15.300 23z|C*M12 24l8 3.500-2 2.500c-4 0-6-2-6-6z|X*2 M24 38c-3 0-5-1-7-3|C*M24.300 31h-1.500l1 3h.500z',
  can: 'F*M24.3 6C15 6 12 12 12 21c0 7-2 10-6 14v3h18.300z|F24 2a3 3 0 1 0 .1 0zM19 40h10c0 7-10 7-10 0z|X1.800 M12 30h24',
  makas: 'S*3.200 M10.500 35a5.500 5.500 0 1 0 .1 0z|S*3.800 M14 36L35 3',
  fici: 'F*M24.3 3H12C7 16 7 32 12 45h12.300z|X*2 M24 12H8M24 36H8M24 20H7.500M24 28H7.500M18 3c-2 14-2 28 0 42',
  damla: 'F24 1c5 11 15 18 15 30 0 9-7 16-15 16S9 40 9 31C9 19 19 12 24 1z|X2.600 M16 31c0 5 3 8 7 9',
  elmas: 'F12 6h24l11 14-23 26L1 20z|X1.600 M1 20h46M12 6l6 14 6 26M36 6l-6 14-6 26M18 20l6-14 6 14',
  futbol: 'F24 2a22 22 0 1 0 .1 0z|C24 15l9 6.500L29.500 32h-11L15 21.500z|X2 M24 15V3M33 21.500l12-4M29.500 32l7 10M18.500 32l-7 10M15 21.500l-12-4|C17 2.500h14L24 7zM2 19l4.500-1 1 8L2 31zM46 19l-4.500-1-1 8 5.500 5zM13 43l2-6 7 3 1 6zM35 43l-2-6-7 3-1 6z',
  migfer: 'F*M24.3 9C13 9 7 16 7 26c0 8 1 14 4 20l8 1 3-13h2.300z|C*M24.300 25h-2l-11-3c0 6 3 8 8 9l1 16h4z|A*M24.300 1C16 1 9 6 7 14c5-5 11-7 17.300-7z|F*M24.300 20h-1.200v16h1.200z',
  sovalye: 'F*M24.3 5C14 5 10 11 10 20v17l14.300 9z|C*M24.300 19H13l1 4h10.300z|X*1.600 M24 24v20M20 30v7M16 29v6|A*M24.300 0c-3 1-5 3-5 6h5z',
  vikingmigfer: 'F*M24.3 9C15 9 10 16 10 26v4h14.300z|F*M10 23C2 21-1 12 3 3c2 7 6 10 10 11z|F*M24.300 33H9v5h15.300z|F21.500 36h5v11l-2.500-3-2.500 3z|X*1.700 M24 10v20M24 31H11',
  kafatasi: 'F*M24.3 3C13 3 8 9 8 17c0 5 2 8 5 10v5h11.300z|C*M17.500 15a4 4 0 1 0 .1 0z|C*M24.300 22h-1l-1.800 4h2.800z|X*1.400 M19 28v5M24 28v5|S*4 M42 46L10 33|F*M7 34a3 3 0 1 0 .1 0zM10 30a2.600 2.600 0 1 0 .1 0z',
  yay: 'S3.400 M14 3c18 6 26 16 27 31|S1.500 M14 3l27 31|S2.800 M5 43L33 15|F39 9l-3 11-8-8z|F3 45l1-9 8 8z',
  sapka: 'F2 31c6 1 10-1 12-5l3-13c1-5 5-3 7-2 2-1 6-3 7 2l3 13c2 4 6 6 12 5-3 7-12 9-22 9S5 38 2 31z|X2.600 M14 26c6 4 14 4 20 0',
  testi: 'F17 3h14v4l-3 3c0 5 10 8 10 19 0 8-5 13-9 16H19c-4-3-9-8-9-16 0-11 10-14 10-19l-3-3z|S2.600 M19 12C11 9 7 14 11 21M29 12c8-3 12 2 8 9|X2 M11 25h26M11 32h26',
  duvar: 'F2 8h44v32H2z|X2.200 M2 18.700h44M2 29.300h44M16 8v11M32 8v11M9 19v10M24 19v10M39 19v10M16 29v11M32 29v11',
  degirmen: 'F18 20h12l4 27H14z|S3 M24 17L6 3M24 17L42 3M24 17L6 33M24 17l18 16|F4 8l6-7 9 9-5 4zM44 8l-6-7-9 9 5 4zM4 27l8-5 5 5-9 8zM44 27l-8-5-5 5 9 8z|C22 36h4v11h-4z',
  kalp: 'F24 45C8 33 2 25 2 16 2 5 17 1 24 12 31 1 46 5 46 16c0 9-6 17-22 29z',
  pusula: 'S2.600 M24 6a18 18 0 1 0 .1 0z|F24 0l5 19 19 5-19 5-5 19-5-19-19-5 19-5z|C24 21a3 3 0 1 0 .1 0z',
  kure: 'S3 M24 3.500a20.500 20.500 0 1 0 .1 0z|S2 M24 4c-12 11-12 29 0 40M24 4c12 11 12 29 0 40M4 24h40M7 14h34M7 34h34',
  piramit: 'F24 5l22 36H2z|X1.800 M24 5l6 36M9 30h20M15 20h11M4 38h26|A40 5a4 4 0 1 0 .1 0z',
  nal: 'S7 M12 43C2 27 7 6 24 6s22 21 12 37|X2 M10 33l.1.100M9.500 24l.1.100M12 15l.1.100M19 9.500l.1.100M29 9.500l.1.100M36 15l.1.100M38.500 24l.1.100M38 33l.1.100',
  eldiven: 'F13 45V31L6 22c-2-4 2-6 5-3l3 3V7c0-4 5-4 5 0v10V4c0-4 5-4 5 0v13V5c0-4 5-4 5 0v13-9c0-4 5-4 5 0v20c0 6-2 8-3 10v6z|X2 M13 39h18',
  arma2: 'F*M24.300 3C18 7 12 8 6 7c-1 18 3 32 18.300 39z|C24 13l3 7 7 .500-5.500 4.500 2 7-6.500-4-6.500 4 2-7L14 20.500l7-.500z',
  sihirbaz: 'F27 1c-7 8-11 18-13 30h22C34 24 32 18 34 12c-3 0-5-1-7-4zM4 35c12-5 28-5 40 0-9 9-31 9-40 0z|C24 17l1.500 3.500 3.500.500-2.500 2.500.500 3.500-3-2-3 2 .500-3.500L19 21l3.500-.500z',
  denizalti: 'F4 28c0-6 5-9 12-9h3l2-8h9l2 8h3c7 0 11 4 11 9s-4 9-11 9H16C9 37 4 34 4 28z|F1 21l5 4v6l-5 4z|S2.600 M25 12V5h7|C16 24.500a3 3 0 1 0 .1 0zM25 24.500a3 3 0 1 0 .1 0zM34 24.500a3 3 0 1 0 .1 0z',
  kurbaga: 'F*M24.3 14h-4C18 7 7 8 7 16c0 2 1 4 2 5-5 4-6 9-4 13 3 6 10 8 19.300 8z|C*M13.500 12a3.600 3.600 0 1 0 .1 0z|F*M13.500 14a1.600 1.600 0 1 0 .1 0z|X*2.200 M24 33c-7 0-12-2-16-6|C*M21 22a1.100 1.100 0 1 0 .1 0z',
  kosucu: 'F31 3a4.500 4.500 0 1 0 .1 0z|S4.600 M28 15l-7 12 8 6-4 12M21 27l-5 8-11 2|S3.600 M27 15l-10 1-6 7M28 16l5 7 9-1',
};
for (const k in SIMGE) SIMGE[k] = SIMGE[k].split('|').map(l => { const m = /^([FCASXB])(\*?)([\d.]*)\s*(M.*)$/.exec(l); return m ? { t: m[1], m: m[2] ? 1 : 0, w: +m[3] || 2, d: m[4] } : { t: l[0], m: 0, w: 2, d: 'M' + l.slice(1) }; });

// Ad@ÜLKE: aynı adlı kulüpleri ayırır. Buradaki eşleme lakaba ya da kulübün bilinen simgesine dayanır.
const KULUPSIM = {};
`ayi: Bayern Munich, Club Brugge
at: Napoli, Randers, Alianza Lima, Zulte Waregem, Gillingham, Amiens, Arezzo, Chievo
kartal: Flamengo, Ferencváros, Ludogorets Razgrad, Palermo, Alemannia Aachen, D.C. United, Raja CA, ES Sétif, Śląsk Wrocław, Piast Gliwice
simsek: Eskişehirspor, Emelec, Gazélec Ajaccio
dag: Erzurumspor, Iğdır, Kayseri Erciyesspor, Erzincanspor, Evian, Annecy, Grenoble, Südtirol, Huesca, Andorra, Clermont@X
gul: Gençlerbirliği, Isparta 32, Leeds United, Nancy, Cerezo Osaka
gunes: Göztepe, Zorya Luhansk
kale: Amed, Bodrumspor, Mardin 1969, Kastamonuspor, Kastamonuspor 1966, Al Ain, IF Elfsborg, Celje, 1. FC Nürnberg, 1. FC Magdeburg, Kalmar FF, Castellón, Lugo, Cittadella, Kahramanmaraş İstiklalspor
harf: Fatih Karagümrük, Eyüpspor, Akhisar Belediyespor, Elazığspor, Esenler Erokspor, Ümraniyespor, Altay, Altınordu, Balıkesirspor, São Paulo, Internacional, Rosario Central, Lanús, 1. FSV Mainz 05, Mainz 05, AIK, Rapid Wien, Atlético Nacional, Nacional@URU
kaplan: Yeni Malatyaspor, Adanaspor, Al-Ittihad, Cremonese
jaguar: Ankaraspor, Boavista, Al Wasl
zambak: Orduspor, 52 Orduspor, Maribor, CF Montréal
capa: Mersin İdman Yurdu, Pendikspor, Aliağa, İskenderunspor, Körfez İskenderun Spor, Kocaeli Birlik Spor, Corinthians, Cartagena, Racing Ferrol, Genoa
keci: Keçiörengücü
cam: Muğlaspor, Boluspor, FC Augsburg
uzum: Manisa, Manisaspor, Turgutluspor, Tokatspor, UD Logroñés, Xerez
marti: Sarıyer
gemi: Bandırmaspor, Hansa Rostock, Volendam, Cádiz, Esbjerg fB
kedi: Vanspor
kilic: MKE Ankaragücü, Charlton Athletic
mese: Giresunspor, Wigan Athletic, Machida Zelvia, Kırklarelispor
testi: Menemen, Kütahyaspor, Sassuolo
balik: Şanlıurfaspor, Livorno, Cuiabá, Platense
ay: Karşıyaka, Portsmouth
kazma: TKİ Tavşanlı Linyitspor, Zonguldak Kömürspor, Somaspor, Gümüşhanespor, GKS Katowice, Zagłębie Lubin, Linares
lale: Muşspor
yay: Sakaryaspor, Sanfrecce Hiroshima
horoz: Denizli Belediyespor
ucak: Etimesgut Belediyespor, Getafe, Istres
kule: Sevilla, Everton@ENG, Niort
yanardag: Clermont, Tenerife
tac: Monaco, Anderlecht, Union SG, Queens Park Rangers, Monza, Willem II, Esteghlal
kosucu: Atalanta
denizalti: Villarreal, Villarreal B
kurbaga: Levante
aslan: Zenit, Levski Sofia, FC Cincinnati, Brisbane Roar, Peterborough United, Shrewsbury Town, Dundee United, Latina, Union Brescia, Copenhagen, IFK Göteborg, Lechia Gdańsk, Beitar Jerusalem
geyik: Stevenage, SPAL, Genk, Cambuur, Tromsø
alev: Brann, Djurgårdens IF
kus: Sagan Tosu, JS Kabylie, Júbilo Iwata, Juventude, Goiás, Ascoli, Westerlo
cekic: Zob Ahan, Foolad
anka: Jeonbuk Hyundai Motors, Anorthosis Famagusta
kanat: Suwon Samsung Bluewings, Los Angeles FC, Krylia Sovetov
yunus: Kawasaki Frontale
boga: Vissel Kobe
baykus: Hokkaido Consadole Sapporo, OH Leuven
kopek: Ventforet Kofu, JEF United Chiba, Hellas Verona, Dinamo București
kopru: Sydney FC, Córdoba
yilan: Philadelphia Union
tavsan: Joinville
dalga: River Plate@ARG, 1461 Trabzon, Racing Santander, Oostende
ari: Argentinos Juniors, Burnley, BK Häcken
tilki: Atlas
kure: Birmingham City
koc: Preston North End
vikingmigfer: Doncaster Rovers, Caen
ejderha: Leyton Orient, Metz, Ternana
kugu: Wycombe Wanderers, Valenciennes
degirmen: Rotherham United
leylek: Strasbourg, ADO Den Haag
araba: Le Mans, Mladá Boleslav
kurt: Alavés, Lecce, Midtjylland, Polissya Zhytomyr, Akhmat, Al Sadd
denizati: Salernitana
kopekbaligi: Crotone
hac: Oviedo
yarasa: Albacete
ciftkartal: Vitesse, NEC, Rijeka, AEK Larnaca
seytan: SL16 FC, Standard Liège
tren: CFR Cluj, Rapid București
disli: Győr, BATE Borisov
elmas: Millonarios
yildiz: New England Revolution
aslan: Galatasaray, Chelsea, Aston Villa, Sporting CP, Millwall, Rangers, Lyon, 1860 Munich, Eintracht Braunschweig, Bolton Wanderers, Al-Shabab, Al-Rayyan, Athletic Bilbao, Bilbao Athletic, Venezia, Middlesbrough, Vitória@BRA, Sport, Fortaleza, Mirassol, Orlando City SC, Middlesbrough, Real Zaragoza, Zaragoza, Žalgiris, Sochaux, Portsmouth@X, Slavia Prague@X, Bayer Leverkusen, Brescia
kaplan: Hull City, UANL, Criciúma, Novorizontino, Vila Nova, Ulsan HD, Tigre, Gençlerbirliği@X, Kayserispor@X
kurt: Wolverhampton Wanderers, VfL Wolfsburg, Roma, Avellino, Gimnasia y Esgrima, Ankaragücü@X
tilki: Leicester City, Cruzeiro, Dynamo Kyiv@X
ayi: Bern@X, Ajaccio, Union Berlin, Hertha BSC, Young Boys, Madureira@X, Atlético Madrid, SC Freiburg@X
boga: RB Leipzig, Red Bull Salzburg, Red Bull Bragantino, New York Red Bulls, Torino, Gent, FC Dallas, Krasnodar, FC Ingolstadt@X, Hereford, Cagliari@X, Toros Neza, Schwerin@X
koc: Derby County, Vissel Kobe@X, Kasımpaşa@X, Yeni Malatyaspor@X
fil: ASEC Mimosas@X, Coventry City
at: PSV Eindhoven@X, VfB Stuttgart, Borussia Mönchengladbach, Hannover 96, CSKA, Ipswich Town, Twente, Qarabağ, Livorno@X, FC Seoul@X, Gençler@X
zebra: Juventus, Udinese, MSV Duisburg, Siena, Zébra Élites, Charleroi, Heracles Almelo@X, CS Sfaxien
geyik: Kashima Antlers, Watford, FC St. Pauli@X, Strømsgodset@X, 1. FC Heidenheim@X
keci: 1. FC Köln, Guadalajara, SC Heerenveen@X
gergedan: 1860@X, Arminia Bielefeld@X
deve: Hapoel Be'er Sheva, Al-Riyadh@X
kedi: Sunderland, Gżira United@X, UNAM, Pachuca@X
kopek: Lille, Huddersfield Town, Tijuana, Antwerp@X, Beroe@X
tavsan: América Mineiro
yarasa: Valencia, Levante@X
kartal: Beşiktaş, Benfica, Crystal Palace, Eintracht Frankfurt, Lazio, América@MEX, Al-Ahli@X, Al Ahly, Club Africain, Nice, Philadelphia Union@X, Konyaspor, Spezia, Catanzaro, Besiktas, Levski Sofia@X, Go Ahead Eagles, Legia Warsaw, Górnik Zabrze@X, Wisła Kraków, Bursaspor@X, KAA Gent@X, Sheffield Wednesday@X
ciftkartal: AEK Athens, PAOK, Vojvodina@X, Red Star Belgrade@X, Partizan@X
sahin: Çaykur Rizespor, Gaziantepspor, Neom, Defensa y Justicia
baykus: Sheffield Wednesday, İstanbul Başakşehir
horoz: Tottenham Hotspur, Bradford City, Atlético Mineiro, Bari, Querétaro, Denizlispor, Swindon Town@X, Kortrijk@X
kus: Norwich City, Fenerbahçe, Frosinone, Modena, Bristol City, Swindon Town, West Bromwich Albion, Las Palmas, Espanyol, Newcastle United, Liverpool, Cardiff City, Sint-Truiden, Nantes, Morelia, Villarreal@X, Santa Fe, Notts County, New York City FC, Bromley, Westerlo@X
marti: Brighton & Hove Albion, Blackpool, FC Midtjylland@X
kirlangic: Brescia@X, Bunyodkor, Panionios@X
kugu: Swansea City
leylek: Holstein Kiel, Inter Miami CF, Den Haag@X
yunus: Pescara, Al-Khaleej, Vasco@X
kopekbaligi: Junior, Platense@X, Nagoya Grampus
balik: Santos, Hansa Rostock@X, Lorient, Colón, Grimsby Town, Fleetwood Town
denizati: Cesena, Shrewsbury Town@X
yilan: Inter Milan, Botev@X
timsah: Bursaspor
yengec: Middlesborough@X
orumcek: Queen's Park, Al Jazira
ari: Brentford, Watford@X, Juve Stabia, Borussia Dortmund, Barnet, Alloa Athletic, Elfsborg@X, Peñarol, Aris Limassol@X, Ural
ejderha: Porto, Atlético Goianiense, Wrexham
anka: AFC Wimbledon@X, Phoenix Rising FC, Napoli@X
kanat: Rapid București@X, Detroit City FC@X, Alavés@X
tac: Real Madrid, Real Madrid Castilla, Real Madrid C, Real Sociedad, Real Betis, Reading, Charlotte FC, Marítimo@X, Sharjah, Estoril@X, Saint-Étienne@X, Al-Ahli, Espanyol@X, Real Salt Lake, Bayern Munich@X
kale: Manchester City@X, Granada, Vélez Sarsfield, Burgos, Eibar@X, FC Ingolstadt, Buriram United, Al-Diriyah, Hamburger SV, Valladolid, Vitória de Guimarães, Bournemouth@X, Heart of Midlothian@X, Newcastle@X, Motherwell@X, Deportivo Alavés@X, Celje, Budapest Honvéd, Sivasspor@X, Pafos@X
kule: Bologna, Eintracht@X, Paris Saint-Germain, Pisa, Feyenoord, Utrecht, Málaga
kopru: Mostar@X, Velež Mostar, Chester, San Diego FC@X, Tampa@X, Groningen@X, Göztepe@X, Toulouse, RNK Split@X
capa: Hamburg@X, Genoa@X, Marseille, Gençlik@X, Werder Bremen, Vasco da Gama@X, Hajduk Split@X, Le Havre, Pogoń Szczecin, Chornomorets Odesa, Dunkerque, FC Copenhagen@X, Kasımpaşa, Kocaelispor, Yokohama F. Marinos, Central Coast Mariners, Rio Ave, Everton@X, OFI
gemi: Manchester United@X, Boca Juniors, Vasco da Gama, Manchester City, Barrow, Plymouth Argyle, Paris FC, Nürnberg@X, Olympiacos@X, Viking@X, Stoke@X, Seattle Sounders FC, Sampdoria, Grimsby@X, Malmö FF@X, Lübeck, Columbus Crew
dalga: Trabzonspor, Schalke@X, Celta Vigo, Como, Lugano, Zürich@X, Deportivo A Coruña, Sevilla@X, Cádiz@X, Dnipro Dnipropetrovsk, Real Kashmir@X, Fulham, Rosario Central@X, Rostov
cekic: West Ham United, Scunthorpe United, Pohang Steelers, Portland Timbers@X, Schalke 04, Sheffield United@X, Metalist Kharkiv, Sparta@X, Ostrava@X, Baník Ostrava, Motherwell, LASK@X
kazma: Shakhtar Donetsk, Lens, Górnik Zabrze, Barnsley, Erzgebirge Aue, Pachuca, Cobresal
kilic: Sheffield United, Wehen@X, Al-Nassr, Hajduk Split, Al-Fateh@X, Kuban Krasnodar, Vitória@POR, Legnano@X, Solingen@X
balta: Portland Timbers, Brøndby@X, Rosenborg@X
top: Arsenal@ENG, Woolwich@X, Arsenal Kyiv, Royal Arsenal@X, Arsenal@ARG, Santa Cruz@X
yildiz: Red Star Belgrade, Botafogo, Red Star, Club Brugge@X, Étoile du Sahel, Estrela da Amadora, FCSB, Colón@X, Estudiantes@X, CSKA Sofia, Kayserispor, Bayern Munich@X, Vegalta Sendai, LA Galaxy, Al-Najma, Slavia Prague, Asteras Tripolis
ay: Al-Hilal, Halifax@X
gunes: Mamelodi Sundowns, Kashiwa Reysol, Malmö FF, Independiente@X, Monaco@X, Defensor Sporting@X
simsek: Samsunspor, Bodø/Glimt, Necaxa, Alanyaspor, Kuwait@X, RCD Mallorca@X, San Jose Earthquakes, Energie Cottbus
alev: 1. FC Kaiserslautern@X, Chicago Fire, Kardemir Karabükspor, Stuttgart@X
dag: Colorado Rapids, Monterrey, TSG Hoffenheim, Nacional@POR, Innsbruck@X, Wacker Innsbruck, Grenoble Foot 38, Vaduz
yanardag: Catania
cam: Nottingham Forest, SC Freiburg, Omonia@X, Coritiba, Troyes@X
mese: Real Sociedad@X, Neftchi, Chapecoense, Gernika, AZ@X
palmiye: Palmeiras, Al-Taawoun, Al-Ettifaq@X, Elche, Kerala Blasters@X, Las Palmas@X, Los Angeles FC@X, Al Ain@X
bugday: Lleida@X, Akhmat@X, PSV Eindhoven, Pakhtakor, LNZ Cherkasy, Vojvodina
uzum: Bordeaux, Reims, Dijon, Montpellier@X
zambak: Fiorentina, Darmstadt 98, Augsburg@X, Santiago@X, Caen@X
gul: Blackburn Rovers, Lancaster@X, Milton Keynes Dons@X, Portland Thorns@X, Rosenborg, Lippstadt@X
lale: Bristol Rovers@X
yonca: Celtic, Panathinaikos, Greuther Fürth, Omonia, Ferencváros@X, Preußen Münster@X
akcaagac: Toronto FC, Vancouver@X, CF Montréal@X
defne: Olympiacos, Ajax@X, APOEL, Fluminense@X, Lazio@X
disli: Dinamo Zagreb@X, Dynamo Dresden, Metalurh Donetsk, FC Augsburg@X, Eibar, Wolfsberger AC@X
tren: Lokomotiv, Lech Poznań, Crewe Alexandra, Partizan, Swindon@X, Ferroviária, Derby@X, Peterborough@X, Cruz Azul, Darlington, Talleres, River Plate Montevideo
ucak: Everton@X, Augsburg@X
araba: Torpedo Moscow
kitap: Oxford United, Cambridge United, Racing@X, Universitatea Craiova, Universitatea Cluj, Estudiantes, Bolívar, Académica, Universidad de Chile, Universidad Católica, Universitario, LDU Quito
anahtar: Werder@X, Saint Peters@X, Leiden@X, Bremer SV
mesale: Marseille@X, Fluminense, Athletic@X, Olimpia
arp: Dundalk@X, Bray Wanderers@X
hac: Southampton, Parma, San Lorenzo, Barcelona@ESP, Barcelona B, Belenenses, FC St. Gallen, Hibernian@X, Milan, Sion@X, Braga, São Paulo@X
yaba: Barbados@X, Independiente
seytan: Manchester United, 1. FC Kaiserslautern, Toluca, América de Cali, Hapoel Tel Aviv, Lincoln City, Independiente@ARG, Benevento@X
can: Santiago Morning@X, Ascoli@X
makas: Crewe@X, Walsall@X
fici: Burton Albion, Carlsberg@X, Heineken@X
damla: Petrolul Ploiești, ENPPI, Neftekhimik@X
elmas: Rubin, Urawa Red Diamonds, Kimberley@X
migfer: Ajax, Sparta Prague, Spartak, Sparta Rotterdam, Aris, Hércules, Heracles Almelo, Göztepe@X, Persepolis, Sarpsborg 08@X
sovalye: Al Duhail, Shabab Al Ahli, Al-Qadsiah, Al-Ettifaq, Damac, Al Wasl@X, Grêmio, Sivasspor, Maribor@X, Al-Wehda
vikingmigfer: Viking, Minnesota@X, Heerenveen, Brøndby, Víkingur Reykjavík
kafatasi: FC St. Pauli, Brest, Orlando Pirates, Mallorca, Belgrano, Bristol Rovers
yay: Chapecó@X, Guarani, Kaizer Chiefs@X, Colo-Colo, Exeter City@X
sapka: Stockport County, Luton Town, Austin FC, Almería, Newell's Old Boys@X
testi: Stoke City, Alcorcón
duvar: Brick@X
degirmen: Haarlem@X, Zaanstad@X, Millonarios@X, SBV Excelsior@X
kalp: Heart of Midlothian, Internacional@X, Heerenveen@X, Cerro@X
pusula: Seattle@X, New England Revolution@X
kure: Corinthians@X, Huracán, Corinthian@X, Al-Nassr@X
piramit: Pyramids, Zamalek@X
arma2: Zamalek
sihirbaz: Benevento, Sporting Kansas City
kosucu: Deportivo Toluca@X, Bursa@X
top2: X`.split('\n').forEach(l => { const [s, r] = l.split(': '); if (SIMGE[s]) for (const n of r.split(', ')) if (!n.endsWith('@X')) KULUPSIM[n] = KULUPSIM[n] || s; });

// Lakap ve ad sözcükleri (aksansız, küçük harf). İlk tutan kazanır.
const SOZSIM = [
  ['denizalti', 'submarin\\w*|denizalti'], ['kurbaga', 'frogs?|ranas?|granot\\w*|grenouilles?|kurbaga\\w*'],
  ['ciftkartal', 'dikefalos|double.?head'], ['denizati', 'seahorse|cavallucci'], ['kopekbaligi', 'sharks?|tiburon\\w*|squal\\w*|tubaro\\w*|hiu|haie?|requins?|kopekbalig\\w*'], ['yunus', 'dolphins?|delfin\\w*|golfinhos?|dauphins?|yunus\\w*|delfini'], ['anka', 'phoenix|fenix|feniks|anka'], ['ejderha', 'dragons?|dragon\\w*|dragao|dragoes|drachen|smoki|zmaj\\w*|draken|naga|rong'],
  ['kaplan', 'tigers?|tigres?|tigr\\w*|tiger\\w*|harimau|macan|maung|kaplan\\w*|bengal\\w*'], ['jaguar', 'jaguar\\w*|leopard\\w*|cheetahs?|puma\\w*|oncas?|fuhud|namothji|nomur|guepard\\w*'], ['kedi', 'panth?er\\w*|cats?|wildcats?|bobcats?|cougars?|pantera\\w*|lynx|gatos?'], ['aslan', 'lions?|lion\\w*|leon\\w*|leao|leoes|lowen|leeuw\\w*|lejon\\w*|lvov\\w*|lavovi|lavi|lvi|leu|leii|singa\\w*|singo\\w*|aslan\\w*|simba|laith|laion|lwy|oroszlan\\w*|lehoiak|leijon\\w*|asad\\w*|usood|osood'],
  ['kurt', 'wol\\w*f\\w*|wolves|lobos?|lupi|lupii?|lups?|loups?|vukovi|vlci|wilki|kurt\\w*|serigala|warriors of the wolf'], ['tilki', 'foxes|fox|raposas?|zorros?|volpi|renards?|tilki\\w*|vulp\\w*'], ['ayi', 'bears?|grizzl\\w*|osos?|ursos?|orsi|baren|medved\\w*|ayi\\w*|ours|niedzwied\\w*|beruang'], ['boga', 'bulls?|toros?|touros?|toro|taureaux|bullen|stiere|tauri|bik\\w*|byki|buffalo\\w*|bison\\w*|zubr\\w*|banteng|boga\\w*|bulldozers|ox|oxen|tauros|vol'],
  ['koc', 'rams?|aries|montone|widder|berbeci\\w*'], ['fil', 'elephants?|elefant\\w*|gajah|fil|filler\\w*|tembo|ndovu'], ['zebra', 'zebras?|zebr\\w*|bianconeri|zebres?'], ['at', 'horse\\w*|stallions?|potros?|colts?|mustangs?|kuda|konji|koni|fohlen|cavalli\\w*|cavaliers?|caballos?|pferde|broncos?|poneys?|ponies|atli\\w*|pegasus|jaran|potrillos'], ['geyik', 'stags?|deers?|venados?|cervos?|hirsch\\w*|antlers|bucks?|elks?|moose|rusa|jelen\\w*|antelopes?|gazell\\w*|impalas?|springboks?|kudus?'], ['keci', 'goats?|chivas|capr\\w*|geissbock\\w*|kozl\\w*|bock\\w*'], ['domuz', 'boars?|jabali\\w*|javali\\w*|sangli\\w*|cinghial\\w*|keiler|mistretii'], ['gergedan', 'rhinos?|rinocer\\w*|badak'], ['deve', 'camels?|dromedar\\w*|camellos?'], ['kanguru', 'kangaroo\\w*|roos|wallab\\w*'], ['tavsan', 'rabbits?|hares?|conejos?|coelhos?|lepri|hasen'],
  ['kopek', 'dogs?|bulldogs?|terriers?|dogues|perros?|cachorros?|hounds?|greyhounds?|huskies|coyotes?|xolos|canes'], ['yarasa', 'bats?|murciel\\w*|morcegos?'], ['baykus', 'owls?|buhos?|corujas?|eulen|baykus\\w*|hiboux'], ['horoz', 'cocks?|cockerels?|roosters?|gallos?|galos?|galletti|horoz\\w*|bantams?|coqs?|haan|hanen|ayam|kogut\\w*|gallinas?'], ['kugu', 'swans?|cisnes?|schwane|labud\\w*|zwanen|cigni'], ['leylek', 'storks?|cig\\w*nas?|ciguen\\w*|storche|cegonhas?|herons?|garzas?|bangau|cranes?|cicogn\\w*|ooievaar\\w*|leylek\\w*|flamingo\\w*|loons'], ['marti', 'seagulls?|gulls?|gaviot\\w*|gabbian\\w*|mouettes?|mewy|martilar\\w*|martlets|albatros\\w*|pelican\\w*|pelikan\\w*'], ['kirlangic', 'swallows?|golondrin\\w*|andorinhas?|rondin\\w*|kirlangic\\w*|swifts?|martins?|cypselus'],
  ['sahin', 'falcons?|hawks?|halcon\\w*|falco\\w*|falk\\w*|sokol\\w*|sahin\\w*|atmaca\\w*|gavio\\w*|faucons?|suqoor|soqoor|kestrels?|jastreb\\w*|jastrzeb\\w*|soimii|sparviero|elang jawa'], ['kartal', 'eagles?|aguilas?|aguias?|adler|aigl\\w*|aquil\\w*|elang|orlovi|orly|orli|orlu\\w*|vulturii?|kartal\\w*|qartal\\w*|shqiponj\\w*|garuda|nesh\\w*r|nosoor|condor\\w*|arends?|sasok|arlovi|vultures?|rajawali'], ['kus', 'canar\\w*|kanar\\w*|magpies?|robins?|bluebirds?|birds?|parrots?|loros?|periquitos?|cardenal\\w*|cardinals?|ravens?|crows?|cuervos?|corvi|pigeons?|doves?|palomas?|finch\\w*|sparrows?|gorrion\\w*|starlings?|linnets?|throstles|larks|peacocks?|merak\\w*|kingfishers?|thrush\\w*|pardais|passer\\w*|uccell\\w*|cendrawasih|merpati|blackbirds'],
  ['ari', 'bees?|wasps?|hornets?|vespe|vespa\\w*|avispas?|abeilles?|guepes|abejas?|abelhas?|bienen|albine\\w*|shmeli|arilar\\w*|bumblebees|yellowjackets|osy'], ['kelebek', 'butterfl\\w*|mariposas?'], ['orumcek', 'spiders?|aranas?|ankabout|spinnen|aranhas?'], ['akrep', 'scorpions?|escorpion\\w*|escorpiao|scorpioni|akrep\\w*|alacran\\w*|skorpion\\w*'], ['yilan', 'snakes?|serpents?|vipers?|viboras?|cobras?|biscione|cobr\\w*|mambas?|culebras?'], ['timsah', 'crocodil\\w*|cocodril\\w*|alligators?|gators?|caiman\\w*|timsah\\w*|buaya|jacare\\w*|crocs'], ['kaplumbaga', 'turtles?|tortugas?|tortoises?|penyu|tartarugas?'], ['yengec', 'crabs?|cangrej\\w*|caranguej\\w*|shrimp\\w*|shrimpers|cockles|lobsters?'], ['balik', 'fish\\w*|peixes?|pescad\\w*|merlus|mariners of the fish|pez|sabaler\\w*|sardin\\w*|tuna|atun\\w*|cod|codmen|salmon|trout|baliklar\\w*|barramundi|marlins?|bacalha\\w*|paus|lumba'],
  ['tren', 'railway\\w*|loko\\w*|ferro\\w*|ferrovi\\w*|kolejor\\w*|trains?|expres\\w*|zeleznicar\\w*|zeljeznic\\w*|maquina|parni|demiryol\\w*|demirspor|cheminots?|rail\\w*|lokomotiv\\w*|lokomotiva|locos'], ['ucak', 'aviator\\w*|aviador\\w*|aviacion|flyers|pilots?|jets?|airmen|avions?|aviatorii|airforce|air force|thai airways|angkatan udara|rockets?|cosmos'], ['araba', 'torpedo\\w*|auto\\w*|motor\\w*|avtomobil\\w*|tractor|traktor\\w*|hyundai|toyota'], ['kazma', 'min(?:er|ero|eur|eiro)s?|mineros?|colliers|pitmen|rudar\\w*|gornik\\w*|hirnyk\\w*|shakht\\w*|banik\\w*|baniks|knappen|kumpel|tuzos|minatori|minerii|stannary|tinners|madenc\\w*|zinciers'], ['cekic', 'hammers?|irons?|ironmen|steel\\w*|stal\\w*|huta\\w*|smiths|blacksmiths|metal\\w*|met alurg\\w*|metall\\w*|siderurg\\w*|acerer\\w*|aco|celik\\w*|zeljezar\\w*|forgerons|hutnik\\w*|selmashi|labou?rers|workers|obrer\\w*'], ['damla', 'oil\\w*|petrol\\w*|neft\\w*|petroleir\\w*|gas'], ['kitap', 'students?|universi\\w*|studen\\w*|academ\\w*|akadem\\w*|college|varsity|scholars|professors?|profesor\\w*|unis?|estudiant\\w*|academici\\w*'],
  ['kafatasi', 'pirat\\w*|korsan\\w*|buccaneers?|corsair\\w*|corsari|bucaner\\w*|freebooters|skulls?'], ['seytan', 'devils?|diablos?|diavoli|teufel|diables|diabos?|seytan\\w*|imps|satan\\w*|demons?|djavol\\w*'], ['vikingmigfer', 'vikings?|vikingur|norsemen|friezen'], ['migfer', 'spartans?|spart\\w*|gladiator\\w*|warriors?|guerrer\\w*|guerreir\\w*|laskar|romanos?|roman\\w*|trojans?|achill\\w*|hercul\\w*|herakl\\w*|ajax|centurion\\w*|legion\\w*|kesatria|ksatria|pandeka|titans?|savascil\\w*|guerriers?|prajurit|pendekar|jawara|samurai|ares|maximus'], ['sovalye', 'knights?|faris|fares|fursan|ritter|cavaleiros?|chevaliers?|crusaders?|cruzados?|templ\\w*|sovalye\\w*|vitez\\w*|musketeers?|conquist\\w*|conquerors?|caballeros?|bravos'], ['yay', 'archers?|arqueros?|arrows?|indios?|caciques?|robin hood|flecheiros?|apac\\w*|chiefs?|cacique|bugre|mohawks?|charruas?'], ['kilic', 'swords?|army|soldiers?|military|militar\\w*|armee|ordu\\w*|wojskow\\w*|cska|police|polis\\w*|policia\\w*|guards?|gendarm\\w*|blades?|cossacks?|kaza\\w*|hajdu\\w*|patriot\\w*|rangers|brigade|commandos?|defen[cs]e|fighters?|harbiye|askeri\\w*|espadas?|cutlers|vojvod\\w*|partizan\\w*|fuerzas armadas|marines|jaish|difaa'],
  ['top', 'gunners?|cannon\\w*|canoner\\w*|artill\\w*|arsenal|armourers|zbroyari|topcular|meriam|artiller\\w*'], ['tac', 'kings?|royals?|reales|real|regal|crown\\w*|kral\\w*|konig\\w*|rois?|reyes?|reis?|rey|queens?|princes?|emperor|malaki|royale?|regina|koninklijke|monarchs?|raja\\w*|sultan\\w*|sultans?|imperial\\w*|imperatore|emperador\\w*|monarca\\w*|duques|dukes?|lords?|kirol|gumarelo|principe'], ['gemi', 'sailors?|ships?|shipbuilders?|seamen|yachtsmen|navigator\\w*|vikingships|armada|navy|naval\\w*|barco\\w*|navegant\\w*|explorers?|voyagers?|trawlers?|barqueros|marinai|stoczni\\w*|steamers|clippers|argonaut\\w*|argo|keel\\w*'], ['capa', 'mariners?|marines|marin\\w*|marit\\w*|harbou?r\\w*|dockers?|dockyard\\w*|port|puerto|portuari\\w*|seasiders?|anchor\\w*|liman\\w*|portowcy|marins|pomorac|mornar|pristan\\w*|bays?|buccaneer|pesisir|pelabuhan|havn\\w*'], ['dalga', 'waves?|sea|ocean\\w*|tide|river\\w*|rio|islanders?|islen\\w*|isolani|samudra|tsunami|firtin\\w*|flood|surf|coast\\w*|mar|deniz\\w*|korfez|costa|insulares|jadran|more|tigris|nile'], ['simsek', 'lightning|thunder\\w*|bolts?|simsek\\w*|rayos?|raios?|blitz\\w*|storms?|hurac\\w*|hurrican\\w*|furac\\w*|ciclon\\w*|cyclon\\w*|tornado\\w*|vendaval|petir|badai|halilintar|electric\\w*|energ\\w*|energ\\w*|dynamo|dinamo|perun|munja|grom|foudre|quakes|earthquakes|yildirim\\w*|kilat|chargers|current'],
  ['alev', 'fire\\w*|flames?|ates\\w*|fuego|fogo|feu|inferno|api|blaz\\w*|embers|fenerci|pozar'], ['yanardag', 'volcan\\w*|vulcan\\w*|merapi|etna'], ['gunes', 'suns?|sundowns|sol|soleil|gunes\\w*|matahari|khatulistiwa|soare\\w*|sunrise|sunshine|solar|tropic\\w*|mataram|equator|aurora'], ['ay', 'hilal|crescent|moon|lune|ay yildiz|ayyildiz|luna'], ['yildiz', 'stars?|estrella\\w*|estrelas?|etoiles?|yildiz\\w*|zvezda|zvijezda|gwiazd\\w*|stern\\w*|stella|najm\\w*|bintang|steaua|hvezda|asteras|galaxy|gwiazdy|najma'], ['dag', 'mountain\\w*|montan\\w*|montagn\\w*|hills?|highland\\w*|alpin\\w*|alpes|sierra|serrano\\w*|serranos?|gunung|dag|daglar\\w*|planinar\\w*|rapids|peak|summit|andes|andino|nui|himalayas?|everest'], ['cam', 'forest\\w*|timbers|woods?|woodland|foresters|pines?|bosque|wald\\w*|orman\\w*|lumberjacks?|evergreens?|jati|rimba'], ['mese', 'oaks?|acorns|chinor\\w*|cinar\\w*|quercus|trees?|hrast|carball\\w*|roble\\w*|arbol|eichen|stejar\\w*'], ['palmiye', 'palms?|palmeir\\w*|palmer\\w*|dates|coconut\\w*|nakheel|nakhil|kelapa|banan\\w*|cocoteros|cana|sugar\\w*|azucarer\\w*|caner\\w*|sukkari'], ['bugday', 'farmers?|boeren|agr\\w*|harvest\\w*|wheat|trig\\w*|campesin\\w*|kolos|peasant\\w*|ratar|rice|arroz\\w*|padi|granger\\w*|agricult\\w*|cotton|algodon\\w*|paxtakor\\w*|corn|huert\\w*'], ['uzum', 'wine\\w*|vin\\w{0,2}|vignerons?|grapes?|viticult\\w*|bodegu\\w*|vinater\\w*|uzum\\w*|vineyard'],
  ['zambak', 'lil(?:y|ies)|lilien|gigli\\w*|lis|lilies|lys|viola|veilchen|violets?|violet\\w*'], ['gul', 'roses?|rosas?|flowers?|gul|guller|rosen|flor\\w*|cherry|cherries|blossom|sakura|jasmin|jeruk'], ['yonca', 'shamrocks?|clovers?|trifyll\\w*|trebol|yonca\\w*|kleeblatt\\w*|celtics?|hibern\\w*|irish|bhoys'], ['akcaagac', 'maple\\w*|canad\\w*'], ['defne', 'olymp\\w*|olimp\\w*|laurel\\w*|triumph|victor\\w*|vitor\\w*|viktor\\w*|gloria|glory|champion\\w*|campeon\\w*|legend\\w*|thrylos|nike'], ['disli', 'industr\\w*|gear\\w*|machin\\w*|mecan\\w*|engineer\\w*|makina\\w*|sanayi\\w*|zavod\\w*|fabril|factory|werkself|spinners|weavers|textil\\w*|motorlet|tekstil\\w*|radnick\\w*|radnik\\w*|worker'],
  ['kopru', 'bridges?|puente\\w*|kopru\\w*|bridge\\w*|ponte|most'], ['kale', 'castles?|castill\\w*|castel\\w*|forts?|fortress|forteresse|fortaleza|fortin|kale\\w*|citadel\\w*|benteng|citizens?|burg\\w*|schloss\\w*|qala|hisar\\w*|zamek|tvrdav\\w*|bastion|bastille|alcazar|villans|walled|ramparts'], ['kule', 'towers?|torres?|lighthouse|faro|leuchtturm|kule\\w*|minar\\w*|steeple\\w*|torr\\w*|campanile'], ['hac', 'saints?|sainte?|santos?|santa|san|sankt|sao|cross\\w*|crociat\\w*|cruz|monks|friars|bishops?|arcebisp\\w*|angels?|holy|heilig\\w*|svet\\w*|priests?|pilgrims?|minster\\w*|theos'], ['can', 'bells?|campan\\w*|glock\\w*|campanas?'], ['fici', 'brewers?|cervecer\\w*|brau\\w*|beer|pivar\\w*|brasseurs?|distillers|barrels?|coopers'], ['makas', 'tailors?|krojac\\w*|shoemen|shoemaker\\w*|cobblers|sastre\\w*|glovers|terzi\\w*|hosiery|lacem\\w*|dressmakers|seamstress\\w*'], ['sapka', 'hatters?|cowboys?|gauchos?|charros?|sheriffs?|outlaws|vaquer\\w*|gaucho\\w*|llaner\\w*|sombrerer\\w*|roughriders|wranglers'], ['testi', 'potters?|alfarer\\w*|cantar\\w*|ceramic\\w*|ceramist\\w*|terracott\\w*|canarill\\w*'], ['duvar', 'builders?|bricklayers?|brickies|albanil\\w*|masons?|constructor\\w*|budowlan\\w*|gradevinar|insaat\\w*|quarrymen|stonemasons|picapedrer\\w*'], ['sihirbaz', 'magic\\w*|wizards?|witch\\w*|magos?|brujos?|stregon\\w*|sorcier\\w*|sihirbaz\\w*|maghi|hexen|warlocks'], ['elmas', 'diamonds?|diamant\\w*|elmas\\w*|rub(?:y|ies|in\\w*)|jewel\\w*|gems?|emeralds?|esmerald\\w*|esmeraldas?|pearls?|perla\\w*|crystals?|sapphires?|intan|gold\\w*|oro|dorados?|emas'], ['pusula', 'nomads?|wander\\w*|rovers?|pioneers?|travell?ers|vagabond\\w*|trail\\w*|north\\w*|south\\w*|norte|sur|nord|sud'], ['kalp', 'hearts?|corac\\w*|coraz\\w*|herz\\w*|pasion|coeur|amor|srce'], ['kure', 'globe\\w*|globo|world|united nations|universal|international\\w*|internac\\w*|cosmopol\\w*|intern\\w*'], ['nal', 'saddlers?|riders?|jinetes?|charrua|horseshoe'], ['balta', 'axemen|lumbermen|hacher\\w*|woodcutters|foresters|bosc\\w*'], ['degirmen', 'windmill\\w*|mills?|millers?|molen\\w*|moliner\\w*|moinho|mlyn\\w*|weavers'], ['mesale', 'torch\\w*|mesale\\w*|liberty|libertad|liberdade|freedom|independ\\w*|olimpiad\\w*|libert\\w*'], ['piramit', 'pyramid\\w*|pharaoh\\w*|ahram|egypt\\w*'], ['kosucu', 'runners|harriers|sprinters|trotters'],
].map(([s, r]) => [s, new RegExp('(?:^|[^a-z])(?:' + r + ')(?![a-z])')]);

// Milli takımlar: herkesçe bilinen lakap ya da ulusal simge
const ULKESIM = {}; `jaguar: IRN BEN
kartal: IDN COL MLI
gunes: PER
dag: BOL
at: VEN BFA
geyik: ANG
sahin: TOG SDN
leylek: UGA
ari: RWA BRU
alev: MWI
yilan: MOZ
seytan: CGO
kopek: GNB
arma2: SWZ
cam: LBN
mese: CYP
ayi: GRL
koc: FRO
kirlangic: BDI
simsek: EQG
akrep: GAM
aslan: ENG NED CMR SEN MAR SCO SWE NOR FIN BUL LUX CZE GEO IRQ SGP EST BEL
kartal: NGA GER AUT POL TUN MLI EGY MEX USA INA GHA MOL LBY PHI KAZ
ciftkartal: ALB SRB MNE RUS ARM
kaplan: MAS KOR BAN IND SLE COD
fil: CIV THA GUI SRI LAO
boga: ESP ROU ROM MDA
horoz: FRA
kurt: ITA TKM
kilic: KSA OMA HUN GEO
sovalye: MLT
ejderha: WAL CHN VIE BHU BIH
kanguru: AUS
geyik: RSA NAM ZIM
jaguar: PAR GAB BRB
kus: BRA JPN NZL TRI PNG DOM GUA
sahin: UAE KUW QAT SYR CPV
at: BUR MAD
akcaagac: CAN
yonca: IRL
hac: DEN SUI POR MLT GRE TGA
gunes: ARG URU MKD KGZ NEP ATG
yildiz: ISR CHI CUB PAN PUR HKG SOM
ay: TUR ALG AZE PAK MDV UZB
yaba: UKR BRB
gemi: BAH BER VIN
dag: SVN SVK AND LIE TJK LES
capa: NCA SOL
dalga: SCG ISL
kale: GIB SMR
arp: NIR
timsah: TLS
zebra: BOT
balik: SEY
mese: CRO BLR LVA
bugday: LTU
piramit: SUD
palmiye: HAI JAM FIJ VAN COM LBR
yanardag: CRC SLV HON ECU
baykus: ZAM
aslan: ETH KEN`.split('\n').forEach(l => { const [s, r] = l.split(': '); for (const c of r.split(' ')) ULKESIM[c] = ULKESIM[c] || s; });

const HAVUZ = ['harf', 'harf', 'harf', 'harf', 'harf', 'futbol', 'yildiz', 'arma2', 'tac', 'defne', 'kale', 'kule', 'mesale', 'gunes'];
const YEDEK = /\s+(ii|iii|iv|b|c|u-?\d\d|sub-?\d\d|reserves?|juniors?|jong|youth|academy|2|3|castilla|atletic)$/;
const sade = s => String(s || '').toLocaleLowerCase('en').replace(/ı/g, 'i').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const SIMC = new Map(); let ANAK = null;
// B takımı ana takımın simgesini taşısın
const anaTakim = t => { const q = sade(t.short), r = q.replace(YEDEK, ''); if (q === r || !t.c && t.c !== 0) return null; if (!ANAK) { ANAK = new Map(); for (const k in DB.K) { const x = DB.K[k]; ANAK.set(x.c + sade(x.short), x); } } const x = ANAK.get(t.c + r); return x && x !== t ? x : null; };
const simgeBul = t => {
  if (t.nat) return [ULKESIM[t.code] || 'yildiz', 'u']; const ul = typeof DB !== 'undefined' && DB.C && DB.C[t.c] ? DB.C[t.c].nat || DB.C[t.c].code : '', o = KULUPSIM[t.short + '@' + ul] || KULUPSIM[t.short]; if (o) return [o, 'o'];
  const a = anaTakim(t); if (a) return [simge(a), 'b'];
  const nk = sade(t.nick), ad = sade(t.short + ' ' + (t.n || '')); if (nk && nk !== sade(t.short) && !/https?|www|january|february|march |april|june|july|august|september|october|november|december/.test(nk)) for (const [s, r] of SOZSIM) if (r.test(nk)) return [s, 'l'];
  for (const [s, r] of SOZSIM) if (s !== 'hac' && r.test(ad)) return [s, 'a'];
  const R = seeded((t.n || t.short) + 'simge'); return [HAVUZ[(R() * HAVUZ.length) | 0], 'h'];
};
const simge = t => { const k = t.id ?? t.short; let v = SIMC.get(k); if (!v) SIMC.set(k, v = simgeBul(t)); return v[0]; };

// ---------- çerçeve ----------
// d: dış hat, y: simgenin orta yüksekliği, r: simge yarıçapı
const KALKAN = [
  { d: 'M24 1.500 44 7v18c0 10.500-8 17.500-20 21.500C12 42.500 4 35.500 4 25V7z', y: 22, r: 13.5 },
  { d: 'M24 1.500a22.500 22.500 0 1 1 0 45 22.500 22.500 0 0 1 0-45z', y: 24, r: 14, o: 1 },
  { d: 'M4.500 3h39v24c0 10-8 14-19.500 19.500C12.500 41 4.500 37 4.500 27z', y: 21.5, r: 14 },
  { d: 'M24 1.500c6 4.500 12.500 5.500 19.500 4.500 2.500 19-2 33-19.500 40.500C6.500 39 2 25 4.500 6c7 1 13.500 0 19.500-4.500z', y: 22, r: 13.5 },
  { d: 'M24 1.500 44 12.500v23L24 46.500 4 35.500v-23z', y: 24, r: 13.5 },
  { d: 'M4 4c4 1 7 0 9-2 3 2 8 2 11-.500 3 2.500 8 2.500 11 .500 2 2 5 3 9 2-1 5-1 9 0 14 2 14-8 23-20 28.500C12 41 2 32 4 18c1-5 1-9 0-14z', y: 21.5, r: 13.5 },
  { d: 'M7 3h34c0 3 1 5 4 6-3 7-1 11-1 17 0 11-9 17-20 20.500C13 43 4 37 4 26c0-6 2-10-1-17 3-1 4-3 4-6z', y: 21.5, r: 13.5 },
  { d: 'M24 1.500c11 0 18 8 18 20 0 12-7 21-18 25C13 42.500 6 33.500 6 21.500c0-12 7-20 18-20z', y: 22, r: 12.8 },
  { d: 'M5 3h38v26c0 8-5 11-11 12-4 .700-7 2.500-8 5.500-1-3-4-4.800-8-5.500C10 40 5 37 5 29z', y: 21.5, r: 14, k: 2.6 },
  { d: 'M24 1.500 31 6h12v13l3.500 6-3.500 6v3c-6 3-13 7-19 12.500C18 41 11 37 5 34v-3l-3.500-6L5 19V6h12z', y: 21.5, r: 13, s: 1 },
  { d: 'M12 2h24l10 10v14c0 9-9 16-22 20.500C11 42 2 35 2 26V12z', y: 21.5, r: 14 },
  { d: 'M24 1.500 46.500 24 24 46.500 1.500 24z', y: 24, r: 10.8, z: 1 },
];
const DESEN = { plain: '', stripes: 'M7 0h6.800v48H7zM20.600 0h6.800v48h-6.800zM34.200 0H41v48h-6.800z', hoops: 'M0 8h48v7H0zM0 22h48v7H0zM0 36h48v7H0z', half: 'M24 0h24v48H24z', sash: 'M0 36 36 0h12v3L3 48H0z', check: 'M0 0h16v16H0zM32 0h16v16H32zM16 16h16v16H16zM0 32h16v16H0zM32 32h16v16H32z', chest: 'M0 17h48v14H0z', sleeve: 'M0 0h10v48H0zM38 0h10v48H38z', mid: 'M16 0h16v48H16z', pins: 'M8 0h2v48H8zM14 0h2v48h-2zM20 0h2v48h-2zM26 0h2v48h-2zM32 0h2v48h-2zM38 0h2v48h-2z', yoke: 'M0 0h48v15H0z', dort: 'M0 0h24v24H0zM24 24h24v24H24z', capraz: 'M0 0h9l39 39v9h-9L0 9z', cati: 'M0 40 24 20l24 20v8H0z' };
let crN = 0; const initials = n => { const w = String(n).replace(/[.'’]/g, '').split(/[\s-]+/).filter(x => x && !/^(FC|CF|AC|AS|SC|SK|FK|CD|UD|RC|SV|VfB|VfL|TSV|1|de|the|of|BK|IF|AFC)$/i.test(x)); return (w.length > 1 ? w.slice(0, 2).map(x => x[0]).join('') : (w[0] || String(n)).slice(0, 1)).toLocaleUpperCase('tr'); };
const yakin = (a, b) => cdist(a, b) < 95 || Math.abs(luma(a) - luma(b)) < .17;
const simgeCiz = (nm, x, y, r, f, z, a) => { const k = r / 24, c = { F: f, C: z, A: a, S: f, X: z, B: a }; return `<g transform="translate(${(x - r).toFixed(2)} ${(y - r).toFixed(2)}) scale(${k.toFixed(3)})">${SIMGE[nm].map(l => { const p = 'SXB'.includes(l.t) ? `<path d="${l.d}" fill="none" stroke="${c[l.t]}" stroke-width="${l.w}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${l.d}" fill="${c[l.t]}"/>`; return l.m ? p + `<g transform="matrix(-1 0 0 1 48 0)">${p}</g>` : p; }).join('')}</g>`; };
// Kulübe özgü seçimler: aynı kulüp her yerde aynı armayı alır
const armaPlan = t => {
  const an = !t.nat && anaTakim(t) || t, OZ = !t.nat && (simge(an), SIMC.get(an.id ?? an.short)[1] === 'o'), R = seeded((an.n || an.short || '') + '|' + (an.c ?? '') + 'arma2'), k = t.kits && t.kits[0], a = t.c1 || '#1b3a5c', c3 = t.kits && t.kits[0] && t.kits[0].c3; let b = t.c2 || '#ffffff'; if (cdist(a, b) < 60) b = luma(a) > .5 ? '#14304a' : '#ffffff';
  let pat = k && k.pat && k.pat !== 'plain' && DESEN[k.pat] !== undefined ? k.pat : 'plain'; const sh = t.nat ? [0, 2, 5, 6, 8][(R() * 5) | 0] : OZ ? (R() * KALKAN.length) | 0 : [0, 1, 2, 3, 4, 5, 6, 7, 8, 10][(R() * 10) | 0], K = KALKAN[sh], v = R(); let lay;
  if (K.o) lay = 'halka'; else if (K.z) lay = 'kenar'; else if (t.nat) lay = 'serit'; else if (pat !== 'plain') lay = v < .5 || K.s ? 'orta' : 'bas'; else lay = v < .24 ? K.s ? 'kenar' : 'bas' : v < .44 ? 'kurdele' : v < .6 ? 'kenar' : v < .78 ? 'orta' : 'taban';
  if (!OZ && !t.nat) lay = lay === 'orta' ? 'bas' : lay === 'kenar' ? 'kurdele' : lay;
  if (pat === 'plain' && lay === 'orta') pat = ['half', 'dort', 'capraz', 'cati', 'mid'][(R() * 5) | 0];
  // simge zemini ve renkleri
  const g = a, f = [b, c3, luma(a) > .55 ? '#0f1c2c' : '#ffffff', luma(a) > .5 ? '#0b1420' : '#ffffff'].find(c => c && !yakin(c, g)) || (luma(a) > .5 ? '#0b1420' : '#ffffff'), ac = [c3, b, '#f2c230', '#d8262f', '#ffffff'].find(c => c && !yakin(c, g) && cdist(c, f) > 90) || mixc(f, g, .4);
  return { a, b, g, f, ac, pat, sh, lay, sym: simge(t), sus: (R() * 4) | 0, yil: +t.fd > 1840 ? String(t.fd) : '', kod: String(t.code || initials(t.short || t.n)).slice(0, 3).toLocaleUpperCase('en') };
};
// Telifi bitmiş tarihî logolar (eskilogo.js). Önce oyuncunun yüklediği görsel, sonra tarihî logo, o da yoksa çizim
const armaKaynak = t => logos[t.id] || t.src || (!t.nat && typeof ESKILOGO !== 'undefined' ? eskiLogo(t) : '');
const eskiLogo = t => { const x = ESKILOGO[t.id] || ESKILOGO[(anaTakim(t) || {}).id]; return x ? x[0] : ''; };
const PLANC = new Map();
const crest = (t, s = 40) => {
  if (!t) return ''; const src = armaKaynak(t); if (!src && t.nat && typeof milliArma === 'function') return milliArma(t, s); if (src) return `<img class="logo" src="${esc(src)}" width="${s}" height="${s}" alt="">`;
  const key = (t.id ?? '') + '|' + t.short + t.c1 + t.c2; let p = PLANC.get(key); if (!p) PLANC.set(key, p = armaPlan(t));
  const i = 'k' + ++crN, K = KALKAN[p.sh], big = s >= 56, { a, b, g, f, ac } = p, ko = luma(b) > .55 ? '#0b1420' : '#ffffff', kenar = luma(a) > .8 && luma(b) > .8 ? '#14304a' : b; let x = K.d, y = K.y, r = K.r, in1 = '', on = '';
  const yaz = (m, yy, z, c, ls = .4) => big ? `<text x="24" y="${yy}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${z}" letter-spacing="${ls}" fill="${c}">${esc(m)}</text>` : '';
  in1 = `<path fill="${a}" d="M0 0h48v48H0z"/>`;
  if (s < 50) { if (p.pat !== 'plain' && p.lay !== 'halka' && p.lay !== 'serit') { const w = p.pat === 'half' ? 'M24 0h24v48H24z' : p.pat === 'hoops' ? 'M0 0h48v9H0zM0 39h48v9H0z' : 'M0 0h9.500v48H0zM38.500 0H48v48h-9.500z'; in1 += `<path fill="${b}" d="${w}"/>`; if (p.pat === 'half') on = `<circle cx="24" cy="${y}" r="15.500" fill="${g}"/>`; r = Math.min(r, 12.6); } else if (p.lay === 'halka') { in1 = `<path fill="${b}" d="M0 0h48v48H0z"/><circle cx="24" cy="24" r="18.500" fill="${a}"/>`; r = 14; } }
  else if (p.lay === 'halka') { in1 = `<path fill="${b}" d="M0 0h48v48H0z"/>`; on = `<circle cx="24" cy="24" r="16" fill="${a}" stroke="${ko}" stroke-width=".7"/>`; r = 11.6; if (big) { const ad = String(t.short).replace(/\s+(II|B)$/, '').toLocaleUpperCase('tr').slice(0, 20), z = Math.min(5, 62 / ad.length); on += `<path id="${i}t" d="M5.900 24.500a18.100 18.100 0 0 1 36.200 0" fill="none"/><text font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${z.toFixed(2)}" letter-spacing=".35" fill="${ko}"><textPath href="#${i}t" startOffset="50%" text-anchor="middle">${esc(ad)}</textPath></text>` + yaz(p.yil || p.kod, 45, 4.4, ko, .6) + `<g fill="${ko}"><circle cx="5.500" cy="28.500" r=".9"/><circle cx="42.500" cy="28.500" r=".9"/></g>`; } }
  else if (p.lay === 'serit') { const c3 = t.kits && t.kits[0] && t.kits[0].c3 || b; in1 += `<path fill="${b}" d="M0 0h48v11H0z"/><path fill="${c3}" d="M32 0h16v11H32z"/><path fill="${a}" d="M0 0h16v11H0z"/><path fill="${f}" d="M0 10.500h48v1.400H0z"/>`; y = 26; r = 11.5; }
  else if (p.lay === 'bas') { in1 += `<path fill="${b}" d="${p.pat === 'plain' ? '' : DESEN[p.pat]}"/><path fill="${b}" d="M0 0h48v13H0z"/><path fill="${a}" d="M0 13h48v1.300H0z"/>`; on = yaz(p.kod, 11, 7.4, ko, 1); y = 28; r = 10.6; if (p.pat !== 'plain') { r = 9; in1 += `<circle cx="24" cy="28" r="12" fill="${g}" stroke="${f}" stroke-width="1"/>`; } if (!big) on = `<g fill="${ko}"><circle cx="24" cy="8" r="1.900"/><circle cx="16.500" cy="8" r="1.500"/><circle cx="31.500" cy="8" r="1.500"/></g>`; }
  else if (p.lay === 'orta') { in1 += `<path fill="${b}" d="${DESEN[p.pat]}"/>`; r = 11; on = p.sus % 2 ? `<circle cx="24" cy="${y}" r="14.300" fill="${g}" stroke="${f}" stroke-width="1.300"/>` : `<path d="M11.500 ${y - 13}h25v14c0 7-5 10-12.500 13.500C16.500 ${y + 11} 11.500 ${y + 8} 11.500 ${y + 1}z" fill="${g}" stroke="${f}" stroke-width="1.300"/>`; if (!(p.sus % 2)) y -= .8; }
  else if (p.lay === 'kurdele') { const u = K.k || 0; r = K.r - 2.2 - u * .5; y -= 2.6 + u * .6; on = `<path d="M2 ${32.5 - u}c14 4 30 4 44 0v8c-14 4-30 4-44 0z" fill="${b}" stroke="${g}" stroke-width=".8"/>` + yaz(p.yil || p.kod, 41.6 - u, 6, ko, 1.2); }
  else if (p.lay === 'taban') { in1 += p.sus < 2 ? `<path fill="${b}" d="M0 33.500h48V48H0z"/>` : `<path fill="${b}" d="M0 34c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 12 0v14H0z"/>`; y -= 3.8; r -= 1.6; on = yaz(p.kod, 41.4, 6, ko, .8); }
  else { in1 = `<path fill="${b}" d="M0 0h48v48H0z"/>`; const q = K.z ? .8 : .84, o = 24 * (1 - q), oy = K.z || p.sh === 4 ? o : 23 * (1 - q); on = `<path d="${x}" transform="translate(${o.toFixed(2)} ${oy.toFixed(2)}) scale(${q})" fill="${a}"/>`; r = K.r * (K.z ? .96 : .86); }
  const st = p.sym === 'harf' ? `<text x="24" y="${(y + r * .66).toFixed(1)}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${(r * (initials(t.short).length > 1 ? 1.75 : 2.1)).toFixed(1)}" letter-spacing="-.6" fill="${f}">${esc(initials(t.short || t.n))}</text>` : simgeCiz(p.sym, 24, y, r, f, g, ac);
  return `<svg class="arma" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><clipPath id="${i}"><path d="${x}"/></clipPath><g clip-path="url(#${i})">${in1}${on}<path fill="#fff" opacity=".09" d="M0 0h24v48H0z"/></g>${st}<path d="${x}" fill="none" stroke="${kenar}" stroke-width="2.400"/><path d="${x}" fill="none" stroke="#0b1a2b" stroke-width=".9"/></svg>`;
};
// Sahadaki formaya basılacak küçük resim (hazır olana kadar null)
const ARMAR = new Map(); const armaResim = t => {
  if (!t) return null; const k = (t.id ?? t.short) + (logos[t.id] ? '*' : ''); let v = ARMAR.get(k); if (v === undefined) {
    ARMAR.set(k, null); const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = 64 / Math.max(m.naturalWidth || 64, m.naturalHeight || 64), w = (m.naturalWidth || 64) * q, h = (m.naturalHeight || 64) * q; c.getContext('2d').drawImage(m, 32 - w / 2, 32 - h / 2, w, h); ARMAR.set(k, c); };
    m.src = armaKaynak(t) || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(crest(t, 40).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  } return v || null;
};
