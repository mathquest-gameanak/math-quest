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
  const isOpen = () => State.bukaSemua() || S.legendCleared.includes(State.examId());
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
    return {id: 'menara' + K(), tower: true, scene: 'kastil', name: `🗼 Menara Kelas ${K()}`, music: 'tower', pace: T.pace,
            mobs, bosses, specs: fs.map(f => f.spec), from: data().at};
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
    const bossF = Math.ceil(t.at / T.block) * T.block;
    const next = towerMedals().find(m => !S.medals[m.id]);
    const stats = STATS.map(([id, icon, name]) =>
      `<div class="tStat"><span class="tIcon">${icon}</span><div class="tInfo"><b>${name}</b><small>${b[id]} <em>+${add[id]}</em> = ${b[id] + add[id]}</small></div>` +
      `<button class="sBtn small tAdd" data-up="${id}"${t.cry ? '' : ' disabled'}>+${T.crystal[id]}<small>1 💎</small></button></div>`).join('');
    $('towerBody').innerHTML =
      `<div class="panel box towerHead"><div class="towerArt">🗼</div><div>` +
        `<b>${done ? 'Menara sudah ditaklukkan!' : `Mulai dari tingkat ${t.at}`}</b>` +
        `<small>${done ? '' : `Musuh Lv ${lvAt(t.at)} · 👑 Bos di tingkat ${bossF}`}</small>` +
        `<small>🏆 Rekor: tingkat ${t.best} dari ${T.floors}</small></div></div>` +
      `<div class="panel box towerCry"><div class="tCryHead"><b>💎 Kristal Menara: ${t.cry}</b>` +
        `<button class="sBtn small" id="towerReset"${t.atk + t.hp + t.def ? '' : ' disabled'}>↺ Atur ulang</button></div>` +
        `<small class="tNote">Status tambahan hanya berlaku di menara. Dapat 1 Kristal setiap mengalahkan bos & 1 Kristal setiap hari.</small>${stats}</div>` +
      (next ? `<div class="panel box tNext"><span>${next.icon}</span><small>Hadiah berikutnya di <b>tingkat ${next.target}</b>: ` +
        `${next.reward.costume ? 'Kostum ' + MQ.Hero.COSTUMES[next.reward.costume].name : next.reward.coins + ' koin'}</small></div>` : '') +
      `<button class="dGo${done ? ' off' : ''}" id="towerGo">${done ? '🏆 Selesai' : `⚔️ Naik dari tingkat ${t.at}`}</button>`;
  }
  UI.renderers.tower = render;

  $('towerBody').addEventListener('click', e => {
    const t = data(), up = e.target.closest('[data-up]');
    if (up && t.cry > 0) { t.cry--; t[up.dataset.up]++; State.save(); MQ.Audio.sfx.equip(); return render(); }
    if (e.target.closest('#towerReset')) {
      return UI.overlay({icon: '↺', title: 'Atur ulang status menara?', text: 'Semua Kristal yang sudah dipakai kembali, lalu bisa dibagi lagi.',
        btn: 'Atur ulang', cb: () => { t.cry += t.atk + t.hp + t.def; t.atk = t.hp = t.def = 0; State.save(); MQ.Audio.sfx.toggle(); render(); }, btn2: 'Batal'});
    }
    if (e.target.closest('#towerGo') && isOpen() && t.at <= T.floors) MQ.Battle.start(place());
  });
  $('towerInfo').addEventListener('click', () => {
    MQ.Audio.sfx.click();
    UI.overlay({icon: '🗼', title: 'Menara Tanpa Akhir', text: `${T.floors} tingkat dengan soal campuran kelasmu. Setiap ${T.block} tingkat ada bos, lalu musuh naik ${T.lvPerBlock} level. ` +
      'Di menara tidak ada XP. Kalahkan bos untuk 💎 Kristal Menara, lalu tambah Serangan, HP, atau Pertahanan khusus di menara. Kalau HP habis, main lagi dari tingkat sesudah bos terakhir.'});
  });
  $('towerBack').addEventListener('click', () => UI.show('dungeon'));

  return {data, isOpen, lvAt, coinsAt, buff, bestAll, place, floorDone, bossDone};
})();
