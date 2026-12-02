# Resep: membuat Kelas, Peta & Dungeon baru

Panduan kerja (dibuat 2026-12-02 dari pengalaman Kelas 2). Tujuannya: menambah kelas baru tanpa membaca ulang seluruh kode.
**Baca file ini dulu**, lalu hanya file yang disebut di tahap yang dikerjakan. Desain (apa isinya) tetap di `GDD.md`; file ini = cara membuatnya.

## Cara meminta (hemat token)
Sebut kelas + tahap + nomor peta, mis. *"Kelas 3 tahap 3, peta 4"* atau *"Kelas 3 tahap 5 (dungeon 2)"*. Satu permintaan = satu tahap (atau 1–3 peta di tahap 3).
Tahap 0 (rancangan) sebaiknya selesai & disetujui dulu, supaya tahap berikutnya tinggal mengikuti daftar.

## Urutan tahap
| Tahap | Isi | File utama |
|---|---|---|
| 0. Rancangan | Bab buku → 9 peta, 4 dungeon, rentang level, monster baru, cerita singkat | `GDD.md` (§13 cerita, §15+ kelas), `RENCANA.md` |
| 1. Fondasi | Dunia kelas di data, rentang level, peta kosong (`soon`) | `data.js`, `balance.js`, `map.js` |
| 2. Menu Kelas | Bab & materi di Kelas (ruang kelas) | `learn.js` (`KELAS`) |
| 3. Peta (per peta) | Jenis soal + gambar + petunjuk + materi Kelas, buka peta | `questions.js`, `visuals.js`, `balance.js think.time`, `learn.js`, `data.js` |
| 4. Monster | Jenis tubuh / gambar baru, data monster, kategori | `monsters.js`, `data.js monsters` |
| 5. Dungeon | 4 dungeon + gambar luar/dalam + bahan khusus | `data.js dungeonsKelasN`, `dungeonart.js`, `dungeon.js SLOT`, `scene.js THEMES` |
| 6. Perlengkapan | Bahan monster, bahan dungeon, Toko, Pandai Besi, fashion, ikon | `data.js items/shop/smith`, `itemart.js`, `hero.js COSTUMES` |
| 7. Ujian | Istana/Kastil Ujian kelas itu | `data.js` (field `exam: true`) |
| 8. Cerita | Intro & hadiah tiap peta, dungeon, ujian, ending | `story.js`, `battle.js endScene`, `cutscene.js` |
| 9. Latar & musik | Latar pertarungan tiap peta, latar cutscene, lagu suasana | `backgrounds.js`, `scene.js`, `skyart.js`, `cutscene.js BGMAP`, `audio.js SONGS`, `data.js music` |
| 10. Seimbangkan | Uji angka dengan simpanan tiruan | `balance.js`, 🧪 Atur Angka |

## Aturan & gaya per tahap

**Penamaan.** Id tempat diawali `kN` (`k3pasar`, `k3gua`…). Id monster camelCase bahasa Indonesia (`robotJam`). Nama tampilan pendek, Bahasa Indonesia, untuk anak 6–7 tahun.

**1. Fondasi**
- `data.js`: `fieldsKelasN` (9 peta + ujian) dan `dungeonsKelasN`, lalu daftarkan di `MQ.Data.byKelas`. Tiap tempat punya `kelas: N`.
- Peta yang belum jadi: `soon: true`. Peta dibuka berurutan lewat `req`.
- `balance.js kelasLv[N] = [[Normal], [Pahlawan], [Legenda]]`. Pola: Normal mulai = akhir Normal kelas sebelumnya + 1, tiap tingkat ±15 level (Kelas 2: 16–30 / 31–45 / 46–55).
- `lv` tiap peta naik merata di rentang Normal (Kelas 2: [16,17], [17,19] … [29,30]).

**3. Peta**
- Soal baru = fungsi di `questions.js GEN` + nama di `NAMES`. Pakai `numQ` (jawaban angka), `textQ` (pilihan teks), `optQ`. Selalu sertakan `hint(...)` (petunjuk bergambar, cara ala Singapura) dan pengecoh yang masuk akal (mis. "lupa menyimpan").
- Gambar soal di `visuals.js` (`V().nama(...)`), SVG sederhana, warna dari palet yang sudah ada.
- `balance.js think.time[jenis]`: 1 = fakta cepat, 1,2–1,8 = perlu berpikir, ≥ 2 = soal PIKIR (tanpa KILAT, serangan TELITI).
- `learn.js KELAS[N]`: satu bab = satu peta, materi singkat + latihan.
- Uji: Arena Latihan / `MQ.Questions.make({kinds: ['jenis']})` di konsol, minimal 20 soal per jenis (jawaban benar ada di pilihan, tidak ada pilihan kembar).

**4. Monster**
- Minimal **setengah** slot monster tiap kelas diisi monster baru; sisanya boleh monster lama ("teman lama" di cerita).
- Gambar di `monsters.js` (`ART[id] = () => jenisTubuh({...warna})`); jenis tubuh baru = fungsi gambar baru di file yang sama.
- `data.js monsters[id]`: `name`, `lore` (1–2 kalimat lucu), `kat` (`biasa`/`terbang`/`keras`/`logam`), `drop` (bahan). Angka kekuatan hanya dari kategori (`balance.js kategori`), jangan per monster.

**5. Dungeon**
- Pola: 4 dungeon, masing-masing menggabungkan 2–3 peta (Kelas 2: peta 1–3, 4–5, 6–7, 8–9). Level ±3 di atas peta yang digabung. 6–7 ruang, monster kunci di tengah, bos di akhir.
- `reward.items`: ramuan, mahkota, dan 1 **bahan khusus** (senjata / pelindung / aksesori / terkuat), daftarkan juga di `dungeon.js SLOT`.
- Gambar luar & dalam di `dungeonart.js` (palet tema + `type`), tema pertarungan di `scene.js THEMES` (boleh alias tema lama dulu).

**6. Perlengkapan**
- Barang kelas N diberi `kelas: N` (otomatis tersembunyi sampai lulus kelas sebelumnya).
- Kekuatan dasar ≈ perlengkapan kelas sebelumnya +10 (setara perlengkapan lama yang sudah +10), ditingkatkan dengan `upMat` bahan khusus kelas itu.
- Toko 2 barang dasar, Pandai Besi ±10 resep, fashion 3 kostum (hanya tampilan).

**8. Cerita** (gaya: lucu, tidak menakutkan, kalimat ≤ 15 kata, sering menyelipkan pengingat materi)
- Adegan otomatis dari id: `<idPeta>-intro`, `<idPeta>-shard` (setelah bos pertama kali kalah), `<idDungeon>-intro/-key/-end`, `<idUjian>-intro`, `endingN` (tambahkan di `battle.js` `endScene`).
- Intro peta 1 = pembuka kelas. Peta terakhir = Penyihir menantang ke ujian.
- Tokoh baru: gambar di `monsters.js` (bukan di `data.js monsters`), nama di `Story.NAMES`.
- `cutscene.js sceneMusic`: tambahkan id dungeon baru ke daftar musik dungeon & ujian ke musik penjahat.
- Setelah selesai: `node tools/naskah-suara.js` (naskah rekaman suara).

**9. Latar**
- Latar pertarungan = tema di `backgrounds.js` (`far`, `mid`, `floor`, `front`), didaftarkan dengan id peta. Gaya: palet disatukan, sedikit dekorasi, tidak ramai di belakang monster.
- Cutscene memakai mesin latar yang sama lewat `cutscene.js BGMAP` (nama latar cerita → id tema) + entri cadangan di `story.js BG`.
- Satu latar = 4 tempat dengan id peta yang sama: palet `scene.js THEMES`, lapisan `backgrounds.js`, langit `skyart.js`, nama latar cerita `cutscene.js BGMAP`.
- Dungeon (ruang dalam): `far` = dinding (isi penuh), `noMidHills: true`, `floor` = `flatFloor(...)`, langit-langit di `skyart.js over`. Contoh: `k2pabrik` (ban berjalan kotak ratusan, `gear`), `k2menaraJam` (jam raksasa, bandul), `k2guaPetir`, `k2istanaSalju`.
- Contoh gaya: `k2ribu` (Padang Seribu): kota & Menara Jam jauh (`cityFar`), tugu 100–1.000 di bukit tengah (`num` = angka 3×5), jalan batu, langit awan + burung saja. Benda yang mengajarkan materi diletakkan **jauh di belakang** tokoh, jangan di garis tanah.

**Musik**
- Lagu = deretan not 1/8 di `audio.js SONGS` (`lead` & `bass` harus sama panjang, mis. 64 langkah; `.` tahan, `-` diam; hanya tanda #, tanpa b). Karya orisinal, 5–6 lagu per kelas cukup (dikelompokkan per suasana).
- Pasang lewat `music: '<idLagu>'` di data peta/dungeon; bos & ujian tetap lagu `boss` / `exam`. Contoh Kelas 2: `k2kota`, `k2alam`, `k2hujan`, `k2petir`, `k2salju`, `k2mesin`.
- Cek: panjang lead = bass, semua not terbaca, lalu putar tiap lagu di browser tanpa error.

## Setiap kali selesai satu tahap
1. Naikkan `VERSION` di `sw.js` (+ file JS/CSS baru di `FILES`).
2. Uji di port tes **8126** (bukan 8125 milik anak), ukuran HP 375×812 dan iPad 564×812 + `html.tablet`. Bersihkan SW & cache bila file lama masih terpakai.
3. Catat di `PROGRESS.md` (singkat), perbarui `GDD.md` bila desain berubah, dan `RINGKASAN.md` bila daftar fitur berubah.
4. Format simpanan berubah? Naikkan `VERSION` di `save.js` + migrasi.

## Masih khusus Kelas 2 (buat umum saat mengerjakan Kelas 3)
- `map.js`: `k2()`, `POS2`, `BANDS2`, `drawTerrain2` → jadikan tabel per kelas (`POS[N]`, `BANDS[N]`, `drawTerrain[N]`).
- `parent.js` "Mulai langsung di Kelas 2" → pilihan kelas mana pun (`kelasLv[N][0][0]`, perlengkapan dasar kelas itu).
- `cutscene.js sceneMusic` memakai daftar id dungeon tertulis → lebih baik cek `Data.allDungeons()`.
- `data.js byKelas` ditulis manual per kelas.
