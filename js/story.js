/* Math Quest — naskah cerita & latar cutscene.

   Setiap adegan (SCENES[id]) adalah daftar langkah. Satu langkah = satu baris dialog:
     {bg, actors, fx, who, text}
       bg     : latar (lihat BG) — tetap sampai diganti
       actors : {nama: posisi % dari kiri | null (keluar)} — tokoh yang tampil, tetap sampai diubah
                nama: hero, kakek, kiki, penyihir, robo, crystal, shard, atau id monster dari data.js
       fx     : efek: shake | flash | sparkle | shards | dark
       who    : yang berbicara (hero, kakek, kiki, penyihir, narator, atau id monster)
       text   : kalimat; {nama} diganti nama pahlawan
       music  : (pilihan) ganti musik mulai langkah ini: csCalm | csVillain | csSad | csWin | map | boss | dungeon
                (tanpa ini: musik bawaan adegan, lihat sceneMusic di cutscene.js)
   Id tiap baris untuk rekaman suara = "<adegan>-<nomor>" (mulai 1), mis. "prolog-3".
   Rekaman ditaruh di audio/vo/<id>.mp3 lalu id-nya dimasukkan ke VO di bawah. */
'use strict';
window.MQ = window.MQ || {};

MQ.Story = (() => {
  const NAMES = {kakek: 'Kakek Bilang', kiki: 'Kiki', penyihir: 'Penyihir Kusut', momo: 'Momo', kapten: 'Kapten Kumis', hantuBuku: 'Hantu Buku', robo: 'Robo', pipo: 'Pipo', narator: ''};
  /** Tokoh cerita yang memakai sprite lain dengan warna berbeda. */
  const ACTORS = {hantuBuku: {sprite: 'ghost', pal: {w: '#f4f4f4'}}};

  /** Id baris yang sudah punya rekaman suara (isi setelah file audio/vo/*.mp3 ditambahkan). */
  const VO = new Set([]);

  const SCENES = {
    prolog: [
      {bg: 'desa', actors: {kakek: 30, hero: 70, crystal: 50}, who: 'kakek', text: 'Halo, {nama}! Selamat datang di Desa Bilangan.'},
      {who: 'kakek', text: 'Lihat Kristal Angka itu. Kristal itu membuat semua angka di lembah ini rapi dan tertib.'},
      {bg: 'malam', actors: {kakek: null, hero: null, penyihir: 20}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Hihihi! Aku Penyihir Kusut. Aku TIDAK suka angka yang rapi!'},
      {fx: 'shards', actors: {crystal: null}, who: 'penyihir', text: 'Kristal ini kupecah jadi 6 kepingan! Biar semua angka kacau-balau!'},
      {bg: 'desa', actors: {penyihir: null, kakek: 30, hero: 70}, fx: 'shake', music: 'csSad', who: 'kakek', text: 'Oh tidak! Monster-monster jadi nakal karena angkanya kacau.'},
      {who: 'kakek', text: '{nama}, kamu pemberani dan pintar berhitung. Maukah kamu mengumpulkan 6 kepingan kristal?'},
      {music: 'map', who: 'hero', text: 'Siap, Kek! Aku akan mengumpulkan semuanya!'},
      {actors: {kiki: 50}, fx: 'sparkle', who: 'kiki', text: 'Kuk-kuk! Aku Kiki. Aku akan menemanimu berpetualang!'},
      {who: 'kakek', text: 'Kepingan pertama dibawa Raja Lendir di Padang Hitung. Hati-hati, ya!'}
    ],

    'padang-intro': [
      {bg: 'padang', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Ini Padang Hitung. Para lendir sedang bingung menghitung.'},
      {actors: {lendir: 80}, who: 'kiki', text: 'Kalahkan mereka dengan menghitung yang benar. Raja Lendir menyimpan kepingan pertama!'}
    ],
    'padang-shard': [
      {bg: 'padang', actors: {hero: 30, rajaLendir: 72}, who: 'rajaLendir', text: 'Blub... blub... aku kalah! Ini kepingannya.'},
      {actors: {rajaLendir: null, kiki: 60, shard: 72}, fx: 'sparkle', who: 'kiki', text: 'Hore! Kepingan kristal pertama! Tinggal 5 lagi.'}
    ],

    'hutan-intro': [
      {bg: 'hutan', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Hutan Tambah-Kurang gelap sekali...'},
      {actors: {jamur: 80}, who: 'kiki', text: 'Jamur-jamur di sini suka menambah dan mengurangi sembarangan. Ayo luruskan!'}
    ],
    'hutan-shard': [
      {bg: 'hutan', actors: {hero: 30, rajaJamur: 72}, who: 'rajaJamur', text: 'Puff! Hitunganmu hebat. Ambil kepingan ini.'},
      {actors: {rajaJamur: null, kiki: 60, shard: 72}, fx: 'sparkle', who: 'kiki', text: 'Dua kepingan! Kristalnya mulai bercahaya lagi.'}
    ],

    'bukit-intro': [
      {bg: 'bukit', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Bukit Bentuk penuh batu berbentuk aneh: kotak, bulat, dan segitiga.'},
      {actors: {lendirBatu: 80}, who: 'kiki', text: 'Raja Batu menjaga kepingan ketiga. Kenali bentuk dan polanya, ya!'}
    ],
    'bukit-shard': [
      {bg: 'bukit', actors: {hero: 30, rajaBatu: 72}, fx: 'shake', who: 'rajaBatu', text: 'Dug... dug... Kamu jago mengenal bentuk!'},
      {actors: {rajaBatu: null, kiki: 60, shard: 72}, fx: 'sparkle', who: 'kiki', text: 'Kepingan ketiga! Separuh kristal sudah kembali!'}
    ],

    'danau-intro': [
      {bg: 'danau', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Danau Dua Puluh airnya berkilau. Di sini hitungannya sampai dua puluh!'},
      {actors: {kelelawar: 80}, who: 'kiki', text: 'Awas, kelelawarnya cepat! Jawab dengan sigap.'}
    ],
    'danau-shard': [
      {bg: 'danau', actors: {hero: 30, rajaKelelawar: 72}, who: 'rajaKelelawar', text: 'Ciiit! Kamu lebih cepat dariku. Kepingan ini milikmu.'},
      {actors: {rajaKelelawar: null, kiki: 60, shard: 72}, fx: 'sparkle', who: 'kiki', text: 'Empat kepingan! Kamu makin kuat, {nama}!'}
    ],

    'lembah-intro': [
      {bg: 'lembah', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Di Lembah Ukur, semua benda harus diukur dengan teliti.'},
      {actors: {jamurKayu: 80}, who: 'kiki', text: 'Mana yang lebih panjang? Berapa kotak panjangnya? Ayo kita ukur!'}
    ],
    'lembah-shard': [
      {bg: 'lembah', actors: {hero: 30, rajaJamurKayu: 72}, who: 'rajaJamurKayu', text: 'Krek... Ukuranmu tepat sekali. Ambillah kepingannya.'},
      {actors: {rajaJamurKayu: null, kiki: 60, shard: 72}, fx: 'sparkle', who: 'kiki', text: 'Lima kepingan! Tinggal satu lagi di Menara Data.'}
    ],

    'menara-intro': [
      {bg: 'menara', actors: {hero: 30, kiki: 60}, who: 'kiki', text: 'Menara Data tinggi sekali. Semua catatan Desa Bilangan disimpan di sini!'},
      {actors: {kelelawarMalam: 80}, who: 'kiki', text: 'Penyihir mengacak tabel dan diagramnya. Hitung gambarnya dengan teliti, ya!'}
    ],
    'menara-shard': [
      {bg: 'menara', actors: {hero: 30, rajaMalam: 72}, who: 'rajaMalam', text: 'Hmm... Kamu pandai membaca tabel dan diagram.'},
      {actors: {rajaMalam: null, kiki: 55, shard: 75}, fx: 'sparkle', who: 'kiki', text: 'Keenam! Semua kepingan sudah terkumpul!'},
      {actors: {penyihir: 78, shard: null}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Grr! Kamu mengumpulkan semua kepinganku?'},
      {who: 'penyihir', text: 'Datanglah ke Kastil Ujian kalau berani! Raja Naga Api akan mengujimu!'},
      {actors: {penyihir: null}, music: 'map', who: 'kiki', text: 'Ayo ke Kastil Ujian! Kalau terasa sulit, berlatihlah dulu di area dan dungeon supaya makin kuat.'}
    ],

    'kastil-intro': [
      {bg: 'kastil', actors: {hero: 25, kiki: 45, penyihir: 80}, fx: 'dark', who: 'penyihir', text: 'Akhirnya kamu datang juga, {nama}!'},
      {actors: {naga: 70, penyihir: 90}, fx: 'shake', music: 'boss', who: 'penyihir', text: 'Raja Naga Api, uji anak itu dengan 12 soal sulit!'},
      {who: 'kiki', text: 'Jawab dengan tenang. Di ujian, musuh tidak menyerang. Kamu pasti bisa!'}
    ],
    /* ===== Dungeon bercerita ===== */
    'guaPola-intro': [
      {bg: 'gua', actors: {hero: 25, kiki: 45, momo: 75}, music: 'csSad', who: 'momo', text: 'Tolong! Aku Momo si tikus tanah. Keluargaku terkunci di dalam Gua Pola!'},
      {who: 'momo', text: 'Pintu-pintunya hanya terbuka kalau polanya benar.'},
      {music: 'dungeon', who: 'kiki', text: 'Ayo bantu Momo! Ingat, HP tidak pulih di dalam gua. Bawa ramuan!'}
    ],
    'guaPola-key': [
      {bg: 'gua', actors: {hero: 25, penjagaPola: 72}, fx: 'shake', who: 'penjagaPola', text: 'Grrr... Kamu memecahkan pola pintuku!'},
      {actors: {penjagaPola: null, momo: 72}, who: 'momo', text: 'Pintunya terbuka! Aku mendengar suara keluargaku di dalam!'}
    ],
    'guaPola-end': [
      {bg: 'gua', actors: {hero: 25, momo: 60, rajaBatu: null}, fx: 'sparkle', who: 'momo', text: 'Ayah! Ibu! Kalian selamat!'},
      {who: 'momo', text: 'Terima kasih, {nama}! Ini harta keluarga kami untukmu.'},
      {actors: {kiki: 42}, who: 'kiki', text: 'Kuk-kuk! Kamu pahlawan Gua Pola!'}
    ],
    'kapalKaram-intro': [
      {bg: 'kapal', actors: {hero: 25, kiki: 45, kapten: 75}, who: 'kapten', text: 'Arrr! Aku Kapten Kumis. Kapalku karam dan hartaku tercecer!'},
      {who: 'kapten', text: 'Para kepiting mengambil koin-koinku. Bantu aku menghitungnya kembali!'},
      {who: 'kiki', text: 'Hitung dengan teliti sampai dua puluh, ya!'}
    ],
    'kapalKaram-key': [
      {bg: 'kapal', actors: {hero: 25, kepitingBesar: 72}, fx: 'shake', who: 'kepitingBesar', text: 'Capit-capit! Baiklah, ini peta hartanya.'},
      {actors: {kepitingBesar: null, kapten: 72}, who: 'kapten', text: 'Peta harta! Peti kita ada di dek paling bawah!'}
    ],
    'kapalKaram-end': [
      {bg: 'kapal', actors: {hero: 25, kapten: 70}, fx: 'sparkle', who: 'kapten', text: 'Arrr, peti hartaku kembali!'},
      {who: 'kapten', text: 'Kamu pelaut yang cerdas, {nama}. Ambil bagianmu!'}
    ],
    'perpustakaan-intro': [
      {bg: 'perpus', actors: {hero: 25, kiki: 45, hantuBuku: 75}, who: 'hantuBuku', text: 'Sssst... Selamat datang di Perpustakaan Tua.'},
      {who: 'hantuBuku', text: 'Hantu-hantu nakal mengacak nomor halaman semua bukuku!'},
      {who: 'kiki', text: 'Urutkan bilangannya sampai dua puluh. Ayo, ini latihan bagus sebelum ujian!'}
    ],
    'perpustakaan-key': [
      {bg: 'perpus', actors: {hero: 25, hantuTinta: 72}, fx: 'flash', who: 'hantuTinta', text: 'Blop! Tintaku tumpah... nomornya kembali rapi.'},
      {actors: {hantuTinta: null, hantuBuku: 72}, who: 'hantuBuku', text: 'Rak pertama sudah rapi! Raja Tinta bersembunyi di rak paling atas.'}
    ],
    'perpustakaan-end': [
      {bg: 'perpus', actors: {hero: 25, rajaTinta: 72}, who: 'rajaTinta', text: 'Baiklah, baiklah! Aku berhenti mengacak buku.'},
      {actors: {rajaTinta: null, hantuBuku: 70}, fx: 'sparkle', who: 'hantuBuku', text: 'Terima kasih, {nama}! Buku-buku ini bisa dibaca semua anak lagi.'},
      {actors: {kiki: 45}, who: 'kiki', text: 'Kamu makin siap untuk Kastil Ujian!'}
    ],

    ending: [
      {bg: 'kastil', actors: {hero: 25, kiki: 45, naga: 70, penyihir: 90}, fx: 'shake', music: 'csVillain', who: 'penyihir', text: 'Tidaaak! Semua jawabanmu benar!'},
      {actors: {naga: null, penyihir: null}, fx: 'flash', music: 'csWin', who: 'narator', text: 'Penyihir Kusut kabur terbirit-birit. Keenam kepingan bersinar terang...'},
      {bg: 'desa', actors: {kakek: 30, hero: 70, kiki: 50, crystal: 50}, fx: 'sparkle', who: 'kakek', text: 'Kristal Angka utuh kembali! Terima kasih, {nama}!'},
      {who: 'kakek', text: 'Kamu lulus Kelas 1. Kamu pahlawan Desa Bilangan!'},
      {who: 'kiki', text: 'Kuk-kuk! Lihat, ada jalan baru menuju Kelas 2...'},
      {music: 'csCalm', who: 'narator', text: 'Bersambung...'}
    ],
    /* ===== Kelas 3: Neraca Emas Kepulauan Timbang (GDD §17) ===== */
    'k3ribu-intro': [
      {bg: 'k3ribu', actors: {hero: 30, kiki: 55}, who: 'kiki', text: 'Kuk-kuk! Ombaknya besar sekali. Kita sampai di Kepulauan Timbang!'},
      {actors: {pipo: 80}, music: 'csSad', who: 'pipo', text: 'Halo... Aku Pipo, nakhoda penyu. Pelan-pelan, hitung dulu!'},
      {who: 'pipo', text: 'Neraca Emas di pulau tengah jadi miring. Pembagian di sini tidak adil lagi.'},
      {actors: {pipo: null, penyihir: 80}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Hihihi! Sembilan batu timbangnya kuambil! Sekarang semua berantakan!'},
      {who: 'penyihir', text: 'Batunya kutitipkan ke sembilan raja laut. Selamat berenang!'},
      {actors: {penyihir: null, pipo: 80}, fx: 'shake', music: 'map', who: 'hero', text: 'Ayo, Pipo! Kita kembalikan kesembilan batu timbang itu.'},
      {actors: {buntalKuning: 62}, who: 'kiki', text: 'Angka di sini sampai ribuan. Lihat ribuan, ratusan, puluhan, lalu satuan!'}
    ],
    'k3ribu-shard': [
      {bg: 'k3ribu', actors: {hero: 30, rajaBuntal: 72}, who: 'rajaBuntal', text: 'Pfff... perutku kempis. Kamu jago ribuan! Ini batu timbang pertama.'},
      {actors: {rajaBuntal: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Batu pertama kembali! Neracanya bergerak sedikit. Tinggal delapan.'}
    ],
    'k3susun-intro': [
      {bg: 'k3susun', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Kelomang di teluk ini salah menyusun angka. Rumahnya jadi tertukar.'},
      {actors: {kelomangMerah: 80}, who: 'kiki', text: 'Susun yang rapi: satuan di bawah satuan. Lebih dari 9? Simpan 1!'}
    ],
    'k3susun-shard': [
      {bg: 'k3susun', actors: {hero: 30, rajaKelomang: 72}, who: 'rajaKelomang', text: 'Hitunganmu rapi sekali, sampai ribuan. Ambil batu timbang kedua.'},
      {actors: {rajaKelomang: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Dua batu kembali! Ombak di teluk mulai tenang.'}
    ],
    'k3kali-intro': [
      {bg: 'k3kali', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Hutan Kelapa ini dijaga... teman lamamu.'},
      {actors: {rajaRobotEmas: 80}, fx: 'shake', who: 'rajaRobotEmas', text: 'Bzzt! Penyihir menyuruhku menjaga batu ketiga. Kalikan kalau berani!'},
      {actors: {rajaRobotEmas: null, kepitingKelapa: 80}, who: 'kiki', text: 'Ingat: dikali 10, tambah satu nol. 23 × 4 = 20 × 4 ditambah 3 × 4!'}
    ],
    'k3kali-shard': [
      {bg: 'k3kali', actors: {hero: 30, rajaRobotEmas: 72}, who: 'rajaRobotEmas', text: 'Perkalianmu lebih cepat dari mesinku lagi! Ini batu timbang ketiga.'},
      {actors: {rajaRobotEmas: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Tiga batu! Pasar Apung di pulau berikutnya butuh pembagian yang adil.'}
    ],
    'k3bagi-intro': [
      {bg: 'k3bagi', actors: {hero: 30, pipo: 55}, music: 'csSad', who: 'pipo', text: 'Pasar Apung ribut sekali. Semua merasa bagiannya tidak adil.'},
      {actors: {camarUsil: 80}, who: 'kiki', text: 'Bagi rata artinya semua dapat sama banyak. 12 : 3 = 4, karena 3 × 4 = 12!'}
    ],
    'k3bagi-shard': [
      {bg: 'k3bagi', actors: {hero: 30, rajaGurita: 72}, who: 'rajaGurita', text: 'Delapan kakiku dapat bagian yang sama. Adil! Ambil batu keempat.'},
      {actors: {rajaGurita: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Empat batu! Pasar jadi tenang lagi. Ayo ke Gua Sisa.'}
    ],
    'k3sisa-intro': [
      {bg: 'k3sisa', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Di Gua Sisa, selalu ada yang tertinggal waktu dibagi.'},
      {actors: {rajaKepiting: 80}, fx: 'shake', who: 'rajaKepiting', text: 'Capit-capit! Ingat aku? Kali ini harta sisanya milikku!'},
      {actors: {rajaKepiting: null, buntalDuri: 80}, who: 'kiki', text: 'Sisa selalu lebih kecil dari pembagi. 14 : 4 = 3 sisa 2!'}
    ],
    'k3sisa-shard': [
      {bg: 'k3sisa', actors: {hero: 30, rajaKepiting: 72}, who: 'rajaKepiting', text: 'Kamu tidak pernah lupa sisanya. Baiklah, ini batu kelima.'},
      {actors: {rajaKepiting: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Lima batu! Neracanya hampir lurus separuh. Ayo ke Dermaga Waktu.'}
    ],
    'k3pecahan-intro': [
      {bg: 'k3pecahan', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Laguna Pecahan. Airnya tenang, tapi ratunya sedang sedih sekali.'},
      {actors: {ratuUbur: 80}, music: 'csSad', who: 'ratuUbur', text: 'Mahkotaku pecah jadi 4 potong sama besar! Tiap potong 1/4.'},
      {actors: {ratuUbur: null, uburPecahan: 80}, who: 'kiki', text: 'Pecahan: angka bawah = banyak bagian, angka atas = bagian yang diambil!'}
    ],
    'k3pecahan-shard': [
      {bg: 'k3pecahan', actors: {hero: 30, ratuUbur: 72}, who: 'ratuUbur', text: '4/4 potong kembali, mahkotaku utuh lagi! Terimalah batu timbang kedelapan.'},
      {actors: {ratuUbur: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Delapan batu! Tinggal satu lagi di Pulau Bentuk.'}
    ],
    // Dungeon Kelas 3: Kapal Bajak Laut Kue (peta 1–3)
    'k3kapal-intro': [
      {bg: 'k3kapal', actors: {hero: 25, pipo: 45, bajakKecil: 75}, music: 'csSad', who: 'bajakKecil', text: 'Tolong! Kami salah menghitung peti kue. Kapten bisa marah!'},
      {who: 'pipo', text: 'Bajak laut kecil ini baik hati. Mereka cuma suka kue.'},
      {actors: {bajakKecil: null}, who: 'kiki', text: 'Ayo hitung ulang! Ingat nilai tempat: ribuan, ratusan, puluhan, satuan.'}
    ],
    'k3kapal-key': [
      {bg: 'k3kapal', actors: {hero: 25, kelomangEmas: 72}, who: 'kelomangEmas', text: 'Aku bersembunyi di peti emas. Ternyata isinya 1.000 kue!'},
      {who: 'kiki', text: 'Kuncinya sudah dapat. Raja Hiu Karet menunggu di ujung kapal!'}
    ],
    'k3kapal-end': [
      {bg: 'k3kapal', actors: {hero: 25, bajakKecil: 60}, fx: 'sparkle', who: 'bajakKecil', text: 'Peti kue terhitung benar! Kapten pasti senang.'},
      {who: 'bajakKecil', text: 'Terima kasih! Ambil Mutiara Ribuan ini untuk membuat senjata.'}
    ],
    // Dungeon Kelas 3: Gua Kerang Raksasa (peta 4–5)
    'k3kerang-intro': [
      {bg: 'k3kerang', actors: {hero: 25, pipo: 45, kerangMutiara: 75}, music: 'csSad', who: 'kerangMutiara', text: 'Ibu kami, Kerang Raksasa, menutup diri. Mutiaranya dibagi tidak adil!'},
      {who: 'pipo', text: 'Kalau kerangnya tertutup, gua ini gelap terus.'},
      {actors: {kerangMutiara: null}, who: 'kiki', text: 'Ayo bagi rata! Ingat: bagi itu kebalikan dari kali.'}
    ],
    'k3kerang-key': [
      {bg: 'k3kerang', actors: {hero: 25, guritaTinta: 72}, who: 'guritaTinta', text: 'Maaf, tintaku membuat gua jadi gelap. Ini kuncinya!'},
      {who: 'kiki', text: 'Kerang Raksasa ada di ujung gua. Siap membagi rata?'}
    ],
    'k3kerang-end': [
      {bg: 'k3kerang', actors: {hero: 25, kerangMutiara: 60}, fx: 'sparkle', who: 'kerangMutiara', text: 'Mutiaranya sudah dibagi rata! Ibu mau terbuka lagi.'},
      {who: 'kerangMutiara', text: 'Terima kasih! Ambil Karang Merah ini untuk membuat perisai.'}
    ],
    // Dungeon Kelas 3: Mercusuar Jam (peta 6–7)
    'k3mercusuar-intro': [
      {bg: 'k3mercusuar', actors: {hero: 25, pipo: 45, kabutKecil: 75}, music: 'csSad', who: 'pipo', text: 'Lampu mercusuar mati! Kapal-kapal tersesat di kabut.'},
      {who: 'kabutKecil', text: 'Hihi! Jam mercusuar kami kacaukan. Lampunya tidak tahu kapan harus menyala!'},
      {actors: {kabutKecil: null}, who: 'kiki', text: 'Ayo atur jamnya lagi! Hitung menit dengan teliti, ya.'}
    ],
    'k3mercusuar-key': [
      {bg: 'k3mercusuar', actors: {hero: 25, bintangJam: 72}, who: 'bintangJam', text: 'Aku jarum jam mercusuar yang lepas. Ini kuncinya!'},
      {who: 'kiki', text: 'Raja Kabut ada di puncak. Dia takut cahaya terang!'}
    ],
    'k3mercusuar-end': [
      {bg: 'k3mercusuar', actors: {hero: 25, pipo: 60}, fx: 'sparkle', who: 'pipo', text: 'Lampunya menyala! Kabutnya pergi. Kapal-kapal bisa pulang.'},
      {who: 'pipo', text: 'Terima kasih! Ambil Lensa Mercusuar ini untuk membuat aksesori.'}
    ],
    // Dungeon Kelas 3: Istana Karang (peta 8–9)
    'k3istana-intro': [
      {bg: 'k3istana', actors: {hero: 25, pipo: 45, ratuUbur: 75}, music: 'csSad', who: 'ratuUbur', text: 'Raja Kuda Laut disihir Penyihir Kusut! Ia menutup Istana Karang.'},
      {who: 'pipo', text: 'Di dalam ada Sisik Naga Laut. Sisik itu kuat sekali!'},
      {actors: {ratuUbur: null}, who: 'kiki', text: 'Ayo masuk! Soalnya pecahan dan bentuk. Kita pasti bisa!'}
    ],
    'k3istana-key': [
      {bg: 'k3istana', actors: {hero: 25, uburPecahan: 72}, who: 'uburPecahan', text: 'Aku menemukan kunci istana di bawah karang. Ini untukmu!'},
      {who: 'kiki', text: 'Raja Kuda Laut ada di singgasana. Ayo bebaskan dia dari sihir!'}
    ],
    'k3istana-end': [
      {bg: 'k3istana', actors: {hero: 25, rajaKudaLaut: 62}, fx: 'sparkle', who: 'rajaKudaLaut', text: 'Sihirnya hilang! Terima kasih, Pahlawan.'},
      {who: 'rajaKudaLaut', text: 'Ambil Sisik Naga Laut ini. Buat perlengkapan terkuat untuk melawan Penyihir Kusut!'}
    ],
    // sekali saat pertama bertarung di wilayah Kelas 3 (battle.js): HP & damage tampil ×10 (GDD §17)
    'k3angka': [
      {bg: 'k3ribu', actors: {hero: 30, pipo: 60}, who: 'pipo', text: 'Tunggu! Di Kepulauan Timbang, semua angka 10 kali lebih besar.'},
      {who: 'kiki', text: 'HP-mu dikali 10. Serangan monster juga dikali 10. Jadi tetap seimbang!'},
      {who: 'pipo', text: 'Kali 10 itu mudah: tambah satu nol di belakang. HP 200 jadi 2.000!'}
    ],
    'k3bentuk-intro': [
      {bg: 'k3bentuk', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Pulau Bentuk! Batunya ada yang bulat seperti bola, ada yang runcing seperti segitiga.'},
      {actors: {rajaBintang: 80}, fx: 'shake', who: 'rajaBintang', text: 'Batu timbang terakhir ada padaku. Kenal lingkaran dan segitiga? Buktikan!'},
      {actors: {rajaBintang: null, bintangSegitiga: 80}, who: 'kiki', text: 'Jari-jari: dari titik pusat ke tepi. Diameter: dari tepi ke tepi, panjangnya 2 jari-jari!'}
    ],
    'k3bentuk-shard': [
      {bg: 'k3bentuk', actors: {hero: 30, rajaBintang: 72}, who: 'rajaBintang', text: 'Kamu kenal semua bentukku! Terimalah batu timbang kesembilan.'},
      {actors: {rajaBintang: null, pipo: 55, shard: 75}, fx: 'sparkle', who: 'pipo', text: 'Sembilan batu sudah kembali! Neraca Emas bisa seimbang lagi!'},
      {actors: {penyihir: 80, shard: null}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Grr! Kamu lagi! Batunya kembali, tapi Neraca Emas masih kukunci!'},
      {who: 'penyihir', text: 'Datanglah ke Benteng Ujian di Pulau Gunung Api. Naga Laut menunggumu!'},
      {actors: {penyihir: null}, music: 'map', who: 'kiki', text: 'Kita bersiap dulu! Berlatih di peta dan dungeon supaya makin kuat.'}
    ],
    'k3waktu-intro': [
      {bg: 'k3waktu', actors: {hero: 30, pipo: 55}, music: 'csSad', who: 'pipo', text: 'Gawat! Semua jam di Dermaga Waktu kacau. Kapal-kapal jadi terlambat.'},
      {actors: {rajaCamar: 80}, fx: 'shake', who: 'rajaCamar', text: 'Kaak! Aku terbang 3 kilometer tiap pagi. Kamu pasti kalah cepat!'},
      {actors: {rajaCamar: null, bintangJam: 80}, who: 'kiki', text: 'Ingat: 1 jam = 60 menit, 1 menit = 60 detik, 1 km = 1.000 m!'}
    ],
    'k3waktu-shard': [
      {bg: 'k3waktu', actors: {hero: 30, rajaCamar: 72}, who: 'rajaCamar', text: 'Hitungan waktumu tepat sekali. Ini batu timbang keenam.'},
      {actors: {rajaCamar: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Enam batu! Kapal berangkat tepat waktu lagi. Berikutnya Bukit Timbang.'}
    ],
    'k3timbang-intro': [
      {bg: 'k3timbang', actors: {hero: 30, pipo: 55}, who: 'pipo', text: 'Bukit Timbang! Di sini semua ditimbang dulu sebelum dibagi.'},
      {actors: {rajaKura: 80}, fx: 'shake', who: 'rajaKura', text: 'Hmm... aku berat sekali. Coba saja geser aku dari batu timbang ini!'},
      {actors: {rajaKura: null, kelomangEmas: 80}, who: 'kiki', text: 'Ingat: 1 kilogram = 1.000 gram. Lihat ujung jarum timbangan!'}
    ],
    'k3timbang-shard': [
      {bg: 'k3timbang', actors: {hero: 30, rajaKura: 72}, who: 'rajaKura', text: 'Kamu menimbang lebih teliti dariku. Ambillah batu timbang ketujuh.'},
      {actors: {rajaKura: null, pipo: 60, shard: 78}, fx: 'sparkle', who: 'pipo', text: 'Tujuh batu! Neraca Emas makin lurus. Berikutnya Laguna Pecahan.'}
    ],
    /* ===== Kelas 2: Jam Besar Kota Seribu (GDD §13) ===== */
    'k2ribu-intro': [
      {bg: 'seribu', actors: {hero: 30, kiki: 55}, who: 'kiki', text: 'Kuk-kuk! Kita sampai di Kota Seribu. Di sini angkanya sampai seribu!'},
      {actors: {robo: 80}, music: 'csSad', who: 'robo', text: 'Bip-bip! Tolong! Aku Robo, penjaga Jam Besar kota ini.'},
      {who: 'robo', text: 'Jam Besar berhenti berdetak. Angka 1 sampai 9 di jamnya hilang semua!'},
      {actors: {robo: null, penyihir: 80}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Hihihi! Aku yang mengambilnya! Tanpa angka, waktu jadi kusut!'},
      {who: 'penyihir', text: 'Kubagikan angkanya ke sembilan raja. Coba saja ambil kalau bisa!'},
      {actors: {penyihir: null, robo: 80}, fx: 'shake', music: 'map', who: 'hero', text: 'Tenang, Robo. Aku akan mengembalikan kesembilan angka itu!'},
      {actors: {robotKecil: 62}, who: 'kiki', text: 'Lihat, robot-robot jadi nakal karena jamnya berhenti. Hitung ratusan dengan teliti, ya!'}
    ],
    'k2ribu-shard': [
      {bg: 'seribu', actors: {hero: 30, rajaRobot: 72}, who: 'rajaRobot', text: 'Bzzt... Hitunganmu benar semua. Ini angka 1.'},
      {actors: {rajaRobot: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 1 kembali ke Jam Besar! Tinggal 8 lagi. Bip!'}
    ],
    'k2susun-intro': [
      {bg: 'k2susun', actors: {hero: 30, robo: 55}, who: 'robo', text: 'Siput-siput di hutan ini tersesat. Mereka lupa cara menyusun angka.'},
      {actors: {siputHijau: 80}, who: 'kiki', text: 'Susun satuan di bawah satuan, puluhan di bawah puluhan. Jangan lupa menyimpan!'}
    ],
    'k2susun-shard': [
      {bg: 'k2susun', actors: {hero: 30, rajaSiput: 72}, who: 'rajaSiput', text: 'Pelan-pelan tapi pasti... kamu menang. Ambil angka 2.'},
      {actors: {rajaSiput: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 2 kembali! Jarum jamnya mulai bergerak sedikit!'}
    ],
    'k2kurang-intro': [
      {bg: 'k2kurang', actors: {hero: 30, kiki: 55}, who: 'kiki', text: 'Brr, hujan terus di danau ini! Awan-awan jadi nakal.'},
      {actors: {awanHujan: 80}, who: 'robo', text: 'Kalau angka atas lebih kecil, pinjam dulu dari puluhan. Bip!'}
    ],
    'k2kurang-shard': [
      {bg: 'k2kurang', actors: {hero: 30, rajaAwan: 72}, who: 'rajaAwan', text: 'Huuu... hujanku berhenti. Ini angka 3.'},
      {actors: {rajaAwan: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 3! Lihat, matahari muncul lagi!'}
    ],
    'k2ukur-intro': [
      {bg: 'k2ukur', actors: {hero: 30, robo: 55}, who: 'robo', text: 'Di Lembah Ukur, robot meteran mengukur sembarangan.'},
      {actors: {rajaJamurKayu: 80}, who: 'kiki', text: 'Eh, itu Raja Jamur Kayu! Penyihir membawanya ke sini juga.'},
      {who: 'kiki', text: 'Ingat: 1 meter sama dengan 100 sentimeter. Ukur dengan teliti!'}
    ],
    'k2ukur-shard': [
      {bg: 'k2ukur', actors: {hero: 30, rajaJamurKayu: 72}, who: 'rajaJamurKayu', text: 'Krek... Kamu masih jago mengukur. Ambil angka 4.'},
      {actors: {rajaJamurKayu: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 4 kembali! Kita sudah hampir setengah jalan!'}
    ],
    'k2waktu-intro': [
      {bg: 'k2waktu', actors: {hero: 30, robo: 55}, who: 'robo', text: 'Pasar kota jadi kacau. Tidak ada yang tahu jam berapa sekarang!'},
      {actors: {robotJam: 80}, who: 'kiki', text: 'Jarum pendek menunjuk jam, jarum panjang menunjuk menit. Ayo bantu!'}
    ],
    'k2waktu-shard': [
      {bg: 'k2waktu', actors: {hero: 30, rajaMalam: 72}, who: 'rajaMalam', text: 'Hmm, kamu tepat waktu sekali. Ini angka 5.'},
      {actors: {rajaMalam: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 5! Jam Besar berdetak sebentar. Tik... tok...'}
    ],
    'k2kali1-intro': [
      {bg: 'k2kali1', actors: {hero: 30, kiki: 55}, who: 'kiki', text: 'Di sini kita belajar perkalian. Perkalian itu penjumlahan berulang!'},
      {actors: {siputKali: 80}, who: 'robo', text: '3 kali 4 artinya 3 kelompok, isinya masing-masing 4. Bip!'}
    ],
    'k2kali1-shard': [
      {bg: 'k2kali1', actors: {hero: 30, rajaRobotEmas: 72}, fx: 'shake', who: 'rajaRobotEmas', text: 'Mesinku kalah cepat dari perkalianmu! Ambil angka 6.'},
      {actors: {rajaRobotEmas: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 6 kembali! Kamu hebat, {nama}!'}
    ],
    'k2kali2-intro': [
      {bg: 'k2kali2', actors: {hero: 30, robo: 55}, fx: 'flash', who: 'robo', text: 'Awas, petir! Awan petir menyambar di mana-mana.'},
      {actors: {awanPetir: 80}, who: 'kiki', text: 'Sekarang perkalian 6, 7, 8, dan 9. Kalau lupa, lihat polanya, ya!'}
    ],
    'k2kali2-shard': [
      {bg: 'k2kali2', actors: {hero: 30, rajaPetir: 72}, fx: 'flash', who: 'rajaPetir', text: 'Duaar! Kamu lebih cepat dari petir. Ini angka 7.'},
      {actors: {rajaPetir: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 7! Tinggal dua lagi!'}
    ],
    'k2bangun-intro': [
      {bg: 'k2bangun', actors: {hero: 30, kiki: 55}, who: 'kiki', text: 'Bukit ini penuh bangun: segitiga, persegi, kubus, dan balok.'},
      {actors: {rajaBatu: 80}, fx: 'shake', who: 'kiki', text: 'Raja Batu! Kamu juga ikut Penyihir? Hitung sisi dan sudutnya!'}
    ],
    'k2bangun-shard': [
      {bg: 'k2bangun', actors: {hero: 30, rajaBatu: 72}, fx: 'shake', who: 'rajaBatu', text: 'Dug... dug... Kamu kenal semua bangun. Ambil angka 8.'},
      {actors: {rajaBatu: null, robo: 60, shard: 78}, fx: 'sparkle', who: 'robo', text: 'Angka 8 kembali! Tinggal satu angka lagi!'}
    ],
    'k2pecahan-intro': [
      {bg: 'k2pecahan', actors: {hero: 30, robo: 55}, who: 'robo', text: 'Ini tempat terakhir. Angkanya sampai sepuluh ribu!'},
      {actors: {rajaTinta: 80}, who: 'kiki', text: 'Raja Tinta membagi kue sembarangan. Bagian yang sama besar itu namanya pecahan!'}
    ],
    'k2pecahan-shard': [
      {bg: 'k2pecahan', actors: {hero: 30, rajaTinta: 72}, who: 'rajaTinta', text: 'Baiklah, baiklah. Ini angka 9, yang terakhir.'},
      {actors: {rajaTinta: null, robo: 55, shard: 75}, fx: 'sparkle', who: 'robo', text: 'Kesembilan angka sudah kembali! Bip-bip-bip!'},
      {actors: {penyihir: 80, shard: null}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Grr! Lagi-lagi kamu! Tapi Jam Besar belum menyala!'},
      {who: 'penyihir', text: 'Datanglah ke Istana Ujian. Raja Naga sudah memakai baju besi!'},
      {actors: {penyihir: null}, music: 'map', who: 'kiki', text: 'Ayo ke Istana Ujian! Kalau terasa sulit, berlatih dulu di peta dan dungeon.'}
    ],
    'k2kastil-intro': [
      {bg: 'kastil', actors: {hero: 25, robo: 45, penyihir: 80}, fx: 'dark', who: 'penyihir', text: 'Kamu datang juga, {nama}! Ini ujian Kelas 2!'},
      {actors: {naga: 70, penyihir: 90}, fx: 'shake', music: 'boss', who: 'penyihir', text: 'Raja Naga, uji anak itu dengan soal dari semua peta!'},
      {who: 'robo', text: 'Jawab dengan tenang. Di ujian, musuh tidak menyerang. Kamu pasti bisa!'}
    ],
    ending2: [
      {bg: 'kastil', actors: {hero: 25, robo: 45, naga: 70, penyihir: 90}, fx: 'shake', music: 'csVillain', who: 'penyihir', text: 'Tidaaak! Kamu lulus lagi!'},
      {actors: {naga: null}, who: 'penyihir', text: 'Awas, ya! Tunggu aku di Kelas 3!'},
      {actors: {penyihir: null}, fx: 'flash', music: 'csWin', who: 'narator', text: 'Penyihir Kusut kabur lagi. Angka 1 sampai 9 bersinar di Jam Besar...'},
      {bg: 'desa', actors: {robo: 40, hero: 70, kiki: 55}, fx: 'sparkle', who: 'robo', text: 'Tik-tok, tik-tok! Jam Besar berdetak lagi! Terima kasih, {nama}!'},
      {actors: {kakek: 20}, who: 'kakek', text: 'Kamu lulus Kelas 2! Desa Bilangan dan Kota Seribu bangga padamu.'},
      {who: 'kiki', text: 'Kuk-kuk! Petualangan Kelas 3 menunggu kita...'},
      {music: 'csCalm', who: 'narator', text: 'Bersambung...'}
    ],

    /* ===== Dungeon Kelas 2 ===== */
    // 🗼 Menara Tanpa Akhir (2026-12-05): diputar sekali saat pertama kali naik menara
    'menara-intro': [
      {bg: 'kastil', actors: {hero: 25, kiki: 45}, who: 'kiki', text: 'Kuk-kuk! Lihat menara itu, {nama}! Tingginya sampai menembus awan!'},
      {actors: {penyihir: 75}, fx: 'flash', music: 'csVillain', who: 'penyihir', text: 'Hihihi! Itu Menara Tanpa Akhir buatanku. Puncaknya TIDAK ADA!'},
      {who: 'penyihir', text: 'Makin tinggi, monsternya makin kuat dan soalnya makin sulit. Kamu pasti menyerah!'},
      {fx: 'shake', who: 'hero', text: 'Aku tidak takut! Aku akan naik setinggi-tingginya!'},
      {actors: {penyihir: null}, fx: 'sparkle', music: 'map', who: 'kiki', text: 'Setiap mengalahkan bos, kita dapat Kristal Menara. Kristal membuatmu lebih kuat di dalam menara.'},
      {who: 'kiki', text: 'Di menara tidak ada XP. Yang penting teliti menjawab. Ayo naik!'}
    ],

    'k2pabrik-intro': [
      {bg: 'k2pabrik', actors: {hero: 25, kiki: 45, robo: 75}, music: 'csSad', who: 'robo', text: 'Teman-temanku tersangkut di mesin Pabrik Angka!'},
      {who: 'robo', text: 'Mesinnya hanya mau berhenti kalau angkanya disusun dengan benar.'},
      {music: 'dungeon', who: 'kiki', text: 'Ingat, HP tidak pulih di dalam pabrik. Bawa ramuan!'}
    ],
    'k2pabrik-key': [
      {bg: 'k2pabrik', actors: {hero: 25, siputMadu: 72}, who: 'siputMadu', text: 'Maaf, maduku membuat mesinnya lengket...'},
      {actors: {siputMadu: null, robo: 72}, who: 'robo', text: 'Mesinnya melambat! Ayo ke ruang kendali!'}
    ],
    'k2pabrik-end': [
      {bg: 'k2pabrik', actors: {hero: 25, robo: 60}, fx: 'sparkle', who: 'robo', text: 'Mesinnya berhenti! Teman-temanku bebas! Bip-bip!'},
      {who: 'robo', text: 'Ini roda gigi dari pabrik untukmu, {nama}.'}
    ],
    'k2menaraJam-intro': [
      {bg: 'k2menaraJam', actors: {hero: 25, kiki: 45, robo: 75}, who: 'robo', text: 'Di dalam Menara Jam ada roda-roda besar. Semuanya macet!'},
      {music: 'dungeon', who: 'kiki', text: 'Ayo naik ke atas. Hitung panjang, air, waktu, dan uang dengan teliti!'}
    ],
    'k2menaraJam-key': [
      {bg: 'k2menaraJam', actors: {hero: 25, awanHujan: 72}, who: 'awanHujan', text: 'Huuu... aku cuma ingin berteduh di menara.'},
      {actors: {awanHujan: null, robo: 72}, who: 'robo', text: 'Roda pertama berputar lagi! Ayo ke puncak!'}
    ],
    'k2menaraJam-end': [
      {bg: 'k2menaraJam', actors: {hero: 25, robo: 60}, fx: 'sparkle', who: 'robo', text: 'Tik-tok! Roda-roda Menara Jam berputar semua!'},
      {who: 'robo', text: 'Ambil pasir waktu ini. Terima kasih, {nama}!'}
    ],
    'k2guaPetir-intro': [
      {bg: 'k2guaPetir', actors: {hero: 25, kiki: 45, robo: 75}, fx: 'flash', who: 'robo', text: 'Bip... baterai... habis... Aku perlu tenaga petir...'},
      {music: 'dungeon', who: 'kiki', text: 'Di Gua Petir, kalahkan musuh dengan perkalian. Ayo isi baterai Robo!'}
    ],
    'k2guaPetir-key': [
      {bg: 'k2guaPetir', actors: {hero: 25, rajaSiput: 72}, who: 'rajaSiput', text: 'Kamu cepat sekali berhitung... untuk ukuran siput.'},
      {actors: {rajaSiput: null, robo: 72}, fx: 'flash', who: 'robo', text: 'Baterai setengah penuh! Sedikit lagi!'}
    ],
    'k2guaPetir-end': [
      {bg: 'k2guaPetir', actors: {hero: 25, robo: 60}, fx: 'flash', who: 'robo', text: 'BIP! Baterai penuh! Aku kuat lagi!'},
      {who: 'robo', text: 'Kristal petir ini untukmu, {nama}.'}
    ],
    'k2istanaSalju-intro': [
      {bg: 'k2istanaSalju', actors: {hero: 25, kiki: 45, robo: 75}, who: 'robo', text: 'Air mancur Kota Seribu membeku jadi Istana Salju!'},
      {music: 'dungeon', who: 'kiki', text: 'Brr, dingin! Kenali bangun dan pecahan untuk mencairkan esnya.'}
    ],
    'k2istanaSalju-key': [
      {bg: 'k2istanaSalju', actors: {hero: 25, robotBatu: 72}, fx: 'shake', who: 'robotBatu', text: 'Krak! Badan batuku retak...'},
      {actors: {robotBatu: null, robo: 72}, who: 'robo', text: 'Esnya mulai mencair! Penjaganya ada di ruang terakhir.'}
    ],
    'k2istanaSalju-end': [
      {bg: 'k2istanaSalju', actors: {hero: 25, robo: 60}, fx: 'sparkle', who: 'robo', text: 'Air mancurnya mengalir lagi! Kota Seribu segar kembali!'},
      {who: 'robo', text: 'Es abadi ini untukmu. Kamu pahlawan Kota Seribu!'}
    ]
  };

  /* ===== Latar cutscene (kanvas 160×96 "piksel") ===== */
  const BG = {
    desa:   {sky: ['#41a6f6', '#73eff7', '#a6f4f9'], ground: '#38b764', deco: 'houses'},
    malam:  {sky: ['#1a1c2c', '#29366f', '#3b5dc9'], ground: '#257179', deco: 'houses', stars: true},
    padang: {sky: ['#41a6f6', '#73eff7', '#a6f4f9'], ground: '#38b764', deco: 'flowers'},
    hutan:  {sky: ['#257179', '#38b764', '#a7f070'], ground: '#257179', deco: 'trees'},
    bukit:  {sky: ['#5bb8f8', '#a6f4f9', '#f4f4f4'], ground: '#8fbf6a', deco: 'rocks'},
    danau:  {sky: ['#41a6f6', '#73eff7', '#a6f4f9'], ground: '#41a6f6', deco: 'water'},
    lembah: {sky: ['#ef7d57', '#ffcd75', '#fff3b0'], ground: '#d4a373', deco: 'cliffs'},
    menara: {sky: ['#1a1c2c', '#29366f', '#5d275d'], ground: '#333c57', deco: 'tower', stars: true},
    kastil: {sky: ['#1a1c2c', '#5d275d', '#b13e53'], ground: '#566c86', deco: 'castle'},
    gua:    {sky: ['#1a1c2c', '#333c57', '#566c86'], ground: '#566c86', deco: 'rocks', stars: true},
    kapal:  {sky: ['#41a6f6', '#73eff7', '#a6f4f9'], ground: '#41a6f6', deco: 'ship'},
    perpus: {sky: ['#5d275d', '#b13e53', '#ab5236'], ground: '#ab5236', deco: 'shelves', stars: true},
    seribu: {sky: ['#41a6f6', '#73eff7', '#a6f4f9'], ground: '#38b764', deco: 'flowers'}
  };
  // Kelas 2: cadangan latar sederhana (bila mesin latar pertarungan tidak ada) = latar Kelas 1 yang mirip
  BG.k2susun = BG.hutan; BG.k2kurang = BG.danau; BG.k2ukur = BG.lembah; BG.k2waktu = BG.desa; BG.k2kali1 = BG.padang; BG.k2kali2 = BG.gua; BG.k2bangun = BG.bukit; BG.k2pecahan = BG.malam; BG.k2pabrik = BG.gua; BG.k2menaraJam = BG.menara; BG.k2guaPetir = BG.gua; BG.k2istanaSalju = BG.kastil;
  BG.k3ribu = BG.kapal; BG.k3susun = BG.lembah; BG.k3kali = BG.hutan; BG.k3bagi = BG.kapal; BG.k3sisa = BG.gua; BG.k3timbang = BG.lembah; BG.k3waktu = BG.kapal; BG.k3pecahan = BG.danau; BG.k3bentuk = BG.kapal; BG.k3kapal = BG.kapal; BG.k3kerang = BG.gua; BG.k3mercusuar = BG.kapal; BG.k3istana = BG.danau; // Kelas 3
  function drawBg(canvas, kind) {
    // Kanvas tegak (160×230) agar pas di layar HP; pemandangan digambar di 96 baris bawah (OFF = geser ke bawah)
    const W = 160, H = 230, OFF = H - 96, SC = 4, b = BG[kind] || BG.desa;
    canvas.width = W * SC; canvas.height = H * SC;
    const x = canvas.getContext('2d');
    x.scale(SC, SC);
    const rect = (c, a, y, w, h) => { x.fillStyle = c; x.fillRect(a, y + OFF, w, h); };
    const circle = (cx, cy, r, c) => { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); rect(c, cx - w, cy + dy, w * 2 + 1, 1); } };
    let seed = 5;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // langit bertingkat memenuhi bagian atas kanvas
    const band = Math.ceil((OFF + 66) / 3);
    b.sky.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * band, W, band); });
    x.fillStyle = b.sky[2]; x.fillRect(0, 2 * band, W, H - 2 * band);
    if (b.stars) for (let i = 0; i < 45; i++) { x.fillStyle = '#f4f4f4'; x.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * (OFF + 60)), 1, 1); }
    if (!b.stars) [[30, 40], [110, 70]].forEach(([cx, cy]) => { x.fillStyle = '#f4f4f4'; x.fillRect(cx - 8, cy, 18, 4); x.fillRect(cx - 4, cy - 3, 9, 3); }); // awan
    rect(b.ground, 0, 70, W, 26);
    rect('#1a1c2c', 0, 70, W, 1);
    if (b.deco === 'houses') {
      [[14, '#e43b44'], [52, '#41a6f6'], [118, '#ffcd75']].forEach(([hx, roof]) => {
        rect('#1a1c2c', hx - 1, 49, 24, 22); rect('#ffe4c4', hx, 50, 22, 20); rect('#ab5236', hx + 8, 58, 6, 12);
        for (let i = 0; i < 9; i++) rect('#1a1c2c', hx - 3 + i, 49 - i, 28 - i * 2, 1), rect(roof, hx - 2 + i, 49 - i, 26 - i * 2, 1);
      });
    } else if (b.deco === 'flowers') {
      for (let i = 0; i < 40; i++) rect(['#e43b44', '#ffcd75', '#f4f4f4', '#257179'][i % 4], Math.floor(rnd() * W), 72 + Math.floor(rnd() * 22), 2, 2);
    } else if (b.deco === 'trees') {
      for (let i = 0; i < 9; i++) { const tx = 8 + i * 18; rect('#5d275d', tx - 1, 52, 3, 20); circle(tx, 48, 9, '#1a4c4f'); circle(tx - 2, 46, 5, '#38b764'); }
    } else if (b.deco === 'rocks') {
      for (let i = 0; i < 6; i++) { const rx = 6 + i * 27; circle(rx, 70, 12, '#94b0c2'); circle(rx - 3, 67, 6, '#f4f4f4'); }
    } else if (b.deco === 'water') {
      rect('#ffcd75', 0, 70, W, 4);
      for (let i = 0; i < 20; i++) rect('#73eff7', Math.floor(rnd() * W), 76 + Math.floor(rnd() * 18), 5, 1);
    } else if (b.deco === 'cliffs') {
      for (let i = 0; i < 8; i++) rect('#ab5236', Math.floor(rnd() * 140), 74 + Math.floor(rnd() * 18), 14, 2);
      rect('#ab5236', 0, 40, 20, 30); rect('#ab5236', 140, 34, 20, 36);
    } else if (b.deco === 'tower') {
      rect('#1a1c2c', 69, 14, 22, 57); rect('#94b0c2', 70, 15, 20, 55); rect('#566c86', 82, 15, 8, 55);
      for (let y = 22; y < 64; y += 10) rect('#ffcd75', 77, y, 4, 5);
      rect('#e43b44', 66, 8, 28, 7);
    } else if (b.deco === 'ship') {
      for (let i = 0; i < 16; i++) rect('#73eff7', Math.floor(rnd() * W), 76 + Math.floor(rnd() * 18), 5, 1);
      rect('#1a1c2c', 20, 54, 122, 18); rect('#ab5236', 22, 56, 118, 14); rect('#5d275d', 22, 66, 118, 4);   // lambung kapal
      rect('#1a1c2c', 78, 14, 4, 42); rect('#f4f4f4', 82, 18, 26, 22); rect('#1a1c2c', 82, 18, 26, 1);      // tiang & layar
      rect('#1a1c2c', 92, 24, 6, 6);                                                                        // gambar tengkorak kecil
    } else if (b.deco === 'shelves') {
      for (let sx = 6; sx < W; sx += 38) {
        rect('#1a1c2c', sx - 1, 14, 32, 57); rect('#5d275d', sx, 15, 30, 55);
        for (let sy = 18; sy < 66; sy += 12) for (let bx = sx + 2; bx < sx + 28; bx += 4) rect(['#e43b44', '#41a6f6', '#ffcd75', '#38b764'][(bx + sy) % 4], bx, sy, 3, 9);
      }
    } else if (b.deco === 'castle') {
      rect('#1a1c2c', 30, 34, 100, 37); rect('#94b0c2', 31, 35, 98, 35);
      for (let i = 31; i < 128; i += 8) rect('#94b0c2', i, 30, 5, 5);
      [[24], [122]].forEach(([tx]) => { rect('#1a1c2c', tx - 1, 16, 16, 55); rect('#566c86', tx, 17, 14, 53); rect('#e43b44', tx + 6, 6, 1, 11); rect('#ffcd75', tx + 7, 6, 6, 4); });
      rect('#5d275d', 70, 50, 20, 21);
    }
  }

  /** Nama tampilan pembicara. */
  const speakerName = (who, heroName) => (who === 'hero' ? heroName : NAMES[who] !== undefined ? NAMES[who] : (MQ.Data.monsters[who] || {}).name || '');

  return {SCENES, NAMES, ACTORS, VO, BG, drawBg, speakerName};
})();
