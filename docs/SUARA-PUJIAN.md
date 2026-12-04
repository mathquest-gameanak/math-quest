# Suara pujian (ElevenLabs): tahap 1, uji coba

Pengisi suara: **Kiki** (teman pemandu), ceria, hangat, seperti kakak yang menyemangati.
Kalimat dibuat umum (tanpa angka dan tanpa nama anak), supaya bisa dipakai di semua soal.
Satu momen punya beberapa variasi, lalu game memilih secara acak agar tidak membosankan.

## Pengaturan yang disarankan
- **Uji dulu** dengan 3 baris (`benar1`, `salah1`, `naikLevel`). Kalau sudah cocok, kunci pengaturannya dan buat sisanya.
- Suara: perempuan atau anak muda yang ceria, fasih bahasa Indonesia. Cek label lisensi komersial suara itu di Voice Library.
- Stability sekitar 40–50% (ekspresif tapi konsisten), Similarity sekitar 75%, Style rendah atau 0.
- Bahasa: Indonesian. Kalau kata Inggris terdengar aneh, ubah ejaannya.
- Unduh sebagai MP3 dengan **nama file persis seperti kolom File**, lalu taruh semua di `audio/suara/`. Pengecilan ukuran (mono 64 kbps) dan pemotongan jeda dikerjakan Claude.

## Daftar (26 klip, ±620 karakter)

| File | Momen | Teks |
|---|---|---|
| benar1 | Jawaban benar | Benar! |
| benar2 | Jawaban benar | Hebat! |
| benar3 | Jawaban benar | Pintar sekali! |
| benar4 | Jawaban benar | Mantap! |
| benar5 | Jawaban benar | Betul, keren! |
| benar6 | Jawaban benar | Yes, tepat sekali! |
| kilat1 | Benar dan sangat cepat | Wah, cepat sekali! |
| kilat2 | Benar dan sangat cepat | Kilat! Hebat! |
| beruntun1 | 5 benar berturut-turut | Lima benar berturut-turut! Luar biasa! |
| beruntun2 | 10 benar berturut-turut | Sepuluh beruntun! Kamu juara! |
| salah1 | Jawaban salah | Tidak apa-apa, ini jawaban yang benar. |
| salah2 | Jawaban salah | Hampir! Lihat jawabannya, ya. |
| salah3 | Jawaban salah | Ayo, kita belajar dari sini. |
| salah4 | Jawaban salah | Belum tepat. Pasti nanti bisa! |
| menang1 | Monster kalah | Monsternya kalah! |
| menang2 | Monster kalah | Berhasil! |
| boss | Boss kalah | Hore! Boss-nya kalah! Kamu hebat sekali! |
| naikLevel | Naik level | Naik level! Kamu makin kuat! |
| peti | Membuka peti harta | Wah, ada harta! |
| lulus | Lulus Kastil Ujian | Selamat! Kamu lulus ujian! |
| belumLulus | Belum lulus ujian | Sedikit lagi! Ayo latihan, lalu coba lagi. |
| tugasHarian | Tugas harian selesai | Tugas hari ini selesai! Hebat! |
| belajarSelesai | Selesai satu pelajaran | Pelajarannya selesai. Kamu makin pintar! |
| menara | Naik tingkat menara | Naik lagi! Puncaknya menunggu! |
| semangat1 | HP hampir habis | Ayo, jangan menyerah! |
| istirahat | HP habis | Kita istirahat dulu, ya. Nanti coba lagi! |

## Setelah file masuk
Claude akan:
1. mengecilkan file (mono 64 kbps) dan memotong jeda di awal dan akhir;
2. menambahkan berkas di `js/audio.js` dan memutarnya di momen yang sesuai;
3. menambahkan tombol **Suara Kiki: nyala/mati** di pengaturan, terpisah dari musik dan efek;
4. menambahkan berkas ke `FILES` dan menaikkan versi di `sw.js`;
5. mencatat sumber dan lisensi di `audio/LISENSI.txt`.
