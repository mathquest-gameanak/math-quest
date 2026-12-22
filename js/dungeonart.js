/* Math Quest — gambar bergerak halaman Dungeon (2026-11-26).
   outside(canvas, id, t): pemandangan LUAR tiap dungeon untuk kartu daftar (tokoh cerita ketakutan di luar,
                           monster mengintip dari dalam).
   inside(canvas, id, t):  lorong DALAM dungeon untuk halaman pilih tingkat (obor berkedip, monster kunci, bos & peti di ujung).
   Semua digambar piksel demi piksel di kanvas 160×96 lalu diperbesar CSS (pixelated). t = detik. */
'use strict';
window.MQ = window.MQ || {};

MQ.DungeonArt = (() => {
  const W = 160, H = 96, K = '#1a1c2c';
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  let ctx = null;
  const R = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /** Elips penuh (baris demi baris, tajam), hanya baris yMin..yMax. */
  function ell(cx, cy, rx, ry, c, yMin = -999, yMax = 999) {
    for (let dy = -ry; dy <= ry; dy++) {
      const y = cy + dy;
      if (y < yMin || y > yMax) continue;
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
      R(c, cx - w, y, w * 2 + 1, 1);
    }
  }
  const bands = (cols, h) => { const b = Math.ceil(h / cols.length); cols.forEach((c, i) => R(c, 0, i * b, W, b + 1)); };
  /** Sprite piksel (MQ.Pix) dengan titik tengah-bawah di (x, bottom). */
  function sprite(name, x, bottom, o = {}) {
    if (!MQ.Pix.has(name)) return;
    const s = MQ.Pix.sprite(name, '', o.flip), k = o.scale || 1, w = Math.round(s.width * k), h = Math.round(s.height * k);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.drawImage(s, Math.round(x - w / 2), Math.round(bottom - h), w, h);
    ctx.globalAlpha = 1;
  }
  /** Gambar fn() hanya di dalam elips (lubang gua / jendela / lubang kapal). */
  function inEllipse(cx, cy, rx, ry, fn) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip(); fn(); ctx.restore(); }
  function inRect(x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); }
  /** Seberapa jauh monster mengintip (0 = sembunyi, 1 = keluar), berulang tiap `cycle` detik. */
  function peek(t, cycle = 6, off = 0) {
    const p = (t + off) % cycle;
    return p < 0.6 ? p / 0.6 : p < 2.6 ? 1 : p < 3.2 ? 1 - (p - 2.6) / 0.6 : 0;
  }
  const blink = (t, i) => Math.floor(t * 1.3 + i * 0.7) % 4 !== 0;
  const tremble = t => (Math.floor(t * 14) % 2 ? 1 : 0);

  /* ================= LUAR ================= */
  function guaPolaOut(t) {
    bands(['#29366f', '#3b2a5d', '#5d275d', '#b13e53', '#ef7d57', '#ffcd75'], 60);           // senja
    ell(26, 50, 9, 9, '#fff3b0');
    for (let i = 0; i < 3; i++) { const x = ((t * (3 + i) + i * 60) % (W + 40)) - 30; R('#f4a3c8', x, 10 + i * 9, 22 - i * 4, 2); R('#f4a3c8', x + 4, 8 + i * 9, 10, 2); }
    for (let x = 0; x < W; x++) { const y = Math.round(52 + 6 * Math.sin(x / 17) + 3 * Math.sin(x / 7)); R('#5d275d', x, y, 1, H - y); }
    R('#38b764', 0, 80, W, 16); R('#257179', 0, 89, W, 7);
    // bukit batu besar dengan tepi terang
    ell(104, 84, 56, 48, '#94b0c2', 0, 82); ell(106, 85, 55, 47, '#566c86', 0, 82); ell(124, 88, 34, 40, '#4a5d75', 0, 82);
    for (let i = 0; i < 26; i++) { const x = 56 + hash(i) * 96, y = 44 + hash(i + 7) * 36; if (Math.abs(x - 104) < 22 && y > 58) continue; R('#333c57', x, y, 3, 1); R('#94b0c2', x, y - 1, 2, 1); }
    // mulut gua
    ell(104, 82, 20, 23, K, 0, 82); ell(104, 83, 17, 20, '#0b0c14', 0, 82);
    // mata-mata di kegelapan
    [[96, 70, 0], [112, 74, 2], [104, 66, 4]].forEach(([x, y, i]) => { if (blink(t, i)) { R('#ffcd75', x, y, 1, 1); R('#ffcd75', x + 3, y, 1, 1); } });
    // monster batu mengintip dari sisi kanan mulut gua
    const a = peek(t);
    inEllipse(104, 82, 17, 20, () => sprite('penjagaPola', 125 - a * 16, 84));
    // kristal pola di sekitar mulut gua (berdenyut)
    [[80, 80], [128, 78], [122, 60], [86, 60]].forEach(([x, y], i) => {
      const on = Math.floor(t * 2 + i) % 3;
      R(K, x - 2, y - 6, 5, 8); R(on ? '#b06fd0' : '#f4a3c8', x - 1, y - 5, 3, 6); R('#f4f4f4', x - 1, y - 5, 1, 2);
    });
    // Momo bersembunyi di balik batu, gemetar ketakutan
    sprite('momo', 30 + tremble(t), 86);
    ell(30, 88, 15, 8, '#94b0c2', 0, 96); ell(31, 89, 14, 7, '#566c86', 0, 96);
    if (Math.floor(t * 2) % 2) { R('#73eff7', 42, 60, 2, 3); R('#73eff7', 43, 59, 1, 1); }              // keringat dingin
    R(K, 22, 52, 7, 9); R('#f4f4f4', 23, 53, 5, 7); R(K, 25, 54, 1, 3); R(K, 25, 58, 1, 1);            // tanda !
    for (let i = 0; i < 14; i++) { const x = hash(i + 40) * W; R('#a7f070', x, 86 + hash(i + 3) * 8, 1, 2); }
  }

  function kapalKaramOut(t) {
    bands(['#41a6f6', '#5ec5f7', '#73eff7', '#a6f4f9'], 48);
    ell(136, 14, 7, 7, '#fff3b0');
    for (let i = 0; i < 2; i++) { const x = ((t * (2 + i) + i * 80) % (W + 40)) - 30; ell(x, 12 + i * 10, 10, 3, '#f4f4f4'); ell(x + 8, 10 + i * 10, 7, 3, '#f4f4f4'); }
    R('#3b5dc9', 0, 46, W, H - 46); R('#29366f', 0, 70, W, H - 70);
    // kapal karam miring di kanan
    // lambung miring (haluan kiri terangkat, buritan kanan tenggelam), dibuat per kolom
    for (let x = 72; x < 158; x++) {
      const top = Math.round(34 + (x - 72) * 0.26 + (x < 84 ? (84 - x) * 0.9 : 0)), bot = Math.round(66 + (x - 72) * 0.2);
      R(K, x, top - 1, 1, bot - top + 2); R('#ab5236', x, top, 1, bot - top);
      for (let y = top + 4; y < bot; y += 6) R('#5d275d', x, y, 1, 1);                              // garis papan
      R('#d4a373', x, top, 1, 2);
    }
    for (let k = 0; k < 9; k++) R(K, 100 + k, 52 + Math.round(Math.sin(k) * 2), 1, 1);             // retakan
    for (let k = 0; k < 30; k++) R('#6d4b27', 112 - k * 0.45, 43 - k, 3, 1);                       // tiang patah
    for (let y = 0; y < 14; y++) R('#f4f4f4', 104 - y * 0.45, 18 + y, Math.max(1, 14 - y), 1);       // layar sobek
    R('#e43b44', 98, 14, 6, 3);
    ell(126, 62, 7, 6, K); ell(126, 62, 5, 4, '#0b0c14');                                            // lubang lambung
    const a = peek(t, 5);
    inEllipse(126, 62, 6, 5, () => sprite('kepiting', 126, 72 - a * 8));
    for (let i = 0; i < 4; i++) { const p = (t * 0.6 + i / 4) % 1; R('#a6f4f9', 128 + Math.sin(t * 3 + i) * 3, 56 - p * 14, 1, 1); }
    // air menutupi bagian kapal yang karam, ombak bergerak di depan kapal
    ctx.fillStyle = 'rgba(41,54,111,0.78)'; ctx.fillRect(70, 70, 90, H - 70);
    for (let y = 72; y < H; y += 5) for (let x = 0; x < W; x += 12) { const s = (x + Math.round(t * 10) + y * 3) % 24; R('#73eff7', x + s / 3, y + (s > 12 ? 1 : 0), 5, 1); }
    // pantai & Kapten Kumis yang cemas
    ell(18, 108, 62, 30, '#ffcd75', 0, 96); ell(14, 110, 56, 28, '#f0c590', 0, 96);
    sprite('kapten', 32, 90 + (Math.floor(t * 2) % 2));
    R(K, 44, 50, 7, 9); R('#f4f4f4', 45, 51, 5, 7); R(K, 46, 52, 3, 1); R(K, 48, 53, 1, 2); R(K, 47, 55, 1, 1); R(K, 47, 57, 1, 1); // tanda ?
    for (let i = 0; i < 2; i++) { const x = (t * 12 + i * 70) % (W + 20) - 10, y = 26 + i * 6 + Math.sin(t * 3 + i) * 2; R(K, x, y, 2, 1); R(K, x + 2, y + 1, 1, 1); R(K, x + 3, y, 2, 1); } // camar
  }

  function perpustakaanOut(t) {
    bands(['#1a1c2c', '#222a44', '#29366f', '#3b2a5d', '#5d275d'], 70);
    for (let i = 0; i < 24; i++) if (Math.floor(t * 2 + i) % 5) R(i % 4 ? '#c7d3de' : '#ffcd75', hash(i) * W, hash(i + 9) * 50, 1, 1);
    ell(24, 16, 8, 8, '#fff3b0'); ell(28, 14, 7, 7, '#29366f');
    R('#333c57', 0, 84, W, 12); R('#566c86', 0, 84, W, 1);
    // gedung perpustakaan tua
    for (let y = 12; y < 32; y++) { const w = Math.round((y - 12) * 2.6); R(K, 100 - w - 1, y, w * 2 + 2, 1); R('#5d275d', 100 - w, y, w * 2, 1); }
    R(K, 49, 31, 102, 54); R('#ab5236', 50, 32, 100, 52);
    for (let y = 34; y < 84; y += 4) for (let x = 50 + ((y / 4) % 2) * 4; x < 150; x += 8) R('#8a4030', x, y, 1, 3);
    R('#d4a373', 50, 32, 100, 2);
    ell(100, 86, 12, 18, K, 0, 84); ell(100, 87, 10, 16, '#3b2a17', 0, 84);                           // pintu
    if (Math.floor(t * 3) % 6) R('#ffcd75', 100, 76, 2, 8);                                          // celah cahaya
    const win = (x, i) => { const on = Math.floor(t * 4 + i * 3) % 7; R(K, x - 1, 39, 20, 20); R(on ? '#ffcd75' : '#ef7d57', x, 40, 18, 18); };
    win(60, 0); win(122, 1);
    // hantu kertas mengintip dari jendela kiri
    const a = peek(t, 5.5);
    inRect(60, 40, 18, 18, () => sprite('hantuKertas', 69, 74 - a * 18));
    [60, 122].forEach(x => { R('#5d275d', x + 8, 40, 2, 18); R('#5d275d', x, 48, 18, 2); });
    // buku-buku beterbangan
    for (let i = 0; i < 3; i++) {
      const ang = t * 0.9 + i * 2.1, x = 100 + Math.cos(ang) * 46, y = 20 + Math.sin(ang * 1.3) * 8, f = Math.floor(t * 6 + i) % 2;
      R(K, x - 4, y - 2, 9, 5); R(['#e43b44', '#41a6f6', '#38b764'][i], x - 3, y - 1 - f, 3, 3); R(['#e43b44', '#41a6f6', '#38b764'][i], x + 1, y - 1 + f, 3, 3); R('#f4f4f4', x, y - 1, 1, 3);
    }
    // Hantu Buku sedih menunggu di luar
    sprite('hantuBuku', 26, 88 + Math.round(Math.sin(t * 2) * 2), {alpha: 0.95});
    R('#73eff7', 34, 64 + (Math.floor(t * 2) % 2), 1, 2);                                            // air mata
  }

  /* ================= DALAM (lorong menuju bos) ================= */
  const THEME = {
    guaPola: {bg: '#1a1c2c', wall: '#566c86', wall2: '#333c57', lite: '#94b0c2', floor: '#3b4458', rug: '#5d275d', acc: '#b06fd0', acc2: '#f4a3c8', deco: 'crystal'},
    kapalKaram: {bg: '#3b2a17', wall: '#ab5236', wall2: '#6d4b27', lite: '#d4a373', floor: '#5d3a28', rug: '#29366f', acc: '#73eff7', acc2: '#41a6f6', deco: 'ship'},
    k2pabrik: {bg: '#1a1c2c', wall: '#566c86', wall2: '#333c57', lite: '#94b0c2', floor: '#3b4458', rug: '#3b5dc9', acc: '#ffcd75', acc2: '#ef7d57', deco: 'crystal'},
    k2menaraJam: {bg: '#2a1a2e', wall: '#ab5236', wall2: '#5d3a28', lite: '#d4a373', floor: '#4a3420', rug: '#b13e53', acc: '#ffcd75', acc2: '#ef7d57', deco: 'books'},
    k2guaPetir: {bg: '#1a1c2c', wall: '#333c57', wall2: '#1a1c2c', lite: '#566c86', floor: '#29366f', rug: '#5d275d', acc: '#fff3b0', acc2: '#ffcd75', deco: 'crystal'},
    k2istanaSalju: {bg: '#29366f', wall: '#73eff7', wall2: '#41a6f6', lite: '#c7f0ff', floor: '#94b0c2', rug: '#3b5dc9', acc: '#f4f4f4', acc2: '#c7f0ff', deco: 'crystal'},
    k3istana: {bg: '#29366f', wall: '#f4a3c8', wall2: '#b13e53', lite: '#ffe4c4', floor: '#5d275d', rug: '#3b5dc9', acc: '#ffcd75', acc2: '#73eff7', deco: 'crystal'},
    k3mercusuar: {bg: '#1a1c2c', wall: '#b13e53', wall2: '#5d275d', lite: '#f4f4f4', floor: '#333c57', rug: '#29366f', acc: '#ffcd75', acc2: '#fff3b0', deco: 'crystal'},
    k3kerang: {bg: '#1a1c2c', wall: '#257179', wall2: '#29366f', lite: '#73eff7', floor: '#333c57', rug: '#b13e53', acc: '#f4a3c8', acc2: '#ffcd75', deco: 'crystal'},
    k3kapal: {bg: '#3b2a17', wall: '#ab5236', wall2: '#6d4b27', lite: '#d4a373', floor: '#5d3a28', rug: '#b13e53', acc: '#ffcd75', acc2: '#ef7d57', deco: 'ship'},
    perpustakaan: {bg: '#2a1a2e', wall: '#5d275d', wall2: '#3b2a17', lite: '#b13e53', floor: '#4a3420', rug: '#b13e53', acc: '#ffcd75', acc2: '#ef7d57', deco: 'books'}
  };
  function inside(id, t) {
    const P = THEME[id] || THEME.guaPola, d = MQ.Data.allDungeons().find(x => x.id === id);
    const bx = 52, by = 14, bw = 56, bh = 50, fy = by + bh;
    R(P.bg, 0, 0, W, H);
    // dinding samping (perspektif), lantai, dinding ujung
    for (let x = 0; x < bx; x++) {
      const top = Math.round(by * x / bx), bot = Math.round(H - (H - fy) * x / bx);
      R(P.wall, x, top, 1, bot - top); R(P.wall, W - 1 - x, top, 1, bot - top);
      if (x % 9 === 0) { R(P.wall2, x, top, 1, bot - top); R(P.wall2, W - 1 - x, top, 1, bot - top); }
    }
    for (let y = fy; y < H; y++) {
      const k = (y - fy) / (H - fy), l = Math.round(bx * (1 - k)), r = W - l;
      R(P.floor, l, y, r - l, 1);
      const rl = Math.round(W / 2 - 8 - k * 22); R(P.rug, rl, y, (W / 2 - rl) * 2, 1);              // karpet ke arah bos
      if ((y - fy) % 6 === 0) R(P.wall2, l, y, r - l, 1);
    }
    R(P.wall2, bx, by, bw, bh); R(P.wall, bx + 2, by + 2, bw - 4, bh - 2);
    // hiasan tema
    if (P.deco === 'crystal') {
      [[14, 70], [30, 40], [140, 64], [126, 36], [58, 60], [102, 58]].forEach(([x, y], i) => {
        const on = Math.floor(t * 2 + i) % 3; R(K, x - 2, y - 7, 5, 9); R(on ? P.acc : P.acc2, x - 1, y - 6, 3, 7); R('#f4f4f4', x - 1, y - 6, 1, 2);
      });
    } else if (P.deco === 'ship') {
      [[16, 34], [144, 34]].forEach(([x, y]) => { ell(x, y, 6, 6, K); ell(x, y, 5, 5, '#3b5dc9'); R('#73eff7', x - 3 + Math.round(Math.sin(t * 2) * 2), y - 1, 4, 1); });
      const sw = Math.round(Math.sin(t * 1.6) * 4); R(K, 80 + sw, 0, 1, 10); R(K, 77 + sw, 10, 7, 6); R(Math.floor(t * 5) % 4 ? '#ffcd75' : '#ef7d57', 78 + sw, 11, 5, 4); // lentera bergoyang
    } else {
      for (let x = 2; x < bx - 4; x += 5) for (let r = 0; r < 4; r++) {
        const top = Math.round(by * x / bx) + 8 + r * 14, c = ['#e43b44', '#41a6f6', '#38b764', '#ffcd75', '#b06fd0'][(x + r) % 5];
        R(c, x, top, 3, 9); R(c, W - 4 - x, top, 3, 9);
      }
      for (let i = 0; i < 4; i++) { const p = (t * 0.25 + i / 4) % 1; R('#ffe4c4', 30 + i * 30 + Math.sin(t + i) * 6, 80 - p * 70, 4, 3); } // halaman melayang
    }
    // obor berkedip + cahaya
    [[26, 40], [134, 40]].forEach(([x, y], i) => {
      ctx.fillStyle = `rgba(255,205,117,${0.12 + 0.06 * Math.sin(t * 9 + i)})`; ctx.beginPath(); ctx.arc(x, y - 4, 12, 0, Math.PI * 2); ctx.fill();
      R(K, x - 1, y - 2, 3, 10); R('#6d4b27', x, y - 1, 1, 9);
      const f = Math.floor(t * 8 + i) % 3; R('#ef7d57', x - 2, y - 7 + f % 2, 5, 5); R('#ffcd75', x - 1, y - 6 + f % 2, 3, 3);
    });
    // bos & peti di ujung, monster kunci di tengah lorong
    ctx.fillStyle = 'rgba(228,59,68,0.18)'; ctx.beginPath(); ctx.ellipse(W / 2, fy - 14, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
    sprite(d.boss, W / 2 - 4, fy + 2 + Math.round(Math.sin(t * 2) * 1));
    sprite('peti', W / 2 + 20, fy + 3, {scale: 0.6});
    sprite(d.key, 44, 90 + (Math.floor(t * 2) % 2), {scale: 1.1});
    sprite(d.mobs[0], 122, 92 + (Math.floor(t * 2 + 1) % 2), {flip: true});
    // debu berkilau
    for (let i = 0; i < 10; i++) { const p = (t * 0.1 + hash(i)) % 1; ctx.fillStyle = 'rgba(244,244,244,0.5)'; ctx.fillRect(Math.round(hash(i + 3) * W), Math.round(H - p * H), 1, 1); }
    // bayangan tepi
    for (let k = 0; k < 10; k++) { ctx.fillStyle = `rgba(0,0,0,${(10 - k) / 10 * 0.35})`; ctx.fillRect(0, H - 1 - k, W, 1); ctx.fillRect(0, k, W, 1); }
  }

  /* ===== LUAR dungeon Kelas 2: satu gambar dengan 4 gaya bangunan ===== */
  const K2 = {
    k2pabrik:      {sky: ['#3b5dc9', '#41a6f6', '#73eff7', '#a7f070', '#c7f0ff'], ground: '#566c86', b: '#94b0c2', b2: '#566c86', win: '#ffcd75', type: 'factory'},
    k2menaraJam:   {sky: ['#5d275d', '#b13e53', '#ef7d57', '#ffcd75', '#fff3b0'], ground: '#5d3a28', b: '#d4a373', b2: '#ab5236', win: '#ffcd75', type: 'clock'},
    k2guaPetir:    {sky: ['#1a1c2c', '#222a44', '#29366f', '#333c57', '#566c86'], ground: '#333c57', b: '#566c86', b2: '#333c57', win: '#ffcd75', type: 'cave'},
    k2istanaSalju: {sky: ['#3b5dc9', '#41a6f6', '#73eff7', '#c7f0ff', '#f4f4f4'], ground: '#f4f4f4', b: '#c7f0ff', b2: '#73eff7', win: '#41a6f6', type: 'ice'},
    k3istana:      {sky: ['#29366f', '#2f4890', '#3b5dc9', '#41a6f6', '#5ab4e6'], ground: '#d4a373', b: '#f4a3c8', b2: '#b13e53', win: '#ffcd75', type: 'palace'},
    k3mercusuar:   {sky: ['#1a1c2c', '#222a44', '#29366f', '#3b4a73', '#566c86'], ground: '#566c86', b: '#f4f4f4', b2: '#e43b44', win: '#ffcd75', type: 'lighthouse'},
    k3kerang:      {sky: ['#29366f', '#3b5dc9', '#41a6f6', '#73c8f0', '#94d8f4'], ground: '#d4a373', b: '#566c86', b2: '#333c57', win: '#ffcd75', type: 'clam'},
    k3kapal:       {sky: ['#41a6f6', '#5ab4e6', '#73c8f0', '#94d8f4', '#b4e8f6'], ground: '#3b5dc9', b: '#ab5236', b2: '#6d4b27', win: '#ffcd75', type: 'ship'}
  };
  function k2Out(id, t) {
    const P = K2[id], d = MQ.Data.allDungeons().find(x => x.id === id);
    bands(P.sky, 84); R(P.ground, 0, 84, W, 12); R(K, 0, 84, W, 1);
    const cx = 100;
    if (P.type === 'factory') {
      R(K, 63, 39, 76, 46); R(P.b, 64, 40, 74, 44); for (let x = 64; x < 138; x += 12) { R(K, x, 32, 12, 9); R(P.b2, x + 1, 33, 10, 7); }  // atap gergaji
      [72, 124].forEach((x, i) => { R(K, x - 1, 14, 9, 20); R(P.b2, x, 15, 7, 19); for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3 + i * 0.2) % 1; ell(x + 3 + Math.sin(p * 6) * 3, 12 - p * 12, 3, 2, '#c7d3de'); } });
      const g = t * 2; for (let k = 0; k < 8; k++) { const a = g + k * Math.PI / 4; R('#ffcd75', 80 + Math.cos(a) * 6, 62 + Math.sin(a) * 6, 2, 2); } ell(81, 63, 3, 3, '#ef7d57'); // roda gigi berputar
    } else if (P.type === 'clock') {
      R(K, 79, 10, 42, 75); R(P.b, 80, 11, 40, 74); R(P.b2, 112, 11, 8, 74);
      for (let k = 0; k < 8; k++) R(K, 80 + k * 2.5, 10 - k, 40 - k * 5, 1);
      ell(cx, 32, 12, 12, K); ell(cx, 32, 11, 11, '#f4f4f4');
      const m = t * 2, h = t / 6; R(K, cx, 32, 1, 1);
      for (let r = 0; r < 9; r++) R(K, cx + Math.sin(m) * r, 32 - Math.cos(m) * r, 1, 1);          // jarum menit berputar
      for (let r = 0; r < 6; r++) R('#e43b44', cx + Math.sin(h) * r, 32 - Math.cos(h) * r, 1, 1);    // jarum jam
    } else if (P.type === 'cave') {
      ell(cx, 84, 46, 40, K, 0, 84); ell(cx, 84, 45, 39, P.b, 0, 84); ell(cx - 12, 62, 22, 18, '#94b0c2', 0, 84);
      if (Math.floor(t * 1.5) % 4 === 0) { let x = 40, y = 0; while (y < 40) { const nx = x + (hash(y + Math.floor(t)) - 0.5) * 10; R('#fff3b0', Math.min(x, nx), y, Math.abs(nx - x) + 1, 1); R('#fff3b0', nx, y, 1, 5); x = nx; y += 5; } }
    } else if (P.type === 'palace') { // istana karang bawah laut: tiga menara berkubah kerang, sinar matahari dari atas, ikan & gelembung
      ctx.globalAlpha = 0.18; for (let k = 0; k < 4; k++) { const x0 = 20 + k * 44 + Math.sin(t * 0.5 + k) * 4; for (let y = 0; y < 84; y++) R('#f4f4f4', x0 + y * 0.35, y, 8, 1); } ctx.globalAlpha = 1; // sinar
      [[cx - 30, 34, 14], [cx + 30, 34, 14], [cx, 20, 18]].forEach(([x, top, w]) => {
        R(K, x - w / 2 - 1, top, w + 2, 85 - top); R(P.b, x - w / 2, top + 1, w, 84 - top); R(P.b2, x + w / 2 - 3, top + 1, 3, 84 - top);
        ell(x, top, w / 2 + 2, 7, K, 0, top + 1); ell(x, top, w / 2 + 1, 6, '#b06fd0', 0, top + 1);
        for (let a = -50; a <= 50; a += 25) { const r = a * Math.PI / 180; for (let k = 2; k < 6; k++) R('#5d275d', x + Math.sin(r) * k * 1.4, top - Math.cos(r) * k, 1, 1); }
        R('#ffcd75', x - 1, top - 9, 2, 3);
        R(K, x - 3, top + 10, 6, 7); R(blink(t, x) ? P.win : '#ef7d57', x - 2, top + 11, 4, 5);
      });
      R(K, cx - 37, 54, 74, 31); R(P.b, cx - 36, 55, 72, 30); for (let x = cx - 36; x < cx + 36; x += 6) R(P.b2, x, 55, 3, 2);         // bangunan tengah
      [[22, 50], [140, 58]].forEach(([x, y]) => { R(K, x - 1, y, 3, 34); R('#e43b44', x, y + 1, 1, 33); R(K, x - 6, y + 8, 6, 3); R('#e43b44', x - 5, y + 9, 4, 1); R(K, x + 1, y + 14, 6, 3); R('#e43b44', x + 2, y + 15, 4, 1); }); // karang
      for (let i = 0; i < 3; i++) { const x = ((hash(i) * 240 + t * (10 + i * 4)) % 240) - 20, y = 14 + i * 12; R(K, x - 1, y - 1, 7, 4); R('#ef7d57', x, y, 5, 2); R('#ef7d57', x - 2, y - 1, 2, 4); R(K, x + 3, y, 1, 1); } // ikan berenang
      for (let i = 0; i < 6; i++) { const p = (t * 0.2 + hash(i)) % 1, x = Math.round(40 + hash(i + 5) * 120), y = Math.round(84 - p * 84); R('#c7f0ff', x - 1, y - 2, 2, 1); R('#c7f0ff', x - 1, y + 1, 2, 1); R('#c7f0ff', x - 2, y - 1, 1, 2); R('#c7f0ff', x + 1, y - 1, 1, 2); }
    } else if (P.type === 'lighthouse') { // mercusuar berbelang di batu karang, jam di tengah, lampu berkedip lemah, kabut lewat
      for (let i = 0; i < 18; i++) if (Math.floor(t * 2 + i) % 4) R('#f4f4f4', hash(i) * W, hash(i + 7) * 40, 1, 1);  // bintang
      ell(cx, 88, 44, 12, K); ell(cx, 88, 43, 11, '#333c57'); ell(cx - 14, 84, 14, 5, '#566c86');                  // batu karang
      for (let y = 22; y < 84; y++) { const hw = Math.round(9 + (y - 22) * 0.11); R(K, cx - hw - 1, y, hw * 2 + 3, 1); R(Math.floor((y - 22) / 10) % 2 ? P.b2 : P.b, cx - hw, y, hw * 2 + 1, 1); }
      R(K, cx - 12, 20, 25, 3); R('#566c86', cx - 11, 21, 23, 1);                                                   // balkon
      const on = Math.floor(t * 1.3) % 5 === 0;                                                                         // lampu hampir mati: sesekali berkedip
      R(K, cx - 8, 8, 17, 13); R(on ? '#fff3b0' : '#5d5a48', cx - 7, 9, 15, 11); R(K, cx, 9, 1, 11);
      for (let k = 0; k < 6; k++) R(K, cx - 9 + k, 7 - k, 19 - k * 2, 1), R('#e43b44', cx - 8 + k, 7 - k, 17 - k * 2, 1); // atap
      ell(cx, 44, 7, 7, K); ell(cx, 44, 6, 6, '#f4f4f4');                                                              // jam
      const m = t * 3, h = t / 2; for (let r = 0; r < 5; r++) R(K, cx + Math.sin(m) * r, 44 - Math.cos(m) * r, 1, 1); for (let r = 0; r < 3; r++) R('#e43b44', cx + Math.sin(h) * r, 44 - Math.cos(h) * r, 1, 1);
      ctx.globalAlpha = 0.75;
      for (let i = 0; i < 5; i++) { const x = ((hash(i) * 260 + t * (5 + i * 2)) % 260) - 50; ell(x, 30 + i * 11, 22, 4, i % 2 ? '#c7d3de' : '#94b0c2'); } // kabut lewat
      ctx.globalAlpha = 1;
    } else if (P.type === 'clam') { // gua batu di pantai, kerang raksasa ungu jadi atap pintu, karang merah & gelembung
      ell(cx, 84, 50, 42, K, 0, 84); ell(cx, 84, 49, 41, P.b, 0, 84); ell(cx + 16, 70, 24, 22, P.b2, 0, 84);
      const open = Math.round((Math.sin(t * 1.2) + 1) * 1.5);                                                 // kerang membuka-tutup pelan
      ell(cx, 62 - open, 28, 18, K, 0, 62 - open); ell(cx, 62 - open, 27, 17, '#b06fd0', 0, 62 - open);
      for (let a = -60; a <= 60; a += 24) { const r = a * Math.PI / 180; for (let k = 4; k < 17; k++) R('#5d275d', cx + Math.sin(r) * k * 1.6, 62 - open - Math.cos(r) * k, 1, 1); }
      R('#f4a3c8', cx - 26, 62 - open, 52, open + 2); ell(cx, 63, 4, 3, '#f4f4f4');                          // celah & mutiara
      [[40, 0], [150, 1], [162, 0]].forEach(([x, i]) => { R(K, x - 1, 62, 3, 22); R('#e43b44', x, 63, 1, 21); R(K, x - 6, 70 + i * 4, 6, 3); R('#e43b44', x - 5, 71 + i * 4, 4, 1); R(K, x + 1, 66 + i * 3, 6, 3); R('#e43b44', x + 2, 67 + i * 3, 4, 1); });
      for (let i = 0; i < 8; i++) { const p = (t * 0.25 + hash(i)) % 1; const x = Math.round(60 + hash(i + 2) * 80), y = Math.round(84 - p * 80); R('#c7f0ff', x - 1, y - 2, 2, 1); R('#c7f0ff', x - 1, y + 1, 2, 1); R('#c7f0ff', x - 2, y - 1, 1, 2); R('#c7f0ff', x + 1, y - 1, 1, 2); } // gelembung naik (cincin)
    } else if (P.type === 'ship') { // kapal bajak laut kue di laut: lambung, dua tiang, layar berlambang kue, bendera
      const bob = Math.round(Math.sin(t * 1.5) * 1.5);
      for (let k = 0; k < 4; k++) R('#73eff7', ((k * 53 + t * 8) % 230) - 20, 86 + (k % 2) * 4, 14, 1); // ombak
      R(K, 52, 62 + bob, 96, 24); R(P.b, 53, 63 + bob, 94, 22); R(P.b2, 53, 79 + bob, 94, 6);
      for (let k = 0; k < 6; k++) R(K, 52 - k, 62 + bob - k, 1, 1), R(K, 147 + k, 62 + bob - k, 1, 1);   // haluan & buritan naik
      [66, 82, 118, 134].forEach(x => { ell(x, 71 + bob, 2.5, 2.5, K); ell(x, 71 + bob, 1.5, 1.5, P.win); }); // jendela bulat
      [[78, 20, 26], [122, 26, 20]].forEach(([x, top, sw]) => { R(K, x - 1, top + bob, 3, 62 - top); R('#6d4b27', x, top + 1 + bob, 1, 61 - top);
        R(K, x - sw / 2 - 1, top + 4 + bob, sw + 2, 22); R('#f4f4f4', x - sw / 2, top + 5 + bob, sw, 20);
        ell(x, top + 15 + bob, 5, 5, '#d4a373'); [[-2, -2], [2, 0], [-1, 2]].forEach(([a, b]) => R('#5d3a28', x + a, top + 15 + b + bob, 1, 1)); }); // layar & kue
      R('#e43b44', 79, 12 + bob + (Math.floor(t * 3) % 2), 9, 5);                                         // bendera berkibar
    } else {
      ell(cx, 84, 40, 36, K, 0, 84); ell(cx, 84, 39, 35, P.b, 0, 84);
      for (let y = 56; y < 84; y += 7) R(P.b2, cx - 38, y, 76, 1);
      [[70, 40], [130, 40]].forEach(([x, y]) => { for (let k = 0; k < 12; k++) R(K, x - k / 2, y + k, k + 1, 1); for (let k = 1; k < 12; k++) R('#f4f4f4', x - k / 2 + 1, y + k, k - 1, 1); });
      for (let i = 0; i < 24; i++) { const p = (t * 0.15 + hash(i)) % 1; R('#f4f4f4', hash(i + 4) * W + Math.sin(t + i) * 3, p * 84, 1, 1); } // salju turun
    }
    ell(cx, 86, 11, 16, K, 0, 84); ell(cx, 87, 9, 14, '#1a1c2c', 0, 84);                     // pintu
    const a = peek(t, 6);
    inEllipse(cx, 86, 9, 14, () => sprite(d.key, cx, 104 - a * 22, {scale: 0.9}));            // monster kunci mengintip
    sprite(d.mobs[0], 30, 90 + Math.round(Math.sin(t * 2) * 2));
  }

  /** 🗼 Menara Tanpa Akhir (2026-12-05): menara batu menembus awan malam, jendela berkedip, bos mengintip dari jendela tengah. */
  function towerOut(t) {
    bands(['#1a1c2c', '#222a44', '#29366f', '#333c57', '#3b4a73'], 84);
    for (let i = 0; i < 26; i++) if (Math.floor(t * 2 + i) % 5) R(i % 3 ? '#f4f4f4' : '#ffcd75', hash(i) * W, hash(i + 9) * 60, 1, 1); // bintang
    R('#257179', 0, 84, W, 12); R('#38b764', 0, 84, W, 2); R(K, 0, 84, W, 1);
    const x0 = 62, w = 36;
    R(K, x0 - 1, 0, w + 2, 85);
    for (let y = 0; y < 84; y += 6) { R(y % 12 ? '#566c86' : '#4a5a73', x0, y, w, 6); R('#333c57', x0, y + 5, w, 1); for (let x = x0 + (y % 12 ? 3 : 9); x < x0 + w; x += 12) R('#333c57', x, y, 1, 5); }
    R('#333c57', x0 + w - 8, 0, 8, 84);
    for (let y = 12; y < 78; y += 14) [x0 + 6, x0 + w - 12].forEach((x, i) => { R(K, x - 1, y - 1, 6, 9); R(blink(t, y + i) ? '#ffcd75' : '#ef7d57', x, y, 4, 7); });
    R(K, x0 - 4, 52, w + 8, 4); R('#94b0c2', x0 - 3, 53, w + 6, 2);                       // balkon
    [x0 - 6, x0 + w + 4].forEach((x, i) => { R('#ab5236', x, 44, 2, 10); ell(x + 1, 42, 1, 2 + (blink(t * 3, i) ? 1 : 0), '#ffcd75'); }); // obor
    ell(x0 + w / 2, 86, 7, 12, K, 0, 84); ell(x0 + w / 2, 87, 5, 10, '#1a1c2c', 0, 84);   // pintu
    for (let i = 0; i < 9; i++) { const x = ((hash(i) * 220 + t * (6 + i)) % 220) - 30; ell(x, 6 + (i % 3) * 5, 14, 3, i % 2 ? '#c7d3de' : '#f4f4f4'); } // awan di puncak
    const bossId = MQ.Tower ? MQ.Tower.place().bosses[0] : null, a = peek(t, 7);
    if (bossId) inRect(x0 + 6, 26, 24, 12, () => sprite(bossId, x0 + 18, 50 - a * 12, {scale: 0.5}));
    if (MQ.Hero && MQ.State && MQ.State.S.hero) ctx.drawImage(MQ.Hero.canvas(MQ.State.S.hero, MQ.State.S.equip, 'idle'), 34, 52 + (Math.floor(t * 2) % 2), 32, 32); // pahlawan di depan menara (Hero.canvas sudah menyimpan)
  }

  const OUT = {menara: towerOut, guaPola: guaPolaOut, kapalKaram: kapalKaramOut, perpustakaan: perpustakaanOut};
  function prep(cv) {
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  }
  return {
    W, H,
    outside(cv, id, t) { prep(cv); if (K2[id]) k2Out(id, t); else (OUT[id] || guaPolaOut)(t); },
    inside(cv, id, t) { prep(cv); inside(id, t); }
  };
})();
