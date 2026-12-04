/* Math Quest — latar khusus tiap tempat (tahap 4 grafik baru, 2026-11-25).
   Setiap tempat boleh punya lapisan: sky2 (hiasan langit), far (pengganti bukit jauh), mid (lapisan tengah),
   floor (pengganti tanah & jalan), front (di depan tokoh). noMidHills = tanpa bukit tengah bawaan.
   H = alat dari scene.js: R(warna, x, y, w, h), circle(cx, cy, r, warna), hash(n), each(jarak, paralaks, cb),
   VW/VH (ukuran layar dunia), GY (garis kaki), camX (kamera), t (detik), midY(wx), K (warna tepi). */
'use strict';
window.MQ = window.MQ || {};

MQ.Backdrops = (() => {
  /* ===== Bagian bersama ===== */
  /** Deretan pegunungan segitiga (bersalju bila snow). */
  function peaks(H, f, base, color, shade, snow, step = 34, hgt = 26) {
    H.each(step, f, (sx, k) => {
      const h = hgt * (0.65 + H.hash(k + 11) * 0.5), w = step * 0.85, x0 = sx + H.hash(k) * 8;
      for (let i = 0; i <= w; i++) {
        const top = base - h + Math.abs(i - w / 2) / (w / 2) * h;
        H.R(i < w / 2 ? color : shade, x0 + i, top, 1, base - top + 40);
        if (snow && top < base - h * 0.72) H.R('#f4f4f4', x0 + i, top, 1, Math.max(1, Math.round((base - h * 0.72) - top)));
      }
    }, 40);
  }
  /** Tanah datar dengan warna atas, isi, dan garis-garis papan (lantai kayu / batu). */
  function flatFloor(H, top, fill, line, plank) {
    H.R(top, 0, H.GY - 6, H.VW, 1); H.R(fill, 0, H.GY - 5, H.VW, H.VH);
    if (plank) for (let y = H.GY - 1; y < H.VH; y += 5) H.R(line, 0, y, H.VW, 1);
    H.each(plank || 12, 1, (sx, k) => H.R(line, sx, H.GY - 5 + ((k & 1) ? 5 : 0), 1, 5));
  }
  const flicker = (H, k) => (Math.floor(H.t * 6 + k) % 3 ? 1 : 0);
  /** Angka kecil 3×5 piksel (untuk tugu, papan, jam). */
  const FONT = ['###,#.#,#.#,#.#,###', '.#.,##.,.#.,.#.,###', '##.,..#,.#.,#..,###', '##.,..#,.#.,..#,##.', '#.#,#.#,###,..#,..#',
                '###,#..,##.,..#,##.', '.##,#..,###,#.#,###', '###,..#,.#.,.#.,.#.', '###,#.#,###,#.#,###', '###,#.#,###,..#,##.'].map(d => d.split(','));
  function num(H, value, x, y, c) {
    [...String(value)].forEach((d, i) => FONT[+d].forEach((row, j) => [...row].forEach((ch, k) => ch === '#' && H.R(c, x + i * 4 + k, y + j, 1, 1))));
  }
  /** Roda gigi berputar (pusat cx, cy; jari-jari r; sudut a). */
  function gear(H, cx, cy, r, c, a) {
    for (let i = 0; i < 8; i++) { const t = a + i * Math.PI / 4; H.R(H.K, Math.round(cx + Math.cos(t) * (r + 1)) - 2, Math.round(cy + Math.sin(t) * (r + 1)) - 2, 5, 5); H.R(c, Math.round(cx + Math.cos(t) * (r + 1)) - 1, Math.round(cy + Math.sin(t) * (r + 1)) - 1, 3, 3); }
    H.circle(cx, cy, r, H.K); H.circle(cx, cy, r - 1, c); H.circle(cx, cy, Math.max(2, Math.round(r / 3)), H.K);
  }
  /** Rumput (warna tema) + jalan batu menuju kota. snow = salju di tepi jalan. */
  function stoneRoad(H, snow) {
    for (let sx = 0; sx < H.VW; sx++) {
      const wx = sx + H.camX, top = H.GY - 7 + Math.round(1.5 * Math.sin(wx / 9));
      H.R(H.theme.grass[0], sx, top, 1, H.VH - top); H.R(H.theme.grass[1], sx, top, 1, 1);
    }
    H.R('#94b0c2', 0, H.GY - 2, H.VW, 10); H.R(snow ? '#f4f4f4' : '#c7d3de', 0, H.GY - 2, H.VW, 1); H.R('#566c86', 0, H.GY + 8, H.VW, 1);
    H.each(8, 1, (sx, k) => { H.R('#7f97ab', sx, H.GY - 1 + ((k & 1) ? 4 : 0), 1, 4); H.R('#7f97ab', sx - 4, H.GY + 3, 8, 1); }, 10);
  }
  /** Siluet kota di kejauhan (Kota Seribu): gedung-gedung + Menara Jam Besar. Jarum jam berhenti (cerita Kelas 2). */
  function cityFar(H, wall, top, win, base) {
    H.each(170, 0.12, (sx) => {
      [[0, 10, 12], [11, 8, 18], [20, 12, 9], [33, 9, 15], [43, 14, 11], [58, 8, 20], [67, 11, 13], [79, 10, 8], [118, 12, 14], [131, 9, 10], [141, 13, 17], [155, 10, 9]]
        .forEach(([dx, w, h], i) => {
          H.R(wall, sx + dx, base - h, w, h + 40); H.R(top, sx + dx, base - h, w, 1);
          if (i % 2) for (let y = base - h + 3; y < base - 2; y += 4) H.R(win, sx + dx + 2, y, 2, 2);
        });
      // Menara Jam Besar
      const tx = sx + 96, th = 44;
      H.R(wall, tx, base - th, 14, th + 40); H.R(top, tx, base - th, 14, 1);
      for (let i = 0; i < 8; i++) H.R(top, tx - 1 + i, base - th - 1 - i, 16 - i * 2, 1);
      H.circle(tx + 7, base - th + 9, 5, '#f4f4f4'); H.circle(tx + 7, base - th + 9, 4, '#fff3b0');
      H.R('#566c86', tx + 7, base - th + 6, 1, 4); H.R('#566c86', tx + 7, base - th + 9, 3, 1); // jarum berhenti
    }, 70);
  }

  /** Desa Bilangan (cutscene): rumah-rumah beratap warna-warni, jendela menyala saat malam, pagar. */
  function houses(H, night) {
    H.each(46, 0.6, (sx, k) => {
      const roof = ['#e43b44', '#41a6f6', '#ffcd75', '#b06fd0'][k & 3], y = H.GY - 8, w = 24, h = 18;
      H.R('#1a1c2c', sx - 1, y - h - 1, w + 2, h + 2); H.R(night ? '#8a7a9a' : '#ffe4c4', sx, y - h, w, h); H.R(night ? '#6a5a7a' : '#d4a373', sx + w - 6, y - h, 6, h);
      for (let i = 0; i < 10; i++) { H.R('#1a1c2c', sx - 3 + i, y - h - i - 1, w + 6 - i * 2, 1); H.R(night ? '#3b2a5d' : roof, sx - 2 + i, y - h - i, w + 4 - i * 2, 1); }
      H.R('#ab5236', sx + 9, y - 9, 6, 9);
      const lit = night ? (Math.floor(H.t * 0.7 + k) % 5 ? '#ffcd75' : '#ef7d57') : '#73eff7';
      H.R(lit, sx + 3, y - 14, 4, 4); H.R(lit, sx + 17, y - 14, 4, 4);
      if (night) H.R('#ffcd7533', sx, y - 18, 24, 12);
      if (k % 2) { H.R('#566c86', sx + 17, y - h - 10, 3, 6); const p = (H.t * 0.4 + k * 0.3) % 1; H.R('#c7d3de', sx + 18 + p * 4, y - h - 12 - p * 14, 3, 2); }
    }, 30);
    H.each(9, 1, (sx) => { const y = H.GY - 10; H.R('#1a1c2c', sx - 1, y - 1, 4, 10); H.R(night ? '#6d4b27' : '#ab5236', sx, y, 2, 8); H.R(night ? '#8a6a4a' : '#d4a373', sx - 7, y + 2, 9, 1); });
  }

  /* ===== 🗼 Dalam Menara Tanpa Akhir (2026-12-05): dinding bata, jendela melengkung memperlihatkan langit luar zona,
     bendera, pilar ber-obor, lantai batu + karpet. Zona (tower.js ZONES): 0 batu malam, 1 atas awan, 2 senja, 3 luar angkasa. */
  const TZ = [
    {wall: '#333c57', brick: '#29303f', hi: '#566c86', floor: ['#94b0c2', '#566c86', '#333c57'], carpet: '#b13e53'},
    {wall: '#94b0c2', brick: '#7a8fa3', hi: '#c7d3de', floor: ['#f4f4f4', '#c7d3de', '#94b0c2'], carpet: '#3b5dc9'},
    {wall: '#8a4b2a', brick: '#6d3a20', hi: '#d4a373', floor: ['#e8c49a', '#d4a373', '#ab5236'], carpet: '#5d275d'},
    {wall: '#29366f', brick: '#222a44', hi: '#3b5dc9', floor: ['#3b5dc9', '#29366f', '#1a1c2c'], carpet: '#b06fd0'}];
  /** Pemandangan luar di dalam jendela (x, y, w, h) sesuai zona. */
  function towerView(H, z, x, y, w, h, k) {
    const px = (c, a, b, ww = 1, hh = 1) => { if (a >= x && a < x + w && b >= y && b < y + h) H.R(c, a, b, Math.min(ww, x + w - a), Math.min(hh, y + h - b)); };
    if (z === 1) { H.R('#73c7f7', x, y, w, h); H.R('#a8e1ff', x, y + h - 6, w, 6); const cx = x + ((H.t * 3 + k * 7) % (w + 12)) - 6; for (let i = 0; i < 9; i++) px('#f4f4f4', cx + i, y + h - 9 + (i > 2 && i < 7 ? -2 : 0), 1, 3); }
    else if (z === 2) { const b = ['#b13e53', '#ef7d57', '#ffcd75']; b.forEach((c, i) => H.R(c, x, y + Math.round(i * h / 3), w, Math.ceil(h / 3))); for (let i = -4; i <= 4; i++) px('#fff3b0', x + Math.round(w / 2) + i, y + h - 3 - Math.round(Math.sqrt(16 - i * i)), 1, 4); }
    else { H.R(z === 3 ? '#0b0c16' : '#1a1c2c', x, y, w, h); for (let i = 0; i < 5; i++) if (Math.floor(H.t * 2 + i + k) % 4) px('#f4f4f4', x + Math.floor(H.hash(i + k * 5) * w), y + Math.floor(H.hash(i + k * 5 + 2) * h));
      if (z === 3 && k % 2) { H.circle(x + w - 5, y + 7, 3, '#b06fd0'); H.R('#ffcd75', x + w - 10, y + 7, 10, 1); }
      if (z === 0 && k % 3 === 0) H.circle(x + 5, y + 6, 2, '#fff3b0'); }
  }
  function towerInside(z) {
    const P = TZ[z];
    return {
      far(H) {
        H.R(P.wall, 0, 0, H.VW, H.VH);
        for (let y = 2; y < H.GY; y += 6) { H.R(P.brick, 0, y, H.VW, 1); H.each(12, 0.25, (sx) => H.R(P.brick, sx + (y % 12 === 2 ? 0 : 6), y, 1, 6), 12); }
        H.each(72, 0.25, (sx, k) => { // jendela melengkung
          const wx = sx + 10, wy = H.ST + 10, w = 16, h = 26;
          H.R(H.K, wx - 2, wy - 2, w + 4, h + 4); H.circle(wx + w / 2, wy, w / 2 + 2, H.K);
          towerView(H, z, wx, wy - 6, w, h + 6, k);
          H.R(P.hi, wx + w / 2 - 1, wy - 6, 2, h + 6); H.R(P.hi, wx, wy + 9, w, 2); H.R(P.hi, wx - 3, wy + h + 1, w + 6, 2); // kusen & ambang
          const bx = sx + 46, by = H.ST + 4; // bendera
          H.R(H.K, bx - 1, by - 1, 12, 24); H.R(P.carpet, bx, by, 10, 20); H.R('#ffcd75', bx, by, 10, 2); H.R('#ffcd75', bx + 4, by + 8, 2, 4); H.R('#ffcd75', bx + 3, by + 9, 4, 2);
          for (let i = 0; i < 5; i++) H.R(P.carpet, bx + i, by + 20 + Math.min(i, 4 - i), 10 - i * 2, 1);
        });
      },
      noMidHills: true,
      mid(H) { // pilar batu dengan obor
        H.each(96, 0.55, (sx, k) => {
          const top = H.ST, x = sx;
          H.R(H.K, x - 1, top, 12, H.GY - top); H.R(P.hi, x, top, 10, H.GY - top); H.R(P.brick, x + 7, top, 3, H.GY - top);
          for (let y = top + 8; y < H.GY - 6; y += 10) H.R(P.brick, x, y, 10, 1);
          H.R(H.K, x - 3, H.GY - 10, 16, 4); H.R(P.hi, x - 2, H.GY - 9, 14, 2);
          const ty = H.GY - 40, f = Math.floor(H.t * 7 + k) % 3; // obor
          H.R('#6d4b27', x + 12, ty, 3, 8); H.R(H.K, x + 11, ty - 1, 5, 2);
          H.R(f ? '#ef7d57' : '#ffcd75', x + 12, ty - 5 - (f === 2 ? 1 : 0), 3, 4); H.R('#fff3b0', x + 13, ty - 3, 1, 2);
          H.R('#ffcd7522', x + 6, ty - 10, 15, 16);
        });
      },
      floor(H) {
        flatFloor(H, P.floor[0], P.floor[1], P.floor[2], 10);
        H.R(H.K, 0, H.GY - 1, H.VW, 1); H.R(P.carpet, 0, H.GY, H.VW, 6); H.R('#ffcd75', 0, H.GY + 1, H.VW, 1); H.R('#ffcd75', 0, H.GY + 4, H.VW, 1);
      },
      front(H) { // debu/bintang kecil melayang
        for (let i = 0; i < 6; i++) { const x = ((H.hash(i) * 400 - H.camX * 0.9 + H.t * (3 + i)) % H.VW + H.VW) % H.VW, y = 20 + ((H.t * (4 + i) + i * 25) % 60);
          H.R(z === 3 ? '#73eff7' : z === 1 ? '#f4f4f4' : '#ffcd7588', x, y, 1, 1); }
      }
    };
  }

  return {
    dalamMenara0: towerInside(0), dalamMenara1: towerInside(1), dalamMenara2: towerInside(2), dalamMenara3: towerInside(3),
    /* ===== Dungeon Kelas 2 (2026-12-02) ===== */
    /* Pabrik Angka: dinding pabrik, roda gigi berputar, ban berjalan membawa kotak ratusan */
    k2pabrik: {
      far(H) {
        H.R('#2f3647', 0, 0, H.VW, H.VH);
        H.each(6, 0.25, (sx, k) => H.R('#29303f', sx, (k % 2) * 3, 1, H.VH), 10);
        for (let y = 4; y < H.GY; y += 6) H.R('#29303f', 0, y, H.VW, 1);
        H.each(64, 0.25, (sx, k) => { // jendela menyala & pipa
          H.R(H.K, sx - 1, H.ST + 9, 16, 12); H.R(Math.floor(H.t * 0.8 + k) % 6 ? '#ffcd75' : '#ef7d57', sx, H.ST + 10, 14, 10); H.R('#2f3647', sx + 6, H.ST + 10, 2, 10);
          H.R('#566c86', sx + 28, 0, 3, H.GY); H.R('#94b0c2', sx + 28, 0, 1, H.GY);
        });
        H.each(90, 0.35, (sx, k) => gear(H, sx, H.GY - 40, 9, '#566c86', H.t * (k % 2 ? 0.8 : -0.8)));
      },
      noMidHills: true,
      mid(H) { // ban berjalan + kotak 100, 200, ...
        const y = H.GY - 20;
        H.R(H.K, 0, y + 6, H.VW, 5); H.R('#566c86', 0, y + 7, H.VW, 3);
        H.each(6, 0.6, (sx, k) => H.R('#333c57', sx + (H.t * 6) % 6, y + 8, 2, 1), 10);
        H.each(34, 0.6, (sx, k) => {
          const x = sx + (H.t * 6) % 34, v = ((k % 9) + 9) % 9 + 1;
          H.R(H.K, x - 1, y - 6, 17, 13); H.R('#d4a373', x, y - 5, 15, 11); H.R('#ab5236', x, y + 4, 15, 1); num(H, v * 100, x + 2, y - 3, '#3b2a17');
        }, 40);
      },
      floor(H) { flatFloor(H, '#94b0c2', '#566c86', '#333c57', 8); }
    },

    /* Menara Jam: di dalam Jam Besar, jam raksasa (jarum bergerak, 12-3-6-9), roda gigi, bandul */
    k2menaraJam: {
      far(H) {
        H.R('#4a3420', 0, 0, H.VW, H.VH);
        for (let y = 3; y < H.GY; y += 5) H.each(10, 0.25, (sx, k) => H.R('#3b2a17', sx + (y % 10 ? 5 : 0), y, 1, 5), 10);
        for (let y = 3; y < H.GY; y += 5) H.R('#3b2a17', 0, y, H.VW, 1);
        H.each(150, 0.3, (sx) => { // jam raksasa
          const cx = sx + 40, cy = H.ST + 28, r = 20;
          H.circle(cx, cy, r + 2, H.K); H.circle(cx, cy, r, '#fff3b0'); H.circle(cx, cy, r - 2, '#ffe4c4');
          num(H, 12, cx - 3, cy - r + 3, '#5d3a28'); num(H, 3, cx + r - 6, cy - 2, '#5d3a28'); num(H, 6, cx - 1, cy + r - 8, '#5d3a28'); num(H, 9, cx - r + 3, cy - 2, '#5d3a28');
          const m = H.t * 0.5, h = H.t * 0.04;
          for (let i = 1; i < 15; i++) H.R('#3b2a17', Math.round(cx + Math.sin(m) * i), Math.round(cy - Math.cos(m) * i), 1, 1);
          for (let i = 1; i < 10; i++) H.R('#b13e53', Math.round(cx + Math.sin(h) * i), Math.round(cy - Math.cos(h) * i), 2, 2);
          H.circle(cx, cy, 2, '#3b2a17');
          gear(H, sx + 95, H.GY - 40, 12, '#ab5236', H.t * 0.5); gear(H, sx + 114, H.GY - 52, 8, '#d4a373', -H.t * 0.75);
        });
      },
      noMidHills: true,
      mid(H) { // bandul berayun
        H.each(110, 0.55, (sx) => {
          const a = Math.sin(H.t * 1.6) * 0.45, L = H.GY - H.ST - 30, x = sx + Math.sin(a) * L, y = H.ST + Math.cos(a) * L;
          for (let i = 0; i < L; i += 2) H.R('#d4a373', Math.round(sx + Math.sin(a) * i), Math.round(H.ST + Math.cos(a) * i), 1, 2);
          H.circle(Math.round(x), Math.round(y), 5, H.K); H.circle(Math.round(x), Math.round(y), 4, '#ffcd75');
        });
      },
      floor(H) { flatFloor(H, '#d4a373', '#ab5236', '#8a4b2a', 12); }
    },

    /* Gua Petir: gua gelap, kristal petir tersusun baris × kolom yang berkedip */
    k2guaPetir: {
      far(H) {
        H.R('#1c1f30', 0, 0, H.VW, H.VH);
        H.each(9, 0.25, (sx, k) => { H.R('#24283c', sx, H.hash(k) * 60, 5, 3); H.R('#2c3148', sx + 2, 20 + H.hash(k + 1) * 50, 4, 2); }, 10);
        H.each(17, 0.3, (sx, k) => { // urat kristal petir di dinding, berkedip
          if (H.hash(k + 300) < 0.45) return;
          const y = H.ST + 8 + H.hash(k + 301) * (H.GY - H.ST - 40), on = Math.floor(H.t * 2 + k) % 6 === 0;
          H.R(H.K, sx - 1, y - 1, 4, 6); H.R(on ? '#fff3b0' : '#ffcd75', sx, y, 2, 4); H.R('#ef7d57', sx + 1, y + 2, 1, 2);
          if (on) H.R('#fff3b026', sx - 4, y - 4, 10, 12);
        }, 10);
      },
      mid(H) {
        H.each(70, 0.55, (sx, k) => {
          const rows = 2 + (((k % 3) + 3) % 3), cols = 3 + (((k % 2) + 2) % 2), y = H.midY(sx + H.camX * 0.55) - rows * 3 - 4, w = cols * 3 + 3;
          H.R(H.K, sx - 1, y - 1, w + 2, rows * 3 + 5); H.R('#333c57', sx, y, w, rows * 3 + 3);
          const on = Math.floor(H.t * 3 + k) % 5 === 0;
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) H.R(on ? '#fff3b0' : '#ffcd75', sx + 2 + c * 3, y + 2 + r * 3, 2, 2);
          if (on) H.R('#fff3b033', sx - 3, y - 3, w + 6, rows * 3 + 9);
        });
      },
      front(H) { H.each(13, 1.1, (sx, k) => { const h = 4 + H.hash(k) * 10; for (let i = 0; i < h; i++) H.R(i < 1 ? H.K : '#333c57', sx + i * 0.25, i, Math.max(1, 4 - i * 0.35), 1); }, 10); }
    },

    /* Istana Salju: dinding balok es, jendela es terbagi 2 & 4 bagian, tiang es, lantai es mengilap */
    k2istanaSalju: {
      far(H) {
        H.R('#8fc8e6', 0, 0, H.VW, H.VH);
        for (let y = 2; y < H.GY; y += 7) { H.R('#a9d8ef', 0, y, H.VW, 1); H.each(14, 0.25, (sx) => H.R('#a9d8ef', sx + (y % 14 ? 7 : 0), y, 1, 7), 10); }
        H.each(60, 0.25, (sx, k) => {
          const y = H.ST + 10, parts = k % 2 ? 4 : 2;
          H.R('#41a6f6', sx - 1, y - 1, 18, 20); H.R('#c7f0ff', sx, y, 16, 18); H.R('#e3f6ff', sx + 1, y + 1, 5, 4);
          H.R('#41a6f6', sx + 8, y, 1, 18); if (parts === 4) H.R('#41a6f6', sx, y + 9, 16, 1);
          H.R('#73eff7', sx, y, 8, parts === 4 ? 9 : 18); // satu bagian berwarna (1/2 atau 1/4)
        });
      },
      noMidHills: true,
      mid(H) {
        H.each(46, 0.55, (sx) => { H.R('#41a6f6', sx - 1, H.ST, 8, H.GY); H.R('#c7f0ff', sx, H.ST, 6, H.GY); H.R('#f4f4f4', sx + 1, H.ST, 1, H.GY); H.R('#e3f6ff', sx - 2, H.GY - 14, 10, 3); });
      },
      floor(H) {
        flatFloor(H, '#f4f4f4', '#c7f0ff', '#94c8e0', 10);
        H.each(23, 1, (sx, k) => H.R('#ffffff', sx + (Math.floor(H.t + k) % 3), H.GY + 1 + (k % 3) * 3, 3, 1), 10);
      },
      front(H) {
        for (let i = 0; i < 18; i++) { const x = (H.hash(i) * H.VW * 1.2 + Math.sin(H.t + i) * 4) % (H.VW + 10) - 5, y = (H.hash(i + 30) * H.VH + H.t * (8 + (i % 4) * 3)) % H.VH; H.R('#f4f4f4', x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      }
    },

    /* ===== Kelas 2 (2026-12-02): palet tenang, dekorasi sedikit, benda yang mengajarkan materi peta ===== */
    /* Padang Seribu: kota & Menara Jam di kejauhan, tugu ratusan 100–1.000 di pinggir jalan batu */
    k2ribu: {
      far(H) {
        cityFar(H, '#a9c4d6', '#c7dbe6', '#e3eef4', H.GY - 27);
        for (let sx = 0; sx < H.VW; sx++) { // padang jauh di depan kota
          const wx = sx + H.camX * 0.25, y = Math.round(H.GY - 30 + 3 * Math.sin(wx / 23) + 2 * Math.sin(wx / 9));
          H.R(H.theme.far[0], sx, y, 1, H.VH - y); H.R(H.theme.far[1], sx, y, 1, 1);
        }
      },
      mid(H) { // tugu batu: 100, 200, ... 1.000 lalu berulang (loncat seratus)
        H.each(76, 0.55, (sx, k) => { // berdiri di bukit tengah (jauh di belakang tokoh)
          const v = ((k % 10) + 10) % 10 + 1, w = v === 10 ? 19 : 15, y = H.midY(sx + H.camX * 0.55) - 8, x = sx - w / 2;
          H.R(H.K, x - 1, y - 1, w + 2, 12); H.R('#c7d3de', x, y, w, 10); H.R('#94b0c2', x, y + 8, w, 2); H.R('#f4f4f4', x, y, w, 1);
          num(H, v * 100, x + 2, y + 2, '#333c57');
        });
      },
      floor(H) { stoneRoad(H); } // rumput + jalan batu menuju kota
    },

    /* Penjumlahan Bersusun: hutan teduh, ikat lidi puluhan & lidi satuan di bukit tengah (nilai tempat) */
    k2susun: {
      mid(H) {
        H.each(74, 0.55, (sx, k) => {
          const tens = 1 + (((k % 3) + 3) % 3), ones = (((k * 7) % 10) + 10) % 10, y = H.midY(sx + H.camX * 0.55) - 10;
          let x = sx - (tens * 7 + ones * 2) / 2;
          for (let i = 0; i < tens; i++, x += 7) { H.R(H.K, x - 1, y - 1, 7, 12); H.R('#e8c49a', x, y, 5, 10); for (let j = 1; j < 5; j += 2) H.R('#c9a46a', x + j, y, 1, 10); H.R('#e43b44', x, y + 4, 5, 2); }
          for (let i = 0; i < ones; i++, x += 2) { H.R(H.K, x, y + 1, 1, 9); H.R('#e8c49a', x, y + 2, 1, 7); }
        });
      },
      front(H) { // daun berguguran pelan
        for (let i = 0; i < 3; i++) { const x = ((H.hash(i + 9) * 300 + H.t * (4 + i * 2)) % (H.VW + 20)) - 10, y = (H.ST + (H.t * (6 + i * 2) + i * 40) % (H.GY - H.ST)); H.R(['#a7f070', '#ffcd75', '#6cc07a'][i], x, y, 2, 1); H.R('#2f7466', x + 1, y + 1, 1, 1); }
      }
    },

    /* Kurang Bersusun: danau berhujan, tiang dermaga 90, 80, ... 10 (menghitung mundur) */
    k2kurang: {
      far(H) {
        for (let sx = 0; sx < H.VW; sx++) { const wx = sx + H.camX * 0.2, y = Math.round(H.GY - 36 + 4 * Math.sin(wx / 26)); H.R(H.theme.far[0], sx, y, 1, H.VH - y); H.R(H.theme.far[1], sx, y, 1, 1); }
        H.R('#5b8fb5', 0, H.GY - 30, H.VW, H.VH); H.R('#7fa8c8', 0, H.GY - 30, H.VW, 1);
        H.each(9, 0.3, (sx, k) => H.R('#8fb8d4', sx, H.GY - 27 + (k % 4) * 3 + (Math.floor(H.t + k) % 2), 3, 1));
      },
      noMidHills: true,
      mid(H) {
        H.each(52, 0.55, (sx, k) => {
          const v = 90 - (((k % 9) + 9) % 9) * 10, y = H.GY - 26;
          H.R(H.K, sx - 1, y, 3, 14); H.R('#8a6a4a', sx, y, 1, 14);
          H.R(H.K, sx - 6, y - 8, 13, 9); H.R('#e8c49a', sx - 5, y - 7, 11, 7); num(H, v, sx - 3, y - 6, '#5d3a28');
        });
        H.R('#8a6a4a', 0, H.GY - 22, H.VW, 2); H.R('#5d3a28', 0, H.GY - 20, H.VW, 1); // papan dermaga
      },
      front(H) { // hujan ringan
        for (let i = 0; i < 26; i++) { const x = (H.hash(i) * H.VW * 1.3 + H.t * 18) % (H.VW + 10) - 5, y = (H.hash(i + 50) * H.VH + H.t * 70) % H.VH; H.R('#c7dbe6', x, y, 1, 3); }
      }
    },

    /* Ukur & Data: lembah senja, penggaris raksasa bertanda cm di bukit tengah */
    k2ukur: {
      mid(H) {
        H.each(130, 0.55, (sx) => {
          const y = H.midY(sx + H.camX * 0.55) - 9, L = 102;
          H.R(H.K, sx - 1, y - 1, L + 2, 10); H.R('#ffcd75', sx, y, L, 8); H.R('#fff3b0', sx, y, L, 1); H.R('#d4a373', sx, y + 7, L, 1);
          for (let i = 0; i <= 100; i += 5) H.R('#5d3a28', sx + 1 + i, y, 1, i % 10 ? 2 : 3);
          for (let n = 0; n <= 9; n++) num(H, n, sx + n * 10, y + 3, '#5d3a28');
          H.R('#5d3a28', sx + L - 9, y + 3, 1, 1); H.R('#5d3a28', sx + L - 8, y + 4, 3, 1); // "cm" kecil sebagai tanda
        });
      }
    },

    /* Waktu & Uang: pasar kota, Menara Jam dekat, kios berlabel harga */
    k2waktu: {
      far(H) {
        cityFar(H, '#b7c9d8', '#d3e0ea', '#eef4f8', H.GY - 22);
        for (let sx = 0; sx < H.VW; sx++) { const y = H.GY - 26; H.R(H.theme.far[0], sx, y, 1, H.VH - y); H.R(H.theme.far[1], sx, y, 1, 1); }
      },
      noMidHills: true,
      mid(H) {
        H.each(60, 0.6, (sx, k) => {
          const y = H.GY - 30, c = ['#e43b44', '#41a6f6', '#38b764', '#b06fd0'][((k % 4) + 4) % 4], price = [500, 1000, 2000, 5000][((k % 4) + 4) % 4];
          H.R(H.K, sx - 1, y - 1, 30, 24); H.R('#d4a373', sx, y + 8, 28, 14); H.R('#ab5236', sx, y + 13, 28, 1);
          for (let i = 0; i < 28; i += 4) { H.R(c, sx + i, y, 2, 7); H.R('#f4f4f4', sx + i + 2, y, 2, 7); }
          for (let i = 0; i < 4; i++) H.circle(sx + 5 + i * 6, y + 10, 2, ['#ef7d57', '#ffcd75', '#a7f070', '#e43b44'][(i + k) & 3]);
          const tw = String(price).length * 4 + 1; H.R(H.K, sx + 14 - tw / 2 - 1, y + 15, tw + 2, 7); H.R('#f4f4f4', sx + 14 - tw / 2, y + 16, tw, 5); num(H, price, sx + 14 - tw / 2 + 1, y + 16, '#333c57');
        });
      },
      floor(H) { stoneRoad(H); }
    },

    /* Perkalian 1: kebun, pot bunga berkelompok sama banyak (kelompok × isi) */
    k2kali1: {
      far(H) {
        for (let sx = 0; sx < H.VW; sx++) { const wx = sx + H.camX * 0.25, y = Math.round(H.GY - 31 + 3 * Math.sin(wx / 25)); H.R(H.theme.far[0], sx, y, 1, H.VH - y); H.R(H.theme.far[1], sx, y, 1, 1); }
        for (let r = 0; r < 3; r++) H.each(6, 0.25, (sx) => H.R('#8fc878', sx, H.GY - 26 + r * 3, 3, 1));
      },
      mid(H) {
        H.each(80, 0.55, (sx, k) => {
          const groups = 2 + (((k % 3) + 3) % 3), each = 3, y = H.midY(sx + H.camX * 0.55) - 7;
          for (let g = 0; g < groups; g++) {
            const x = sx - groups * 6 + g * 12;
            H.R(H.K, x - 1, y + 2, 11, 6); H.R('#ab5236', x, y + 3, 9, 4); H.R('#d4a373', x, y + 3, 9, 1);
            for (let f = 0; f < each; f++) { H.R('#38b764', x + 1 + f * 3, y - 1, 1, 3); H.R(['#e43b44', '#ffcd75', '#f4a3c8'][g % 3], x + f * 3, y - 2, 3, 2); }
          }
        });
      }
    },

    /* Perkalian 2: lembah petir, kristal tersusun baris × kolom di batu */
    k2kali2: {
      far(H) { peaks(H, 0.2, H.GY - 26, '#4a4a6a', '#3b3a5a', false, 38, 30); },
      mid(H) {
        H.each(84, 0.55, (sx, k) => {
          const rows = 2 + (((k % 3) + 3) % 3), cols = 3 + (((k % 2) + 2) % 2), y = H.midY(sx + H.camX * 0.55) - rows * 3 - 4, w = cols * 3 + 3;
          H.R(H.K, sx - 1, y - 1, w + 2, rows * 3 + 5); H.R('#566c86', sx, y, w, rows * 3 + 3); H.R('#6f87a0', sx, y, w, 1);
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) H.R(Math.floor(H.t * 2 + r + c) % 7 ? '#ffcd75' : '#fff3b0', sx + 2 + c * 3, y + 2 + r * 3, 2, 2);
        });
      },
      front(H) {
        for (let i = 0; i < 16; i++) { const x = (H.hash(i) * H.VW * 1.3 + H.t * 22) % (H.VW + 10) - 5, y = (H.hash(i + 50) * H.VH + H.t * 80) % H.VH; H.R('#9a9ac0', x, y, 1, 3); }
      }
    },

    /* Bangun: bukit pastel, gunung segitiga, kubus/balok/limas raksasa */
    k2bangun: {
      far(H) { peaks(H, 0.18, H.GY - 26, '#b8c8e0', '#a0b4d0', false, 42, 28); },
      mid(H) {
        H.each(70, 0.55, (sx, k) => {
          const kind = ((k % 3) + 3) % 3, y = H.midY(sx + H.camX * 0.55), c = ['#ffcd75', '#73eff7', '#f4a3c8'][kind], d = ['#ef7d57', '#41a6f6', '#b06fd0'][kind];
          if (kind === 2) { for (let i = 0; i < 9; i++) { H.R(H.K, sx - i - 1, y - 9 + i, i * 2 + 3, 1); H.R(i < 1 ? H.K : c, sx - i, y - 9 + i, i + 1, 1); H.R(d, sx + 1, y - 9 + i, i, 1); } return; } // limas
          const w = kind === 0 ? 8 : 14, h = 8;
          H.R(H.K, sx - 1, y - h - 4, w + 6, h + 5); H.R(c, sx, y - h, w, h); H.R(d, sx + w, y - h - 2, 3, h + 1); // depan & samping
          for (let i = 0; i < 3; i++) H.R('#f4f4f4', sx + 1 + i, y - h - 3 + i, w, 1); // atas
        });
      }
    },

    /* Bilangan 10.000 & Pecahan: kota malam bersalju, papan kue terbagi, bulan separuh */
    k2pecahan: {
      far(H) {
        cityFar(H, '#29366f', '#3b5dc9', '#ffcd75', H.GY - 27);
        for (let sx = 0; sx < H.VW; sx++) { const wx = sx + H.camX * 0.25, y = Math.round(H.GY - 30 + 3 * Math.sin(wx / 23)); H.R('#c7d3de', sx, y, 1, H.VH - y); H.R('#f4f4f4', sx, y, 1, 1); }
      },
      mid(H) {
        H.each(78, 0.55, (sx, k) => {
          const parts = [2, 4, 3, 8][((k % 4) + 4) % 4], y = H.midY(sx + H.camX * 0.55) - 14, cx = sx + 6, cy = y + 6;
          H.R(H.K, sx + 5, y + 10, 2, 10); H.R('#8a6a4a', sx + 5, y + 11, 1, 9);
          H.circle(cx, cy, 7, H.K); H.circle(cx, cy, 6, '#ffcd75');
          for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { // satu bagian berwarna
            if (xx * xx + yy * yy > 30) continue;
            const a = (Math.atan2(yy, xx) + Math.PI * 2) % (Math.PI * 2);
            if (a < Math.PI * 2 / parts) H.R('#e43b44', cx + xx, cy + yy, 1, 1);
          }
          for (let p = 0; p < parts; p++) { const a = p * Math.PI * 2 / parts; for (let r = 0; r <= 6; r++) H.R('#5d3a28', Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); }
        });
      },
      floor(H) { stoneRoad(H, true); },
      front(H) { // salju turun
        for (let i = 0; i < 22; i++) { const x = (H.hash(i) * H.VW * 1.2 + Math.sin(H.t + i) * 4 + H.t * 4) % (H.VW + 10) - 5, y = (H.hash(i + 30) * H.VH + H.t * (10 + (i % 4) * 3)) % H.VH; H.R('#f4f4f4', x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      }
    },


    /* Desa (cutscene) siang & malam */
    desa: {mid: H => houses(H, false)},
    malam: {mid: H => houses(H, true)},

    /* Padang: pagar kayu & kupu-kupu */
    padang: {
      mid(H) {
        H.each(9, 0.75, (sx, k) => { const y = H.GY - 16; H.R('#1a1c2c', sx - 1, y - 1, 4, 11); H.R('#ab5236', sx, y, 2, 9); H.R('#d4a373', sx - 7, y + 2, 9, 1); H.R('#d4a373', sx - 7, y + 5, 9, 1); });
      },
      front(H) {
        for (let i = 0; i < 3; i++) {
          const x = ((H.hash(i + 4) * 300 + H.t * (6 + i * 3)) % (H.VW + 20)) - 10, y = H.GY - 28 - i * 9 + Math.sin(H.t * 3 + i) * 3;
          const c = ['#ffcd75', '#f4a3c8', '#73eff7'][i], open = Math.floor(H.t * 8 + i) % 2;
          H.R(c, x - (open ? 2 : 1), y, open ? 2 : 1, 2); H.R(c, x + 1, y, open ? 2 : 1, 2); H.R('#1a1c2c', x, y, 1, 2);
        }
      }
    },

    /* Hutan: hutan rapat di jauh, batang pohon tinggi, berkas cahaya, kunang-kunang */
    hutan: {
      far(H) {
        H.R('#1a4c4f', 0, H.GY - 40, H.VW, H.VH);
        H.each(10, 0.25, (sx, k) => { const r = 6 + H.hash(k) * 4; H.circle(sx, H.GY - 40, Math.round(r), '#1a4c4f'); H.circle(sx - 2, H.GY - 42, Math.round(r) - 3, '#257179'); }, 20);
      },
      mid(H) {
        H.each(22, 0.55, (sx, k) => {
          if (H.hash(k + 2) < 0.3) return;
          const w = 4 + Math.round(H.hash(k) * 2);
          H.R('#1a1c2c', sx - 1, 0, w + 2, H.GY); H.R('#5d275d', sx, 0, w, H.GY); H.R('#8a4b6a', sx, 0, 1, H.GY);
          H.circle(sx + 2, 4 + H.hash(k + 5) * 6, 9, '#257179'); H.circle(sx, 2, 7, '#38b764');
        }, 30);
        for (let i = 0; i < 3; i++) { // berkas cahaya miring
          const x0 = ((i * 53 - H.camX * 0.4) % (H.VW + 60) + H.VW + 60) % (H.VW + 60) - 30;
          for (let y = 0; y < H.GY - 6; y += 2) H.R('#a7f07022', x0 + y * 0.4, y, 6, 2);
        }
      },
      front(H) {
        for (let i = 0; i < 6; i++) {
          const x = (H.hash(i) * 400 - H.camX * 0.9) % H.VW, y = H.GY - 20 - H.hash(i + 7) * 30 + Math.sin(H.t * 2 + i) * 4;
          if (Math.floor(H.t * 3 + i * 1.7) % 4) H.R('#fff3b0', (x + H.VW) % H.VW, y, 1, 1);
        }
      }
    },

    /* Bukit: gunung bersalju di jauh, batu besar */
    bukit: {
      far(H) { peaks(H, 0.18, H.GY - 18, '#94b0c2', '#566c86', true, 38, 34); peaks(H, 0.3, H.GY - 14, '#8fbf6a', '#6aa35a', false, 30, 18); }
    },

    /* Danau: air berkilau dengan riak, teratai, pulau kecil berpohon */
    danau: {
      noMidHills: true,
      far(H) {
        for (let sx = 0; sx < H.VW; sx++) { const wx = sx + H.camX * 0.2, y = Math.round(H.GY - 34 + 3 * Math.sin(wx / 17)); H.R('#4fbf6e', sx, y, 1, H.VH); H.R('#7fdc84', sx, y, 1, 1); }
        H.each(16, 0.2, (sx, k) => { if (H.hash(k) > 0.5) { H.circle(sx, H.GY - 36, 3, '#257179'); } }, 10);
      },
      mid(H) {
        const top = H.GY - 26;
        H.R('#41a6f6', 0, top, H.VW, H.VH); H.R('#73eff7', 0, top, H.VW, 1);
        for (let r = 0; r < 6; r++) { // riak bergerak
          const y = top + 3 + r * 3, off = (H.t * (4 + r) + r * 13 - H.camX * (0.4 + r * 0.05)) % 24;
          for (let x = -24; x < H.VW; x += 24) H.R(r % 2 ? '#73eff7' : '#c7f0ff', x + off + (r * 7) % 24, y, 5, 1);
        }
        H.each(31, 0.5, (sx, k) => { if (H.hash(k + 3) < 0.5) { const y = top + 6 + H.hash(k) * 10; H.R('#38b764', sx, y, 5, 2); H.R('#257179', sx + 3, y, 1, 1); if (H.hash(k) > 0.7) H.R('#f4a3c8', sx + 1, y - 1, 2, 1); } });
        H.each(97, 0.45, (sx, k) => { H.R('#ffcd75', sx - 6, top + 2, 14, 2); H.R('#5d275d', sx, top - 6, 2, 8); H.circle(sx + 1, top - 9, 4, '#257179'); H.circle(sx, top - 10, 2, '#38b764'); });
      }
    },

    /* Lembah Ukur: tebing berlapis, tongkat ukur bergaris di sepanjang jalan */
    lembah: {
      far(H) {
        H.each(46, 0.22, (sx, k) => { // mesa (bukit datar bertingkat)
          const h = 18 + H.hash(k) * 12, w = 30 + H.hash(k + 1) * 14, y = H.GY - 14 - h;
          H.R('#c28553', sx, y, w, h + 20); H.R('#d9a066', sx, y, w, 2); H.R('#ab5236', sx, y + Math.round(h * 0.5), w, 2); H.R('#ab5236', sx + w - 4, y, 4, h + 20);
        }, 40);
      },
      mid(H) {
        H.each(37, 0.75, (sx, k) => { // tongkat ukur merah-putih
          if (H.hash(k + 9) < 0.35) return;
          const y = H.GY - 22;
          H.R('#1a1c2c', sx - 1, y - 1, 4, 18);
          for (let i = 0; i < 8; i++) H.R(i % 2 ? '#f4f4f4' : '#e43b44', sx, y + i * 2, 2, 2);
        });
      }
    },

    /* Menara Seratus: bulan besar, menara tinggi berjendela menyala, lentera di jalan */
    menara: {
      far(H) {
        H.R('#29366f', 0, H.GY - 26, H.VW, H.VH);
        const tx = H.VW * 0.62 - H.camX * 0.05;
        H.R('#1a1c2c', tx - 7, 6, 14, H.GY); H.R('#333c57', tx - 6, 7, 12, H.GY); H.R('#e43b44', tx - 8, 3, 16, 4); H.R('#b13e53', tx - 6, 0, 12, 3);
        for (let y = 12; y < H.GY - 20; y += 7) H.R(Math.floor(H.t * 2 + y) % 5 ? '#ffcd75' : '#ef7d57', tx - 1, y, 2, 3);
        H.each(24, 0.3, (sx, k) => { const h = 8 + H.hash(k) * 10; H.R('#1a1c2c', sx, H.GY - 22 - h, 10, h + 30); if (H.hash(k + 4) > 0.4) H.R('#ffcd75', sx + 4, H.GY - 18 - h, 2, 2); }, 20);
      },
      front(H) {
        H.each(53, 1, (sx, k) => { const y = H.GY - 24; H.R('#1a1c2c', sx, y, 2, 22); H.R('#566c86', sx - 2, y - 1, 6, 2); H.R(flicker(H, k) ? '#ffcd75' : '#ef7d57', sx - 1, y + 1, 4, 3); H.R('#fff3b066', sx - 3, y - 1, 8, 7); });
      }
    },

    /* Kastil: kastil besar berbendera di langit senja, obor menyala */
    kastil: {
      far(H) {
        const cx = H.VW * 0.55 - H.camX * 0.06, base = H.GY - 14;
        H.R('#333c57', cx - 34, base - 22, 68, 40);
        for (let x = cx - 34; x < cx + 34; x += 6) H.R('#333c57', x, base - 25, 4, 3);
        [[-34, 38], [26, 38], [-8, 50]].forEach(([dx, h]) => {
          H.R('#29366f', cx + dx, base - h, 10, h); H.R('#1a1c2c', cx + dx - 1, base - h - 3, 12, 3);
          H.R('#1a1c2c', cx + dx + 4, base - h - 10, 1, 7); H.R('#e43b44', cx + dx + 5, base - h - 10 + (Math.floor(H.t * 3) % 2), 6, 3);
          H.R('#ffcd75', cx + dx + 4, base - h + 8, 2, 3);
        });
        H.R('#1a1c2c', cx - 5, base - 12, 10, 12);
      },
      front(H) {
        H.each(61, 1, (sx, k) => { const y = H.GY - 20; H.R('#5d275d', sx, y, 2, 18); H.R(flicker(H, k) ? '#ffcd75' : '#ef7d57', sx - 1, y - 4, 4, 4); H.R('#e43b44', sx, y - 6 + flicker(H, k), 2, 2); });
      }
    },

    /* Arena Latihan: tribun penonton & panji-panji */
    arena: {
      far(H) {
        H.R('#ab5236', 0, H.GY - 36, H.VW, H.VH);
        for (let row = 0; row < 4; row++) {
          H.R('#8a4b2a', 0, H.GY - 36 + row * 6, H.VW, 1);
          H.each(4, 0.25, (sx, k) => H.R(['#e43b44', '#41a6f6', '#ffcd75', '#38b764', '#f4a3c8', '#f4f4f4'][(k + row * 3) % 6], sx, H.GY - 34 + row * 6 - (Math.floor(H.t * 2 + k) % 7 ? 0 : 1), 2, 3), 10);
        }
      },
      noMidHills: true,
      mid(H) {
        H.R('#d4a373', 0, H.GY - 13, H.VW, 3); H.R('#5d275d', 0, H.GY - 10, H.VW, 4);
        H.each(30, 0.6, (sx, k) => { H.R('#1a1c2c', sx, H.GY - 30, 1, 20); H.R(['#e43b44', '#3b5dc9', '#38b764'][k % 3], sx + 1, H.GY - 30, 6, 4); H.R(['#e43b44', '#3b5dc9', '#38b764'][k % 3], sx + 1, H.GY - 26, 3, 2); });
      }
    },

    /* Gua Pola: dinding gua, kristal bercahaya berpola, stalaktit di depan */
    guaPola: {
      far(H) {
        H.R('#222533', 0, 0, H.VW, H.VH);
        H.each(9, 0.25, (sx, k) => { H.R('#2a2f40', sx, H.hash(k) * 60, 5, 3); H.R('#333c57', sx + 2, 20 + H.hash(k + 1) * 50, 4, 2); }, 10);
      },
      mid(H) {
        H.each(29, 0.55, (sx, k) => {
          if (H.hash(k + 6) < 0.3) return;
          const c = ['#b06fd0', '#73eff7', '#a7f070', '#ffcd75'][k & 3], y = H.midY(k * 29) + 2, glow = Math.sin(H.t * 2 + k) > 0;
          [[0, 9], [-3, 6], [3, 7]].forEach(([dx, h]) => { H.R('#1a1c2c', sx + dx - 1, y - h - 1, 4, h + 1); H.R(c, sx + dx, y - h, 2, h); H.R('#f4f4f4', sx + dx, y - h, 1, 2); });
          if (glow) H.R(c + '33', sx - 6, y - 14, 14, 14);
        });
      },
      front(H) {
        H.each(13, 1.1, (sx, k) => { const h = 4 + H.hash(k) * 10; for (let i = 0; i < h; i++) H.R(i < 1 ? '#1a1c2c' : '#566c86', sx + i * 0.25, i, Math.max(1, 4 - i * 0.35), 1); }, 10);
      }
    },

    /* Kapal Karam: berkas cahaya dari permukaan, kapal tenggelam, rumput laut bergoyang, ikan, gelembung */
    kapalKaram: {
      sky2(H) { for (let i = 0; i < 4; i++) { const x = ((i * 41 - H.camX * 0.1) % (H.VW + 40) + H.VW + 40) % (H.VW + 40) - 20; for (let y = 0; y < H.GY; y += 2) H.R('#c7f0ff18', x + y * 0.25, y, 5, 2); } },
      far(H) {
        for (let sx = 0; sx < H.VW; sx++) { const wx = sx + H.camX * 0.25, y = Math.round(H.GY - 18 + 3 * Math.sin(wx / 19)); H.R('#29366f', sx, y, 1, H.VH); }
        const x = 40 - H.camX * 0.2;
        H.R('#1a1c2c', x, H.GY - 30, 46, 14); H.R('#3b2a17', x + 1, H.GY - 29, 44, 12); H.R('#1a1c2c', x + 14, H.GY - 52, 2, 24); H.R('#5d4128', x + 16, H.GY - 50, 10, 8);
        for (let i = 0; i < 5; i++) H.R('#5d4128', x + 4 + i * 8, H.GY - 25, 4, 2);
      },
      mid(H) {
        H.each(17, 0.6, (sx, k) => { // rumput laut
          if (H.hash(k) < 0.35) return;
          const h = 10 + H.hash(k + 2) * 14, base = H.GY - 6;
          for (let i = 0; i < h; i++) H.R(i % 4 < 2 ? '#257179' : '#38b764', sx + Math.round(Math.sin(H.t * 2 + k + i * 0.3) * 2), base - i, 2, 1);
        });
        for (let i = 0; i < 3; i++) { // ikan
          const span = H.VW + 40, x = ((H.hash(i + 20) * span + H.t * (8 + i * 4)) % span) - 20, y = 14 + i * 12 + Math.sin(H.t + i) * 2;
          const c = ['#ffcd75', '#ef7d57', '#f4a3c8'][i];
          H.R(c, x, y, 5, 3); H.R(c, x - 2, y - 1 + (Math.floor(H.t * 6) % 2), 2, 2); H.R('#1a1c2c', x + 3, y, 1, 1);
        }
      },
      floor(H) {
        H.R('#d4a373', 0, H.GY - 6, H.VW, H.VH); H.R('#e8c49a', 0, H.GY - 6, H.VW, 1);
        H.each(11, 1, (sx, k) => { if (H.hash(k) > 0.6) H.R('#ab5236', sx, H.GY + 2 + H.hash(k + 1) * 8, 2, 1); if (H.hash(k + 5) > 0.85) { H.R('#f4a3c8', sx, H.GY - 7, 3, 2); H.R('#f4f4f4', sx + 1, H.GY - 7, 1, 1); } });
      },
      front(H) {
        for (let i = 0; i < 8; i++) { const x = (H.hash(i) * 500 - H.camX * 0.8) % H.VW, y = H.VH - ((H.t * (10 + i * 2) + i * 30) % (H.VH + 10)); H.R('#c7f0ff', (x + H.VW) % H.VW, y, 2, 2); }
      }
    },

    /* Perpustakaan Tua: dinding berjendela bulan, lampu gantung, lantai kayu, halaman beterbangan */
    perpustakaan: {
      far(H) {
        H.R('#4a3420', 0, 0, H.VW, H.VH);
        H.each(6, 0.2, (sx) => H.R('#3b2a17', sx, 0, 1, H.VH), 6);
        H.each(54, 0.2, (sx, k) => { const y = 10; H.R('#1a1c2c', sx - 1, y - 1, 16, 24); H.R('#29366f', sx, y, 14, 22); H.circle(sx + 9, y + 6, 3, '#f4f4f4'); H.R('#6d4b27', sx + 6, y, 2, 22); H.R('#6d4b27', sx, y + 10, 14, 2); }, 30);
      },
      noMidHills: true,
      floor(H) { flatFloor(H, '#d4a373', '#ab5236', '#8a4b2a', 14); },
      front(H) {
        H.each(48, 1, (sx, k) => { H.R('#1a1c2c', sx, 0, 1, 8); H.R('#ffcd75', sx - 2, 8, 5, 3); H.R('#fff3b044', sx - 5, 6, 11, 9); }, 10);
        for (let i = 0; i < 4; i++) { const x = ((H.hash(i + 3) * 300 + H.t * (5 + i * 2)) % (H.VW + 20)) - 10, y = 12 + i * 10 + Math.sin(H.t * 2 + i) * 4; H.R('#ffe4c4', x, y, 4, 3); H.R('#d4a373', x, y + 1, 4, 1); }
      }
    }
  };
})();
