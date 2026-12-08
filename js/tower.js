/* Math Quest — 🗼 Menara Tanpa Akhir (GDD §16, 2026-12-05).
   Satu menara per kelas (kelas yang sedang dimainkan, S.kelas), 1000 tingkat, dibuka setelah lulus Ujian Legenda kelas itu.
   - Level musuh = startLv + lvPerBlock × blok (blok = 5 tingkat; tingkat ke-5 = bos). Angka di balance.js → tower.
   - Tanpa XP. 💎 Kristal Menara: 1 per bos + 1 hadiah harian. 1 Kristal = +Serangan / +HP / +Pertahanan, hanya di menara.
   - Kalah = keluar; main lagi dari awal blok terakhir (S.tower[kelas].at). Pertarungan: battle.js mode 'tower'.
   - Hadiah pamer: medali "menara*" (collection.js) dengan kostum di tingkat 25, 100, 300, 1000. */
'use strict';
window.MQ = window.MQ || {};

MQ.Tower = (() => {
  const {Data, State, UI} = MQ;
  const S = State.S, T = MQ.Balance.tower;
  const $ = id => document.getElementById(id);
  const K = () => String(S.kelas || 1);
  /** Simpanan menara kelas k (dibuat bila belum ada). */
  const data = (k = K()) => S.tower[k] || (S.tower[k] = {best: 0, at: 1, cry: 0, atk: 0, hp: 0, def: 0, day: ''});
  /** Terbuka setelah lulus Ujian Legenda ⭐⭐⭐ kelas yang sedang dimainkan. */
  const isOpen = () => Data.fields.some(f => f.spec && !f.soon) && // kelas yang masih dibangun (semua 🚧): menara tertutup
    (State.bukaSemua() || S.legendCleared.includes(State.examId()));
  const startLv = k => T.startLv[k] || 40 + 15 * (k - 1);
  const lvAt = (f, k = Number(K())) => startLv(k) + T.lvPerBlock * Math.floor((f - 1) / T.block);
  /** Tambahan status dari Kristal yang sudah dipakai. */
  const buff = (t = data()) => ({atk: t.atk * T.crystal.atk, hp: t.hp * T.crystal.hp, def: t.def * T.crystal.def});
  /** Rekor tertinggi dari semua menara (untuk medali). */
  const bestAll = () => Math.max(0, ...Object.values(S.tower).map(t => t.best || 0));

  /** Tempat pertarungan menara: semua monster & bos kelas ini, soal gabungan semua area kelas ini. */
  function place() {
    const fs = Data.fields.filter(f => f.spec), ds = Data.dungeons;
    const mobs = [...new Set([...fs, ...ds].flatMap(p => p.mobs || []))].filter(id => Data.monsters[id]);
    const bosses = [...new Set([...fs.map(f => f.boss), ...ds.map(d => d.boss), ...ds.map(d => d.key)])].filter(id => id && Data.monsters[id]);
    return {id: 'menara' + K(), tower: true, scene: 'dalamMenara' + (Math.floor((data().at - 1) / 100) % 4), /* latar dalam menara sesuai zona */
            name: `🗼 Menara Kelas ${K()}`, music: 'tower', pace: T.pace,
            mobs, bosses, specs: fs.map(f => f.spec), from: data().at};
  }
  /* Soal makin sulit (2026-12-05): tiap hardEvery tingkat naik 1 tahap (maks hardMax). Jenis soal dipilih berbobot:
     (1 + urutan area 0..1) ^ tahap × (1 + hardWeight × tahap × (pengali waktu jenis − 1)) → materi area akhir
     (perkalian, bangun, pecahan…) & soal pikir makin sering. Kelas 2 tahap 0 → 4: area akhir 30% → 59%, area awal 30% → 9%.
     Kelas 1: soal tambah/kurang/isi/banding/urutan max 10 → 20 mulai tahap 1 (tetap materi Kelas 1). */
  const hardAt = f => Math.min(T.hardMax, Math.floor((f - 1) / T.hardEvery));
  const HARD_NAME = ['Biasa', 'Lebih sulit', 'Sulit', 'Sangat sulit', 'Super sulit'];
  const BIG20 = ['tambah', 'kurang', 'isi', 'banding', 'urutan'];
  function spec(f) {
    const st = hardAt(f), TT = MQ.Balance.think.time, pairs = [];
    const fs = Data.fields.filter(x => x.spec && !x.exam && x.id !== 'arena');
    fs.forEach((x, i) => x.spec.kinds.forEach(k => pairs.push([x.spec, k, fs.length > 1 ? i / (fs.length - 1) : 0])));
    const w = pairs.map(([, k, a]) => Math.pow(1 + a, st) * (1 + T.hardWeight * st * Math.max(0, (TT[k] || 1) - 1)));
    let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
    while (r >= w[i] && i < w.length - 1) r -= w[i++];
    const [sp, k] = pairs[i], out = Object.assign({}, sp, {kinds: [k]});
    if (st >= 1 && sp.max === 10 && BIG20.includes(k)) out.max = 20;
    return out;
  }
  /** Koin dari monster di tingkat f (bos: lebih banyak). Tanpa bahan di menara. */
  const coinsAt = (f, boss) => { const b = Math.floor((f - 1) / T.block);
    return Math.round(boss ? T.coinsBoss + T.bossPerBlock * b : MQ.rand(T.coins[0], T.coins[1]) + T.coinsPerBlock * b); };
  /** Rekor: tingkat f selesai. */
  function floorDone(f) { const t = data(); t.best = Math.max(t.best, f); }
  /** Bos tingkat f kalah: +1 Kristal, main berikutnya mulai tingkat f+1. */
  function bossDone(f) {
    const t = data(); floorDone(f);
    t.at = Math.max(t.at, f + 1); t.cry++; // koin bos diberikan battle.js
  }

  /* ===== Peta menara (2026-12-05): hanya potongan SHOW tingkat di sekitar tingkat mulai (1 blok di bawah, 2 blok di atas),
     jadi gambar tidak memanjang walau menaranya 1000 tingkat. Suasana berganti tiap 100 tingkat (ZONES, berulang).
     Kanvas piksel MW × MH diperbesar CSS; angka tingkat, pahlawan & bos = elemen DOM di atasnya (huruf tebal, bukan piksel). */
  const MW = 160, FH = 14, KK = '#1a1c2c';
  let SHOW = 15, TOP = 24, BOT = 14, MH = TOP + SHOW * FH + BOT;
  /** Peta penuh layar (2026-12-05): kanvas mengikuti ukuran kotak peta (lebar tetap MW piksel), jumlah lantai yang tampil
      menyesuaikan tingginya; `under` = tinggi tombol di bawah peta (px) yang tidak boleh menutupi lantai. Mengembalikan true bila berubah. */
  function fitMap(w, h, under) {
    const sc = w / MW, mh = Math.max(160, Math.round(h / sc)), bot = Math.ceil(under / sc) + 4;
    const show = Math.max(6, Math.floor((mh - 30 - bot) / FH));
    if (mh === MH && bot === BOT && show === SHOW) return false;
    MH = mh; BOT = bot; SHOW = show; TOP = MH - BOT - SHOW * FH;
    return true;
  }
  const ZONES = [
    {icon: '🏰', name: 'Menara Batu', sky: ['#1a1c2c', '#222a44', '#29366f', '#333c57'], wall: '#566c86', wall2: '#333c57', hi: '#94b0c2', stars: 1, torch: 1},
    {icon: '☁️', name: 'Di Atas Awan', sky: ['#41a6f6', '#5ab4f0', '#73c7f7', '#a8e1ff'], wall: '#c7d3de', wall2: '#94b0c2', hi: '#f4f4f4', clouds: 1},
    {icon: '🌇', name: 'Langit Senja', sky: ['#5d275d', '#b13e53', '#ef7d57', '#ffcd75'], wall: '#d4a373', wall2: '#ab5236', hi: '#fff3b0', clouds: 1},
    {icon: '🌌', name: 'Luar Angkasa', sky: ['#0b0c16', '#1a1c2c', '#222a44', '#29366f'], wall: '#3b5dc9', wall2: '#29366f', hi: '#73eff7', stars: 1, planet: 1}];
  const zoneOf = f => ZONES[Math.floor((f - 1) / 100) % ZONES.length];
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  function view() {
    const t = data(), cur = Math.min(t.at, T.floors);
    let lo = Math.max(1, cur - T.block), hi = lo + SHOW - 1;
    if (hi > T.floors) { hi = T.floors; lo = Math.max(1, hi - SHOW + 1); }
    return {t, cur, lo, hi};
  }
  const yOf = (f, hi) => TOP + (hi - f) * FH; // atas pita tingkat f
  const pct = v => (v / MH * 100).toFixed(2) + '%';
  function drawMap(cv, time) {
    const {t, cur, lo, hi} = view(), z0 = zoneOf(cur);
    if (cv.width !== MW || cv.height !== MH) { cv.width = MW; cv.height = MH; }
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const ell = (cx, cy, rx, ry, col) => { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry)))); R(col, cx - w, cy + dy, w * 2 + 1, 1); } };
    const bh = Math.ceil(MH / z0.sky.length); z0.sky.forEach((col, i) => R(col, 0, i * bh, MW, bh + 1));
    if (z0.stars) for (let i = 0; i < 40; i++) if (Math.floor(time * 2 + i * 3) % 6) R(i % 4 ? '#f4f4f4' : '#ffcd75', hash(i) * MW, hash(i + 7) * MH, 1, 1);
    if (z0.planet) { ell(132, 60, 9, 9, '#b06fd0'); R('#ffcd75', 118, 60, 29, 1); R('#5d275d', 136, 54, 4, 3); }
    if (z0.clouds) for (let i = 0; i < 7; i++) { const x = ((hash(i) * 240 + time * (3 + i)) % 240) - 40; ell(x, 40 + hash(i + 3) * (MH - 80), 14, 3, i % 2 ? '#f4f4f4' : '#dfe8f0'); }
    const X0 = 44, TW = 72;
    R(z0.wall, X0, 0, TW, TOP); R(z0.wall2, X0 + TW - 8, 0, 8, TOP); R(KK, X0 - 1, 0, 1, MH); R(KK, X0 + TW, 0, 1, MH);
    for (let f = lo; f <= hi; f++) {
      const z = zoneOf(f), y = yOf(f, hi), done = f <= t.best, now = f === cur, boss = f % T.block === 0;
      R(z.wall, X0, y, TW, FH); R(z.wall2, X0, y + 6, TW, 1);
      for (let x = X0 + (f % 2 ? 4 : 10); x < X0 + TW; x += 12) { R(z.wall2, x, y, 1, 6); R(z.wall2, x + 6, y + 7, 1, 5); }
      R(z.wall2, X0 + TW - 8, y, 8, FH);
      [X0 + 8, X0 + TW - 16].forEach((x, i) => { R(KK, x - 1, y + 2, 6, 9);
        R(done ? (Math.floor(time * 1.3 + f + i) % 5 ? '#ffcd75' : '#ef7d57') : now ? '#fff3b0' : '#29366f', x, y + 3, 4, 7); });
      if (boss) { R(KK, X0 + 31, y + 1, 10, 11); R(done ? '#38b764' : '#e43b44', X0 + 32, y + 2, 8, 9); R('#ffcd75', X0 + 34, y + 4, 4, 2); R('#ffcd75', X0 + 34, y + 3, 1, 1); R('#ffcd75', X0 + 37, y + 3, 1, 1); }
      if (z.torch && now) [X0 - 4, X0 + TW + 2].forEach((x, i) => { R('#ab5236', x, y + 5, 2, 6); R(Math.floor(time * 6 + i) % 2 ? '#ffcd75' : '#ef7d57', x, y + 2, 2, 3); });
      R(KK, X0 - 4, y + FH - 2, TW + 8, 2); R(boss ? '#ffcd75' : z.hi, X0 - 3, y + FH - 2, TW + 6, 1);
      if (now) { R('#fff3b0', X0 - 3, y, 1, FH - 2); R('#fff3b0', X0 + TW + 2, y, 1, FH - 2); }
    }
    for (let i = 0; i < 9; i++) { const x = ((hash(i + 20) * 230 + time * (5 + i)) % 230) - 35; ell(x, 4 + (i % 3) * 6, 18, 4, i % 2 ? '#c7d3de' : '#f4f4f4'); } // awan menutupi puncak
    const yb = TOP + SHOW * FH;
    if (lo === 1) { R('#257179', 0, yb, MW, BOT); R('#38b764', 0, yb, MW, 2); R(KK, 0, yb, MW, 1); ell(X0 + TW / 2, yb + 4, 6, 9, KK); }
    else { R(z0.wall, X0, yb, TW, BOT); for (let k = 0; k < 6; k++) R('#1a1c2c55', 0, yb + k * 2, MW, 2); }
  }
  function mapHtml(extra = '') {
    const {t, cur, lo, hi} = view(), z = zoneOf(cur), zs = Math.floor((cur - 1) / 100) * 100 + 1;
    // ikon di atas peta: 💎 Kristal (jendela status) & 🎁 Hadiah (daftar hadiah menara)
    // info ringkas & ikon menempel di atas peta (zona + rekor kiri, 💎 🎁 kanan)
    let h = `<div class="panel tMap"><canvas id="towerMap"></canvas>` +
      `<div class="tmHud"><span class="tmZone" title="Tingkat ${zs}–${Math.min(zs + 99, T.floors)}">${z.icon} ${z.name}<br>🏆 Rekor ${t.best}</span>` +
      `<span class="tmBtns"><button class="tIconBtn${t.cry ? ' glow' : ''}" id="tCryBtn" aria-label="Kristal Menara">💎<b>${t.cry}</b></button>` +
      `<button class="tIconBtn" id="tRewBtn" aria-label="Hadiah menara">🎁</button></span></div>`;
    for (let f = lo; f <= hi; f++) {
      const cls = f <= t.best ? 'done' : f === cur ? 'now' : '', y = pct(yOf(f, hi) + FH / 2);
      h += `<span class="tmF ${cls}" style="top:${y}">${f <= t.best ? '✔ ' : ''}${f}</span>`;
      if (f % T.block === 0) h += `<span class="tmBoss${f <= t.best ? ' done' : ''}" style="top:${y}">👑 Lv ${lvAt(f)}</span>`;
    }
    const hy = yOf(cur, hi) + FH - 2, HH = 24;
    if (S.hero) h += `<img class="tmHero" alt="" src="${MQ.Hero.url(S.hero, S.equip, 'idle')}" style="top:${pct(hy - HH)};height:${pct(HH)}">`;
    const bf = Math.ceil(cur / T.block) * T.block, ids = place().bosses;
    if (bf <= hi && ids.length) { const id = ids[(bf / T.block) % ids.length];
      if (MQ.Pix.has(id)) h += `<img class="tmBossImg" alt="" src="${MQ.Pix.url(id, 2)}" style="top:${pct(yOf(bf, hi) + FH - 2 - 20)};height:${pct(20)}">`; }
    return h + extra + '</div>';
  }
  let last = 0;
  (function loop(ms) {
    requestAnimationFrame(loop);
    if (ms - last < 80 || document.hidden || !$('scr-tower').classList.contains('on')) return;
    const cv = $('towerMap'); if (cv) { last = ms; drawMap(cv, ms / 1000); }
  })(0);

  /* ===== Layar Menara ===== */
  const STATS = [['atk', '⚔️', 'Serangan'], ['hp', '❤️', 'HP'], ['def', '🛡️', 'Pertahanan']];
  const base = () => { State.setTowerBuff(null); return {atk: State.atk()[0], hp: State.maxHp(), def: State.def()}; };
  const towerMedals = () => MQ.Collection.MEDALS.filter(m => m.id.startsWith('menara'));

  function render() {
    const t = data(), k = K();
    $('towerTitle').textContent = `Menara Kelas ${k}`;
    if (!isOpen()) {
      $('towerBody').innerHTML = `<div class="panel box towerLock"><div class="towerArt">🗼</div><b>Masih terkunci</b>` +
        `<p>Menara Kelas ${k} terbuka setelah kamu lulus <b>Ujian Legenda ⭐⭐⭐</b> Kelas ${k}.</p></div>`;
      return;
    }
    // hadiah harian
    if (t.day !== State.today()) {
      t.day = State.today(); t.cry += T.daily; State.save();
      setTimeout(() => UI.overlay({icon: '💎', title: 'Kristal Harian!', text: `Kamu mendapat ${T.daily} Kristal Menara hari ini. Pakai untuk menambah status di menara!`}), 300);
    }
    const done = t.at > T.floors, b = base(), add = buff(t);
    // tombol naik menempel di bawah peta; baris kecil = gambaran pertarungan berikutnya (level musuh & tingkat soal)
    const go = `<div class="tmGo"><button class="dGo${done ? ' off' : ''}" id="towerGo">${done ? '🏆 Menara sudah ditaklukkan!' : `⚔️ Naik dari tingkat ${t.at}`}` +
      (done ? '' : `<small>Musuh Lv ${lvAt(t.at)} · 📘 Soal ${HARD_NAME[hardAt(t.at)]}</small>`) + `</button></div>`;
    $('towerBody').innerHTML = mapHtml(go);
    const box = $('towerBody').querySelector('.tMap'), r = box.getBoundingClientRect();
    if (r.width && fitMap(r.width, r.height, box.querySelector('.tmGo').offsetHeight + 10)) $('towerBody').innerHTML = mapHtml(go);
    drawMap($('towerMap'), performance.now() / 1000);
    if (!$('towerModal').hidden) (modal === 'cry' ? cryHtml : rewHtml)(); // jendela yang terbuka ikut diperbarui
  }
  UI.renderers.tower = render;
  // ukuran layar berubah (HP diputar, jendela diubah): peta menara dihitung ulang
  window.addEventListener('resize', () => { if ($('scr-tower').classList.contains('on') && isOpen()) render(); });

  /* ===== Jendela pop-up: 💎 Kristal (status menara) & 🎁 Hadiah ===== */
  let modal = '';
  function cryHtml() {
    const t = data(), b = base(), add = buff(t);
    const stats = STATS.map(([id, icon, name]) =>
      `<div class="tStat"><span class="tIcon">${icon}</span><div class="tInfo"><b>${name}</b><small>${b[id]} <em>+${add[id]}</em> = ${b[id] + add[id]}</small></div>` +
      `<button class="sBtn small tAdd" data-up="${id}"${t.cry ? '' : ' disabled'}>+${T.crystal[id]}<small>1 💎</small></button></div>`).join('');
    $('towerModalBody').innerHTML = `<h3 class="tmH">💎 Kristal Menara: ${t.cry}</h3>` +
      `<small class="tNote">Status tambahan hanya berlaku di menara. Dapat 1 Kristal setiap mengalahkan bos & 1 Kristal setiap hari.</small>${stats}` +
      `<button class="sBtn small tReset" id="towerReset"${t.atk + t.hp + t.def ? '' : ' disabled'}>↺ Atur ulang</button>`;
  }
  function rewHtml() {
    const best = bestAll();
    $('towerModalBody').innerHTML = `<h3 class="tmH">🎁 Hadiah Menara</h3><small class="tNote">Medali & hadiah dari rekor tingkat tertinggimu (${best}).</small>` +
      towerMedals().map(m => {
        const got = S.medals[m.id], r = m.reward;
        const prize = r.costume ? `<img class="tRewImg" alt="" src="${MQ.Hero.url(Object.assign({}, S.hero, {costume: r.costume}), S.equip, 'happy')}">Kostum ${MQ.Hero.COSTUMES[r.costume].name}` : `🪙 ${r.coins} koin`;
        return `<div class="tRew${got ? ' got' : ''}"><span class="tRewIcon">${m.icon}</span><div class="tInfo"><b>Tingkat ${m.target} · ${m.name}</b><small>${prize}</small></div>` +
          `<em class="tRewSt">${got ? '✔' : `${Math.min(best, m.target)}/${m.target}`}</em></div>`;
      }).join('');
  }
  function openModal(kind) { modal = kind; (kind === 'cry' ? cryHtml : rewHtml)(); $('towerModal').hidden = false; $('towerModalBody').scrollTop = 0; MQ.Audio.sfx.click(); }

  $('towerBody').addEventListener('click', e => {
    const t = data();
    if (e.target.closest('#tCryBtn')) return openModal('cry');
    if (e.target.closest('#tRewBtn')) return openModal('rew');
    if (e.target.closest('#towerGo') && isOpen() && t.at <= T.floors) MQ.Cutscene.playOnce('menara-intro', () => MQ.Battle.start(place())); // cerita pembuka sekali
  });
  $('towerModal').addEventListener('click', e => {
    const t = data(), up = e.target.closest('[data-up]');
    if (e.target.id === 'towerModal' || e.target.closest('#towerModalClose')) { MQ.Audio.sfx.back(); $('towerModal').hidden = true; return render(); }
    if (up && t.cry > 0) { t.cry--; t[up.dataset.up]++; State.save(); MQ.Audio.sfx.equip(); return render(); }
    if (e.target.closest('#towerReset')) {
      return UI.overlay({icon: '↺', title: 'Atur ulang status menara?', text: 'Semua Kristal yang sudah dipakai kembali, lalu bisa dibagi lagi.',
        btn: 'Atur ulang', cb: () => { t.cry += t.atk + t.hp + t.def; t.atk = t.hp = t.def = 0; State.save(); MQ.Audio.sfx.toggle(); render(); }, btn2: 'Batal'});
    }
  });
  $('towerInfo').addEventListener('click', () => {
    MQ.Audio.sfx.click();
    UI.overlay({icon: '🗼', title: 'Menara Tanpa Akhir', text: 'Penyihir Kusut menyihir sebuah menara sampai tidak ada puncaknya, lalu mengisinya dengan monster yang makin kuat di tiap lantai. ' +
      `${T.floors} tingkat dengan soal campuran kelasmu. Setiap ${T.block} tingkat ada bos, lalu musuh naik ${T.lvPerBlock} level. ` +
      'Di menara tidak ada XP. Kalahkan bos untuk 💎 Kristal Menara (setiap hari juga dapat 1 Kristal saat membuka menara), lalu tambah Serangan, HP, atau Pertahanan khusus di menara. Kalau HP habis, main lagi dari tingkat sesudah bos terakhir.'});
  });
  $('towerBack').addEventListener('click', () => { $('towerModal').hidden = true; UI.show('dungeon'); });

  /** Kristal harian belum diambil hari ini (tanda di Beranda & kartu Dungeon). */
  const dailyReady = () => isOpen() && data().day !== State.today();
  return {spec, hardAt, dailyReady, data, isOpen, lvAt, coinsAt, buff, bestAll, place, floorDone, bossDone};
})();
