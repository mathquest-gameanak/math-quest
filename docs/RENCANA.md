# Rencana Lanjutan (konsep, belum dikerjakan)

_Dicatat 2026-11-27. Konten Kelas 1 sudah dianggap cukup. Sebelum dikodekan, pindahkan dulu ke `GDD.md`._

## 1. Telur teman (Kiki tidak diubah)
- Teman selain Kiki mulai dari **telur** dan tumbuh lewat item **Makanan Teman** (nama sementara).
- Makanan Teman didapat **1 per hari** dari Misi Harian (hadiah selesai semua misi), jadi tetap ada titik berhenti harian.
- 5 tahap sama seperti Kiki: Telur → Bayi → Anak → Remaja → Dewasa. Total **30 item** (±30 hari per teman):
  | Naik ke | Item |
  |---|---|
  | Menetas (Bayi) | 2 |
  | Anak | 5 |
  | Remaja | 8 |
  | Dewasa | 15 |
- Hanya 1 telur yang diberi makan dalam satu waktu. Teman yang sudah dimiliki tetap ada (migrasi save).

## 2. Kelas disederhanakan
- Masuk Kelas → pilih **Kelas 1–6** (yang belum ada dikunci, tulisan "Segera").
- Pilih kelas → daftar **Bab** sesuai buku. Kelas 1 = 8 bab.
- Pilih bab → materi bab itu. Materi Kelas 1 yang sudah ada dirapikan ke dalam babnya masing-masing.

## 3. Kelas 2–6: petualangan baru
- Tiap kelas punya **cerita, peta, monster, equipment, fashion, dan item** sendiri yang sesuai tingkatnya. Cerita disesuaikan dengan umur anak di kelas itu.
- Jumlah bab mengikuti buku Matematika Kurikulum Merdeka kelas itu, dengan metode ala Singapura (bar model dan lain-lain). Jangan memakai merek "Singapore Math".
- **Dungeon = gabungan 2 bab**, jadi jumlah dungeon = jumlah bab ÷ 2 (dibulatkan ke atas).
- Kemungkinan ada fitur, peta, atau jenis dungeon baru di kelas tertentu (mulai Kelas 3?) agar lebih bervariasi. Belum diputuskan.
- **Bab Kelas 2 (sumber: buku Kemdikbud *Matematika SD Kelas II*, Kurikulum Merdeka, Vol 1 & 2, daftar isi asli):**
  1 Bilangan sampai 1.000 · 2 Cara Berhitung · 3 Waktu & Durasi · 4 Penjumlahan Bersusun · 5 Pengurangan Bersusun · 6 Panjang · 7 Tabel & Grafik · 8 Banyaknya Air · 9 Penjumlahan & Pengurangan · 10–13 Perkalian (1)–(4) · 14 Segitiga & Segiempat · 15 Bilangan sampai 10.000 · 16 Pecahan · 17 Bentuk-bentuk Kotak · Bab tambahan: Berbelanja, Menyebutkan Waktu.
- **Usulan 9 peta + 4 dungeon:**
  | Peta | Bab |
  |---|---|
  | 1 | Bilangan sampai 1.000 (1) |
  | 2 | Cara Berhitung, Penjumlahan Bersusun (2, 4) |
  | 3 | Pengurangan Bersusun, Penjumlahan & Pengurangan (5, 9) |
  | 4 | Panjang, Banyaknya Air, Tabel & Grafik (6, 8, 7) |
  | 5 | Waktu, Menyebutkan Waktu, Berbelanja/uang (3 + tambahan) |
  | 6 | Perkalian (1)–(2) (10, 11) |
  | 7 | Perkalian (3)–(4) (12, 13) |
  | 8 | Segitiga & Segiempat, Bentuk-bentuk Kotak (14, 17) |
  | 9 | Bilangan sampai 10.000, Pecahan (15, 16) |
  - Dungeon 1 = peta 1–3 (bilangan & hitung bersusun), Dungeon 2 = peta 4–5 (ukur, waktu, uang), Dungeon 3 = peta 6–7 (perkalian), Dungeon 4 = peta 8–9 (bangun & pecahan). Lalu Kastil Ujian Kelas 2.

## 4. Level per kelas
- Kelas 1: Normal selesai di Lv 15, Legenda di Lv 40.
- Kelas 2 Normal mulai **Lv 16**.
- **Rentang Kelas 2 (usulan):** Normal Lv 16–30, Pahlawan 31–45, Legenda 46–55. Kelas berikutnya mengikuti pola yang sama: awal Normal = akhir Normal kelas sebelumnya + 1, dan Legenda bertambah ±15 level.
- **Anak berlevel tinggi (misal Lv 40) di Kelas 2 (diputuskan 2026-12-02, lihat GDD §15):** Normal tetap level area (boleh mudah, tantangannya materi baru). Pahlawan = maks(level area, level anak), Legenda = maks(level area, level anak + 3). XP penuh di area yang belum ditamatkan. Usulan lama "level anak − 3 di Normal" tidak dipakai karena merusak konsep level per area.
  - Equipment Kelas 1 +10 (Pedang Bintang +10 = ATK 24, Perisai Pahlawan +10 = HP 70 / DEF 12) kira-kira setara equipment Kelas 2 ketiga (Pedang Petir ATK 20, Perisai Waktu HP 65 / DEF 12). Equipment Kelas 2 terbaik +10 jauh lebih kuat (Pedang Salju +10 = ATK 41), jadi tetap ada alasan membuatnya.
- **Belum dibuat:** latar pertarungan khusus untuk tiap peta Kelas 2 (sekarang memakai latar Kelas 1).

## 5. Mulai langsung di kelas lebih tinggi (fast leveling)
- Untuk anak yang baru main saat sudah Kelas 2–6: saat profil baru dibuat (atau lewat menu Orang Tua), pilih kelas.
- Level langsung naik ke level awal kelas itu (misal Kelas 2 → Lv 16) dan anak mendapat **equipment standar gratis** yang sesuai tingkat tersebut.
- Kelas yang lebih rendah tetap bisa dibuka di menu Kelas untuk mengulang materi.
- Format save berubah, jadi naikkan `VERSION` di `save.js` dan tambahkan migrasi.

## 6. Pertahanan monster (usulan)
- Masalahnya: monster batu menerima damage sama besar dengan monster lain.
- Perubahannya kecil, tidak perlu merombak program. Cukup tambahkan nilai `tahan` (pengali damage yang diterima) per jenis monster di tabel jenis monster `data.js` (tempat `spd`/`power`).
- Nilai `tahan` dikalikan ke damage pemain di `battle.js` (baris `const dmg = ...`). Contoh: batu ×0,7, slime ×1,1, lainnya ×1.
- Pakai **pengali persen, bukan pengurang tetap**, karena damage pemain naik jauh (Lv 42 ≈ 71). Pengurang tetap akan terasa besar di level awal tapi hampir tidak berpengaruh di level tinggi.
- Tampilkan teks singkat "🛡️ Keras!" saat memukul monster tahan, supaya anak paham.
- Kelas 1: HP monster tahan bisa diturunkan sedikit agar jumlah pukulan tetap sama. Bisa juga aturan ini baru dipakai mulai Kelas 2.

## 7. Catatan keseimbangan
- Hasil uji: Lv 42 dengan senjata +6, perisai +2, dan mahkota +2 menghasilkan HP 151, damage 71, pertahanan 8. Tingkat Legenda Kelas 1 terasa cukup mudah.
- Nanti cek `balance.js`: HP/damage monster Legenda, atau batasi kenaikan damage dari Pandai Besi.

## 8. Poin status per level (dibuat 2026-12-02)
- **Level tidak di-reset** saat naik kelas. Satu level yang terus naik lebih mudah dipahami anak, tidak terasa kehilangan, dan cocok dengan fast leveling (Kelas 2 = Lv 16).
- **Disetujui:** Lv 1–40 tetap **1 poin** per naik level (Kelas 1 tidak berubah). Mulai **Lv 41** poin bertambah, sementara 41–55 = 2, 56–70 = 3, dan seterusnya. Angka pastinya disesuaikan saat menyeimbangkan lawan Kelas 2. Satu poin tetap bernilai +1 Serangan / +1 Pertahanan / +3 HP.
- Fast leveling: poin untuk level yang dilompati diberikan sekaligus, dan anak membaginya sendiri.
- Simpanan lama: hitung ulang total poin dari level, kembalikan semua poin untuk dibagi ulang (migrasi `save.js`).

## 9. Kelas 3: Kepulauan Timbang (konsep 2026-12-08, disetujui; ringkasan di GDD §17)
Tahap 0 (rancangan) menurut `RESEP-KELAS.md`. Setelah disetujui, ringkasannya dipindah ke GDD §13 (cerita) dan bab baru GDD (Kelas 3).

**Materi.** Buku Kemdikbud *Matematika SD Kelas III* (Kurikulum Merdeka) + cara ala Singapura (bar model, soal cerita 2 langkah).
**Daftar bab di bawah disusun dari ingatan, belum dicek dengan daftar isi asli.** Cocokkan dulu sebelum tahap 1.
Perkiraan isi buku: perkalian lanjutan, pembagian & pembagian bersisa, bilangan sampai 10.000 lebih, jumlah & kurang bersusun 3–4 angka, waktu & durasi, panjang (km), berat (g, kg), tabel & diagram batang, pecahan, lingkaran, segitiga, bilangan yang belum diketahui (□).

**Usulan 9 peta** (umur anak 8–9 tahun: soal cerita lebih panjang, banyak soal 2 langkah)
| Peta | Nama (usulan) | Materi | Contoh soal |
|---|---|---|---|
| 1 | Pantai Ribuan | Bilangan sampai 10.000+ (nilai tempat ribuan, banding, urut, loncat 100/1.000) | "4.302 = 4 ribuan + … ratusan + …" |
| 2 | Teluk Bersusun | Jumlah & kurang bersusun 3–4 angka (menyimpan/meminjam beberapa kali) | 2.456 + 1.378 |
| 3 | Hutan Kelapa | Perkalian lanjutan: aturan perkalian, ×0, ×10/100, puluhan × satuan | 23 × 4 |
| 4 | Pasar Apung | Pembagian = bagi rata & kebalikan perkalian | 24 kue dibagi 6 anak |
| 5 | Gua Sisa | Pembagian bersisa | 17 : 5 = 3 sisa 2 |
| 6 | Dermaga Waktu | Waktu (jam, menit, detik), durasi, panjang (km, m, cm) | Berangkat 08.15, tiba 09.40, berapa lama? |
| 7 | Bukit Timbang | Berat (g, kg, membaca timbangan), tabel & diagram batang | Membaca jarum timbangan |
| 8 | Laguna Pecahan | Pecahan (pembilang/penyebut, bandingkan, jumlah pecahan berpenyebut sama) | 2/7 + 3/7 |
| 9 | Pulau Bentuk | Lingkaran & bola, segitiga (sama kaki/sama sisi), bilangan □ | □ × 6 = 42 |

**4 dungeon** (gabungan 2–3 peta, level ±3 di atas peta yang digabung, 6–7 ruang)
| Dungeon | Peta | Cerita singkat | Bahan khusus |
|---|---|---|---|
| Kapal Bajak Laut Kue | 1–3 | Bajak laut kecil yang baik hati salah hitung peti harta; bantu menghitung ulang | Mutiara Ribuan (senjata) |
| Gua Kerang Raksasa | 4–5 | Kerang raksasa tidak mau terbuka sebelum mutiaranya dibagi rata | Karang Merah (pelindung) |
| Mercusuar Jam | 6–7 | Lampu mercusuar mati, kapal-kapal tersesat; atur waktu & timbangan bahan bakarnya | Lensa Mercusuar (aksesori) |
| Istana Karang | 8–9 | Ratu Ubur-ubur kehilangan potongan mahkota pecahannya | Sisik Naga Laut (terkuat) |
Lalu **Benteng Ujian** di Pulau Gunung Api (ujian Kelas 3).

**Cerita: Neraca Emas Kepulauan Timbang**
- **Tempat:** Kepulauan Timbang, di seberang laut dari Kota Seribu. Robo mengantar dengan kapal kecil.
- **Neraca Emas** di pulau tengah membuat semua hal di kepulauan dibagi adil: ikan, kue, angin, ombak.
- **Masalah:** Penyihir Kusut mencuri **9 batu timbang emas**. Neraca miring: ombak tidak rata, pasar ribut karena pembagian tidak adil, monster laut jadi nakal. Tiap raja di 9 peta menyimpan satu batu timbang.
- **Tokoh baru: Pipo**, penyu nakhoda yang pelan tapi teliti ("Pelan-pelan, hitung dulu!"). Gambar di monsters.js, bukan monster.
- Peta 1 intro = pembuka Kelas 3: kapal tiba, Pipo minta tolong. Tiap peta: intro + "Batu timbang ke-N kembali".
- Peta 9: Penyihir menantang ke Benteng Ujian. Ujian: Penyihir & **Naga Laut** (Raja Naga berganti wujud). Ending3: Neraca seimbang lagi, Penyihir kabur ("Kelas 4 nanti aku menang!"), Bersambung.
- Gaya: tetap lucu, tidak menakutkan. Kalimat boleh sampai ±18 kata (anak lebih besar), tetap sering menyelipkan pengingat materi.

**Level & angka** (pola RESEP: Normal mulai = akhir Normal kelas sebelumnya + 1)
- Normal Lv 31–45, Pahlawan 46–60, Legenda 61–70 (`kelasLv[3]`).
- Skala GDD §14: HP pahlawan ribuan, damage ratusan. Pemisah ribuan (1.250) wajib di semua angka.
- Poin status Lv 56–70 sudah 3 per level (`player.pointsUp`); perlu dicek apakah perlu blok baru di atas Lv 70.
- Pengali tingkat (`kelasMul[3]`) ditentukan di tahap 10 lewat simulasi, seperti Kelas 2.

**Monster** (28 slot, minimal 14 baru, tema laut & pantai)
- Jenis tubuh baru (usulan): ubur-ubur (melayang naik-turun), ikan buntal (menggembung saat terkena), gurita (8 tangan bergoyang), burung camar (terbang), kelomang (rumah kerang), bajak laut kecil (manusia lucu).
- Contoh 14 baru: Ubur Biru, Ubur Ungu, Buntal Kuning, Buntal Duri, Gurita Tinta, Gurita Batu, Camar Usil, Camar Badai, Kelomang Merah, Kelomang Emas, Kepiting Kelapa, Bintang Laut Nakal, Bajak Laut Kecil, Hiu Karet. Sisanya teman lama (kepiting, siput, awan petir, robot) dibawa Penyihir.
- Raja tiap peta (9): mis. Raja Buntal, Ratu Ubur-ubur, Gurita Besar, Camar Raksasa, Raja Kelomang, dll.

**Perlengkapan & fashion** (pola RESEP tahap 6)
- 3 bahan monster (Sisik Ikan, Tinta Gurita, Bulu Camar) + 4 bahan khusus dungeon (tabel di atas).
- Toko 2 barang dasar, Pandai Besi ±10 resep (dasar ≈ perlengkapan Kelas 2 +10), contoh: Tombak Trisula, Perisai Cangkang, Kalung Mutiara.
- 3 kostum: Topi Nakhoda, Baju Penyelam, Jubah Bajak Laut Baik.

**Fitur baru (pilih 0–1, opsional; RENCANA §3 menyebut kemungkinan fitur baru mulai Kelas 3)**
- (a) **Peta berlayar:** layar Peta Kelas 3 berupa laut dengan kapal yang berlayar antar pulau (hanya tampilan, data tetap 9 peta).
- (b) **Soal cerita 2 langkah dengan bar model** sebagai jenis soal tetap di tiap peta (cocok umur 8–9 tahun, inti cara ala Singapura). Disarankan: masuk ke tahap 3 tanpa fitur terpisah.
- (c) **Pasar Bagi Rata:** permainan kecil di Pasar Apung, anak membagi barang ke beberapa pembeli secara adil untuk koin. Butuh layar baru; lebih besar.

**Keputusan yang dibutuhkan sebelum tahap 1**
1. Cocokkan daftar bab dengan daftar isi buku asli (foto daftar isi cukup).
2. Setuju tema laut/kepulauan & tokoh Pipo?
3. Fitur baru: (a), (b), (c), atau tidak ada.
4. Rentang level 31–45 / 46–60 / 61–70.
