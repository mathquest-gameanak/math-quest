/* Math Quest — data monster, item, field, dungeon. Desain lengkap: docs/GDD.md.
   Monster & item varian dibuat dari sprite yang sama dengan palet berbeda (pal = warna pengganti). */
'use strict';
window.MQ = window.MQ || {};

MQ.Data = {
  /* Gaya menyerang bawaan per jenis tubuh:
     spd   = jeda antar serangan dalam detik [min, maks] (acak di antaranya); besar = lambat
     power = pengali damage. Monster boleh menimpa nilainya sendiri.
     kat = kategori (biasa/terbang/keras/logam, balance.js kategori): mengalikan jeda, serangan, damage yang diterima & HP. */
  styles: {
    bat:      {spd: [2.5, 4.5], power: 1},   // kelelawar: cepat & ringan lewat kategori Terbang (balance.js kategori)
    slime:    {spd: [2.5, 4.5], power: 1},
    mushroom: {spd: [3, 5], power: 1.1},
    dragon:   {spd: [3.5, 5.5], power: 1.3},  // besar: lambat tapi kuat
    crab:     {spd: [3, 4.5], power: 1.2},    // kepiting: capitnya keras
    ghost:    {spd: [2, 3.5], power: 1}       // hantu: melayang cukup cepat
  },

  /* drop = bahan yang dijatuhkan, lore = cerita singkat di Buku Monster. Bos (nama "Raja ...") selalu menjatuhkan lebih banyak + Mahkota. */
  monsters: {
    lendir:         {name: 'Lendir Hijau', lore: 'Lendir Hijau suka melompat sambil menghitung lompatannya. Sayangnya ia sering lupa sudah sampai berapa!', sprite: 'slime', drop: 'lendir'},
    lendirAir:      {name: 'Lendir Air', lore: 'Lendir Air lahir dari embun pagi. Badannya dingin dan memantulkan cahaya matahari.', sprite: 'slime', drop: 'lendir', pal: {g: '#41a6f6', G: '#73eff7', d: '#3b5dc9'}},
    // ===== Kelas 2 (GDD §15): monster baru (robot, siput, awan) =====
    robotKecil:    {name: 'Robot Angka', lore: 'Robot Angka menghitung sampai seribu tanpa lelah. Layar di wajahnya berkedip setiap kali menemukan ratusan.', kat: 'logam', sprite: 'slime', drop: 'baut'},
    siputMadu:     {name: 'Siput Madu', lore: 'Siput Madu berjalan pelan sambil meneteskan madu manis. Mini bos Padang Seribu yang suka menghitung loncat seratus.', kat: 'keras', sprite: 'slime', drop: 'cangkang'},
    rajaRobot:     {name: 'Raja Robot', lore: 'Raja Robot memimpin pabrik angka. Ia bangga bisa menyusun bilangan ratusan, puluhan, dan satuan dengan rapi.', kat: 'logam', sprite: 'slime', drop: 'baut'},
    siputHijau:    {name: 'Siput Bersusun', lore: 'Siput Bersusun selalu menulis angka bertumpuk di rumahnya, satuan di bawah satuan.', kat: 'keras', sprite: 'slime', drop: 'cangkang'},
    rajaSiput:     {name: 'Raja Siput', lore: 'Raja Siput tidak pernah lupa menyimpan. Rumahnya yang biru adalah gudang angka simpanan.', kat: 'keras', sprite: 'slime', drop: 'cangkang'},
    awanHujan:     {name: 'Awan Hujan', lore: 'Awan Hujan meminjam tetes air dari temannya, lalu menjatuhkannya satu per satu.', kat: 'terbang', sprite: 'slime', drop: 'embun'},
    rajaAwan:      {name: 'Raja Awan', lore: 'Raja Awan mengurangi hujan di seluruh lembah. Mahkotanya berkilau seperti tetes embun.', kat: 'terbang', sprite: 'slime', drop: 'embun'},
    robotMeteran:  {name: 'Robot Meteran', lore: 'Robot Meteran punya penggaris di perutnya. Semua benda ia ukur dalam sentimeter.', kat: 'logam', sprite: 'slime', drop: 'baut'},
    robotJam:      {name: 'Robot Jam', lore: 'Robot Jam berdetak tik-tok. Jarum pendeknya selalu menunjuk jam makan siang.', kat: 'logam', sprite: 'slime', drop: 'baut'},
    siputKali:     {name: 'Siput Kali', lore: 'Ada tanda kali di rumah Siput Kali. Ia suka mengelompokkan teman-temannya sama banyak.', kat: 'keras', sprite: 'slime', drop: 'cangkang'},
    rajaRobotEmas: {name: 'Raja Robot Emas', lore: 'Raja Robot Emas hafal semua perkalian dua, tiga, empat, dan lima. Badannya dari logam emas yang keras.', kat: 'logam', sprite: 'slime', drop: 'baut'},
    awanPetir:     {name: 'Awan Petir', lore: 'Awan Petir menyambar cepat seperti hitungan perkalian sembilan. Hati-hati, ia mudah marah!', kat: 'terbang', sprite: 'slime', drop: 'embun'},
    rajaPetir:     {name: 'Raja Petir', lore: 'Raja Petir menguasai langit Perkalian. Petirnya hanya bisa dikalahkan dengan pola perkalian yang tepat.', kat: 'terbang', sprite: 'slime', drop: 'embun'},
    robotBatu:     {name: 'Robot Batu', lore: 'Robot Batu tersusun dari kubus dan balok. Badannya keras sekali!', kat: 'keras', sprite: 'slime', drop: 'baut'},
    awanSalju:     {name: 'Awan Salju', lore: 'Awan Salju membagi kepingan salju sama besar: setengah untukmu, setengah untuk temanmu.', kat: 'terbang', sprite: 'slime', drop: 'embun'},
    lendirBunga:    {name: 'Lendir Bunga', lore: 'Lendir Bunga memakai mahkota bunga dan merasa paling cantik di Padang Hitung. Mini bos yang mudah marah!', sprite: 'slime', drop: 'lendir', power: 1.2, pal: {g: '#b06fd0', G: '#f4a3c8', d: '#5d275d'}},
    rajaLendir:     {name: 'Raja Lendir', lore: 'Raja semua lendir. Ia menyimpan kepingan kristal pertama di dalam badannya yang kenyal.', sprite: 'slime', drop: 'lendir', pal: {g: '#ffcd75', G: '#fff3b0', d: '#ef7d57'}},
    jamur:          {name: 'Jamur Nakal', lore: 'Jamur Nakal suka menambah dan mengurangi seenaknya. Alisnya selalu cemberut.', sprite: 'mushroom', drop: 'spora'},
    jamurUngu:      {name: 'Jamur Ungu', lore: 'Jamur Ungu tumbuh di bagian hutan yang paling gelap. Sporanya berkilau ungu.', sprite: 'mushroom', drop: 'spora', pal: {r: '#b06fd0'}},
    rajaJamur:      {name: 'Raja Jamur', lore: 'Raja Jamur memakai topi terbesar di hutan dan bangga bisa menghitung semua bintik di topinya.', sprite: 'mushroom', drop: 'spora', pal: {r: '#ef7d57', w: '#ffcd75', c: '#fff3b0'}},
    kelelawar:      {name: 'Kelelawar Ungu', lore: 'Kelelawar Ungu terbang sangat cepat sambil menghitung putarannya sendiri.', sprite: 'bat', drop: 'sayap'},
    rajaKelelawar:  {name: 'Raja Kelelawar', lore: 'Raja Kelelawar tinggal di gua tepi Danau Dua Puluh. Sayapnya merah seperti langit senja.', sprite: 'bat', drop: 'sayap', pal: {p: '#b13e53', P: '#ef7d57'}},
    lendirBatu:     {name: 'Lendir Batu', lore: 'Lendir Batu keras seperti kerikil. Ia suka berguling membentuk lingkaran sempurna.', kat: 'keras', sprite: 'slime', drop: 'batu', pal: {g: '#94b0c2', G: '#f4f4f4', d: '#566c86'}},
    jamurBatu:      {name: 'Jamur Batu', lore: 'Jamur Batu tidak pernah bergerak... kecuali ada yang salah menyebut nama bentuk!', kat: 'keras', sprite: 'mushroom', drop: 'batu', pal: {r: '#566c86', c: '#94b0c2', C: '#566c86'}},
    rajaBatu:       {name: 'Raja Batu', lore: 'Raja Batu yang tua dan bijak menjaga semua bentuk di Bukit Bentuk.', kat: 'keras', sprite: 'slime', drop: 'batu', pal: {g: '#566c86', G: '#94b0c2', d: '#333c57'}},
    kelelawarDaun:  {name: 'Kelelawar Daun', lore: 'Kelelawar Daun bersembunyi di pepohonan Lembah Ukur. Sayapnya sepanjang tiga daun!', sprite: 'bat', drop: 'sayap', pal: {p: '#257179', P: '#a7f070'}},
    jamurKayu:      {name: 'Jamur Kayu', lore: 'Jamur Kayu tumbuh di batang pohon tumbang dan suka mengukur apa saja dengan jengkalnya.', sprite: 'mushroom', drop: 'kayu', pal: {r: '#ab5236', c: '#ffcd75'}},
    rajaJamurKayu:  {name: 'Raja Jamur Kayu', lore: 'Raja Jamur Kayu punya penggaris ajaib dari kulit kayu. Tidak ada yang lebih teliti darinya.', sprite: 'mushroom', drop: 'kayu', pal: {r: '#5d275d', w: '#ffcd75', c: '#ef7d57'}},
    kelelawarMalam: {name: 'Kelelawar Malam', lore: 'Kelelawar Malam hanya keluar saat bulan terbit di atas Menara Data. Ia suka menghitung bintang lalu mencatatnya di tabel.', sprite: 'bat', drop: 'sayap', pal: {p: '#333c57', P: '#566c86'}},
    lendirUngu:     {name: 'Lendir Ungu', lore: 'Lendir Ungu suka mencatat apa saja dengan turus: satu ikat turus isinya lima.', sprite: 'slime', drop: 'kayu', pal: {g: '#b06fd0', G: '#f4a3c8', d: '#5d275d'}},
    rajaMalam:      {name: 'Raja Malam', lore: 'Raja Malam menjaga kepingan terakhir. Matanya berkilau seperti bintang.', sprite: 'bat', drop: 'sayap', pal: {p: '#1a1c2c', P: '#5d275d', w: '#ffcd75'}},
    naga:           {name: 'Raja Naga Api', lore: 'Raja Naga Api adalah penguji paling hebat. Napas apinya hangat, bukan panas: ia hanya ingin melihatmu pintar!', sprite: 'dragon', drop: 'batu'},
    // Monster dungeon (kunci = monster penting di tengah dungeon)
    penjagaPola:    {name: 'Penjaga Pola', lore: 'Penjaga Pola menjaga pintu-pintu Gua Pola. Pintu hanya terbuka bagi yang paham pola.', sprite: 'slime', drop: 'kristalPola', spd: [3.5, 5], power: 1.3, pal: {g: '#ffcd75', G: '#fff3b0', d: '#566c86'}},
    kepiting:       {name: 'Kepiting Capit', lore: 'Kepiting Capit suka menyembunyikan koin di balik cangkangnya.', sprite: 'crab', drop: 'batu'},
    lendirLaut:     {name: 'Lendir Laut', lore: 'Lendir Laut terbawa ombak sampai ke Kapal Karam. Rasanya asin!', sprite: 'slime', drop: 'lendir', pal: {g: '#257179', G: '#73eff7', d: '#29366f'}},
    kepitingBesar:  {name: 'Kepiting Besar', lore: 'Kepiting Besar memegang peta harta milik Kapten Kumis.', sprite: 'crab', drop: 'mutiara', power: 1.4, pal: {r: '#ef7d57'}},
    rajaKepiting:   {name: 'Raja Kepiting', lore: 'Raja Kepiting duduk di atas peti harta. Capit ungunya berkilau di bawah air.', sprite: 'crab', drop: 'batu', pal: {r: '#b06fd0', w: '#ffcd75'}},
    hantuKertas:    {name: 'Hantu Kertas', lore: 'Hantu Kertas terbuat dari halaman buku yang sobek. Ia senang mengacak nomor halaman.', sprite: 'ghost', drop: 'kayu', pal: {w: '#ffe4c4'}},
    kelelawarBuku:  {name: 'Kelelawar Buku', lore: 'Kelelawar Buku tinggal di rak paling tinggi. Kepakan sayapnya berbunyi seperti halaman dibalik.', sprite: 'bat', drop: 'sayap', pal: {p: '#ab5236', P: '#ffe4c4'}},
    hantuTinta:     {name: 'Hantu Tinta', lore: 'Hantu Tinta meneteskan tinta biru ke mana-mana. Bersihkan dengan jawaban yang benar!', sprite: 'ghost', drop: 'tinta', power: 1.3, pal: {w: '#73eff7'}},
    rajaTinta:      {name: 'Raja Tinta', lore: 'Raja Tinta adalah hantu paling iseng di Perpustakaan Tua.', sprite: 'ghost', drop: 'kayu', pal: {w: '#566c86', k: '#1a1c2c'}},
    // ===== Kelas 3 (RENCANA §9): makhluk laut Kepulauan Timbang. Peta mana yang memakai monster mana: tahap 3 per peta. =====
    uburBiru:       {kelas: 3, name: 'Ubur Biru', lore: 'Ubur Biru melayang pelan sambil menghitung ribuan gelembung. Jangan disentuh, gatal!', kat: 'terbang', sprite: 'slime', drop: 'sisikIkan'},
    uburUngu:       {kelas: 3, name: 'Ubur Merah Jambu', lore: 'Ubur Merah Jambu membagi cahayanya sama rata ke semua tentakel.', kat: 'terbang', sprite: 'slime', drop: 'sisikIkan'},
    kudaLaut:       {kelas: 3, name: 'Kuda Laut', lore: 'Kuda Laut berenang tegak. Ia membagi rumput lautnya jadi 4 bagian sama besar: seperempat untuk tiap teman!', sprite: 'slime', drop: 'sisikIkan'},
    rajaKudaLaut:   {kelas: 3, name: 'Raja Kuda Laut', lore: 'Raja Kuda Laut disihir Penyihir Kusut. Ia menjaga Sisik Naga Laut di singgasana Istana Karang.', sprite: 'slime', drop: 'sisikIkan'},
    kabutKecil:     {kelas: 3, name: 'Kabut Kecil', lore: 'Kabut Kecil muncul tiap pagi pukul 5.00 dan hilang pukul 7.00. Lamanya 2 jam, tepat sekali!', sprite: 'slime', drop: 'buluCamar'},
    rajaKabut:      {kelas: 3, name: 'Raja Kabut', lore: 'Raja Kabut menutupi lampu mercusuar supaya kapal-kapal tersesat. Ia takut pada cahaya terang!', sprite: 'slime', drop: 'sisikIkan'},
    kerangMutiara:  {kelas: 3, name: 'Kerang Mutiara', lore: 'Kerang Mutiara punya 12 mutiara. Ia membaginya rata ke 3 teman: masing-masing 4!', kat: 'keras', sprite: 'slime', drop: 'tintaGurita'},
    kerangRaksasa:  {kelas: 3, name: 'Kerang Raksasa', lore: 'Kerang Raksasa adalah ibu para kerang. Ia menutup diri rapat-rapat sampai mutiaranya dibagi rata dan adil.', kat: 'keras', sprite: 'slime', drop: 'sisikIkan'},
    bajakKecil:     {kelas: 3, name: 'Bajak Laut Kecil', lore: 'Bajak Laut Kecil lebih suka kue daripada emas. Ia menghitung kuenya sampai ribuan... lalu lupa dan mulai lagi!', sprite: 'slime', drop: 'buluCamar'},
    rajaHiu:        {kelas: 3, name: 'Raja Hiu Karet', lore: 'Raja Hiu Karet terbuat dari karet. Kalau dipukul ia memantul: boing! Ia menjaga peti kue para bajak laut.', sprite: 'slime', drop: 'sisikIkan'},
    bintangSegitiga: {kelas: 3, name: 'Bintang Segitiga', lore: 'Bintang Segitiga hanya punya tiga lengan. Tiga ujung, tiga sisi: ia bangga sekali jadi segitiga!', sprite: 'slime', drop: 'sisikIkan'},
    uburPecahan:    {kelas: 3, name: 'Ubur Seperempat', lore: 'Kubah Ubur Seperempat dibagi 4 sama besar. Satu bagian berkilau emas: itu 1/4!', kat: 'terbang', sprite: 'slime', drop: 'sisikIkan'},
    ratuUbur:       {kelas: 3, name: 'Ratu Ubur-ubur', lore: 'Ratu Ubur-ubur kehilangan potongan mahkotanya. Tiap potongan adalah satu pecahan.', kat: 'terbang', sprite: 'slime', drop: 'sisikIkan'},
    buntalKuning:   {kelas: 3, name: 'Buntal Kuning', lore: 'Buntal Kuning menggembung setiap kali menghitung sampai seribu.', sprite: 'slime', drop: 'sisikIkan'},
    buntalDuri:     {kelas: 3, name: 'Buntal Duri', lore: 'Buntal Duri berduri tajam. Ia tidak suka sisa: semua harus habis dibagi!', kat: 'keras', sprite: 'slime', drop: 'sisikIkan'},
    rajaBuntal:     {kelas: 3, name: 'Raja Buntal', lore: 'Raja Buntal menyimpan batu timbang di perutnya yang bulat. Ia hanya mau mengembalikannya kalau kamu jago ribuan.', kat: 'keras', sprite: 'slime', drop: 'sisikIkan'},
    guritaTinta:    {kelas: 3, name: 'Gurita Tinta', lore: 'Gurita Tinta punya delapan kaki, jadi ia cepat sekali mengalikan dengan 8.', sprite: 'slime', drop: 'tintaGurita'},
    guritaBatu:     {kelas: 3, name: 'Gurita Batu', lore: 'Gurita Batu menyamar menjadi karang. Kulitnya keras seperti batu timbang.', kat: 'keras', sprite: 'slime', drop: 'tintaGurita'},
    rajaGurita:     {kelas: 3, name: 'Raja Gurita', lore: 'Raja Gurita membagi ikan ke semua kakinya dengan adil, satu per satu.', sprite: 'slime', drop: 'tintaGurita'},
    camarUsil:      {kelas: 3, name: 'Camar Usil', lore: 'Camar Usil suka mencuri kue dari Pasar Apung, lalu menghitungnya di atas tiang.', kat: 'terbang', sprite: 'slime', drop: 'buluCamar'},
    camarBadai:     {kelas: 3, name: 'Camar Badai', lore: 'Camar Badai terbang menembus petir. Ia tahu berapa menit lagi badai berhenti.', kat: 'terbang', sprite: 'slime', drop: 'buluCamar'},
    rajaCamar:      {kelas: 3, name: 'Raja Camar', lore: 'Raja Camar mengukur jarak antar pulau dalam kilometer dari langit.', kat: 'terbang', sprite: 'slime', drop: 'buluCamar'},
    kelomangMerah:  {kelas: 3, name: 'Kelomang Merah', lore: 'Kelomang Merah pindah rumah kalau rumahnya kekecilan. Ia selalu menimbang rumah barunya dulu.', kat: 'keras', sprite: 'slime', drop: 'buluCamar'},
    kelomangEmas:   {kelas: 3, name: 'Kelomang Emas', lore: 'Rumah Kelomang Emas berkilau. Beratnya pas 1 kilogram, katanya.', kat: 'keras', sprite: 'slime', drop: 'buluCamar'},
    rajaKelomang:   {kelas: 3, name: 'Raja Kelomang', lore: 'Raja Kelomang tinggal di kerang ungu raksasa. Ia ahli menjumlah dan mengurang bersusun.', kat: 'keras', sprite: 'slime', drop: 'buluCamar'},
    bintangLaut:    {kelas: 3, name: 'Bintang Laut', lore: 'Bintang Laut punya lima lengan. Lima, sepuluh, lima belas... ia suka loncat lima-lima.', sprite: 'slime', drop: 'sisikIkan'},
    bintangJam:     {kelas: 3, name: 'Bintang Jam', lore: 'Bintang Jam selalu tepat waktu. Lengannya menunjuk jam seperti jarum.', sprite: 'slime', drop: 'sisikIkan'},
    rajaBintang:    {kelas: 3, name: 'Raja Bintang', lore: 'Raja Bintang bersinar di Pulau Bentuk. Ia kenal semua lingkaran dan segitiga di pantai.', sprite: 'slime', drop: 'sisikIkan'},
    rajaKura:       {kelas: 3, name: 'Raja Kura Gunung', lore: 'Raja Kura Gunung beratnya 900 kilogram. Ia menyimpan batu timbang di bawah tempurungnya yang berlumut.', kat: 'keras', sprite: 'slime', drop: 'sisikIkan'},
    kepitingKelapa: {kelas: 3, name: 'Kepiting Kelapa', lore: 'Kepiting Kelapa memanjat pohon kelapa dan menghitung buahnya: puluhan kali satuan!', kat: 'keras', sprite: 'crab', drop: 'tintaGurita'}
  },

  /* ===== Item =====
     type: bahan | ramuan | senjata | pelindung | aksesori
     price  = bisa dibeli di Toko (koin)
     recipe = bisa dibuat di Pandai Besi {bahan: jumlah, koin: jumlah}
     Efek: atk (serangan +), crit (peluang kritikal +%), critDmg (damage kritikal +%), bonus {kinds, dmg} (damage tambahan untuk jenis soal tertentu),
           hp (HP maks +), def (pertahanan +), coins (koin + per monster), xp (persen XP +) */
  items: {
    lendir:  {type: 'bahan', name: 'Gumpalan Lendir', icon: 'blob', desc: 'Lengket! Dari para Lendir.'},
    spora:   {type: 'bahan', name: 'Spora Jamur', icon: 'cap', desc: 'Dari para Jamur.'},
    sayap:   {type: 'bahan', name: 'Sayap Kelelawar', icon: 'wing', desc: 'Dari para Kelelawar.'},
    batu:    {type: 'bahan', name: 'Batu Kotak', icon: 'rock', desc: 'Keras sekali. Dari monster batu.'},
    kayu:    {type: 'bahan', name: 'Kayu Ajaib', icon: 'log', desc: 'Dari Jamur Kayu & Lendir Ungu.'},
    mahkota: {type: 'bahan', name: 'Mahkota Kecil', icon: 'crown', desc: 'Langka! Hanya dari bos.'},
    // Bahan khusus dungeon (from = id dungeon): dari peti harta & monster kunci. Untuk equipment kuat (Mode Pahlawan).
    kristalPola: {type: 'bahan', name: 'Kristal Pola', icon: 'shard', pal: {c: '#b06fd0', C: '#f4a3c8'}, from: 'guaPola',
                  desc: 'Bahan khusus SENJATA. Dari Gua Pola (makin banyak di ⭐⭐⭐).'},
    mutiara:     {type: 'bahan', name: 'Mutiara Laut', icon: 'coin', pal: {y: '#c7f0ff', Y: '#f4f4f4'}, from: 'kapalKaram',
                  desc: 'Bahan khusus PELINDUNG. Dari Kapal Karam (makin banyak di ⭐⭐⭐).'},
    fragmenBintang: {type: 'bahan', name: 'Fragmen Bintang', icon: 'star', pal: {y: '#fff3b0'}, desc: 'Pecahan pedang legendaris. Tukar dari ⭐ Bintang Misi. 10 fragmen = Pedang Bintang.'},
    tinta:       {type: 'bahan', name: 'Tinta Bintang', icon: 'star', pal: {y: '#73eff7'}, from: 'perpustakaan',
                  desc: 'Bahan khusus AKSESORI. Dari Perpustakaan Tua (makin banyak di ⭐⭐⭐).'},

    makananTeman: {type: 'bahan', name: 'Makanan Teman', icon: 'apple', desc: 'Untuk menetaskan & membesarkan teman (selain Kiki). Dapat 1 tiap hari dari Peti Bonus Misi Harian.'},
    ramuan:  {type: 'ramuan', name: 'Ramuan Penyembuh', icon: 'potion', price: 10, desc: 'Minum saat bertarung: HP penuh lagi.'},

    pedangKayu:      {type: 'senjata', name: 'Pedang Kayu', icon: 'sword', pal: {w: '#d4a373'}, price: 8, atk: 1, crit: 5,
                      desc: 'Serangan +1. Kritikal +5%.'},
    pedangPenjumlah: {type: 'senjata', name: 'Pedang Penjumlah', icon: 'sword', pal: {w: '#73eff7', y: '#41a6f6'}, atk: 2, crit: 5, critDmg: 20,
                      bonus: {kinds: ['tambah', 'isi', 'hitung', 'pasangan', 'dobel', 'berulang', 'posisi'], dmg: 3}, recipe: {lendir: 5, spora: 3, koin: 10},
                      desc: 'Serangan +2. Ekstra +3 di soal tambah, isi kosong & menghitung. Kritikal +5%, damage kritikal +20%.'},
    kapakPengurang:  {type: 'senjata', name: 'Kapak Pengurang', icon: 'axe', pal: {w: '#f4a3c8'}, atk: 2, crit: 10,
                      bonus: {kinds: ['kurang', 'isi', 'cerita', 'keluarga'], dmg: 3}, recipe: {spora: 5, lendir: 3, koin: 10},
                      desc: 'Serangan +2. Ekstra +3 di soal kurang & isi kosong. Kritikal +10%.'},
    tongkatBentuk:   {type: 'senjata', name: 'Tongkat Bentuk', icon: 'staff', atk: 3, critDmg: 30,
                      bonus: {kinds: ['bentuk', 'pola', 'panjang', 'ukur', 'kelompok', 'susun'], dmg: 4}, recipe: {batu: 5, mahkota: 1, koin: 15},
                      desc: 'Serangan +3. Ekstra +4 di soal bentuk, pola & panjang. Damage kritikal +30%.'},
    paluPuluhan:     {type: 'senjata', name: 'Palu Puluhan', icon: 'hammer', atk: 4, crit: 5, critDmg: 40,
                      bonus: {kinds: ['puluhan', 'urutan', 'banding', 'belasan', 'data', 'turus'], dmg: 5}, recipe: {kayu: 4, batu: 4, koin: 20},
                      desc: 'Serangan +4. Ekstra +5 di soal bilangan 11–20, urutan, bandingkan & diagram. Kritikal +5%, damage kritikal +40%.'},

    pedangKristal:   {type: 'senjata', name: 'Pedang Kristal', icon: 'sword', pal: {w: '#b06fd0', y: '#f4a3c8'}, atk: 5, crit: 10, critDmg: 20,
                      recipe: {kristalPola: 3, batu: 5, koin: 30}, desc: 'Serangan +5. Kritikal +10%, damage kritikal +20%.'},
    // Hadiah Tukar Bintang Misi (2026-11-26): fragmen dari misi harian → Pedang Bintang (senjata terkuat, cocok untuk semua soal)
    pedangBintang:   {type: 'senjata', name: 'Pedang Bintang', icon: 'sword', pal: {w: '#fff3b0', y: '#73eff7'}, atk: 9, crit: 15, critDmg: 50,
                      bonus: {kinds: ['tambah', 'kurang', 'isi', 'hitung', 'banding', 'urutan', 'posisi', 'pasangan', 'berulang', 'keluarga', 'cerita', 'belasan',
                                      'puluhan', 'dobel', 'bentuk', 'kelompok', 'susun', 'pola', 'panjang', 'ukur', 'data', 'turus'], dmg: 2},
                      recipe: {fragmenBintang: 10, mahkota: 2, koin: 100}, desc: 'Serangan +9, ekstra +2 di SEMUA soal. Kritikal +15%, damage kritikal +50%. Dari 10 Fragmen Bintang.'},
    pedangPahlawan:  {type: 'senjata', name: 'Pedang Pahlawan', icon: 'sword', pal: {w: '#ffcd75', y: '#e43b44'}, atk: 8, crit: 15, critDmg: 40,
                      recipe: {kristalPola: 8, mahkota: 3, koin: 60}, desc: 'Serangan +8. Kritikal +15%, damage kritikal +40%.'},

    perisaiKayu:     {type: 'pelindung', name: 'Perisai Kayu', icon: 'shield', price: 12, hp: 4, def: 1, desc: 'HP +4, Pertahanan +1.'},
    perisaiBatu:     {type: 'pelindung', name: 'Perisai Batu', icon: 'shield', pal: {b: '#566c86', y: '#94b0c2'}, hp: 8, def: 2,
                      recipe: {batu: 6, koin: 15}, desc: 'HP +8, Pertahanan +2.'},

    perisaiMutiara:  {type: 'pelindung', name: 'Perisai Mutiara', icon: 'shield', pal: {b: '#c7f0ff', y: '#73eff7'}, hp: 15, def: 3,
                      recipe: {mutiara: 3, batu: 5, koin: 30}, desc: 'HP +15, Pertahanan +3.'},
    zirahPahlawan:   {type: 'pelindung', name: 'Perisai Pahlawan', icon: 'shield', pal: {b: '#ffcd75', y: '#e43b44'}, hp: 25, def: 5,
                      recipe: {mutiara: 8, mahkota: 3, koin: 60}, desc: 'HP +25, Pertahanan +5.'},

    kalungKoin:      {type: 'aksesori', name: 'Kalung Koin', icon: 'ring', pal: {r: '#ffcd75', y: '#94b0c2'}, coins: 1,
                      recipe: {sayap: 5, koin: 10}, desc: 'Setiap monster memberi +1 koin.'},
    cincinBintang:   {type: 'aksesori', name: 'Cincin Bintang', icon: 'ring', pal: {r: '#73eff7'}, xp: 20,
                      recipe: {mahkota: 2, sayap: 3, koin: 20}, desc: 'XP +20%.'},
    jimatKilat:      {type: 'aksesori', name: 'Jimat Kilat', icon: 'ring', pal: {r: '#73eff7', y: '#ffcd75'}, crit: 15, critDmg: 20,
                      recipe: {sayap: 4, mahkota: 1, koin: 15}, desc: 'Kritikal +15%, damage kritikal +20%.'}
,
    jimatTinta:      {type: 'aksesori', name: 'Jimat Tinta', icon: 'ring', pal: {r: '#3b5dc9', y: '#73eff7'}, crit: 10, xp: 30,
                      recipe: {tinta: 3, sayap: 5, koin: 30}, desc: 'Kritikal +10%, XP +30%.'},
    mahkotaBijak:    {type: 'aksesori', name: 'Mahkota Bijak', icon: 'crown', pal: {y: '#73eff7', r: '#b06fd0'}, crit: 20, critDmg: 50, coins: 2,
                      recipe: {tinta: 8, mahkota: 3, koin: 60}, desc: 'Kritikal +20%, damage kritikal +50%, +2 koin tiap monster.'},

    // ===== Kelas 2 (GDD §15; kelas = muncul di Toko/Pandai Besi setelah lulus Kelas 1; upMat = bahan untuk Tingkatkan) =====
    baut:        {type: 'bahan', name: 'Baut Robot', icon: 'rock', pal: {g: '#c7d3de', d: '#566c86'}, kelas: 2, desc: 'Dari para Robot (Kelas 2).'},
    cangkang:    {type: 'bahan', name: 'Cangkang Siput', icon: 'shard', pal: {c: '#ef7d57', C: '#ffcd75'}, kelas: 2, desc: 'Dari para Siput (Kelas 2).'},
    embun:       {type: 'bahan', name: 'Tetes Embun', icon: 'blob', pal: {g: '#73eff7', G: '#c7f0ff'}, kelas: 2, desc: 'Dari para Awan (Kelas 2).'},
    rodaGigi:    {type: 'bahan', name: 'Roda Gigi Emas', icon: 'coin', pal: {y: '#ffcd75', Y: '#ef7d57'}, from: 'k2pabrik', kelas: 2,
                  desc: 'Bahan khusus SENJATA Kelas 2. Dari Pabrik Angka (makin banyak di ⭐⭐⭐).'},
    pasirWaktu:  {type: 'bahan', name: 'Pasir Waktu', icon: 'shard', pal: {c: '#d4a373', C: '#fff3b0'}, from: 'k2menaraJam', kelas: 2,
                  desc: 'Bahan khusus PELINDUNG Kelas 2. Dari Menara Jam (makin banyak di ⭐⭐⭐).'},
    kristalPetir: {type: 'bahan', name: 'Kristal Petir', icon: 'star', pal: {y: '#fff3b0'}, from: 'k2guaPetir', kelas: 2,
                  desc: 'Bahan khusus AKSESORI Kelas 2. Dari Gua Petir (makin banyak di ⭐⭐⭐).'},
    esAbadi:     {type: 'bahan', name: 'Es Abadi', icon: 'shard', pal: {c: '#73eff7', C: '#f4f4f4'}, from: 'k2istanaSalju', kelas: 2,
                  desc: 'Bahan perlengkapan TERKUAT Kelas 2. Dari Istana Salju.'},
    // Kelas 3: bahan monster laut (bahan khusus dungeon menyusul di tahap 5)
    sisikIkan:   {type: 'bahan', name: 'Sisik Berkilau', icon: 'shard', pal: {c: '#73eff7', C: '#f4a3c8'}, kelas: 3, desc: 'Dari ubur-ubur, buntal, bintang laut & kura-kura (Kelas 3).'},
    tintaGurita: {type: 'bahan', name: 'Tinta Gurita', icon: 'blob', pal: {g: '#29366f', G: '#3b5dc9'}, kelas: 3, desc: 'Dari para Gurita (Kelas 3).'},
    buluCamar:   {type: 'bahan', name: 'Bulu Camar', icon: 'shard', pal: {c: '#f4f4f4', C: '#94b0c2'}, kelas: 3, desc: 'Dari camar & kelomang (Kelas 3).'},
    sisikNaga:   {type: 'bahan', name: 'Sisik Naga Laut', icon: 'shard', pal: {c: '#41a6f6', C: '#73eff7'}, from: 'k3istana', kelas: 3,
                  desc: 'Bahan perlengkapan TERKUAT Kelas 3. Dari Istana Karang.'},
    lensaMercusuar: {type: 'bahan', name: 'Lensa Mercusuar', icon: 'shard', pal: {c: '#ffcd75', C: '#fff3b0'}, from: 'k3mercusuar', kelas: 3,
                  desc: 'Bahan khusus AKSESORI Kelas 3. Dari Mercusuar Jam (makin banyak di ⭐⭐⭐).'},
    karangMerah: {type: 'bahan', name: 'Karang Merah', icon: 'shard', pal: {c: '#e43b44', C: '#f4a3c8'}, from: 'k3kerang', kelas: 3,
                  desc: 'Bahan khusus PELINDUNG Kelas 3. Dari Gua Kerang Raksasa (makin banyak di ⭐⭐⭐).'},
    mutiaraRibu: {type: 'bahan', name: 'Mutiara Ribuan', icon: 'coin', pal: {y: '#fff3b0', Y: '#ffcd75'}, from: 'k3kapal', kelas: 3,
                  desc: 'Bahan khusus SENJATA Kelas 3. Dari Kapal Bajak Laut Kue (makin banyak di ⭐⭐⭐).'},

    pedangBesi:      {type: 'senjata', name: 'Pedang Besi', icon: 'sword', pal: {w: '#c7d3de', y: '#566c86'}, price: 150, kelas: 2, atk: 10, crit: 5, upMat: 'rodaGigi',
                      desc: 'Serangan +10. Kritikal +5%. Senjata dasar Kelas 2.'},
    pedangRobot:     {type: 'senjata', name: 'Pedang Robot', icon: 'sword', pal: {w: '#94b0c2', y: '#41a6f6'}, kelas: 2, atk: 12, crit: 10, critDmg: 30, upMat: 'rodaGigi',
                      bonus: {kinds: ['ratusan', 'nilai', 'lompat', 'bersusun', 'kurangSusun', 'hitungCepat', 'kurangCepat', 'ribuan'], dmg: 6}, recipe: {baut: 8, cangkang: 4, koin: 80},
                      desc: 'Serangan +12. Ekstra +6 di soal bilangan & bersusun Kelas 2. Kritikal +10%, damage kritikal +30%.'},
    tombakKali:      {type: 'senjata', name: 'Tombak Kali', icon: 'staff', pal: {g: '#b06fd0', G: '#f4a3c8'}, kelas: 2, atk: 14, crit: 15, critDmg: 40, upMat: 'rodaGigi',
                      bonus: {kinds: ['kaliArti', 'kaliTabel', 'kaliPola', 'kaliCerita'], dmg: 7}, recipe: {embun: 8, baut: 4, mahkota: 2, koin: 100},
                      desc: 'Serangan +14. Ekstra +7 di soal perkalian. Kritikal +15%, damage kritikal +40%.'},
    pedangPetir:     {type: 'senjata', name: 'Pedang Petir', icon: 'sword', pal: {w: '#fff3b0', y: '#ffcd75'}, kelas: 2, atk: 20, crit: 20, critDmg: 60, upMat: 'rodaGigi',
                      recipe: {rodaGigi: 8, kristalPetir: 3, mahkota: 3, koin: 200}, desc: 'Serangan +20. Kritikal +20%, damage kritikal +60%.'},
    pedangSalju:     {type: 'senjata', name: 'Pedang Salju', icon: 'sword', pal: {w: '#f4f4f4', y: '#73eff7'}, kelas: 2, atk: 26, crit: 25, critDmg: 80, upMat: 'rodaGigi',
                      recipe: {esAbadi: 6, rodaGigi: 6, mahkota: 5, koin: 400}, desc: 'Serangan +26. Kritikal +25%, damage kritikal +80%. Senjata terkuat Kelas 2.'},
    // Kelas 3 (GDD §17): senjata, bahan khusus Mutiara Ribuan dari Kapal Bajak Laut Kue
    pedangKarang:    {type: 'senjata', name: 'Pedang Karang', icon: 'sword', pal: {w: '#f4a3c8', y: '#b13e53'}, price: 300, kelas: 3, atk: 30, crit: 10, upMat: 'mutiaraRibu',
                      desc: 'Serangan +30. Kritikal +10%. Senjata dasar Kelas 3.'},
    tombakTrisula:   {type: 'senjata', name: 'Tombak Trisula', icon: 'staff', pal: {g: '#73eff7', G: '#ffcd75'}, kelas: 3, atk: 34, crit: 15, critDmg: 40, upMat: 'mutiaraRibu',
                      bonus: {kinds: ['ribuan', 'susunBesar', 'kurangBesar', 'kaliAturan', 'kaliPuluhan'], dmg: 10}, recipe: {sisikIkan: 8, tintaGurita: 4, koin: 150},
                      desc: 'Serangan +34. Ekstra +10 di soal bilangan, bersusun & perkalian Kelas 3. Kritikal +15%, damage kritikal +40%.'},
    pedangMutiara:   {type: 'senjata', name: 'Pedang Mutiara', icon: 'sword', pal: {w: '#fff3b0', y: '#c7f0ff'}, kelas: 3, atk: 42, crit: 20, critDmg: 60, upMat: 'mutiaraRibu',
                      recipe: {mutiaraRibu: 8, sisikIkan: 4, mahkota: 3, koin: 300}, desc: 'Serangan +42. Kritikal +20%, damage kritikal +60%.'},
    // Kelas 3: pelindung, bahan khusus Karang Merah dari Gua Kerang Raksasa
    perisaiTempurung: {type: 'pelindung', name: 'Perisai Tempurung', icon: 'shield', pal: {b: '#38b764', y: '#a7f070'}, price: 350, kelas: 3, hp: 105, def: 18, upMat: 'karangMerah',
                       desc: 'HP +105, Pertahanan +18. Perisai dasar Kelas 3.'},
    perisaiSisik:     {type: 'pelindung', name: 'Perisai Sisik', icon: 'shield', pal: {b: '#41a6f6', y: '#73eff7'}, kelas: 3, hp: 120, def: 21, upMat: 'karangMerah',
                       recipe: {sisikIkan: 8, buluCamar: 4, koin: 150}, desc: 'HP +120, Pertahanan +21.'},
    perisaiKarang:    {type: 'pelindung', name: 'Perisai Karang Merah', icon: 'shield', pal: {b: '#b13e53', y: '#f4a3c8'}, kelas: 3, hp: 150, def: 25, upMat: 'karangMerah',
                       recipe: {karangMerah: 8, tintaGurita: 4, mahkota: 3, koin: 300}, desc: 'HP +150, Pertahanan +25.'},
    // Kelas 3: perlengkapan terkuat dari Sisik Naga Laut (Istana Karang)
    pedangNaga:      {type: 'senjata', name: 'Pedang Naga Laut', icon: 'sword', pal: {w: '#73eff7', y: '#41a6f6'}, kelas: 3, atk: 52, crit: 25, critDmg: 80, upMat: 'mutiaraRibu',
                      recipe: {sisikNaga: 6, mutiaraRibu: 6, mahkota: 5, koin: 500}, desc: 'Serangan +52. Kritikal +25%, damage kritikal +80%. Senjata terkuat Kelas 3.'},
    perisaiNaga:     {type: 'pelindung', name: 'Perisai Naga Laut', icon: 'shield', pal: {b: '#3b5dc9', y: '#73eff7'}, kelas: 3, hp: 190, def: 31, upMat: 'karangMerah',
                      recipe: {sisikNaga: 6, karangMerah: 6, mahkota: 5, koin: 500}, desc: 'HP +190, Pertahanan +31. Perisai terkuat Kelas 3.'},
    mahkotaLaut:     {type: 'aksesori', name: 'Mahkota Laut', icon: 'crown', pal: {y: '#73eff7', r: '#f4f4f4'}, kelas: 3, crit: 30, critDmg: 60, atk: 6, hp: 40, xp: 40, coins: 5, upMat: 'lensaMercusuar',
                      recipe: {sisikNaga: 6, lensaMercusuar: 6, mahkota: 5, koin: 500}, desc: 'Kritikal +30%, damage kritikal +60%, Serangan +6, HP +40, XP +40%, +5 koin tiap monster. Aksesori terkuat Kelas 3.'},
    perisaiBesi:     {type: 'pelindung', name: 'Perisai Besi', icon: 'shield', pal: {b: '#566c86', y: '#c7d3de'}, price: 180, kelas: 2, hp: 35, def: 7, upMat: 'pasirWaktu',
                      desc: 'HP +35, Pertahanan +7. Perisai dasar Kelas 2.'},
    perisaiCangkang: {type: 'pelindung', name: 'Perisai Cangkang', icon: 'shield', pal: {b: '#b13e53', y: '#ef7d57'}, kelas: 2, hp: 45, def: 9, upMat: 'pasirWaktu',
                      recipe: {cangkang: 8, baut: 4, koin: 80}, desc: 'HP +45, Pertahanan +9.'},
    zirahWaktu:      {type: 'pelindung', name: 'Perisai Waktu', icon: 'shield', pal: {b: '#ab5236', y: '#ffcd75'}, kelas: 2, hp: 65, def: 12, upMat: 'pasirWaktu',
                      recipe: {pasirWaktu: 8, mahkota: 3, koin: 200}, desc: 'HP +65, Pertahanan +12.'},
    perisaiEs:       {type: 'pelindung', name: 'Perisai Es', icon: 'shield', pal: {b: '#73eff7', y: '#f4f4f4'}, kelas: 2, hp: 90, def: 16, upMat: 'pasirWaktu',
                      recipe: {esAbadi: 6, pasirWaktu: 6, mahkota: 5, koin: 400}, desc: 'HP +90, Pertahanan +16. Perisai terkuat Kelas 2.'},
    // Kelas 3: aksesori, bahan khusus Lensa Mercusuar. Kritikal sudah hampir mentok (critChanceMax/critMulMax), jadi ditambah HP, serangan, XP & koin.
    kalungMutiara:   {type: 'aksesori', name: 'Kalung Mutiara', icon: 'ring', pal: {r: '#f4f4f4', y: '#c7f0ff'}, kelas: 3, crit: 25, critDmg: 50, hp: 30, xp: 20, upMat: 'lensaMercusuar',
                      recipe: {tintaGurita: 8, buluCamar: 4, koin: 150}, desc: 'Kritikal +25%, damage kritikal +50%, HP +30, XP +20%.'},
    kompasNakhoda:   {type: 'aksesori', name: 'Kompas Nakhoda', icon: 'ring', pal: {r: '#ffcd75', y: '#e43b44'}, kelas: 3, crit: 25, critDmg: 50, atk: 4, xp: 40, coins: 4, upMat: 'lensaMercusuar',
                      recipe: {lensaMercusuar: 6, sisikIkan: 4, mahkota: 3, koin: 250}, desc: 'Kritikal +25%, damage kritikal +50%, Serangan +4, XP +40%, +4 koin tiap monster.'},
    kalungEmbun:     {type: 'aksesori', name: 'Kalung Embun', icon: 'ring', pal: {r: '#73eff7', y: '#c7f0ff'}, kelas: 2, crit: 25, critDmg: 60, xp: 20, upMat: 'kristalPetir',
                      recipe: {embun: 8, cangkang: 4, koin: 80}, desc: 'Kritikal +25%, damage kritikal +60%, XP +20%.'},
    jamSaku:         {type: 'aksesori', name: 'Jam Saku Ajaib', icon: 'ring', pal: {r: '#ffcd75', y: '#ab5236'}, kelas: 2, crit: 15, xp: 40, coins: 3, upMat: 'kristalPetir',
                      recipe: {kristalPetir: 6, mahkota: 3, koin: 200}, desc: 'Kritikal +15%, XP +40%, +3 koin tiap monster.'},
    mahkotaSalju:    {type: 'aksesori', name: 'Mahkota Salju', icon: 'crown', pal: {y: '#f4f4f4', r: '#73eff7'}, kelas: 2, crit: 35, critDmg: 100, coins: 3, upMat: 'kristalPetir',
                      recipe: {esAbadi: 6, kristalPetir: 6, mahkota: 5, koin: 400}, desc: 'Kritikal +35%, damage kritikal +100%, +3 koin tiap monster. Aksesori terkuat Kelas 2.'}
  },

  /** Urutan barang di Toko dan resep di Pandai Besi. */
  shop: ['ramuan', 'pedangKayu', 'perisaiKayu', 'pedangBesi', 'perisaiBesi', 'pedangKarang', 'perisaiTempurung'],
  smith: ['pedangPenjumlah', 'kapakPengurang', 'perisaiBatu', 'kalungKoin', 'jimatKilat', 'tongkatBentuk', 'paluPuluhan', 'cincinBintang',
          'pedangKristal', 'perisaiMutiara', 'jimatTinta', 'pedangPahlawan', 'zirahPahlawan', 'mahkotaBijak', 'pedangBintang',
          'pedangRobot', 'perisaiCangkang', 'kalungEmbun', 'tombakKali', 'pedangPetir', 'zirahWaktu', 'jamSaku', 'pedangSalju', 'perisaiEs', 'mahkotaSalju',
          'tombakTrisula', 'pedangMutiara', 'perisaiSisik', 'perisaiKarang', 'kalungMutiara', 'kompasNakhoda',
          'pedangNaga', 'perisaiNaga', 'mahkotaLaut'],

  /* Area = jalur 5 titik: 1, 2, ⭐ mini bos (mini, atau monster biasa yang lebih besar), 4, 👑 bos. Bisa diulang.
     Field Kelas 1, berurutan. spec.kinds = jenis soal (lihat questions.js GEN);
     req = field yang bosnya harus dikalahkan dulu; soon = belum bisa dimainkan;
     pace = pengali jeda serangan musuh (soal yang butuh waktu berpikir → musuh lebih lambat). */
  fields: [
    /* Area mengikuti 8 bab buku Matematika Kelas 1 (Kurikulum Merdeka, 2026-11-26):
       Padang = Bab 1, Hutan = Bab 2–3, Bukit = Bab 4, Danau = Bab 5–6, Lembah = Bab 7, Menara Data = Bab 8. */
    {id: 'padang', pace: 1.4, name: 'Padang Hitung', icon: '🌼', lv: [1, 3], desc: 'Bilangan 1–10: menghitung, membandingkan & urutan',
     spec: {kinds: ['hitung', 'hitung', 'banding', 'posisi', 'urutan'], max: 10}, mobs: ['lendir', 'lendirAir'], mini: 'lendirBunga', boss: 'rajaLendir'},
    {id: 'hutan', pace: 1.0, name: 'Hutan Tambah-Kurang', icon: '🌲', lv: [3, 5], req: 'padang', desc: 'Penjumlahan & pengurangan sampai 10',
     spec: {kinds: ['tambah', 'kurang', 'isi', 'tambah', 'kurang', 'pasangan', 'pasangan', 'cerita', 'berulang', 'keluarga'], max: 10}, mobs: ['jamur', 'jamurUngu', 'lendir'], boss: 'rajaJamur'},
    {id: 'bukit', pace: 1.3, name: 'Bukit Bentuk', icon: '⛰️', lv: [5, 7], req: 'hutan', desc: 'Bangun datar: mengenal, mengelompokkan & menyusun',
     spec: {kinds: ['bentuk', 'bentuk', 'kelompok', 'susun', 'pola']}, mobs: ['lendirBatu', 'jamurBatu'], boss: 'rajaBatu'},
    {id: 'danau', pace: 1.1, name: 'Danau Dua Puluh', icon: '🌊', lv: [7, 10], req: 'bukit', desc: 'Bilangan 11–20, nilai tempat, tambah & kurang sampai 20',
     spec: {kinds: ['belasan', 'belasan', 'puluhan', 'banding', 'urutan', 'tambah', 'tambah', 'kurang', 'dobel', 'isi', 'cerita'], max: 20}, mobs: ['lendirAir', 'kelelawar'], boss: 'rajaKelelawar'},
    {id: 'lembah', pace: 1.3, name: 'Lembah Ukur', icon: '📏', lv: [9, 12], req: 'danau', desc: 'Mengukur panjang benda',
     spec: {kinds: ['panjang', 'ukur']}, mobs: ['kelelawarDaun', 'jamurKayu'], boss: 'rajaJamurKayu'},
    {id: 'menara', pace: 1.4, name: 'Menara Data', icon: '📊', lv: [11, 14], req: 'lembah', desc: 'Diagram: mengelompokkan data, tabel turus & diagram gambar',
     spec: {kinds: ['data', 'data', 'turus'], max: 20}, mobs: ['kelelawarMalam', 'lendirUngu'], boss: 'rajaMalam'},
    /* Ujian Naik Kelas: terbuka setelah semua area di atas selesai (reqAll). 2 soal dari tiap area, lulus ≥ 75%. */
    {id: 'kastil', name: 'Kastil Ujian', icon: '🏰', lv: [14, 14], exam: true, reqAll: true, boss: 'naga',
     desc: 'Ujian Naik Kelas: 12 soal campuran'}
  ],

  /* Dunia Kelas 2 (GDD §15). Belum aktif: dipakai lewat MQ.Data.useKelas(2) setelah peta Kelas 2 dibuat.
     Monster: 15 monster baru (robot, siput, awan; gambar di monsters.js) + sebagian monster Kelas 1. */
  fieldsKelas2: [
    {id: 'k2ribu', kelas: 2, music: 'k2kota', pace: 1.3, name: 'Padang Seribu', icon: '💯', lv: [16, 17], desc: 'Bilangan sampai 1.000: ratusan, nilai tempat, loncat & urutan',
     spec: {kinds: ['ratusan', 'ratusan', 'nilai', 'lompat', 'banding', 'urutan'], max: 1000}, mobs: ['robotKecil', 'lendirAir'], mini: 'siputMadu', boss: 'rajaRobot'},
    {id: 'k2susun', kelas: 2, music: 'k2alam', pace: 1.4, name: 'Penjumlahan Bersusun', icon: '➕', lv: [17, 19], req: 'k2ribu', desc: 'Cara berhitung cepat & penjumlahan bersusun',
     spec: {kinds: ['bersusun', 'bersusun', 'bersusun', 'hitungCepat', 'hitungCepat'], max: 100}, mobs: ['siputHijau', 'jamur'], boss: 'rajaSiput'},
    {id: 'k2kurang', kelas: 2, music: 'k2hujan', pace: 1.4, name: 'Kurang Bersusun', icon: '➖', lv: [19, 21], req: 'k2susun', desc: 'Pengurangan bersusun, mengurang cepat & mengecek',
     spec: {kinds: ['kurangSusun', 'kurangSusun', 'kurangSusun', 'kurangCepat', 'kurangCepat', 'bersusun'], max: 100}, mobs: ['awanHujan', 'kelelawar'], boss: 'rajaAwan'},
    {id: 'k2ukur', kelas: 2, music: 'k2alam', pace: 1.4, name: 'Ukur & Data', icon: '📏', lv: [21, 23], req: 'k2kurang', desc: 'Panjang (cm, m), banyaknya air (L, dL), tabel & grafik',
     spec: {kinds: ['cm', 'cm', 'cm', 'air', 'air', 'air', 'data', 'turus'], max: 20}, mobs: ['robotMeteran', 'jamurKayu'], boss: 'rajaJamurKayu'},
    {id: 'k2waktu', kelas: 2, music: 'k2kota', pace: 1.5, name: 'Waktu & Uang', icon: '⏰', lv: [23, 24], req: 'k2ukur', desc: 'Membaca jam, lama waktu & berbelanja dengan uang',
     spec: {kinds: ['jam', 'jam', 'jam', 'durasi', 'durasi', 'uang', 'uang', 'uang']}, mobs: ['robotJam', 'kelelawarMalam'], boss: 'rajaMalam'},
    {id: 'k2kali1', kelas: 2, music: 'k2alam', pace: 1.3, name: 'Perkalian 1', icon: '✖️', lv: [24, 26], req: 'k2waktu', desc: 'Arti perkalian, perkalian 2, 5, 3 & 4',
     spec: {kinds: ['kaliArti', 'kaliArti', 'kaliTabel', 'kaliTabel', 'kaliTabel', 'kaliCerita'], tabel: [2, 5, 3, 4]}, mobs: ['siputKali', 'lendir'], boss: 'rajaRobotEmas'},
    {id: 'k2kali2', kelas: 2, music: 'k2petir', pace: 1.3, name: 'Perkalian 2', icon: '✖️', lv: [26, 27], req: 'k2kali1', desc: 'Perkalian 6, 7, 8, 9 & 1, pola perkalian',
     spec: {kinds: ['kaliTabel', 'kaliTabel', 'kaliTabel', 'kaliPola', 'kaliPola', 'kaliCerita'], tabel: [6, 7, 8, 9, 1]}, mobs: ['awanPetir', 'lendirUngu'], boss: 'rajaPetir'},
    {id: 'k2bangun', kelas: 2, music: 'k2alam', pace: 1.3, name: 'Bangun', icon: '🔺', lv: [27, 29], req: 'k2kali2', desc: 'Segitiga, segiempat, kubus & balok',
     spec: {kinds: ['segi', 'segi', 'segi', 'kotak', 'kotak']}, mobs: ['robotBatu', 'lendirBatu'], boss: 'rajaBatu'},
    {id: 'k2pecahan', kelas: 2, music: 'k2salju', pace: 1.4, name: 'Bilangan 10.000 & Pecahan', icon: '🍕', lv: [29, 30], req: 'k2bangun', desc: 'Bilangan sampai 10.000 & pecahan sederhana',
     spec: {kinds: ['ribuan', 'ribuan', 'ribuan', 'pecahan', 'pecahan', 'pecahan']}, mobs: ['awanSalju', 'hantuKertas'], boss: 'rajaTinta'},
    /* Ujian Naik Kelas 2: 2 soal dari tiap peta (18 soal), lulus ≥ 75%. */
    {id: 'k2kastil', kelas: 2, name: 'Istana Ujian', icon: '🏯', lv: [30, 30], exam: true, reqAll: true, boss: 'naga',
     desc: 'Ujian Naik Kelas 2: 18 soal campuran dari semua peta'}
  ],

  /* Dungeon Kelas 2 (GDD §15): gabungan peta 1–3, 4–5, 6–7, 8–9. Dipakai lewat MQ.Data.useKelas(2). */
  dungeonsKelas2: [
    {id: 'k2pabrik', kelas: 2, music: 'k2mesin', pace: 1.4, name: 'Pabrik Angka', icon: '🏭', req: 'k2kurang', lv: [19, 22], rooms: 6, keyRoom: 3, key: 'siputMadu',
     dungeon: true, desc: 'Mesin angka rusak! Bantu menyusun bilangan lagi.', topic: 'Bilangan 1.000, tambah & kurang bersusun',
     spec: {kinds: ['ratusan', 'nilai', 'lompat', 'bersusun', 'kurangSusun'], max: 100}, mobs: ['robotKecil', 'siputHijau'], boss: 'rajaRobot',
     reward: {coins: 30, items: {ramuan: 2, mahkota: 1, rodaGigi: 2}}},
    {id: 'k2menaraJam', kelas: 2, music: 'dgMenara', pace: 1.5, name: 'Menara Jam', icon: '🕰️', req: 'k2waktu', lv: [22, 25], rooms: 6, keyRoom: 3, key: 'awanHujan',
     dungeon: true, desc: 'Jam raksasa berhenti berdetak. Perbaiki waktunya!', topic: 'Panjang, air, waktu & uang',
     spec: {kinds: ['cm', 'air', 'jam', 'durasi', 'uang']}, mobs: ['robotMeteran', 'robotJam'], boss: 'rajaAwan',
     reward: {coins: 40, items: {ramuan: 2, mahkota: 2, pasirWaktu: 2}}},
    {id: 'k2guaPetir', kelas: 2, music: 'dgPetir', pace: 1.3, name: 'Gua Petir', icon: '⚡', req: 'k2kali2', lv: [26, 28], rooms: 7, keyRoom: 4, key: 'rajaSiput',
     dungeon: true, desc: 'Petir menyambar di dalam gua. Kalahkan dengan perkalian!', topic: 'Perkalian 1–9',
     spec: {kinds: ['kaliTabel', 'kaliTabel', 'kaliPola', 'kaliCerita', 'kaliArti']}, mobs: ['siputKali', 'awanPetir'], boss: 'rajaPetir',
     reward: {coins: 50, items: {ramuan: 2, mahkota: 2, kristalPetir: 2}}},
    {id: 'k2istanaSalju', kelas: 2, music: 'dgSalju', pace: 1.4, name: 'Istana Salju', icon: '❄️', req: 'k2pecahan', lv: [29, 31], rooms: 7, keyRoom: 4, key: 'robotBatu',
     dungeon: true, desc: 'Istana es penuh bangun dan pecahan. Siapa penjaganya?', topic: 'Bangun, bilangan 10.000 & pecahan',
     spec: {kinds: ['segi', 'kotak', 'ribuan', 'pecahan']}, mobs: ['awanSalju', 'siputKali'], boss: 'rajaRobotEmas',
     reward: {coins: 60, items: {ramuan: 3, mahkota: 2, esAbadi: 2}}}
  ],

  /* Kelas 3: Kepulauan Timbang (RENCANA §9, GDD §17). Tahap 1 (2026-12-08): semua tempat masih "soon" (🚧 Segera);
     spec, mobs & boss diisi di tahap 3–4. Dungeon Kelas 3 menyusul di tahap 5. */
  fieldsKelas3: [
    {id: 'k3ribu', kelas: 3, music: 'k2alam', pace: 1.3, name: 'Pantai Ribuan', icon: '🔢', lv: [31, 32], desc: 'Bilangan sampai 10.000: ribuan, nilai tempat, loncat & membandingkan',
     spec: {kinds: ['ribuan'], max: 10000}, mobs: ['buntalKuning', 'bintangLaut'], mini: 'uburBiru', boss: 'rajaBuntal'}, // tahap 3 (2026-12-08)
    {id: 'k3susun', kelas: 3, music: 'k2hujan', pace: 1.5, name: 'Teluk Bersusun', icon: '➕', lv: [32, 34], req: 'k3ribu', desc: 'Penjumlahan & pengurangan bersusun 3–4 angka',
     spec: {kinds: ['susunBesar', 'susunBesar', 'kurangBesar', 'kurangBesar'], max: 10000}, mobs: ['kelomangMerah', 'uburUngu'], boss: 'rajaKelomang'},
    {id: 'k3kali', kelas: 3, music: 'k2alam', pace: 1.4, name: 'Hutan Kelapa', icon: '✖️', lv: [34, 36], req: 'k3susun', desc: 'Aturan perkalian, kali 10 & 100, puluhan kali satuan',
     spec: {kinds: ['kaliAturan', 'kaliAturan', 'kaliPuluhan', 'kaliPuluhan', 'kaliTabel'], tabel: [2, 3, 4, 5, 6, 7, 8, 9]}, mobs: ['kepitingKelapa', 'guritaTinta'], boss: 'rajaRobotEmas'}, // bos: teman lama Kelas 2
    {id: 'k3bagi', kelas: 3, music: 'k2kota', pace: 1.4, name: 'Pasar Apung', icon: '➗', lv: [36, 38], req: 'k3kali', desc: 'Pembagian: bagi rata & kebalikan perkalian',
     spec: {kinds: ['bagi', 'bagi', 'bagi', 'bagiCerita']}, mobs: ['camarUsil', 'uburBiru'], boss: 'rajaGurita'},
    {id: 'k3sisa', kelas: 3, music: 'dgGua', pace: 1.4, name: 'Gua Sisa', icon: '🐚', lv: [38, 39], req: 'k3bagi', desc: 'Pembagian bersisa',
     spec: {kinds: ['bagiSisa', 'bagiSisa', 'bagiSisa', 'bagi', 'bagiCerita']}, mobs: ['buntalDuri', 'guritaBatu'], boss: 'rajaKepiting'}, // bos: teman lama Kelas 1
    {id: 'k3waktu', kelas: 3, music: 'k2kota', pace: 1.4, name: 'Dermaga Waktu', icon: '⏱️', lv: [39, 41], req: 'k3sisa', desc: 'Jam, menit & detik, lama waktu, panjang (km, m, cm)',
     spec: {kinds: ['jamMenit', 'jamMenit', 'lamaWaktu', 'lamaWaktu', 'km', 'km', 'jarakCerita']}, mobs: ['camarBadai', 'bintangJam'], boss: 'rajaCamar'},
    {id: 'k3timbang', kelas: 3, music: 'k2alam', pace: 1.4, name: 'Bukit Timbang', icon: '⚖️', lv: [41, 42], req: 'k3waktu', desc: 'Berat (g, kg), membaca timbangan & diagram batang',
     spec: {kinds: ['berat', 'berat', 'berat', 'batang', 'batang', 'beratCerita']}, mobs: ['kelomangEmas', 'guritaBatu'], boss: 'rajaKura'},
    {id: 'k3pecahan', kelas: 3, music: 'k2hujan', pace: 1.4, name: 'Laguna Pecahan', icon: '🍰', lv: [42, 44], req: 'k3timbang', desc: 'Pecahan: membaca, membandingkan & menjumlah pecahan',
     spec: {kinds: ['pecahanBaca', 'pecahanBaca', 'pecahanBanding', 'pecahanBanding', 'pecahanJumlah', 'pecahanJumlah', 'pecahanCerita']}, mobs: ['uburPecahan', 'uburUngu'], boss: 'ratuUbur'},
    {id: 'k3bentuk', kelas: 3, music: 'k2alam', pace: 1.4, name: 'Pulau Bentuk', icon: '⭕', lv: [44, 45], req: 'k3pecahan', desc: 'Lingkaran & bola, segitiga, bilangan yang belum diketahui (□)',
     spec: {kinds: ['lingkaran', 'lingkaran', 'segitiga', 'segitiga', 'isiKotak', 'isiKotak', 'bentukCerita']}, mobs: ['bintangSegitiga', 'buntalKuning'], boss: 'rajaBintang'},
    {id: 'k3benteng', kelas: 3, soon: true, name: 'Benteng Ujian', icon: '🌋', lv: [45, 45], exam: true, reqAll: true, boss: 'naga',
     desc: 'Ujian Naik Kelas 3 di Pulau Gunung Api'}
  ],
  dungeonsKelas3: [
    {id: 'k3kapal', kelas: 3, music: 'dgKapal', pace: 1.4, name: 'Kapal Bajak Laut Kue', icon: '⛵', req: 'k3kali', lv: [34, 37], rooms: 6, keyRoom: 3, key: 'kelomangEmas',
     dungeon: true, desc: 'Bajak laut kecil salah menghitung peti kue. Bantu hitung ulang!', topic: 'Bilangan 10.000, bersusun & perkalian',
     spec: {kinds: ['ribuan', 'susunBesar', 'kurangBesar', 'kaliAturan', 'kaliPuluhan'], max: 10000, tabel: [2, 3, 4, 5, 6, 7, 8, 9]}, mobs: ['bajakKecil', 'buntalKuning'], boss: 'rajaHiu',
     reward: {coins: 70, items: {ramuan: 3, mahkota: 2, mutiaraRibu: 2}}},
    {id: 'k3kerang', kelas: 3, music: 'dgGua', pace: 1.4, name: 'Gua Kerang Raksasa', icon: '🦪', req: 'k3sisa', lv: [39, 42], rooms: 6, keyRoom: 3, key: 'guritaTinta',
     dungeon: true, desc: 'Kerang raksasa menutup diri. Bagi mutiaranya dengan rata!', topic: 'Pembagian & bagi bersisa',
     spec: {kinds: ['bagi', 'bagi', 'bagiSisa', 'bagiSisa', 'bagiCerita']}, mobs: ['kerangMutiara', 'kelomangMerah'], boss: 'kerangRaksasa',
     reward: {coins: 80, items: {ramuan: 3, mahkota: 2, karangMerah: 2}}},
    {id: 'k3mercusuar', kelas: 3, music: 'dgMenara', pace: 1.4, name: 'Mercusuar Jam', icon: '🏮', req: 'k3timbang', lv: [42, 45], rooms: 6, keyRoom: 3, key: 'bintangJam',
     dungeon: true, desc: 'Lampu mercusuar mati, kapal-kapal tersesat. Atur jamnya lagi!', topic: 'Waktu, km, berat & diagram batang',
     spec: {kinds: ['jamMenit', 'lamaWaktu', 'km', 'berat', 'batang', 'jarakCerita', 'beratCerita']}, mobs: ['kabutKecil', 'camarBadai'], boss: 'rajaKabut',
     reward: {coins: 90, items: {ramuan: 3, mahkota: 2, lensaMercusuar: 2}}},
    {id: 'k3istana', kelas: 3, music: 'dgSalju', pace: 1.4, name: 'Istana Karang', icon: '🪸', req: 'k3bentuk', lv: [45, 48], rooms: 7, keyRoom: 4, key: 'uburPecahan',
     dungeon: true, desc: 'Raja Kuda Laut disihir. Bebaskan dia dan ambil Sisik Naga Laut!', topic: 'Pecahan, lingkaran, segitiga & bilangan □',
     spec: {kinds: ['pecahanBaca', 'pecahanBanding', 'pecahanJumlah', 'lingkaran', 'segitiga', 'isiKotak', 'pecahanCerita', 'bentukCerita']}, mobs: ['kudaLaut', 'bintangSegitiga'], boss: 'rajaKudaLaut',
     reward: {coins: 100, items: {ramuan: 3, mahkota: 3, sisikNaga: 2}}}
  ],

  /* Dungeon bercerita (dibuka dari menu 🏰 Dungeon, js/dungeon.js; tingkat ⭐/⭐⭐/⭐⭐⭐ di balance.js "tiers"):
     rooms ruang beruntun, HP tidak pulih; ruang keyRoom = monster kunci (key), ruang terakhir = bos, lalu peti.
     Cerita: adegan "<id>-intro", "<id>-key", "<id>-end" di story.js (tampil sekali). Bisa diulang untuk latihan & XP. */
  dungeons: [
    {id: 'guaPola', music: 'dgGua', pace: 1.3, name: 'Gua Pola', icon: '🕳️', req: 'bukit', lv: [5, 8], rooms: 5, keyRoom: 3, key: 'penjagaPola',
     dungeon: true, desc: 'Bantu Momo menyelamatkan keluarganya.', topic: 'Pola & bentuk',
     spec: {kinds: ['pola', 'bentuk', 'kelompok', 'susun']}, mobs: ['lendirBatu', 'jamurBatu', 'kelelawar'], boss: 'rajaBatu',
     reward: {coins: 15, items: {ramuan: 1, mahkota: 1, kristalPola: 2}}},
    {id: 'kapalKaram', music: 'dgKapal', pace: 1.2, name: 'Kapal Karam', icon: '⛵', req: 'danau', lv: [7, 10], rooms: 6, keyRoom: 3, key: 'kepitingBesar',
     dungeon: true, desc: 'Bantu Kapten Kumis mencari hartanya.', topic: 'Tambah & kurang sampai 20',
     spec: {kinds: ['tambah', 'kurang', 'isi', 'hitung', 'cerita'], max: 20}, mobs: ['kepiting', 'lendirLaut'], boss: 'rajaKepiting',
     reward: {coins: 25, items: {ramuan: 2, mahkota: 1, mutiara: 2}}},
    {id: 'perpustakaan', music: 'dgPerpus', pace: 1.4, name: 'Perpustakaan Tua', icon: '📚', req: 'lembah', lv: [10, 13], rooms: 7, keyRoom: 4, key: 'hantuTinta',
     dungeon: true, desc: 'Bantu Hantu Buku merapikan nomor halaman.', topic: 'Bilangan sampai 20 & diagram',
     spec: {kinds: ['urutan', 'belasan', 'banding', 'data', 'turus'], max: 20}, mobs: ['hantuKertas', 'kelelawarBuku'], boss: 'rajaTinta',
     reward: {coins: 35, items: {ramuan: 2, mahkota: 2, tinta: 2}}}
  ],

  /* Arena Latihan: selalu terbuka, soal mengikuti level & mode pilihan, monster ikut level pemain. */
  arena: {id: 'arena', name: 'Arena Latihan', icon: '🎯', desc: 'Latihan bebas: pilih jenis soal',
          mobs: ['lendir', 'kelelawar', 'jamur'], boss: 'naga'}
};

/* Dunia per kelas: fields/dungeons yang aktif mengikuti kelas yang sedang dimainkan (S.kelas). */
MQ.Data.byKelas = {1: {fields: MQ.Data.fields, dungeons: MQ.Data.dungeons}, 2: {fields: MQ.Data.fieldsKelas2, dungeons: MQ.Data.dungeonsKelas2},
                  3: {fields: MQ.Data.fieldsKelas3, dungeons: MQ.Data.dungeonsKelas3}};
/** Ganti dunia aktif: peta & dungeon kelas k. Kelas yang belum ada → Kelas 1. */
MQ.Data.useKelas = k => { const w = MQ.Data.byKelas[k] || MQ.Data.byKelas[1]; MQ.Data.fields = w.fields; MQ.Data.dungeons = w.dungeons; return MQ.Data.byKelas[k] ? k : 1; };
/** Semua dungeon dari semua kelas. */
MQ.Data.allDungeons = () => [].concat(...Object.values(MQ.Data.byKelas).map(w => w.dungeons));
/** Semua area dari semua kelas (untuk mencari area syarat). */
MQ.Data.allFields = () => [].concat(...Object.values(MQ.Data.byKelas).map(w => w.fields));
