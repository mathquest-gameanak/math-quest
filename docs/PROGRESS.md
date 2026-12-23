# Progress Math Quest

Baca file ini + `GDD.md` di awal setiap sesi kerja. Perbarui setelah setiap tahap.

## Tahapan

| Tahap | Isi | Status |
|---|---|---|
| 0 | Fondasi: GDD, struktur proyek modular, gaya pixel art | **Selesai** (2026-11-24) |
| 1 | Kerangka layar: Utama, Peta (field/dungeon/arena), Karakter, Tas, pertarungan per field, simpanan v2 | **Selesai** (2026-11-24) |
| 2 | Jenis soal kelas 1 → semua 6 field terbuka; soal dibacakan | **Selesai** (2026-11-24) — petunjuk bergambar setelah salah belum |
| 3 | Drop, tas, koin, toko, crafting, equipment (mengisi layar Tas & Karakter) | **Selesai** (2026-11-24) |
| 4 | Dungeon, misi harian, Ujian Naik Kelas | **Selesai** (2026-11-24) |
| 5 | Pertarungan HP + serangan musuh berwaktu + poin status (masukan user) | **Selesai** (2026-11-24) |
| 5b | Laporan Orang Tua (+ Mode Santai, bacakan otomatis), petunjuk bergambar | **Selesai** (2026-11-24) — offline ditunda: artifact claude.ai tidak mengizinkan service worker; dibuat saat pindah ke hosting sendiri |
| 6 | Uji coba anak & orang tua lain → penyeimbangan → putuskan jualan | belum |
| 6 | Uji coba ke orang tua lain → putuskan jualan | belum |

## Log

### 2026-11-24 — Tahap 0
- GDD v0.1 ditulis (`docs/GDD.md`).
- Prototipe flat (`prototype/v0-flat.html`) dipecah jadi modul: `js/questions.js`, `save.js`, `audio.js`, `sprites.js`, `data.js`, `game.js`, `css/style.css`.
- Gaya berganti ke **pixel art 2D**: sprite pahlawan, Lendir Hijau, Kelelawar Ungu, Jamur Nakal, bos Raja Naga Api, hati HUD; latar padang rumput digambar di kanvas.
- Diuji di browser ukuran HP: kombo, bos ke-5, naik level, istirahat saat hati habis, simpan & muat ulang. Tidak ada error di console.
- Belum: repo git sendiri, deploy GitHub Pages, cek di HP asli.

### 2026-11-24 — Tahap 1 (urutan diubah atas permintaan user: layar dulu)
- Layar: **Utama** (logo, pahlawan, menu), **Peta** (7 field Kelas 1 + Gua Pola + Arena Latihan, status Main/Selesai/🔒/Segera), **Karakter** (statistik, kemampuan per operasi, slot perlengkapan kosong), **Tas** (16 slot kosong).
- Pertarungan dimulai dari field: soal sesuai field (`spec` di `js/data.js`), bos tiap monster ke-5 per field, kalahkan bos pertama kali → area berikutnya terbuka. XP berkurang bila level pemain di atas rentang field.
- Playable: Padang Hitung (≤5), Hutan Tambah-Kurang (≤10), Danau Dua Puluh (≤20), Arena Latihan (pilih jenis soal). Lainnya "Segera" (butuh Tahap 2/4).
- Monster varian via ganti palet: Lendir Air, Raja Lendir, Jamur Ungu, Raja Jamur, Raja Kelelawar.
- Simpanan v2: area selesai, kill per field, kombo terbaik, benar/salah per operasi (awal pelacak kemampuan). Data v1 terbawa otomatis.
- `game.js` dipecah: `state.js`, `screens.js`, `battle.js`, `main.js`. Timer pertarungan memakai nomor sesi (`B.run`) agar keluar di tengah animasi aman.
- Diuji di browser 375×812: semua alur di atas, tanpa error console.

### 2026-11-24 — Tahap 2
- Format soal baru (lihat komentar di atas `js/questions.js`): `{kind, text, view, speak, ans, choices[{v, html}], cols}`.
- 12 jenis soal (`GEN`): tambah, kurang, kali, isi (□), hitung (apel/bintang, susunan 5 per baris), banding (> < =), bentuk (4 bangun datar + 4 bangun ruang), pola (AB/ABC/AAB/ABB warna×bentuk), panjang (pensil A/B), ukur (pensil di atas kotak), puluhan (ikatan lidi, maks 5 ikat per baris), urutan (sesudah/sebelum/di antara).
- Gambar soal di `js/visuals.js` (SVG + sprite apel/bintang baru di `sprites.js`).
- Tombol 🔊 membacakan soal (Web Speech API, `MQ.Audio.speak`, suara id-ID bila ada).
- Semua 6 field terbuka berurutan: Padang (hitung, banding ≤10) → Hutan (tambah/kurang/isi ≤10) → Bukit (bentuk, pola) → Danau (≤20) → Lembah (panjang, ukur) → Menara (puluhan, urutan, banding ≤100). Kastil Ujian & Gua Pola masih "Segera" (Tahap 4).
- 9 monster varian baru (batu, kayu, daun, malam, ungu).
- Statistik kemampuan kini per jenis soal; Karakter menampilkan namanya.
- Uji: 36.000 soal acak tanpa pilihan ganda/negatif/jawaban hilang; tiap jenis dicoba di layar pertarungan (jawab salah → jawaban benar disorot); tanpa error console.
- Catatan: Danau sekarang butuh bos Bukit (sebelumnya Hutan).

### 2026-11-24 — Tahap 3
- Koin (satu angka `S.coins`) + 6 bahan (lendir, spora, sayap, batu, kayu, mahkota). Drop: monster biasa 1–2 koin + 70% 1 bahan; bos 8 koin + 3 bahan + 1 Mahkota. Bahan per monster di `data.js` (`drop`).
- 14 ikon item 8×8 baru di `sprites.js` (koin, ramuan, bahan, pedang, kapak, tongkat, palu, perisai, cincin); varian lewat palet.
- Equipment 3 slot (`S.equip`): senjata (atk + bonus damage per jenis soal), pelindung (hati maks +), aksesori (koin +/monster, XP +%). Efek dihitung di `state.js` (`effect`, `bonusFor`, `maxHearts`).
- **Toko** (`js/shop.js`): Ramuan Hati, Pedang Kayu, Perisai Kayu. Bayar = soal kembalian (bayar kelipatan 10) atau sisa koin.
- **Pandai Besi**: 7 resep. Bahan kurang → soal "kurang berapa?" + petunjuk field tempat mencarinya; bahan cukup → soal "sisa berapa?" lalu barang dibuat & bisa langsung dipakai.
- Soal transaksi memakai `UI.quiz`: salah tidak dihukum, tombol salah dimatikan, coba lagi.
- Tas: grid ikon + jumlah + tanda E (dipakai); ketuk untuk detail/Pakai/Lepas. Karakter: slot menampilkan equipment.
- Ramuan Hati bisa diminum di pertarungan (tombol di HUD).
- Simpanan v3 (`coins`, `inv`, `equip`), data lama terbawa.
- `MQ.Battle.currentQuestion()` ditambahkan khusus untuk pengujian otomatis.
- Uji: drop setelah 5 monster + bos, beli 2 barang (dengan jawaban salah dulu), pakai pedang, buat Pedang Penjumlah, bonus damage aktif, ramuan; layar Toko/Pandai Besi/Tas/Karakter tidak melebar di 375px; tanpa error.

### 2026-11-24 — Tahap 4
- `battle.js` punya 4 mode (`B.mode`): field, arena, dungeon, exam (penjelasan di atas file).
- **Gua Pola** (dungeon, terbuka setelah bos Bukit): 5 ruang, hati tidak terisi ulang (naik level pun tidak), ramuan boleh. Hati habis → keluar gua, hadiah yang didapat tetap. Ruang 5 = Raja Batu → peti: 15 koin, Ramuan, Mahkota. Bisa diulang.
- **Kastil Ujian** (terbuka setelah 6 area selesai, `reqAll`): 12 soal (2 per area, urut mudah→sulit), salah tidak mengurangi hati, lulus ≥ 9. Lulus pertama: `S.grade = 2`, 30 koin + 2 Mahkota, bintang 1–3. Gagal: tampil 3 topik terlemah + Coba Lagi.
- **Misi Harian** (`js/quests.js`): 3 misi per tanggal HP (kalahkan N monster, jawab benar N soal jenis X, kalahkan bos, kombo N, taklukkan dungeon). Hadiah koin / ramuan diambil di layar Misi. Tanda angka di tombol Misi pada halaman Utama.
- Simpanan v4: `grade`, `examBest`, `daily`.
- Karakter menampilkan kelas & nilai ujian terbaik; Utama menampilkan status kelas.
- Uji: misi terisi & diklaim, dungeon kalah & menang, ujian gagal (6/12, hati tetap) & lulus (12/12), tanpa error.

### 2026-11-24 — Tahap 5 bagian 1 (masukan: "kurang menantang")
- Sistem 5 hati diganti **HP** pemain (bar di HUD). Rumus di komentar atas `js/state.js`.
- **Serangan musuh berwaktu** (`battle.js`: `tick` via requestAnimationFrame, `timerActive`, `enemyAttack`, `knockedOut`). Gaya per jenis tubuh di `Data.styles`; monster batu menimpa `spd`/`power`; tiap area punya `pace`.
- Jawaban salah = serangan balik langsung. Kalahkan monster = pulih 20% HP (bukan di dungeon). Naik level = HP penuh (bukan di dungeon).
- **Poin status**: +3 per level, dibagi di Karakter (HP +10, Serangan +2, Pertahanan +1). Simpanan lama mendapat (level−1)×3 poin. Tanda angka di tombol Karakter.
- Perisai sekarang memberi HP + Pertahanan. Ramuan → "Ramuan Penyembuh" (HP penuh).
- Simpanan v5: `alloc`, `points`.
- Uji: serangan berwaktu terjadi, salah → -4 HP langsung, HP habis → istirahat & HP penuh, timer berhenti saat ada pesan, bagi 3 poin → HP/Serangan/Pertahanan naik; tanpa error.
- Perlu dilihat di HP asli: apakah kecepatan musuh terlalu cepat/lambat untuk anak (atur `Data.styles` / `pace`).

### 2026-11-24 — Tahap 5 bagian 2
- **Petunjuk bergambar** setelah jawaban salah (`q.hint()` di `questions.js`, gambar di `visuals.js` `hint*`): titik tambah/kurang (≤20), dua baris titik untuk bandingkan (≤20), benda bernomor (hitung), kotak bernomor (ukur), puluhan+satuan, garis bilangan (urutan). Jeda 3 detik saat petunjuk tampil. Bentuk/pola/panjang/kali: hanya sorot jawaban benar.
- **Layar Untuk Orang Tua** (`js/parent.js`, tautan kecil di bawah menu Utama): gerbang soal perkalian 2 digit × 1 digit (ketik), ringkasan, 7 hari terakhir (menit main, benar/salah), kemampuan per jenis soal (Perlu latihan <70% / Cukup / Mahir ≥85%, minimal 5 soal), saran area latihan, pengaturan.
- **Pengaturan**: Mode Santai (tanpa serangan berwaktu; salah tetap diserang balik), Bacakan soal otomatis.
- Catatan harian `S.days` (detik main, benar, salah; 30 hari). Simpanan v6: `days`, `settings`.
- Uji: petunjuk tampil per jenis (300/300), gerbang salah/benar, Mode Santai menghentikan bar serangan, tanpa error.

### 2026-11-24 — PWA & git
- Repo git lokal dibuat di folder ini (commit pertama = Tahap 0–5).
- PWA: `manifest.webmanifest`, ikon `icons/`, `sw.js` (cache `mq-v1`), pendaftaran di `js/main.js`. Diuji: setelah server dimatikan, game tetap terbuka dari cache.
- Hosting: GitHub Pages dari repo publik `mathquest-gameanak/math-quest` (organisasi GitHub milik akun danapeta; branch `main`, root) → https://mathquest-gameanak.github.io/math-quest/ . Push ke `main` = situs ikut berubah (ingat naikkan `VERSION` di `sw.js`).
- **Jangan** hosting di danapeta.github.io: service worker DanaPeta (Workbox NavigationRoute) mengambil alih semua halaman di origin itu, dan origin yang sama berarti berbagi penyimpanan dengan aplikasi keuangan.
- Email commit repo ini memakai noreply GitHub (bukan email pribadi).

### 2026-11-24 — Tahap 6 putaran 1 (masukan tampilan dari user)
- **Buat Karakter** (`js/create.js`, `js/hero.js`): nama, rambut (kuncir/panjang/pendek), warna rambut, kulit, gaun/baju, warna pakaian. Muncul saat pertama main (`S.hero` kosong); bisa diubah dari Karakter → "Ubah penampilan".
- **Pahlawan berlapis** 16×16: badan → pakaian → rambut → aksesori → perisai → senjata. Equipment terlihat (pedang/kapak/tongkat/palu sesuai ikon item, perisai, kalung, bintang).
- **Halaman Utama modern**: profil + koin + tombol 👪 kecil di kanan atas, logo besar, pahlawan di tengah, tombol PETUALANGAN, dan **bilah tombol bawah** (Beranda, Karakter, Tas, Toko, Pandai Besi, Misi) di layar menu.
- **Orang Tua → Data Permainan**: salin/unduh kode cadangan (`MQ1:` + base64 JSON), pulihkan dari kode/file, hapus semua progress (dengan konfirmasi).
- **`js/balance.js`**: semua angka keseimbangan (HP/serangan pemain, poin per level, HP & damage monster, XP, hadiah) + penjelasan cara mengatur. Nilai belum diubah.
- Simpanan v7: `hero`. SW `mq-v2`.

### 2026-11-24 — Tahap 6 putaran 2
- **Peta Petualangan bergambar** (`js/map.js`): kanvas 160×560 piksel digulir; wilayah padang → hutan → bukit → danau (pulau) → lembah → menara (malam) → kastil; Gua Pola di samping bukit, Arena di samping padang. Jalur titik emas (terbuka) / abu (terkunci). Pahlawan berdiri di atas tujuan berikutnya, peta langsung digulir ke sana. Ketuk tempat → kartu keterangan + tombol Main.
- **Efek suara baru** (`js/audio.js`): tebasan, serangan khas monster (kelelawar mencicit, lendir "plop", jamur "puff", batu berdentum, naga menggeram), koin, bahan, ramuan, beli, palu Pandai Besi, pasang equipment, peti, fanfare area selesai/lulus ujian, klik menu.
- **Musik chiptune orisinal** 5 lagu: `home` (menu & peta), `field`, `boss`, `dungeon`, `exam` (tanpa drum). Penjadwal not via Web Audio; musik berhenti saat aplikasi tidak terlihat.
- **Volume**: penggeser Musik & Efek di Orang Tua → Pengaturan; tombol 🎵/🔇 di Halaman Utama. Tersimpan di `settings.music` / `settings.sfx`.
- SW `mq-v3`. Diuji di browser: peta & gulir, mulai area dari peta, musik berganti (home → field), semua efek tanpa error, volume tersimpan.

### 2026-11-24 — Penyeimbangan (masukan: kenaikan musuh kurang terasa, area awal terlalu gampang)
- **Level monster naik bertahap**: level awal area +1 setiap 5 monster dikalahkan (maks level tertinggi area), bos +1. Gua: naik tiap ruang. Arena: = level pemain. Ditampilkan di nama ("Jamur Ungu · Lv 6").
- **XP dari level monster**: 8 + 2×level (bos ×3). Pemain ≥3 level di atas monster → XP −25% per level selisih, minimal 10% (kecuali Arena). Muncul tulisan "XP kecil: musuh terlalu lemah".
- **Angka baru** (`balance.js`): Serangan +1/poin (sebelumnya 2), HP +8/poin, HP +6/level, Pertahanan 0,5/poin; monster HP 24 + 9×level, damage (3 + 1,5×level)×kekuatan, bos damage ×1,4.
- Simulasi (15 monster per area): pemain mencapai ~Lv5 di akhir Padang, 8 Hutan, 11 Bukit, 14 Danau, 17 Lembah, 20 Menara (sesuai rentang area). Semua poin ke Serangan = cepat membunuh tapi mudah KO di bos; seimbang = aman tapi lebih lama.
- Orang Tua → **Atur ulang poin status** (kembalikan semua poin untuk dibagi ulang).
- SW `mq-v4`.

### 2026-11-24 — Cerita utama & cutscene (Koleksi & Cerita putaran 1)
- Naskah: GDD bagian 13. Tokoh orisinal: Kakek Bilang, Kiki (burung hantu), Penyihir Kusut; 6 kepingan Kristal Angka.
- **Mesin cutscene** (`js/cutscene.js`): latar pixel tegak, tokoh masuk/jalan/keluar, efek shake/flash/sparkle/shards/dark, teks mengetik, ketuk lanjut, Lewati. Suara: rekaman `audio/vo/<id>.mp3` jika terdaftar di `MQ.Story.VO`, atau suara HP jika "Bacakan otomatis" nyala.
- **Adegan** (`js/story.js`, 45 baris): prolog (sekali, juga untuk pemain lama), intro tiap area (sekali, sebelum bertarung), kepingan setelah bos pertama kali, Penyihir menantang di Menara, intro Kastil, ending saat lulus pertama kali.
- Kastil Ujian butuh 6 area selesai **dan Level 20** (`minLevel`). Halaman Utama menampilkan 💎 kepingan x/6.
- Sprite baru: kakek, penyihir, kiki, crystal, shard. Simpanan v8: `story.seen`. SW `mq-v5`.
- `tools/naskah-suara.js` → `docs/naskah-suara.md` (daftar baris bernomor untuk direkam).

### 2026-11-24 — Kritikal baru & dungeon bercerita
- **Kritikal**: jawab benar ≤3 detik (waktu menjawab aktif, berhenti saat dibacakan/pesan) = pasti kritikal "⚡KILAT!"; selain itu peluang 10% dasar. Damage kritikal dasar ×1,5. Tambahan peluang (`crit`) & damage (`critDmg`) hanya dari equipment. Bar waktu KILAT di atas soal (tidak di ujian). Kombo tidak lagi memicu kritikal (tetap untuk misi). Angka di `balance.js` → `combat`.
- Senjata diberi status kritikal; aksesori baru **Jimat Kilat** (Pandai Besi). Karakter menampilkan peluang & damage kritikal.
- **3 dungeon bercerita** (cutscene intro → monster kunci → akhir, tampil sekali; bisa diulang untuk XP):
  - Gua Pola (Momo si tikus tanah, kunci: Penjaga Pola, 5 ruang)
  - Kapal Karam (Kapten Kumis, kunci: Kepiting Besar, bos Raja Kepiting, 6 ruang, setelah Danau)
  - Perpustakaan Tua (Hantu Buku, kunci: Hantu Tinta, bos Raja Tinta, 7 ruang, setelah Lembah)
- Monster kunci: HP ×1,5, XP ×2, label "⭐ KUNCI". Sprite baru: momo, kapten, crab, ghost; latar cutscene gua/kapal/perpus; bunyi serangan kepiting & hantu.
- Naskah suara kini 68 baris. SW `mq-v6`.

### 2026-11-24 — Koleksi: Buku Monster, Medali, Kostum
- **Buku Monster** (`js/collection.js`, tombol di Halaman Utama): 27 kartu; belum ditemukan = bayangan + petunjuk lokasi. Detail: cerita (`lore` di data.js), drop (+Mahkota untuk bos), lokasi (area/dungeon/arena), gaya bertarung (dari kecepatan & kekuatan), jumlah dikalahkan dengan bintang 1/10/25.
- **Medali** (22): monster, bos, kristal, lulus, 3 dungeon, kombo, KILAT, ahli per jenis soal, Buku Monster, level, Pandai Besi, hari bermain. Diperiksa setelah tiap monster kalah, peti dungeon, ujian, dan di Halaman Utama; hadiah koin atau kostum.
- **Kostum kepala** (7, dari medali): telinga kucing, pita besar, mahkota bunga, mahkota emas, topi bajak laut, topi penyihir, kacamata. Dipilih di Buat Karakter (Ubah penampilan); tampil di semua gambar pahlawan.
- Simpanan v9: `bestiary`, `medals`, `costumes`, `kilat`, `crafted`, `hero.costume`. SW `mq-v7`.

### 2026-11-25 — 🧪 Atur Angka (eksperimen keseimbangan)
- KILAT jadi ≤ 2 detik (`combat.fastCritSec`).
- Rumus HP/damage/jeda musuh disatukan di `MQ.Calc` (balance.js), dipakai pertarungan & pratinjau. Angka baru: `hpGrowthPct`, `dmgGrowthPct` (naik berlipat), `speedMul`, `startCharge`, `pauseWhileReading`, `keyHpMul`.
- Layar **Atur Angka** (`js/tuner.js`, dari Orang Tua): ±99 angka (karakter, musuh, kecepatan per jenis & monster khusus, pace & level area, XP/hadiah), tersimpan di `localStorage['mathQuest.tuning']` terpisah dari progress. Pratinjau per area: HP musuh, jumlah pukulan, damage/KO, jeda, berapa kali musuh sempat menyerang, XP. Alat: set level pemain, isi HP, naik/turunkan level monster area. Salin/tempel angka, kembalikan ke awal. Gerbang orang tua terbuka 10 menit setelah lolos. SW `mq-v9`.
- Temuan: dengan angka awal musuh kalah dalam 2–3 pukulan di semua area dan sering tidak sempat menyerang.

### 2026-11-25 — Efek suara rekaman (Kenney, CC0)
- 25 MP3 (154 KB) di `audio/sfx/` dari Kenney Interface Sounds & RPG Audio (asli di `C:\proyek\math-quest-aset\kenney`, di luar repo). Kredit: `audio/sfx/CREDITS.txt`.
- `audio.js`: `SAMPLES` + `sample()`; dimuat saat suara dibuka, varian acak, lewat bus efek (ikut volume). Gagal/belum termuat → suara buatan kode.
- Dipakai: klik, kembali, toggle, bagi poin (confirm), tebasan, koin, loot, equip, pandai besi, peti, Buku Monster (buka & balik halaman), pintu dungeon. Jawaban benar/salah, serangan monster, level up, fanfare & musik tetap buatan kode.
- Keterangan poin status di Karakter kini mengikuti balance.js. SW `mq-v10`.

### 2026-11-25 — Contoh tampilan "Petualangan" (Kenney UI Pack Pixel Adventure, CC0)
- `css/skin-kenney.css` aktif hanya dengan `body.skinK` (Orang Tua → Pengaturan → Tampilan Petualangan, atau `?skin=k` / `?skin=0`; disimpan di `localStorage['mathQuest.skin']`, bawaan mati).
- Ubin 32px di `ui/` (16 KB): panel perkamen, kayu, baja, pita merah, tombol kayu diwarnai ulang (hijau/merah/kuning/cyan/pink/lime/biru). border-image 9-slice ×2, pixelated.
- Perkamen untuk isi (tulisan cokelat), kayu untuk bilah atas/HUD/soal/tab, tombol jawaban 4 warna berbingkai, judul pesan di atas pita merah. SW `mq-v11`.
- Belum: ikon/bar HP khusus, slot item, peta & cutscene belum disesuaikan.

### 2026-11-25 — 🎧 Coba Suara + 7 paket Kenney diunduh
- Diunduh ke `C:\proyek\math-quest-aset\kenney` (di luar repo): Music Jingles, Impact Sounds, Emotes Pack, Pixel UI Pack, Minimap Pack, UI Audio, Digital Audio. Seluruh katalog Kenney (219 paket) CC0.
- 50 kandidat efek (396 KB) di `audio/pilihan/`, untuk 12 efek: benar, salah, serang, kritikal, terkena, monster kalah, naik level, medali, peti, koin, tombol, ramuan.
- Layar **Coba Suara** (`js/soundlab.js`, dari Orang Tua): ketuk untuk mendengar & memilih; disimpan di `localStorage['mathQuest.sfxPick']`. `audio.js` membungkus semua `sfx.*`: pilihan yang termuat diputar, selain itu suara bawaan. "Salin pilihan" untuk dijadikan bawaan. SW `mq-v12`.

### 2026-11-25 — Tampilan Petualangan jadi bawaan, semua layar
- `body.skinK` sekarang **bawaan**; tampilan lama (biru) dipilih lewat Orang Tua → Pengaturan (disimpan `'lama'` di `localStorage['mathQuest.skin']`), atau `?skin=0`.
- Ditambah ke `skin-kenney.css`: latar cokelat tua, kotak cekung krem di dalam perkamen (slot tas/perlengkapan, ringkasan, isian, pilihan Buat Karakter), kartu Buku Monster & Medali perkamen/emas, bingkai kayu peta & arena, ikon peta (hijau/emas/baja), tombol mode, kotak bicara cutscene, tombol Orang Tua.
- Teks pendek agar tidak terpotong: info beranda `LV 1 · 💎 0/6`, Buku `👾 0/27`, Medali `🏅 0/22`. SW `mq-v13`.

### 2026-11-25 — Suara pilihan orang tua jadi bawaan
- `DEFAULT_PICKS` di `audio.js`: benar pizzi01, salah pizzi03, kritikal zap1, terkena plateL, monster kalah nes07, naik level nes00, tombol uiRoll1, ramuan phaserUp3. Serang, medali, peti, koin tetap suara lama.
- Coba Suara: ★ = bawaan, chip "Suara lama" = suara buatan kode; HP hanya menyimpan yang berbeda dari bawaan. SW `mq-v14`.

### 2026-11-25 — Angka kecil, halaman Dungeon, Mode Pahlawan, ikon beranda
- **Angka kecil** (`balance.js`): HP pahlawan 20 + 2/level, serangan 5 + ½/level (tetap, tidak acak), kritikal ×2; monster HP 12 + 3×Lv, damage 1,6 + 0,35×Lv; bos HP ×1,5. 1 poin status per level (HP +3, ATK +1, DEF ½). Rumus bersama `MQ.Calc.playerHp/playerAtk`. Simpanan lama: poin dikembalikan sekali (jumlah poin ≠ (level−1)×poin per level → dibagi ulang). Equipment diperkecil (Pedang Kayu +1, Perisai Kayu HP +4, dll).
- **Halaman Dungeon** (`js/dungeon.js`, tab 🏰 di bilah bawah menggantikan Misi): kartu per dungeon (gambar bos, materi, level, cerita), tingkat ⭐/⭐⭐/⭐⭐⭐ dari `balance.tiers` (level +0/+3/+6, jeda ×1/0,85/0,7, hadiah ×1/1,5/2). `S.dungeonStars`. Dungeon tidak lagi di peta (gambarnya tetap hiasan). Keluar dungeon → kembali ke halaman Dungeon.
- **Mode Pahlawan ⭐⭐**: tombol di atas Peta setelah lulus ujian; area biasa level +4, jeda ×0,8, koin ×1,5; `S.heroMode`, `S.heroCleared`. Medali baru: Penakluk Dungeon (semua ⭐⭐⭐), Pahlawan Sejati (6 bos Mode Pahlawan).
- **Beranda**: ikon kecil Buku/Misi/Medali di kiri (badge misi pindah ke sini); tombol besar Buku & Medali dihapus.
- Atur Angka: grup baru "Tingkat dungeon & Mode Pahlawan". Simpanan v10. SW `mq-v15`.

### 2026-11-25 — Bahan khusus dungeon, Mode Pahlawan lebih berat, bilah bawah 5 tombol
- Bilah bawah: Tas, Karakter, **Beranda (tengah)**, Dungeon, Toko. Pandai Besi pindah ke ikon kiri beranda (Buku, Misi, Medali, Pandai Besi; ikon diperkecil).
- Mode Pahlawan: level +6, HP musuh ×1,4, damage ×1,6, jeda ×0,7, koin ×2 (`balance.heroMode`, juga `hpMul`/`dmgMul` per tingkat dungeon; ⭐⭐⭐ ×1,2).
- Bahan khusus: Kristal Pola (Gua Pola → senjata), Mutiara Laut (Kapal Karam → pelindung), Tinta Bintang (Perpustakaan → aksesori). Dari peti (2/3/4 per ⭐) & monster kunci. 6 equipment baru di Pandai Besi: Pedang Kristal/Pahlawan, Perisai Mutiara/Pahlawan, Jimat Tinta, Mahkota Bijak.
- GDD §14: rencana skala angka Kelas 1–6 (HP puluhan → ratusan → ribuan → puluhan ribu, mengikuti rentang bilangan sekolah). SW `mq-v16`.

### 2026-11-25 — 🎨 Contoh grafik baru: Padang Hitung 5 titik (percobaan)
- `contoh-padang.html` + `js/contoh-padang.js` (terpisah dari game, belum memakai simpanan): pahlawan berjalan di latar berlapis (langit bertingkat, matahari, awan, bukit jauh, pohon, jalan tanah, bunga, papan nomor, bendera bos), 5 titik: 1, 2, ⭐ mini bos, 4, 👑 bos. Kanvas 1 piksel dunia = 3 piksel layar.
- `js/pixelart.js` (MQ.Pix): sprite dari bentuk (elips/kotak) + garis tepi otomatis. Pahlawan 30×27 (mata berkilau, pipi, kuncir berpita, animasi jalan/serang/terkena), Lendir Hijau (tunas daun), Lendir Air (tetes), Lendir Bunga (mini bos), Raja Lendir 38×34 (mahkota, kumis).
- Dibuka dari Orang Tua → 🎨 Contoh tampilan baru. Menunggu pendapat sebelum diterapkan ke game.
- Orang tua suka (2026-11-25). Arena diperluas: mengisi sisa tinggi layar (HUD, soal & tombol diringkas, bar 5 titik pindah ke dalam arena), skala piksel 3–5× mengikuti tinggi arena (±4× di HP biasa) sehingga tokoh ikut membesar.

### 2026-11-25 — Grafik baru tahap 1: arena besar & jalur 5 titik di game
- `js/scene.js` (MQ.Scene): kanvas pertarungan bergerak (dipindah dari contoh): latar berlapis + kamera, pahlawan berjalan, monster muncul/terkena/menyerang/meletup, tebasan. Tema warna per tempat (padang, hutan, bukit, danau, lembah, menara malam, kastil senja, arena pasir, gua kristal, kapal bawah air, perpustakaan rak buku). Skala piksel 3–5× dikunci per pertarungan (tinggi arena / 88).
- `battle.js`: area = 5 titik (`B.stops`/`B.stage`), level naik merata, ⭐ mini bos (data `mini`, Padang = Lendir Bunga baru; area lain = monster biasa lebih besar, HP ×keyHpMul, kekuatan ×1,2), bos titik 5 → `fieldEnd` (Ulangi area / Ke Peta). Dungeon berjalan antar ruang. Arena & Ujian tanpa jalur.
- Layar pertarungan: arena mengisi sisa tinggi layar, soal & tombol diringkas, bar titik di bawah arena. Sprite baru dipakai bila ada (Lendir, Lendir Air, Lendir Bunga, Raja Lendir); lainnya sprite lama ×2. Pahlawan masih sprite lama (tahap 2).
- SW `mq-v19` (+ pixelart.js, scene.js).

### 2026-11-25 — Grafik baru tahap 2: pahlawan 32×32
- `hero.js` ditulis ulang: pahlawan digambar dari bentuk (MQ.Pix) 32×32 dengan semua pilihan (3 rambut, 5 warna rambut, 3 kulit, gaun / baju & celana, 6 warna), 7 kostum (telinga kucing, pita besar, mahkota bunga, mahkota emas, topi bajak laut, topi penyihir, kacamata berlensa), senjata per ikon (pedang, kapak, tongkat, palu; warna dari item), perisai, aksesori (kalung koin, jimat kilat/tinta, cincin bintang, mahkota bijak). Frame idle/jalan/serang/terkena dipakai di pertarungan (`Hero.currentCanvas`).
- Kulit lama `#ffcd75` (sama dengan warna emas) dipetakan ke `#ffd8b0`. `pixelart.js` dimuat sebelum `hero.js`.
- Gambar pahlawan di beranda, peta, & cutscene diperbesar (ada ruang kosong untuk topi/senjata). SW `mq-v20`.

### 2026-11-25 — Grafik baru tahap 3: semua 28 monster
- `js/monsters.js`: fungsi gambar per jenis tubuh (lendir, jamur, kelelawar bersayap runcing bergerigi, kepiting bermata tangkai, hantu berekor gelombang, naga) dengan pilihan ciri (mahkota emas untuk raja, tekstur batu, motif papan catur, helm, bintang, gelembung, sayap daun, sayap halaman buku, cincin kayu, tetesan tinta, mata menyala, alis marah). Raja ±38 piksel, naga 46×40.
- `MQ.Pix.url(id, skala, siluet)` → gambar persegi untuk Buku Monster (siluet gelap bila belum ditemukan), kartu Dungeon, dan cutscene. Pertarungan memakai `MQ.Pix.has(id)`.
- SW `mq-v21` (+ monsters.js).

### 2026-11-25 — Grafik baru tahap 4: latar khusus tiap tempat
- `js/backgrounds.js` (MQ.Backdrops) + kait lapisan di `scene.js` (sky2, far, mid, floor, front, noMidHills). Padang: pagar kayu & kupu-kupu. Hutan: hutan rapat, batang pohon tinggi, berkas cahaya, kunang-kunang. Bukit: gunung bersalju berlapis. Danau: air beriak bergerak, teratai, pulau berpohon. Lembah Ukur: mesa bertingkat & tongkat ukur merah-putih. Menara: bulan sabit, menara berjendela menyala, kota malam, lentera. Kastil: kastil berbendera di langit senja, obor. Arena: tribun penonton & panji. Gua Pola: dinding gua, kristal bercahaya, stalaktit. Kapal Karam: cahaya dari permukaan, kapal tenggelam, rumput laut bergoyang, ikan, gelembung, dasar pasir. Perpustakaan: jendela bulan, lampu gantung, lantai kayu, halaman beterbangan.
- SW `mq-v22` (+ backgrounds.js).

### 2026-11-25 — Tahap 5: dua monster sekaligus, Mode Legenda, tingkatkan equipment
- **Dua monster**: `B.other` (monster kedua, field sama dengan sasaran; ganti sasaran = tukar isi). Muncul sesuai `balance.pairs` (Pahlawan: titik 4; Legenda: titik 2 & 4) dan dungeon ⭐⭐ (ruang sebelum bos) / ⭐⭐⭐ (ruang genap). Masing-masing punya bar serangan; panel kedua `#mTop2` (ketuk untuk ganti), ketuk monster di kanvas (`Scene.hitTest`), tanda ▼ di atas kepala sasaran. Sasaran kalah → pindah otomatis.
- **Mode Legenda ⭐⭐⭐**: `S.storyMode` 0/1/2 (simpanan lama heroMode → 1), `S.legendCleared`, `balance.legendMode` (+12 lv, HP ×1,8, dmg ×2,2, jeda ×0,6, koin ×3), terbuka setelah 6 bos Pahlawan. Saklar peta berputar Normal → Pahlawan → Legenda.
- **Tingkatkan +1..+5** (Pandai Besi → tab ✨ Tingkatkan): `S.upgrades`, `balance.upgrade` (bahan khusus slot × tingkat, koin 10 × tingkat, Mahkota mulai +4; senjata ATK +1, pelindung HP +3 & DEF +½, aksesori krit +2% & krit dmg +5% per tingkat). Soal "sekarang X, naik Y, jadi berapa?". Nama item tampil "+n".
- Medali baru: Legenda Matematika, Ahli Tempa. Atur Angka: angka Legenda & upgrade. Simpanan v11. SW `mq-v23`.

### 2026-11-25 — Tokoh cerita digambar ulang (grafik baru selesai)
- `js/characters.js`: Kakek Bilang (botak berjanggut putih, jubah hijau, tongkat), Kiki (burung hantu bermata besar, perut bermotif), Penyihir Kusut (kulit hijau, topi ungu berbintang, tongkat sihir; lucu tidak seram), Momo (tikus tanah berhelm tambang berlampu), Kapten Kumis (kucing oranye bajak laut, penutup mata, kumis panjang), Hantu Buku (berkacamata memeluk buku), Kristal Angka & kepingannya. 32×32, ditampilkan seukuran pahlawan di cutscene.
- Semua gambar game sekarang memakai gaya baru (MQ.Pix). SW `mq-v24`.

### 2026-11-25 — Beranda bergerak & pahlawan interaktif, ujian tanpa kunci level
- `js/homescene.js` (MQ.HomeScene): latar beranda Desa Bilangan bergerak (langit bertingkat, matahari, awan berarak, bukit, rumah warna-warni berjendela, pohon, pagar, jalan tanah ke tengah, bunga bergoyang, kupu-kupu) dan Kristal Angka di tugu yang makin bercahaya sesuai kepingan. Menggantikan `Sprites.drawField` di beranda.
- Pahlawan di beranda bisa diketuk: lompat senang (frame baru `happy` ^‿^ + hati), menebas (+ bintang), atau berputar (+ not musik), dengan gelembung kata ("Ayo berhitung!", "Hore!", ...) & bunyi.
- Ikon Buku/Misi/Medali/Pandai Besi tanpa kotak cokelat (ikon + nama bertepi gelap).
- Kastil Ujian tidak lagi butuh Level 20 (tantangan lanjutan sudah ada di Pahlawan & Legenda); teks Kiki disesuaikan. SW `mq-v25` (+ homescene.js).

### 2026-11-26 — Soal cepat vs soal pikir
- `balance.think`: pengali waktu per jenis soal (tambah/kurang/bandingkan 1; hitung/urutan/bentuk 1,3; isi/panjang 1,5; puluhan 1,6; pola/ukur 2; cerita 3 untuk nanti). `Questions.make` memberi `q.time` & `q.think`.
- Pertarungan: bar serangan musuh (kedua monster) terisi `dt / q.time`; batas KILAT = 2 detik × q.time. Soal pikir (≥ 2): bar KILAT diganti tanda "🧠 Soal pikir: santai saja, yang penting teliti!", jawaban benar = serangan 🧠 TELITI! (damage ×1,5).
- Halaman Karakter & Atur Angka ikut menampilkan/mengatur angka ini. SW `mq-v26`.

### 2026-11-26 — Soal cerita & pasangan bilangan
- Jenis soal baru `cerita` (soal cerita bertokoh, wajah tokoh + gambar benda, dibacakan otomatis, petunjuk model batang) dan `pasangan` (number bond & membuat 10 dengan bingkai sepuluh). Gambar & petunjuk di `visuals.js` (story, bar, bar2, bond, tenFrame, hintBar, hintBar2, hintBond, hintTen).
- Masuk ke Hutan Tambah-Kurang (s/d 10), Danau Dua Puluh (s/d 20) dan dungeon Kapal Karam; ikut bonus senjata. Pengali waktu pasangan 1,5.
- Perbaikan: gaya `.dots` penanda titik jalur ikut mengenai titik petunjuk (sekarang `#dots`); petunjuk tidak lagi terpotong 92px; tanda soal pikir disembunyikan saat berjalan. SW `mq-v27`.

### 2026-11-26 — Peti Teka-teki
- `balance.chest`, `GEN.teka` (kind `teka`, pengali waktu 3), gambar `peti` di characters.js, petunjuk `hintSeq/hintNote/hintEqual`. Battle: `maybeChest`, `chestAnswer`, `showQuestion` (dipisah dari nextQuestion); musuh tidak berjalan selama peti.
- Membacakan soal berhenti saat anak menjawab (musuh tidak tertahan oleh suara). SW `mq-v28`.

### 2026-11-26 — Soal panjang lebih adil, tingkat di peta, ujian Pahlawan, pingsan + pelajaran
- Soal panjang: kecepatan musuh tetap normal, damage musuh dibagi pengali waktu (`think.soft` 1, `think.slow` 0). Soal cerita tidak dibacakan otomatis (`think.storySpeak` 0).
- Peta: tombol tingkat jadi dropdown (Normal/Pahlawan/Legenda, gembok + syarat). `State.modeOpen/modeList/storyMode/unlockedIn`: tiap tingkat area terbuka berurutan dari awal. Legenda terbuka setelah lulus Ujian Pahlawan (dicatat 'kastil' di heroCleared).
- Ujian Pahlawan/Legenda: `B.examAtk`, musuh menyerang; lulus → `storyExamPass` (hadiah, buka Legenda), tidak mengubah kelas.
- Pingsan: `js/learn.js` (MQ.Learn) — 14 materi bergambar + latihan tanpa waktu; `balance.knockout` (lockMin 5, mustLearn 1, practice 3); simpanan `rest`; `Learn.gate()` di awal `Battle.start`; spanduk hitung mundur di beranda; ikon 🎓 Pelajaran. Atur Angka: grup Pingsan & Peti.
- SW `mq-v29` (+ learn.js).

### 2026-11-26 — Peta digambar ulang
- `map.js`: medan digambar di ukuran asli 160×560 (diperbesar CSS pixelated) dengan gradasi & batas berbintik; detail per wilayah (desa & pagar padang, pohon berlapis + jamur di hutan, bukit berbayang + batu bentuk + tebing gua, danau berlapis + pulau + teratai + kapal karam, tebing berlapis + kaktus + penggaris raksasa di lembah, malam + bulan + menara batu + perpustakaan, gunung berapi + kastil besar). Jalan tanah bertepi (abu-abu putus-putus bila terkunci).
- Lapisan animasi ~15 fps (hanya saat Peta tampil): kilau air, kunang-kunang, bintang berkelip, bendera berkibar, lava, asap cerobong, kupu-kupu, awan berbayang.
- Tombol tempat memakai potret bos piksel (siluet bila terkunci); nama tempat diberi ikon. SW `mq-v30`.

### 2026-11-26 — Peta: Menara senja & suasana tingkat
- Wilayah Menara Seratus jadi dataran batu ungu saat senja (ubin batu, rumput ungu, kristal, lentera berkedip), bukan langit malam yang janggal di bawah gunung berapi.
- `drawMood`: Pahlawan = senja merah (warna multiply hangat, tepi gelap kemerahan, bara api naik, awan asap, bingkai merah menyala); Legenda = badai ungu gelap (kabut, hujan miring, kilat tiap ±6 detik, bingkai ungu berdenyut). SW `mq-v31`.

### 2026-11-26 — Tablet penuh layar
- `index.html`: skrip kecil di `<head>` mengatur meta viewport di tablet (sisi pendek layar ≥ 600px): tegak `width=480` (browser memperbesar seluruh game sampai penuh lebar), mendatar lebar dihitung supaya tinggi terlihat ±700px. HP tidak berubah. SW `mq-v32`.

### 2026-11-26 — Kurva level baru & musik per suasana
- Hasil main orang tua (tanpa poin status & item): selesai Menara di Lv 12, damage bos 5–8, cukup menantang tapi bisa lebih. Target baru: Normal Lv 1–15, Pahlawan 16–30, Legenda 31–40.
- `balance.js`: XP monster 5 + 3 × level, potongan XP mulai 2 level di atas monster; HP monster 12 + 3,5 × level; damage 2 + 0,55 × level. `heroMode.lv [16,30]`, `legendMode.lv [31,40]` (dipetakan dari level Normal lewat `MQ.Calc.storyLv`, ganti `lvAdd`); Pahlawan HP/damage ×1,15 jeda ×0,8, Legenda HP ×1,3 damage ×1,4 jeda ×0,65. Dungeon ⭐⭐ +7, ⭐⭐⭐ +16.
- `data.js`: level area Normal dipadatkan (Padang 1–3 … Menara 11–14, Kastil 14), dungeon (Gua 5–8, Kapal 7–10, Perpustakaan 10–13). Simulasi sekali jalan: Normal selesai ±Lv 16, Pahlawan ±28, Legenda ±40.
- Musik: lagu `map` (mars D mayor) di layar Peta; lagu cutscene `csCalm`, `csVillain`, `csSad`, `csWin`. `cutscene.js sceneMusic` memilih musik bawaan adegan; langkah cerita bisa mengganti dengan `music` (prolog: tenang → Penyihir → sedih → semangat; Menara: menang → Penyihir → semangat; Kastil: Penyihir → bos; ending: Penyihir → menang). Setelah adegan selesai musik kembali ke layar asal. SW `mq-v33`.

### 2026-11-26 — Upgrade +10, layar Kelas, tarung di iPad
- Upgrade sampai +10 (`balance.upgrade`: tabel biaya per tingkat `coins/mats/crowns`, total ke +10 = 55 bahan khusus, 1055 koin, 11 Mahkota; +6..+10 efek ×2 lewat `strongFrom/strongMul`, `State.upSteps`). Pandai Besi menampilkan efek tiap tingkat (🔥 untuk +6..+10). Medali baru "Tempa Legenda" (+10). Simpanan: batas tingkat 10.
- 🎓 Pelajaran → **Kelas**: ruang kelas (papan tulis berisi materi/latihan, sprite baru `kakekTunjuk` di characters.js, pahlawan + 4 monster dari Buku Monster duduk di bangku, sorak saat benar).
- iPad: viewport tegak = lebar yang membuat tinggi ±812px + `html.tablet` (kolom game penuh lebar), arena tarung jadi setinggi di HP. Skala adegan tarung (scene.js) dihitung dari tinggi arena dikurangi papan nama, dalam piksel layar asli → tokoh lebih besar & tidak tertutup. Papan nama monster ringkas (bar HP & bar serangan berdampingan). Layar rasio ≥ 0,6: soal & tombol jawaban dirapatkan. SW `mq-v34`.

### 2026-11-26 — Dungeon bergambar & angka Tas
- `js/dungeonart.js` (baru): pemandangan luar tiap dungeon & lorong dalam, kanvas 160×96 piksel, animasi ±12 fps hanya saat halaman Dungeon tampil.
- `js/dungeon.js` ditulis ulang: kartu bergambar → halaman dungeon (penghuni, pilih tingkat, isi peti, tombol Masuk). Catatan "HP tidak pulih" pindah ke tombol ⓘ (Aturan Dungeon).
- Tas: angka jumlah barang jadi lencana gelap berangka putih (sebelumnya teks gelap + bayangan gelap di skin Kenney → terlihat berbayang). SW `mq-v35` (+ dungeonart.js).

### 2026-11-26 — Ikon item gaya baru
- `js/itemart.js` (baru): 27 ikon item 24×24 piksel berbayang + garis tepi + kilau (bahan, ramuan, koin, 7 senjata, 4 pelindung, 5 aksesori), digambar dengan MQ.Pix.grid. `UI.itemImg` memakai gambar baru bila ada (cadangan: ikon lama sprites.js); koin di Pandai Besi & tombol ramuan di pertarungan juga. Ikon senjata yang dipegang pahlawan (hero.js) belum diubah. SW `mq-v36` (+ itemart.js).

### 2026-11-26 — Animasi tarung dipoles
- `scene.js`: serangan pahlawan = ancang-ancang → menerjang ke monster (garis kecepatan, jejak tebasan senjata) → MENGENAI → kembali. Saat kena: monster berkedip putih, terpental & tergencet, percikan, bintang benturan, tebasan melengkung (kritikal: dua tebasan + kilat layar), petir biru untuk KILAT, jeda sesaat (hit-stop) & layar bergetar.
- Monster: napas pegas, muncul melompat + debu mendarat; saat bar serangan > 75% bersiap (mundur, gemetar, kedip merah, tanda !); menyerang = menunduk → melompat menerjang → kembali. Pahlawan terluka tepat saat terjangan kena (mundur, kedip merah, layar bergetar, percikan merah).
- Monster kalah: berkedip putih & menggembung lalu pecah jadi bintang + cincin cahaya; pahlawan melompat senang (frame happy). Pahlawan bernapas saat diam.
- battle.js: `Scene.slash(crit, slot, fast)` (efek kena diatur scene), `Scene.charge(slot, k)` dari bar serangan. SW `mq-v37`.

### 2026-11-26 — Momen hadiah meriah & judul pita
- `UI.overlay` mendukung perayaan: `fx` ('medal' | 'level' | 'chest'), `sub` (label kecil), `chips` (hadiah bergambar, muncul satu per satu), konfeti. Medali: cakram emas berpita berputar masuk + sinar; Naik Level: pahlawan melompat, angka level naik; Peti Harta dungeon: peti bergetar lalu terbuka (sprite baru `petiBuka`).
- Koin dari monster & Peti Teka-teki melompat keluar lalu terbang ke pojok kanan atas (`Scene.coins`).
- Perbaikan: judul panjang di pita merah (skin Kenney) keluar dari pita → judul panjang satu baris dengan huruf lebih kecil; medali sekarang berjudul nama medalinya + label "MEDALI BARU". SW `mq-v38`.

### 2026-11-26 — Dunia tarung penuh layar
- Arena pertarungan menutupi seluruh layar; HUD, papan nama monster, kotak soal & jawaban melayang di atasnya. `scene.js resize` mengukur ruang kosong antara HUD dan kotak soal (`--freeTop/--freeBot` di #arena), tanah tepat di atas kotak soal, skala tokoh sebesar mungkin (tinggi ruang & lebar ±92 piksel dunia). Kotak soal berubah tinggi → tanah & tokoh naik-turun perlahan (`refit`, ResizeObserver).
- Kamera memusatkan pahlawan & monster saat bertarung. HUD & tombol jawaban sedikit lebih ringkas; jalur titik pindah ke bawah papan nama; koin terbang ke pojok kanan atas ruang dunia. SW `mq-v39`.

### 2026-11-26 — Tata letak tarung berdampingan
- Atas: HUD pahlawan (kiri, ringkas: ◀, nama tempat, Lv, HP, ramuan, XP) | papan nama musuh (kanan). Bawah: `#qa` = kotak soal (kiri, huruf lebih kecil, tombol 🔊 di bawah soal) | pilihan jawaban 2×2 (kanan). Ruang dunia di tengah jauh lebih tinggi.
- scene.js: ruang dunia diukur dari HUD/papan nama sampai `#qa`; skala tokoh dibatasi lebar ±76 piksel dunia (sebelumnya 92) → tokoh lebih besar (HP ±4,5×, iPad sampai 7×); monster kedua lebih dekat (+12). Batas minimal lebar kanvas 90 dihapus (membuat gambar terpotong). SW `mq-v40`.

### 2026-11-26 — Papan nama musuh di atas monster
- `#mTop` (sasaran) & `#mTop2` (monster lain) melayang tepat di atas kepala monsternya: `Scene.placeTags()` tiap frame, jangkar tetap dari ukuran asli sprite (tidak ikut bergoyang/menerjang), dibatasi di dalam layar. Gaya: kotak gelap tembus pandang + ekor penunjuk; sasaran berbingkai kuning saat dua monster.
- HUD pahlawan tetap di kiri atas. Ruang dunia mulai tepat di bawah HUD (cadangan ±56px untuk papan nama di atas monster). SW `mq-v41`.

### 2026-11-26 — HUD lebar lagi & langit lebih kaya
- HUD pahlawan kembali selebar layar (tombol "◀ Peta", nama tempat, Lv).
- `js/skyart.js` (baru): lapisan langit/atas per tempat (`back` di belakang bukit, `over` di depan lapisan tengah), digambar mulai baris dunia teratas yang terlihat (`H.ST`, di bawah HUD). Padang: awan berlapis, kawanan burung, balon udara. Hutan: kanopi daun + sulur, daun berguguran. Bukit: gunung besar bersalju, awan berbentuk lingkaran/segitiga/persegi, elang. Danau: pelangi, camar putih. Lembah: bukit karang (mesa), elang, debu angin. Menara: bintang berkelip + bintang jatuh, bulan besar berkawah, lentera kertas naik. Kastil: awan badai + kilat + kelelawar. Arena: tali bendera warna-warni. Gua Pola: langit-langit, stalaktit menetes, kristal atap. Kapal Karam: kawanan ikan, ubur-ubur, gelembung. Perpustakaan: lampu gantung bergoyang, halaman melayang.
- Matahari/bulan bawaan digeser ke bawah HUD; bulan sabit lama Menara dihapus. SW `mq-v42` (+ skyart.js).

### 2026-11-26 — Cutscene sinematik, ikon menu 24×24, logo pahlawan tetap
- Cutscene: latar memakai mesin latar pertarungan (`Scene.renderBg` meminjam scene.js + backgrounds.js + skyart.js) → bergerak & detail, kamera bergeser pelan; latar baru `desa` & `malam` (rumah beratap warna-warni, jendela menyala, asap cerobong). Bar hitam atas, bayangan tepi, latar muncul dari gelap saat berganti. Tokoh: ukuran ikut skala layar (HP 3×, iPad 5×), bernapas, melompat kecil saat bicara, yang tidak bicara diredupkan, bayangan. Kotak bicara muncul dari bawah, papan nama kuning melayang, potret berlatar; narator miring di tengah. iPad: cutscene penuh lebar (`html.tablet`).
- Ikon menu 24×24 baru di itemart.js (`ui_*`): logo pahlawan tetap = helm kesatria (kiri atas beranda & bilah bawah "Karakter", tidak ikut penampilan), Tas, Beranda, Dungeon, Toko, Buku, Misi, Medali, Pandai Besi, Kelas, Musik/Bisu, Orang Tua. Dipasang lewat `img[data-ui]`. SW `mq-v44`.

### 2026-11-26 — Filter kategori item
- `UI.filterBar` (screens.js): bilah tombol Semua / Senjata / Pelindung / Aksesori / Ramuan / Bahan (ikon item), hanya kategori yang ada; pilihan diingat per layar. Dipakai di Tas, Toko, Pandai Besi (Buat & Tingkatkan terpisah). Catatan Tingkatkan sekarang "+10". SW `mq-v45`.

### 2026-11-26 — Tombol Petualangan & halaman Karakter baru
- Beranda: tombol "AYO BERTUALANG!" merah menyala (kilau menyapu, memantul, panah bergerak) dengan potret bos tujuan berikutnya + "Lanjut: <area> ⭐" (`MQ.WorldMap.nextGoal()`).
- Karakter ala RPG: kartu pahlawan (sinar berputar, pahlawan bernapas) dengan slot perlengkapan di sekelilingnya (senjata kiri bawah, pelindung kanan bawah, aksesori kanan atas; tingkat +N; slot kosong = ikon pudar), nama + lencana Lv + tombol Ubah + XP. Spanduk poin tersisa, tiga lencana besar ❤️ HP / ⚔️ Serangan / 🛡️ Pertahanan dengan tombol + bulat. Tab Status (kritikal, KILAT, TELITI, bonus koin/XP, poin dibagi) / Kemampuan (bar berwarna, yang perlu dilatih di atas) / Catatan (kelas, ujian, area, monster, kombo, ketepatan). SW `mq-v46`.

### 2026-11-26 — Materi Kelas 1 disamakan dengan buku sekolah (8 bab) + strategi ala Singapura
- Buku acuan: *Matematika 1 SD/MI Kelas I* (Kurikulum Merdeka, Fase A), 8 bab. Area: Padang = Bab 1, Hutan = Bab 2–3, Bukit = Bab 4, Danau Dua Puluh = Bab 5–6, Lembah = Bab 7, **Menara Seratus → Menara Data** = Bab 8 (bilangan sampai 100 dipindah ke Kelas 2). Perpustakaan Tua: bilangan sampai 20 & diagram. Tetap 6 kepingan, cerita hanya disesuaikan di Menara/Perpustakaan.
- Jenis soal baru (questions.js `GEN`, gambar di visuals.js): `posisi` (bilangan urutan dari bendera), `berulang` (2+2+2, kelompok titik), `keluarga` (hubungan + dan −, number bond), `kelompok` (mana yang beda / hitung satu bentuk), `susun` (bangun dibagi jadi segitiga/persegi kecil, 2 potong jadi bangun apa), `belasan` (dua bingkai sepuluh, 1 puluhan + satuan, 14 = 10 dan ?, nilai angka 1), `dobel` (dobel & hampir dobel), `data` (diagram gambar buah: berapa, paling banyak/sedikit, selisih), `turus` (membaca turus & tabel turus). Tambah/kurang kadang dengan 0; tambah yang melewati 10 memakai petunjuk "buat 10" (dua bingkai). `puluhan` mengikuti batas area (sampai 20).
- Pengali waktu baru di balance.think.time; bonus senjata diperluas; materi Kelas untuk semua jenis baru + kartu "buat 10" & nol; urutan materi mengikuti bab buku. Diuji 300 soal/jenis tanpa error & jawaban selalu ada di pilihan. SW `mq-v47`.

### 2026-11-26 — Target harian, Kalender Stempel, batas waktu orang tua
- `js/daily.js` (baru, MQ.Daily): target harian = jawab benar `settings.goal` soal (bawaan 20) → stempel (`S.stamps`), +10 koin, perayaan "Tugas hari ini selesai, sampai besok!" di beranda/peta (bukan di tengah pertarungan; di pertarungan cukup tulisan melayang). Hitungan per minggu Senin–Minggu: 5 stempel = hadiah mingguan 30 koin + Ramuan (`S.weekClaims`); tidak ada rentetan beruntun yang hangus.
- Beranda: tombol "Hari Ini" (ikon kalender) dengan lencana kemajuan 12/20 → ✔. Layar Kalender: Kiki + bar target, 7 hari minggu ini dengan stempel, kalender bulan ini.
- Orang Tua → ⏰ Waktu Belajar: target harian (10–40 soal), batas main per hari (tanpa batas / 15–90 menit), jam tidur (19.00–22.00 sampai 06.00), tombol +15 menit untuk hari ini. Habis/jam tidur → pertarungan baru tidak bisa dimulai (Kelas tetap boleh); peringatan kecil (toast) saat sisa 2 menit / habis ketika sedang bertarung.
- Ikon baru ui_cal & ui_stamp. Simpanan: settings.goal/limit/bed, stamps, weekClaims, dayParty, extra (tambahan, tanpa naik versi).
- **Perbaikan:** sw.js sempat kosong di mq-v47 (skrip edit membuka file untuk ditulis sebelum membaca) → dipulihkan dari git. SW `mq-v48` (+ daily.js).

### 2026-11-26 — Kiki teman yang tumbuh
- `js/kiki.js` (baru, MQ.Kiki) + layar `scr-kiki`: sekali sehari **Latihan Kiki** 5 soal tanpa waktu, dipilih dari 3 kemampuan terlemah + 2 yang paling lama tidak dilatih (pengulangan berjarak, `S.kiki.seen`). Benar = buah beri terbang ke Kiki & Kiki mengunyah; salah = petunjuk, coba lagi. Selesai = +1 hari (`S.kiki.days`). Jawaban ikut dihitung untuk target harian.
- 5 tahap (characters.js `kiki1..kiki5`): Kecil (0) → Pelajar/syal (2 hari, 20 koin) → Penjelajah/topi & ransel (5, 30 koin + Ramuan) → Bijak/kacamata, buku & toga (9, 40 koin + Mahkota) → Agung/mahkota & bintang (14, 60 koin + Mahkota). Naik tahap = jendela perayaan (fx level dengan gambar Kiki).
- Sapaan pribadi: nama anak, waktu (pagi/siang/sore/malam), jumlah benar kemarin atau jenis soal yang masih sulit.
- Kiki bertengger di samping pahlawan di beranda (tanda 🍓 bila belum diberi makan hari ini; ketuk → layar Kiki) dan terbang di atas kepala pahlawan saat bertarung. SW `mq-v49` (+ kiki.js).

### 2026-11-26 — Bangun desa, koleksi teman, Toko Fashion, uang saku orang tua
- **Bangun Desa** (`js/village.js`, layar `scr-build`, papan "Bangun Desa" di beranda): 1 🧱 bata tiap stempel harian & tiap Latihan Teman (simpanan lama: bata awal = jumlah stempel + hari Kiki). 10 bangunan berurutan, total 30 bata: Taman Bunga, Lampu Jalan, Pohon Apel, Kincir Angin, Air Mancur, Rumah Warga Baru, Menara Jam, Lampion Pesta, Patung Pahlawan, Pelangi Abadi — langsung tergambar di latar beranda (homescene.js → `drawBack/drawFront`).
- **Koleksi teman** (`js/kiki.js` digeneralisasi, `S.pets`, simpanan lama `S.kiki` dipindah): Kiki + 7 teman (Jamu, Kelip, Bubu, Batu, Capit, Kerti dari monster; Si Api setelah lulus Kelas 1). Syarat telur: kalahkan monster sejenis 10×. Adopsi telur baru hanya bila semua teman sudah dewasa (selalu ada yang dirawat, tanpa undian). 5 tahap: telur → bayi → kecil (+syal) → remaja (+topi) → agung (+mahkota), dibuat otomatis dari gambar monster. Hanya teman aktif yang ikut bertualang & tumbuh; ketuk di Koleksi Teman untuk mengganti.
- **Toko Fashion** (tab di Toko): kostum kepala Topi Koboi / Bando Kelinci / Topi Koki (500), Helm Ksatria / Helm Astronot (1000), Mahkota Pelangi (1500); pakaian Jubah Pahlawan (1000) & Zirah Ksatria (1500). Hanya tampilan (bukan pay-to-win), bayar dengan soal sisa koin, langsung dipakai; bisa diganti di ✏️ Ubah. Simpanan `S.outfits`.
- **Uang saku** (Orang Tua → Waktu Belajar): orang tua memberi 500 koin dalam game, paling sering seminggu sekali (jumlah tetap supaya tidak jadi cheat); anak melihat "Uang Saku dari Ayah/Bunda!" saat kembali ke beranda. SW `mq-v50` (+ village.js).

### 2026-11-26 — Beranda lebih simetris
- Pahlawan digeser 16px agar badannya tepat di tengah (gambar 32 piksel berpusat di kolom 13); logo MATH QUEST sedikit lebih ke bawah; ikon samping maks 4 per sisi: kiri Hari Ini/Misi/Medali/Pandai Besi, kanan Buku/Kelas. SW `mq-v51`.

### 2026-11-26 — Istirahat pingsan 2 menit
- `knockout.lockMin` 5 → 2 menit (tetap wajib menyelesaikan pelajaran tentang soal yang salah). Spanduk istirahat di beranda dipindah ke atas papan Bangun Desa (sebelumnya bertumpuk). SW `mq-v52`.

### 2026-11-26 — Perbaikan tab Tingkatkan & jalur titik
- Pandai Besi → Tingkatkan tidak bisa dibuka: tab Toko (baru) memakai kelas `.smithTabs` juga & ada lebih dulu di halaman, sehingga `querySelector('.smithTabs')` memasang tombol ke Toko. Sekarang `#scr-smith .smithTabs`.
- Jalur titik (urutan musuh) tertutup HUD saat baris KOMBO muncul: baris kecil HUD selalu setinggi 16px + `refitTop()` (ResizeObserver HUD) memperbarui `--freeTop`. SW `mq-v53`.

### 2026-11-26 — Teks pertarungan, Power, keseimbangan KILAT
- Teks melayang pertarungan: kotak gelap membulat (lebih terbaca), bertumpuk per sisi tanpa saling tindih (slot baris), posisi dijaga di dalam layar (teks panjang seperti "+1 Sayap Kelelawar" tidak keluar ke kanan).
- Saat berjalan ke titik/ruang berikutnya kotak soal kosong (tanpa tulisan "Masuk ruang 2..."), muncul saat bertemu monster.
- ⚡ **Power** (`State.itemPower`, `State.heroPower`, bobot di `balance.power`): angka di Tas (lencana + tombol "Urut: Jenis / Power"), detail item, Toko, Pandai Besi (Buat & Tingkatkan, termasuk +N), dan Karakter (Power pahlawan). Hanya angka pembanding.
- KILAT per tingkat `combat.fastCritBy` [2, 1,5, 1,2] detik (Normal/⭐, Pahlawan/⭐⭐, Legenda/⭐⭐⭐); damage kritikal dibatasi `combat.critMulMax` ×2,5; HP musuh Legenda ×1,3 → ×1,5. SW `mq-v54`.

### 2026-11-26 — Info Peta (i), medali baru, kartu dungeon ringkas
- Peta: keterangan tingkat Normal/Pahlawan/Legenda tidak lagi muncul otomatis saat berganti tingkat; ada tombol (i) di sebelah judul Peta (teks diperbarui: KILAT 1,5/1,2 detik, perlengkapan +6..+10).
- Medali: 16 baru (Ahli Diagram, Pembaca Cerita, Level 30/40, Kekuatan 1000, Rajin Belajar 7 & Juara Rajin 30 stempel, Sahabat Teman, Kiki Agung, Kolektor Teman, Sahabat Semua Makhluk, Arsitek Cilik, Desa Impian, Gaya Keren, Bintang Mode, Murid Teladan); "Ahli Puluhan" → "Ahli Bilangan 11–20". Daftar: belum selesai di atas (yang hampir selesai paling atas), yang sudah selesai di bawah. `S.lessonsDone` dihitung saat pelajaran Kelas selesai.
- Kartu dungeon: info di bawah gambar 2 baris (cerita + materi/ruang/level, dipotong rapi); bahan khusus pindah ke tombol (i) di sebelah nama dungeon. SW `mq-v55`.

### 2026-11-26 — Misi harian baru & Tukar Bintang
- Misi harian (`quests.js` ditulis ulang): 3 misi = 1 misi **belajar** (Latihan Teman / 1 pelajaran Kelas / target harian) + 2 petualangan (monster, soal jenis tertentu, bos, kombo, KILAT, Peti Teka-teki, dungeon). Pelacak baru dari kiki.js (`pet`), learn.js (`learn`), daily.js (`goal`), battle.js (`kilat`, `chest`).
- Hadiah: tiap misi koin + ⭐ **Bintang Misi** (`S.starTokens`); ketiga misi diambil → **Peti Bonus** (+2 ⭐, bahan khusus bergiliran, 20 koin).
- **Tukar Bintang** (di layar Misi, tanpa undian): Fragmen Bintang 3⭐ (10 + 2 Mahkota + 100 koin = **Pedang Bintang** di Pandai Besi: Serangan +9, ekstra +2 di semua soal, krit +15%, damage krit +50%), Ramuan 2⭐, Mahkota Kecil 4⭐, bahan khusus 3⭐, kostum eksklusif **Mahkota Bintang** 20⭐, telur teman spesial **Kristalin** 30⭐ (`S.starBuys`). Ikon baru fragmenBintang & pedangBintang. Medali "semua teman" jadi 9.
- Tes memakai server terpisah `math-quest-test` (port 8126, simpanan terpisah) supaya tidak mengganggu simpanan yang sedang dimainkan di port 8125. SW `mq-v56`.

### 2026-11-26 — Tombol jeda, kotak soal saat berjalan, harga ramuan
- Saat berjalan ke titik/ruang berikutnya seluruh kotak soal disembunyikan (bukan hanya isinya).
- ⏸ Tombol jeda di HUD pertarungan: membuka jendela "Jeda" (waktu musuh & KILAT berhenti karena jendela pesan terbuka), soal & jawaban diburamkan (`#scr-battle.paused #qa`).
- Ramuan Penyembuh 5 → 15 koin (anak membeli banyak & minum tiap hampir kalah). SW `mq-v57`.

### 2026-11-26 — Batas ramuan & Tukar Bintang di Toko
- Ramuan Penyembuh 10 koin, paling banyak 5× per pertarungan (`combat.potionLimit`); tombol ramuan menunjukkan "×punya · sisa/5", habis = tombol mati + pesan.
- Tukar Bintang pindah ke Toko (tab ⭐ Bintang; `MQ.Quests.renderStars`, `MQ.Shop.openTab`); layar Misi menampilkan jumlah ⭐ + tautan "Tukar di Toko". SW `mq-v58`.

### 2026-11-27 — Pertahanan monster & poin Pertahanan
- 1 poin Pertahanan = −1 damage (dulu 2 poin). Monster batu: `tahan` 0,7 (damage diterima), `hpMul` 0,85, power 1,5; teks "🛡️ Keras!". SW `mq-v59`.

### 2026-11-27 — Fondasi Kelas 2 (tahap 1)
- Soal Kelas 2 Bab 1 (Bilangan sampai 1.000): `ratusan`, `nilai` (nilai tempat), `lompat` (loncat 2/5/10/100). `urutan` & `banding` sampai 1.000. Bisa dicoba di Arena Latihan, tombol **1.000** (mode `seribu`).
- `S.kelas` (dunia kelas yang dimainkan, save v12). `Data.fieldsKelas2` (9 peta, peta 1 berisi, sisanya `soon`), `Data.byKelas` + `Data.useKelas(k)` belum dipanggil: menunggu peta Kelas 2 (tahap 3). SW `mq-v60`.

### 2026-11-27 — Menu Kelas per kelas & bab (tahap 2)
- Kelas: pilih Kelas 1–6 → Bab → materi (`KELAS` di learn.js, menggantikan `ORDER`). Batas angka latihan per bab (`maxOf`). Pelajaran wajib setelah pingsan tampil paling atas. Pelajaran baru Kelas 2: Ratusan, Nilai Tempat, Loncat 10 & 100. SW `mq-v61`.

### 2026-11-27 — Peta Kelas 2 (tahap 3, bagian 1)
- Tombol **🎒 Kelas 1/2** di Peta (terbuka setelah lulus Ujian Kelas 1 atau Lv 16). `S.kelas` memilih dunia: `MQ.Data.useKelas` (hanya peta; dungeon tetap Kelas 1), `POS2`/`BANDS2`/`drawTerrain2` di map.js (9 wilayah warna + hiasan sederhana).
- Kelas 2 sementara hanya tingkat Normal (`State.storyMode` = 0). Padang Seribu bisa dimainkan (monster Kelas 1 sementara, Lv 16–17), peta 2–9 🚧. `Data.allFields()` untuk syarat dungeon. SW `mq-v63`.

### 2026-11-27 — Intip peta kelas atas
- Tombol 🎒 Kelas di Peta jadi menu Kelas 1–6 (`#kelasMenu`). Kelas atas bisa diintip, dan saat tempat diketuk muncul pesan "lulus Kelas N dulu". Syarat Lv 16 dihapus: mulai kelas berikutnya harus lulus kelas sebelumnya (`S.grade`). SW `mq-v64`.

### 2026-11-27 — Tingkat Normal/Pahlawan/Legenda per kelas
- `modeOpen` mengikuti kelas aktif (`S.grade > S.kelas`, ujian `State.examId()`). `Calc.modeCfg(m, kelas)`: Kelas 2 Pahlawan Lv 31–45, Legenda 46–55 (`kelasLv`). Kelas 1 tidak berubah (tetap heroMode/legendMode.lv).
- Lulus ujian Normal kelas K → `S.grade = K+1`. Istana Ujian Kelas 2 (`k2kastil`, masih `soon`). SW `mq-v65`.

### 2026-11-27 — Kelas 2 Peta 2: Penjumlahan Bersusun
- Soal `bersusun` (2 angka + 2 angka sampai 99, ±40% menyimpan; gambar bersusun `.susun`; pengecoh "lupa menyimpan") dan `hitungCepat` (tambah puluhan, +9 = +10−1, genapkan puluhan). Peta 2 dibuka (monster sementara: jamur). Materi Kelas 2 Bab 2. SW `mq-v66`.

### 2026-11-27 — Kelas 2 Peta 3: Pengurangan Bersusun
- Soal `kurangSusun` (2 angka, ±45% meminjam, pengecoh "lupa meminjam") dan `kurangCepat` (kurang puluhan, −9 = −10+1, cek dengan penjumlahan). Peta 3 dibuka (monster sementara). Materi Kelas 2 Bab 3. GDD: monster tiap kelas minimal setengahnya baru. SW `mq-v67`.

### 2026-11-27 — Kelas 2 Peta 4: Ukur & Data
- Soal `cm` (penggaris 1 kotak = 1 cm, 1 m = 100 cm, selisih panjang, banding m/cm) dan `air` (1 L = 10 dL, L+dL → dL, jumlah/sisa dL, banding L/dL), plus `data` & `turus` (tabel & grafik). Peta 4 dibuka (monster sementara). Materi Kelas 2 Bab 4. SW `mq-v68`.

### 2026-11-27 — Kelas 2 Peta 5: Waktu & Uang
- Gambar jam `V().clock(h, m)` (visuals.js). Soal `jam` (tepat, setengah, kelipatan 5 menit), `durasi` (lama jam, 1 jam = 60 menit, waktu sesudah), `uang` (jumlah rupiah, kembalian, menukar uang). Pilihan berbentuk teks lewat `textQ`. Peta 5 dibuka (monster sementara). Materi Kelas 2 Bab 5. SW `mq-v69`.

### 2026-11-27 — Kelas 2 Peta 6: Perkalian 1
- Soal `kaliArti` (gambar kelompok, penjumlahan berulang → perkalian), `kaliTabel` (tabel pilihan lewat `spec.tabel`; Peta 6: 2, 5, 3, 4; kadang urutan ditukar), `kaliCerita`. Peta 6 dibuka (monster sementara). Materi Kelas 2 Bab 6. Animasi peta mengikuti dunia yang digambar (`POS === POS2`). SW `mq-v70`.

### 2026-11-27 — Kelas 2 Peta 7: Perkalian 2
- `kaliTabel` dengan tabel 6, 7, 8, 9, 1 (tanpa `spec.tabel` = semua 1–9). Soal baru `kaliPola` (tambah satu kelompok, urutan ditukar, cari bilangan yang hilang). Pelajaran "Tabel Perkalian" (+ trik kali 9) & "Pola Perkalian". Peta 7 dibuka (monster sementara). SW `mq-v71`.

### 2026-11-27 — Kelas 2 Peta 8: Bangun
- Soal `segi` (sisi & titik sudut segitiga/persegi/persegi panjang, nama bangun dari gambar, ciri persegi) dan `kotak` (kubus & balok: 6 sisi, 12 rusuk, 8 titik sudut, bentuk sisinya). Peta 8 dibuka (monster sementara: monster batu). Materi Kelas 2 Bab 8. SW `mq-v72`.

### 2026-11-27 — Kelas 2 Peta 9 + Istana Ujian
- Soal `ribuan` (nilai tempat 4 angka, loncat 100/1.000, nilai angka, membandingkan) dan `pecahan` (gambar `V().frac(n, k)`; 1/2, 1/3, 1/4, 1/8 dst. tanpa pilihan senilai; setengah/seperempat dari). Peta 9 dibuka. Materi Kelas 2 Bab 9.
- **Istana Ujian Kelas 2 dibuka**: 18 soal (2 per peta), lulus ≥ 14. Teks ujian di peta menghitung jumlah soal otomatis. `examBest` hanya untuk Ujian Kelas 1. SW `mq-v73`.

### 2026-11-27 — Monster baru Kelas 2
- 3 jenis tubuh baru di monsters.js: `robot` (layar wajah, antena; hiasan angka/penggaris/jam/batu), `snail` (rumah spiral; madu/tanda ×), `cloud` (hujan/petir/salju). 15 monster baru: Robot Angka, Raja Robot, Robot Meteran, Robot Jam, Robot Batu, Raja Robot Emas, Siput Bersusun, Siput Madu, Siput Kali, Raja Siput, Awan Hujan, Raja Awan, Awan Petir, Raja Petir, Awan Salju.
- 15 dari 28 slot monster Kelas 2 diisi monster baru. Robot keras (`tahan` 0,85; Robot Batu 0,7 seperti batu), siput lambat tapi kuat, awan cepat tapi lemah. Buku Monster memuat monster semua kelas (`Data.allFields()`). SW `mq-v74`.

### 2026-11-27 — 4 dungeon Kelas 2
- `Data.dungeonsKelas2`: Pabrik Angka 🏭 (peta 1–3, Lv 19–22), Menara Jam 🕰️ (peta 4–5, Lv 22–25), Gua Petir ⚡ (peta 6–7, Lv 26–28), Istana Salju ❄️ (peta 8–9, Lv 29–31). Monster kunci & bos dari monster baru Kelas 2. Hadiah: bahan khusus yang sama dengan Kelas 1 (kristal/mutiara/tinta).
- Menu Dungeon mengikuti kelas aktif (`useKelas` menukar `Data.dungeons`; `Data.allDungeons()` untuk Buku Monster & Toko). Gambar luar baru `k2Out` di dungeonart.js (pabrik berasap & roda gigi, menara jam berdetak, gua petir, istana es bersalju; monster kunci mengintip dari pintu). Lorong dalam & suasana pertarungan memakai tema yang mirip. SW `mq-v75`.

### 2026-11-27 — Equipment, bahan, item & fashion Kelas 2
- Bahan baru: Baut Robot, Cangkang Siput, Tetes Embun (dari monster Kelas 2), plus bahan khusus dungeon Roda Gigi Emas (senjata), Pasir Waktu (pelindung), Kristal Petir (aksesori), dan Es Abadi (terkuat). Hadiah dungeon Kelas 2 memakai bahan ini.
- Toko: Pedang Besi (🪙150) & Perisai Besi (🪙180). Pandai Besi: Pedang Robot, Tombak Kali, Pedang Petir, Pedang Salju, Perisai Cangkang, Perisai Waktu, Perisai Es, Kalung Embun, Jam Saku Ajaib, Mahkota Salju. Dasar ≈ equipment Kelas 1 +10. Tingkatkan memakai `upMat` (bahan khusus Kelas 2). Ikon baru di itemart.js (+ `recol`).
- Fashion: Topi Salju (800), Helm Robot (1500), Mahkota Petir (2000). Barang `kelas: 2` (Toko, Pandai Besi, Fashion) baru muncul setelah lulus Kelas 1 (`S.grade`). SW `mq-v76`.

### 2026-11-27 — Mulai langsung di Kelas 2
- Orang Tua → **🎒 Mulai langsung di Kelas 2**: level naik ke awal Kelas 2 (Lv 16, `kelasLv[2]`), poin status level yang dilompati diberikan, Pedang Besi & Perisai Besi gratis dan langsung dipakai, `S.grade` = 2, `S.kelas` = 2. Kelas 1 tetap bisa dimainkan. Hanya lewat menu Orang Tua (gerbang soal), supaya anak tidak melompat sendiri. SW `mq-v77`.

### 2026-11-27 — Telur teman dari Makanan Teman
- Kiki tidak berubah: tumbuh dari Latihan Teman harian (Latihan selalu membesarkan Kiki, siapa pun teman yang ikut bertualang).
- Teman lain: telur menetas & tumbuh dari item **Makanan Teman** (+1 dari Peti Bonus Misi Harian setiap hari). Butuh 2 / 5 / 8 / 15 = 30 makanan (`balance.js pets.food`). Tombol "🍖 Beri makan" di layar Teman. Hanya satu teman (selain Kiki) yang tumbuh; adopsi telur baru setelah teman itu dewasa.
- Simpanan v13: hari lama teman selain Kiki dikonversi ke jumlah makanan pada tahap yang sama.
- Perbaikan: Latihan Teman & Misi Harian memilih soal dari semua kelas yang terbuka (`Data.allFields()`). Sebelumnya macet bila Peta sedang mengintip kelas atas. SW `mq-v78`.

### 2026-11-27 — Kategori monster
- `balance.js kategori`: Biasa, 🪽 Terbang (jeda ×0,62, kekuatan ×0,8), 🪨 Keras (jeda ×1,45, kekuatan ×1,5, damage diterima ×0,7, HP ×0,85), ⚙️ Logam (jeda ×1,15, kekuatan ×1,3, damage diterima ×0,85, HP ×0,95). Dikalikan ke gaya jenis tubuh lewat `Calc.monStyle(m)` (dipakai pertarungan, Buku Monster, Atur Angka).
- `kat` di data.js: Terbang = kelelawar (otomatis) & awan; Keras = monster batu, Robot Batu & siput; Logam = robot. Gaya kelelawar di `styles` dibuat netral (kecepatannya kini dari kategori; hasil sama). Angka spd/power/tahan/hpMul per monster yang kini diwakili kategori dihapus.
- Atur Angka: grup "🏷️ Kategori monster" (jeda, kekuatan, damage diterima, HP per kategori). Buku Monster: baris "🏷️ Kategori". SW `mq-v79`.

### 2026-11-27 — Eksperimen: buka semua peta
- Orang Tua → **🔓 Buka semua peta (eksperimen)** (nyala/mati, `S.settings.bukaSemua`): semua tempat di semua kelas, dungeon, ujian & tingkat Pahlawan/Legenda bisa dimasuki tanpa mengubah progress (`State.bukaSemua()` di `unlocked`, `unlockedIn`, `modeOpen`). SW `mq-v80`.

### 2026-12-02 — Level monster Pahlawan/Legenda, XP area baru, poin Lv 41+
- Masalah: anak yang sudah tamat Legenda Kelas 1 (Lv 40) masuk Kelas 2 yang levelnya 16–30 (Normal) / 31–45 (Pahlawan), jadi terlalu mudah, dan XP-nya dipotong sampai 10%.
- **Normal tetap level per area.** **Pahlawan/Legenda** punya batas bawah: level monster = maks(level area, level anak + `lvFloor`), Pahlawan 0, Legenda +3 (bos +1). Berlaku di semua kelas & naga ujian Pahlawan/Legenda; dungeon tidak. `Calc.floorLv` (balance.js), dipakai `battle.js monsterLevel` & teks level di Peta.
- XP penuh di area yang belum ditamatkan pada tingkat itu (`xp.firstClearFull`).
- Poin status Lv 41–55 = 2, Lv 56+ = 3 (`player.pointsUp`, `Calc.pointsAt/pointsTotal`). Simpanan lama: poin yang kurang ditambahkan tanpa mengubah pembagian.
- Atur Angka: baris lvFloor Pahlawan/Legenda & XP penuh area baru.
- Diuji (port 8126): anak Lv 40 di Pahlawan Padang Seribu melawan Robot Angka Lv 40 (dulu Lv 31); Lv 45 dengan 39 poin terbagi → +10 poin; naik ke Lv 46 → +2 poin; Lv 46 di Normal Padang Seribu belum tamat → 53 XP penuh. SW `mq-v81`.

### 2026-12-02 — Kritikal maks 40%, damage musuh minimal 35%, HP musuh berlipat
- Laporan: anak Lv 47 (iPad) merasa semua musuh gampang. Hitungan: perlengkapan Kelas 1 terbaik +10 = peluang kritikal ±75% × 2,5 → musuh Legenda kalah 1–2 pukulan; Pertahanan dikurangkan langsung → damage musuh bisa tinggal 1.
- `combat.critChanceMax` 40 (KILAT tetap pasti kritikal), `monster.minDmgPct` 35 (`Calc.hitDmg`, dipakai pertarungan & pratinjau Atur Angka), `monster.hpGrowthPct` 0 → 1. Ketiganya ada di Atur Angka.
- Uji (Lv 47, poin rata, Pedang Bintang/Perisai Pahlawan/Mahkota Bijak +10): ATK 70, kritikal 40%, musuh Legenda Lv 50 HP 458 (dulu 280) ≈ 4 pukulan; damage diterima 15 (minimal). Jamur Batu Lv 50 memukul ±36. SW `mq-v82`.
- Revisi orang tua: HP musuh berlipat ditunda (`hpGrowthPct` kembali 0); kritikal maks & damage minimal tetap. SW `mq-v83`.

### 2026-12-02 — Perbaikan: tombol Masuk dungeon tertutup bilah bawah
- Laporan anak (iPad, Perpustakaan Tua): tombol tidak bisa ditekan saat mau masuk dungeon. Penyebab: tombol ⚔️ Masuk ada di paling bawah halaman dungeon dan saat halaman dibuka tertutup bilah navigasi bawah (ketukan kena bilah). Sekarang `.dGo` menempel (sticky) tepat di atas bilah bawah. SW `mq-v84`.
- Laporan kedua (tombol jawaban kiri atas tidak bisa ditekan di pertarungan dungeon yang sama) belum bisa diulang di 564×812 / 564×700: tidak ada elemen yang menutupi tombol jawaban untuk soal urutan/belasan/banding/data/turus. Perlu info lebih (posisi iPad, tingkat ⭐, saat soal apa).

### 2026-12-02 — Cerita Kelas 2: Jam Besar Kota Seribu
- 32 adegan baru di story.js (GDD §13 "Alur Kelas 2"): pembuka di intro Padang Seribu, intro + "Angka N kembali" untuk 9 peta, tantangan Penyihir di peta 9, `k2kastil-intro`, `ending2` (lulus Ujian Kelas 2, `battle.js` memilih adegan penutup per kelas), dan intro/kunci/akhir 4 dungeon Kelas 2.
- Tokoh baru **Robo** (robot kecil baik, `robo` di monsters.js, nama di `Story.NAMES`). Musik dungeon & penjahat untuk adegan Kelas 2 (`sceneMusic`).
- Susulan: peta yang bosnya sudah kalah tapi adegan hadiahnya belum pernah tampil → diputar sekali saat peta dimasuki lagi (map.js), supaya anak yang sudah menamatkan peta Kelas 2 tetap mendapat ceritanya.
- `docs/naskah-suara.md` dibuat ulang (148 baris; beberapa baris lama yang basi ikut diperbaiki). Diuji: semua 32 adegan berjalan sampai selesai, semua tokoh/latar/pembicara ada. SW `mq-v85`.

### 2026-12-02 — Resep kelas & latar Padang Seribu
- `docs/RESEP-KELAS.md`: urutan tahap membuat kelas/peta/dungeon/monster/perlengkapan/cerita/latar, file per tahap, aturan gaya, cara uji, dan bagian kode yang masih khusus Kelas 2. Dirujuk dari CLAUDE.md.
- Latar pertarungan **Padang Seribu** (`k2ribu`, contoh gaya baru: palet tenang, dekorasi sedikit): siluet Kota Seribu + Menara Jam Besar berjarum berhenti (`cityFar`), tugu batu 100–1.000 di bukit tengah (angka 3×5 `num`), jalan batu, langit awan & burung. Adegan cerita Padang Seribu memakai latar ini (`BGMAP.seribu`). SW `mq-v86`.

### 2026-12-02 — Latar 8 peta Kelas 2
- Gaya sama dengan Padang Seribu (palet tenang, dekorasi sedikit, benda pengajar jauh di belakang tokoh). Bersusun: hutan teduh + ikat lidi puluhan & lidi satuan. Kurang Bersusun: danau berhujan + tiang dermaga 90…10. Ukur & Data: lembah senja + penggaris raksasa cm. Waktu & Uang: pasar + Menara Jam dekat + kios berlabel harga 500–5000. Perkalian 1: kebun + pot bunga berkelompok sama banyak. Perkalian 2: lembah petir (kilat sesekali, hujan) + kristal baris × kolom. Bangun: bukit pastel + kubus, balok, limas. Pecahan: kota malam bersalju + papan kue 1/2, 1/4, 1/3, 1/8 + bulan separuh.
- Helper baru di backgrounds.js: `stoneRoad` (jalan batu), `cityFar` (kota & Menara Jam), `num` (angka 3×5). Adegan cerita 9 peta memakai latar petanya (`BGMAP`, cadangan `story.js BG`). SW `mq-v87`.

### 2026-12-02 — Pengali Pahlawan/Legenda khusus Kelas 2
- Laporan orang tua: karakter Lv 47 merasa Pahlawan & Legenda Kelas 2 masih gampang. Hitungan: anak sesuai alur pun menang ±1,7 pukulan dan tahan ±29 pukulan, karena soal Kelas 2 hampir semua soal pikir (damage musuh dibagi waktu berpikir) dan Pertahanan.
- `balance.js kelasMul[2]`: Pahlawan HP ×2 / damage ×2,2, Legenda HP ×2,8 / damage ×2,8 (menggantikan pengali Kelas 1 hanya di Kelas 2; `Calc.modeCfg`). 4 baris baru di Atur Angka. SW `mq-v88`.

### 2026-12-02 — Latar 4 dungeon Kelas 2
- Pabrik Angka: dinding pabrik, jendela menyala, pipa, roda gigi berputar (`gear`), ban berjalan membawa kotak 100–900. Menara Jam: dinding bata, jam raksasa (angka 12/3/6/9, jarum bergerak), roda gigi, bandul berayun, lantai kayu. Gua Petir: gua gelap, urat kristal berkedip, kristal tersusun baris × kolom, langit-langit + kilat sesekali (`skyart over`). Istana Salju: dinding balok es, jendela es terbagi 2/4 bagian (satu bagian berwarna), tiang es, lantai es mengilap, salju turun.
- Tema dungeon Kelas 2 tidak lagi meminjam tema Kelas 1 (`scene.js THEMES`). Adegan cerita dungeon Kelas 2 memakai latar dungeonnya (`BGMAP`). SW `mq-v89`.

### 2026-12-02 — Musik suasana Kelas 2
- 6 lagu chiptune orisinal di `audio.js SONGS`: `k2kota` (ramai, D mayor; Padang Seribu, Waktu & Uang), `k2alam` (tenang, G mayor; Bersusun, Ukur, Perkalian 1, Bangun), `k2hujan` (lembut, A minor; Kurang Bersusun), `k2petir` (badai, D minor; Perkalian 2, Gua Petir), `k2salju` (malam berkilau, E minor; Pecahan, Istana Salju), `k2mesin` (tik-tok putus-putus; Pabrik Angka, Menara Jam).
- `data.js` peta/dungeon Kelas 2 punya `music`; `battle.js` memakai `B.field.music` (bos & ujian tetap `boss` / `exam`; Kelas 1 tidak berubah). Diuji: semua lagu 64 langkah, not valid, diputar tanpa error. SW `mq-v90`.

### 2026-12-02 — Desa yang bisa dijelajahi (tahap 1)
- Layar baru `scr-desa` (`js/desa.js`), dibuka dari tombol **Jalan-jalan** di Beranda (Beranda tetap). Desa tampak atas 26×32 petak (16 px), lapisan diam digambar sekali ke kanvas cadangan; kamera mengikuti pahlawan (HP 2×, iPad 3×, ±12 petak terlihat).
- Ketuk tempat → jalur BFS menghindari bangunan; ketuk bangunan atau namanya → jalan ke pintu lalu `UI.show` layar itu. 11 tempat: Gerbang (Peta), Gua (Dungeon), Sekolah (Kelas), Toko, Rumah Kakek (Misi), Pandai Besi, Perpustakaan (Buku Monster), Aula Medali, Pohon Kiki, papan Bangun Desa & Hari Ini. Kristal Angka di alun-alun, kolam, asap pandai besi.
- 10 lahan Bangun Desa: bangunan yang sudah dibangun tampil (kincir berputar, air mancur memercik, pelangi di atas kolam, dll.), yang belum = lahan bertanda.
- Kembali ke desa: `UI.setReturn('desa')` saat masuk bangunan; `show('home')` dari layar itu diarahkan ke desa; tombol bilah bawah menghapusnya.
- Nama bangunan = label DOM huruf tebal biasa, digeser masuk bila bangunan di tepi layar. Gerak memakai waktu nyata (frame lambat tidak memperlambat pahlawan).
- Diuji 375×812: semua 11 pintu terjangkau, jalan ke Toko ±4 detik lalu Toko terbuka, ◀ kembali ke desa, Beranda di bilah bawah tetap ke Beranda. SW `mq-v91` (+ `js/desa.js` di `FILES`).

### 2026-12-02 — Tata letak Buku Monster, Tas, Toko, Pandai Besi
- Buku Monster: daftar monster langsung tampil; keterangan muncul sebagai jendela (`#bookModal`) saat monster ditekan, ditutup dengan tombol Tutup atau ketuk di luar.
- Tas, Toko, Pandai Besi: kategori pindah ke kolom kiri (`.catLayout` + `.filterBar.side`, ikon di atas nama). Tas: tombol urut tetap di atas (kanan), kolom ikon menyesuaikan lebar (`auto-fill` min 46 px: HP 5 kolom, iPad ±8), ikon lebih kecil. Toko: ikon 40 px, kartu lebih rapat (juga Pandai Besi; bingkai kartu 8 px di skin).
- Pandai Besi: tulisan "Kumpulkan bahan dari monster…" / keterangan Tingkatkan → tombol **i** di sebelah judul (`#smithInfo`). SW `mq-v92`.

### 2026-12-04 — Musik MP3 pertama (Ninja Adventure, CC0)
- Lisensi dicek di sumber asli (pixel-boy.itch.io/ninja-adventure-asset-pack): CC0, boleh untuk game komersial, atribusi tidak wajib.
- 4 lagu di `audio/musik/` (mono 64 kbps, total 2,8 MB): `desa` (Village → layar Desa), `boss` (Fight → semua boss), `cerita` (Story → cutscene tenang `csCalm`), `ending` (Credit Theme → adegan `ending*`).
- `audio.js`: tabel `MP3` menimpa id lagu; diputar berulang lewat `musicBus` (volume musik tetap berlaku, masuk perlahan 0,6 dtk). Belum termuat/gagal → chiptune (`alt`). Kandidat lain: `docs/musik-kandidat.md`. SW `mq-v94`.
### 2026-12-04 — Musik MP3 tambahan, tombol Musik baru, muat ulang otomatis
- +8 lagu Ninja Adventure (total 12, 6,9 MB): `beranda` (Calm Village → menu), `peta` (Adventure Begin → Peta), `lapangan` (Adventure → pertarungan Kelas 1), `dungeon` (Dungeon), `ujian` (Peaceful), `penjahat` (Curse → csVillain), `sedih` (Sad Theme → csSad), `gembira` (Good Time → csWin). Kelas 2 (k2*) tetap chiptune.
- Keras tiap lagu disamakan (`g` di tabel `MP3`, target ≈ -17 dB).
- Orang Tua → **Musik baru** (`settings.mp3Music`, bawaan Nyala). Mati = semua chiptune; lagu yang sedang main langsung berganti.
- `main.js`: versi baru (SW `controllerchange`) → halaman dimuat ulang sekali; bila sedang bertarung/cutscene, ditunda sampai pindah layar (`MQ.needReload` di `UI.show`). SW `mq-v95`.

### 2026-12-04 — Musik battle & dungeon, jingle Ninja, konfirmasi keluar
- Pertarungan biasa: Battle Theme B (The Cynic Project, OpenGameArt, CC0) menggantikan Adventure (`lapangan.mp3` dihapus).
- Layar menu Dungeon memakai lagu `dungeon`. Tiap dungeon punya lagu sendiri (data.js `music`): Gua Pola = The Cave, Kapal Karam = Aquatic, Perpustakaan Tua = Manor, Menara Jam = Ascension, Gua Petir = Mystical, Istana Salju = Icy Realm (The Cynic Project, CC0). Pabrik Angka tetap chiptune mesin `k2mesin`. Cadangan chiptune lewat `alt`.
- Coba Suara: pilihan baru jingle Ninja Adventure (jawaban benar, naik level, medali, peti). Bawaan tidak diubah.
- Battle: tombol ◀ Keluar/Peta kini bertanya dulu (Lanjut main / Keluar); waktu musuh berhenti selama pesan terbuka. SW `mq-v96`.

### 2026-12-04 — Efek suara pertarungan Ninja Adventure
- Bawaan baru (`DEFAULT_PICKS`): serang = `njSlash`, kritikal = `njExplosion`, benar = `ninjaSuccess1`, salah = `njCancel2` (lembut), terkena = `njHit5`. File `audio/pilihan/nj*.mp3` (Ninja Adventure Sound Effects, CC0), dikeraskan setara efek lama (puncak ≈ 0 dB).
- Coba Suara: tiap efek itu punya 2–4 pilihan Ninja lain; pilihan lama tetap ada. Pilihan yang sudah diubah orang tua di HP tetap dipakai. SW `mq-v97`.

### 2026-12-04 — Perbaikan efek Ninja di HP lama + musik Kelas
- Bug: di HP lama hanya "terkena" yang berubah. Penyebab: pilihan Coba Suara lama tersimpan di localStorage (`mathQuest.sfxPick`) dan mengalahkan bawaan baru. Perbaikan sekali jalan (`mathQuest.sfxPickV` = 2): simpanan untuk benar, salah, serang, kritikal & terkena dihapus; efek lain tetap.
- Layar Kelas (`learn`): lagu Sunny (Ninja Adventure, CC0), ceria & semangat; cadangan chiptune `home`. SW `mq-v98`.

### 2026-12-05 — Jingle Ninja, musik Kelas 2, judul layar ikut, teks tidak keluar kotak
- Bawaan baru: monster kalah `njBonus`, naik level `ninjaLevelUp1`, medali `ninjaSuccess3`, peti `ninjaSecret1`. Migrasi sekali `sfxPickV=3` menghapus pilihan tersimpan untuk 4 efek itu (pilihan lain tetap). Coba Suara: +4 pilihan Ninja untuk monster kalah (Bonus, Spirit, Fx, Magic1; dari 3D Valley, paket Ninja CC0, dikeraskan).
- Medan Kelas 2 (k2kota/alam/hujan/petir/salju) → `battle.mp3` seperti Kelas 1; Pabrik Angka (k2mesin) → `dgMenara.mp3`. Chiptune k2* tetap cadangan. Simpanan MP3 kini per file (satu lagu tidak dimuat dua kali).
- Semua `header.topbar` layar menempel di atas saat menggulir (`position: sticky`); kolom kategori Tas/Toko/Pandai Besi menempel di bawahnya.
- Peta: tombol Kelas & Pahlawan boleh 2 baris, huruf 12 px → tidak keluar judul di HP 375 px.
- Jawaban kata (≥7 huruf, mis. "Persegi panjang") → kelas `.word` + `MQ.UI.fitWords`: huruf dikecilkan sampai tiap kata muat utuh, semua tombol sama besar (pertarungan, Kelas, Kiki). SW `mq-v99`.

### 2026-12-05 — 🗼 Menara Tanpa Akhir (GDD §16)
- `js/tower.js` (layar `scr-tower`, kartu di atas daftar Dungeon), `balance.js → tower`, simpanan `S.tower[kelas]` (save v14), `State.setTowerBuff` (status menara hanya selama pertarungan menara).
- battle.js mode `tower`: blok 5 tingkat (`B.from` + titik), bos acak dari bos/monster kunci kelas itu, monster dari semua area & dungeon kelas itu, soal = spec area acak, 2 monster mulai tingkat 6 (35%), tanpa XP, bos 15 koin + 1 bahan, kalah → keluar tanpa pingsan.
- 10 medali `menara*` + 4 kostum baru (hero.js). Diuji 375×812: Kristal harian, +Serangan 71→74 hanya di menara, tingkat 1–5 Lv 55, bos → +1 Kristal, tingkat 6 Lv 60 + 2 monster, kalah → mulai lagi tingkat 6, level pahlawan tetap. SW `mq-v100`.

### 2026-12-05 — Menara: tanpa bahan, koin naik per blok
- Monster & bos menara tidak menjatuhkan bahan. Koin `MQ.Tower.coinsAt`: monster 2–4 + 0,5/blok, bos 15 + 2/blok (tingkat 50: bos 33). Angka di `balance.js → tower`. SW `mq-v101`.

### 2026-12-05 — Menara: gambar kartu & peta menara
- Kartu Menara di Dungeon memakai gaya kartu dungeon: `DungeonArt.outside('menara')` (menara batu malam, jendela berkedip, obor, bos mengintip, pahlawan di depan).
- Layar Menara: peta menara (`tower.js` drawMap/mapHtml) hanya potongan 15 tingkat (1 blok di bawah tingkat mulai, 2 blok di atas), puncak tertutup awan "Tingkat N–1000…", bawah "▼ tingkat 1–x". Tingkat selesai ✔, pahlawan di tingkat mulai, 👑 + level di tiap bos, gambar bos berikutnya. Suasana per 100 tingkat (berulang): Menara Batu, Di Atas Awan, Langit Senja, Luar Angkasa. Diuji 375×812 di tingkat 51, 96 (pergantian zona), 306. SW `mq-v102`.

### 2026-12-05 — Menara: ikon Kristal & Hadiah
- Panel Kristal & "hadiah berikutnya" di bawah peta → dua ikon di atas peta: 💎 (angka Kristal, berkedip bila ada) membuka jendela status menara (+Serangan/+HP/+Pertahanan, Atur ulang); 🎁 membuka daftar semua 10 hadiah menara (kostum bergambar, ✔ / kemajuan rekor). Jendela `#towerModal` (gaya `.bookModal`). Rekor pindah ke baris zona. SW `mq-v103`.

### 2026-12-05 — Musik pertarungan sejak masuk, cerita kartu Menara
- `Battle.start` memutar musik pertarungan langsung (sebelum berjalan ke monster pertama); `music.play` tidak mengulang lagu yang sama, jadi saat monster muncul lagu tetap jalan; bos tetap berganti ke musik bos.
- Kartu Menara: cerita "Penyihir Kusut menyihir menara tanpa puncak…" + chip hijau "🎁 Kristal harian siap!" bila hadiah hari ini belum diambil (diambil otomatis saat membuka layar Menara). Info (i) Menara menyebut asal-usul & Kristal harian. SW `mq-v104`.

### 2026-12-05 — Menara: cerita pembuka, soal makin sulit, pengingat di Beranda
- Cerita `menara-intro` (story.js, latar kastil): Kiki & Penyihir Kusut, diputar sekali saat pertama menekan Naik.
- Soal makin sulit (`MQ.Tower.spec`): tahap +1 tiap 50 tingkat (maks 4); bobot (1 + urutan area)^tahap × (1 + 0,5 × tahap × (pengali waktu − 1)). Kelas 2: area akhir 30% → 59%, area awal 30% → 9%. Kelas 1: tambah/kurang/isi/banding/urutan max 10 → 20 mulai tahap 1. Layar Menara menampilkan "📘 Soal: Biasa/Lebih sulit/…".
- Beranda: ikon 🗼 Menara (kanan, tampil bila menara terbuka) dengan tanda 💎 merah bila Kristal harian belum diambil. Belum: titik simpan tiap 50 tingkat (ditunda orang tua). SW `mq-v105`.

### 2026-12-05 — Latar pertarungan di dalam menara
- Latar baru `dalamMenara0–3` (backgrounds.js `towerInside`, tema di scene.js), dipilih menurut zona tingkat mulai: dinding bata, jendela melengkung memperlihatkan langit luar (malam berbintang & bulan / langit biru berawan / senja & matahari / angkasa & planet), bendera, pilar batu ber-obor, lantai batu + karpet, debu/bintang melayang. Dulu memakai latar luar `kastil`. SW `mq-v106`.

### 2026-12-05 — Ujian Pahlawan/Legenda lebih adil
- Masalah (orang tua mencoba Ujian Legenda Kelas 1): naga ujian selalu ≈ level anak + 4 (lvFloor), ujian wajib 12 soal → kalah setelah ±5 serangan (HP 240, Pertahanan 29, damage ±51).
- `balance.combat.examHitPct {1: 7, 2: 9}`: satu serangan naga di ujian Pahlawan/Legenda paling besar 7% / 9% HP maksimal (±14 / ±11 serangan). Diuji: Ujian Legenda Kelas 1, HP 240 → 22 per serangan. SW `mq-v107`.

### 2026-12-05 — Simulasi Menara & tombol Kelas di Dungeon
- Simulasi Menara Kelas 2 (karakter Lv 49, equipment +10, semua benar, 2 dtk/soal, kristal dibagi rata): macet ±tingkat 200 tanpa KILAT, ±tingkat 350 bila selalu KILAT. Setelah macet, kristal harian (+3 ATK) tetap memberi ±2–4 tingkat per hari. Angka balance belum diubah (keputusan user).
- Tombol 🎒 Kelas juga di judul layar Dungeon (`#dgKelas`/`#dgKelasMenu`); menu sama dengan Peta (`kelasPicker` di map.js, memanggil `setWorld()` agar daftar dungeon & menara ikut kelas). SW `mq-v108`.
- Pending (user): suara pujian Kiki dari ElevenLabs, daftar kalimat di `docs/SUARA-PUJIAN.md`.

### 2026-12-05 — Detail dungeon 1 layar
- Halaman detail dungeon tanpa gulir (`#scr-dungeon.detailOn`): gambar dungeon mengisi sisa ruang (80–300 px, `object-fit: cover`), cerita pindah ke atas gambar (`.dArtStory`, kontras lebih jelas), info 1 baris, penghuni & tingkat lebih rapat, baris nama/level di kotak hadiah dihapus (sudah ada di tombol tingkat). Diuji muat di 375×667, 375×812, 768×1024; layar lebih pendek tetap bisa digulir. SW `mq-v109`.
- Gambar lebih besar (masukan user): Penghuni pindah ke tombol 👾 di baris info (jendela berisi daftar monster), judul "Pilih tingkat" dihapus; gambar HP 812 ±340 px, iPad 360 px. SW `mq-v110`.
- Menara penuh layar: peta mengisi seluruh layar (`fitMap` di tower.js: lebar kanvas tetap 160 px, jumlah lantai yang tampil mengikuti tinggi layar: HP 667 = 13, HP 812 = 15, iPad = 18). Zona + rekor ringkas & ikon 💎 🎁 menempel di pojok atas peta; tombol Naik menempel di bawah peta dengan baris kecil "Musuh Lv · Soal …" (dulu tulisan terpisah di bawah). Label "tertutup awan" & "▼ tingkat 1–N" dihapus. SW `mq-v111`.
- Menara naik tangga (masukan user): antar monster pahlawan menaiki tangga, lantai atas digambar di atas lantai sekarang dan layar bergulir satu lantai (`drawFloors`/`walkTo` di scene.js, opsi `stairs`), jarak titik menara 200, papan nomor hanya di lantainya, tulisan "⬆️ Tingkat N". Teks serangan (mis. ⚡KILAT!) keluar layar: `@keyframes float` cutscene menimpa animasi teks pertarungan → diganti nama `csBob`. SW `mq-v112`.
- Dibandingkan dengan skill game-feel / game-ui-ux / rpg (repo gamedev-skills/awesome-gamedev-agent-skills): hit-stop, kilatan & efek sudah sesuai. Ditambah pengaturan Orang Tua **Kurangi getar & kilatan** (`S.settings.tenang`, kelas body `calm`, juga ikut prefers-reduced-motion): getar & kilat kanvas mati, petir KILAT & kedip luka/kalah tidak berkedip, getar & kilatan cerita/jawaban salah mati. Catatan untuk balance menara nanti: damage monster eksponensial vs pertahanan pengurangan → dinding di tingkat tinggi; alternatif rumus `dmg×K/(K+def)`. SW `mq-v113`.
- Konsep Kelas 3 (tahap 0, belum disetujui): Kepulauan Timbang, 9 peta, 4 dungeon, cerita Neraca Emas, tokoh Pipo. Di `RENCANA.md` §9. Daftar bab belum dicek dengan buku asli.
- Kelas 3 disetujui (fitur: soal cerita 2 langkah, level 31–45/46–60/61–70) → GDD §17. Tahap 1 selesai: 9 peta + Benteng Ujian 🚧 Segera di peta laut berpulau, `kelasLv[3]`, menara tertutup untuk kelas tanpa peta siap. Berikutnya: tahap 2 (Menu Kelas: bab Kelas 3) & cocokkan daftar bab dengan buku. SW `mq-v114`.
- Kelas 3 tahap 3 (sebagian): soal `bagi`, `bagiSisa`, `bagiCerita` (2 langkah + bar model) di questions.js, waktu pikir di balance.js. Diuji 1.200 soal: jawaban selalu ada di pilihan, tanpa kembar/negatif, petunjuk tampil. Belum dipasang di peta. SW `mq-v115`.
- Kelas 3 soal `kaliAturan`, `kaliPuluhan`, `berat` + gambar timbangan jarum (`visuals.js scale`, 0 di atas seperti timbangan dapur). Diuji 6.000 soal: jawaban selalu ada, tanpa pilihan kembar. Belum dipasang di peta. SW `mq-v116`.
- Kelas 3 tahap 4: 6 jenis tubuh laut + 19 monster + 3 bahan monster (GDD §17). Buku Monster & medali "Ensiklopedia Hidup" tidak menghitung monster kelas yang semua tempatnya masih 🚧 (`collection.js builtKelas`). SW `mq-v117`.
- Kelas 3 Peta 1 Pantai Ribuan bisa dimainkan (data, latar pantai, bab 1 Menu Kelas); diuji satu putaran penuh sampai Raja Buntal kalah tanpa error. Buku Monster ikut kelas anak. SW `mq-v118`.
- Kelas 3 peta 2–3 bisa dimainkan (soal bersusun 3–4 angka baru, diuji 6.000 soal) + Pipo + cerita pembuka & peta 1–3. Diuji: cerita tampil, Pipo menghadap pahlawan, peta 2 & 3 tamat sampai bos tanpa error. SW `mq-v119`.
- Kelas 3 peta 4–5 bisa dimainkan + 3 pelajaran pembagian + cerita. Diuji: kedua peta tamat sampai bos tanpa error, menu Kelas bab 1–5 terbuka. SW `mq-v120`.

### 2026-12-09 – 2026-12-15 — Bug iPad
- Gambar bangun tunggal ("Ada berapa sisi?", titik sudut, nama bangun, kubus) tidak tampil di iPad: SVG tanpa ukuran CSS digambar 0×0 oleh Safari. Diberi 70×70 di `#qView` & `.lvVis`. SW `mq-v121`.
- Scan: semua kelas SVG di visuals.js punya aturan ukuran di tiap wadah; 52 pembuat soal × 5 batas angka tanpa macet/error (Node); 850 gambar soal + petunjuk di ukuran HP & iPad tidak menutupi tombol jawaban; papan nama monster ada di lapisan arena (z 0) sehingga tidak bisa menutupi jawaban. Bug tombol kiri atas Perpustakaan Tua tetap belum bisa diulang; perlu detail dari anak (soal apa, ditekan berkali-kali atau sekali).

### 2026-12-22 — Soal menyesuaikan kelemahan, pengaman simpanan, alat uji, ikon pengganti emoji
- **Soal menyesuaikan kelemahan** (GDD §5, `balance.adapt`): `stats[jenis].r` = 20 jawaban terakhir (simpanan v15, dicatat lewat `State.mark` di pertarungan, peti, Latihan Teman, Kelas). Pertarungan biasa memilih jenis soal berbobot kelemahan (`Questions.make(spec, {adapt: true})`); soal salah diulang 2 soal kemudian dengan angka baru + tulisan 🔁. Ujian tidak ikut. Diuji: soal `hitung` salah di soal ke-1 muncul lagi di soal ke-4.
- **Pengaman simpanan** (GDD §8): `navigator.storage.persist()` saat game dibuka; Data Permainan menampilkan umur cadangan (`S.backupAt`) + saran pasang di Layar Utama; titik merah di tombol Orang Tua bila Lv ≥ 5 dan cadangan > 7 hari.
- **Alat uji**: `node tools/uji-soal.js [n]` (spesifikasi asli semua peta & dungeon; jawaban ada di pilihan, tanpa kembar, tanpa undefined/NaN, tanpa macet; 144 pasangan × 300 = 43.200 soal aman) dan `tools/galeri.html` (semua jenis soal + petunjuk dengan CSS game, kartu merah bila gambar 0×0; untuk dibuka di iPad).
- **Ikon pengganti emoji** (GDD §9, `js/emoji.js`): 98 emoji (86%+ pemakaian, termasuk semua ikon area peta) jadi ikon pixel 16×16; pengamat DOM menukar otomatis. Efek ketik cutscene memotong per karakter utuh (emoji tidak jadi kotak sesaat). Diuji semua layar: tidak ada ikon 0×0, tanpa error baru. SW `mq-v122`.

### 2026-12-22 — Soal ketik sendiri (Kelas 2+) & halaman Orang Tua dirapikan
- **Soal ketik sendiri** (GDD §5, `balance.ketik`): peluang 30% per soal berjawaban angka, hanya jenis yang sudah ≥ 60% benar dari ≥ 5 jawaban terakhir, mulai Kelas 2 (peta/dungeon ber-`kelas`, menara & Arena ikut `S.kelas`). Papan angka 1–9/0/⌫/OK menggantikan tombol pilihan; kotak jawaban `#kDisp` di panel soal (titik ribuan otomatis, mis. 3.200). Keyboard laptop: angka, Backspace, Enter. Tanpa KILAT, pengali waktu ×1,5; benar = **✏️ JITU!** (pasti kritikal); salah = ketikan dicoret + jawaban benar hijau + petunjuk seperti biasa. Tidak di ujian, peti, soal ulangan. Saklar Orang Tua `settings.ketik` (bawaan nyala). Diuji: Kelas 2 benar/salah, Kelas 3 "3.200" lewat keyboard, Kelas 1 tetap pilihan ganda, saklar mati = pilihan ganda; HP 375×812 & iPad 768×1024 muat (tanah arena ikut naik).
- **Halaman Orang Tua** (GDD §8): 3 tab (Laporan / Pengaturan / Data), pengaturan dikelompokkan, tombol eksperimen dilipat, "Mulai di Kelas 2" & "Atur ulang poin" jadi baris kecil, pesan melayang di bawah. Panjang halaman di HP 2.700 px → ±1.050–1.450 px per tab. Ringkasan "Kelas" kini `Kelas ${S.grade}` (dulu selalu "Lulus Kelas 1").
- Ikon pixel baru: ⌫ (hapus), ⚙ (pengaturan), 🌙 (jam tidur). SW `mq-v123`.

### 2026-12-22 — Lencana Mahir, kenalan jenis soal baru, perbaikan tab Karakter
- **Lencana Mahir** (GDD §4, `balance.mastery`): 🥉 7/10, 🥈 17/20, 🥇 19/20 jawaban terakhir per jenis soal; terbaik disimpan di `S.mastery` (simpanan **v16**, simpanan lama dihitung dari `stats.r` saat dimuat). `State.mark(st, ok, kind)` mengembalikan lencana baru; tampil melayang + bunyi di pertarungan/peti, pesan di layar selesai Kelas, tercatat juga dari Latihan Teman. Tampil di 🎓 Kelas (tiap pelajaran; bab = deretan lencana, abu-abu = belum), Karakter → Kemampuan ("Menuju 🥈 Perak: 11 dari 17 benar"), Laporan Orang Tua. Medali **Murid Rajin** (5 jenis 🥉, 50 koin) & **Juara Kelas** (5 jenis 🥇, 150 koin). Ikon pixel 🥉🥈🥇. Bukan ⭐ karena ⭐ = Bintang Misi/mini bos/tingkat dungeon.
- **Kenalan jenis soal baru** (GDD §5): jenis yang belum pernah dijawab & punya materi Kelas → maks 3 kartu materi di pesan sebelum soal pertama (waktu musuh berhenti). Diuji: Pembagian 3 kartu → soal muncul.
- **Perbaikan**: tab Karakter (Status/Kemampuan/Catatan) tidak bisa diganti sejak mq-v123, karena tab Orang Tua memakai kelas `charTabs` yang sama dan `querySelector('.charTabs')` mengambil yang pertama → tab Orang Tua kini `.pTabs`, pemilih di screens.js dibatasi `#scr-char`. Ikon pelajaran di daftar Kelas menyusut jadi 0 px & tertimpa judul (sejak ikon pixel) → `.lvPick span { flex: none }`. Catatan Karakter "Kelas" kini `Kelas ${S.grade}`. SW `mq-v124`.

### 2026-12-22 — 14 ikon pelajaran Kelas & Peta 7 Bukit Timbang (Kelas 3)
- **Ikon pixel** untuk 14 ikon pelajaran Kelas yang masih emoji perangkat: 🐊 □ 🔗 🔴 🥢 🔷 🧩 🔟 👯 🐸 🥛 🧺 📦 🏦 (js/emoji.js).
- **Peta 7 Bukit Timbang bisa dimainkan** (GDD §17): `berat` + soal baru `batang` (diagram batang mendatar `Vis.bars`, skala 2/5/10 dengan setengah garis, membaca / paling banyak-sedikit / selisih / jumlah dua batang; pikir 2) dan `beratCerita` (2 langkah dengan bar model: lebih ringan/berat lalu jumlah, kali lalu kurang, kg → g lalu tambah; pikir 2,5). Kelomang Emas & Gurita Batu, **bos baru Raja Kura Gunung** (`tortoise` di monsters.js, kura batu berlumut bermahkota). Latar `THEMES.k3timbang`: bukit rumput, batu besar & neraca kayu (`treeShape: 'neraca'`). Cerita intro & batu kembali **tanpa nomor batu** (peta 6 belum ada). Materi bab 7 Kelas: Berat, Diagram Batang, Cerita Berat 2 Langkah.
- **Sementara** `req: 'k3sisa'` (Dermaga Waktu masih 🚧). Saat peta 6 jadi: kembalikan ke `'k3waktu'` & beri nomor batu di cerita.
- Diagram batang dibuat mendatar & ringkas (viewBox 124 lebar) supaya tulisan ±12 px di kotak soal HP yang selebar setengah layar; muat di 375×667, 375×812 & iPad.
- `tools/galeri.html`: animasi dimatikan di kartu (animasi "pop" petunjuk berhenti di tab tersembunyi → ukuran 0 → kartu merah palsu).
- Uji: `node tools/uji-soal.js 300` (45.000 soal) aman; galeri semua kartu tampil; pertarungan, lencana Perunggu batang, kenalan soal baru, pelajaran & cerita dicoba di browser. SW `mq-v125`.

### 2026-12-22 — Peta 6 Dermaga Waktu (Kelas 3)
- **Peta 6 bisa dimainkan** (GDD §17): 4 soal baru:
  - `jamMenit`: jam sampai menit dengan garis menit (`Vis.clock(h, m, true)`, kelas `clock fine`, 112 px di pertarungan), pukul 13.00–22.00 ↔ siang/sore/malam, menit ↔ detik; pikir 1,6.
  - `lamaWaktu`: berangkat–tiba dalam jam & menit, berapa menit melewati jam, pukul tiba. Pengecoh: mengurang seperti bilangan biasa (9.10 − 8.40 = 70); pikir 2.
  - `km`: km → m, km m → m, m → km m, m cm → cm, membandingkan km & m; pikir 1,6.
  - `jarakCerita`: 2 langkah dengan bar model (km m → m lalu tambah, pulang pergi lalu kali, menjumlah menit lalu pukul selesai); pikir 2,5.
- Camar Badai & Bintang Jam, bos Raja Camar. Latar `THEMES.k3waktu`: dermaga senja, tiang perahu & tiang lampu berjam (`treeShape: 'jamTiang'`). Cerita intro & batu keenam; Bukit Timbang kini batu ketujuh. Materi bab 6 Kelas: Jam, Menit & Detik · Lama Waktu · Kilometer & Meter · Cerita Jarak & Waktu.
- Urutan peta kembali: Bukit Timbang `req: 'k3waktu'`. **Tempat yang sudah selesai tetap terbuka** (`State.unlocked`/`unlockedIn`), supaya anak yang sudah menamatkan Bukit Timbang di mq-v125 tidak terkunci.
- Uji: `node tools/uji-soal.js 300` aman; galeri Kelas 3 semua tampil; pertarungan (kenalan soal baru, papan angka, jam 112 px muat di 375×667 & 375×812), cerita & latar di iPad, urutan buka disimulasikan. SW `mq-v126`.

### 2026-12-22 — Peta 8 Laguna Pecahan (Kelas 3)
- **Peta 8 bisa dimainkan** (GDD §17): 4 soal baru:
  - `pecahanBaca`: gambar batang `Vis.frac` atau lingkaran `Vis.pie` (penyebut 2–10), bagian tak berwarna, pembilang/penyebut, nama pecahan ("tiga perempat" → 3/4); pikir 1,4.
  - `pecahanBanding`: penyebut sama, pembilang 1, senilai (1/2 = 2/4), paling besar/kecil; dua batang `Vis.fracPair`; pikir 1,5.
  - `pecahanJumlah`: jumlah & kurang berpenyebut sama, 1 − pecahan. Pengecoh: penyebut ikut dijumlah (5/14); pikir 1,6.
  - `pecahanCerita`: k/n dari x benda (dan sisanya), 2 langkah dengan bar model; pikir 2,5.
  Pilihan pecahan yang nilainya sama dengan jawaban (2/4 untuk 1/2) dibuang (`fracWrong`).
- Monster baru **Ubur Seperempat** (`jelly` dengan `slices`: kubah dibagi 4, seperempat emas) & Ubur Merah Jambu, bos Ratu Ubur-ubur. Latar `THEMES.k3pecahan`: gosong pasir, air toska, karang bercabang (`treeShape: 'karang'`). Cerita intro & batu kedelapan. Materi bab 8 Kelas: Membaca, Membandingkan, Jumlah & Kurang, Cerita Pecahan.
- Uji: `node tools/uji-soal.js 300` (49.200 soal) aman; galeri Kelas 3 semua tampil; pertarungan HP, cerita & latar iPad, urutan buka (setelah Bukit Timbang). SW `mq-v127`.

### 2026-12-22 — Cek balance XP/level/damage & Peta 9 Pulau Bentuk (Kelas 3)
- **Cek balance (tanpa mengubah angka):** simulasi menamatkan semua peta Kelas 1–3 (80% benar, perlengkapan terbaik saat itu). XP & level sehat: tiap peta baru ±2 level, pahlawan 2–3 level di bawah monster; peralihan Kelas 2 → 3 mulus. Temuan: Kelas 2–3 Normal mudah (monster 2–3 jawaban benar, bos 2–4, HP sisa 80–100%); `kelasMul[3]` belum ada sehingga Pahlawan/Legenda Kelas 3 lebih mudah dari Kelas 2; HP ribuan Kelas 3 (§14) belum dibuat. Saran (menunggu keputusan user): HP Kelas 3 Normal ×1,5, `kelasMul[3]` disetel bersama perlengkapan Kelas 3, tampilan HP/damage ×10.
- **Peta 9 bisa dimainkan** (GDD §17): soal `lingkaran`, `segitiga`, `isiKotak`, `bentukCerita` (rincian di GDD). Gambar baru `Vis.circ` (lingkaran dengan garis merah & label) dan `Vis.tri` (segitiga berlatar terang, label sisi; ukuran tetap di CSS supaya tampil di Safari). Monster baru Bintang Segitiga (`star` dengan `arms: 3`), Buntal Kuning, bos Raja Bintang. Latar `THEMES.k3bentuk`. Cerita intro & batu kesembilan + tantangan Penyihir ke Benteng Ujian. Materi bab 9 (4 pelajaran).
- Perbaikan umum: judul kotak pesan yang panjang ("Soal baru: Mencari Bilangan □!") dikecilkan otomatis sampai muat di pita (`UI.overlay`). Galeri sekarang memakai cara pengecilan kata yang sama dengan pertarungan (`fitWords`) dan menandai merah kata yang keluar dari tombol.
- Uji: `node tools/uji-soal.js 300` (51.300 soal) aman; galeri Kelas 3 semua tampil; pertarungan HP, cerita & pelajaran iPad, urutan buka (setelah Laguna Pecahan). SW `mq-v128`.

### 2026-12-22 — Angka ×10 Kelas 3 & Dungeon 1 Kapal Bajak Laut Kue
- **Angka ×10 di wilayah Kelas 3** (keputusan user, GDD §17): `Balance.angka = {3: 10}`, `Calc.angkaMul(kelas)`. Pertarungan di tempat Kelas 3 (Menara/Arena memakai kelas anak) menampilkan HP, damage, sembuh & ramuan ×10 (`N()` di battle.js); hitungan dan simpanan tidak berubah. Tanda **×10** di samping HP pahlawan (`#mulTag`). Cerita sekali `k3angka` (Pipo & Kiki: "tambah satu nol"). Karakter → Status: baris "🔟 Di Kelas 3 (×10)". Kelas 1–2 tetap angka kecil.
- **Dungeon Kapal Bajak Laut Kue** (`k3kapal`, setelah Hutan Kelapa, Lv 34–37, 6 ruang): monster baru Bajak Laut Kecil (`pirate`) & bos Raja Hiu Karet (`shark`), monster kunci Kelomang Emas, bahan khusus Mutiara Ribuan (senjata). Gambar luar (kapal berlayar kue), dalam, dek pertarungan (`treeShape: 'kapalKue'`, hiasan `cookies`). Cerita intro/kunci/penutup.
- **3 senjata Kelas 3:** Pedang Karang (toko), Tombak Trisula & Pedang Mutiara (Pandai Besi). Ikon baru: Mutiara Ribuan, 3 senjata.
- Uji: `node tools/uji-soal.js 150` aman; `node --check` semua JS; di browser (375×812 & 768×1024): ×10 di Kelas 3 (HP 980, monster 1.490, pukulan −80), Kelas 1 tetap HP 98 tanpa tanda; kartu & detail dungeon, penghuni, cerita intro/kunci/penutup, pertarungan dungeon, Toko & Pandai Besi. Bos dan peti harta belum dicoba sampai akhir (main otomatis terlalu lambat saat panel tersembunyi). SW `mq-v129`.

### 2026-12-22 — Dungeon 2 Gua Kerang Raksasa & pelindung Kelas 3
- **Dungeon Gua Kerang Raksasa** (`k3kerang`, setelah Gua Sisa, Lv 39–42, 6 ruang): soal pembagian & bagi bersisa. Monster baru Kerang Mutiara & bos Kerang Raksasa (tubuh `clam`), Kelomang Merah, monster kunci Gurita Tinta. Bahan khusus Karang Merah (pelindung). Gambar luar (gua batu, kerang raksasa membuka-tutup, karang, gelembung cincin), dalam, pertarungan gua bawah laut. Cerita intro/kunci/penutup. Ikon 🦪.
- **3 pelindung Kelas 3:** Perisai Tempurung (toko), Perisai Sisik & Perisai Karang Merah (Pandai Besi), ikon baru + ikon Karang Merah.
- Uji: `node tools/uji-soal.js 150` aman; `node --check` semua JS; browser 768×1024: kartu & gambar dungeon, monster, cerita tiga adegan, pertarungan (HP ×10: 1.020), Toko & Pandai Besi. Bos & peti harta belum dimainkan sampai akhir. SW `mq-v130`.

### 2026-12-23 — Dungeon 3 Mercusuar Jam & aksesori Kelas 3
- **Dungeon Mercusuar Jam** (`k3mercusuar`, setelah Bukit Timbang, Lv 42–45, 6 ruang): soal waktu, km, berat & diagram batang. Monster baru Kabut Kecil & bos Raja Kabut (tubuh `fog`), Camar Badai, monster kunci Bintang Jam. Bahan khusus Lensa Mercusuar (aksesori). Gambar luar (mercusuar berbelang, jam berputar, lampu berkedip, kabut lewat), dalam, pertarungan malam berkabut. Cerita intro/kunci/penutup. Ikon 🏮 digambar sebagai mercusuar.
- **2 aksesori Kelas 3:** Kalung Mutiara & Kompas Nakhoda (Pandai Besi), ikon baru + ikon Lensa Mercusuar. Power: Kalung Mutiara 180, Kompas Nakhoda 212 (Mahkota Salju Kelas 2: 194).
- Uji: `node tools/uji-soal.js 150` aman; `node --check` semua JS; browser 768×1024: gambar luar, monster, ikon, cerita tiga adegan, pertarungan (HP ×10: 1.060), Pandai Besi. Bos & peti harta belum dimainkan sampai akhir. SW `mq-v131`.

### 2026-12-23 — Dungeon 4 Istana Karang, perlengkapan terkuat & kostum Kelas 3
- **Dungeon Istana Karang** (`k3istana`, setelah Pulau Bentuk, Lv 45–48, 7 ruang): soal pecahan & bentuk. Monster baru Kuda Laut & bos Raja Kuda Laut (tubuh `seahorse`), Bintang Segitiga, monster kunci Ubur Seperempat. Bahan Sisik Naga Laut. Gambar luar (istana karang bawah laut, sinar, ikan, gelembung), dalam, pertarungan aula karang. Cerita intro (Ratu Ubur-ubur minta tolong), kunci, penutup. Ikon 🪸.
- **Perlengkapan terkuat:** Pedang Naga Laut, Perisai Naga Laut, Mahkota Laut (Pandai Besi). Ikon baru + ikon Sisik Naga Laut.
- **3 kostum kepala** di Toko Fashion Kelas 3: Topi Nakhoda, Helm Penyelam, Mahkota Karang (gambar di hero.js).
- Semua 4 dungeon Kelas 3 & perlengkapannya selesai. Berikutnya: setel balance Kelas 3, lalu Benteng Ujian & ending3.
- Uji: `node tools/uji-soal.js 150` (29.400 soal) aman; `node --check` semua JS; browser 768×1024: gambar luar, monster, ikon, kostum, cerita tiga adegan, pertarungan (HP ×10: 1.120), Pandai Besi & Toko Fashion. Bos & peti harta belum dimainkan sampai akhir. SW `mq-v132`.

### 2026-12-24 — Balance Kelas 3
- **Simulasi** (80% benar, perlengkapan Kelas 3 yang bisa didapat saat itu, tanpa upgrade): sebelum disetel, bos Normal Kelas 3 kalah dengan 2 jawaban benar, dungeon ⭐⭐⭐ sisa HP 55–98% (Kelas 2: perlu ramuan), Pahlawan/Legenda Kelas 3 memakai pengali Kelas 1 (bos 2–3 jawaban). Penyebab: HP monster tumbuh lurus (×1,4 dari peta 1 ke 9), serangan pahlawan ×1,8 karena senjata Kelas 3 meloncat.
- **Disetel (disetujui user):** `Balance.wilayah[3]` HP monster ×1,5 & damage ×1,3 di semua peta, dungeon & ujian Kelas 3 (`Calc.areaMods`, battle.js; Menara & Arena tidak); `kelasMul[3]` Pahlawan HP ×1,6 / damage ×1,7, Legenda ×2,3 / ×2,3; senjata Kelas 3 +28/+31/+36/+42, perisai Kelas 3 HP +95/+105/+125/+150 & Pertahanan +17/+19/+22/+26; aksesori tetap.
- **Hasil simulasi:** Normal monster 2–3 jawaban, bos 3–4, sisa HP 43–100%; dungeon ⭐ 78–100%, ⭐⭐⭐ perlu ramuan/upgrade; bos Pahlawan 4–5 jawaban, Legenda 6–7 (setara Kelas 2). XP, level & Menara tidak berubah.
- Uji: `node tools/uji-soal.js 100` aman; `node --check` semua JS; browser: monster Kapal Bajak Laut Kue Lv 34 HP 1.970 (= 197 ×10, sama dengan simulasi), monster Kelas 2 tetap (Pabrik: 67). SW mq-v133.

## Catatan dari anak (isi setelah anak bermain)
- 2026-11-24: terasa kurang menantang → ditambah HP & serangan musuh berwaktu.
