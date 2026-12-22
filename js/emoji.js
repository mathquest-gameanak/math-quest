/* Math Quest — ikon pixel pengganti emoji (2026-12-22, GDD §8 "Ikon").
   Emoji bawaan HP/iPad/laptop gambarnya berbeda-beda (mis. 🪙 di Android vs iPad, atau kotak kosong di HP lama).
   Di sini emoji yang sering dipakai digambar ulang sebagai ikon 16×16 bergaya game (garis tepi gelap, palet game).
   Cara kerja: pengamat DOM (MutationObserver) mengganti emoji yang dikenal di SEMUA teks halaman dengan
   <img class="emo" alt="emoji">, jadi kode lain tetap boleh menulis emoji biasa ("🪙 120"). Emoji yang belum
   punya ikon tetap tampil seperti biasa. Teks di <textarea>/<option>/<title>/SVG tidak diubah.
   Catatan untuk kode lain: jangan membaca ulang textContent yang berisi emoji (emoji sudah menjadi gambar);
   simpan teks aslinya di variabel. */
'use strict';
window.MQ = window.MQ || {};

MQ.Emoji = (() => {
  const {grid} = MQ.Pix;
  const N = 16;
  // palet game (sama dengan sprite lain)
  const C = {k: '#1a1c2c', w: '#f4f4f4', i: '#c7d3de', s: '#94b0c2', S: '#566c86', d: '#333c57', n: '#29366f',
             y: '#ffcd75', Y: '#fff3b0', o: '#ef7d57', r: '#e43b44', R: '#b13e53', p: '#f4a3c8', v: '#b06fd0', P: '#5d275d',
             g: '#38b764', l: '#a7f070', G: '#257179', b: '#41a6f6', B: '#3b5dc9', c: '#73eff7',
             t: '#ab5236', T: '#6d4b27', e: '#d4a373', f: '#ffd8b0'};
  /** Ikon dari 16 baris × 16 huruf (huruf = warna C, '.' = kosong), lalu garis tepi. */
  const R = lines => grid(N, N).rows(0, 0, lines, C).outline();
  /** Isi poligon (titik pusat piksel di dalam). */
  function poly(P, pts, c) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = x + 0.5, py = y + 0.5;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) P.px(x, y, c);
    }
    return P;
  }
  const starPts = (cx, cy, ro, ri) => Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

  /* Lencana Mahir (🥉🥈🥇): pita merah-biru + piringan; A = warna utama, H = kilap, D = bayangan */
  const MEDAL = (a, h, d) => [
    '................',
    '...rr......bb...',
    '...rrr....bbb...',
    '....rrr..bbb....',
    '.....rrrbbb.....',
    '......rbbb......',
    '.....AAAAAA.....',
    '....AHHAAAAA....',
    '...AHAAAAAAAD...',
    '...AHAAAAAAAD...',
    '...AAAAAAAAAD...',
    '...AAAAAAAADD...',
    '....AAAAAADD....',
    '.....ADDDDD.....',
    '................',
    '................'].map(l => l.replace(/A/g, a).replace(/H/g, h).replace(/D/g, d));
  const DRAW = {
    /* ===== Ikon pelajaran 🎓 Kelas (2026-12-22) ===== */
    croc() { // 🐊 Lebih Besar, Lebih Kecil: mulut buaya terbuka (seperti tanda <), gigi putih, mata di rahang atas
      const P = grid(N, N);
      poly(P, [[4, 8], [10, 5.5], [10, 10.5]], C.r);                                 // dalam mulut
      poly(P, [[1, 7], [12.5, 1.5], [14.5, 3.5], [4.5, 8.6]], C.g);                  // rahang atas
      poly(P, [[1, 9], [4.5, 7.4], [14.5, 12.5], [12.5, 14.5]], C.g);                // rahang bawah
      poly(P, [[2, 9.8], [4.5, 8.6], [13.5, 13.2], [12.5, 14.5]], C.l);              // perut terang
      [[7, 7], [10, 5], [13, 4]].forEach(([x, y]) => P.px(x, y, C.w));               // gigi atas
      [[7, 9], [10, 11], [13, 12]].forEach(([x, y]) => P.px(x, y, C.w));             // gigi bawah
      P.px(4, 5, C.w).px(5, 5, C.w).px(5, 4, C.k);                                    // mata
      return P.outline();
    },
    blank() { // □ Mengisi Kotak Kosong: kotak putih bertanda tanya
      const P = grid(N, N).rect(2, 2, 12, 12, C.w).rect(3, 12, 11, 1, C.i).rect(12, 3, 1, 10, C.i);
      ['.bbb.', 'b...b', '....b', '...b.', '..b..', '.....', '..b..'].forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'b') P.px(5 + i, 4 + j, C.B); }));
      return P.outline();
    },
    bond() { // 🔗 Pasangan Bilangan: diagram ikatan bilangan (1 atas, 2 bawah)
      const P = grid(N, N);
      [[8, 4], [4, 12], [12, 12]].forEach(([x0, y0], i) => { // garis penghubung dulu
        if (i) for (let t = 0; t <= 1; t += 0.05) P.px(8 + (x0 - 8) * t, 4 + (y0 - 4) * t, C.S); });
      P.ell(8, 4, 3.2, 3.2, C.y).ell(4, 12, 3.2, 3.2, C.c).ell(12, 12, 3.2, 3.2, C.p);
      return P.outline();
    },
    pattern() { // 🔴 Pola: merah-biru-merah berulang
      const P = grid(N, N);
      [[3, C.r], [8, C.b], [13, C.r]].forEach(([x, c]) => P.ell(x, 8, 2.1, 2.6, c));
      [[2.2, C.p], [7.2, C.c], [12.2, C.p]].forEach(([x, c]) => P.px(x, 7, c)); // kilap
      return P.outline();
    },
    sticks() { // 🥢 Puluhan & Satuan: seikat 10 lidi + 1 lidi
      const P = grid(N, N).rect(2, 2, 7, 12, C.e);
      [3, 5, 7].forEach(x => P.rect(x, 2, 1, 12, C.t));
      P.rect(2, 7, 7, 2, C.r).rect(12, 2, 2, 12, C.e).rect(13, 2, 1, 12, C.t);
      return P.outline();
    },
    shapes() { // 🔷 Mengelompokkan Bentuk: lingkaran, persegi, segitiga
      const P = grid(N, N).ell(4.5, 4.5, 2.8, 2.8, C.y).rect(9, 2, 5, 5, C.r);
      poly(P, [[8, 8], [13.5, 14.5], [2.5, 14.5]], C.b);
      return P.outline();
    },
    tangram() { // 🧩 Menyusun Bangun Datar: 2 segitiga jadi persegi
      const P = grid(N, N);
      poly(P, [[2, 2], [14, 2], [2, 14]], C.y); poly(P, [[14, 2], [14, 14], [2, 14]], C.b);
      for (let i = 0; i < 12; i++) P.px(13 - i, 2 + i, C.k);
      return P.outline();
    },
    ten() { // 🔟 Bilangan 11–20: tombol angka 10
      const P = grid(N, N).rect(1, 2, 14, 12, C.b).rect(1, 2, 14, 1, C.c).rect(1, 13, 14, 1, C.B);
      P.rect(4, 5, 2, 6, C.w).px(3, 6, C.w);                             // 1
      P.rect(8, 5, 4, 1, C.w).rect(8, 10, 4, 1, C.w).rect(8, 5, 1, 6, C.w).rect(11, 5, 1, 6, C.w); // 0
      return P.outline();
    },
    domino() { // 👯 Dobel: domino kembar 3 | 3
      const P = grid(N, N).rect(1, 4, 14, 8, C.w).rect(1, 11, 14, 1, C.i).rect(7, 4, 2, 8, C.s);
      [[2, 5], [4, 7], [6, 9], [9, 5], [11, 7], [13, 9]].forEach(([x, y]) => P.px(x, y, C.d)); // 3 titik tiap sisi
      return P.outline();
    },
    frog() { // 🐸 Loncat 10 & 100
      const P = grid(N, N).ell(4, 5, 2.6, 2.6, C.g).ell(11.5, 5, 2.6, 2.6, C.g).ell(8, 10, 7, 4.6, C.g);
      P.ell(8, 12, 4.5, 2, C.l);                                           // perut
      P.ell(4, 4.6, 1.4, 1.4, C.w).ell(11.5, 4.6, 1.4, 1.4, C.w).px(4, 5, C.k).px(12, 5, C.k);
      P.rect(5, 9, 6, 1, C.G).px(4, 8, C.G).px(11, 8, C.G);                 // senyum
      return P.outline();
    },
    beaker() { // 🥛 Liter & Desiliter: gelas ukur berisi susu
      const P = grid(N, N).rect(4, 2, 8, 13, C.c).rect(4, 6, 8, 9, C.w).rect(10, 6, 1, 9, C.i);
      [5, 8, 11].forEach(y => P.rect(4, y, 3, 1, C.b));                  // garis takaran
      P.rect(12, 4, 2, 1, C.c);                                            // bibir tuang
      return P.outline();
    },
    basket() { // 🧺 Arti Perkalian: keranjang berisi apel (kelompok sama banyak)
      const P = grid(N, N).ell(4.5, 6.5, 2.2, 2.2, C.r).ell(8, 5.5, 2.2, 2.2, C.r).ell(11.5, 6.5, 2.2, 2.2, C.r);
      [[4, 4], [8, 3], [12, 4]].forEach(([x, y]) => P.px(x, y, C.g));       // tangkai daun
      poly(P, [[1, 8], [15, 8], [13, 14.5], [3, 14.5]], C.t);
      P.rect(1, 8, 14, 1, C.e);
      [10, 12].forEach(y => P.rect(3, y, 10, 1, C.T));                     // anyaman
      [6, 10].forEach(x => P.rect(x, 9, 1, 5, C.T));
      return P.outline();
    },
    cube() { // 📦 Kubus & Balok
      const P = grid(N, N);
      poly(P, [[1.5, 5], [8, 1.5], [14.5, 5], [8, 8.5]], C.f);
      poly(P, [[1.5, 5], [8, 8.5], [8, 15], [1.5, 11.5]], C.e);
      poly(P, [[8, 8.5], [14.5, 5], [14.5, 11.5], [8, 15]], C.t);
      return P.outline();
    },
    bank() { // 🏦 Bilangan sampai 10.000: gedung bank berpilar
      const P = grid(N, N);
      poly(P, [[0.5, 6], [8, 1], [15.5, 6]], C.i);
      P.rect(1, 6, 14, 1, C.s);
      [2, 5, 9, 12].forEach(x => P.rect(x, 7, 2, 6, C.w).rect(x + 1, 7, 1, 6, C.i));
      P.rect(1, 13, 14, 2, C.s).px(8, 4, C.y).px(7, 4, C.y);
      return P.outline();
    },
    bronze: () => R(MEDAL('t', 'o', 'T')),
    silver: () => R(MEDAL('i', 'w', 's')),
    gold: () => R(MEDAL('y', 'Y', 'o')),
    star() {
      const P = poly(grid(N, N), starPts(8, 8.7, 7.6, 3.2), C.y);
      P.recolor(C.y, C.o, (x, y) => x + y > 17 && y > 7);
      P.px(6, 6, C.Y).px(7, 5, C.Y).px(7, 6, C.Y).px(5, 7, C.Y);
      return P.outline();
    },
    glow() { // 🌟 bintang bersinar
      const P = poly(grid(N, N), starPts(8, 9, 6.2, 2.7), C.y);
      P.recolor(C.y, C.o, (x, y) => x + y > 18 && y > 8);
      P.px(7, 7, C.Y).px(6, 8, C.Y).outline();
      [[1, 2], [14, 3], [2, 14], [14, 13]].forEach(([x, y]) => P.px(x, y, C.Y));
      return P;
    },
    coin() {
      const P = grid(N, N);
      P.ell(8, 8, 7, 7, C.y).recolor(C.y, C.o, (x, y) => x + y > 17);
      P.ell(8, 8, 4.6, 4.6, C.Y, (x, y) => x + y < 15).ell(8, 8, 3.4, 3.4, C.y);
      P.rect(7, 5, 2, 6, C.o).rect(6, 6, 4, 1, C.o).rect(6, 9, 4, 1, C.o);
      P.px(4, 4, C.w).px(3, 5, C.w);
      return P.outline();
    },
    gem: () => R([
      '................',
      '................',
      '....cccccccc....',
      '...cwwccccbbb...',
      '..cwccccccbbbb..',
      '.cccccccbbbbbBB.',
      '.bbbbbbbbbbbBBB.',
      '..bbbbbbbbbBBB..',
      '...bbbbbbbBBB...',
      '....bbbbbBBB....',
      '.....bbbBBB.....',
      '......bbBB......',
      '.......bB.......',
      '................',
      '................',
      '................']),
    heart: () => R([
      '................',
      '................',
      '...rrr....rrr...',
      '..rwwrr..rrrrr..',
      '.rwrrrrrrrrrrrr.',
      '.rwrrrrrrrrrrRr.',
      '.rrrrrrrrrrrrRr.',
      '.rrrrrrrrrrrRRr.',
      '..rrrrrrrrrrRr..',
      '...rrrrrrrrRr...',
      '....rrrrrrRr....',
      '.....rrrrRr.....',
      '......rrRr......',
      '.......rr.......',
      '................',
      '................']),
    bolt: () => R([
      '................',
      '.........yyyy...',
      '........yyyy....',
      '.......yYyy.....',
      '......yYyy......',
      '.....yYyy.......',
      '....yyyyyyyy....',
      '...yyyyyyyyy....',
      '.......yyyo.....',
      '......yyyo......',
      '.....yyyo.......',
      '....yyo.........',
      '...yo...........',
      '..o.............',
      '................',
      '................']),
    crown: () => R([
      '................',
      '................',
      '................',
      '..y....yy....y..',
      '.yyy..yyyy..yyy.',
      '.yyy..yyyy..yyy.',
      '.yyyy.yyyy.yyyy.',
      '.yYyyyyyyyyyyyo.',
      '.yYrryyccyyrryo.',
      '.yyrryyccyyrryo.',
      '.yyyyyyyyyyyyyo.',
      '.oooooooooooooo.',
      '................',
      '................',
      '................',
      '................']),
    swords: () => R([
      '................',
      '.s............s.',
      '.ws..........sw.',
      '..ws........sw..',
      '...ws......sw...',
      '....ws....sw....',
      '.....ws..sw.....',
      '......wssw......',
      '......swws......',
      '.....sw..ws.....',
      '..y.sw....ws.y..',
      '...yy......yy...',
      '..tyy......yyt..',
      '.tt..........tt.',
      '................',
      '................']),
    sword: () => R([
      '................',
      '.............ss.',
      '............sws.',
      '...........sws..',
      '..........sws...',
      '.........sws....',
      '........sws.....',
      '.......sws......',
      '..y...sws.......',
      '...y.sws........',
      '....yws.........',
      '....tyy.........',
      '...tt..y........',
      '..tt............',
      '.yy.............',
      '................']),
    lock: () => R([
      '................',
      '................',
      '......SSSS......',
      '.....S....S.....',
      '....S......S....',
      '....S......S....',
      '...yyyyyyyyyy...',
      '...yYYYYYYYYo...',
      '...yYyyyyyyyo...',
      '...yyyykkyyyo...',
      '...yyyykkyyyo...',
      '...yyyyykyyyo...',
      '...yyyyyyyyyo...',
      '...oooooooooo...',
      '................',
      '................']),
    unlock: () => R([
      '................',
      '..........SSSS..',
      '.........S....S.',
      '........S......S',
      '........S.......',
      '........S.......',
      '...yyyyyyyyyy...',
      '...yYYYYYYYYo...',
      '...yYyyyyyyyo...',
      '...yyyykkyyyo...',
      '...yyyykkyyyo...',
      '...yyyyykyyyo...',
      '...yyyyyyyyyo...',
      '...oooooooooo...',
      '................',
      '................']),
    castle: () => R([
      '................',
      '..r.........r...',
      '..rr........rr..',
      '..S.........S...',
      '.s.s.s....s.s.s.',
      '.sssss....sssss.',
      '.siss.s.s.s.issS',
      '.sisssssssssissS',
      '.sissssssssssssS',
      '.sssssskkssssssS',
      '.ssssskkkksssssS',
      '.ssssskkkksssssS',
      '.SSSSSkkkkSSSSSS',
      '................',
      '................',
      '................']),
    gift: () => R([
      '................',
      '...rr......rr...',
      '..r..r....r..r..',
      '...r..rrrr..r...',
      '....rrrrrrrr....',
      '.bbbbbbrrbbbbbb.',
      '.bccbbbrrbbbbBB.',
      '.bbbbbbrrbbbbbB.',
      '..bbbbbrrbbbbB..',
      '..bcbbbrrbbbbB..',
      '..bbbbbrrbbbbB..',
      '..bbbbbrrbbbbB..',
      '..bbbbbrrbbbbB..',
      '..BBBBBRRBBBBB..',
      '................',
      '................']),
    moon: () => R([ // jam tidur (🌙)
      '................',
      '................',
      '......yyyy......',
      '....yyyy........',
      '...yyyY.........',
      '..yyyY..........',
      '..yyyY..........',
      '.yyyyY..........',
      '.yyyyY.......y..',
      '.yyyyyY.....yy..',
      '..yyyyyY..yyyy..',
      '..yyyyyyyyyyy...',
      '...yyyyyyyyy....',
      '.....yyyyy......',
      '................',
      '................']),
    gear: () => R([ // pengaturan (⚙)
      '................',
      '......iiii......',
      '..ii..iiii..ii..',
      '..iiiiiiiiiiii..',
      '...iiiiiiiiii...',
      '...iiiissiiii...',
      '.iiiiis..siiiii.',
      '.iiiis....siiii.',
      '.iiiis....siiss.',
      '.iiiiis..siisss.',
      '...iiiissiisss..',
      '...iiiiiiisss...',
      '..iiiiiissssss..',
      '..ii..ssss..ss..',
      '......ssss......',
      '................']),
    del: () => R([ // tombol hapus papan angka (⌫)
      '................',
      '................',
      '................',
      '.....wwwwwwwwww.',
      '....wwwwwwwwwww.',
      '...wwwwrwwwrwwi.',
      '..wwwwwwrwrwwwi.',
      '.wwwwwwwwrwwwwi.',
      '..wwwwwwrwrwwwi.',
      '...wwwwrwwwrwwi.',
      '....wwwwwwwwwwi.',
      '.....iiiiiiiiii.',
      '................',
      '................',
      '................',
      '................']),
    check: () => R([
      '................',
      '................',
      '............gg..',
      '...........glg..',
      '..........glg...',
      '.........glg....',
      '.gg.....glg.....',
      '.glg...glg......',
      '..glg.glg.......',
      '...glglg........',
      '....glg.........',
      '.....g..........',
      '................',
      '................',
      '................',
      '................']),
    brick() {
      const P = grid(N, N).rect(1, 3, 14, 10, C.r);
      [6, 9].forEach(y => P.rect(1, y, 14, 1, C.e));
      [[5, 3], [11, 3], [3, 7], [9, 7], [6, 10], [12, 10]].forEach(([x, y]) => P.rect(x, y, 1, 3, C.e));
      P.recolor(C.r, C.R, (x, y) => y === 5 || y === 8 || y === 12);
      P.px(2, 4, C.p).px(8, 4, C.p).px(5, 7, C.p).px(2, 10, C.p);
      return P.outline();
    },
    zzz: () => R([
      '................',
      '.........ccccc..',
      '............c...',
      '...........c....',
      '..........c.....',
      '.........ccccc..',
      '................',
      '..cccccc........',
      '......c.........',
      '.....c..........',
      '....c...........',
      '...c............',
      '..cccccc........',
      '................',
      '................',
      '................']),
    scroll: () => R([
      '................',
      '................',
      '..tttttttttttt..',
      '..teeeeeeeeeet..',
      '...YYYYYYYYYY...',
      '...YeeeeeeeYY...',
      '...YYYYYYYYYY...',
      '...YeeeeeYYYY...',
      '...YYYYYYYYYY...',
      '...YeeeeeeeYY...',
      '...YYYYYYYYYY...',
      '..teeeeeeeeeet..',
      '..tttttttttttt..',
      '................',
      '................',
      '................']),
    bag: () => R([
      '................',
      '................',
      '......TTTT......',
      '.....T....T.....',
      '...tttttttttt...',
      '..teeeeeeeeeeT..',
      '..teeeeeeeeeeT..',
      '..tttttyytttTT..',
      '..ttttttttttTT..',
      '..ttTeeeeeTtTT..',
      '..ttTeeeeeTtTT..',
      '..ttTTTTTTTtTT..',
      '..ttttttttttTT..',
      '...TTTTTTTTTT...',
      '................',
      '................']),
    berry: () => R([
      '................',
      '......g..g......',
      '.....gggggg.....',
      '....gglggggg....',
      '...rrrrrrrrrr...',
      '..rrwrrrrrrrrR..',
      '..rrrrYrrrYrrR..',
      '..rYrrrrrrrrrR..',
      '...rrrrYrrrrR...',
      '...rrYrrrrYrR...',
      '....rrrrrrrR....',
      '.....rrYrrR.....',
      '......rrrR......',
      '.......RR.......',
      '................',
      '................']),
    potion: () => R([
      '................',
      '......TTTT......',
      '......TTTT......',
      '.......ii.......',
      '.......ii.......',
      '......iiii......',
      '.....iiiiii.....',
      '....iggggggi....',
      '...igllggggGi...',
      '...igggggggGi...',
      '...iggggggGGi...',
      '....igggGGGi....',
      '.....iiiiii.....',
      '................',
      '................',
      '................']),
    slime: () => R([
      '................',
      '................',
      '................',
      '......gggg......',
      '....gglllggg....',
      '...glwllggggg...',
      '..glwgggggggGg..',
      '..gggkgggkgggG..',
      '.ggggkgggkggggG.',
      '.gggggggggggggG.',
      '.ggggrrrrrgggGG.',
      '.gggggggggggGGG.',
      '..GGGGGGGGGGGG..',
      '................',
      '................',
      '................']),
    sparkle: () => R([
      '................',
      '...........y....',
      '..........yYy...',
      '...........y....',
      '.....y..........',
      '.....y..........',
      '....yYy.........',
      '.yyyYYYyyy......',
      '....yYy.........',
      '.....y......y...',
      '.....y.....yYy..',
      '............y...',
      '................',
      '................',
      '................',
      '................']),
    trophy: () => R([
      '................',
      '................',
      '..yyyyyyyyyyyy..',
      '.yyYYyyyyyyyoyy.',
      '.y.yYyyyyyyyo.y.',
      '.y.yYyyyyyyyo.y.',
      '..yyyyyyyyyyoy..',
      '....yyyyyyyo....',
      '.....yyyyyo.....',
      '......yyyo......',
      '.......yo.......',
      '.......yo.......',
      '.....yyyyoo.....',
      '....tttttttt....',
      '................',
      '................']),
    cal: () => R([
      '................',
      '...S......S.....',
      '..rSrrrrrrSrrr..',
      '..rrrrrrrrrrrr..',
      '..wwwwwwwwwwii..',
      '..wsswsswsswii..',
      '..wwwwwwwwwwii..',
      '..wsswsswsswii..',
      '..wwwwwwwwwwii..',
      '..wsswsswrrwii..',
      '..wwwwwwwwwwii..',
      '..iiiiiiiiiiii..',
      '................',
      '................',
      '................',
      '................']),
    paw() {
      const P = grid(N, N);
      [[3.5, 6.5], [6.5, 3.5], [9.5, 3.5], [12.5, 6.5]].forEach(([x, y]) => P.ell(x, y, 1.7, 2.1, C.t));
      P.ell(8, 11, 4.2, 3.4, C.t).recolor(C.t, C.T, (x, y) => y > 12);
      return P.outline();
    },
    clock() {
      const P = grid(N, N);
      P.ell(3.5, 3.5, 2.3, 2.3, C.r).ell(12.5, 3.5, 2.3, 2.3, C.r);
      P.ell(8, 9, 6.3, 6.3, C.r).ell(8, 9, 5, 5, C.w).ell(8, 9, 5, 5, C.i, (x, y) => x + y > 19);
      P.rect(7, 5, 2, 5, C.k).rect(8, 8, 3, 2, C.k);
      P.px(3, 15, C.S).px(12, 15, C.S);
      return P.outline();
    },
    hourglass: () => R([
      '................',
      '...tttttttttt...',
      '....iiiiiiii....',
      '....iyyyyyyi....',
      '.....iyyyyi.....',
      '......iyyi......',
      '.......ii.......',
      '.......yi.......',
      '......iyyi......',
      '.....iiyyii.....',
      '....iiyyyyii....',
      '....iyyyyyyi....',
      '...tttttttttt...',
      '................',
      '................',
      '................']),
    wip() { // 🚧 papan jalan dibangun
      const P = grid(N, N).rect(1, 4, 14, 6, C.y);
      for (let y = 4; y < 10; y++) for (let x = 1; x < 15; x++) if ((x + y) % 6 < 3) P.px(x, y, C.k);
      P.rect(3, 10, 2, 4, C.S).rect(11, 10, 2, 4, C.S).ell(8, 2.5, 1.6, 1.6, C.o);
      return P.outline();
    },
    fire: () => R([
      '................',
      '.......r........',
      '......rr........',
      '......rro.......',
      '.....rroor..r...',
      '....rrooorr.rr..',
      '...rrooyoorrrr..',
      '...rooyyyoorrr..',
      '..rrooyYyyoorr..',
      '..rooyYYYyyorr..',
      '..rooyYYYYyorr..',
      '..rrooyYYyoorr..',
      '...rrooyyoorr...',
      '....rrrrrrrr....',
      '................',
      '................']),
    phones: () => R([
      '................',
      '................',
      '.....SSSSSS.....',
      '...SS......SS...',
      '..S..........S..',
      '..S..........S..',
      '.S............S.',
      '.rr..........rr.',
      '.rRr........rRr.',
      '.rRr........rRr.',
      '.rRr........rRr.',
      '.rr..........rr.',
      '................',
      '................',
      '................',
      '................']),
    speaker: () => R([
      '................',
      '................',
      '................',
      '.......S........',
      '......SS....c...',
      '.....SiS..c..c..',
      '..SSSiiS...c..c.',
      '..SiiiiS...c..c.',
      '..SiiiiS...c..c.',
      '..SSSiiS...c..c.',
      '.....SiS..c..c..',
      '......SS....c...',
      '.......S........',
      '................',
      '................',
      '................']),
    pencil: () => R([
      '................',
      '............pp..',
      '...........pppp.',
      '..........ippp..',
      '.........yyii...',
      '........yyyy....',
      '.......yyyyo....',
      '......yyyyo.....',
      '.....yyyyo......',
      '....yyyyo.......',
      '...eyyyo........',
      '...eeyo.........',
      '..eeee..........',
      '..kk............',
      '................',
      '................']),
    memo: () => R([
      '................',
      '..wwwwwwwww.....',
      '..wSSSSSSww..pp.',
      '..wwwwwwww..ppp.',
      '..wSSSSSSw.yyp..',
      '..wwwwwwwyyyy...',
      '..wSSSSSyyyy....',
      '..wwwwwyyyyw....',
      '..wSSSyyyyww....',
      '..wwweyyyww.....',
      '..wwkeewwww.....',
      '..wwwwwwwww.....',
      '..iiiiiiiii.....',
      '................',
      '................',
      '................']),
    brain: () => R([
      '................',
      '................',
      '.....pppppp.....',
      '...pppppppppp...',
      '..ppRpppRppppp..',
      '.ppppRppRpppRpp.',
      '.pRRppppppRppRp.',
      '.pppRpppRpppRpp.',
      '.ppppRRppppRppv.',
      '.pRpppppRRpppvv.',
      '..ppRppppppRvv..',
      '...pppppppvvv...',
      '.....ppp.vvv....',
      '................',
      '................',
      '................']),
    shield: () => R([
      '................',
      '................',
      '..ssssssssssss..',
      '..sbbbbbbbbbBs..',
      '..sbcbbbbbbbBs..',
      '..sbcbbyybbbBs..',
      '..sbbbbyybbbBs..',
      '..sbbyyyyyybBs..',
      '...sbbbyybbBs...',
      '...sbbbyybbBs...',
      '....sbbbbbBs....',
      '.....sbbbBs.....',
      '......sbBs......',
      '.......ss.......',
      '................',
      '................']),
    plus() { const P = grid(N, N); P.rect(6, 2, 4, 12, C.g).rect(2, 6, 12, 4, C.g).px(7, 3, C.l).px(3, 7, C.l); return P.outline(); },
    minus() { const P = grid(N, N); P.rect(2, 6, 12, 4, C.r).rect(3, 7, 3, 1, C.p); return P.outline(); },
    times() {
      const P = grid(N, N);
      for (let k = 0; k < 10; k++) { P.rect(2 + k, 2 + k, 3, 2, C.b); P.rect(11 - k, 2 + k, 3, 2, C.b); }
      return P.outline();
    },
    divide() {
      const P = grid(N, N);
      P.rect(2, 7, 12, 3, C.v).ell(8, 3.5, 1.9, 1.9, C.v).ell(8, 13, 1.9, 1.9, C.v);
      return P.outline();
    },
    target() {
      const P = grid(N, N);
      P.ell(8, 8, 7, 7, C.r).ell(8, 8, 5.2, 5.2, C.w).ell(8, 8, 3.4, 3.4, C.r).ell(8, 8, 1.6, 1.6, C.w);
      return P.outline();
    },
    note: () => R([
      '................',
      '................',
      '.........yy.....',
      '.........yyy....',
      '.........y.yy...',
      '.........y..yy..',
      '.........y...y..',
      '.........y......',
      '.........y......',
      '.....yyyyy......',
      '....yyyyyy......',
      '....yyyyyo......',
      '.....yyoo.......',
      '................',
      '................',
      '................']),
    door: () => R([
      '................',
      '....tttttttt....',
      '...tteeeeeeTT...',
      '...teeeeeeeeT...',
      '...teTTTTTTeT...',
      '...teTeeeeTeT...',
      '...teTeeeeTeT...',
      '...teTTTTTTeT...',
      '...teeeeeyyeT...',
      '...teTTTTyyeT...',
      '...teTeeeeTeT...',
      '...teTeeeeTeT...',
      '...teTTTTTTeT...',
      '...TTTTTTTTTT...',
      '................',
      '................']),
    hero: () => R([
      '................',
      '........rr......',
      '.......rrrr.....',
      '......rrRRr.....',
      '.....sssss......',
      '...sssssssss....',
      '..ssssssssssS...',
      '..sskkkkkkkkS...',
      '..skckkkkckkS...',
      '..ssssskkssSS...',
      '..ssssskkssSS...',
      '..sssssssssSS...',
      '..yyyyyyyyyyy...',
      '................',
      '................',
      '................']),
    books: () => R([
      '................',
      '................',
      '................',
      '..BBBBBBBBBBBB..',
      '..BbbbbbbbbbwB..',
      '..BBBBBBBBBBBB..',
      '.rrrrrrrrrrrr...',
      '.rRRRRRRRRRwr...',
      '.rrrrrrrrrrrr...',
      '...gggggggggggg.',
      '...gGGGGGGGGGwg.',
      '...gggggggggggg.',
      '................',
      '................',
      '................',
      '................']),
    book: () => R([
      '................',
      '................',
      '................',
      '..wwww....wwww..',
      '.bwwwwww.wwwwwb.',
      '.bwSSSww.wSSSwb.',
      '.bwwwwww.wwwwwb.',
      '.bwSSSSw.wSSSwb.',
      '.bwwwwww.wwwwwb.',
      '.bwSSSww.wSSwwb.',
      '.bwwwwwwiwwwwwb.',
      '.bbbbbbbbbbbbbb.',
      '........B.......',
      '................',
      '................',
      '................']),
    map() {
      const P = grid(N, N).rect(1, 3, 14, 10, C.Y).rect(5, 3, 1, 10, C.e).rect(10, 3, 1, 10, C.e);
      P.ell(3.5, 6, 2, 1.8, C.g).ell(12.5, 10, 2, 1.6, C.c);
      [[4, 9], [6, 10], [8, 9], [9, 7]].forEach(([x, y]) => P.px(x, y, C.R));
      P.px(11, 4, C.r).px(13, 4, C.r).px(12, 5, C.r).px(11, 6, C.r).px(13, 6, C.r);
      return P.outline();
    },
    triangle() { const P = poly(grid(N, N), [[8, 2], [15, 14], [1, 14]], C.r); P.recolor(C.r, C.R, (x, y) => x > 9 && y > 6); return P.outline(); },
    chart() {
      const P = grid(N, N).rect(1, 2, 14, 12, C.w);
      P.rect(3, 8, 2, 5, C.b).rect(6, 5, 2, 8, C.g).rect(9, 7, 2, 6, C.r).rect(12, 4, 2, 9, C.y).rect(2, 13, 12, 1, C.S);
      return P.outline();
    },
    hammer() {
      const P = grid(N, N).rect(2, 2, 8, 4, C.s).rect(2, 5, 8, 1, C.S).rect(3, 3, 2, 1, C.w);
      for (let k = 0; k < 8; k++) P.px(6 + k, 6 + k, C.t).px(7 + k, 6 + k, C.T);
      return P.outline();
    },
    medal() {
      const P = grid(N, N);
      for (let k = 0; k < 5; k++) { P.rect(3 + k, k, 3, 1, C.b); P.rect(10 - k, k, 3, 1, C.r); }
      P.ell(8, 10.5, 4.8, 4.8, C.y).recolor(C.y, C.o, (x, y) => x + y > 20);
      P.ell(8, 10.5, 2.6, 2.6, C.Y).ell(8, 10.5, 1.6, 1.6, C.y);
      return P.outline();
    },
    ruler() {
      const P = grid(N, N).rect(1, 5, 14, 5, C.y).rect(1, 9, 14, 1, C.o);
      for (let x = 2; x < 14; x += 2) P.rect(x, 5, 1, x % 4 ? 2 : 3, C.k);
      return P.outline();
    },
    up() {
      const P = grid(N, N).rect(1, 1, 14, 14, C.b).rect(1, 1, 14, 1, C.c);
      poly(P, [[8, 3], [13, 8.5], [10, 8.5], [10, 13], [6, 13], [6, 8.5], [3, 8.5]], C.w);
      return P.outline();
    },
    dragon: () => R([
      '................',
      '................',
      '...o.......o....',
      '...oo.....oo....',
      '...rrrrrrrrr....',
      '..rrrrrrrrrrr...',
      '..rwkrrrrwkrr...',
      '..rwwrrrrwwrrr..',
      '..rrrrrrrrrrrrr.',
      '..rrrryyyyyrrkr.',
      '..rrryyyyyyrrrr.',
      '...rrrRRRRrrrr..',
      '....RRRRRRRRR...',
      '................',
      '................',
      '................']),
    apple: () => R([
      '................',
      '........T.......',
      '.......T.gg.....',
      '.......Tggg.....',
      '...rrrrrrrrrr...',
      '..rwwrrrrrrrrR..',
      '..rwrrrrrrrrrR..',
      '..rrrrrrrrrrrR..',
      '..rrrrrrrrrrrR..',
      '..rrrrrrrrrrRR..',
      '...rrrrrrrrRR...',
      '...rrrrrrrRRR...',
      '....rrRRrRRR....',
      '................',
      '................',
      '................']),
    dress: () => R([
      '................',
      '.....p....p.....',
      '.....pp..pp.....',
      '......pppp......',
      '.....pppppp.....',
      '.....pwppppp....',
      '......pppp......',
      '.....pppppp.....',
      '....ppppppppp...',
      '...ppppppppvv...',
      '..pppppppppvvv..',
      '.pppppppppvvvvv.',
      '.ppppppppvvvvvv.',
      '................',
      '................',
      '................']),
    flag: () => R([
      '................',
      '..S.............',
      '..Srrrrr........',
      '..Srrrrrrrr.....',
      '..SrrrrrrrrrR...',
      '..SrrrrrrrRR....',
      '..SrrrrrRR......',
      '..SrrRR.........',
      '..S.............',
      '..S.............',
      '..S.............',
      '..S.............',
      '.SSS............',
      '................',
      '................',
      '................']),
    house: () => R([
      '................',
      '.......r........',
      '......rrr.......',
      '.....rrrrr..SS..',
      '....rrrrrrr.SS..',
      '...rrrrrrrrrSS..',
      '..rrrrrrrrrrrr..',
      '.rrrrrrrrrrrrrr.',
      '..ffffffffffee..',
      '..fccfffffccee..',
      '..fccfftTfccee..',
      '..ffffftTffeee..',
      '..ffffftTffeee..',
      '..eeeeeeeeeeee..',
      '................',
      '................']),
    repeat() {
      const P = grid(N, N).ell(8, 8, 6.5, 6.5, C.g).ell(8, 8, 4, 4, null);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x >= 8 && y < 6) || (x < 8 && y > 9)) P.px(x, y, null);
      [[8, 1, 5], [9, 2, 3], [10, 3, 1]].forEach(([x, y, h]) => P.rect(x, y, 1, h, C.g));      // panah atas →
      [[7, 10, 5], [6, 11, 3], [5, 12, 1]].forEach(([x, y, h]) => P.rect(x, y, 1, h, C.g));     // panah bawah ←
      P.recolor(C.g, C.l, (x, y) => y < 5 && x < 8);
      return P.outline();
    },
    pause() { const P = grid(N, N).rect(4, 3, 3, 10, C.w).rect(9, 3, 3, 10, C.w); return P.outline(); },
    skip() {
      const P = poly(grid(N, N), [[2, 3], [7, 8], [2, 13]], C.w);
      poly(P, [[7, 3], [12, 8], [7, 13]], C.w).rect(12, 3, 2, 10, C.w);
      return P.outline();
    },
    tower: () => R([
      '................',
      '.......vv.......',
      '......vvvv......',
      '.....vvvvvP.....',
      '....vvvvvvPP....',
      '...vvvvvvvPPP...',
      '....ssssssSs....',
      '....sssssyss....',
      '....ssssssSs....',
      '....syssssSs....',
      '...sssssssSSs...',
      '...sssssssSSs...',
      '...ssssddssSs...',
      '..sssssddssSSs..',
      '................',
      '................']),
    grad: () => R([
      '................',
      '................',
      '.......SS.......',
      '.....SSSSSS.....',
      '...SSSSSSSSSS...',
      '.ddSSSSSSSSSSdd.',
      '...dddddddddd.y.',
      '.....dddddd...y.',
      '....nnnnnnnn..y.',
      '....nnnnnnnn.yyy',
      '.....nnnnnn..yyy',
      '................',
      '................',
      '................',
      '................',
      '................']),
    /* ----- ikon area peta (2026-12-22) ----- */
    flower() {
      const P = grid(N, N);
      [[8, 3.5], [12.5, 6.5], [11, 12], [5, 12], [3.5, 6.5]].forEach(([x, y]) => P.ell(x, y, 2.8, 2.8, C.y));
      P.recolor(C.y, C.o, (x, y) => x + y > 19);
      P.ell(8, 8.3, 2.6, 2.6, C.o).ell(8, 8.3, 1.4, 1.4, C.t).px(7, 2, C.Y).px(3, 6, C.Y);
      return P.outline();
    },
    pine: () => R([
      '................',
      '.......gg.......',
      '......glgg......',
      '.....glgggg.....',
      '......gggg......',
      '.....glgggGg....',
      '....glgggggGg...',
      '.....ggggGGg....',
      '....glggggGGg...',
      '...glggggggGGg..',
      '..gggggggggGGGg.',
      '.......tT.......',
      '.......tT.......',
      '......tttT......',
      '................',
      '................']),
    mountain() {
      const P = poly(grid(N, N), [[6, 2], [11, 9], [13, 7], [16, 14], [0, 14]], C.s);
      P.recolor(C.s, C.S, (x, y) => x > 6 && y > 5);
      poly(P, [[6, 2], [8.4, 5.6], [6.8, 5], [5.4, 6], [4, 5.4]], C.w);
      return P.outline();
    },
    wave: () => R([
      '................',
      '................',
      '................',
      '................',
      '..ww......ww....',
      '.wccw....wccw...',
      '.cbbcc..ccbbcc..',
      '.bbbbbccbbbbbbc.',
      '.bbbbbbbbbbbbbb.',
      '.bbBbbbbbbBbbbb.',
      '.bbbbbbbbbbbbbb.',
      '.BbbbbBbbbbbbBb.',
      '.BBBBBBBBBBBBBB.',
      '................',
      '................',
      '................']),
    hole() { const P = grid(N, N).ell(8, 9.5, 7, 4, C.T).ell(8, 9.5, 5.6, 2.9, C.k).ell(8, 8.6, 5, 1.6, C.d); return P.outline(); },
    boat: () => R([
      '................',
      '.......S........',
      '.......Sw.......',
      '.......Sww......',
      '......wSwww.....',
      '.....wwSwwww....',
      '....wwwSwwwwi...',
      '...wwwwSwwwwii..',
      '..iiiiiSiiiiii..',
      '.......S........',
      '.ttttttttttttttt',
      '..teeeeeeeeeeT..',
      '...ttttttttttT..',
      '..bbcbbbbbcbbb..',
      '................',
      '................']),
    hundred: () => R([
      '................',
      '................',
      '................',
      '..r...rrr..rrr..',
      '.rr..r...rr...r.',
      '..r..r...rr...r.',
      '..r..r...rr...r.',
      '..r..r...rr...r.',
      '..r..r...rr...r.',
      '.rrr..rrr..rrr..',
      '................',
      '.rrrrrrrrrrrrr..',
      '...rrrrrrrrrrrr.',
      '................',
      '................',
      '................']),
    pizza() {
      const P = poly(grid(N, N), [[2, 2], [14, 5], [5, 14]], C.y);
      poly(P, [[1, 1], [15, 4.5], [14, 6.2], [2.2, 2.8]], C.t);
      [[6, 6], [9, 7], [6, 10]].forEach(([x, y]) => P.ell(x + 0.5, y + 0.5, 1.4, 1.4, C.r));
      P.px(4, 5, C.g).px(10, 9, C.g);
      return P.outline();
    },
    factory: () => R([
      '................',
      '..........SS....',
      '..........SS....',
      '...i......SS....',
      '..iii.....SS....',
      '..ss......SS....',
      '..ss.r...rSS....',
      '..ssrr..rrss....',
      '.ssrrrrrrrrrrrr.',
      '.srrrrrrrrrrrrR.',
      '.srrcccrcccrrrR.',
      '.srrcccrcccrrrR.',
      '.srrrrrrrrrrrrR.',
      '.RRRRRRRRRRRRRR.',
      '................',
      '................']),
    snow: () => R([
      '................',
      '.......c........',
      '.....c.c.c......',
      '..c...ccc...c...',
      '...c...c...c....',
      '....c..c..c.....',
      '.c...c.c.c...c..',
      '..cccccwccccc...',
      '.c...c.c.c...c..',
      '....c..c..c.....',
      '...c...c...c....',
      '..c...ccc...c...',
      '.....c.c.c......',
      '.......c........',
      '................',
      '................']),
    numbers: () => R([
      '................',
      '.bbbbbbbbbbbbbb.',
      '.bbbbbbbbbbbbbb.',
      '.bbwbbwwwbwwwbb.',
      '.bwwbbbbwbbbwbb.',
      '.bbwbbwwwbbwwbb.',
      '.bbwbbwbbbbbwbb.',
      '.bwwwbwwwbwwwbb.',
      '.bbbbbbbbbbbbbb.',
      '.bbbbbbbbbbbbbb.',
      '.bwbwbwwwbwwwbb.',
      '.bwbwbwbbbwbbbb.',
      '.bwwwbwwwbwwwbb.',
      '.bbbwbbbwbwbwbB.',
      '.bbbwbwwwbwwwbB.',
      '.BBBBBBBBBBBBBB.']),
    coral: () => R([
      '................',
      '..p......p..p...',
      '..r..p...r..r...',
      '..r..r..rr.r....',
      '...r.r.r...r..p.',
      '...rrr.r..r...r.',
      '.p...rrr..r..r..',
      '.r....rr.rrrr...',
      '..rr..rrrr......',
      '....r.rrr.......',
      '.....rrrr.......',
      '......rr........',
      '......rR........',
      '....eeeeeee.....',
      '..eeeeeeeeeee...',
      '................']),
    lighthouse: () => R([
      '......kk........',
      '.....krrk.......',
      '....kyyyyk......',
      '....kyYYyk......',
      '...kkkkkkkk.....',
      '....kwwwwk......',
      '....krrrrk......',
      '...kwwwwwwk.....',
      '...krrrrrrk.....',
      '...kwwwwwwk.....',
      '..krrrrrrrrk....',
      '..kwwwwwwwwk....',
      '.ksssssssssskk..',
      'kSSSSSSSSSSSSSk.',
      '.kkkkkkkkkkkkk..',
      '................']),
    clam: () => R([
      '................',
      '................',
      '................',
      '.....vvvvvv.....',
      '...vvPvvPvvvv...',
      '..vvPvvvPvvPvv..',
      '.vvPvvvvPvvvPvv.',
      '.vPvvvvvPvvvvPv.',
      '.PPPPPPPPPPPPPP.',
      '.pppppwwwpppppp.',
      '.pppppwwwpppppp.',
      '.PPPPPPPPPPPPPP.',
      '..PvvvvvvvvvvP..',
      '...PPvvvvvvPP...',
      '.....PPPPPP.....',
      '................']),
    shell: () => R([
      '................',
      '................',
      '.......ff.......',
      '......fppf......',
      '.....fppppf.....',
      '....fpfppfpf....',
      '...fppfppfppf...',
      '..fppfpppfpppf..',
      '..fpfppppppfpf..',
      '.fppfppppppfppf.',
      '.fpfppppppppfpf.',
      '.ffffffffffffff.',
      '....eeeeeeee....',
      '................',
      '................',
      '................']),
    scales: () => R([
      '................',
      '.......yy.......',
      '.yyyyyyyyyyyyyy.',
      '.y.....yy.....y.',
      '.y.....yy.....y.',
      'y.y....yy....y.y',
      'yyy....yy....yyy',
      '.......yy.......',
      '.......yy.......',
      '.......yy.......',
      '.......yy.......',
      '.......yy.......',
      '.....yyyyyy.....',
      '....oooooooo....',
      '................',
      '................']),
    cake: () => R([
      '................',
      '..........r.....',
      '.........rRr....',
      '........ww......',
      '......wwwwww....',
      '....wwwwwwwwww..',
      '..wwwwwwwwwwwwi.',
      '..ffffffffffffi.',
      '..pppppppppppp..',
      '..ffffffffffffe.',
      '..ffffffffffffe.',
      '..pppppppppppp..',
      '..ffffffffffffe.',
      '..eeeeeeeeeeeee.',
      '................',
      '................']),
    ring() { const P = grid(N, N).ell(8, 8, 7, 7, C.r).ell(8, 8, 4.4, 4.4, null); P.recolor(C.r, C.R, (x, y) => x + y > 18); return P.outline(); },
    volcano: () => R([
      '......r..o......',
      '.....ro.ro......',
      '......rooo......',
      '.......oy.......',
      '.....TTryTT.....',
      '....TttryttT....',
      '....TttroyttT...',
      '...TtttryttttT..',
      '...TttttttttttT.',
      '..TtttttttttttT.',
      '..TttttttttttttT',
      '.TttttttttttttTT',
      '.TTTTTTTTTTTTTTT',
      '................',
      '................',
      '................']),
    owl: () => R([
      '................',
      '...t........t...',
      '...tt......tt...',
      '...tttttttttt...',
      '..tttttttttttt..',
      '..tYYYttttYYYt..',
      '..YwkwYttYwkwY..',
      '..YwwwYooYwwwY..',
      '..tYYYttooYYYt..',
      '..ttteeeeeettT..',
      '..ttefeeeefetT..',
      '..tteeeeeeeetT..',
      '...tteeeeeetT...',
      '....yy....yy....',
      '................',
      '................']),
    disk: () => R([
      '................',
      '................',
      '..BBBBBBBBBBBB..',
      '..BBsssssssBBB..',
      '..BBssssSssBBB..',
      '..BBssssSssBBB..',
      '..BBBBBBBBBBBB..',
      '..BBBBBBBBBBBB..',
      '..BBwwwwwwwwBB..',
      '..BBwSSSSSSwBB..',
      '..BBwwwwwwwwBB..',
      '..BBwSSSSSSwBB..',
      '..BBwwwwwwwwBB..',
      '..BBBBBBBBBBBB..',
      '................',
      '................'])
  };

  /** Emoji → ikon (tanpa FE0F). Emoji lain tetap emoji bawaan perangkat. */
  const MAP = {
    '⭐': 'star', '🌟': 'glow', '🪙': 'coin', '💰': 'coin', '💎': 'gem', '❤': 'heart', '⚡': 'bolt', '👑': 'crown',
    '⚔': 'swords', '🗡': 'sword', '🔒': 'lock', '🔓': 'unlock', '🏰': 'castle', '🏯': 'castle', '🎁': 'gift',
    '✔': 'check', '✅': 'check', '🧱': 'brick', '💤': 'zzz', '😴': 'zzz', '📜': 'scroll', '🎒': 'bag', '🍓': 'berry',
    '🧪': 'potion', '👾': 'slime', '✨': 'sparkle', '🏆': 'trophy', '📅': 'cal', '🗓': 'cal', '🐾': 'paw',
    '⏰': 'clock', '⏱': 'clock', '🕰': 'clock', '🕒': 'clock', '⏳': 'hourglass', '🚧': 'wip', '🔥': 'fire',
    '🎧': 'phones', '🔊': 'speaker', '📝': 'memo', '✏': 'pencil', '🖊': 'pencil', '🧠': 'brain', '🛡': 'shield',
    '➕': 'plus', '➖': 'minus', '✖': 'times', '➗': 'divide', '🎯': 'target', '🎵': 'note', '🚪': 'door',
    '🦸': 'hero', '📚': 'books', '📖': 'book', '📘': 'book', '🗺': 'map', '🧭': 'map', '🔺': 'triangle',
    '📊': 'chart', '🔨': 'hammer', '⚒': 'hammer', '🏗': 'hammer', '🏅': 'medal', '📏': 'ruler', '⬆': 'up',
    '🐉': 'dragon', '🐲': 'dragon', '🍎': 'apple', '👗': 'dress', '🚩': 'flag', '🏠': 'house', '🏡': 'house',
    '🔁': 'repeat', '🔄': 'repeat', '♻': 'repeat', '⏸': 'pause', '⏭': 'skip', '🗼': 'tower', '🎓': 'grad',
    '🌼': 'flower', '🌷': 'flower', '🌲': 'pine', '⛰': 'mountain', '🌊': 'wave', '🕳': 'hole', '⛵': 'boat', '💯': 'hundred',
    '🍕': 'pizza', '🏭': 'factory', '❄': 'snow', '🔢': 'numbers', '🐚': 'shell', '🦪': 'clam', '🏮': 'lighthouse', '🪸': 'coral', '⚖': 'scales', '🍰': 'cake', '⭕': 'ring',
    '🌋': 'volcano', '🦉': 'owl', '💾': 'disk', '⌫': 'del', '⚙': 'gear', '🌙': 'moon', '🥉': 'bronze', '🥈': 'silver', '🥇': 'gold',
    '🐊': 'croc', '□': 'blank', '🔗': 'bond', '🔴': 'pattern', '🥢': 'sticks', '🔷': 'shapes', '🧩': 'tangram', '🔟': 'ten',
    '👯': 'domino', '🐸': 'frog', '🥛': 'beaker', '🧺': 'basket', '📦': 'cube', '🏦': 'bank'
  };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // emoji terpanjang dulu (pasangan surrogate), boleh diikuti FE0F (gaya emoji)
  const RE = new RegExp('(?:' + Object.keys(MAP).sort((a, b) => b.length - a.length).map(esc).join('|') + ')\uFE0F?', 'g');
  const TEST = new RegExp(RE.source);

  const urls = {};
  /** Data-URL ikon (16×16 diperbesar 4×, tampil tajam di layar retina). */
  function url(id) {
    if (urls[id]) return urls[id];
    const src = DRAW[id]().canvas(), c = document.createElement('canvas');
    c.width = c.height = N * 4;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, c.width, c.height);
    return (urls[id] = c.toDataURL());
  }
  /** HTML ikon untuk satu emoji (dipakai bila kode ingin menulis HTML langsung). */
  const img = e => {
    const id = MAP[e.replace('\uFE0F', '')];
    return id ? `<img class="emo" src="${url(id)}" alt="${e}" draggable="false">` : e;
  };

  /* ===== Pengganti otomatis di halaman ===== */
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'SELECT', 'TITLE', 'INPUT', 'NOSCRIPT']);
  function convert(t) {
    const s = t.nodeValue, par = t.parentNode;
    if (!s || !par || !TEST.test(s) || SKIP.has(par.nodeName) || par.namespaceURI !== 'http://www.w3.org/1999/xhtml' || par.closest('[data-emoji="asli"]')) return;
    const frag = document.createDocumentFragment();
    let last = 0;
    s.replace(RE, (m, at) => {
      if (at > last) frag.appendChild(document.createTextNode(s.slice(last, at)));
      const el = document.createElement('img');
      el.className = 'emo'; el.alt = m; el.draggable = false; el.src = url(MAP[m.replace('\uFE0F', '')]);
      frag.appendChild(el);
      last = at + m.length;
      return m;
    });
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    par.replaceChild(frag, t);
  }
  function scan(root) {
    if (root.nodeType === 3) return convert(root);
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) if (TEST.test(w.currentNode.nodeValue)) list.push(w.currentNode);
    list.forEach(convert);
  }
  function start() {
    if (!document.body || !window.MutationObserver) return;
    scan(document.body);
    new MutationObserver(recs => recs.forEach(r => {
      if (r.type === 'characterData') convert(r.target);
      else r.addedNodes.forEach(scan);
    })).observe(document.body, {childList: true, subtree: true, characterData: true});
  }
  start();

  return {url, img, MAP, DRAW, scan};
})();
