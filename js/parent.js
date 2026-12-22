/* Math Quest — layar Orang Tua: gerbang (soal perkalian untuk orang dewasa), laporan perkembangan, pengaturan.
   Semua data hanya dari HP ini (localStorage), tidak dikirim ke mana pun. */
'use strict';
window.MQ = window.MQ || {};

MQ.Parent = (() => {
  const {rand, Data, State, UI, Questions} = MQ;
  const S = State.S;
  const $ = id => document.getElementById(id);
  let gateAns = 0, openUntil = 0; // setelah lolos gerbang, tetap terbuka 10 menit (mis. kembali dari Atur Angka)

  /* ===== Gerbang orang tua ===== */
  UI.renderers.parent = () => {
    renderBukaSemua();
    if (Date.now() < openUntil) { $('parentGate').hidden = true; $('parentBody').hidden = false; renderReport(); return; }
    const a = rand(12, 19), b = rand(3, 9);
    gateAns = a * b;
    $('gateQ').textContent = `Berapa ${a} × ${b}?`;
    $('gateIn').value = ''; $('gateMsg').textContent = '';
    $('parentGate').hidden = false; $('parentBody').hidden = true;
  };
  $('parentGate').addEventListener('submit', e => { // #parentGate adalah <form>
    e.preventDefault();
    if (Number($('gateIn').value) === gateAns) { openUntil = Date.now() + 10 * 60000; $('parentGate').hidden = true; $('parentBody').hidden = false; renderReport(); }
    else $('gateMsg').textContent = 'Jawaban kurang tepat. Coba lagi.';
  });

  /* ===== Laporan ===== */
  const DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  /** Area tempat melatih suatu jenis soal. */
  const whereKind = k => {
    const f = Data.fields.filter(x => x.spec && x.spec.kinds.includes(k)).map(x => x.name);
    return f.length ? f.join(' / ') : 'Arena Latihan';
  };

  function renderReport() {
    // Ringkasan
    const tot = Object.values(S.stats).reduce((a, s) => ({b: a.b + s.b, s: a.s + s.s}), {b: 0, s: 0});
    const acc = tot.b + tot.s ? Math.round(tot.b / (tot.b + tot.s) * 100) + '%' : '–';
    const areas = `${State.mainFields().filter(f => S.cleared.includes(f.id)).length} / ${State.mainFields().length}`;
    $('repSummary').innerHTML = [
      ['Kelas', `Kelas ${S.grade}`], ['Level', S.level], ['Area selesai', areas],
      ['Ujian Kelas 1', S.examBest ? `${S.examBest} / 12` : 'belum'], ['Soal dijawab', tot.b + tot.s], ['Ketepatan', acc]
    ].map(([k, v]) => `<div class="sumBox"><small>${k}</small><b>${v}</b></div>`).join('');

    // 7 hari terakhir: menit bermain & soal benar
    const rows = [];
    let maxMin = 1;
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const v = S.days[State.dateKey(d)] || {t: 0, b: 0, s: 0}, min = Math.round(v.t / 60);
      maxMin = Math.max(maxMin, min);
      rows.push({label: `${DAY[d.getDay()]} ${d.getDate()}`, min, v});
    }
    $('repDays').innerHTML = rows.map(r =>
      `<div class="dayRow"><span>${r.label}</span><div class="dayBar"><div style="width:${r.min / maxMin * 100}%"></div></div>` +
      `<small>${r.min} mnt · ${r.v.b}✓ ${r.v.s}✗</small></div>`).join('');

    // Kemampuan per jenis soal, yang terlemah di atas
    const skills = Object.entries(S.stats).filter(([, s]) => s.b + s.s > 0)
      .map(([k, s]) => ({k, n: s.b + s.s, p: Math.round(s.b / (s.b + s.s) * 100)}))
      .sort((a, b) => a.p - b.p);
    const level = sk => sk.n < 5 ? ['few', 'Data sedikit'] : sk.p < 70 ? ['low', 'Perlu latihan'] : sk.p < 85 ? ['mid', 'Cukup'] : ['high', 'Mahir'];
    $('repSkills').innerHTML = skills.length ? skills.map(sk => {
      const [cls, label] = level(sk);
      const lv = State.mastery(sk.k), badge = lv ? ` · ${State.BADGE[lv]} ${State.BADGE_NAME[lv]}` : ''; // Lencana Mahir
      return `<div class="skRow"><span><b>${Questions.NAMES[sk.k] || sk.k}</b><small>${sk.n} soal · ${sk.p}% benar${badge}</small></span><em class="tag ${cls}">${label}</em></div>`;
    }).join('') : '<p class="note">Belum ada data. Ajak anak bermain dulu.</p>';

    // Saran
    const weak = skills.filter(sk => sk.n >= 5 && sk.p < 70).slice(0, 2);
    $('repAdvice').textContent = weak.length
      ? weak.map(sk => `${Questions.NAMES[sk.k] || sk.k} masih ${sk.p}% benar: ajak berlatih di ${whereKind(sk.k)}.`).join(' ')
      : skills.length ? 'Bagus! Semua jenis soal yang sudah cukup sering dikerjakan berada di atas 70% benar.' : 'Belum ada saran.';

    renderSettings(); renderLimits(); renderBackupAge();
    document.querySelector('#parentBody [data-ptab="data"]').classList.toggle('due', backupDue()); // titik merah: saatnya mencadangkan
    $('btnSkipKelas').closest('.setRow').hidden = S.grade >= 2; // sudah Kelas 2+: tidak perlu
    const n = MQ.Tuner ? MQ.Tuner.changedCount() : 0;
    $('tunBadge').textContent = n ? `${n} angka sedang diubah` : '';
  }

  /* ===== Pengaturan ===== */
  /* Pengaturan nyala/mati, dikelompokkan per kotak di tab Pengaturan: [kunci, nama, penjelasan] */
  const SETTINGS = {
    repLearn: [
      ['santai', 'Mode Santai', 'Musuh tidak menyerang berwaktu. Cocok saat anak lelah atau belajar materi baru.'],
      ['ketik', 'Soal ketik sendiri', 'Mulai Kelas 2: sesekali jawaban diketik dengan papan angka, hanya untuk jenis soal yang sudah dikuasai. Supaya tidak menebak. Benar = serangan JITU.'],
      ['autoSpeak', 'Bacakan soal otomatis', 'Setiap soal langsung dibacakan (untuk anak yang belum lancar membaca).']],
    repSound: [
      ['mp3Music', 'Musik baru', 'Lagu petualangan baru (Ninja Adventure, CC0). Matikan untuk kembali ke musik retro buatan Math Quest.']],
    repLook: [
      ['skin', 'Tampilan Petualangan', 'Panel perkamen, bilah kayu & tombol berbingkai. Matikan untuk kembali ke tampilan lama (biru).'],
      ['tenang', 'Kurangi getar & kilatan', 'Layar tidak bergetar dan tidak berkedip saat bertarung dan di cerita. Cocok untuk anak yang mudah pusing atau peka cahaya.']]
  };
  // "skin" disimpan terpisah (MQ.Skin), pengaturan lain di S.settings
  const isOn = k => (k === 'skin' ? MQ.Skin.get() : !!S.settings[k]);
  /* Kurangi getar & kilatan: nyala dari pengaturan, atau otomatis bila perangkat meminta gerak dikurangi (prefers-reduced-motion).
     Kelas body 'calm' dibaca scene.js (getar & kilat kanvas) dan CSS (getar & kilatan cerita/jawaban). */
  const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function applyCalm() { document.body.classList.toggle('calm', !!S.settings.tenang || !!(RM && RM.matches)); }
  applyCalm();
  if (RM && RM.addEventListener) RM.addEventListener('change', applyCalm);
  const VOLUMES = [['music', '🎵 Musik'], ['sfx', '🔔 Efek suara']];
  function renderSettings() {
    $('repVolumes').innerHTML = VOLUMES.map(([k, label]) =>
      `<label class="volRow"><span>${label}</span><input type="range" min="0" max="100" step="10" value="${Math.round(S.settings[k] * 100)}" data-vol="${k}">` +
      `<b>${Math.round(S.settings[k] * 100)}</b></label>`).join('');
    Object.entries(SETTINGS).forEach(([id, rows]) => ($(id).innerHTML = rows.map(([k, label, desc]) =>
      `<div class="setRow"><span><b>${label}</b><small>${desc}</small></span>` +
      `<button class="toggle ${isOn(k) ? 'on' : ''}" data-set="${k}" aria-pressed="${isOn(k)}">${isOn(k) ? 'Nyala' : 'Mati'}</button></div>`).join('')));
  }
  /* Waktu belajar: target harian, batas main per hari, jam tidur, +15 menit hari ini (daily.js) */
  const LIMITS = [['goal', '🎯 Target harian', 'Soal benar per hari untuk mendapat stempel.', [10, 15, 20, 30, 40], v => `${v} soal`],
                  ['limit', '⏰ Batas main per hari', 'Setelah habis, pertarungan baru tidak bisa dimulai (Kelas tetap boleh).', [0, 15, 20, 30, 45, 60, 90], v => (v ? `${v} menit` : 'Tanpa batas')],
                  ['bed', '🌙 Jam tidur', 'Petualangan tertutup dari jam ini sampai jam 6 pagi.', [-1, 19, 20, 21, 22], v => (v < 0 ? 'Mati' : `${v}.00`)]];
  /* Uang saku: orang tua memberi koin dalam game (bukan uang sungguhan). Jumlah tetap & seminggu sekali supaya tidak jadi "cheat". */
  const ALLOW = {coins: 500, days: 7};
  function allowanceInfo() {
    if (!S.allowance) return {ok: true, next: ''};
    const next = new Date(S.allowance + 'T00:00:00'); next.setDate(next.getDate() + ALLOW.days);
    return {ok: Date.now() >= next.getTime(), next: next.toLocaleDateString('id-ID', {weekday: 'long', day: 'numeric', month: 'long'})};
  }
  function renderLimits() {
    const used = Math.round(((S.days[State.today()] || {}).t || 0) / 60);
    $('repLimits').innerHTML = LIMITS.map(([k, label, desc, opts, fmt]) =>
      `<div class="setRow"><span><b>${label}</b><small>${desc}</small></span><select data-lim="${k}">` +
      opts.map(v => `<option value="${v}"${S.settings[k] === v ? ' selected' : ''}>${fmt(v)}</option>`).join('') + `</select></div>`).join('') +
      `<p class="note">Hari ini sudah main ${used} menit.${S.settings.limit ? ` Sisa ${Math.max(0, Math.ceil(MQ.Daily.minutesLeft()))} menit.` : ''}</p>` +
      (S.settings.limit ? '<button id="btnExtra" class="sBtn small">➕ Tambah 15 menit untuk hari ini</button>' : '') +
      (() => { const a = allowanceInfo();
        return `<div class="setRow allowRow"><span><b>💰 Uang saku</b><small>Beri ${ALLOW.coins} koin dalam game, paling sering seminggu sekali. ` +
          `Koin hanya untuk fashion & barang, tidak ada pembelian sungguhan.${a.ok ? '' : ` Bisa diberikan lagi ${a.next}.`}</small></span>` +
          `<button id="btnAllow" class="sBtn small" ${a.ok ? '' : 'disabled'}>${a.ok ? `Beri ${ALLOW.coins} 🪙` : 'Sudah diberi'}</button></div>`; })();
  }
  $('repLimits').addEventListener('change', e => {
    const sel = e.target.closest('[data-lim]');
    if (!sel) return;
    S.settings[sel.dataset.lim] = Number(sel.value); State.save(); MQ.Audio.sfx.toggle(); renderLimits();
  });
  $('repLimits').addEventListener('click', e => {
    if (e.target.closest('#btnAllow')) {
      if (!allowanceInfo().ok) return;
      S.allowance = State.today(); S.coins += ALLOW.coins; S.allowancePending += ALLOW.coins;
      State.save(); MQ.Audio.sfx.buy(); renderLimits();
      return;
    }
    if (!e.target.closest('#btnExtra')) return;
    const t = State.today();
    S.extra = {date: t, min: (S.extra && S.extra.date === t ? S.extra.min : 0) + 15};
    State.save(); MQ.Audio.sfx.confirm(); renderLimits();
  });
  $('repVolumes').addEventListener('input', e => {
    const r = e.target.closest('[data-vol]');
    if (!r) return;
    S.settings[r.dataset.vol] = Number(r.value) / 100;
    r.nextElementSibling.textContent = r.value;
    MQ.Audio.setVolumes(S.settings.music, S.settings.sfx);
    State.save();
  });
  $('repVolumes').addEventListener('change', () => MQ.Audio.sfx.coin()); // contoh bunyi setelah menggeser
  Object.keys(SETTINGS).forEach(id => $(id).addEventListener('click', e => {
    const b = e.target.closest('[data-set]');
    if (!b) return;
    const k = b.dataset.set;
    if (k === 'skin') MQ.Skin.set(!MQ.Skin.get());
    else S.settings[k] = !isOn(k);
    if (k === 'mp3Music') MQ.Audio.music.setMp3(S.settings.mp3Music);
    if (k === 'tenang') applyCalm();
    MQ.Audio.sfx.toggle(); State.save(); renderSettings();
  }));

  /* Tab halaman Orang Tua: Laporan / Pengaturan / Data */
  function showTab(t) {
    document.querySelectorAll('#parentBody [data-ptab]').forEach(b => { b.classList.toggle('on', b.dataset.ptab === t); b.setAttribute('aria-selected', b.dataset.ptab === t); });
    document.querySelectorAll('#parentBody [data-ppage]').forEach(p => (p.hidden = p.dataset.ppage !== t));
  }
  document.querySelector('#parentBody .pTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-ptab]');
    if (!b || b.classList.contains('on')) return;
    MQ.Audio.sfx.click(); showTab(b.dataset.ptab); msg(''); window.scrollTo(0, 0);
  });

  /* ===== Data permainan: cadangkan, pulihkan, hapus ===== */
  let msgTimer = 0;
  const msg = t => { $('dataMsg').textContent = t; clearTimeout(msgTimer); if (t) msgTimer = setTimeout(() => ($('dataMsg').textContent = ''), 6000); }; // pesan melayang di bawah, hilang sendiri
  const DAY_MS = 864e5;
  /** Perlu diingatkan mencadangkan? (sudah main cukup lama dan cadangan terakhir > 7 hari / belum pernah) */
  const backupDue = () => S.level >= 5 && Date.now() - (S.backupAt || 0) > 7 * DAY_MS;
  const backedUp = () => { S.backupAt = Date.now(); State.save(); renderBackupAge(); };
  /** Umur cadangan + apakah browser menjamin simpanan tidak dihapus (navigator.storage.persisted). */
  function renderBackupAge() {
    const el = $('backupAge');
    if (!el) return;
    const d = S.backupAt ? Math.floor((Date.now() - S.backupAt) / DAY_MS) : -1;
    const age = d < 0 ? 'belum pernah' : d === 0 ? 'hari ini' : `${d} hari lalu`;
    el.classList.toggle('due', backupDue());
    const base = `💾 Cadangan terakhir: ${age}.` + (backupDue() ? ' Sebaiknya cadangkan sekarang.' : '');
    el.textContent = base;
    const st = navigator.storage;
    if (st && st.persisted) st.persisted().then(ok => {
      const home = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      if (!ok && !home) el.textContent = base + ' Simpanan bisa terhapus browser bila lama tidak dibuka: pasang game di Layar Utama.';
    }).catch(() => {});
  }
  $('btnBackupCopy').addEventListener('click', async () => {
    State.save();
    const code = MQ.Save.exportCode();
    $('backupText').value = code;
    backedUp();
    try { await navigator.clipboard.writeText(code); msg('Kode cadangan disalin. Simpan di catatan/WhatsApp.'); }
    catch (e) { $('backupText').select(); msg('Kode ada di kotak di atas. Tekan lama untuk menyalin.'); }
  });
  $('btnBackupFile').addEventListener('click', () => {
    State.save();
    try {
      const blob = new Blob([MQ.Save.exportCode()], {type: 'text/plain'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `math-quest-cadangan-${State.today()}.txt`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      backedUp(); msg('File cadangan diunduh.');
    } catch (e) { msg('Tidak bisa mengunduh di sini. Pakai "Salin kode cadangan".'); }
  });
  /** Pulihkan lalu muat ulang game agar semua layar memakai data baru. */
  function restore(text) {
    if (!MQ.Save.importCode(text)) return msg('Kode/file cadangan tidak dikenali.');
    msg('Berhasil dipulihkan. Memuat ulang...');
    setTimeout(() => location.reload(), 600);
  }
  $('btnRestore').addEventListener('click', () => {
    const t = $('backupText').value.trim();
    if (!t) return msg('Tempel kode cadangan dulu di kotak di atas.');
    UI.overlay({icon: '♻️', title: 'Pulihkan progress?', btn: 'Ya, pulihkan', btn2: 'Batal', cb: () => restore(t),
      text: 'Progress yang sekarang akan diganti dengan isi cadangan.'});
  });
  $('restoreFile').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then(t => UI.overlay({icon: '♻️', title: 'Pulihkan progress?', btn: 'Ya, pulihkan', btn2: 'Batal', cb: () => restore(t),
      text: `Progress yang sekarang akan diganti dengan isi file "${f.name}".`}));
    e.target.value = '';
  });
  /* Mulai langsung di Kelas 2 (anak yang sudah kelas 2 saat baru main): level awal Kelas 2, poin status level yang dilompati,
     perlengkapan dasar Kelas 2 gratis, Kelas 2 terbuka. Kelas 1 tetap bisa dimainkan (GDD §15). */
  $('btnSkipKelas').addEventListener('click', () => {
    if (S.grade >= 2) return msg('Petualangan Kelas 2 sudah terbuka. Pilih 🎒 Kelas di Peta.');
    const L = MQ.Balance.kelasLv[2][0][0];
    UI.overlay({icon: '🎒', title: 'Mulai di Kelas 2?', btn: 'Ya, mulai Kelas 2', btn2: 'Batal',
      text: `Untuk anak yang sudah duduk di kelas 2. Level naik ke ${L} (poin status ikut bertambah), dapat Pedang Besi & Perisai Besi gratis, ` +
            'dan petualangan Kelas 2 langsung terbuka. Kelas 1 tetap bisa dimainkan untuk mengulang.',
      cb: () => {
        if (S.level < L) { S.points += MQ.Calc.pointsTotal(L) - MQ.Calc.pointsTotal(S.level); S.level = L; S.xp = 0; }
        S.grade = Math.max(S.grade, 2); S.kelas = 2;
        ['pedangBesi', 'perisaiBesi'].forEach(id => { State.addItem(id, 1); State.equip(id); });
        S.hp = State.maxHp(); State.save();
        msg(`Selamat datang di Kelas 2! Level ${S.level}. Jangan lupa bagi poin status di Karakter.`);
      }});
  });
  /* Eksperimen: buka semua peta (semua kelas), dungeon & tingkat Pahlawan/Legenda tanpa mengubah progress. Bisa dimatikan lagi. */
  const renderBukaSemua = () => { const b = $('btnBukaSemua'), on = !!S.settings.bukaSemua;
    b.textContent = on ? 'Nyala' : 'Mati'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  $('btnBukaSemua').addEventListener('click', () => {
    S.settings.bukaSemua = !S.settings.bukaSemua; State.save(); renderBukaSemua();
    msg(S.settings.bukaSemua ? 'Semua peta, dungeon & tingkat terbuka untuk eksperimen. Progress asli tidak berubah; matikan lagi kapan saja.' : 'Kunci peta kembali normal sesuai progress.');
  });
  /* Kembalikan semua poin status yang sudah dibagi, supaya bisa dibagi ulang */
  $('btnRespec').addEventListener('click', () => {
    const used = S.alloc.hp + S.alloc.atk + S.alloc.def;
    if (!used) return msg('Belum ada poin status yang dibagi.');
    UI.overlay({icon: '🔄', title: 'Atur ulang poin status?', btn: 'Ya, atur ulang', btn2: 'Batal',
      text: `${used} poin dikembalikan dan bisa dibagi lagi di halaman Karakter.`,
      cb: () => { S.points += used; S.alloc = {hp: 0, atk: 0, def: 0}; S.hp = Math.min(S.hp, State.maxHp()); State.save(); msg(`${used} poin dikembalikan.`); }});
  });
  $('btnReset').addEventListener('click', () => {
    UI.overlay({icon: '⚠️', title: 'Hapus semua progress?', btn: 'Batal', btn2: 'Ya, hapus semua',
      text: 'Level, item, koin, dan karakter akan hilang dan game mulai dari awal. Tidak bisa dibatalkan, kecuali kamu sudah menyimpan cadangan.',
      cb2: () => { MQ.Save.reset(); msg('Semua progress dihapus. Memuat ulang...'); setTimeout(() => location.reload(), 600); }});
  });

  return {backupDue};
})();
