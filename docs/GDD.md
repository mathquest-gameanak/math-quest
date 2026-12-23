# Math Quest — Game Design Document (GDD)

> Dokumen hidup. Ubah di sini dulu sebelum mengubah kode.
> Status: **draf v0.1** (2026-11-24). Fokus: **Dunia A, Kelas 1**.

## 1. Ringkasan

| | |
|---|---|
| **Konsep** | RPG pixel art 2D: anak berpetualang, melawan monster dengan menjawab soal matematika |
| **Pemain** | Anak SD kelas 1 (6–7 tahun). Kelak kelas 1–12 |
| **Platform** | Web di HP (portrait), bisa diinstal (PWA), jalan offline |
| **Bahasa** | Bahasa Indonesia |
| **Modal** | Nol. Tanpa server, tanpa library berbayar, hosting gratis |

### Prinsip desain (wajib dipegang)
1. **Tidak ada game over.** Salah menjawab tidak dihukum (tunjukkan jawaban benar). Tapi kalau HP habis, pahlawan **pingsan**: istirahat beberapa menit + wajib menyelesaikan pelajaran singkat (lihat §5), supaya kalah = belajar dulu, bukan langsung main lagi.
2. **Salah = kesempatan belajar.** Setiap jawaban salah menampilkan jawaban benar, dan nanti juga *petunjuk bergambar*.
3. **Sedikit teks, banyak gambar.** Anak kelas 1 baru belajar membaca: pakai ikon, angka besar, dan soal yang dibacakan (suara).
4. **Sesi pendek.** Satu sesi main yang memuaskan ±10–15 menit.
5. **Sesuai kurikulum.** Materi mengikuti Capaian Pembelajaran Kurikulum Merdeka.
6. **Orang tua yang membeli.** Laporan perkembangan anak harus jelas dan jujur.

## 2. Struktur dunia

Satu **dunia** = satu **fase** Kurikulum Merdeka. Satu **kelas** = satu wilayah berisi beberapa field.

| Dunia | Fase | Kelas | Tema (usulan) | Status |
|---|---|---|---|---|
| A | A | 1–2 | Lembah Hijau (padang, hutan, danau) | **Kelas 1 dikerjakan** |
| B | B | 3–4 | Gurun & oasis | nanti |
| C | C | 5–6 | Pegunungan salju | nanti |
| D | D | 7–9 | Kota pelabuhan & laut | nanti |
| E | E | 10 | Kerajaan langit | nanti |
| F | F | 11–12 | Observatorium bintang | nanti |

## 3. Materi Kelas 1 → field

Sumber: Capaian Pembelajaran Matematika Fase A. **Perlu dicocokkan dengan daftar isi buku sekolah anak** (foto daftar isinya, lalu sesuaikan tabel ini).

| # | Field | Rek. level | Materi | Musuh (usulan) |
|---|---|---|---|---|
| 1 | Padang Hitung | 1–3 | **Bab 1** Bilangan 1–10: membilang, membandingkan (> < =), urutan, bilangan urutan (ke-1, ke-2, …) | Lendir Hijau, Lendir Air · bos Raja Lendir |
| 2 | Hutan Tambah-Kurang | 3–5 | **Bab 2–3** Tambah & kurang s/d 10, isi kosong, pasangan bilangan, penjumlahan berulang, tambah/kurang nol, hubungan + dan −, soal cerita | Jamur Nakal, Jamur Ungu · bos Raja Jamur |
| 3 | Bukit Bentuk | 5–7 | **Bab 4** Bangun datar: mengenal, mengelompokkan menurut bentuk, mengurai & menyusun; (+ bangun ruang & pola sebagai tambahan) | Lendir Batu, Jamur Batu · bos Raja Batu |
| 4 | Danau Dua Puluh | 7–10 | **Bab 5–6** Bilangan 11–20 & nilai tempat (10 dan sekian), membandingkan & mengurutkan, tambah & kurang s/d 20 (strategi buat 10, dobel), soal cerita | Lendir Air, Kelelawar Ungu · bos Raja Kelelawar |
| 5 | Lembah Ukur | 9–12 | **Bab 7** Membandingkan & mengukur panjang (satuan kotak) | Kelelawar Daun, Jamur Kayu · bos Raja Jamur Kayu |
| 6 | Menara Data | 11–14 | **Bab 8** Diagram: mengelompokkan data, tabel turus, diagram gambar | Kelelawar Malam, Lendir Ungu · bos Raja Malam |
| ★ | Kastil Ujian | 15 | **Ujian Naik Kelas**: campuran semua materi | Bos: Raja Naga Api |

Setiap area = **jalur 5 titik**: 1 → 2 → ⭐ mini bos → 4 → 👑 bos area (menjatuhkan bahan langka). Pahlawan berjalan dari titik ke titik di latar bergerak; level musuh naik dari level awal ke level akhir area. Setelah bos kalah: *Ulangi area* atau kembali ke peta. Dungeon memakai cara yang sama (ruang demi ruang). Arena Latihan tetap tanpa akhir (bos tiap monster ke-5).

**📜 Peti Teka-teki** (2026-11-26): kadang (balance `chest`) muncul di jalur area setelah titik 2 atau 4, paling banyak 1 per jalan. Isinya soal teka-teki **tanpa waktu**: bilangan misteri ("Aku lebih dari 5 dan kurang dari 7"), kotak kembar (□ + □ = 8), pola loncat 2/5, hitung mundur, cerita dua langkah. Salah = tombol itu mati + petunjuk, coba lagi tanpa hukuman. Benar pertama kali: 6 koin + 2 bahan area; setelah mencoba lagi: 2 koin.

### Jenis soal (bertahap dibuat)
- **Pilihan ganda 4 tombol** (sudah ada): hitungan.
- **Hitung gambar**: "Ada berapa apel?" (sprite apel 1–10).
- **Bandingkan**: pilih `>`, `<`, atau `=`.
- **Isi yang kosong**: `3 + _ = 5`.
- **Kenali bentuk**: "Mana yang segitiga?" (4 gambar).
- **Puluhan & satuan**: ikatan 10 lidi + lidi lepas → berapa?
- **Lebih panjang**: dua benda, pilih yang lebih panjang.
- **Pasangan bilangan** (2026-11-26): diagram number bond (keseluruhan di atas, dua bagian di bawah, satu "?") dan "Berapa lagi jadi 10?" dengan bingkai sepuluh. Petunjuk: titik dua warna / kotak kosong bingkai sepuluh.
- **Soal cerita** (2026-11-26): 1–3 kalimat pendek dengan tokoh cerita (Kiki, Momo, Kakek, Kapten) dan benda (apel, bintang, koin, batu, jamur, ramuan). Jenis: digabung, sisa, punya berdua, selisih "lebih banyak", dan perubahan yang tidak diketahui. Selalu dibacakan otomatis (`think.storySpeak`), termasuk soal pikir (pengali 3). Petunjuk setelah salah = **model batang** (cara Singapore Math).

## 4. Sistem level & kelas

Dua angka yang **terpisah**:

- **Level karakter** naik dari XP bertarung. Tidak dibatasi. Menaikkan HP/hati dan membuka equipment.
- **Kelas** hanya naik lewat **Ujian Naik Kelas**. Lulus ujian membuka wilayah kelas berikutnya.

Aturan agar level tetap seimbang:
- Field punya **rekomendasi level**. Kelas 1: **Normal ≈ Lv 1–15, Pahlawan ≈ Lv 16–30, Legenda ≈ Lv 31–40** (ditetapkan orang tua 2026-11-26 setelah bermain). Level monster di Pahlawan/Legenda = level Normal dipetakan ke rentang itu (`heroMode.lv`, `legendMode.lv`). Rentangnya terbentuk dari field, bukan batas keras: XP dikurangi bila pemain ≥ 2 level di atas monster.
- Musuh yang levelnya jauh di bawah pemain memberi XP lebih sedikit (minimal 1). Anak terdorong maju tanpa dilarang mengulang.
- Ujian bisa diulang tanpa hukuman. Kalau gagal, game menunjukkan topik yang perlu dilatih.
- **Tes penempatan** (opsional) di awal: anak yang sudah mahir bisa langsung mulai dari kelas yang lebih tinggi.
- Dunia lama selalu bisa dikunjungi. Sesekali muncul **musuh pengulangan** dari topik yang sering salah.
- **Lencana Mahir per jenis soal** (2026-12-22, `balance.mastery`): tujuan selain naik level. Dihitung dari jawaban terakhir jenis itu (di mana pun: pertarungan, Kelas, Latihan Teman, peti): 🥉 **Perunggu** = 7 benar dari 10 terakhir, 🥈 **Perak** = 17 dari 20, 🥇 **Emas** = 19 dari 20. Lencana **tidak pernah hilang** (yang tercatat = terbaik, `S.mastery`). Tampil di 🎓 Kelas (tiap pelajaran & bab), Karakter → Kemampuan (dengan "menuju lencana berikutnya"), dan Laporan Orang Tua. Lencana baru → tulisan melayang + bunyi di pertarungan, pesan di layar selesai Kelas. Medali: **Murid Rajin** (5 jenis 🥉), **Juara Kelas** (5 jenis 🥇). Simbol sengaja bukan ⭐ (sudah dipakai Bintang Misi, mini bos & tingkat dungeon).

## 5. Pertarungan

- Pemain dan monster sama-sama punya **HP**. Jawaban benar = serangan. **3 benar beruntun = kombo kritis** (2× damage).
- **Musuh menyerang berwaktu**: bar ⚡ terisi selama soal tampil; saat penuh, musuh menyerang. Jeda acak per jenis monster (kelelawar 1,5–3 dtk, lendir 2,5–4,5, jamur 3–5, batu 4–6, naga 3,5–5,5) × *pace* area (soal yang butuh berpikir lebih lama → musuh lebih lambat). Bos sedikit lebih lambat tapi 1,5× lebih kuat.
- Waktu musuh berhenti saat animasi, saat ada pesan, saat soal dibacakan (🔊), dan saat aplikasi tidak terlihat.
- Jawaban salah = musuh langsung menyerang, kombo hilang, jawaban benar ditunjukkan.
- **Soal cepat vs soal pikir** (2026-11-26): tiap jenis soal punya pengali waktu (`balance.think.time`). Fakta dasar (tambah/kurang/bandingkan) = 1: bar musuh normal, KILAT ≤ 2 detik. Soal yang perlu dipikir lebih lama (isi kosong, puluhan, panjang ±1,5) membuat **damage musuh lebih kecil** (dibagi pengali, `think.soft`) dan batas KILAT lebih panjang; kecepatan serangan tetap normal supaya pertarungan tetap terasa (pilihan orang tua 2026-11-26, `think.slow` 0). Soal cerita tidak lagi dibacakan otomatis (suara bawaan HP/laptop beraksen aneh); tombol 🔊 tetap ada. **Soal pikir** (pola, ukur, soal cerita; pengali ≥ 2): tanpa bar KILAT, muncul tanda "🧠 serangan musuh lebih lemah, yang penting teliti", dan jawaban benar selalu menjadi serangan **TELITI!** (damage ×1,5). Tujuannya: anak dihargai karena teliti, tidak didorong menebak cepat. Kelas lanjutan akan punya lebih banyak soal pikir.
- **Angka kecil** (keputusan 2026-11-25): semua HP & damage di bawah 100 dan damage **tetap (tidak acak)**, supaya anak bisa ikut berhitung ("HP 15, pukul 5, tinggal 10"). Kritikal = **×2**.
- Damage musuh = 2 + 0,55 × level monster (dibulatkan) × kekuatan monster − Pertahanan (minimal 1): Lv 1 ≈ 3, Lv 15 ≈ 10, Lv 30 ≈ 19, Lv 40 ≈ 24. **Monster batu** (Lendir Batu, Jamur Batu, Raja Batu): lambat, kekuatan 1,5, **keras**: damage pemain ×0,7 (teks "🛡️ Keras!"), HP ×0,85 (`tahan`/`hpMul` di data.js). **Kategori monster** (`balance.js kategori`, sejak 2026-11-27): Biasa; Terbang (cepat, pukulan ringan: kelelawar, awan); Keras (kebal, pukulan keras, lambat: batu, siput); Logam (cukup kebal, pukulan keras, agak lambat: robot). Tampil di Buku Monster. Mengalahkan monster memulihkan 20% HP (kecuali di dungeon).
- HP monster = 12 + 3,5 × level: Lv 1 = 16, Lv 15 = 65, Lv 30 = 117, Lv 40 = 152 (bos ×1,5). Monster butuh ±3–5 pukulan.
- HP habis = **Pahlawan Pingsan** (2026-11-26, permintaan orang tua): semua pertarungan terkunci `knockout.lockMin` menit (bawaan 2) DAN sampai anak menyelesaikan 🎓 pelajaran tentang jenis soal yang paling sering salah di pertarungan itu (kartu materi bergambar → latihan tanpa waktu, benar 3 kali). Hitung mundur tampil di beranda. Bila `lockMin` 0 dan `mustLearn` 0: kembali ke cara lama (istirahat sebentar, HP penuh). Pelajaran juga bisa dibuka kapan saja dari ikon 🎓 **Kelas** di beranda. Layar Kelas digambar sebagai ruang kelas: materi & latihan tertulis di papan tulis hijau, Kakek Bilang berdiri menunjuk papan dengan tongkat, pahlawan duduk di bangku depan bersama monster-monster yang pernah ditemui (easter egg: ikut belajar & melompat bersorak saat jawaban benar).
- Ujian Naik Kelas: musuh tidak menyerang.
- **Soal menyesuaikan kelemahan** (2026-12-22, `balance.adapt`): tiap jenis soal menyimpan 20 jawaban terakhir (`stats[jenis].r`). Di pertarungan biasa (bukan ujian), jenis soal dipilih berbobot `1 + 2 × (salah/jumlah)` bila sudah ≥ 5 jawaban, jadi jenis yang sering salah muncul sampai 3× lebih sering. Soal yang salah **diulang** 2 soal kemudian (jenis sama, angka baru, tulisan "🔁 Soal seperti tadi. Kamu pasti bisa!"), antrean maks 3.
- **Kenalan jenis soal baru** (2026-12-22): saat jenis soal yang belum pernah dijawab muncul di pertarungan (bukan ujian/peti) dan punya materi di 🎓 Kelas, kartu materinya tampil dulu (maks 3: "Soal baru: …!" → Lanjut → Ayo coba!). Waktu musuh berhenti selama kartu tampil.
- **Soal ketik sendiri** (2026-12-22, `balance.ketik`, Kelas 2 ke atas): pilihan ganda bisa ditebak, jadi sesekali jawaban diketik dengan papan angka (1–9, 0, hapus, OK; keyboard laptop juga bisa). Hanya untuk soal berjawaban angka (bukan "Mana…", bukan pilihan bergambar/kata) dan hanya untuk jenis yang **sudah dikuasai** (≥ 60% benar dari ≥ 5 jawaban terakhir): jenis yang masih lemah tetap pilihan ganda supaya anak belajar dulu. Peluang 30% per soal; tidak di ujian, peti, dan soal ulangan. Tanpa KILAT; serangan musuh selama soal ketik lebih lemah (pengali waktu ×1,5). Benar = **✍️ JITU!** (pasti kritikal). Salah = jawaban benar ditunjukkan seperti biasa. Orang Tua bisa mematikannya (**Soal ketik sendiri**).

### Status pemain
- HP maks = 20 + 2 × (level − 1) + 3 × poin HP + equipment (Lv 1 = 20, Lv 10 = 38, Lv 20 = 58).
- Serangan = 5 + ½ × (level − 1) (dibulatkan ke bawah) + poin ATK + equipment (Lv 1 = 5, Lv 10 = 9, Lv 20 = 14). Pertahanan = poin DEF + equipment (1 poin = −1 damage musuh, sejak 2026-11-27).
- Setiap naik level: **+1 poin status**, dibagi sendiri di layar Karakter (HP / Serangan / Pertahanan). Simpanan lama: poin dikembalikan sekali untuk dibagi ulang.
- Semua angka di `js/balance.js`, bisa dicoba dari Orang Tua → Atur Angka.
- Mengalahkan monster = XP + drop item.
- **Petunjuk bergambar** (nanti): setelah salah, muncul bantuan visual (titik-titik, garis bilangan, ikatan lidi).
- **Soal dibacakan** (nanti): tombol 🔊 memakai suara bawaan HP (Web Speech API, gratis).

## 6. Item & equipment (dengan unsur matematika)

| Sistem | Cara kerja | Matematika yang dilatih |
|---|---|---|
| **Koin** | Satu jenis koin (sudah dibuat). Nanti mungkin: perunggu (1), perak (5), emas (10), 10 perunggu = 1 emas | Membilang, puluhan & satuan |
| **Bahan** | Drop monster: lendir, sayap, spora, batu kotak, sisik… | Menghitung koleksi |
| **Crafting (Pandai Besi)** | "Butuh 7 sayap, punya 4. Kurang berapa?" Jawab benar → bisa membuat | Pengurangan, kalimat matematika |
| **Toko** | Harga dalam koin, harus dijumlah dan dihitung kembaliannya | Penjumlahan & pengurangan |
| **Senjata bertopik** | *Pedang Penjumlah*: +damage di soal tambah. *Palu Pengurang*, *Tongkat Bentuk*… | Mendorong latihan topik lemah |
| **Pelindung** | Menambah hati maksimal (+1) | — |
| **Aksesori** | Efek: petunjuk lebih sering, XP +10%, koin +1 | — |
| **Bandingkan statistik** | "Pedang A +12, Pedang B +9. Mana lebih kuat?" | Membandingkan bilangan |

Slot equipment: **senjata, pelindung, aksesori**.

**Bahan khusus dungeon** (2026-11-25): setiap dungeon punya satu bahan khusus untuk satu slot. Bahan ini didapat dari peti harta (2 / 3 / 4 di ⭐ / ⭐⭐ / ⭐⭐⭐) dan dari monster kuncinya.

| Dungeon | Bahan | Equipment (Pandai Besi) |
|---|---|---|
| Gua Pola | Kristal Pola | Pedang Kristal (ATK +5) → Pedang Pahlawan (ATK +8) |
| Kapal Karam | Mutiara Laut | Perisai Mutiara (HP +15, DEF +3) → Perisai Pahlawan (HP +25, DEF +5) |
| Perpustakaan Tua | Tinta Bintang | Jimat Tinta (krit +10%, XP +30%) → Mahkota Bijak (krit +20%, krit dmg +50%, koin +2) |

Lingkaran yang diharapkan membuat anak terus main dan belajar: **dungeon lebih sulit → bahan lebih banyak → equipment lebih kuat → bisa mengalahkan Mode Pahlawan / ⭐⭐⭐**.

## 7. Kota & misi

**Kota Kelas 1: Desa Bilangan.** Berupa layar ilustrasi; bangunan diketuk untuk masuk (lebih mudah di HP daripada berjalan di peta).

**Desa yang bisa dijelajahi (2026-12-02, tahap 1).** Layar **🏡 Desa** dari Beranda (Beranda tetap ada). Desa tampak atas (pixel art, gaya latar Kelas 2: palet tenang, dekorasi sedikit). **Ketuk tempat mana pun → pahlawan berjalan ke sana** (jalur menghindari bangunan, kamera mengikuti); tanpa tombol arah supaya mudah untuk anak 6–7 tahun. **Ketuk bangunan → pahlawan berjalan ke pintunya, lalu masuk** ke layar yang sudah ada. Nama bangunan memakai huruf tebal biasa (bukan pixel). Tombol ◀ dari bangunan kembali ke desa.
- Bangunan: Gerbang Petualangan (Peta), Gua (Dungeon), Sekolah (Kelas), Toko, Pandai Besi, Rumah Kakek (Misi Harian), Perpustakaan (Buku Monster), Aula Medali, Pohon Kiki (Teman), papan Hari Ini, papan Bangun Desa. Kristal Angka di tengah alun-alun.
- **Bangun Desa terlihat di desa:** 10 bangunan Bangun Desa punya lahan sendiri; yang belum dibangun tampil sebagai lahan kosong bertanda 🧱.
- Pertarungan tidak berubah. Tahap berikutnya (nanti): warga yang bisa diajak bicara (soal ringan), Kiki ikut berjalan, desa Kota Seribu untuk Kelas 2.

| Bangunan | Fungsi |
|---|---|
| Rumah Kepala Desa | Misi cerita per field |
| Pandai Besi | Crafting & upgrade equipment |
| Toko | Ramuan (isi hati), bahan |
| Sekolah | Latihan bebas (pilih topik) & **Ujian Naik Kelas** |
| Papan Misi | 3 misi harian (contoh: "Kalahkan 5 Lendir", "Jawab 10 soal kurang dengan benar") |
| Gerbang | Peta dunia → pilih field |

**Peta dunia**: jalur bertitik yang menghubungkan field. Field berikutnya terbuka setelah bos field dikalahkan.

**Dungeon**: tantangan khusus tanpa isi ulang HP di tengah jalan, beberapa ruangan beruntun, hadiah peti. Tiap dungeon punya materi sendiri (Gua Pola: pola & bentuk; Kapal Karam: tambah & kurang s/d 20; Perpustakaan Tua: puluhan, urutan & bandingkan s/d 100).
- Dibuka dari tombol **🏰 Dungeon** di bilah bawah (bukan dari peta). Tampilan ala game kekinian (2026-11-26): satu kartu per dungeon dengan **pemandangan luar yang bergerak** (Gua Pola: Momo bersembunyi gemetar di balik batu, Penjaga Pola mengintip dari mulut gua; Kapal Karam: Kapten Kumis cemas di pantai, kepiting mengintip dari lubang kapal; Perpustakaan Tua: Hantu Buku sedih di luar, Hantu Kertas mengintip dari jendela, buku beterbangan) + info dasar (cerita, materi, ruang, level, bahan khusus) + bintang yang sudah didapat; yang belum terbuka tampil gelap dengan syaratnya. Ketuk kartu → halaman dungeon: **lorong dalam bergerak** (obor, bos & peti di ujung, monster kunci), daftar penghuni, pilihan tingkat ⭐/⭐⭐/⭐⭐⭐ (Mudah/Sulit/Sangat Sulit) dengan isi peti hartanya, lalu tombol Masuk. Aturan (HP tidak pulih, dll.) ada di tombol ⓘ di judul. Gambar di `js/dungeonart.js`.
- **Tingkat ⭐ / ⭐⭐ / ⭐⭐⭐** (seperti bintang di game anak): soal sama, musuh lebih tinggi levelnya & lebih cepat, hadiah peti lebih besar (×1 / ×1,5 / ×2). Tingkat berikutnya terbuka setelah tingkat sebelumnya selesai. Tanpa energi, timer, atau peringkat.

**Mode Pahlawan ⭐⭐** (petualangan utama, terbuka setelah lulus Ujian Naik Kelas): area & soal sama, musuh Lv 16–30, HP ×1,15, damage ×1,15, menyerang lebih cepat (jeda ×0,8), koin ×2. Dungeon ⭐⭐ (+7 level) & ⭐⭐⭐ (+16 level) cocok dimainkan di tahap ini untuk mengumpulkan bahan equipment terbaik. Peta ikut berubah suasana: Pahlawan = senja merah membara, Legenda = badai ungu berkilat. Pilihan tingkat di peta berupa **dropdown**: Normal / Pahlawan / Legenda selalu terlihat, yang belum terbuka bergembok dengan syaratnya. Di Pahlawan & Legenda area terbuka **berurutan lagi dari Padang Hitung**, lalu Kastil Ujian tingkat itu. Ujian Pahlawan/Legenda: Raja Naga **menyerang** (berwaktu); lulus = hadiah & membuka tingkat berikutnya, bukan syarat naik kelas (naik Kelas 2 cukup lulus ujian Normal). Medali "Pahlawan Sejati" untuk mengalahkan keenam bos area di Mode Pahlawan.

**Tahap 5 (2026-11-25)**
- **Dua monster sekaligus**: muncul di Mode Pahlawan (titik 4), Legenda (titik 2 & 4), dungeon ⭐⭐ (ruang sebelum bos) dan ⭐⭐⭐ (beberapa ruang). Masing-masing punya HP & bar serangan sendiri. Jawaban benar memukul monster yang ditandai ▼; ketuk monster (atau panelnya) untuk ganti sasaran. Bila sasaran kalah, sasaran pindah otomatis. Jawaban salah = monster sasaran menyerang.
- **Mode Legenda ⭐⭐⭐** (petualangan utama): terbuka setelah lulus Ujian Pahlawan (6 bos Pahlawan + ujiannya). Musuh Lv 31–40, HP ×1,3, damage ×1,4, jeda ×0,65, koin ×3. Sangat sulit tanpa equipment terbaik dari dungeon yang sudah ditingkatkan, terutama Menara Seratus & ujiannya. Dipilih dari dropdown tingkat di peta. Medali "Legenda Matematika".
- **Tingkatkan equipment +1 sampai +10** (Pandai Besi → Tingkatkan; +10 sejak 2026-11-26, sengaja mahal): bahan khusus dungeon sesuai slot (senjata: Kristal Pola, pelindung: Mutiara Laut, aksesori: Tinta Bintang), koin & Mahkota Kecil menurut tabel `upgrade` di balance.js (bahan 1→10, koin 10→260, Mahkota mulai +4; total ke +10: 55 bahan, 1055 koin, 11 Mahkota per perlengkapan). Tiap tingkat +1..+5: senjata Serangan +1; pelindung HP +3 & Pertahanan +½; aksesori kritikal +2% & damage kritikal +5%. Tingkat +6..+10 memberi efek dobel (🔥). Medali "Tempa Legenda" untuk +10. Ada soal hitungan sebelum meningkatkan ("Serangan 6 naik 1, jadi berapa?").

**Halaman utama**: Buku Monster, Misi, Medali berupa ikon kecil bertumpuk di kiri di bawah kartu nama (ada tanda merah bila ada yang baru). Ikon Pandai Besi juga di situ. Bilah bawah (5): Tas, Karakter, **Beranda (tengah)**, Dungeon, Toko.

## 8. Laporan Orang Tua

- Dibuka lewat *gerbang orang tua* (soal untuk orang dewasa, mis. `7 × 8`).
- **Tiga tab** (dirapikan 2026-12-22): **📊 Laporan** (Ringkasan, Saran, 7 Hari Terakhir, Kemampuan per Jenis Soal), **⚙️ Pengaturan** (🎓 Cara Belajar: Mode Santai, Soal ketik sendiri, Bacakan soal · ⏰ Waktu & Uang Saku · 🎵 Suara: volume, Musik baru, Coba Suara · ✨ Tampilan: Tampilan Petualangan, Kurangi getar & kilatan), **💾 Data** (Cadangkan, Pulihkan, 🦸 Karakter: Mulai di Kelas 2 (hilang setelah Kelas 2), Atur ulang poin · 🧪 Eksperimen terlipat: Buka semua peta, Atur Angka, Contoh tampilan · Hapus semua progress). Titik merah pengingat cadangan juga tampil di tab Data. Pesan tombol melayang di bawah layar & hilang sendiri.
- Isi: penguasaan per topik (% benar), topik yang sering salah, waktu bermain per hari, kemajuan kelas.
- Data tersimpan di HP saja (tidak dikirim ke mana pun).
- **Pengaman simpanan** (2026-12-22): game meminta simpanan permanen (`navigator.storage.persist`). Data Permainan menampilkan "💾 Cadangan terakhir: …" dan saran memasang di Layar Utama bila browser belum menjamin simpanan. Bila level ≥ 5 dan cadangan terakhir > 7 hari / belum pernah, tombol Orang Tua di Beranda diberi titik merah.
- Pengaturan orang tua: **Mode Santai** (musuh tidak menyerang berwaktu), **Bacakan soal otomatis**, **Kurangi getar & kilatan** (layar tidak bergetar/berkedip di pertarungan & cerita; otomatis nyala bila perangkat meminta gerak dikurangi). (Sudah dibuat.)

## 9. Seni & suara

- **Pixel art 2D**, palet terbatas 16 warna, garis tepi gelap.
  Keputusan 2026-11-24: tetap pixel art (sampel gaya kartun HD/SVG di `prototype/desain-hd.html` tidak dipakai).
- Sprite ditulis langsung di kode sebagai baris karakter, tanpa file gambar. Musuh biasa 16×16, bos 24×24, pahlawan 16×16.
- Latar digambar di kanvas resolusi rendah lalu diperbesar tanpa blur.
- **Teks dan angka tetap pakai font tebal yang mudah dibaca**, bukan font pixel kecil (pembacanya anak 6 tahun).
- **Ikon pengganti emoji** (2026-12-22, `js/emoji.js`): emoji bawaan perangkat berbeda di tiap HP/iPad (mis. 🪙), jadi 98 emoji yang sering dipakai digambar ulang sebagai ikon pixel 16×16 (palet game, garis tepi gelap). Pengamat DOM menukar emoji di semua teks dengan `<img class="emo">` secara otomatis; kode tetap menulis emoji biasa. Emoji tanpa ikon tetap emoji perangkat. Emoji baru yang sering tampil → tambahkan gambarnya di `emoji.js` (DRAW + MAP).
- Suara: efek chiptune dengan Web Audio API. Musik chiptune orisinal (audio.js SONGS): menu ceria, **Peta Petualangan mars bersemangat**, pertarungan/bos/dungeon/ujian, dan **musik cutscene per suasana** (tenang, Penyihir licik, sedih, menang) yang bisa berganti di tengah adegan.
- Musik MP3 (2026-12-04): lagu Ninja Adventure (CC0) menggantikan chiptune Kelas 1, Desa, dungeon, boss, ujian & cutscene; Kelas 2 tetap chiptune per peta. Orang Tua → **Musik baru** (Nyala/Mati); mati = semua kembali ke chiptune buatan sendiri.

## 10. Teknis

- HTML + CSS + JavaScript biasa, **tanpa library dan tanpa build**. Script klasik dengan namespace `MQ`, sehingga bisa dibuka langsung dari file maupun web.
- Progress di `localStorage` dengan nomor versi (`v`) supaya update game tidak merusak simpanan. Nanti: kode ekspor/impor simpanan untuk pindah HP.
- PWA (manifest + service worker) supaya bisa diinstal dan main offline.
- Hosting: GitHub Pages (gratis).

## 11. Rencana jualan (nanti, setelah terbukti)

- Dunia A Kelas 1 gratis. Buka fase berikutnya dengan sekali bayar (lebih disukai orang tua daripada langganan).
- Jual awal lewat web (itch.io / link pembayaran) agar tanpa biaya. Google Play butuh $25 sekali bayar, nanti saja kalau sudah ada pembeli.
- **Tanpa iklan dan tanpa chat**: aman untuk anak, dan menjadi nilai jual.
- Fitur online/multiplayer ditunda: butuh server berbayar dan moderasi, serta ada aturan perlindungan data anak (UU PDP).

## 12. Pertanyaan terbuka

- [ ] Nama game final (sementara "Math Quest"). Usulan: *Petualangan Angka*, *Kesatria Hitung*, *Negeri Bilangan*.
- [ ] Pahlawan: satu karakter tetap, atau anak bisa memilih (laki-laki/perempuan, warna)?
- [x] Cocokkan tabel materi (bagian 3) dengan buku sekolah anak (2026-11-26: buku *Matematika 1 SD/MI Kelas I*, Kurikulum Merdeka, 8 bab; metode ala Singapura: number bond, bar model, buat 10, dobel).
- [ ] Musik latar: perlu atau cukup efek suara?

## 13. Cerita

### Dunia & tokoh (orisinal)
- **Desa Bilangan** di Lembah Hijau. Di tengah desa ada **Kristal Angka** yang membuat semua angka rapi.
- **Kakek Bilang**: kepala desa, pemberi tugas.
- **Kiki**: burung hantu kecil, teman & pemandu pahlawan (kelak bisa jadi hewan peliharaan).
- **Penyihir Kusut**: penjahat lucu (tidak menakutkan) yang benci angka rapi. Ia memecah Kristal Angka menjadi **6 kepingan** dan menitipkannya pada para bos.

### Alur utama (Kelas 1)
1. **Prolog**: desa damai → malam, Penyihir Kusut memecah kristal → monster jadi nakal → Kakek meminta pahlawan mengumpulkan 6 kepingan; Kiki menemani.
2. **Tiap area**: cutscene pendek saat pertama masuk; setelah bos pertama kali kalah → dapat **kepingan kristal**.
3. **Menara Data** (kepingan ke-6): Penyihir Kusut muncul dan menantang ke Kastil Ujian.
4. **Kastil Ujian**: terbuka jika 6 area selesai (tanpa syarat level sejak 2026-11-25; tantangan lanjutan ada di Mode Pahlawan & Legenda). Sebelum ujian: Penyihir memerintah Raja Naga Api.
5. **Ending** (lulus): kristal utuh, Penyihir kabur, jalan ke Kelas 2 terbuka ("Bersambung…").

### Alur Kelas 2: Jam Besar Kota Seribu (2026-12-02)
- **Tempat:** Kota Seribu, di balik bukit Desa Bilangan. Di tengah kota ada **Jam Besar** di puncak Menara Jam; detaknya membuat robot, awan, dan siput di kota bekerja tertib.
- **Tokoh baru: Robo**, robot kecil baik hati penjaga Jam Besar (gambar `robo` di monsters.js, bukan monster).
- **Masalah:** Penyihir Kusut kabur ke Kota Seribu dan **mencabut angka 1–9 dari Jam Besar** (angka 10, 11, 12 tertinggal). Jam berhenti: robot jadi nakal, awan menurunkan hujan, petir & salju sembarangan, siput tersesat. Tiap raja di 9 peta menyimpan satu angka; beberapa raja Kelas 1 ikut dibawa Penyihir ("teman lama").
- **Peta 1 (Padang Seribu) intro = pembuka Kelas 2:** Kiki & pahlawan tiba, Robo minta tolong, Penyihir muncul sebentar. Tiap peta: intro singkat + setelah bos pertama kali kalah "Angka N kembali ke Jam Besar".
- **Peta 9:** angka 9 kembali, Penyihir menantang ke Istana Ujian. **Istana Ujian:** Penyihir & Raja Naga berbaju besi. **Lulus (ending2):** Jam Besar berdetak lagi, Penyihir kabur ("tunggu aku di Kelas 3!"), Bersambung.
- **Dungeon Kelas 2:** Pabrik Angka (teman-teman Robo tersangkut di mesin), Menara Jam (memanjat ke dalam Jam Besar, roda-rodanya macet), Gua Petir (baterai Robo habis, isi dengan petir), Istana Salju (air mancur kota membeku). Masing-masing intro, setelah monster kunci, dan akhir.
- Latar cutscene sementara memakai latar Kelas 1 yang mirip (sampai latar khusus Kelas 2 dibuat).

### Dungeon bercerita (putaran berikutnya)
Setiap dungeon punya cerita sendiri dengan cutscene di awal, setelah monster kunci, dan di akhir; bisa diulang untuk latihan, XP & bahan.

### Cutscene
- Latar pixel, tokoh masuk/berjalan, getar layar, kilatan, kilau; teks muncul huruf demi huruf; ketuk untuk lanjut; tombol "Lewati".
- Naskah di `js/story.js`. Suara opsional per baris: file `audio/vo/<id>.mp3` (daftar id di `docs/naskah-suara.md`), didaftarkan di `MQ.Story.VO`.

## 14. Skala angka dari Kelas 1 sampai Kelas 6 (rencana)

Progress pemain **terus berlanjut** antar kelas: level, equipment, medali, dan koleksi tidak di-reset. Besarnya HP & damage tumbuh mengikuti **rentang bilangan yang sedang dipelajari**, sehingga membaca HP dan damage juga menjadi latihan:

| Kelas | Rentang bilangan di sekolah | Level kira-kira | HP pahlawan | Damage |
|---|---|---|---|---|
| 1 | sampai 100 | 1–20 | 20–60 (gear sampai ±100) | satuan – puluhan kecil |
| 2 | sampai 1.000 | 20–40 | ratusan | puluhan |
| 3–4 | sampai 10.000 | 40–80 | ribuan | ratusan |
| 5–6 | sampai 1.000.000 | 80–120 | puluhan ribu | ribuan |

Cara membuatnya (nanti, saat Kelas 2 dikerjakan):
- `balance.js` diberi blok angka per kelas (HP dasar, HP per level, damage, dll.). Pertumbuhan **di dalam** satu kelas tetap lurus (mudah ditebak); lompatannya terjadi **antar kelas** (± ×5–10).
- Saat naik kelas, monster di wilayah baru langsung jauh lebih kuat, jadi equipment kelas lama terasa lemah. Equipment baru dibuat dari bahan & dungeon kelas itu, dengan pola yang sama: dungeon → bahan khusus → equipment kuat → Mode Pahlawan.
- Pahlawan juga ikut "naik skala" saat lulus ujian (bonus HP & serangan dasar kelas baru), supaya tidak terasa tertinggal.
- Angka besar ditampilkan dengan pemisah ribuan (12.500) sesuai cara menulis di buku sekolah.

## 15. Kelas 2 (rancangan disetujui 2026-11-27, belum dikodekan)
- **Materi:** buku Kemdikbud *Matematika SD Kelas II* (Kurikulum Merdeka) + metode ala Singapura. Isinya 17 bab + 2 bab tambahan. Rincian bab ada di `docs/RENCANA.md` §3.
- **Dunia:** cerita, peta, monster, equipment, fashion, dan item baru. **Monster: minimal setengahnya baru** di tiap kelas (sisanya boleh monster lama); Kelas 2: 15 monster baru (robot, siput, awan) mengisi 15 dari 28 slot. **9 peta**: Bilangan 1.000 · Berhitung & Jumlah Bersusun · Kurang Bersusun · Ukur & Data · Waktu & Uang · Perkalian 1–2 · Perkalian 3–4 · Bangun · Bilangan 10.000 & Pecahan. **4 dungeon** (dibuat 2026-11-27): Pabrik Angka (peta 1–3), Menara Jam (4–5), Gua Petir (6–7), Istana Salju (8–9). Lalu Kastil Ujian.
- **Peta (dibuat 2026-11-27):** tombol 🎒 Kelas di Peta membuka pilihan Kelas 1–6. Peta kelas atas **boleh diintip** kapan saja, tapi tempatnya baru bisa dimainkan setelah lulus Ujian Naik Kelas sebelumnya (`kelas` di data area, dicek di `State.unlocked`). Kelas yang belum dibuat: 🚧 Segera. Tombol yang sama juga ada di judul layar Dungeon (2026-12-05), supaya bisa ganti kelas dungeon/menara tanpa ke Peta. Sementara hanya tingkat Normal di Kelas 2.
- **Equipment & fashion (dibuat 2026-11-27):** 3 bahan monster + 4 bahan khusus dungeon, 2 barang Toko, 10 resep Pandai Besi (dasar ≈ Kelas 1 +10, ditingkatkan dengan bahan khusus Kelas 2), 3 kostum. Muncul setelah lulus Kelas 1.
- **Tingkat:** setiap kelas punya Normal / Pahlawan ⭐⭐ / Legenda ⭐⭐⭐ seperti Kelas 1. Pahlawan kelas K terbuka setelah lulus ujian Normal kelas K, Legenda setelah lulus ujian Pahlawan kelas K (`State.modeOpen`, `Calc.modeCfg`, `kelasLv` di balance.js). Ujian Kelas 2 = Istana Ujian (18 soal, lulus ≥ 14), dibuka setelah 9 peta selesai.
- **Level:** satu level terus naik, tidak di-reset. Kelas 2 Normal Lv 16–30, Pahlawan 31–45, Legenda 46–55.
- **Level monster (diputuskan 2026-12-02, berlaku di semua kelas):**
  - **Normal:** level monster **tetap per area** (konsep "area Lv 16–17"). Anak berlevel tinggi boleh menang mudah: tantangan Normal adalah materi baru.
  - **Pahlawan & Legenda:** level area tetap berlaku, tapi ada **batas bawah** dari level anak: Pahlawan = maks(level area, level anak) ("musuh setara kamu"), Legenda = maks(level area, level anak + 3) ("musuh lebih kuat dari kamu"). Anak yang bermain sesuai alur tidak merasakan perubahan; batas bawah hanya aktif bila anak jauh di atas level area. Angka 0 / +3: `heroMode.lvFloor` / `legendMode.lvFloor` (balance.js, Atur Angka). Berlaku juga untuk naga di ujian Pahlawan/Legenda. Dungeon tidak berubah.
  - Akibatnya di Legenda, menambah level saja tidak cukup: kuncinya equipment kelas itu yang ditingkatkan di Pandai Besi.
- **XP:** monster di area yang **belum pernah ditamatkan** (di tingkat itu) selalu memberi XP penuh, supaya level tetap naik selama mempelajari materi baru. Pengurangan XP (pemain ≥ 2 level di atas monster) hanya saat mengulang area (`xp.firstClearFull`).
- **Kritikal & Pertahanan (2026-12-02, anak Lv 47 dengan perlengkapan +10 merasa semua musuh gampang):** peluang kritikal acak maksimal 40% (KILAT tetap pasti kritikal: hadiah menjawab cepat), damage musuh minimal 35% walau Pertahanan tinggi (tidak bisa kebal). Angka di balance.js (`critChanceMax`, `minDmgPct`). HP musuh berlipat (`hpGrowthPct` 1) ditunda: tetap 0.
- **Pengali tingkat Kelas 2 (2026-12-02, Pahlawan & Legenda Kelas 2 terlalu mudah bahkan untuk anak yang main sesuai alur):** soal Kelas 2 hampir semua soal pikir, jadi damage musuh kecil. Kelas 2 memakai pengali sendiri: Pahlawan HP ×2 / damage ×2,2, Legenda HP ×2,8 / damage ×2,8 (Kelas 1 tetap ×1,15 / ×1,5 dan ×1,15 / ×1,4). Perkiraan: Pahlawan ±3 pukulan (KILAT 2), anak tahan ±16; Legenda ±4–5 pukulan, anak tahan ±9–14 (makin kuat dengan perlengkapan Kelas 2). `balance.js kelasMul`, Atur Angka.
- **Poin status:** Lv 1–40 = 1 poin per level. Lv 41–55 = 2, Lv 56–70 = 3 (`player.pointsUp` di balance.js). Simpanan lama tidak perlu migrasi: poin yang kurang ditambahkan otomatis.
- **Mulai di Kelas 2 (dibuat 2026-11-27, menu Orang Tua):** level langsung jadi Lv 16, poin level yang dilompati diberikan, plus Pedang Besi & Perisai Besi gratis. Kelas 1 tetap bisa dibuka.
- **Menu Kelas (sudah dibuat 2026-11-27):** Kelas 1–6 → Bab → materi (`KELAS` di learn.js). Kelas 1 = 8 bab. Kelas 2 disederhanakan jadi **9 bab = 9 peta** (bab buku digabung sesuai peta). Bab 1 berisi materi, bab lain 🔒. Kelas 3–6 "Segera".
- **Teman (selain Kiki, dibuat 2026-11-27):** telur diberi Makanan Teman (1 per hari dari Peti Bonus Misi Harian). Butuh 2 / 5 / 8 / 15 item (total 30) sampai Dewasa. Kiki tetap tumbuh dari Latihan Teman.

## 16. Menara Tanpa Akhir (disetujui & dikodekan 2026-12-05: `js/tower.js`, battle.js mode `tower`)
Tujuan: tantangan yang terus naik untuk anak yang sudah kuat, tanpa membuatnya makin over-level di peta.

**Dasar**
- Satu menara per kelas (Kelas 1, Kelas 2, …), 1000 tingkat. Dibuka setelah lulus Ujian Legenda kelas itu. Menara kelas lama tetap bisa dimainkan.
- Soal: gabungan semua materi kelas itu (yang sudah dibuka), acak. Tanpa tekanan waktu tambahan.
- **Tanpa XP** dan **tanpa bahan**; koin naik pelan per blok (monster 2–4 + 0,5/blok, bos 15 + 2/blok). Menara tidak mengubah level pahlawan.
- Status dasar = status pahlawan sekarang (level, poin, perlengkapan). Di menara ditambah **status menara**.

**Musuh & tingkat**
- Level musuh naik bertahap per blok 5 tingkat: Level = awal + 5 × blok (blok = ⌊(tingkat − 1) / 5⌋). Awal: Kelas 1 = Lv 40 (setara Legenda Kelas 1 tamat), Kelas 2 = Lv 55. Kelas 1 tingkat 50 ≈ Lv 85, tingkat 1000 ≈ Lv 1035.
- Tingkat 5, 10, 15, …: **boss**, menutup blok; setelah dikalahkan, blok berikutnya +5 level.
- Monster acak dari daftar monster kelas itu; mulai tingkat 6 kadang 2 monster sekaligus (sistem 2 musuh yang sudah ada).
- Rumus HP & damage musuh tetap rumus monster biasa (balance.js); pengali menara terpisah di `balance.js → tower`.

**Kristal Menara & status menara**
- 1 Kristal setiap mengalahkan boss (tiap 5 tingkat) + **1 Kristal hadiah harian** saat membuka menara (check-in).
- 1 Kristal = pilih salah satu: **Serangan +3**, **HP +15**, atau **Pertahanan +2** (angka tetap, bukan persen: mudah dimengerti anak, tidak berlipat tak terkendali). Angka ini di balance.js.
- Status menara **hanya berlaku di menara** dan terpisah per menara kelas. Boleh atur ulang gratis (anak boleh mencoba-coba).
- Keseimbangan: per blok musuh naik ≈ +17 HP & +2,75 damage; 1 Kristal per blok sengaja sedikit tertinggal, jadi kadang macet → hadiah harian dan menjawab dengan benar yang membuatnya lanjut.

**Tanpa game over**
- Kalah = keluar menara dengan semua hadiah yang sudah didapat. Main lagi mulai dari awal blok terakhir (tingkat sesudah boss terakhir yang dikalahkan). Tampil rekor tertinggi.

**Hadiah pamer** (tidak menambah kekuatan): medali di tingkat 10, 25, 50, 100, 150, 200, 300, 500, 750, 1000 (Aula Medali, rekor tertinggi dari semua menara); medali 25/100/300/1000 memberi kostum Ikat Kepala Ninja, Mahkota Menara, Helm Naga, Mahkota Kosmik; medali lain koin.

**Dikodekan**: pintu masuk = kartu di atas daftar Dungeon; satu jalan = 1 blok 5 tingkat (HP penuh di awal blok, +20% tiap monster kalah), setelah bos pilih Naik lagi / Keluar. Kalah di menara tidak memicu istirahat pingsan. Musik: Ascension (`tower`). Layar Menara = peta potongan 15 tingkat di sekitar tingkat mulai (puncak tertutup awan), suasana berganti tiap 100 tingkat: batu, atas awan, senja, luar angkasa. Soal makin sulit tiap 50 tingkat (materi area akhir & soal pikir makin sering; Kelas 1 angka sampai 20). Cerita pembuka sekali (`menara-intro`). Ikon 🗼 di Beranda dengan tanda Kristal harian. Di pertarungan, tiap tingkat = 1 lantai: setelah monster kalah pahlawan menaiki tangga dan layar bergulir ke lantai atas, lalu muncul "⬆️ Tingkat N". Ditunda: titik simpan tiap 50 tingkat untuk mengulang lantai rendah.

## 17. Kelas 3: Kepulauan Timbang (disetujui 2026-12-08, tahap 1 dikodekan)
- Rincian lengkap (peta, dungeon, monster, perlengkapan) ada di `RENCANA.md` §9. **Daftar bab belum dicocokkan dengan buku asli**: cocokkan sebelum tahap 3.
- **Cerita:** Penyihir Kusut mencuri 9 batu timbang dari Neraca Emas di Kepulauan Timbang, sehingga pembagian di kepulauan jadi tidak adil. Tokoh baru **Pipo** (penyu nakhoda). Ujian di Benteng Ujian, Pulau Gunung Api, melawan Naga Laut. Ending3: "Kelas 4 nanti aku menang!".
- **9 peta:** Pantai Ribuan (bilangan 10.000+) · Teluk Bersusun · Hutan Kelapa (perkalian) · Pasar Apung (pembagian) · Gua Sisa (bagi bersisa) · Dermaga Waktu (waktu, km) · Bukit Timbang (berat, diagram batang) · Laguna Pecahan · Pulau Bentuk (lingkaran, segitiga, □). **4 dungeon:** Kapal Bajak Laut Kue (1–3), Gua Kerang Raksasa (4–5), Mercusuar Jam (6–7), Istana Karang (8–9).
- **Fitur khusus Kelas 3:** soal cerita 2 langkah dengan bar model di tiap peta (umur 8–9 tahun).
- **Level:** Normal 31–45, Pahlawan 46–60, Legenda 61–70 (`kelasLv[3]`). **Angka ×10 (diputuskan 2026-12-22):** saat bertarung di wilayah Kelas 3 (peta, dungeon, ujian, Menara/Arena Kelas 3) HP & damage pahlawan dan monster DITAMPILKAN ×10 (HP ribuan, damage ratusan, §14). Hitungan di dalam tetap sama (tingkat kesulitan & simpanan tidak berubah); Kelas 1–2 tetap angka kecil. Alasan cerita sekali di awal (adegan `k3angka`, Pipo: "semua angka 10 kali lebih besar"), tanda ×10 di HUD, keterangan di Karakter. Tidak bisa ×10 berdasarkan level karena level Kelas 3 Normal bertumpuk dengan Kelas 2 Pahlawan.
- **Balance Kelas 3 (2026-12-24, simulasi 80% benar dengan perlengkapan Kelas 3):** tanpa penyetelan, bos Normal kalah dengan 2 jawaban benar, dungeon ⭐⭐⭐ menyisakan HP 55–98%, dan Pahlawan/Legenda memakai pengali Kelas 1 (bos kalah dengan 2–3 jawaban). Disetel: (1) **pengali wilayah** `wilayah[3]` HP monster ×1,5, damage ×1,3 di semua peta, dungeon & ujian Kelas 3 (bukan Menara/Arena); (2) `kelasMul[3]` Pahlawan HP ×1,6 / damage ×1,7, Legenda HP ×2,3 / damage ×2,3 (dikali lagi dengan pengali wilayah); (3) perlengkapan Kelas 3 diturunkan: Pedang Karang +28, Tombak Trisula +31, Pedang Mutiara +36, Pedang Naga Laut +42; Perisai Tempurung HP +95/Pertahanan +17, Perisai Sisik +105/+19, Perisai Karang Merah +125/+22, Perisai Naga Laut +150/+26; aksesori tetap. Hasil simulasi: Normal monster 2–3 jawaban, bos 3–4, sisa HP 43–100%; dungeon ⭐ 78–100%, ⭐⭐⭐ perlu ramuan/upgrade (seperti Kelas 2); bos Pahlawan 4–5 jawaban, Legenda 6–7 (sama dengan Kelas 2).
- **Tahap 1 (2026-12-08):** `fieldsKelas3` (semua `soon` 🚧), `dungeonsKelas3` kosong, `byKelas[3]`; peta laut dengan pulau-pulau (`POS3`, `drawTerrain3` di map.js); Menara tertutup untuk kelas yang belum punya peta yang bisa dimainkan.
- **Soal Kelas 3 (tahap 3, sebagian, 2026-12-08):** `bagi` (fakta `24 : 3`, kebalikan perkalian, bagi rata, mengelompokkan; pikir 1,4), `bagiSisa` (hasil bagi / sisa / kotak penuh / sisa benda; 1,8), `bagiCerita` (2 langkah: kali lalu bagi, kurang lalu bagi, petunjuk bar model; soal PIKIR 2,5). Tanda bagi ":" seperti buku. Belum dipasang di peta (Pasar Apung & Gua Sisa masih 🚧, menunggu monster).
  Juga `kaliAturan` (×0, ×1, ×10/×100, puluhan × satuan, tiga bilangan, pola; 1,3), `kaliPuluhan` (23 × 4 & soal cerita, pengecoh lupa menyimpan; 1,8), `berat` (timbangan jarum 1 kg & 4 kg `Vis.scale`, kg ↔ g, menjumlah berat; 1,6). Angka besar dengan pemisah ribuan.
- **Monster Kelas 3 (tahap 4, 2026-12-08):** 6 jenis tubuh laut baru di monsters.js (`jelly` ubur-ubur, `puffer` buntal, `octo` gurita, `gull` camar, `hermit` kelomang, `star` bintang laut). 19 monster baru (`kelas: 3`): Ubur Biru, Ubur Merah Jambu, Ratu Ubur-ubur, Buntal Kuning, Buntal Duri, Raja Buntal, Gurita Tinta, Gurita Batu, Raja Gurita, Camar Usil, Camar Badai, Raja Camar, Kelomang Merah, Kelomang Emas, Raja Kelomang, Bintang Laut, Bintang Jam, Raja Bintang, Kepiting Kelapa (tubuh kepiting). 3 bahan: Sisik Berkilau, Tinta Gurita, Bulu Camar. Buku Monster hanya menghitung monster kelas yang sudah punya peta siap main. Pembagian monster ke peta: tahap 3 per peta.
- **Peta 1 Pantai Ribuan bisa dimainkan (2026-12-08):** soal `ribuan` (sampai 10.000), Buntal Kuning & Bintang Laut, mini bos Ubur Biru, bos Raja Buntal, latar pantai `scene.js THEMES.k3ribu` (laut, bukit pasir, pohon kelapa `palm`, hiasan kerang `shells`), musik sementara `k2alam`. Menu Kelas: 9 bab Kelas 3, bab 1 berisi materi Bilangan sampai 10.000. Belum ada cerita intro/batu timbang (tahap 8). Buku Monster menghitung monster Kelas 3 hanya bila anak sudah sampai di Kelas 3 atau pernah bertemu monsternya.
- **Peta 2 Teluk Bersusun & Peta 3 Hutan Kelapa bisa dimainkan (2026-12-08):** soal baru `susunBesar` / `kurangBesar` (bersusun 3–4 angka, pilihan tanpa titik ribuan seperti tulisan bersusun, petunjuk per kolom, pengecoh lupa menyimpan/meminjam; soal PIKIR 2). Peta 2: Kelomang Merah, Ubur Merah Jambu, bos Raja Kelomang, latar teluk sore bertebing. Peta 3: `kaliAturan`, `kaliPuluhan`, `kaliTabel`; Kepiting Kelapa, Gurita Tinta, bos **Raja Robot Emas** (teman lama Kelas 2); latar hutan kelapa. Menu Kelas bab 2–3 memakai pelajaran Kelas 2 yang sama; pelajaran saat pingsan untuk jenis Kelas 3 memakai pelajaran terdekat.
- **Peta 6 Dermaga Waktu bisa dimainkan (2026-12-22):** `jamMenit` (jam sampai menit dengan garis menit, 24 jam ↔ siang/sore/malam, menit ↔ detik; pikir 1,6), `lamaWaktu` (lama waktu melewati jam, pukul tiba; pikir 2), `km` (km, m, cm, membandingkan; pikir 1,6), `jarakCerita` (cerita jarak & waktu 2 langkah, bar model; pikir 2,5). Camar Badai & Bintang Jam, bos Raja Camar. Latar dermaga senja dengan tiang jam. Batu keenam. Bukit Timbang kembali terbuka setelah Dermaga Waktu (batu ketujuh). Tempat yang sudah selesai tetap terbuka walau urutan peta berubah.
- **Peta 8 Laguna Pecahan bisa dimainkan (2026-12-22):** `pecahanBaca` (gambar batang/lingkaran, pembilang & penyebut, nama pecahan; pikir 1,4), `pecahanBanding` (penyebut sama, pembilang 1, senilai, paling besar/kecil; pikir 1,5), `pecahanJumlah` (jumlah & kurang berpenyebut sama, 1 − pecahan; pikir 1,6), `pecahanCerita` (pecahan dari sekumpulan benda, 2 langkah; pikir 2,5). Monster baru Ubur Seperempat & Ubur Merah Jambu, bos Ratu Ubur-ubur. Latar laguna berkarang. Batu kedelapan.
- **Dungeon 1 Kapal Bajak Laut Kue (2026-12-22):** `dungeonsKelas3[0]` id `k3kapal`, terbuka setelah Hutan Kelapa (`req: 'k3kali'`), Lv 34–37, 6 ruang, monster kunci Kelomang Emas di ruang 3. Soal peta 1–3 (`ribuan`, `susunBesar`, `kurangBesar`, `kaliAturan`, `kaliPuluhan`). Monster baru **Bajak Laut Kecil** (tubuh `pirate`: anak berbando merah, penutup mata, memegang kue) dan bos baru **Raja Hiu Karet** (tubuh `shark`, bermahkota). Bahan khusus **Mutiara Ribuan** (`mutiaraRibu`, untuk SENJATA). Luar: kapal berlayar kue di laut (`K2.k3kapal` type `ship`); dalam: lorong kapal (`THEME.k3kapal`); pertarungan: dek kapal `THEMES.k3kapal` (tiang berlayar kue, tong, peti kue). Cerita intro/kunci/penutup.
- **Dungeon 2 Gua Kerang Raksasa (2026-12-22):** id `k3kerang`, terbuka setelah Gua Sisa (`req: 'k3sisa'`), Lv 39–42, 6 ruang, monster kunci Gurita Tinta di ruang 3. Soal peta 4–5 (`bagi`, `bagiSisa`, `bagiCerita`). Monster baru **Kerang Mutiara** dan bos baru **Kerang Raksasa** (tubuh `clam`: cangkang bergaris kipas, mutiara di celah; bos ungu bermahkota). Monster biasa juga Kelomang Merah. Bahan khusus **Karang Merah** (`karangMerah`, untuk PELINDUNG). Luar: gua batu di pantai dengan kerang raksasa membuka-tutup & gelembung (`K2.k3kerang` type `clam`); pertarungan: gua bawah laut dengan karang merah (`THEMES.k3kerang`). Ikon pixel 🦪. Cerita intro/kunci/penutup.
- **Dungeon 3 Mercusuar Jam (2026-12-23):** id `k3mercusuar`, terbuka setelah Bukit Timbang (`req: 'k3timbang'`), Lv 42–45, 6 ruang, monster kunci Bintang Jam di ruang 3. Soal peta 6–7 (`jamMenit`, `lamaWaktu`, `km`, `berat`, `batang`, `jarakCerita`, `beratCerita`). Monster baru **Kabut Kecil** dan bos baru **Raja Kabut** (tubuh `fog`: awan kabut menggumpal; bos abu-abu tua bermahkota), juga Camar Badai. Bahan khusus **Lensa Mercusuar** (`lensaMercusuar`, untuk AKSESORI). Luar: mercusuar berbelang merah-putih di batu karang, jam berputar, lampu hampir mati berkedip, kabut lewat (`K2.k3mercusuar` type `lighthouse`); pertarungan: malam berkabut dengan mercusuar kecil (`THEMES.k3mercusuar`, `treeShape: 'mercusuar'`). Ikon pixel 🏮 (mercusuar). Cerita intro/kunci/penutup.
- **Dungeon 4 Istana Karang (2026-12-23):** id `k3istana`, terbuka setelah Pulau Bentuk (`req: 'k3bentuk'`), Lv 45–48, 7 ruang, monster kunci Ubur Seperempat di ruang 4. Soal peta 8–9 (pecahan, lingkaran, segitiga, bilangan □, cerita). Cerita diganti dari rencana (kisah mahkota Ratu Ubur-ubur sudah dipakai di Laguna Pecahan): **Raja Kuda Laut** disihir Penyihir Kusut dan menutup Istana Karang. Monster baru **Kuda Laut** dan bos baru **Raja Kuda Laut** (tubuh `seahorse`: moncong, perut belang, ekor melingkar), juga Bintang Segitiga. Bahan khusus **Sisik Naga Laut** (`sisikNaga`, perlengkapan TERKUAT). Luar: istana karang merah jambu bawah laut dengan tiga menara berkubah kerang, sinar matahari, ikan & gelembung (`K2.k3istana` type `palace`); pertarungan: aula bawah laut berkarang (`THEMES.k3istana`). Ikon pixel 🪸. Cerita intro/kunci/penutup.
- **Perlengkapan terkuat Kelas 3 (2026-12-23):** Pedang Naga Laut (serangan +42, kritikal +25%, damage kritikal +80%), Perisai Naga Laut (HP +150, Pertahanan +26), Mahkota Laut (kritikal +30%, damage kritikal +60%, serangan +6, HP +40, XP +40%, +5 koin). Resep masing-masing 6 Sisik Naga Laut + 6 bahan dungeon slotnya + 5 Mahkota + 500 koin. Angka disetel 2026-12-24 (lihat Balance Kelas 3).
- **Kostum Kelas 3 (2026-12-23):** kostum kepala di Toko Fashion setelah lulus Kelas 2: Topi Nakhoda (1.000 koin), Helm Penyelam (1.800), Mahkota Karang (2.500). Rencana awal (Baju Penyelam, Jubah Bajak Laut Baik) diganti kostum kepala karena pakaian badan butuh gambar tubuh baru dan Topi Bajak Laut sudah ada.
- **Aksesori Kelas 3 (2026-12-23):** Kalung Mutiara (8 Tinta Gurita + 4 Bulu Camar + 150 koin; kritikal +25%, damage kritikal +50%, HP +30, XP +20%), Kompas Nakhoda (6 Lensa Mercusuar + 4 Sisik Ikan + 3 Mahkota + 250 koin; kritikal +25%, damage kritikal +50%, serangan +4, XP +40%, +4 koin). Karena kritikal sudah dekat batas (`critChanceMax` 40%, `critMulMax` 2,5), aksesori Kelas 3 menambah HP, serangan, XP & koin. Ditingkatkan dengan Lensa Mercusuar. Angka tetap setelah penyetelan 2026-12-24.
- **Pelindung Kelas 3 (2026-12-22):** Perisai Tempurung (toko, 350 koin, HP +95, Pertahanan +17), Perisai Sisik (8 Sisik Ikan + 4 Bulu Camar + 150 koin; HP +105, Pertahanan +19), Perisai Karang Merah (8 Karang Merah + 4 Tinta Gurita + 3 Mahkota + 300 koin; HP +125, Pertahanan +22). Ditingkatkan dengan Karang Merah. Angka disetel 2026-12-24.
- **Senjata Kelas 3 pertama (2026-12-22):** Pedang Karang (toko, 300 koin, serangan +28, kritikal +10%), Tombak Trisula (Pandai Besi: 8 Sisik Ikan + 4 Tinta Gurita + 150 koin; serangan +31, +10 di soal peta 1–3, kritikal +15%, damage kritikal +40%), Pedang Mutiara (8 Mutiara Ribuan + 4 Sisik Ikan + 3 Mahkota + 300 koin; serangan +36, kritikal +20%, damage kritikal +60%). Semua ditingkatkan dengan Mutiara Ribuan. Angka disetel 2026-12-24.
- **Peta 9 Pulau Bentuk bisa dimainkan (2026-12-22):** `lingkaran` (jari-jari ↔ diameter, nama titik pusat/jari-jari/diameter, benda berbentuk lingkaran atau bola; gambar `Vis.circ`; pikir 1,5), `segitiga` (sama sisi/sama kaki/sembarang dari panjang sisi, sisi yang belum diketahui, keliling; gambar `Vis.tri`; pikir 1,6), `isiKotak` (□ × 6 = 42, □ : 4 = 7, 48 : □ = 6, □ + 250 = 1.000, □ − 300 = 700 dengan kebalikan operasi; pikir 1,5), `bentukCerita` (berkeliling taman segitiga, sisa pita di tepi segitiga sama kaki, koin berjajar dari jari-jari, kerang mula-mula; bar model; pikir 2,5). Monster baru **Bintang Segitiga** (`star` 3 lengan) & Buntal Kuning, bos Raja Bintang. Latar pantai dengan batu bola, batu segitiga & pohon kelapa (`treeShape: 'bentuk'`). Cerita intro & batu kesembilan, lalu Penyihir menantang ke Benteng Ujian (Naga Laut). Materi bab 9.
- **Peta 7 Bukit Timbang bisa dimainkan (2026-12-22):** `berat`, `batang` (diagram batang mendatar, skala 2/5/10; membaca, paling banyak/sedikit, selisih, jumlah; pikir 2), `beratCerita` (cerita berat 2 langkah dengan bar model; pikir 2,5). Kelomang Emas & Gurita Batu, bos baru **Raja Kura Gunung**. Latar bukit berbatu dengan neraca kayu. Materi bab 7: Berat, Diagram Batang, Cerita Berat 2 Langkah.
- **Cerita Kelas 3 (tahap 8 sebagian):** tokoh **Pipo** (penyu bertopi nakhoda, `turtle` di monsters.js). Adegan `k3ribu-intro` (pembuka Kelas 3: Pipo, Penyihir mencuri 9 batu timbang), lalu intro & "batu timbang kembali" untuk peta 1–3. Latar cerita = latar pertarungan petanya (cutscene.js BGMAP).
- **Peta 4 Pasar Apung & Peta 5 Gua Sisa bisa dimainkan (2026-12-08):** Peta 4: `bagi` + `bagiCerita`, Camar Usil & Ubur Biru, bos Raja Gurita, latar dermaga di atas air dengan tiang perahu. Peta 5: `bagiSisa` + `bagi` + `bagiCerita`, Buntal Duri & Gurita Batu, bos **Raja Kepiting** (teman lama Kelas 1), latar gua laut gelap berkristal, musik `dgGua`. Pelajaran baru di learn.js: Pembagian, Pembagian Bersisa, Cerita 2 Langkah (bab 4–5 Kelas 3). Cerita intro & batu ke-4/ke-5. Camar dibalik menghadap pahlawan.
