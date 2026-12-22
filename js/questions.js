/* Math Quest — utilitas acak & pembuat soal.

   Setiap soal berbentuk:
     { kind, text, view?, speak, ans, choices: [{v, html}], cols }
       kind    : jenis soal (juga kunci statistik kemampuan)
       text    : tulisan besar di panel soal
       view    : gambar pendukung (HTML/SVG buatan sendiri) — opsional
       speak   : kalimat yang dibacakan tombol 🔊
       ans     : jawaban benar (string, sama dengan salah satu choices[].v)
       cols    : jumlah kolom tombol jawaban (2 atau 3)
       hint    : (opsional) fungsi → HTML petunjuk bergambar, ditampilkan setelah jawaban salah
   Spesifikasi soal per field ada di data.js: { kinds: [...], max }. */
'use strict';
window.MQ = window.MQ || {};

/** Bilangan bulat acak a..b (inklusif). */
MQ.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/** Ambil satu isi array secara acak. */
MQ.pick = arr => arr[MQ.rand(0, arr.length - 1)];
/** Acak isi array di tempat (Fisher-Yates), lalu kembalikan array itu. */
MQ.shuffle = arr => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = MQ.rand(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

MQ.Questions = (() => {
  const {rand, pick, shuffle} = MQ;
  const V = () => MQ.Vis; // dibaca saat dipakai (visuals.js dimuat setelah file ini)

  /** Batas angka Arena per level: Lv1 ≤10, Lv2 ≤15, Lv3 ≤20, lalu +10 per level (maks 100). */
  const maxFor = L => (L <= 1 ? 10 : L === 2 ? 15 : L === 3 ? 20 : Math.min(100, 20 + (L - 3) * 10));

  /** Spesifikasi Arena Latihan: mengikuti level pemain & mode. mode: campur | tambah | kurang | kali */
  function specForLevel(level, mode) {
    if (mode === 'seribu') return {kinds: ['ratusan', 'nilai', 'lompat', 'banding', 'urutan'], max: 1000}; // Kelas 2 Bab 1
    const kinds = mode !== 'campur' ? [mode] : level >= 3 ? ['tambah', 'kurang', 'kali'] : ['tambah', 'kurang'];
    return {kinds, max: maxFor(level), mulA: Math.min(10, level + 1), mulB: level < 3 ? 5 : 10};
  }

  /** 3 bilangan salah yang dekat dengan jawaban: unik, ≥ min, lalu 4 pilihan diacak. */
  function nearChoices(ans, extra = [], min = 0) {
    const pool = shuffle([1, -1, 2, -2, 3, -3].map(d => ans + d));
    const prio = shuffle(extra.slice());          // pengecoh khusus (mis. salah puluhan) didahulukan sebagian
    const cand = [...prio.slice(0, 1), ...pool, ...prio.slice(1)];
    const wrong = [];
    for (const v of cand) {
      if (v >= min && v !== ans && !wrong.includes(v)) wrong.push(v);
      if (wrong.length === 3) break;
    }
    for (let v = ans + 4; wrong.length < 3; v++) if (!wrong.includes(v)) wrong.push(v); // cadangan
    return shuffle([ans, ...wrong]).map(n => ({v: String(n), html: String(n)}));
  }
  const numQ = (kind, text, speak, ans, extra, min, view) =>
    ({kind, text, speak, view, ans: String(ans), choices: nearChoices(ans, extra, min), cols: 2});

  /** Pasang petunjuk bergambar (fungsi → HTML, dibuat hanya saat dibutuhkan). fn = false → tanpa petunjuk. */
  const hint = (q, fn) => { if (fn) q.hint = fn; return q; };

  /* ===== Generator per jenis soal ===== */
  const GEN = {
    tambah(s) {
      if (rand(0, 9) === 0) { const a = rand(1, Math.min(10, s.max)), z = rand(0, 1); // penjumlahan dengan nol (Bab 2E)
        return hint(numQ('tambah', z ? `${a} + 0 = ?` : `0 + ${a} = ?`, z ? `${a} tambah nol sama dengan berapa?` : `nol tambah ${a} sama dengan berapa?`, a, [0, a + 1]),
                    () => V().hintNote(`Ditambah 0 = tidak bertambah. Tetap ${a}.`)); }
      const c = rand(2, s.max), a = rand(1, c - 1), b = c - a;
      const make10 = c > 10 && c <= 20 && a < 10 && b < 10; // melewati 10: strategi "buat 10"
      return hint(numQ('tambah', `${a} + ${b} = ?`, `${a} tambah ${b} sama dengan berapa?`, c, c >= 20 ? [c + 10, c - 10] : []),
                  c <= 20 && (() => (make10 ? V().hintMake10(Math.max(a, b), Math.min(a, b)) : V().hintAdd(a, b, c))));
    },
    kurang(s) {
      if (rand(0, 9) === 0) { const a = rand(1, Math.min(10, s.max)); // pengurangan dengan nol (Bab 3D)
        return hint(numQ('kurang', `${a} − 0 = ?`, `${a} kurang nol sama dengan berapa?`, a, [0, a - 1]),
                    () => V().hintNote(`Dikurangi 0 = tidak ada yang diambil. Tetap ${a}.`)); }
      const a = rand(2, s.max), b = rand(1, a), c = a - b; // b ≤ a → tidak pernah negatif
      return hint(numQ('kurang', `${a} − ${b} = ?`, `${a} kurang ${b} sama dengan berapa?`, c, c >= 20 ? [c + 10, c - 10] : []),
                  a <= 20 && (() => V().hintSub(a, b, c)));
    },
    kali(s) {
      const a = rand(1, s.mulA || 10), b = rand(1, s.mulB || 10), c = a * b;
      return numQ('kali', `${a} × ${b} = ?`, `${a} kali ${b} sama dengan berapa?`, c, [c + a, c - a, c + b, c - b]);
    },
    /** Isi yang kosong: 3 + □ = 5 */
    isi(s) {
      if (rand(0, 1)) {
        const c = rand(2, s.max), a = rand(1, c - 1), b = c - a;
        return hint(rand(0, 1)
          ? numQ('isi', `${a} + □ = ${c}`, `${a} tambah berapa sama dengan ${c}?`, b)
          : numQ('isi', `□ + ${b} = ${c}`, `Berapa tambah ${b} sama dengan ${c}?`, a, [], 1), c <= 20 && (() => V().hintAdd(a, b, c)));
      }
      const a = rand(2, s.max), b = rand(1, a), c = a - b;
      return hint(rand(0, 1)
        ? numQ('isi', `${a} − □ = ${c}`, `${a} kurang berapa sama dengan ${c}?`, b, [], 1)
        : numQ('isi', `□ − ${b} = ${c}`, `Berapa kurang ${b} sama dengan ${c}?`, a, [], 1), a <= 20 && (() => V().hintSub(a, b, c)));
    },
    /** Menghitung gambar benda */
    hitung(s) {
      const n = rand(1, Math.min(10, s.max || 10)), item = pick([['apple', 'apel'], ['star', 'bintang']]);
      return hint(numQ('hitung', 'Ada berapa?', `Ada berapa ${item[1]}?`, n, [], 1, V().count(item[0], n)), () => V().hintCount(item[0], n));
    },
    /** Membandingkan dua bilangan dengan > < = */
    banding(s) {
      const a = rand(0, s.max), b = rand(0, 3) === 0 ? a : rand(0, s.max);
      const ans = a > b ? '>' : a < b ? '<' : '=';
      return hint({kind: 'banding', text: `${a} ○ ${b}`, speak: `${a} dan ${b}. Pilih tanda yang benar.`, ans, cols: 3,
              choices: ['<', '=', '>'].map(v => ({v, html: v}))}, // urutan tetap agar mudah diingat
              Math.max(a, b) <= 20 && (() => V().hintCompare(a, b, ans)));
    },
    /** Mengenal bangun datar & ruang */
    bentuk() {
      const flat = ['lingkaran', 'segitiga', 'persegi', 'persegiPanjang'], solid = ['kubus', 'bola', 'tabung', 'kerucut'];
      const group = pick([flat, solid, [...flat, ...solid]]);
      const opts = shuffle(group.slice()).slice(0, 4), ans = pick(opts), name = V().SHAPES[ans].name;
      return {kind: 'bentuk', text: `Mana ${name}?`, speak: `Mana yang ${name}?`, ans, cols: 2,
              choices: opts.map(v => ({v, html: V().shape(v)}))};
    },
    /** Melanjutkan pola warna/bentuk */
    pola() {
      const tokens = shuffle(Object.keys(V().COLORS).flatMap(c => ['lingkaran', 'kotak', 'segitiga'].map(sh => `${c}-${sh}`)));
      const unit = pick(['AB', 'ABC', 'AAB', 'ABB']);
      const map = {A: tokens[0], B: tokens[1], C: tokens[2]};
      const seq = [];
      for (let i = 0; i < 6; i++) seq.push(map[unit[i % unit.length]]);
      const ans = seq[5];
      // Pengecoh: token lain dari pola itu sendiri dulu (paling masuk akal), lalu token acak
      const distract = [...new Set([map.A, map.B, map.C])].filter(t => t !== ans);
      const rest = tokens.filter(t => t !== ans && !distract.includes(t));
      const opts = shuffle([ans, ...[...distract, ...rest].slice(0, 3)]);
      return {kind: 'pola', text: 'Apa berikutnya?', speak: 'Gambar apa yang berikutnya?', view: V().patternRow(seq.slice(0, 5)),
              ans, cols: 2, choices: opts.map(v => ({v, html: V().token(v)}))};
    },
    /** Membandingkan panjang dua pensil */
    panjang() {
      const la = rand(3, 10);
      let lb; do { lb = rand(3, 10); } while (lb === la);
      const long = rand(0, 1), word = long ? 'panjang' : 'pendek';
      const ans = (la > lb) === Boolean(long) ? 'A' : 'B';
      return {kind: 'panjang', text: `Mana lebih ${word}?`, speak: `Mana pensil yang lebih ${word}?`, view: V().pencils(la, lb),
              ans, cols: 2, choices: ['A', 'B'].map(v => ({v, html: v}))};
    },
    /** Mengukur panjang dengan satuan kotak */
    ukur() {
      const n = rand(2, 9);
      return hint(numQ('ukur', 'Panjang berapa kotak?', 'Pensil ini panjangnya berapa kotak?', n, [], 1, V().ruler(n)), () => V().hintRuler(n));
    },
    /** Puluhan & satuan: ikatan 10 lidi + lidi lepas */
    puluhan(s = {}) {
      const small = (s.max || 100) <= 20, t = small ? (rand(0, 9) ? 1 : 2) : rand(1, 9), o = small && t === 2 ? 0 : rand(0, 9), n = t * 10 + o;
      const swap = o * 10 + t; // kesalahan umum: puluhan & satuan tertukar
      return hint(numQ('puluhan', 'Ada berapa lidi?', 'Satu ikat isinya 10 lidi. Ada berapa lidi semuanya?', n,
                  [swap, n + 10, n - 10].filter(v => v !== n), 1, V().lidi(t, o)), () => V().hintTens(t, o));
    },
    /** Urutan bilangan: sesudah, sebelum, di antara */
    urutan(s) {
      const n = rand(2, Math.min(s.max > 100 ? 999 : 99, s.max) - 1), type = rand(0, 2);
      const line = ans => (n > 100 ? false : () => V().hintLine(n, ans));
      if (type === 0) return hint(numQ('urutan', `${n}, ?`, `Bilangan sesudah ${n} adalah?`, n + 1, [n + 10, n - 1]), line(n + 1));
      if (type === 1) return hint(numQ('urutan', `?, ${n}`, `Bilangan sebelum ${n} adalah?`, n - 1, [n - 10, n + 1].filter(v => v >= 0)), line(n - 1));
      return hint(numQ('urutan', `${n - 1}, ?, ${n + 1}`, `Bilangan di antara ${n - 1} dan ${n + 1} adalah?`, n, [n + 10, n - 10].filter(v => v >= 0)), line(n));
    },
    /** Pasangan bilangan: 7 dipecah jadi 3 dan □, atau "berapa lagi supaya jadi 10" (bingkai sepuluh). */
    pasangan(s) {
      const M = Math.max(5, Math.min(10, s.max || 10));
      if (M >= 10 && rand(0, 2) === 0) {
        const n = rand(1, 9);
        return hint(numQ('pasangan', 'Berapa lagi jadi 10?', `Ada ${n}. Berapa lagi supaya jadi sepuluh?`, 10 - n, [n], 0, V().tenFrame(n)),
                    () => V().hintTen(n));
      }
      const w = rand(3, M), a = rand(1, w - 1), b = w - a, left = rand(0, 1);
      const q = numQ('pasangan', 'Pasangan bilangan', `${w} dipecah jadi ${left ? a : b} dan berapa?`, left ? b : a, [w], 0,
                     left ? V().bond(w, a, '?') : V().bond(w, '?', b));
      return hint(q, () => V().hintBond(w, a, b));
    },
    /** Soal cerita pendek bertokoh (dibacakan otomatis). Petunjuk = model batang. */
    cerita(s) {
      const M = Math.max(5, Math.min(20, s.max || 10));
      const who = pick(PEOPLE), oth = pick(PEOPLE.filter(p => p !== who)), it = pick(THINGS), A = who.n, B = oth.n, X = it.n;
      const P = (n, l, c) => ({n, label: l, c}), Y = '#ffcd75', C = '#73eff7';
      const type = pick(['gabung', 'gabung', 'sisa', 'sisa', 'dua', 'beda', 'ubah']);
      let text, ans, hf, extra = [];
      if (type === 'gabung' || type === 'dua' || type === 'ubah') {
        const c = rand(3, M), a = rand(1, c - 1), b = c - a;
        if (type === 'gabung') {
          text = `${A} punya ${a} ${X}. ${B} memberi ${b} ${X} lagi. Berapa ${X} ${A} sekarang?`; ans = c; extra = [a, b];
          hf = () => V().hintBar([P(a, a, Y), P(b, b, C)], `semua = ${c}`, `${a} + ${b} = ${c}`);
        } else if (type === 'dua') {
          text = `${A} punya ${a} ${X}. ${B} punya ${b} ${X}. Berapa ${X} mereka semuanya?`; ans = c; extra = [a, b];
          hf = () => V().hintBar([P(a, A, Y), P(b, B, C)], `semua = ${c}`, `${a} + ${b} = ${c}`);
        } else {
          text = `${A} punya ${a} ${X}. ${B} memberi lagi. Sekarang ada ${c} ${X}. Berapa ${X} dari ${B}?`; ans = b; extra = [c, a];
          hf = () => V().hintBar([P(a, a, Y), P(b, b, C)], `semua = ${c}`, `${c} − ${a} = ${b}`);
        }
      } else if (type === 'sisa') {
        const a = rand(3, M), b = rand(1, a - 1), c = a - b;
        text = `${A} punya ${a} ${X}. ${b} ${X} ${it.gone}. Berapa sisa ${X} ${A}?`; ans = c; extra = [a, a + b];
        hf = () => V().hintBar([P(c, c, Y), P(b, b, '#566c86')], `mula-mula = ${a}`, `${a} − ${b} = ${c}`);
      } else {
        const a = rand(3, M), b = rand(1, a - 1), d = a - b;
        text = `${A} punya ${a} ${X}. ${B} punya ${b} ${X}. Berapa lebih banyak ${X} ${A}?`; ans = d; extra = [a + b, a];
        hf = () => V().hintBar2(a, b, A, B, `${a} − ${b} = ${d}`);
      }
      const q = numQ('cerita', text, text, ans, extra, 0, V().story(who.id, it.s));
      q.story = true;
      return hint(q, hf);
    }
  };
  /** Teka-teki Peti (tanpa waktu): bilangan misteri, kotak kembar, pola loncat, mundur, cerita dua langkah. */
  GEN.teka = s => {
    const M = Math.max(10, Math.min(20, s.max || 10)), type = pick(['misteri', 'lebih', 'kembar', 'tiga', 'loncat', 'mundur', 'dua']);
    const q = (text, speak, ans, extra, hf, story) => { const r = hint(numQ('teka', text, speak, ans, extra, 0), hf); r.story = !!story; return r; };
    if (type === 'misteri') {
      const n = rand(2, M - 1);
      return q(`Aku lebih dari ${n - 1} dan kurang dari ${n + 1}. Siapa aku?`, `Aku lebih dari ${n - 1} dan kurang dari ${n + 1}. Siapa aku?`, n, [n - 1, n + 1],
               () => V().hintLine(n, n), true);
    }
    if (type === 'lebih') {
      const a = rand(1, M - 3), d = rand(1, 3), up = rand(0, 1);
      return up ? q(`Aku ${d} lebih banyak dari ${a}. Siapa aku?`, `Aku ${d} lebih banyak dari ${a}. Siapa aku?`, a + d, [a, a - d].filter(v => v >= 0),
                    () => V().hintNote(`${a} + ${d} = ${a + d}`), true)
                : q(`Aku ${d} lebih sedikit dari ${a + d}. Siapa aku?`, `Aku ${d} lebih sedikit dari ${a + d}. Siapa aku?`, a, [a + d, a + d + d],
                    () => V().hintNote(`${a + d} − ${d} = ${a}`), true);
    }
    if (type === 'kembar' || type === 'tiga') {
      const k = type === 'kembar' ? 2 : 3, x = rand(1, Math.floor(M / k)), sum = k * x;
      return q(`${Array(k).fill('□').join(' + ')} = ${sum}. Kotaknya sama. □ = ?`,
               `${Array(k).fill('kotak').join(' tambah ')} sama dengan ${sum}. Isi kotaknya sama. Berapa isi satu kotak?`,
               x, [sum, x + 1, x - 1].filter(v => v >= 0), () => V().hintEqual(k, x));
    }
    if (type === 'loncat') {
      const step = M >= 20 ? pick([2, 2, 5]) : 2, start = step === 5 ? 0 : rand(0, Math.max(0, (M - 8) / 2)) * 2;
      const seq = [0, 1, 2, 3].map(i => start + step * (i + (step === 5 ? 1 : 0))), ans = seq[3] + step;
      return q(`${seq.join(', ')}, ?`, `Lanjutkan pola bilangan: ${seq.join(', ')}. Berapa berikutnya?`, ans, [seq[3] + 1, ans + step],
               () => V().hintSeq(seq, ans, `Setiap kali loncat +${step}`));
    }
    if (type === 'mundur') {
      const a = rand(5, M), seq = [a, a - 1, a - 2], ans = a - 3;
      return q(`${seq.join(', ')}, ?`, `Lanjutkan: ${seq.join(', ')}. Berapa berikutnya?`, ans, [a - 1, a + 1],
               () => V().hintSeq(seq, ans, 'Setiap kali mundur −1'));
    }
    const who = pick(PEOPLE), it = pick(THINGS), a = rand(2, M - 2), b = rand(1, M - a), c = rand(1, a + b - 1), r = a + b - c;
    const text = `${who.n} punya ${a} ${it.n}. Dapat ${b} lagi, lalu ${c} ${it.gone}. Berapa sisanya?`;
    return q(text, text, r, [a + b, a + b + c, a - c].filter(v => v >= 0), () => V().hintNote(`${a} + ${b} = ${a + b}, lalu ${a + b} − ${c} = ${r}`), true);
  };

  /* ===== Jenis soal baru 2026-11-26: mengikuti buku Matematika Kelas 1 (Kurikulum Merdeka) + strategi ala Singapura ===== */
  /** Pilihan jawaban berupa teks/gambar (bukan angka): opts = [{v, html}], ans = v yang benar. */
  const optQ = (kind, text, speak, ans, opts, view, cols = 2) => ({kind, text, speak, view, ans: String(ans), cols,
    choices: shuffle(opts.slice()).map(o => ({v: String(o.v), html: o.html}))});
  const QMON = ['jamur', 'kelelawar', 'kepiting', 'lendirBatu', 'hantuKertas', 'jamurUngu', 'lendirLaut'];
  const MON_NAME = {jamur: 'Jamur', kelelawar: 'Kelelawar', kepiting: 'Kepiting', lendirBatu: 'Lendir Batu', hantuKertas: 'Hantu', jamurUngu: 'Jamur Ungu', lendirLaut: 'Lendir Laut'};
  const FR = ['apel', 'jeruk', 'pisang', 'anggur'];

  /** Bab 1D — bilangan urutan: "yang ke-berapa dari bendera?" / "siapa yang ke-3?" */
  GEN.posisi = () => {
    const ids = shuffle(QMON.slice()).slice(0, 5), k = rand(0, 4), who = ids[k], img = id => `<img class="ansPic" src="${MQ.Pix.url(id, 3)}" alt="">`;
    const h = () => V().hintNote('Hitung dari bendera 🚩: pertama, kedua, ketiga, ...') + V().queue(ids, true);
    if (rand(0, 1)) {
      const ans = k + 1, opts = shuffle([1, 2, 3, 4, 5].filter(v => v !== ans)).slice(0, 3).concat(ans);
      return hint(optQ('posisi', `${MON_NAME[who]} urutan ke berapa?`, `Dihitung dari bendera, ${MON_NAME[who]} ada di urutan ke berapa?`,
        ans, opts.map(v => ({v, html: `ke-${v}`})), V().queue(ids)), h);
    }
    return hint(optQ('posisi', `Siapa yang ke-${k + 1}?`, `Dihitung dari bendera, siapa yang ada di urutan ke-${k + 1}?`, who,
      shuffle(ids.filter(x => x !== who)).slice(0, 3).concat(who).map(v => ({v, html: img(v)})), V().queue(ids)), h);
  };
  /** Bab 2D — penjumlahan berulang: 3 kelompok isi 2 → 2 + 2 + 2. */
  GEN.berulang = s => {
    const M = s.max || 10, k = rand(2, 4), n = rand(2, Math.max(2, Math.min(5, Math.floor(M / k)))), c = k * n;
    return hint(numQ('berulang', Array(k).fill(n).join(' + ') + ' = ?', `Ada ${k} kelompok, tiap kelompok ${n}. Semuanya berapa?`, c,
      [c + n, c - n, k + n], 1, V().groups(k, n)),
      () => V().hintSeq(Array.from({length: k - 1}, (_, i) => n * (i + 1)), c, `Hitung loncat ${n}-${n}: ${Array.from({length: k}, (_, i) => n * (i + 1)).join(', ')}`));
  };
  /** Bab 3E — hubungan penjumlahan & pengurangan (keluarga fakta). */
  GEN.keluarga = s => {
    const M = Math.max(5, Math.min(20, s.max || 10)), c = rand(3, M), a = rand(1, c - 1), b = c - a, t = rand(0, 2);
    const q = t === 0 ? numQ('keluarga', `${a} + ${b} = ${c}\n${c} − ${b} = ?`, `${a} tambah ${b} sama dengan ${c}. Jadi ${c} kurang ${b} sama dengan berapa?`, a, [b, c], 0, V().bond(c, a, b))
      : t === 1 ? numQ('keluarga', `${a} + ${b} = ${c}\n${c} − ${a} = ?`, `${a} tambah ${b} sama dengan ${c}. Jadi ${c} kurang ${a} sama dengan berapa?`, b, [a, c], 0, V().bond(c, a, b))
      : numQ('keluarga', `${c} − ${a} = ${b}\n${b} + ${a} = ?`, `${c} kurang ${a} sama dengan ${b}. Jadi ${b} tambah ${a} sama dengan berapa?`, c, [a, b], 0, V().bond(c, a, b));
    q.text = q.text.replace('\n', '  →  ');
    return hint(q, () => V().hintBond(c, a, b));
  };
  /** Bab 4B — mengelompokkan benda menurut bentuk: mana yang berbeda / ada berapa segitiga. */
  GEN.kelompok = () => {
    const flat = ['lingkaran', 'segitiga', 'persegi', 'persegiPanjang'], cols = ['#e43b44', '#ffcd75', '#41a6f6', '#38b764', '#b06fd0', '#ef7d57'];
    if (rand(0, 1)) {
      const same = pick(flat), odd = pick(flat.filter(x => x !== same)), c = shuffle(cols.slice());
      const opts = [0, 1, 2].map(i => ({v: 's' + i, html: V().shapeC(same, c[i])})).concat({v: 'odd', html: V().shapeC(odd, c[3])});
      return hint(optQ('kelompok', 'Mana yang bentuknya beda?', 'Mana yang bentuknya berbeda dari yang lain?', 'odd', opts),
        () => V().hintNote(`Tiga yang lain ${V().SHAPES[same].name}. Yang beda: ${V().SHAPES[odd].name}.`));
    }
    const target = pick(flat), n = rand(1, 4), list = [];
    for (let i = 0; i < n; i++) list.push([target, pick(cols)]);
    while (list.length < 7) list.push([pick(flat.filter(x => x !== target)), pick(cols)]);
    const name = V().SHAPES[target].name;
    return hint(numQ('kelompok', `Ada berapa ${name}?`, `Ada berapa ${name}? Warnanya boleh berbeda.`, n, [], 0, V().shapeRow(shuffle(list))),
      () => V().hintNote(`Cari bentuk ${name} saja, warnanya tidak penting. Ada ${n}.`));
  };
  /** Bab 4C — mengurai & menyusun bangun datar. */
  GEN.susun = () => {
    const t = rand(0, 2);
    if (t === 2) {
      const tt = rand(0, 1), ans = tt ? 'persegi' : 'persegiPanjang';
      const opts = ['persegi', 'persegiPanjang', 'lingkaran', 'segitiga'].map(v => ({v, html: V().shape(v)}));
      return hint(optQ('susun', tt ? '2 segitiga disusun jadi?' : '2 persegi disusun jadi?', tt ? 'Dua segitiga ini disusun menjadi bangun apa?' : 'Dua persegi ini disusun berdampingan menjadi bangun apa?',
        ans, opts, V().pieces(tt ? 'tt' : 'ss')), () => V().hintNote(tt ? 'Dua segitiga siku-siku yang ditempel jadi PERSEGI.' : 'Dua persegi berdampingan jadi PERSEGI PANJANG.'));
    }
    const kinds = [['sq2t', 'segitiga', 2], ['sq4t', 'segitiga', 4], ['tri4t', 'segitiga', 4], ['rect2s', 'persegi', 2], ['sq4s', 'persegi', 4], ['rect3s', 'persegi', 3]];
    const [k, name, n] = pick(kinds);
    return hint(numQ('susun', `Ada berapa ${name} kecil?`, `Bangun ini disusun dari ${name} kecil. Ada berapa?`, n, [], 1, V().split(k)),
      () => V().hintNote(`Hitung tiap warna: ada ${n} ${name}.`));
  };
  /** Bab 5 — bilangan 11–20 & nilai tempat (1 puluhan + satuan), ala Singapura: 14 = 10 dan 4. */
  GEN.belasan = () => {
    const n = rand(11, 20), o = n - 10, t = rand(0, 3);
    const h = () => V().hintNote(`${n} = 10 dan ${o} (1 puluhan, ${o} satuan)`);
    if (t === 0) return hint(numQ('belasan', 'Ada berapa titik?', 'Satu bingkai penuh isinya sepuluh. Ada berapa titik semuanya?', n, [o, n + 1, n - 1], 1, V().tens20(n)), h);
    if (t === 1) return hint(numQ('belasan', `1 puluhan dan ${o} satuan = ?`, `Satu puluhan dan ${o} satuan sama dengan berapa?`, n, [o + 1, 10 + o + 1, o], 1), h);
    if (t === 2) return hint(numQ('belasan', `${n} = 10 dan ?`, `${n} dipecah jadi sepuluh dan berapa?`, o, [n, o + 1], 0, V().bond(n, 10, '?')), h);
    return hint(optQ('belasan', `Angka 1 pada ${n} bernilai?`, `Pada bilangan ${n}, angka satu di depan bernilai berapa?`, 10,
      [1, 10, o || 2, n].filter((v, i, a) => a.indexOf(v) === i).map(v => ({v, html: String(v)}))), h);
  };
  /** Strategi dobel & hampir dobel: 6 + 6 = 12 → 6 + 7 = 13. */
  GEN.dobel = s => {
    const M = Math.max(10, s.max || 20), a = rand(2, Math.floor(M / 2) - (M >= 20 ? 1 : 0)), near = rand(0, 1) && 2 * a + 1 <= M;
    const b = near ? a + 1 : a, c = a + b;
    return hint(numQ('dobel', near ? `${a} + ${a} = ${2 * a}  →  ${a} + ${b} = ?` : `${a} + ${a} = ?`,
      near ? `${a} tambah ${a} sama dengan ${2 * a}. Jadi ${a} tambah ${b} sama dengan berapa?` : `${a} tambah ${a} sama dengan berapa? Ini dobel!`, c, [2 * a, c + 1], 0),
      () => V().hintNote(near ? `Dobel ${a} + ${a} = ${2 * a}, tambah 1 lagi → ${c}` : `Dobel: ${a} dan ${a} → ${c}`));
  };
  /** Bab 8 — diagram gambar: membaca, paling banyak/sedikit, selisih. */
  GEN.data = () => {
    const kinds = shuffle(FR.slice()).slice(0, 3);
    let counts; do { counts = kinds.map(() => rand(1, 6)); } while (new Set(counts).size < 3);
    const data = kinds.map((k, i) => [k, counts[i]]), view = V().picto(data), t = rand(0, 3), N = id => V().FRUITS[id].n;
    const h = () => V().hintNote(data.map(([k, n]) => `${N(k)} ${n}`).join(' · '));
    const fopts = () => kinds.map(v => ({v, html: `<span class="ansFruit">${V().fruit(v)}</span>`}));
    if (t === 0) { const [k, n] = pick(data); return hint(numQ('data', `Ada berapa ${N(k)}?`, `Lihat diagram gambar. Ada berapa ${N(k)}?`, n, [], 1, view), h); }
    if (t === 1) { const k = data.reduce((m, d) => (d[1] > m[1] ? d : m))[0]; return hint(optQ('data', 'Buah apa paling banyak?', 'Buah apa yang paling banyak?', k, fopts(), view, 3), h); }
    if (t === 2) { const k = data.reduce((m, d) => (d[1] < m[1] ? d : m))[0]; return hint(optQ('data', 'Buah apa paling sedikit?', 'Buah apa yang paling sedikit?', k, fopts(), view, 3), h); }
    const [x, y] = shuffle(data.slice()).slice(0, 2).sort((p, q) => q[1] - p[1]);
    return hint(numQ('data', `${N(x[0])} lebih banyak berapa dari ${N(y[0])}?`, `Berapa lebih banyak ${N(x[0])} daripada ${N(y[0])}?`, x[1] - y[1], [x[1], y[1], x[1] + y[1]], 0, view),
      () => V().hintNote(`${N(x[0])} ${x[1]}, ${N(y[0])} ${y[1]} → ${x[1]} − ${y[1]} = ${x[1] - y[1]}`));
  };
  /** Bab 8 — tabel turus: membaca turus. */
  GEN.turus = () => {
    if (rand(0, 1)) {
      const n = rand(2, 12);
      return hint(numQ('turus', 'Turus ini berapa?', 'Satu ikat turus isinya lima. Turus ini menunjukkan berapa?', n, [n + 1, n - 1, n + 5], 1, V().tally(n)),
        () => V().hintNote(`Satu ikat turus = 5. ${Math.floor(n / 5)} ikat dan ${n % 5} garis → ${n}`));
    }
    const kinds = shuffle(FR.slice()).slice(0, 3), data = kinds.map(k => [k, rand(1, 9)]), [k, n] = pick(data), N = V().FRUITS[k].n;
    return hint(numQ('turus', `Berapa ${N} di tabel?`, `Lihat tabel turus. Ada berapa ${N}?`, n, [n + 1, n - 1, n + 5], 1, V().tallyTable(data)),
      () => V().hintNote(`Satu ikat turus = 5. ${N}: ${n}`));
  };

  /* ===== KELAS 2 — Bab 1: Bilangan sampai 1.000 ===== */
  /** Ratusan, puluhan, satuan → bilangan (blok 100 / 10 / 1). */
  GEN.ratusan = () => {
    const r = rand(1, 9), p = rand(0, 9), s = rand(0, 9), n = r * 100 + p * 10 + s;
    const salah = [r * 100 + s * 10 + p, r * 10 + p + s, n + 100, n - 10].filter(v => v !== n && v > 0);
    return hint(numQ('ratusan', `${r} ratusan, ${p} puluhan, ${s} satuan`, `${r} ratusan, ${p} puluhan, dan ${s} satuan. Bilangan berapa?`, n, salah, 1),
      () => V().hintNote(`${r} ratusan = ${r * 100}, ${p} puluhan = ${p * 10}, ${s} satuan = ${s}. Jadi ${r * 100} + ${p * 10} + ${s} = ${n}`));
  };
  /** Nilai tempat: angka yang diberi tanda bernilai berapa? */
  GEN.nilai = () => {
    let r = rand(1, 9), p = rand(1, 9), s = rand(1, 9);
    while (p === r) p = rand(1, 9);
    while (s === r || s === p) s = rand(1, 9);
    const n = r * 100 + p * 10 + s, pos = rand(0, 2), d = [r, p, s][pos], ans = d * [100, 10, 1][pos];
    const nama = ['ratusan', 'puluhan', 'satuan'][pos]; // angka dibuat berbeda semua, jadi tidak ambigu
    const choices = shuffle([d, d * 10, d * 100, n].filter((v, i, a) => a.indexOf(v) === i)).map(v => ({v: String(v), html: String(v)}));
    return hint({kind: 'nilai', text: `Angka ${d} pada ${n} bernilai?`, speak: `Pada bilangan ${n}, angka ${d} bernilai berapa?`, ans: String(ans), choices, cols: 2},
      () => V().hintNote(`Angka ${d} ada di tempat ${nama}, jadi nilainya ${ans}.`));
  };
  /** Loncat 10 atau 100 (maju/mundur) sampai 1.000. */
  GEN.lompat = s => {
    const step = pick([10, 100, 10, 5, 2]), back = rand(0, 2) === 0, max = s.max || 1000;
    const a = step === 100 ? rand(1, 5) * 100 + pick([0, 0, rand(1, 9) * 10]) : rand(10, Math.floor((max - 5 * step) / step)) * step;
    const seq = [0, 1, 2].map(i => (back ? a + (3 - i) * step : a + i * step)), ans = back ? a : a + 3 * step;
    return hint(numQ('lompat', `${seq.join(', ')}, ?`, `Lanjutkan: ${seq.join(', ')}, lalu berapa?`, ans, [ans + (back ? step : -step), ans + 1, ans - 1], 0),
      () => V().hintSeq(seq, ans, `Setiap kali ${back ? 'mundur −' : 'loncat +'}${step}`));
  };

  /* ===== KELAS 2 — Bab 2: Cara berhitung & penjumlahan bersusun ===== */
  /** Susunan bersusun (angka rata kanan) untuk gambar soal & petunjuk. */
  const susunView = (a, b, op, ans = '?') => `<div class="susun"><span></span><span>${a}</span><span>${op}</span><span>${b}</span>` +
    `<i></i><span></span><span>${ans}</span></div>`;
  /** Penjumlahan bersusun 2 angka (kadang 3 angka), sebagian dengan menyimpan. */
  GEN.bersusun = s => {
    const big = (s.max || 100) > 100 && rand(0, 2) === 0;
    let a, b;
    do { a = big ? rand(100, 600) : rand(11, 79); b = big ? rand(10, 300) : rand(11, 99 - a); } while (a + b > (big ? 999 : 99) || b < 10);
    const c = a + b, carry = (a % 10) + (b % 10) >= 10, lupa = carry ? c - 10 : c + 10; // lupa menyimpan: kesalahan umum
    const sa = a % 10, sb = b % 10, pa = Math.floor(a / 10) % 10, pb = Math.floor(b / 10) % 10;
    return hint(numQ('bersusun', `${a} + ${b} = ?`, `${a} ditambah ${b}. Hitung bersusun, mulai dari satuan.`, c, [lupa], 0, susunView(a, b, '+')),
      () => V().hintNote(`Satuan dulu: ${sa} + ${sb} = ${sa + sb}` + (carry ? `, tulis ${(sa + sb) % 10} simpan 1.` : '.') +
        ` Puluhan: ${pa} + ${pb}${carry ? ' + 1' : ''} = ${pa + pb + (carry ? 1 : 0)}. Jadi ${c}.`));
  };
  /** Cara berhitung cepat: tambah puluhan, tambah 9 (= +10 −1), atau buat puluhan genap. */
  GEN.hitungCepat = () => {
    const t = rand(0, 2);
    if (t === 0) { const a = rand(12, 69), p = rand(1, 3) * 10, c = a + p;
      return hint(numQ('hitungCepat', `${a} + ${p} = ?`, `${a} tambah ${p}. Cukup tambah puluhannya!`, c, [a + p / 10, c + 1]), () => V().hintNote(`Tambah ${p / 10} puluhan: ${a} → ${c}. Satuannya tetap ${a % 10}.`)); }
    if (t === 1) { const a = rand(15, 80), c = a + 9;
      return hint(numQ('hitungCepat', `${a} + 9 = ?`, `${a} tambah 9. Tambah 10 lalu kurang 1.`, c, [a + 10, a + 8]), () => V().hintNote(`${a} + 10 = ${a + 10}, lalu kurang 1 = ${c}.`)); }
    const p = rand(2, 7) * 10 + rand(1, 9), q = 10 - (p % 10), c = p + q + rand(1, 2) * 10, b = c - p;
    return hint(numQ('hitungCepat', `${p} + ${b} = ?`, `${p} tambah ${b}. Coba genapkan ke puluhan dulu.`, c, [c - 10, c + 10]),
      () => V().hintNote(`${p} + ${q} = ${p + q} (genap puluhan), lalu + ${b - q} = ${c}.`));
  };

  /* ===== KELAS 2 — Bab 3: Pengurangan bersusun ===== */
  /** Pengurangan bersusun 2 angka, sebagian dengan meminjam. */
  GEN.kurangSusun = () => {
    let a, b;
    do { a = rand(30, 99); b = rand(11, a - 5); } while (b < 10);
    const c = a - b, pinjam = a % 10 < b % 10;
    const salah = pinjam ? [Math.abs((a % 10) - (b % 10)) + (Math.floor(a / 10) - Math.floor(b / 10)) * 10, c + 10] : [c + 10, c - 10]; // lupa meminjam: satuan dibalik
    const sa = a % 10, sb = b % 10, pa = Math.floor(a / 10), pb = Math.floor(b / 10);
    return hint(numQ('kurangSusun', `${a} − ${b} = ?`, `${a} dikurangi ${b}. Hitung bersusun, mulai dari satuan.`, c, salah.filter(v => v >= 0 && v !== c), 0, susunView(a, b, '−')),
      () => V().hintNote(pinjam ? `Satuan ${sa} kurang dari ${sb}: pinjam 1 puluhan → ${sa + 10} − ${sb} = ${sa + 10 - sb}. Puluhan tinggal ${pa - 1} − ${pb} = ${pa - 1 - pb}. Jadi ${c}.`
                                : `Satuan: ${sa} − ${sb} = ${sa - sb}. Puluhan: ${pa} − ${pb} = ${pa - pb}. Jadi ${c}.`));
  };
  /** Mengurang cepat: kurang puluhan, kurang 9 (= −10 +1), atau mengecek dengan penjumlahan. */
  GEN.kurangCepat = () => {
    const t = rand(0, 2);
    if (t === 0) { const a = rand(35, 99), p = rand(1, Math.min(3, Math.floor(a / 10) - 1)) * 10, c = a - p;
      return hint(numQ('kurangCepat', `${a} − ${p} = ?`, `${a} kurang ${p}. Cukup kurangi puluhannya!`, c, [a - p / 10, c - 1]), () => V().hintNote(`Kurangi ${p / 10} puluhan: ${a} → ${c}. Satuannya tetap ${a % 10}.`)); }
    if (t === 1) { const a = rand(20, 90), c = a - 9;
      return hint(numQ('kurangCepat', `${a} − 9 = ?`, `${a} kurang 9. Kurangi 10 lalu tambah 1.`, c, [a - 10, a - 8]), () => V().hintNote(`${a} − 10 = ${a - 10}, lalu tambah 1 = ${c}.`)); }
    const b = rand(11, 40), c = rand(10, 50), a = b + c;
    return hint(numQ('kurangCepat', `${a} − ${b} = ${c}. Cek: ${c} + ${b} = ?`, `Untuk mengecek pengurangan, jumlahkan lagi. ${c} tambah ${b} sama dengan?`, a, [a + 10, a - 10]),
      () => V().hintNote(`Hasil + pengurang = bilangan awal: ${c} + ${b} = ${a}. Jadi pengurangannya benar.`));
  };

  /* ===== KELAS 2 — Bab 4: Panjang (cm, m) & banyaknya air (L, dL) ===== */
  /** Tanda > < = (urutan tetap agar mudah diingat). */
  const signQ = (kind, text, speak, a, b, note) => {
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return hint({kind, text, speak, ans, cols: 3, choices: ['<', '=', '>'].map(v => ({v, html: v}))}, () => V().hintNote(note));
  };
  /** Panjang dalam cm & m: mengukur, 1 m = 100 cm, selisih, membandingkan. */
  GEN.cm = () => {
    const t = rand(0, 3);
    if (t === 0) { const n = rand(2, 9);
      return hint(numQ('cm', 'Berapa cm? (1 kotak = 1 cm)', 'Satu kotak panjangnya 1 sentimeter. Pensil ini panjangnya berapa sentimeter?', n, [], 1, V().ruler(n)), () => V().hintRuler(n)); }
    if (t === 1) { const m = rand(1, 3), cm = pick([0, 0, rand(1, 9) * 10]), c = m * 100 + cm;
      const text = cm ? `${m} m ${cm} cm = ? cm` : `${m} m = ? cm`;
      return hint(numQ('cm', text, `${m} meter${cm ? ` ${cm} sentimeter` : ''} sama dengan berapa sentimeter?`, c, [m * 10 + cm, m + cm, c + 100].filter(v => v !== c), 1),
        () => V().hintNote(`1 m = 100 cm. Jadi ${m} m = ${m * 100} cm${cm ? `, ditambah ${cm} cm = ${c} cm` : ''}.`)); }
    if (t === 2) { const a = rand(30, 90), b = rand(12, a - 5), c = a - b;
      return hint(numQ('cm', `Tali ${a} cm & ${b} cm. Selisih?`, `Tali merah ${a} sentimeter, tali biru ${b} sentimeter. Selisih panjangnya berapa sentimeter?`, c, [a + b, c + 10].filter(v => v !== c), 0),
        () => V().hintNote(`Selisih = yang panjang − yang pendek: ${a} − ${b} = ${c} cm.`)); }
    const m = rand(1, 2), cm = pick([m * 100, m * 100 - rand(1, 5) * 10, m * 100 + rand(1, 5) * 10]);
    return signQ('cm', `${m} m ○ ${cm} cm`, `${m} meter dan ${cm} sentimeter. Pilih tanda yang benar.`, m * 100, cm, `${m} m = ${m * 100} cm. Bandingkan ${m * 100} dengan ${cm}.`);
  };
  /** Banyaknya air dalam liter (L) & desiliter (dL): 1 L = 10 dL. */
  GEN.air = () => {
    const t = rand(0, 3);
    if (t === 0) { const l = rand(1, 5), c = l * 10;
      return hint(numQ('air', `${l} L = ? dL`, `${l} liter sama dengan berapa desiliter?`, c, [l, l * 100, c + 1], 1), () => V().hintNote(`1 L = 10 dL. Jadi ${l} L = ${c} dL.`)); }
    if (t === 1) { const l = rand(1, 4), d = rand(1, 9), c = l * 10 + d;
      return hint(numQ('air', `${l} L ${d} dL = ? dL`, `${l} liter ${d} desiliter sama dengan berapa desiliter?`, c, [l + d, l * 100 + d, c + 10], 1),
        () => V().hintNote(`${l} L = ${l * 10} dL, ditambah ${d} dL = ${c} dL.`)); }
    if (t === 2) { const a = rand(3, 9), b = rand(2, 9), plus = rand(0, 1) || a <= b, c = plus ? a + b : a - b;
      return hint(numQ('air', plus ? `Botol ${a} dL + ${b} dL = ? dL` : `Botol ${a} dL, diminum ${b} dL. Sisa?`,
        plus ? `Botol berisi ${a} desiliter dan ${b} desiliter. Jumlahnya berapa desiliter?` : `Botol berisi ${a} desiliter, diminum ${b} desiliter. Sisanya berapa desiliter?`, c, plus ? [c + 1, c - 1] : [a + b, c + 1], 0),
        () => V().hintNote(plus ? `${a} + ${b} = ${c} dL` : `${a} − ${b} = ${c} dL`)); }
    const d = pick([10, rand(6, 9), rand(11, 15)]);
    return signQ('air', `1 L ○ ${d} dL`, `1 liter dan ${d} desiliter. Pilih tanda yang benar.`, 10, d, `1 L = 10 dL. Bandingkan 10 dengan ${d}.`);
  };

  /* ===== KELAS 2 — Bab 5: Waktu, durasi & uang ===== */
  const jamTxt = (h, m) => `${h}.${String(m).padStart(2, '0')}`;
  /** Pilihan jawaban berupa teks (mis. jam "3.30" atau "Rp500"). */
  const textQ = (kind, text, speak, ans, wrong, view) =>
    ({kind, text, speak, view, ans, cols: 2, choices: shuffle([ans, ...wrong.filter((v, i, a) => v !== ans && a.indexOf(v) === i).slice(0, 3)]).map(v => ({v, html: v}))});
  /** Membaca jam: tepat, setengah, dan kelipatan 5 menit. */
  GEN.jam = () => {
    const h = rand(1, 12), m = pick([0, 0, 30, 30, 15, 45, rand(1, 11) * 5]), ans = jamTxt(h, m), h2 = h % 12 + 1;
    const wrong = [jamTxt(h, (m + 30) % 60), jamTxt(h2, m), jamTxt(m ? Math.min(12, Math.max(1, m / 5)) : h2, h * 5 % 60), jamTxt(h === 1 ? 12 : h - 1, m)];
    return hint(textQ('jam', 'Pukul berapa?', 'Lihat jamnya. Pukul berapa sekarang?', ans, wrong, V().clock(h, m)),
      () => V().hintNote(`Jarum pendek (merah) menunjuk jam ${h}. Jarum panjang (biru) di angka ${m / 5 || 12} = ${m} menit. Jadi pukul ${ans}.`));
  };
  /** Durasi: lama waktu dalam jam, 1 jam = 60 menit, waktu sesudah. */
  GEN.durasi = () => {
    const t = rand(0, 2);
    if (t === 0) { const a = rand(6, 10), d = rand(1, 4), b = a + d;
      return hint(numQ('durasi', `Pukul ${a}.00 sampai ${b}.00. Berapa jam?`, `Dari pukul ${a} sampai pukul ${b}. Lamanya berapa jam?`, d, [a + b, b], 1), () => V().hintNote(`Hitung loncat jam: ${a} → ${b}, ada ${d} jam.`)); }
    if (t === 1) { const j = rand(1, 3), c = j * 60;
      return hint(numQ('durasi', `${j} jam = ? menit`, `${j} jam sama dengan berapa menit?`, c, [j * 100, j * 10, c + 10], 1), () => V().hintNote(`1 jam = 60 menit. Jadi ${j} jam = ${c} menit.`)); }
    const h = rand(6, 10), add = pick([30, 15, 60]), m = pick([0, 15, 30].filter(x => x + add < 60 || add === 60)), tot = h * 60 + m + add, ans = jamTxt(Math.floor(tot / 60), tot % 60);
    return hint(textQ('durasi', `${add === 60 ? '1 jam' : add + ' menit'} setelah ${jamTxt(h, m)}?`, `${add === 60 ? 'Satu jam' : add + ' menit'} setelah pukul ${jamTxt(h, m)}, pukul berapa?`,
      ans, [jamTxt(h, m), jamTxt(h + 1, (m + add) % 60), jamTxt(Math.floor(tot / 60) + 1, tot % 60), jamTxt(h, (m + 10) % 60)], V().clock(h, m)),
      () => V().hintNote(`Mulai ${jamTxt(h, m)}, tambah ${add} menit → ${ans}.`));
  };
  /** Uang rupiah: menjumlah koin/uang kertas, kembalian, menukar. */
  const rp = n => 'Rp' + n.toLocaleString('id-ID');
  GEN.uang = () => {
    const t = rand(0, 2);
    if (t === 0) { const a = pick([100, 200, 500]) * rand(1, 3), b = pick([100, 200, 500, 1000]), c = a + b;
      return hint(textQ('uang', `${rp(a)} + ${rp(b)} = ?`, `${a} rupiah ditambah ${b} rupiah, jadi berapa rupiah?`, rp(c), [rp(c + 100), rp(c - 100), rp(c + 1000), rp(a * b > 9999 ? c + 500 : c + 200)]),
        () => V().hintNote(`${a} + ${b} = ${c}. Jadi ${rp(c)}.`)); }
    if (t === 1) { const bayar = pick([1000, 2000, 5000]), harga = rand(1, bayar / 100 - 1) * 100, c = bayar - harga;
      return hint(textQ('uang', `Harga ${rp(harga)}, bayar ${rp(bayar)}. Kembalian?`, `Harganya ${harga} rupiah. Kamu bayar ${bayar} rupiah. Kembaliannya berapa?`, rp(c), [rp(c + 100), rp(c - 100 || 50), rp(harga), rp(bayar + harga)]),
        () => V().hintNote(`Kembalian = uang dibayar − harga: ${bayar} − ${harga} = ${c}. Jadi ${rp(c)}.`)); }
    const [besar, kecil] = pick([[1000, 500], [1000, 100], [2000, 1000], [5000, 1000], [500, 100]]), n = besar / kecil;
    return hint(numQ('uang', `${rp(besar)} = berapa uang ${rp(kecil)}?`, `${besar} rupiah sama dengan berapa uang ${kecil} rupiah?`, n, [n * 10, n + 5].filter(v => v !== n), 1),
      () => V().hintNote(`${besar} : ${kecil} = ${n}. Jadi ${rp(besar)} = ${n} × ${rp(kecil)}.`));
  };

  /* ===== KELAS 2 — Bab 6–7: Perkalian ===== */
  const loncat = (n, k) => Array.from({length: k}, (_, i) => n * (i + 1));
  /** Arti perkalian: k kelompok berisi n = k × n (gambar kelompok), atau penjumlahan berulang → perkalian. */
  GEN.kaliArti = () => {
    const k = rand(2, 5), n = rand(2, 5), c = k * n;
    if (rand(0, 1)) return hint(numQ('kaliArti', `${k} × ${n} = ?`, `Ada ${k} kelompok, tiap kelompok ${n}. ${k} kali ${n} sama dengan berapa?`, c, [k + n, c + n, c - n], 1, V().groups(k, n)),
      () => V().hintSeq(loncat(n, k - 1), c, `${k} kelompok isi ${n}: loncat ${n}-${n}`));
    return hint(numQ('kaliArti', `${Array(k).fill(n).join(' + ')} = ? × ${n}`, `${Array(k).fill(n).join(' tambah ')}. Sama dengan berapa kali ${n}?`, k, [n, c, k + 1], 1),
      () => V().hintNote(`Angka ${n} dijumlah ${k} kali, jadi ${k} × ${n}.`));
  };
  /** Perkalian tabel: s.tabel = bilangan yang dikalikan (Peta 6: 2, 5, 3, 4; Peta 7: 6, 7, 8, 9, 1). */
  GEN.kaliTabel = s => {
    const a = pick(s.tabel || [1, 2, 3, 4, 5, 6, 7, 8, 9]), b = rand(1, 9), c = a * b, swap = rand(0, 1);
    const [x, y] = swap ? [b, a] : [a, b]; // kadang ditukar: 3 × 4 = 4 × 3
    return hint(numQ('kaliTabel', `${x} × ${y} = ?`, `${x} kali ${y} sama dengan berapa?`, c, [c + a, c - a, a + b].filter(v => v !== c), 0),
      () => V().hintSeq(loncat(a, Math.max(1, b - 1)).slice(0, b - 1), c, `Loncat ${a}-${a} sebanyak ${b} kali`));
  };
  /** Soal cerita perkalian. */
  GEN.kaliCerita = s => {
    const a = pick(s.tabel || [2, 5, 3, 4]), b = rand(2, 9), c = a * b;
    const [wadah, isi] = pick([['kotak', 'kue'], ['piring', 'apel'], ['kantong', 'kelereng'], ['vas', 'bunga'], ['mobil', 'roda']]);
    const n = wadah === 'mobil' ? 4 : a, tot = wadah === 'mobil' ? 4 * b : c;
    return hint(numQ('kaliCerita', `${b} ${wadah}, tiap ${wadah} ${n} ${isi}. Semua?`, `Ada ${b} ${wadah}. Tiap ${wadah} berisi ${n} ${isi}. Semuanya ada berapa ${isi}?`, tot, [b + n, tot + n, tot - n], 1),
      () => V().hintNote(`${b} ${wadah} × ${n} ${isi} = ${b} × ${n} = ${tot}.`));
  };

  /* ===== KELAS 3 — Jumlah & kurang bersusun 3–4 angka (Teluk Bersusun), 2026-12-08 ===== */
  const digs = n => String(n).split('').reverse().map(Number); // satuan dulu
  /** Pilihan angka tanpa titik ribuan (sama seperti tulisan bersusun di buku). */
  const colQ = (kind, text, speak, ans, wrong, view) => {
    const w = [...new Set(wrong.filter(v => v !== ans && v >= 0))];
    for (let d = 10; w.length < 3; d *= 10) [ans + d, ans - d].forEach(v => { if (v >= 0 && !w.includes(v) && v !== ans && w.length < 3) w.push(v); });
    return textQ(kind, text, speak, String(ans), shuffle(w).slice(0, 3).map(String), view);
  };
  const KOLOM = ['satuan', 'puluhan', 'ratusan', 'ribuan'];
  /** Penjumlahan bersusun 3–4 angka, sering dengan menyimpan lebih dari sekali. Pengecoh: lupa menyimpan. */
  GEN.susunBesar = () => {
    let a, b;
    do { const four = rand(0, 1); a = four ? rand(1000, 6999) : rand(120, 899); b = four ? rand(100, 2999) : rand(100, 899); } while (a + b > 9999);
    const c = a + b, A = digs(a), B = digs(b), n = String(c).length;
    let carry = 0, lupa = 0; const steps = [];
    for (let i = 0; i < n; i++) { const s = (A[i] || 0) + (B[i] || 0) + carry; lupa += ((A[i] || 0) + (B[i] || 0)) % 10 * 10 ** i;
      if (i < Math.max(A.length, B.length)) steps.push(`${KOLOM[i]}: ${(A[i] || 0)} + ${(B[i] || 0)}${carry ? ' + 1' : ''} = ${s}` + (s >= 10 ? ` → tulis ${s % 10}, simpan 1` : '')); carry = s >= 10 ? 1 : 0; }
    return hint(colQ('susunBesar', `${a} + ${b} = ?`, `${a} ditambah ${b}. Hitung bersusun, mulai dari satuan.`, c, [lupa, c + 10, c - 10, c + 100], susunView(a, b, '+')),
      () => V().hintNote(steps.join('. ') + `. Jadi ${c}.`));
  };
  /** Pengurangan bersusun 3–4 angka, sering dengan meminjam. Pengecoh: lupa meminjam (angka kecil dikurangi angka besar). */
  GEN.kurangBesar = () => {
    let a, b;
    do { const four = rand(0, 1); a = four ? rand(2000, 9999) : rand(300, 999); b = four ? rand(500, a - 300) : rand(100, a - 50); } while (b < 100 || a - b < 10);
    const c = a - b, A = digs(a), B = digs(b);
    let pinjam = 0, lupa = 0; const steps = [];
    for (let i = 0; i < A.length; i++) { const top = A[i] - pinjam, bot = B[i] || 0; lupa += Math.abs(A[i] - bot) * 10 ** i;
      if (i < B.length || pinjam) steps.push(top < bot ? `${KOLOM[i]}: ${top} kurang dari ${bot}, pinjam → ${top + 10} − ${bot} = ${top + 10 - bot}` : `${KOLOM[i]}: ${top} − ${bot} = ${top - bot}`);
      pinjam = top < bot ? 1 : 0; }
    return hint(colQ('kurangBesar', `${a} − ${b} = ?`, `${a} dikurangi ${b}. Hitung bersusun, mulai dari satuan.`, c, [lupa, c + 10, c - 100, c + 100], susunView(a, b, '−')),
      () => V().hintNote(steps.join('. ') + `. Jadi ${c}.`));
  };

  /* ===== KELAS 3 — Pembagian (Pasar Apung) & pembagian bersisa (Gua Sisa), 2026-12-08 =====
     Tanda bagi ":" seperti di buku sekolah Indonesia. Petunjuk: pembagian = kebalikan perkalian (loncat a-a). */
  const BENDA = [['kue', 'kotak'], ['apel', 'keranjang'], ['ikan', 'ember'], ['kerang', 'kantong'], ['kelereng', 'gelas'], ['permen', 'toples']];
  const ANAK = ['anak', 'teman', 'piring'];
  /** Pembagian: fakta, kebalikan perkalian, bagi rata, dan mengelompokkan. s.tabel = pembagi (bawaan 2–9). */
  GEN.bagi = s => {
    const a = pick(s.tabel || [2, 3, 4, 5, 6, 7, 8, 9]), b = rand(2, 9), c = a * b, t = rand(0, 3);
    const step = () => V().hintSeq(loncat(a, b - 1), c, `Loncat ${a}-${a} sampai ${c}: ada ${b} loncatan. Jadi ${c} : ${a} = ${b}`);
    const wrong = [b + 1, b - 1, a, c - a].filter(v => v !== b && v > 0);
    const [X, W] = pick(BENDA);
    if (t === 0) return hint(numQ('bagi', `${c} : ${a} = ?`, `${c} dibagi ${a} sama dengan berapa?`, b, wrong, 1), step);
    if (t === 1) return hint(numQ('bagi', `${a} × ${b} = ${c}, maka ${c} : ${a} = ?`, `${a} kali ${b} sama dengan ${c}. Jadi ${c} dibagi ${a} sama dengan berapa?`, b, wrong, 1),
      () => V().hintNote(`Pembagian = kebalikan perkalian. ${a} × ${b} = ${c}, jadi ${c} : ${a} = ${b}.`));
    if (t === 2) { const who = pick(ANAK);
      return hint(numQ('bagi', `${c} ${X} dibagi rata ke ${a} ${who}. Tiap ${who} dapat?`, `${c} ${X} dibagi rata ke ${a} ${who}. Tiap ${who} dapat berapa ${X}?`, b, wrong, 1),
        () => V().hintNote(`Bagi rata: ${c} : ${a}. Cari: ${a} × berapa = ${c}? ${a} × ${b} = ${c}.`)); }
    return hint(numQ('bagi', `${c} ${X}, tiap ${W} ${a}. Berapa ${W}?`, `Ada ${c} ${X}. Tiap ${W} diisi ${a} ${X}. Perlu berapa ${W}?`, b, wrong, 1), step);
  };
  /** Pembagian bersisa: hasil bagi, sisa, atau soal cerita (kotak penuh / sisa). Sisa selalu lebih kecil dari pembagi. */
  GEN.bagiSisa = s => {
    const a = pick(s.tabel || [3, 4, 5, 6, 7, 8, 9]), b = rand(2, 9), r = rand(1, a - 1), c = a * b + r, t = rand(0, 3);
    const help = () => V().hintSeq(loncat(a, b - 1), a * b, `Loncat ${a}-${a} sampai ${a * b} (${b} kali). ${c} − ${a * b} = ${r} sisa`);
    const [X, W] = pick(BENDA);
    if (t === 0) return hint(numQ('bagiSisa', `${c} : ${a} = ${b} sisa ?`, `${c} dibagi ${a} sama dengan ${b}, sisa berapa?`, r, [r + 1, a - r, r + a, b].filter(v => v !== r && v >= 0), 0), help);
    if (t === 1) return hint(numQ('bagiSisa', `${c} : ${a} = ? sisa ${r}`, `${c} dibagi ${a} sama dengan berapa, sisa ${r}?`, b, [b + 1, b - 1, r, a].filter(v => v !== b && v > 0), 1), help);
    if (t === 2) return hint(numQ('bagiSisa', `${c} ${X}, tiap ${W} ${a}. Berapa ${W} penuh?`, `Ada ${c} ${X}. Tiap ${W} diisi ${a}. Ada berapa ${W} yang penuh?`, b, [b + 1, b - 1, r].filter(v => v !== b && v > 0), 1), help);
    return hint(numQ('bagiSisa', `${c} ${X}, tiap ${W} ${a}. Sisa berapa ${X}?`, `Ada ${c} ${X}. Tiap ${W} diisi ${a}. Berapa ${X} yang tersisa?`, r, [r + 1, a - r, b].filter(v => v !== r && v >= 0), 0), help);
  };
  /** Soal cerita 2 langkah (fitur Kelas 3, bar model): kali lalu bagi, atau kurang lalu bagi. Hasil selalu bulat. */
  GEN.bagiCerita = s => {
    const P = (n, l, c) => ({n, label: l, c}), Y = '#ffcd75', C = '#73eff7', [X, W] = pick(BENDA), who = pick(ANAK);
    const k = rand(2, 5), b = rand(2, 9), tot = k * b; // dibagi rata ke k, tiap bagian b
    if (rand(0, 1)) { // langkah 1: g wadah × n isi = tot; langkah 2: tot : k
      const ns = [2, 3, 4, 5, 6, 8, 9, 10].filter(n => tot % n === 0 && n !== tot && tot / n >= 2), n = ns.length ? pick(ns) : tot / 2, g = tot / n;
      return hint(numQ('bagiCerita', `${g} ${W}, tiap ${W} ${n} ${X}. Dibagi rata ke ${k} ${who}. Tiap ${who}?`,
        `Ada ${g} ${W}, tiap ${W} berisi ${n} ${X}. Semua dibagi rata ke ${k} ${who}. Tiap ${who} dapat berapa ${X}?`, b, [tot, b + 1, b - 1, g].filter(v => v !== b && v > 0), 1),
        () => V().hintBar(Array.from({length: k}, () => P(b, '?', Y)), `semua = ${g} × ${n} = ${tot}`, `1) ${g} × ${n} = ${tot}   2) ${tot} : ${k} = ${b}`));
    }
    const m = rand(2, 9), all = tot + m; // langkah 1: all − m = tot; langkah 2: tot : k
    return hint(numQ('bagiCerita', `Ada ${all} ${X}, ${m} dimakan. Sisanya dibagi rata ke ${k} ${who}. Tiap ${who}?`,
      `Ada ${all} ${X}. ${m} ${X} dimakan. Sisanya dibagi rata ke ${k} ${who}. Tiap ${who} dapat berapa ${X}?`, b, [tot, b + 1, Math.floor(all / k)].filter(v => v !== b && v > 0), 1),
      () => V().hintBar([...Array.from({length: k}, () => P(b, '?', Y)), P(m, m, C)], `semua = ${all}`, `1) ${all} − ${m} = ${tot}   2) ${tot} : ${k} = ${b}`));
  };

  /* ===== KELAS 3 — Perkalian lanjutan (Hutan Kelapa) & berat (Bukit Timbang), 2026-12-08 ===== */
  /** Pilihan angka dengan pengecoh khusus (bukan ±1): ans & wrong = bilangan, ditampilkan dengan pemisah ribuan. */
  const bigQ = (kind, text, speak, ans, wrong, view) => {
    const w = [...new Set(wrong.filter(v => v !== ans && v >= 0))];
    for (let d = 10; w.length < 3; d += 10) [ans + d, ans - d].forEach(v => { if (v >= 0 && v !== ans && !w.includes(v) && w.length < 3) w.push(v); });
    return textQ(kind, text, speak, ribu(ans), shuffle(w).slice(0, 3).map(ribu), view);
  };
  /** Aturan perkalian: kali 0 & 1, kali 10 & 100, puluhan × satuan, tiga bilangan (boleh dikelompokkan). */
  GEN.kaliAturan = () => {
    const t = rand(0, 4);
    if (t === 0) { const a = rand(2, 99), z = rand(0, 1), c = z ? 0 : a;
      return hint(bigQ('kaliAturan', z ? `${a} × 0 = ?` : `1 × ${a} = ?`, z ? `${a} kali nol sama dengan berapa?` : `1 kali ${a} sama dengan berapa?`, c, z ? [a, 1, a * 10] : [a + 1, a * 10, 1]),
        () => V().hintNote(z ? 'Dikali 0 hasilnya selalu 0 (tidak ada yang diambil).' : `Dikali 1 hasilnya tetap: ${a}.`)); }
    if (t === 1) { const a = rand(2, 9) * (rand(0, 2) ? 1 : 10), m = a < 10 ? pick([10, 100]) : 10, c = a * m;
      return hint(bigQ('kaliAturan', `${a} × ${m} = ?`, `${a} kali ${m} sama dengan berapa?`, c, [a * m * 10, a * m / 10, a + m]),
        () => V().hintNote(`Dikali ${m}: tambahkan ${m === 10 ? 'satu' : 'dua'} angka 0 di belakang. ${a} → ${ribu(c)}.`)); }
    if (t === 2) { const p = rand(2, 9), b = rand(2, 9), c = p * 10 * b;
      return hint(bigQ('kaliAturan', `${p * 10} × ${b} = ?`, `${p * 10} kali ${b} sama dengan berapa?`, c, [p * b, c + 10 * b, c - 10, p * 10 + b]),
        () => V().hintNote(`${p * 10} = ${p} puluhan. ${p} × ${b} = ${p * b}, jadi ${p * b} puluhan = ${c}.`)); }
    if (t === 3) { const a = rand(2, 5), b = rand(2, 5), d = pick([2, 5, 10]), c = a * b * d;
      return hint(bigQ('kaliAturan', `${a} × ${b} × ${d} = ?`, `${a} kali ${b} kali ${d} sama dengan berapa?`, c, [a * b + d, a + b * d, c + d, c - a]),
        () => V().hintNote(`Kalikan dua dulu: ${a} × ${b} = ${a * b}, lalu ${a * b} × ${d} = ${c}.`)); }
    const a = rand(3, 9), b = rand(3, 9), c = a * b;
    return hint(bigQ('kaliAturan', `${a} × ${b} = ${c}, maka ${a} × ${b + 1} = ?`, `${a} kali ${b} sama dengan ${c}. Jadi ${a} kali ${b + 1} sama dengan berapa?`, c + a, [c + 1, c + b, c + a + 10]),
      () => V().hintNote(`Pengali bertambah 1, hasilnya bertambah ${a}: ${c} + ${a} = ${c + a}.`));
  };
  /** Puluhan × satuan bersusun (23 × 4): pecah jadi puluhan & satuan. Pengecoh: lupa menyimpan, lupa mengalikan satuan. */
  GEN.kaliPuluhan = () => {
    const p = rand(1, 9), s = rand(1, 9), n = p * 10 + s, b = rand(2, 9), c = n * b, tens = p * 10 * b, ones = s * b;
    const wrong = [tens + s, Number(`${p * b}${ones}`), c + 10, c - 10, (p * b) * 10 + ones % 10];
    const help = () => V().hintNote(`${n} = ${p * 10} + ${s}. ${p * 10} × ${b} = ${tens}, ${s} × ${b} = ${ones}. ${tens} + ${ones} = ${c}.`);
    if (rand(0, 2)) return hint(bigQ('kaliPuluhan', `${n} × ${b} = ?`, `${n} kali ${b} sama dengan berapa?`, c, wrong), help);
    const [X, W] = pick(BENDA);
    return hint(bigQ('kaliPuluhan', `${b} ${W}, tiap ${W} ${n} ${X}. Semua?`, `Ada ${b} ${W}. Tiap ${W} berisi ${n} ${X}. Semuanya ada berapa ${X}?`, c, wrong), help);
  };
  /** Berat (g & kg): membaca timbangan, kg ↔ g (1 kg = 1.000 g), menjumlah berat. */
  const kgTxt = g => (g >= 1000 ? `${Math.floor(g / 1000)} kg` + (g % 1000 ? ` ${g % 1000} g` : '') : `${g} g`);
  GEN.berat = () => {
    const t = rand(0, 4);
    if (t === 0) { const v = rand(1, 19) * 50; // timbangan 1 kg, garis kecil tiap 50 g
      return hint(textQ('berat', 'Berapa beratnya?', 'Lihat jarum timbangan. Berapa gram beratnya?', `${v} g`, [v + 50, v - 50, v + 100, Math.max(50, v - 100), v * 10].filter(x => x > 0 && x !== v).map(x => `${ribu(x)} g`), V().scale(1000, 100, 50, v, 'g')),
        () => V().hintNote('Timbangan 1 kg: tiap garis panjang 100 g, garis pendek 50 g.')); }
    if (t === 1) { const v = rand(3, 39) * 100; // timbangan 4 kg, garis tiap 100 g
      return hint(textQ('berat', 'Berapa beratnya?', 'Lihat jarum timbangan. Berapa beratnya?', kgTxt(v), [v + 100, v - 100, v + 1000, v - 1000, v + 200, v - 200, v - 300].filter(x => x > 0 && x <= 4000 && x !== v).map(kgTxt), V().scale(4000, 1000, 100, v, 'kg')),
        () => V().hintNote('Timbangan 4 kg: angka = kg, tiap garis kecil 100 g.')); }
    if (t === 2) { const kg = rand(1, 9), g = rand(1, 9) * 100 + pick([0, 0, 50]), c = kg * 1000 + g;
      return hint(bigQ('berat', `${kg} kg ${g} g = ? g`, `${kg} kilogram ${g} gram sama dengan berapa gram?`, c, [kg * 100 + g, kg + g, kg * 1000 + g * 10, c + 1000]),
        () => V().hintNote(`1 kg = 1.000 g. ${kg} kg = ${ribu(kg * 1000)} g, ditambah ${g} g = ${ribu(c)} g.`)); }
    if (t === 3) { const kg = rand(1, 9), g = rand(1, 9) * 100, n = kg * 1000 + g;
      return hint(textQ('berat', `${ribu(n)} g = ?`, `${n} gram sama dengan berapa kilogram berapa gram?`, kgTxt(n), [kgTxt(kg * 100 + g), `${kg} kg ${g / 100} g`, kgTxt(n + 1000), kgTxt(n - 100), `${g / 100} kg ${kg} g`]),
        () => V().hintNote(`1.000 g = 1 kg. ${ribu(n)} g = ${kg} kg dan sisa ${g} g.`)); }
    const a = rand(2, 9) * 100, b = rand(2, 9) * 100 + pick([0, 50]), c = a + b, [X, Y] = pick([['tas', 'buku'], ['semangka', 'jeruk'], ['kucing', 'keranjang'], ['beras', 'gula']]);
    return hint(bigQ('berat', `${X} ${a} g + ${Y} ${b} g = ? g`, `Berat ${X} ${a} gram dan ${Y} ${b} gram. Jumlahnya berapa gram?`, c, [c + 100, c - 100, a * b > 0 ? c + 1000 : c + 50, Math.abs(a - b)]),
      () => V().hintNote(`${a} + ${b} = ${ribu(c)} g` + (c >= 1000 ? ` = ${kgTxt(c)}` : '.')));
  };

  /** Diagram batang (Kelas 3): membaca batang dengan skala 2/5/10, paling banyak/sedikit, selisih, jumlah dua batang. */
  const BTG = [{unit: 'ikan', verb: 'ditangkap', who: 1}, {unit: 'kerang', verb: 'dikumpulkan', who: 1}, {unit: 'kue', verb: 'terjual', who: 0}, {unit: 'buku', verb: 'dibaca', who: 1}];
  const HARI = {Sen: 'Senin', Sel: 'Selasa', Rab: 'Rabu', Kam: 'Kamis', Jum: "Jum'at"};
  GEN.batang = () => {
    const T = pick(BTG), step = pick([2, 5, 10]), half = step === 5 ? step : step / 2, labs = T.who ? shuffle(['Pipo', 'Kiki', 'Momo', 'Robo']) : (o => Object.keys(HARI).slice(o, o + 4))(rand(0, 1));
    let vals; do { vals = labs.map(() => rand(1, 6 * step / half) * half); } while (new Set(vals).size < 4);
    const data = labs.map((l, i) => [l, vals[i]]), view = V().bars(data, step), u = T.unit;
    const nm = l => (T.who ? l : `hari ${HARI[l]}`), Nm = l => (T.who ? l : `Hari ${HARI[l]}`), t = rand(0, 4);
    const note = extra => V().hintNote(`Tiap garis = ${step}. ` + extra);
    if (t <= 1) { const [l, v] = pick(data);
      return hint(bigQ('batang', T.who ? `Berapa ${u} ${l}?` : `Berapa ${u} terjual ${nm(l)}?`, `Lihat diagram batang. Berapa ${u} yang ${T.verb} ${nm(l)}?`, v, [v + step, v - step, v + half, v - half, v + 2 * step].filter(w => w > 0), view), () => note(`Batang ${nm(l)} sampai ${v}.`)); }
    if (t === 2) { const most = rand(0, 1), [l] = data.reduce((m, d) => ((most ? d[1] > m[1] : d[1] < m[1]) ? d : m));
      return hint(optQ('batang', T.who ? `Siapa paling ${most ? 'banyak' : 'sedikit'}?` : `Hari apa paling ${most ? 'banyak' : 'sedikit'}?`,
        T.who ? `Siapa yang ${u}nya paling ${most ? 'banyak' : 'sedikit'}?` : `Hari apa ${u} paling ${most ? 'banyak' : 'sedikit'} terjual?`, l,
        labs.map(v => ({v, html: T.who ? v : HARI[v]})), view), () => note(`Batang ${most ? 'paling panjang' : 'paling pendek'}: ${nm(l)}.`)); }
    const [x, y] = shuffle(data.slice()).slice(0, 2).sort((p, q) => q[1] - p[1]);
    if (t === 3) return hint(bigQ('batang', `${Nm(x[0])} lebih banyak berapa dari ${nm(y[0])}?`, `Berapa ${u} lebih banyak ${nm(x[0])} daripada ${nm(y[0])}?`, x[1] - y[1], [x[1], y[1], x[1] + y[1], x[1] - y[1] + step], view),
      () => note(`${x[1]} − ${y[1]} = ${x[1] - y[1]}`));
    return hint(bigQ('batang', `${Nm(x[0])} dan ${nm(y[0])}, semua berapa ${u}?`, `Berapa ${u} ${nm(x[0])} dan ${nm(y[0])} jika digabung?`, x[1] + y[1], [x[1] - y[1], x[1] + y[1] + step, x[1] + y[1] - step, x[1]].filter(w => w > 0), view),
      () => note(`${x[1]} + ${y[1]} = ${x[1] + y[1]}`));
  };
  /** Cerita berat 2 langkah (Kelas 3, petunjuk bar model): lebih ringan/berat lalu jumlah, kali lalu kurang, kg → g lalu tambah. */
  GEN.beratCerita = () => {
    const P = (n, l, c) => ({n, label: l, c}), Y = '#ffcd75', C = '#73eff7', t = rand(0, 2);
    if (t === 0) { const [A, B] = pick([['Semangka', 'melon'], ['Tas Kiki', 'tas Momo'], ['Kucing', 'kelinci'], ['Karung beras', 'karung gula']]);
      const a = rand(8, 20) * 100, d = rand(1, 5) * 100, heavy = rand(0, 1), b = heavy ? a + d : a - d, c = a + b, word = heavy ? 'lebih berat' : 'lebih ringan';
      return hint(bigQ('beratCerita', `${A} ${ribu(a)} g. ${B[0].toUpperCase() + B.slice(1)} ${d} g ${word}. Berat keduanya?`,
        `Berat ${A.toLowerCase()} ${a} gram. ${B} ${d} gram ${word}. Berapa gram berat keduanya?`, c, [b, heavy ? a + a - d : a + a + d, c + 100, c - 100]),
        () => V().hintBar([P(a, ribu(a), Y), P(b, '?', C)], 'keduanya = ?', `1) ${ribu(a)} ${heavy ? '+' : '−'} ${d} = ${ribu(b)}   2) ${ribu(a)} + ${ribu(b)} = ${ribu(c)}`)); }
    if (t === 1) { const [X, W] = pick([['beras', 'karung'], ['gula', 'kantong'], ['ikan', 'ember'], ['jeruk', 'keranjang']]), n = rand(2, 6), k = rand(2, 9), all = n * k, m = rand(1, all - 1), c = all - m;
      return hint(numQ('beratCerita', `${n} ${W} ${X}, tiap ${W} ${k} kg. Dipakai ${m} kg. Sisa?`, `Ada ${n} ${W} ${X}, tiap ${W} beratnya ${k} kilogram. Dipakai ${m} kilogram. Sisanya berapa kilogram?`, c, [all, all + m, n + k].filter(v => v !== c && v > 0), 1),
        () => V().hintBar(Array.from({length: n}, () => P(k, k, Y)), `semua = ${n} × ${k} = ${all} kg`, `1) ${n} × ${k} = ${all}   2) ${all} − ${m} = ${c}`)); }
    const kg = rand(1, 4), g = rand(1, 9) * 100 + pick([0, 50]), c = kg * 1000 + g, [X, Y2] = pick([['jeruk', 'apel'], ['beras', 'gula'], ['tepung', 'telur'], ['ikan', 'udang']]), who = pick(['Kiki', 'Pipo', 'Momo']);
    return hint(bigQ('beratCerita', `${who} beli ${kg} kg ${X} dan ${g} g ${Y2}. Semua berapa gram?`, `${who} membeli ${kg} kilogram ${X} dan ${g} gram ${Y2}. Semuanya berapa gram?`, c, [kg + g, kg * 100 + g, c + 1000, kg * 1000 + g * 10]),
      () => V().hintBar([P(kg * 1000, ribu(kg * 1000), Y), P(Math.max(g, kg * 250), g, C)], 'semua = ?', `1) ${kg} kg = ${ribu(kg * 1000)} g   2) ${ribu(kg * 1000)} + ${g} = ${ribu(c)} g`));
  };

  /* ===== KELAS 3 — Dermaga Waktu: jam sampai menit, 24 jam, detik, lama waktu, km (2026-12-22) ===== */
  const durTxt = d => (d >= 60 ? `${Math.floor(d / 60)} jam` + (d % 60 ? ` ${d % 60} menit` : '') : `${d} menit`);
  const addMin = (h, m, d) => { const t = h * 60 + m + d; return jamTxt(Math.floor(t / 60), t % 60); };
  const BAGIAN = h => (h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam');
  /** Jam sampai menit (garis menit di jam), pukul 13.00–22.00 ↔ siang/sore/malam, menit ↔ detik. */
  GEN.jamMenit = () => {
    const t = rand(0, 4);
    if (t <= 1) { const h = rand(1, 12), m = rand(1, 59), ans = jamTxt(h, m), n5 = Math.floor(m / 5), r = m % 5;
      return hint(textQ('jamMenit', 'Pukul berapa?', 'Lihat jarum jamnya. Pukul berapa sekarang?', ans, shuffle([jamTxt(h, (m + 5) % 60), jamTxt(h, (m + 55) % 60), jamTxt(h % 12 + 1, m), jamTxt(h, (m + 1) % 60)]), V().clock(h, m, true)),
        () => V().hintNote(`Jarum pendek lewat angka ${h}. Jarum panjang: ` + (r ? `${n5 * 5} menit lalu ${r} garis kecil = ${m} menit.` : `angka ${n5} = ${m} menit.`) + ` Jadi ${ans}.`)); }
    if (t === 2) { const h = rand(13, 22), h12 = h - 12, bag = BAGIAN(h);
      if (rand(0, 1)) return hint(textQ('jamMenit', `Pukul ${h12} ${bag} ditulis?`, `Pukul ${h12} ${bag}, kalau ditulis dengan 24 jam jadi pukul berapa?`, `${h}.00`, shuffle([`${h12}.00`, `${h + 1}.00`, `${h12 + 10}.00`, `${h - 1}.00`].filter(v => v !== `${h}.00`))),
        () => V().hintNote(`Setelah pukul 12 siang, tambah 12: ${h12} + 12 = ${h}. Jadi pukul ${h}.00.`));
      return hint(textQ('jamMenit', `Pukul ${h}.00 = pukul?`, `Pukul ${h}.00 itu pukul berapa?`, `${h12} ${bag}`, shuffle([`${h12} pagi`, `${h12 + 1} ${bag}`, `${h12 + 2} ${bag}`, `${h12 - 1 || 12} ${bag}`].filter(v => v !== `${h12} ${bag}`))),
        () => V().hintNote(`${h} − 12 = ${h12}. Pukul ${h}.00 = pukul ${h12} ${bag}.`)); }
    if (t === 3) { const a = rand(1, 5), c = a * 60;
      return hint(bigQ('jamMenit', `${a} menit = ? detik`, `${a} menit sama dengan berapa detik?`, c, [a * 100, a * 10, c + 60, c - 10]), () => V().hintNote(`1 menit = 60 detik. ${a} × 60 = ${c} detik.`)); }
    const a = rand(1, 3), b = rand(1, 11) * 5, c = a * 60 + b;
    return hint(bigQ('jamMenit', `${a} menit ${b} detik = ? detik`, `${a} menit ${b} detik sama dengan berapa detik?`, c, [a * 100 + b, a + b, c + 60, a * 60]),
      () => V().hintNote(`${a} menit = ${a * 60} detik, ditambah ${b} detik = ${c} detik.`));
  };
  /** Lama waktu melewati jam: jam & menit, berapa menit, pukul tiba. Pengecoh: mengurang seperti bilangan biasa (lupa 1 jam = 60 menit). */
  GEN.lamaWaktu = () => {
    const t = rand(0, 2), h = rand(6, 15), m = rand(0, 11) * 5, S = jamTxt(h, m);
    if (t === 0) { const d = rand(7, 30) * 5, E = addMin(h, m, d), hrs = Math.floor(d / 60), [eh, em] = E.split('.').map(Number), dec = (eh - h) * 100 + em - m;
      return hint(textQ('lamaWaktu', `Berangkat ${S}, tiba ${E}. Berapa lama?`, `Kapal berangkat pukul ${S} dan tiba pukul ${E}. Berapa lama berlayar?`, durTxt(d),
        shuffle([durTxt(d + 5), durTxt(Math.abs(d - 10) || 5), durTxt(d + 60), dec !== d && dec > 0 ? durTxt(dec) : durTxt(d + 20)])),
        () => V().hintNote(hrs ? `${S} → ${addMin(h, m, hrs * 60)} = ${hrs} jam, lalu → ${E} = ${d % 60} menit. Jadi ${durTxt(d)}.` : `${S} → ${E} = ${d} menit.`)); }
    if (t === 1) { const m2 = rand(5, 10) * 5, d = rand(Math.max(2, 13 - m2 / 5), 11) * 5, E = addMin(h, m2, d), em = (m2 + d) % 60, dec = 100 + em - m2;
      return hint(bigQ('lamaWaktu', `Pukul ${jamTxt(h, m2)} sampai ${E}. Berapa menit?`, `Dari pukul ${jamTxt(h, m2)} sampai pukul ${E}, lamanya berapa menit?`, d, [dec, d + 10, Math.abs(d - 10), d + 60]),
        () => V().hintNote(`${jamTxt(h, m2)} → ${h + 1}.00 = ${60 - m2} menit, lalu → ${E} = ${em} menit. ${60 - m2} + ${em} = ${d} menit.`)); }
    const hrs = rand(1, 2), mins = rand(2, 10) * 5, d = hrs * 60 + mins, E = addMin(h, m, d);
    return hint(textQ('lamaWaktu', `Berangkat ${S}, berlayar ${durTxt(d)}. Tiba pukul?`, `Kapal berangkat pukul ${S}, berlayar ${durTxt(d)}. Tiba pukul berapa?`, E,
      shuffle([addMin(h, m, d + 10), addMin(h, m, d - 60), addMin(h, m, d + 60), addMin(h, m, d - 10)])),
      () => V().hintNote(`${S} + ${hrs} jam = ${addMin(h, m, hrs * 60)}, + ${mins} menit = ${E}.`));
  };
  /** Panjang Kelas 3: 1 km = 1.000 m, 1 m = 100 cm, km m → m, m → km m, membandingkan. */
  const kmTxt = n => (n >= 1000 ? `${Math.floor(n / 1000)} km` + (n % 1000 ? ` ${n % 1000} m` : '') : `${n} m`);
  GEN.km = () => {
    const t = rand(0, 4);
    if (t === 0) { const k = rand(1, 9), c = k * 1000;
      return hint(bigQ('km', `${k} km = ? m`, `${k} kilometer sama dengan berapa meter?`, c, [k * 100, k * 10, k * 10000]), () => V().hintNote(`1 km = 1.000 m. Jadi ${k} km = ${ribu(c)} m.`)); }
    if (t === 1) { const k = rand(1, 5), m = rand(1, 9) * 100 + pick([0, 50]), c = k * 1000 + m;
      return hint(bigQ('km', `${k} km ${m} m = ? m`, `${k} kilometer ${m} meter sama dengan berapa meter?`, c, [k * 100 + m, k + m, k * 1000 + m * 10, c + 1000]),
        () => V().hintNote(`${k} km = ${ribu(k * 1000)} m, ditambah ${m} m = ${ribu(c)} m.`)); }
    if (t === 2) { const k = rand(1, 9), m = rand(1, 9) * 100, n = k * 1000 + m;
      return hint(textQ('km', `${ribu(n)} m = ?`, `${n} meter sama dengan berapa kilometer berapa meter?`, kmTxt(n), shuffle([`${k * 10 + m / 100} km`, `${k} km ${m / 10} m`, kmTxt(n + 1000), `${m / 100} km ${k} m`])),
        () => V().hintNote(`1.000 m = 1 km. ${ribu(n)} m = ${k} km dan sisa ${m} m.`)); }
    if (t === 3) { const a = rand(1, 9), b = rand(1, 19) * 5, c = a * 100 + b;
      return hint(bigQ('km', `${a} m ${b} cm = ? cm`, `${a} meter ${b} sentimeter sama dengan berapa sentimeter?`, c, [a * 10 + b, a * 1000 + b, a + b, c + 100]),
        () => V().hintNote(`1 m = 100 cm. ${a} m = ${a * 100} cm, ditambah ${b} cm = ${c} cm.`)); }
    const k = rand(1, 3), x = pick([k * 1000, k * 1000 - rand(1, 9) * 100, k * 1000 + rand(1, 9) * 100, k * 100]);
    return signQ('km', `${k} km ○ ${ribu(x)} m`, `${k} kilometer dan ${x} meter. Pilih tanda yang benar.`, k * 1000, x, `${k} km = ${ribu(k * 1000)} m. Bandingkan ${ribu(k * 1000)} dengan ${ribu(x)}.`);
  };
  /** Cerita jarak & waktu 2 langkah (bar model): km m → m lalu tambah, pulang pergi lalu kali, menjumlah menit lalu pukul selesai. */
  GEN.jarakCerita = () => {
    const P = (n, l, c) => ({n, label: l, c}), Y = '#ffcd75', C = '#73eff7', t = rand(0, 2);
    if (t === 0) { const k = rand(1, 4), m = rand(1, 9) * 100, n = rand(2, 9) * 100 + pick([0, 50]), a = k * 1000 + m, c = a + n;
      return hint(bigQ('jarakCerita', `Kapal berlayar ${k} km ${m} m, lalu ${n} m lagi. Semua berapa m?`, `Kapal berlayar ${k} kilometer ${m} meter, lalu ${n} meter lagi. Semuanya berapa meter?`, c, [a, k + m + n, k * 100 + m + n, c + 1000]),
        () => V().hintBar([P(a, ribu(a), Y), P(Math.max(n, a / 4), n, C)], 'semua = ?', `1) ${k} km ${m} m = ${ribu(a)} m   2) ${ribu(a)} + ${n} = ${ribu(c)}`)); }
    if (t === 1) { const d = rand(3, 18) * 50, x = rand(2, 3), pp = 2 * d, c = pp * x, who = pick(['Pipo', 'Kiki', 'Momo']);
      return hint(bigQ('jarakCerita', `Rumah ke dermaga ${d} m. ${who} pulang pergi ${x} kali. Berapa m?`, `Jarak rumah ke dermaga ${d} meter. ${who} pulang pergi ${x} kali. Semuanya berapa meter?`, c, [d * x, pp, c + d, c - d]),
        () => V().hintBar(Array.from({length: x}, () => P(pp, ribu(pp), Y)), `semua = ${x} × ${ribu(pp)}`, `1) ${d} + ${d} = ${ribu(pp)} m   2) ${x} × ${ribu(pp)} = ${ribu(c)} m`)); }
    const h = rand(13, 16), m = rand(0, 6) * 5, a = rand(3, 8) * 5, b = rand(3, 8) * 5, d = a + b, E = addMin(h, m, d), who = pick(['Kiki', 'Pipo', 'Momo']);
    return hint(textQ('jarakCerita', `${who} main ${a} menit, lalu membaca ${b} menit. Mulai ${jamTxt(h, m)}. Selesai?`, `${who} bermain ${a} menit, lalu membaca ${b} menit. Mulai pukul ${jamTxt(h, m)}. Selesai pukul berapa?`, E,
      shuffle([addMin(h, m, a), addMin(h, m, b), addMin(h, m, d + 10), addMin(h, m, d - 5)])),
      () => V().hintBar([P(a, a, Y), P(b, b, C)], `${a} + ${b} = ${d} menit`, `1) ${a} + ${b} = ${d} menit   2) ${jamTxt(h, m)} + ${d} menit = ${E}`));
  };

  /* ===== KELAS 3 — Laguna Pecahan (2026-12-22) ===== */
  const KATA = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
  /** Nama pecahan: 1/2 setengah, 1/3 sepertiga, 2/3 dua pertiga, 3/4 tiga perempat. */
  const fracName = (k, n) => (n === 2 && k === 1 ? 'setengah' : (k === 1 ? 'se' : KATA[k] + ' ') + 'per' + KATA[n]);
  /** Pilihan pecahan: buang yang nilainya sama dengan jawaban (mis. 2/4 untuk 1/2) & pecahan tak sah. */
  const fracWrong = (k, n, list) => shuffle(list.filter(f => { const [x, y] = f.split('/').map(Number); return y > 0 && x > 0 && x / y !== k / n; }));
  /** Tanda < = > dengan gambar (signQ tanpa gambar). */
  const signV = (kind, text, speak, a, b, note, view) => hint({kind, text, speak, view, ans: a > b ? '>' : a < b ? '<' : '=', cols: 3, choices: ['<', '=', '>'].map(v => ({v, html: v}))}, () => V().hintNote(note));
  /** Membaca pecahan: gambar batang/lingkaran, bagian tak berwarna, pembilang & penyebut, nama pecahan. */
  GEN.pecahanBaca = () => {
    const t = rand(0, 4), n = rand(2, 10), k = n === 2 ? 1 : rand(1, n - 1), ans = `${k}/${n}`, view = rand(0, 1) ? V().pie(n, k) : V().frac(n, k);
    if (t <= 1) return hint(textQ('pecahanBaca', 'Bagian berwarna?', `Gambar dibagi ${n} bagian sama besar. Bagian berwarna berapa?`, ans, fracWrong(k, n, [`${n}/${k}`, `${n - k}/${n}`, `${k}/${n + 1}`, `${k}/${n - k}`, `${k + 1}/${n}`]), view),
      () => V().hintNote(`Dibagi ${n} bagian (penyebut ${n}), berwarna ${k} bagian (pembilang ${k}) → ${ans}.`));
    if (t === 2) return hint(textQ('pecahanBaca', 'Bagian TIDAK berwarna?', `Gambar dibagi ${n} bagian sama besar. Bagian yang tidak berwarna berapa?`, `${n - k}/${n}`, fracWrong(n - k, n, [ans, `${n}/${n - k}`, `${n - k}/${n + 1}`, `${n - k + 1}/${n}`]), view),
      () => V().hintNote(`Semua ${n} bagian, berwarna ${k}. Tidak berwarna ${n} − ${k} = ${n - k} → ${n - k}/${n}.`));
    if (t === 3) { const pen = rand(0, 1), k2 = rand(1, 8), n2 = rand(k2 + 1, 10);
      return hint(numQ('pecahanBaca', `${pen ? 'Penyebut' : 'Pembilang'} dari ${k2}/${n2}?`, `Pada pecahan ${k2} per ${n2}, ${pen ? 'penyebutnya' : 'pembilangnya'} berapa?`, pen ? n2 : k2, [pen ? k2 : n2, k2 + n2].filter(v => v !== (pen ? n2 : k2)), 1),
        () => V().hintNote(`${k2}/${n2}: pembilang di atas (${k2}), penyebut di bawah (${n2}).`)); }
    const n2 = rand(2, 8), k2 = n2 === 2 ? 1 : rand(1, n2 - 1), nm = fracName(k2, n2);
    return hint(textQ('pecahanBaca', `"${nm[0].toUpperCase() + nm.slice(1)}" ditulis?`, `${nm}, kalau ditulis dengan angka jadi berapa?`, `${k2}/${n2}`, fracWrong(k2, n2, [`${n2}/${k2}`, `${k2}/${n2 + 1}`, `${k2 + 1}/${n2}`, `${k2}/${n2 * 10}`])),
      () => V().hintNote(`${nm}: ${k2} bagian dari ${n2} → ${k2}/${n2}.`));
  };
  /** Membandingkan pecahan: penyebut sama, pembilang 1, pecahan senilai (1/2 = 2/4), paling besar. */
  GEN.pecahanBanding = () => {
    const t = rand(0, 3);
    if (t === 0) { const n = rand(4, 10), a = rand(1, n - 1); let b; do { b = rand(1, n - 1); } while (b === a);
      return signV('pecahanBanding', `${a}/${n} ○ ${b}/${n}`, `${a} per ${n} dan ${b} per ${n}. Pilih tanda yang benar.`, a, b, `Penyebut sama (${n}): bandingkan pembilangnya, ${a} dan ${b}.`, V().fracPair(n, a, n, b)); }
    if (t === 1) { const x = rand(2, 9); let y; do { y = rand(2, 10); } while (y === x);
      return signV('pecahanBanding', `1/${x} ○ 1/${y}`, `1 per ${x} dan 1 per ${y}. Pilih tanda yang benar.`, 1 / x, 1 / y, 'Pembilang sama (1): penyebut makin besar, potongannya makin KECIL.', V().fracPair(x, 1, y, 1)); }
    if (t === 2) { const [k, n] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]]), m = rand(2, n <= 3 ? 3 : 2), same = rand(0, 2), k2 = k * m + (same ? 0 : pick([-1, 1]));
      return signV('pecahanBanding', `${k}/${n} ○ ${k2}/${n * m}`, `${k} per ${n} dan ${k2} per ${n * m}. Pilih tanda yang benar.`, k * m, k2, `Bagi tiap bagian jadi ${m}: ${k}/${n} = ${k * m}/${n * m}. Bandingkan ${k * m}/${n * m} dengan ${k2}/${n * m}.`, V().fracPair(n, k, n * m, k2)); }
    const n = rand(5, 10), ks = shuffle([...Array(n - 1)].map((_, i) => i + 1)).slice(0, 3), most = rand(0, 1), best = most ? Math.max(...ks) : Math.min(...ks);
    return hint(optQ('pecahanBanding', `Mana paling ${most ? 'besar' : 'kecil'}?`, `Pecahan mana yang paling ${most ? 'besar' : 'kecil'}?`, `${best}/${n}`, ks.map(k => ({v: `${k}/${n}`, html: `${k}/${n}`})), undefined, 3),
      () => V().hintNote(`Penyebut sama (${n}): pembilang paling ${most ? 'besar' : 'kecil'} = ${best} → ${best}/${n}.`));
  };
  /** Menjumlah & mengurang pecahan berpenyebut sama, 1 − pecahan. Pengecoh: penyebut ikut dijumlah. */
  GEN.pecahanJumlah = () => {
    const t = rand(0, 2), n = rand(3, 10);
    if (t === 0) { const a = rand(1, n - 2), b = rand(1, n - 1 - a), c = a + b;
      return hint(textQ('pecahanJumlah', `${a}/${n} + ${b}/${n} = ?`, `${a} per ${n} ditambah ${b} per ${n} sama dengan berapa?`, `${c}/${n}`, fracWrong(c, n, [`${c}/${n * 2}`, `${c + 1}/${n}`, `${a * b}/${n}`, `${Math.abs(a - b)}/${n}`, `${c - 1}/${n}`]), V().fracPair(n, a, n, b)),
        () => V().hintNote(`Penyebut sama, tetap ${n}. Jumlahkan pembilangnya: ${a} + ${b} = ${c} → ${c}/${n}.`)); }
    if (t === 1) { const a = rand(2, n - 1), b = rand(1, a - 1), c = a - b;
      return hint(textQ('pecahanJumlah', `${a}/${n} − ${b}/${n} = ?`, `${a} per ${n} dikurangi ${b} per ${n} sama dengan berapa?`, `${c}/${n}`, fracWrong(c, n, [`${a + b}/${n}`, `${c}/${n * 2}`, `${c + 1}/${n}`, `${c - 1}/${n}`]), V().frac(n, a)),
        () => V().hintNote(`Penyebut tetap ${n}. Kurangi pembilangnya: ${a} − ${b} = ${c} → ${c}/${n}.`)); }
    const k = rand(1, n - 1);
    return hint(textQ('pecahanJumlah', `1 − ${k}/${n} = ?`, `1 dikurangi ${k} per ${n} sama dengan berapa?`, `${n - k}/${n}`, fracWrong(n - k, n, [`${k}/${n}`, `${n - k + 1}/${n}`, `${n - k}/${n - 1}`, `1/${n}`, `${n - k}/${n * 2}`]), V().frac(n, k)),
      () => V().hintNote(`1 utuh = ${n}/${n}. ${n}/${n} − ${k}/${n} = ${n - k}/${n}.`));
  };
  /** Cerita pecahan 2 langkah (bar model): k/n dari x benda → x : n lalu × k; juga sisanya. */
  GEN.pecahanCerita = () => {
    const P = (v, l, c) => ({n: v, label: l, c}), Y = '#ffcd75', C = '#73eff7', n = pick([2, 3, 4, 5, 6]), k = n === 2 ? 1 : rand(1, n - 1), u = rand(2, 9), x = n * u, eat = k * u, left = rand(0, 1);
    const [X, verb] = pick([['kue', 'dimakan'], ['ikan', 'dimasak'], ['kerang', 'dijual'], ['kelereng', 'diberikan']]), who = pick(['Pipo', 'Kiki', 'Momo']), ans = left ? x - eat : eat;
    const bar = () => V().hintBar(Array.from({length: n}, (_, i) => P(u, u, i < k ? Y : C)), `semua = ${x}`, left ? `1) ${x} : ${n} = ${u}   2) ${n - k} × ${u} = ${ans}` : `1) ${x} : ${n} = ${u}   2) ${k} × ${u} = ${eat}`);
    return hint(numQ('pecahanCerita', `${who} punya ${x} ${X}. ${k}/${n} ${verb}. ${left ? 'Sisa' : `Yang ${verb}`} berapa?`,
      `${who} punya ${x} ${X}. ${fracName(k, n)} ${verb}. ${left ? 'Sisanya' : `Yang ${verb}`} berapa ${X}?`, ans, [u, left ? eat : x - eat, x - u, k * n].filter(v => v !== ans && v > 0), 1), bar);
  };

  /* ===== KELAS 3 — Bab 9: Lingkaran, segitiga & bilangan □ ===== */
  /** Lingkaran & bola: jari-jari ↔ diameter, nama bagian lingkaran, benda berbentuk lingkaran atau bola. */
  GEN.lingkaran = () => {
    const t = pick([0, 0, 1, 1, 2, 2, 3, 4]);
    const note = () => V().hintNote('Diameter = 2 × jari-jari. Jari-jari = diameter : 2.');
    if (t === 0) { const r = rand(2, 12);
      return hint(numQ('lingkaran', `Jari-jari ${r} cm. Diameter?`, `Jari-jarinya ${r} sentimeter. Diameternya berapa sentimeter?`, 2 * r, [r, r + 2, 4 * r].filter(v => v !== 2 * r), 1, V().circ('r', r)),
        () => V().hintNote(`Diameter = 2 jari-jari: ${r} + ${r} = ${2 * r} cm.`)); }
    if (t === 1) { const d = rand(2, 12) * 2;
      return hint(numQ('lingkaran', `Diameter ${d} cm. Jari-jari?`, `Diameternya ${d} sentimeter. Jari-jarinya berapa sentimeter?`, d / 2, [d, 2 * d, d / 2 + 2].filter(v => v !== d / 2), 1, V().circ('d', d)),
        () => V().hintNote(`Jari-jari = setengah diameter: ${d} : 2 = ${d / 2} cm.`)); }
    if (t === 2) { const m = pick(['r', 'd', 'p']), ans = {r: 'Jari-jari', d: 'Diameter', p: 'Titik pusat'}[m];
      return hint(textQ('lingkaran', m === 'p' ? 'Titik merah namanya?' : 'Garis merah namanya?', m === 'p' ? 'Titik merah di tengah lingkaran namanya apa?' : 'Garis merah ini namanya apa?',
        ans, ['Jari-jari', 'Diameter', 'Titik pusat', 'Sisi'], V().circ(m)),
        () => V().hintNote('Titik pusat = titik tengah. Jari-jari = dari titik pusat ke tepi. Diameter = dari tepi ke tepi lewat titik pusat.')); }
    if (t === 3) { const bola = rand(0, 1), B = ['Kelereng', 'Jeruk', 'Bola sepak', 'Semangka'], L = ['Koin', 'Piring', 'Roda', 'Jam dinding', 'Tutup botol'];
      return hint(textQ('lingkaran', bola ? 'Benda berbentuk bola?' : 'Benda berbentuk lingkaran?', bola ? 'Benda mana yang berbentuk bola?' : 'Benda mana yang berbentuk lingkaran?',
        pick(bola ? B : L), shuffle(bola ? L : B).slice(0, 3)),
        () => V().hintNote('Lingkaran itu datar, seperti koin. Bola itu bulat ke segala arah, bisa menggelinding, seperti kelereng.')); }
    return hint(numQ('lingkaran', 'Diameter = ? × jari-jari', 'Diameter sama dengan berapa kali jari-jari?', 2, [1, 3, 4], 1, V().circ('d')), note);
  };
  /** Segitiga sama sisi, sama kaki, sembarang: nama, sisi yang belum diketahui, keliling, ciri-ciri. */
  const TRI_N = {samaSisi: 'Sama sisi', samaKaki: 'Sama kaki', sembarang: 'Sembarang'};
  const triSides = type => {
    if (type === 'samaSisi') { const s = rand(3, 12); return [s, s, s]; }
    if (type === 'samaKaki') { const k = rand(5, 12); let b = rand(2, 12); while (b === k) b = rand(2, 12); return [k, k, b]; }
    const a = rand(5, 10), b = a + rand(1, 3), c = b + rand(1, 3); return [a, c, b]; // kiri terpendek, kanan terpanjang (seperti gambarnya)
  };
  GEN.segitiga = () => {
    const type = pick(Object.keys(TRI_N)), L = triSides(type), t = pick([0, 0, 1, 2, 2, 3]), sum = L[0] + L[1] + L[2];
    const ciri = () => V().hintNote('Sama sisi: 3 sisi sama panjang. Sama kaki: 2 sisi sama panjang. Sembarang: semua sisi berbeda.');
    if (t === 0) return hint(textQ('segitiga', 'Segitiga apa ini?', 'Lihat panjang sisinya. Segitiga apa ini?', TRI_N[type], [...Object.values(TRI_N), 'Persegi'], V().tri(type, L)), ciri);
    if (t === 1) { const T = type === 'sembarang' ? 'samaKaki' : type, M = T === 'samaSisi' ? triSides(T) : triSides('samaKaki'), ans = M[0];
      return hint(numQ('segitiga', `Segitiga ${TRI_N[T].toLowerCase()}. Sisi ? (cm)`, `Ini segitiga ${TRI_N[T].toLowerCase()}. Sisi yang bertanda tanya panjangnya berapa sentimeter?`,
        ans, [M[2], ans + 1, ans + M[2]].filter(v => v !== ans), 1, V().tri(T, T === 'samaSisi' ? [M[0], '?', '?'] : [M[0], '?', M[2]])),
        () => V().hintNote(T === 'samaSisi' ? `Sama sisi: semua sisi sama, ${ans} cm.` : `Sama kaki: dua sisi miring sama panjang, ${ans} cm.`)); }
    if (t === 2) return hint(numQ('segitiga', 'Keliling segitiga? (cm)', 'Keliling adalah jumlah panjang semua sisi. Berapa keliling segitiga ini?', sum,
        [sum - L[2], sum + L[0], L[0] * 3 === sum ? sum + 3 : L[0] * 3].filter(v => v !== sum), 1, V().tri(type, L)),
      () => V().hintNote(`Keliling = jumlah semua sisi: ${L[0]} + ${L[1]} + ${L[2]} = ${sum} cm.`));
    const c = pick(Object.keys(TRI_N));
    return hint(textQ('segitiga', {samaSisi: '3 sisi sama panjang?', samaKaki: '2 sisi sama panjang?', sembarang: 'Semua sisi berbeda?'}[c],
      {samaSisi: 'Segitiga yang ketiga sisinya sama panjang namanya apa?', samaKaki: 'Segitiga yang dua sisinya sama panjang namanya apa?', sembarang: 'Segitiga yang semua sisinya berbeda panjang namanya apa?'}[c],
      TRI_N[c], [...Object.values(TRI_N), 'Persegi']), ciri);
  };
  /** Bilangan yang belum diketahui (□): pakai kebalikan operasinya. */
  GEN.isiKotak = () => {
    const t = rand(0, 5), b = rand(2, 9), a = rand(2, 10), c = a * b, P = (v, l, col) => ({n: v, label: l, c: col}), Y = '#ffcd75', C = '#73eff7';
    if (t === 0) return hint(numQ('isiKotak', `□ × ${b} = ${c}`, `Berapa kali ${b} sama dengan ${c}?`, a, [c - b, a + 1, a - 1].filter(v => v !== a), 1),
      () => V().hintNote(`Kebalikan kali = bagi: □ = ${c} : ${b} = ${a}`));
    if (t === 1) return hint(numQ('isiKotak', `${a} × □ = ${c}`, `${a} kali berapa sama dengan ${c}?`, b, [c - a, b + 1, b - 1].filter(v => v !== b), 1),
      () => V().hintNote(`Kebalikan kali = bagi: □ = ${c} : ${a} = ${b}`));
    if (t === 2) return hint(numQ('isiKotak', `□ : ${b} = ${a}`, `Berapa dibagi ${b} sama dengan ${a}?`, c, [a + b, c + b, c - b].filter(v => v !== c), 1),
      () => V().hintNote(`Kebalikan bagi = kali: □ = ${a} × ${b} = ${c}`));
    if (t === 3) return hint(numQ('isiKotak', `${c} : □ = ${a}`, `${c} dibagi berapa sama dengan ${a}?`, b, [c - a, b + 1, b - 1].filter(v => v !== b), 1),
      () => V().hintNote(`${c} dibagi sama rata jadi ${a}: □ = ${c} : ${a} = ${b}`));
    const tot = pick([rand(20, 99) * 10, 1000]), x = rand(1, tot / 10 - 1) * 10, y = tot - x;
    if (t === 4) return hint(bigQ('isiKotak', `□ + ${ribu(x)} = ${ribu(tot)}`, `Berapa tambah ${x} sama dengan ${tot}?`, y, [tot + x, y + 100, y - 100, y + 10]),
      () => V().hintBar([P(x, ribu(x), Y), P(y, '?', C)], `semua = ${ribu(tot)}`, `□ = ${ribu(tot)} − ${ribu(x)} = ${ribu(y)}`));
    return hint(bigQ('isiKotak', `□ − ${ribu(x)} = ${ribu(y)}`, `Berapa dikurangi ${x} sama dengan ${y}?`, tot, [y - x, tot + 100, tot - 100, tot + 10]),
      () => V().hintBar([P(x, ribu(x), Y), P(y, ribu(y), C)], 'semua = ?', `□ = ${ribu(y)} + ${ribu(x)} = ${ribu(tot)}`));
  };
  /** Cerita bentuk 2 langkah (bar model): berkeliling taman segitiga, pita di tepi segitiga, koin berjajar, kerang mula-mula. */
  GEN.bentukCerita = () => {
    const t = rand(0, 3), P = (v, l, c) => ({n: v, label: l, c}), Y = '#ffcd75', C = '#73eff7', who = pick(['Pipo', 'Kiki', 'Momo']);
    if (t === 0) { const s = rand(3, 15), k = rand(2, 4), p = 3 * s, ans = p * k;
      return hint(numQ('bentukCerita', `Taman segitiga sama sisi, sisi ${s} m. ${who} berkeliling ${k} kali. Berapa m?`,
        `Taman berbentuk segitiga sama sisi, tiap sisi ${s} meter. ${who} berjalan mengelilingi taman ${k} kali. Berapa meter jalannya?`, ans, [p, s * k, p + k].filter(v => v !== ans), 1),
        () => V().hintBar(Array.from({length: k}, () => P(p, p, Y)), `semua = ${ans} m`, `1) ${s} + ${s} + ${s} = ${p}   2) ${k} × ${p} = ${ans}`)); }
    if (t === 1) { const kaki = rand(6, 15), alas = rand(3, kaki - 1), p = 2 * kaki + alas, pita = p + rand(1, 6) * 5, ans = pita - p;
      return hint(numQ('bentukCerita', `Pita ${pita} cm untuk tepi segitiga: kaki ${kaki} cm, alas ${alas} cm. Sisa pita?`,
        `Pita ${pita} sentimeter dipasang di tepi segitiga sama kaki. Kakinya ${kaki} sentimeter, alasnya ${alas} sentimeter. Sisa pitanya berapa?`, ans, [pita - kaki - alas, p, ans + kaki].filter(v => v !== ans && v > 0), 1),
        () => V().hintBar([P(p, p, Y), P(ans, '?', C)], `pita = ${pita}`, `1) ${kaki} + ${kaki} + ${alas} = ${p}   2) ${pita} − ${p} = ${ans}`)); }
    if (t === 2) { const r = rand(1, 5), n = rand(3, 8), d = 2 * r, ans = d * n;
      return hint(numQ('bentukCerita', `Jari-jari koin ${r} cm. ${n} koin dijajarkan berdempetan. Panjangnya?`,
        `Jari-jari sebuah koin ${r} sentimeter. ${n} koin dijajarkan berdempetan. Berapa sentimeter panjang jajarannya?`, ans, [r * n, d + n, ans + d].filter(v => v !== ans), 1),
        () => V().hintBar(Array.from({length: n}, () => P(d, d, Y)), `semua = ${ans} cm`, `1) diameter = 2 × ${r} = ${d}   2) ${n} × ${d} = ${ans}`)); }
    const k = rand(2, 5), u = rand(3, 9), g = k * u, ans = rand(5, 40), tot = ans + g;
    return hint(numQ('bentukCerita', `${who} punya □ kerang. Ia dapat ${k} kantong, isi ${u}. Sekarang ${tot}. Mula-mula?`,
      `${who} punya beberapa kerang. Lalu ia dapat ${k} kantong, tiap kantong isinya ${u}. Sekarang kerangnya ${tot}. Mula-mula berapa?`, ans, [tot - u, g, tot - k].filter(v => v !== ans && v > 0), 1),
      () => V().hintBar([P(ans, '?', C), P(g, g, Y)], `sekarang = ${tot}`, `1) ${k} × ${u} = ${g}   2) ${tot} − ${g} = ${ans}`));
  };

  /** Pola perkalian: tambah satu kelompok, urutan ditukar, atau mencari bilangan yang hilang. */
  GEN.kaliPola = s => {
    const a = pick(s.tabel || [6, 7, 8, 9]), b = rand(2, 8), c = a * b, t = rand(0, 2);
    if (t === 0) return hint(numQ('kaliPola', `${a} × ${b} = ${c}, maka ${a} × ${b + 1} = ?`, `${a} kali ${b} sama dengan ${c}. Jadi ${a} kali ${b + 1} sama dengan berapa?`, c + a, [c + 1, c + b, c + a + 1].filter(v => v !== c + a), 0),
      () => V().hintNote(`Kalau dikali bertambah 1, hasilnya bertambah ${a}: ${c} + ${a} = ${c + a}.`));
    if (t === 1) return hint(numQ('kaliPola', `${a} × ${b} = ${b} × ?`, `${a} kali ${b} sama dengan ${b} kali berapa?`, a, [b, c, a + 1].filter(v => v !== a), 1),
      () => V().hintNote(`Urutan perkalian boleh ditukar: ${a} × ${b} = ${b} × ${a} = ${c}.`));
    return hint(numQ('kaliPola', `? × ${a} = ${c}`, `Berapa kali ${a} sama dengan ${c}?`, b, [b + 1, b - 1, a].filter(v => v !== b && v > 0), 1),
      () => V().hintSeq(loncat(a, b - 1), c, `Loncat ${a}-${a} sampai ${c}: ada ${b} loncatan`));
  };

  /* ===== KELAS 2 — Bab 8: Segitiga, segiempat & bentuk kotak ===== */
  const SEGI = {segitiga: {n: 'Segitiga', sisi: 3}, persegi: {n: 'Persegi', sisi: 4}, persegiPanjang: {n: 'Persegi panjang', sisi: 4}};
  /** Segitiga & segiempat: banyak sisi / titik sudut, nama bangun, ciri persegi. */
  GEN.segi = () => {
    const id = pick(Object.keys(SEGI)), B = SEGI[id], t = rand(0, 3), names = ['Segitiga', 'Persegi', 'Persegi panjang', 'Lingkaran'];
    if (t === 0) return hint(numQ('segi', 'Ada berapa sisi?', 'Bangun ini punya berapa sisi?', B.sisi, [B.sisi === 3 ? 4 : 3, 5, 2], 1, V().shape(id)),
      () => V().hintNote(`Sisi = garis lurus di tepi bangun. ${B.n} punya ${B.sisi} sisi.`));
    if (t === 1) return hint(numQ('segi', 'Ada berapa titik sudut?', 'Bangun ini punya berapa titik sudut?', B.sisi, [B.sisi === 3 ? 4 : 3, 5, 2], 1, V().shape(id)),
      () => V().hintNote(`Titik sudut = pojok tempat dua sisi bertemu. ${B.n} punya ${B.sisi} titik sudut.`));
    if (t === 2) return hint(textQ('segi', 'Bangun apa ini?', 'Bangun ini namanya apa?', B.n, names, V().shape(id)),
      () => V().hintNote(B.sisi === 3 ? 'Punya 3 sisi = segitiga.' : id === 'persegi' ? '4 sisi sama panjang = persegi.' : '4 sisi, dua panjang dan dua pendek = persegi panjang.'));
    const p = rand(0, 1);
    return hint(textQ('segi', p ? '4 sisi sama panjang. Bangun apa?' : '3 sisi, 3 titik sudut. Bangun apa?', p ? 'Bangun dengan empat sisi yang sama panjang namanya apa?' : 'Bangun dengan tiga sisi dan tiga titik sudut namanya apa?',
      p ? 'Persegi' : 'Segitiga', names), () => V().hintNote(p ? 'Persegi: 4 sisi sama panjang, 4 sudut siku-siku.' : 'Segitiga: 3 sisi, 3 titik sudut.'));
  };
  /** Bentuk kotak (kubus & balok): banyak sisi, rusuk, titik sudut, bentuk sisinya. */
  GEN.kotak = () => {
    const kubus = rand(0, 1), nama = kubus ? 'Kubus' : 'Balok', t = rand(0, 3), view = kubus ? V().shape('kubus') : undefined;
    if (t === 3) return hint(textQ('kotak', `Sisi ${nama.toLowerCase()} berbentuk?`, `Sisi-sisi ${nama.toLowerCase()} berbentuk apa?`, kubus ? 'Persegi' : 'Persegi panjang', ['Persegi', 'Persegi panjang', 'Segitiga', 'Lingkaran'], view),
      () => V().hintNote(kubus ? 'Semua sisi kubus berbentuk persegi yang sama besar.' : 'Sisi balok berbentuk persegi panjang (kadang ada yang persegi).'));
    const [kata, ans] = [['sisi', 6], ['rusuk', 12], ['titik sudut', 8]][t];
    return hint(numQ('kotak', `${nama} punya berapa ${kata}?`, `${nama} punya berapa ${kata}?`, ans, [6, 8, 12, 4].filter(v => v !== ans), 1, view),
      () => V().hintNote(`${nama}: 6 sisi, 12 rusuk, 8 titik sudut. Sisi = bidang datar, rusuk = garis tepi, titik sudut = pojok.`));
  };

  /* ===== KELAS 2 — Bab 9: Bilangan sampai 10.000 & pecahan ===== */
  const ribu = n => n.toLocaleString('id-ID');
  /** Bilangan 4 angka: nilai tempat ribuan, loncat 1.000/100, membandingkan. */
  GEN.ribuan = () => {
    const t = rand(0, 3);
    if (t === 0) { const r = rand(1, 9), h = rand(0, 9), p = rand(0, 9), s = rand(0, 9), n = r * 1000 + h * 100 + p * 10 + s;
      return hint(textQ('ribuan', `${r} ribuan, ${h} ratusan, ${p} puluhan, ${s} satuan`, `${r} ribuan, ${h} ratusan, ${p} puluhan, ${s} satuan. Bilangan berapa?`, ribu(n),
        [ribu(r * 100 + h * 10 + p + s), ribu(n + 1000), ribu(r * 1000 + p * 100 + h * 10 + s), ribu(n + 100), ribu(n - 10 > 0 ? n - 10 : n + 10)]),
        () => V().hintNote(`${r} ribuan = ${ribu(r * 1000)}, ${h} ratusan = ${h * 100}, ${p} puluhan = ${p * 10}, ${s} satuan. Jadi ${ribu(n)}.`)); }
    if (t === 1) { const step = pick([1000, 100]), a = step === 1000 ? rand(1, 5) * 1000 : rand(10, 60) * 100, seq = [a, a + step, a + 2 * step], c = a + 3 * step;
      return hint(textQ('ribuan', `${seq.map(ribu).join(', ')}, ?`, `Lanjutkan: ${seq.join(', ')}, lalu berapa?`, ribu(c), [ribu(c + step), ribu(c - step), ribu(c + (step === 1000 ? 100 : 1000)), ribu(c + 10)]),
        () => V().hintNote(`Setiap kali loncat +${ribu(step)}.`)); }
    if (t === 2) { const d = rand(1, 9), pos = rand(0, 3), n = [d * 1000 + rand(1, 999), rand(1, 9) * 1000 + d * 100 + rand(0, 99), rand(1, 9) * 1000 + rand(0, 9) * 100 + d * 10 + rand(0, 9), rand(1, 9) * 1000 + rand(0, 99) * 10 + d][pos];
      const val = [1000, 100, 10, 1][pos] * d, digits = String(n);
      if (digits.split('').filter(c => c === String(d)).length > 1) return GEN.ribuan();
      return hint(textQ('ribuan', `Angka ${d} pada ${ribu(n)} bernilai?`, `Pada bilangan ${n}, angka ${d} bernilai berapa?`, ribu(val), [d, d * 10, d * 100, d * 1000].map(ribu)),
        () => V().hintNote(`Angka ${d} ada di tempat ${['ribuan', 'ratusan', 'puluhan', 'satuan'][pos]}, jadi nilainya ${ribu(val)}.`)); }
    const a = rand(1000, 9999), b = rand(0, 2) ? rand(1000, 9999) : a - (a % 1000) + rand(0, 999);
    return signQ('ribuan', `${ribu(a)} ○ ${ribu(b)}`, `${a} dan ${b}. Pilih tanda yang benar.`, a, b, 'Bandingkan dari angka paling kiri (ribuan). Kalau sama, lihat ratusan, lalu puluhan.');
  };
  /** Pecahan sederhana: membaca gambar (½, ¼, ⅓, ⅛ ...) dan "setengah/seperempat dari". */
  GEN.pecahan = () => {
    const t = rand(0, 2);
    if (t < 2) { const n = pick([2, 3, 4, 8]), k = n === 2 ? 1 : rand(1, n - 1), ans = `${k}/${n}`;
      return hint(textQ('pecahan', 'Bagian berwarna?', `Gambar dibagi ${n} bagian sama besar. Yang berwarna berapa bagian?`, ans, [`${n}/${k}`, `${k}/${n + 1}`, `1/${n === 2 ? 4 : 2}`, `${n - k}/${n}`, `${k}/${n * 2}`].filter(f => { const [x, y] = f.split('/'); return x / y !== k / n; }), V().frac(n, k)), // tanpa pecahan senilai (2/4 = 1/2)
        () => V().hintNote(`Dibagi ${n} bagian sama besar, yang berwarna ${k} bagian → ${k}/${n}.`)); }
    const [nm, n] = pick([['Setengah', 2], ['Seperempat', 4]]), x = n * rand(1, n === 2 ? 9 : 5), c = x / n;
    return hint(numQ('pecahan', `${nm} dari ${x} = ?`, `${nm} dari ${x} sama dengan berapa?`, c, [x - c, c * 2, c + 1].filter(v => v !== c), 1),
      () => V().hintNote(`${nm} = dibagi ${n} sama banyak. ${x} dibagi ${n} = ${c}.`));
  };

  /** Tokoh & benda untuk soal cerita (id = gambar MQ.Pix / MQ.Sprites). */
  const PEOPLE = [{id: 'kiki', n: 'Kiki'}, {id: 'momo', n: 'Momo'}, {id: 'kakek', n: 'Kakek'}, {id: 'kapten', n: 'Kapten'}];
  const THINGS = [{s: 'apple', n: 'apel', gone: 'dimakan'}, {s: 'star', n: 'bintang', gone: 'terbang'},
                  {s: 'coin', n: 'koin', gone: 'dipakai jajan'}, {s: 'rock', n: 'batu', gone: 'jatuh ke sungai'},
                  {s: 'cap', n: 'jamur', gone: 'dimasak'}, {s: 'potion', n: 'ramuan', gone: 'diminum'}];

  /** Membuat satu soal dari spesifikasi { kinds[], max, mulA?, mulB? }. */
  /** Buat soal; q.time = pengali waktu jenisnya (balance.js think.time), q.think = soal pikir (tanpa buru-buru). */
  /** Bobot jenis soal dari 20 jawaban terakhir (balance.js adapt): makin sering salah, makin sering muncul. */
  const weakWeight = k => {
    const A = MQ.Balance && MQ.Balance.adapt, st = MQ.State && MQ.State.S.stats[k];
    const r = (st && st.r) || '';
    if (!A || r.length < A.minN) return 1;
    return 1 + A.boost * (r.split('0').length - 1) / r.length;
  };
  const pickKind = (kinds, adapt) => {
    if (!adapt || kinds.length < 2) return pick(kinds);
    const w = kinds.map(weakWeight), sum = w.reduce((x, y) => x + y, 0);
    let t = Math.random() * sum;
    for (let i = 0; i < kinds.length; i++) if ((t -= w[i]) < 0) return kinds[i];
    return kinds[kinds.length - 1];
  };
  /** opt.adapt: pilih jenis berbobot kelemahan anak (pertarungan biasa, bukan ujian). */
  const make = (spec, opt = {}) => {
    const q = GEN[pickKind(spec.kinds, opt.adapt)](spec), T = MQ.Balance && MQ.Balance.think;
    q.time = (T && T.time[q.kind]) || 1;
    q.think = !!T && q.time >= T.from;
    return q;
  };

  /** Nama jenis soal untuk tampilan (statistik kemampuan). */
  const NAMES = {tambah: 'Tambah +', kurang: 'Kurang −', kali: 'Kali ×', isi: 'Isi kosong', hitung: 'Menghitung', banding: 'Bandingkan',
                 bentuk: 'Bentuk', pola: 'Pola', panjang: 'Panjang', ukur: 'Mengukur', puluhan: 'Puluhan', urutan: 'Urutan',
                 pasangan: 'Pasangan bilangan', cerita: 'Soal cerita', teka: 'Teka-teki',
                 posisi: 'Bilangan urutan', berulang: 'Tambah berulang', keluarga: 'Hubungan + dan −', kelompok: 'Mengelompokkan bentuk',
                 susun: 'Menyusun bangun', belasan: 'Bilangan 11–20', dobel: 'Dobel', data: 'Diagram gambar', turus: 'Tabel turus',
                 ratusan: 'Ratusan', nilai: 'Nilai tempat', lompat: 'Loncat 10 & 100', bersusun: 'Tambah bersusun', hitungCepat: 'Berhitung cepat', kurangSusun: 'Kurang bersusun', kurangCepat: 'Mengurang cepat', cm: 'Panjang (cm & m)', air: 'Banyaknya air (L & dL)', jam: 'Membaca jam', durasi: 'Lama waktu', uang: 'Uang', kaliArti: 'Arti perkalian', kaliTabel: 'Perkalian', kaliCerita: 'Cerita perkalian', kaliPola: 'Pola perkalian', segi: 'Segitiga & segiempat', kotak: 'Kubus & balok', ribuan: 'Bilangan sampai 10.000', pecahan: 'Pecahan', bagi: 'Pembagian', bagiSisa: 'Pembagian bersisa', bagiCerita: 'Cerita 2 langkah', susunBesar: 'Tambah bersusun besar', kurangBesar: 'Kurang bersusun besar', kaliAturan: 'Aturan perkalian', kaliPuluhan: 'Puluhan × satuan', berat: 'Berat (g & kg)', batang: 'Diagram batang', beratCerita: 'Cerita berat', jamMenit: 'Jam, menit & detik', lamaWaktu: 'Lama waktu', km: 'Kilometer & meter', jarakCerita: 'Cerita jarak & waktu', pecahanBaca: 'Membaca pecahan', pecahanBanding: 'Membandingkan pecahan', pecahanJumlah: 'Jumlah & kurang pecahan', pecahanCerita: 'Cerita pecahan', lingkaran: 'Lingkaran', segitiga: 'Jenis segitiga', isiKotak: 'Bilangan □', bentukCerita: 'Cerita bentuk'};

  return {make, GEN, NAMES, maxFor, specForLevel, nearChoices, weakWeight};
})();
