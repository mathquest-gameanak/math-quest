# Math Quest — Ringkasan Proyek (untuk memulai sesi baru)

_Terakhir diperbarui: 2026-12-22 · versi `mq-v128`_

## Inti
Game RPG matematika pixel art 2D (PWA, Bahasa Indonesia) untuk anak SD, dimulai dari **Kelas 1**. Dibuat ayah untuk anaknya, kelak **dijual**.
- **Live:** https://mathquest-gameanak.github.io/math-quest/ (push ke `main` = deploy otomatis; **jangan** pakai danapeta.github.io).
- **Tanpa modal:** HTML + CSS + JS biasa (namespace global `MQ`, tanpa library/build), localStorage, GitHub Pages.
- **Wajib baca:** `CLAUDE.md` (aturan), `docs/GDD.md` (desain), `docs/PROGRESS.md` (log rinci per fitur).
- **Setiap perubahan:** naikkan `VERSION` di `sw.js` (+ daftarkan file JS baru di `FILES`). Angka keseimbangan hanya di `js/balance.js`.

## Tujuan & prinsip
- Anak **belajar setiap hari tanpa kecanduan**: ada titik berhenti harian, tanpa gacha/undian, tanpa hukuman bolos, tanpa pay-to-win.
- Salah = belajar (petunjuk bergambar, Kelas). Kalah = pingsan → istirahat 2 menit + wajib pelajaran soal yang salah.
- Materi **sesuai buku sekolah** (*Matematika 1 SD/MI Kelas I*, Kurikulum Merdeka, 8 bab) dengan **metode ala Singapura** (number bond, bar model, buat 10, dobel). Jangan memakai merek "Singapore Math" di iklan.
- Rencana jual: iklan IG/FB ke orang tua; nilai jual = sesuai Kurikulum Merdeka + teruji di anak sendiri.

## Status per kelas
- **Kelas 1:** lengkap (rincian di bawah).
- **Kelas 2 (Kota Seribu, tokoh Robo):** lengkap: 9 peta, 4 dungeon, ujian, cerita, latar, musik, perlengkapan.
- **Kelas 3 (Kepulauan Timbang, tokoh Pipo, GDD §17, RENCANA §9):** 9 peta bisa dimainkan (Pantai Ribuan, Teluk Bersusun, Hutan Kelapa, Pasar Apung, Gua Sisa, Dermaga Waktu, Bukit Timbang, Laguna Pecahan, Pulau Bentuk), 22 monster laut (baru: Raja Kura Gunung, Ubur Seperempat, Bintang Segitiga), materi bab 1–9. Juga 4 dungeon (Kapal Bajak Laut Kue, Gua Kerang Raksasa, Mercusuar Jam, Istana Karang), perlengkapan & 3 kostum kepala, angka ×10, balance disetel 2026-12-24. Belum: Benteng Ujian & ending3, musik. Daftar bab belum dicocokkan dengan daftar isi buku asli.

## Yang sudah ada (Kelas 1)
- **6 area** (Padang=Bab 1, Hutan=Bab 2–3, Bukit=Bab 4, Danau=Bab 5–6, Lembah=Bab 7, Menara Data=Bab 8) + Kastil Ujian; **3 tingkat** Normal (Lv 1–15) / Pahlawan (16–30) / Legenda (31–40); 3 dungeon ⭐/⭐⭐/⭐⭐⭐.
- ±24 jenis soal (questions.js `GEN`), gambar soal & petunjuk (visuals.js), **Kelas** (ruang kelas, materi per jenis soal).
- Pertarungan penuh layar (scene.js): animasi serang/kena/kalah, KILAT (2/1,5/1,2 dtk per tingkat), kritikal maks ×2,5, jeda ⏸, ramuan 10 koin maks 5×/pertarungan.
- Perlengkapan: Toko, Pandai Besi (buat + tingkatkan sampai +10), ⚡ Power, ikon item 24×24, Toko Fashion (500/1000/1500, hanya tampilan).
- Harian: target harian & kalender stempel, Misi Harian (1 misi belajar + 2 petualangan → ⭐ Bintang Misi → Peti Bonus → tukar di Toko tab ⭐), **Teman peliharaan** (Kiki + 8 teman, tumbuh lewat Latihan Teman 5 soal/hari, hanya 1 ikut bertualang), **Bangun Desa** (bata dari stempel & latihan teman), 43 medali.
- Cerita & cutscene sinematik, musik per suasana, peta bergambar dengan suasana tiap tingkat.
- **🗼 Menara Tanpa Akhir** (`tower.js`, kartu di atas Dungeon): 1000 tingkat per kelas setelah lulus Ujian Legenda, tanpa XP, 💎 Kristal Menara (bos + harian) untuk status khusus menara, medali & kostum di tingkat 25/100/300/1000.
- **🏡 Desa yang bisa dijelajahi** (tombol "Jalan-jalan" di Beranda, `desa.js`): ketuk untuk berjalan, ketuk bangunan untuk masuk Toko/Kelas/Pandai Besi/Misi/Buku/Medali/Kiki/Peta/Dungeon; bangunan Bangun Desa muncul di lahannya.
- Orang Tua (gerbang soal perkalian): laporan, target harian, batas main/hari, jam tidur, uang saku 500 koin/minggu, cadangan simpanan, 🧪 Atur Angka.
- iPad: viewport khusus tablet (penuh lebar).
- Soal menyesuaikan kelemahan anak (20 jawaban terakhir per jenis, soal salah diulang), soal ketik sendiri dengan papan angka (Kelas 2+), pengingat cadangan, ikon pixel pengganti emoji (`js/emoji.js`).
- Halaman Orang Tua: 3 tab (Laporan / Pengaturan / Data).
- Lencana Mahir per jenis soal (🥉🥈🥇, tidak bisa hilang) + 2 medali; kenalan jenis soal baru (kartu materi Kelas sebelum soal pertama).
- Alat uji: `node tools/uji-soal.js` dan `tools/galeri.html` (buka di iPad/HP).

## Rencana lanjutan (urutan saran)
1. **Kelas 3: sisa pekerjaan** (lihat Status). Sudah: angka ×10 di wilayah Kelas 3, dungeon Kapal Bajak Laut Kue & 3 senjata, dungeon Gua Kerang Raksasa & 3 pelindung, dungeon Mercusuar Jam & 2 aksesori, dungeon Istana Karang & perlengkapan terkuat, 3 kostum kepala, balance Kelas 3 (pengali wilayah, `kelasMul[3]`, angka perlengkapan; mq-v133). Berikutnya Benteng Ujian & ending3, lalu musik Kelas 3.
2. **Uji di iPad/HP asli** (buka `…/math-quest/tools/galeri.html` di iPad). Bug iPad 2026-12-09 (gambar bangun 0×0 di Safari) sudah diperbaiki; scan 2026-12-15 tidak menemukan gambar lain tanpa ukuran. Bug tombol kiri atas Perpustakaan Tua belum bisa diulang.
3. **Persiapan jual:** uji coba keluarga lain, versi gratis (2 area) + kode lisensi tanpa server, nama game final, beberapa profil anak, bahan iklan.
4. **Menunggu user:** suara pujian ElevenLabs (`docs/SUARA-PUJIAN.md`), titik simpan menara tiap 50 tingkat, balance menara (jangan diubah dulu).
5. **Saran 2026-12-22 yang belum:** bos dengan fase/perisai, ringkasan mingguan untuk orang tua.
6. **Bahasa Inggris** (±2–3 sesi), opsional: misi dunia nyata, gambar ulang benda hitungan.

## Catatan kerja
- Uji di ukuran HP 375×812 (dan 564×812 + `html.tablet` untuk iPad).
- Pengguna sering main di tab preview port **8125**; untuk tes pakai **`math-quest-test` (port 8126)** di `C:\proyek\.claude\launch.json` supaya simpanannya tidak tersentuh.
- Cache browser/SW sering basi saat tes: unregister SW + hapus caches, lalu reload 1–2×.
- Skrip edit Python: **jangan** `open(f,'w').write(open(f).read()...)` dalam satu baris (pernah mengosongkan sw.js); baca dulu, baru tulis.

## Rencana lanjutan
Lihat `docs/RENCANA.md` (telur teman, Kelas 1–6 per bab, Kelas 2+, level per kelas, fast leveling).
