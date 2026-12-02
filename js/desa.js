/* Math Quest — 🏡 Desa Bilangan yang bisa dijelajahi (2026-12-02, GDD §7).
   Desa tampak atas. Ketuk tempat → pahlawan berjalan ke sana (jalur BFS menghindari bangunan, kamera mengikuti).
   Ketuk bangunan → berjalan ke pintunya lalu masuk ke layar yang sudah ada (UI.show), tombol ◀ di sana kembali ke desa.
   Bangunan Bangun Desa (village.js) muncul di lahannya; yang belum dibangun = lahan kosong bertanda.
   Gambar: lapisan diam digambar sekali ke kanvas cadangan (petak 16 px), lalu tiap frame: potongan kamera + benda bergerak. */
'use strict';
window.MQ = window.MQ || {};

MQ.Desa = (() => {
  const {State, UI} = MQ;
  const S = State.S;
  const $ = id => document.getElementById(id);
  const T = 16, COLS = 26, ROWS = 32, W = COLS * T, H = ROWS * T, K = '#1a1c2c';

  /* ===== Tempat (petak): go = layar yang dibuka; pintu = petak di bawah tengah bangunan ===== */
  const PLACES = [
    {id: 'gerbang', go: 'map', name: 'Petualangan', icon: '🗺️', x: 10, y: 0, w: 6, h: 3, kind: 'gate'},
    {id: 'gua', go: 'dungeon', name: 'Dungeon', icon: '🏰', x: 20, y: 0, w: 5, h: 3, kind: 'cave'},
    {id: 'sekolah', go: 'learn', name: 'Kelas', icon: '🎓', x: 2, y: 5, w: 6, h: 4, kind: 'school', roof: '#e43b44', wall: '#ffe4c4'},
    {id: 'toko', go: 'shop', name: 'Toko', icon: '🛒', x: 18, y: 5, w: 5, h: 4, kind: 'shop', roof: '#41a6f6', wall: '#ffe4c4'},
    {id: 'kakek', go: 'quests', name: 'Misi', icon: '📜', x: 2, y: 15, w: 5, h: 4, kind: 'house', roof: '#ffcd75', wall: '#ffe4c4'},
    {id: 'pandai', go: 'smith', name: 'Pandai Besi', icon: '⚒️', x: 18, y: 15, w: 5, h: 4, kind: 'smith', roof: '#566c86', wall: '#c7d3de'},
    {id: 'perpus', go: 'book', name: 'Buku Monster', icon: '📚', x: 2, y: 25, w: 5, h: 4, kind: 'house', roof: '#b06fd0', wall: '#ffe4c4'},
    {id: 'aula', go: 'medals', name: 'Medali', icon: '🏅', x: 18, y: 25, w: 5, h: 4, kind: 'house', roof: '#ef7d57', wall: '#fff3b0'},
    {id: 'kiki', go: 'kiki', name: 'Kiki', icon: '🦉', x: 7, y: 21, w: 4, h: 4, kind: 'tree'},
    {id: 'bangun', go: 'build', name: 'Bangun Desa', icon: '🧱', x: 9, y: 10, w: 1, h: 1, kind: 'board'},
    {id: 'kalender', go: 'cal', name: 'Hari Ini', icon: '📅', x: 16, y: 10, w: 1, h: 1, kind: 'board'}
  ];
  const door = p => ({x: p.x + Math.floor(p.w / 2), y: p.y + p.h});
  /* Lahan Bangun Desa (2×2 petak), urutan sama dengan village.js PROJECTS */
  const PLOTS = {tamanBunga: [9, 14], lampuJalan: [15, 14], pohonApel: [8, 1], kincirAngin: [0, 11], airMancur: [12, 18],
                 rumahBaru: [4, 1], menaraJam: [17, 1], lampion: [14, 22], patung: [15, 18], pelangi: [21, 11]};
  const POND = {x: 20, y: 11, w: 5, h: 3};
  const CRYSTAL = {x: 12, y: 13, w: 2, h: 2};

  /* ===== Kanvas ===== */
  const cv = $('desaCv'), ctx = cv.getContext('2d');
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const b = bg.getContext('2d');
  let SC = 3, VW = 120, VH = 200, cam = {x: 0, y: 0}, builtKey = '';
  const R = (c, x, y, w, h, g = b) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const circle = (cx, cy, r, c, g = b) => { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); R(c, cx - w, cy + dy, w * 2 + 1, 1, g); } };
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const built = id => !!(S.village && S.village.built.includes(id));

  /* ===== Petak terhalang (untuk jalan) ===== */
  let blocked = new Uint8Array(COLS * ROWS);
  function buildGrid() {
    blocked = new Uint8Array(COLS * ROWS);
    const block = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < COLS && j < ROWS) blocked[j * COLS + i] = 1; };
    PLACES.forEach(p => block(p.x, p.y, p.w, p.h));
    block(POND.x, POND.y, POND.w, POND.h); block(CRYSTAL.x, CRYSTAL.y, CRYSTAL.w, CRYSTAL.h);
    Object.entries(PLOTS).forEach(([id, [x, y]]) => { if (built(id) && id !== 'tamanBunga' && id !== 'pelangi') block(x, y, 2, 2); });
    for (let i = 0; i < COLS; i++) { if (i < 10 || i > 15) block(i, 0, 1, 1); } // pagar atas (kecuali gerbang)
  }
  const free = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !blocked[y * COLS + x];
  /** Jalur terpendek (BFS 4 arah) dari petak a ke b; [] bila tidak ada. */
  function path(a, z) {
    if (!free(z.x, z.y)) return [];
    const prev = new Int32Array(COLS * ROWS).fill(-1), start = a.y * COLS + a.x, goal = z.y * COLS + z.x, q = [start];
    prev[start] = start;
    while (q.length) {
      const c = q.shift(); if (c === goal) break;
      const cx = c % COLS, cy = (c / COLS) | 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = cx + dx, ny = cy + dy, n = ny * COLS + nx; if (free(nx, ny) && prev[n] < 0) { prev[n] = c; q.push(n); } });
    }
    if (prev[goal] < 0) return [];
    const out = []; for (let c = goal; c !== start; c = prev[c]) out.push({x: c % COLS, y: (c / COLS) | 0});
    return out.reverse();
  }

  /* ===== Lapisan diam ===== */
  function drawGround() {
    R('#5cb87a', 0, 0, W, H);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const h = hash(i * 31 + j * 17); if (h > 0.7) R('#6cc488', i * T + (h * 11 | 0), j * T + (h * 7 | 0), 2, 1); if (h > 0.93) R('#86d48f', i * T + 4, j * T + 9, 1, 2); }
    const road = (x, y, w, h) => { R('#d4b88a', x * T, y * T, w * T, h * T); R('#c9a46a', x * T, y * T, w * T, 1); R('#e8d4aa', x * T + 2, y * T + 2, w * T - 4, 1); };
    road(12, 3, 2, ROWS - 3); road(3, 9, 20, 1); road(3, 19, 20, 1); road(3, 29, 20, 1); road(8, 25, 2, 4);
    road(11, 12, 4, 4); for (let j = 12; j < 16; j++) for (let i = 11; i < 15; i++) R('#c7b48a', i * T + ((i + j) % 2) * 8, j * T, 8, 8); // alun-alun
    R('#8a6a4a', 0, 0, 10 * T, 4); R('#8a6a4a', 16 * T, 0, 10 * T, 4); // pagar atas
    for (let x = 0; x < W; x += 8) if (x < 10 * T || x >= 16 * T) R('#5d3a28', x, 0, 2, 12);
    // kolam
    R(K, POND.x * T - 1, POND.y * T - 1, POND.w * T + 2, POND.h * T + 2); R('#41a6f6', POND.x * T, POND.y * T, POND.w * T, POND.h * T); R('#73eff7', POND.x * T, POND.y * T, POND.w * T, 2);
    // pohon hiasan di tepi
    [[0, 4], [0, 26], [24, 20], [24, 30], [1, 30], [10, 30], [16, 30], [24, 4]].forEach(([x, y]) => tree(x * T + 8, y * T + 10, 9));
  }
  function tree(cx, cy, r, g = b) { R('#5d4128', cx - 2, cy, 4, r + 2, g); circle(cx, cy - 2, r + 1, K, g); circle(cx, cy - 2, r, '#2e7d6b', g); circle(cx - 2, cy - 4, r - 3, '#4caf6e', g); }
  /** Rumah tampak atas-depan: atap di atas, dinding & pintu di bawah. */
  function house(p, o = {}) {
    const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T, roofH = Math.round(h * 0.55);
    R(K, x - 1, y - 1, w + 2, h + 2);
    R(p.wall || '#ffe4c4', x, y + roofH, w, h - roofH); R('#d4a373', x, y + h - 3, w, 3);
    R(p.roof, x, y, w, roofH); for (let i = 3; i < roofH; i += 4) R('#0002', x, y + i, w, 1); R('#fff6', x, y, w, 2);
    const dx = x + w / 2 - 6; R(K, dx - 1, y + h - 15, 14, 15); R('#ab5236', dx, y + h - 14, 12, 14); R('#ffcd75', dx + 9, y + h - 8, 2, 2);
    [x + 6, x + w - 16].forEach(wx => { R(K, wx - 1, y + roofH + 4, 12, 10); R('#73eff7', wx, y + roofH + 5, 10, 8); R('#c7f0ff', wx, y + roofH + 5, 4, 3); });
    if (o.awning) for (let i = 0; i < w; i += 8) { R('#e43b44', x + i, y + roofH - 2, 4, 6); R('#f4f4f4', x + i + 4, y + roofH - 2, 4, 6); }
  }
  function drawPlace(p) {
    const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T;
    if (p.kind === 'house') house(p);
    else if (p.kind === 'shop') house(p, {awning: true});
    else if (p.kind === 'school') { house(p); R(K, x + w / 2 - 6, y - 14, 12, 16); R('#ffe4c4', x + w / 2 - 5, y - 13, 10, 14); circle(x + w / 2, y - 7, 3, '#ffcd75'); R('#5d3a28', x + w - 10, y - 18, 1, 18); R('#e43b44', x + w - 9, y - 18, 8, 5); }
    else if (p.kind === 'smith') { house(p); R(K, x + w - 14, y - 10, 9, 14); R('#566c86', x + w - 13, y - 9, 7, 12); R(K, x + 6, y + h - 9, 12, 7); R('#566c86', x + 7, y + h - 8, 10, 3); R('#566c86', x + 10, y + h - 5, 4, 3); }
    else if (p.kind === 'gate') {
      R(K, x - 1, y, 14, h); R('#94b0c2', x, y, 12, h); R(K, x + w - 13, y, 14, h); R('#94b0c2', x + w - 12, y, 12, h);
      R(K, x - 1, y + 4, w + 2, 12); R('#c7d3de', x, y + 5, w, 10); R('#e43b44', x + 16, y + 6, w - 32, 8); R('#ffcd75', x + 18, y + 9, w - 36, 2);
      R('#d4b88a', x + 12, y + 16, w - 24, h - 16);
    } else if (p.kind === 'cave') {
      for (let i = 0; i < 6; i++) circle(x + 8 + i * 13, y + 22 + (i % 2) * 6, 13, i % 2 ? '#566c86' : '#94b0c2');
      R(K, x + w / 2 - 12, y + h - 22, 24, 22); circle(x + w / 2, y + h - 22, 12, K); R('#1a1c2c', x + w / 2 - 10, y + h - 20, 20, 20);
    } else if (p.kind === 'tree') {
      R('#5d4128', x + w / 2 - 5, y + h / 2, 10, h / 2); R(K, x + w / 2 - 4, y + h - 10, 8, 10); R('#3b2a17', x + w / 2 - 3, y + h - 9, 6, 9);
      circle(x + w / 2, y + h / 2 - 4, 30, K); circle(x + w / 2, y + h / 2 - 4, 29, '#2e7d6b'); circle(x + w / 2 - 6, y + h / 2 - 10, 20, '#4caf6e'); circle(x + w / 2 + 10, y + h / 2 + 4, 10, '#3f9f68');
      R('#8a6a4a', x + w / 2 - 10, y + h / 2 + 2, 20, 6); R('#ab5236', x + w / 2 - 9, y + h / 2 + 1, 18, 2); // sarang
    } else if (p.kind === 'board') {
      R('#5d3a28', x + 6, y + 6, 3, 10); R(K, x - 1, y - 1, 18, 10); R('#d4a373', x, y, 16, 8); R('#ab5236', x, y + 7, 16, 1); R('#5d3a28', x + 3, y + 3, 10, 1);
    }
  }
  /** Bangunan Bangun Desa di lahannya (atau lahan kosong bertanda 🧱). */
  function drawPlot(id, px, py) {
    const x = px * T, y = py * T;
    if (!built(id)) { // lahan kosong
      for (let i = 0; i < 32; i += 4) { R('#c9a46a', x + i, y, 2, 1); R('#c9a46a', x + i, y + 31, 2, 1); R('#c9a46a', x, y + i, 1, 2); R('#c9a46a', x + 31, y + i, 1, 2); }
      R('#5d3a28', x + 15, y + 10, 2, 12); R(K, x + 9, y + 7, 14, 7); R('#e43b44', x + 10, y + 8, 12, 5); R('#ffcd75', x + 12, y + 9, 3, 3); R('#ffcd75', x + 17, y + 9, 3, 3);
      return;
    }
    switch (id) {
      case 'tamanBunga': for (let i = 0; i < 12; i++) { const fx = x + 3 + (i % 4) * 8, fy = y + 4 + ((i / 4) | 0) * 9; R('#2e7d6b', fx + 1, fy + 2, 1, 4); R(['#e43b44', '#ffcd75', '#f4a3c8', '#b06fd0'][i % 4], fx, fy, 3, 3); } break;
      case 'lampuJalan': [x + 6, x + 24].forEach(lx => { R(K, lx - 1, y + 4, 3, 26); R('#566c86', lx, y + 5, 1, 24); R(K, lx - 3, y + 1, 7, 6); R('#ffcd75', lx - 2, y + 2, 5, 4); }); break;
      case 'pohonApel': tree(x + 16, y + 18, 13); [[-6, 0], [5, -5], [2, 6], [-2, -8], [8, 2]].forEach(([dx, dy]) => circle(x + 16 + dx, y + 16 + dy, 1, '#e43b44')); break;
      case 'kincirAngin': R(K, x + 9, y + 10, 14, 22); R('#ffe4c4', x + 10, y + 11, 12, 20); R('#e43b44', x + 9, y + 6, 14, 6); break;
      case 'airMancur': circle(x + 16, y + 16, 14, K); circle(x + 16, y + 16, 13, '#c7d3de'); circle(x + 16, y + 16, 10, '#41a6f6'); circle(x + 16, y + 16, 3, '#c7d3de'); break;
      case 'rumahBaru': house({x: px, y: py, w: 2, h: 2, roof: '#38b764', wall: '#ffe4c4'}); break;
      case 'menaraJam': R(K, x + 7, y - 14, 18, 46); R('#d4a373', x + 8, y - 13, 16, 44); circle(x + 16, y - 4, 6, K); circle(x + 16, y - 4, 5, '#fff3b0'); R('#ab5236', x + 6, y - 18, 20, 5); break;
      case 'lampion': R('#5d3a28', x, y + 4, 32, 1); for (let i = 0; i < 4; i++) { R(K, x + 3 + i * 8, y + 5, 5, 7); R(i % 2 ? '#e43b44' : '#ffcd75', x + 4 + i * 8, y + 6, 3, 5); } break;
      case 'patung': R(K, x + 6, y + 20, 20, 12); R('#94b0c2', x + 7, y + 21, 18, 10); R(K, x + 11, y + 1, 10, 20); R('#c7d3de', x + 12, y + 2, 8, 18); R('#94b0c2', x + 20, y + 4, 2, 14); break;
      case 'pelangi': ['#e43b44', '#ef7d57', '#ffcd75', '#38b764', '#41a6f6', '#b06fd0'].forEach((c, i) => { for (let a = 0; a <= 40; a++) { const t = Math.PI * a / 40; R(c, x + 16 - Math.cos(t) * (34 - i * 2), y + 30 - Math.sin(t) * (26 - i * 2), 2, 2); } }); break;
    }
  }
  function drawStatic() {
    drawGround();
    Object.entries(PLOTS).forEach(([id, [x, y]]) => { if (id !== 'pelangi') drawPlot(id, x, y); });
    PLACES.forEach(drawPlace);
    drawPlot('pelangi', PLOTS.pelangi[0], PLOTS.pelangi[1]);
    // tugu Kristal Angka
    const cx = (CRYSTAL.x + 1) * T, cy = (CRYSTAL.y + 1) * T;
    R(K, cx - 13, cy + 2, 26, 12); R('#94b0c2', cx - 12, cy + 3, 24, 10); R('#c7d3de', cx - 12, cy + 3, 24, 2);
  }

  /* ===== Pahlawan & gerak ===== */
  const hero = {x: 12 * T + 8, y: 17 * T + 8, tile: {x: 12, y: 17}, path: [], face: 1, walkT: 0, goal: null};
  let tapMark = null, last = 0, running = false, kikiImg = null;
  function setTile(t) { hero.tile = {x: t.x, y: t.y}; hero.x = t.x * T + 8; hero.y = t.y * T + 8; }
  function walkTo(t, place) {
    if (!free(t.x, t.y)) return false;
    hero.path = path(hero.tile, t); hero.goal = place || null; tapMark = {x: t.x, y: t.y, t: 0};
    if (!hero.path.length && hero.tile.x === t.x && hero.tile.y === t.y && place) enter(place);
    return true;
  }
  function enter(p) {
    hero.path = []; hero.goal = null; tapMark = null;
    MQ.Audio.sfx.door();
    UI.setReturn('desa');
    UI.show(p.go);
  }
  /** Jalan sejauh 64 px/detik × dt; boleh melewati beberapa petak dalam satu frame (frame lambat tidak memperlambat). */
  function step(dt) {
    if (!hero.path.length) { hero.walkT = 0; return; }
    hero.walkT += dt;
    let left = 64 * dt;
    while (left > 0 && hero.path.length) {
      const n = hero.path[0], tx = n.x * T + 8, ty = n.y * T + 8, dx = tx - hero.x, dy = ty - hero.y, d = Math.hypot(dx, dy);
      if (dx) hero.face = dx > 0 ? 1 : -1;
      if (d <= left) {
        left -= d; hero.x = tx; hero.y = ty; hero.tile = {x: n.x, y: n.y}; hero.path.shift();
        if (!hero.path.length && hero.goal) { enter(hero.goal); return; }
      } else { hero.x += dx / d * left; hero.y += dy / d * left; left = 0; }
    }
  }

  /* ===== Gambar tiap frame ===== */
  function resize() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    SC = Math.max(2, Math.round(r.width / 190)); // ±12 petak terlihat melebar (HP 2×, iPad 3×)
    VW = Math.ceil(r.width / SC); VH = Math.ceil(r.height / SC);
    if (cv.width !== VW || cv.height !== VH) { cv.width = VW; cv.height = VH; }
  }
  function frame(t) {
    cam.x = Math.max(0, Math.min(W - VW, hero.x - VW / 2)); cam.y = Math.max(0, Math.min(H - VH, hero.y - VH / 2));
    if (W < VW) cam.x = (W - VW) / 2;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#2e7d6b'; ctx.fillRect(0, 0, VW, VH);
    ctx.drawImage(bg, -Math.round(cam.x), -Math.round(cam.y));
    const ox = -Math.round(cam.x), oy = -Math.round(cam.y), g = ctx;
    // air berkilau, kristal bercahaya, asap pandai besi, air mancur, kincir
    for (let i = 0; i < 6; i++) R('#c7f0ff', ox + POND.x * T + 6 + ((i * 13 + t * 8) % (POND.w * T - 12)), oy + POND.y * T + 8 + (i % 3) * 14, 4, 1, g);
    const cx = ox + (CRYSTAL.x + 1) * T, cy = oy + (CRYSTAL.y + 1) * T, glow = Math.sin(t * 2) * 1.5;
    R('#73eff733', cx - 10, cy - 24 + glow, 20, 22, g); R(K, cx - 5, cy - 19 + glow, 10, 20, g); R('#73eff7', cx - 4, cy - 18 + glow, 8, 18, g); R('#c7f0ff', cx - 3, cy - 17 + glow, 3, 8, g); R('#41a6f6', cx + 1, cy - 12 + glow, 3, 10, g);
    const sm = PLACES.find(p => p.id === 'pandai'); for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; R('#c7d3de', ox + (sm.x + sm.w) * T - 11 + Math.sin(t + i) * 2, oy + sm.y * T - 12 - p * 18, 3, 3, g); }
    if (built('airMancur')) { const [fx, fy] = PLOTS.airMancur; for (let i = 0; i < 4; i++) { const p = (t * 1.5 + i / 4) % 1; R('#c7f0ff', ox + fx * T + 15 + Math.sin(i * 2) * p * 8, oy + fy * T + 14 - Math.sin(p * Math.PI) * 10, 2, 2, g); } }
    if (built('kincirAngin')) { const [kx, ky] = PLOTS.kincirAngin, mx = ox + kx * T + 16, my = oy + ky * T + 6, a = t * 2; for (let s = 0; s < 4; s++) for (let r = 2; r < 13; r++) R('#f4f4f4', mx + Math.cos(a + s * Math.PI / 2) * r, my + Math.sin(a + s * Math.PI / 2) * r, 2, 2, g); R(K, mx - 1, my - 1, 3, 3, g); }
    // Kiki di sarang
    const kp = PLACES.find(p => p.id === 'kiki');
    if (kikiImg && kikiImg.complete && kikiImg.naturalWidth) g.drawImage(kikiImg, ox + kp.x * T + kp.w * T / 2 - 8, oy + kp.y * T + kp.h * T / 2 - 14 + Math.round(Math.sin(t * 3)), 16, 16);
    // tanda tujuan
    if (tapMark && hero.path.length) { const s = Math.floor(t * 4) % 2; R('#ffcd75', ox + tapMark.x * T + 5 - s, oy + tapMark.y * T + 7, 6 + s * 2, 2, g); R('#ffcd75', ox + tapMark.x * T + 7, oy + tapMark.y * T + 5 - s, 2, 6 + s * 2, g); }
    // pahlawan
    const fr = hero.path.length ? (Math.floor(hero.walkT * 7) % 2 ? 'walk1' : 'walk2') : 'idle', hc = MQ.Hero.currentCanvas(fr);
    const hx = Math.round(ox + hero.x), hy = Math.round(oy + hero.y);
    R('#0003', hx - 7, hy + 5, 14, 3, g);
    g.save(); g.translate(hx, hy + 6 - 24 - (hero.path.length ? Math.abs(Math.sin(hero.walkT * 10)) : 0)); if (hero.face < 0) g.scale(-1, 1);
    g.drawImage(hc, -12, 0, 24, 24); g.restore();
    placeLabels();
  }
  /* Nama bangunan (DOM, huruf tebal biasa) mengikuti kamera */
  function placeLabels() {
    const box = $('desaLabels');
    if (!box.children.length) box.innerHTML = PLACES.map(p => `<span class="desaLbl" data-p="${p.id}">${p.icon} ${p.name}</span>`).join('');
    [...box.children].forEach(el => {
      // baris paling atas (gerbang, gua): label di tengah bangunan supaya tidak tertutup judul layar
      const p = PLACES.find(q => q.id === el.dataset.p), x = (p.x * T + p.w * T / 2 - cam.x) * SC;
      const y = (p.y * T + (p.y === 0 ? p.h * T * 0.6 : 0) - cam.y) * SC - (p.kind === 'school' ? 54 : 2);
      // bangunan di tepi layar: label digeser masuk supaya tetap terbaca (bangunannya sendiri boleh terpotong)
      const half = (el.offsetWidth || 90) / 2 + 4, x0 = (p.x * T - cam.x) * SC, x1 = ((p.x + p.w) * T - cam.x) * SC, vw = VW * SC;
      const lx = x1 > 0 && x0 < vw ? Math.max(half, Math.min(vw - half, x)) : x;
      el.style.left = Math.round(lx) + 'px'; el.style.top = Math.round(y) + 'px';
      el.hidden = y < 70 || y > VH * SC + 20;
    });
  }
  function loop(ms) {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!$('scr-desa').classList.contains('on')) { running = false; return; }
    const t = ms / 1000, dt = Math.min(0.5, last ? t - last : 0); last = t; // jeda panjang (aplikasi disembunyikan) dibatasi
    step(dt); frame(t);
  }

  /* ===== Ketukan ===== */
  cv.addEventListener('pointerdown', e => {
    MQ.Audio.unlock();
    const r = cv.getBoundingClientRect(), wx = (e.clientX - r.left) / SC + cam.x, wy = (e.clientY - r.top) / SC + cam.y;
    const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
    const p = PLACES.find(q => tx >= q.x && tx < q.x + q.w && ty >= q.y - (q.kind === 'board' ? 1 : 0) && ty < q.y + q.h + (q.kind === 'tree' ? 0 : 0));
    if (p) { MQ.Audio.sfx.click(); walkTo(door(p), p); return; }
    walkTo({x: tx, y: ty});
  });
  $('desaLabels').addEventListener('click', e => {
    const el = e.target.closest('.desaLbl'); if (!el) return;
    const p = PLACES.find(q => q.id === el.dataset.p); MQ.Audio.sfx.click(); walkTo(door(p), p);
  });
  addEventListener('resize', () => { if ($('scr-desa').classList.contains('on')) resize(); });

  UI.renderers.desa = () => {
    const key = (S.village && S.village.built.join(',')) || '';
    if (key !== builtKey || !builtKey) { builtKey = key || '-'; buildGrid(); drawStatic(); }
    if (!free(hero.tile.x, hero.tile.y)) setTile({x: 12, y: 17 - (built('airMancur') ? 1 : 0)});
    hero.path = []; hero.goal = null;
    kikiImg = new Image(); kikiImg.src = MQ.Kiki.img(2);
    requestAnimationFrame(() => { resize(); if (!running) { running = true; last = 0; requestAnimationFrame(loop); } });
  };

  return {PLACES, PLOTS, walkTo, hero, path};
})();
