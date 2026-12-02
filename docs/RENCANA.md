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
