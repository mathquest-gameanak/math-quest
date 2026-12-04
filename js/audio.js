/* Math Quest — semua suara dibuat dari kode (Web Audio API), tanpa file suara.
   - MQ.Audio.sfx.*  : efek suara pendek
   - MQ.Audio.music  : musik latar chiptune (lead kotak, bass segitiga, drum dari derau) + beberapa MP3 CC0 (lihat MP3)
   - MQ.Audio.speak  : membacakan soal (suara bawaan HP)
   Volume musik & efek terpisah (setVolumes), diatur di layar Orang Tua / tombol 🎵. */
'use strict';
window.MQ = window.MQ || {};

MQ.Audio = (() => {
  let ac = null, sfxBus = null, musicBus = null, noiseBuf = null;
  let vol = {music: 0.6, sfx: 0.8};

  /** Panggil di setiap ketukan: browser hanya mengizinkan suara setelah interaksi pengguna. */
  function unlock() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        sfxBus = ac.createGain(); sfxBus.connect(ac.destination);
        musicBus = ac.createGain(); musicBus.connect(ac.destination);
        applyVolumes();
        // derau putih 1 detik untuk drum, tebasan, dsb.
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        loadSamples();
        Object.values(picks).forEach(loadPick);
        if (wanted) music.play(wanted);
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }
  function applyVolumes() {
    if (!ac) return;
    sfxBus.gain.value = vol.sfx;
    musicBus.gain.value = vol.music * 0.5; // musik dibuat lebih pelan dari efek
  }
  function setVolumes(music, sfx) { vol = {music, sfx}; applyVolumes(); }
  // Aplikasi disembunyikan → suara berhenti; tampil lagi → lanjut
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
  });

  /** Nada tunggal. freqEnd = nada meluncur (opsional). */
  function tone(freq, dur, type = 'square', delay = 0, v = 0.12, freqEnd = 0, bus = sfxBus) {
    if (!ac) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  }
  /** Derau tersaring (desis, tebasan, dentum). */
  function noise(dur, {type = 'bandpass', freq = 1000, freqEnd = 0, v = 0.2, delay = 0, bus = sfxBus} = {}) {
    if (!ac || !noiseBuf) return;
    const t = ac.currentTime + delay, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf;
    f.type = type; f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(bus);
    src.start(t); src.stop(t + dur + 0.02);
  }
  const arp = (notes, step, type = 'square', v = 0.1, len = step * 1.5) => notes.forEach((f, i) => tone(f, len, type, i * step, v));

  /* ===== Efek suara ===== */
  /* ===== Suara rekaman (Kenney, CC0) di audio/sfx/<nama><n>.mp3 =====
     Jumlah varian per nama; dipilih acak supaya tidak monoton. Bila belum termuat / gagal → suara buatan kode. */
  const SAMPLES = {click: 2, back: 1, toggle: 2, confirm: 2, slash: 2, coin: 2, loot: 1, equip: 3, craft: 3,
                   chest: 1, book: 3, bookOpen: 1, door: 2};
  const buffers = {};
  function loadSamples() {
    for (const [name, n] of Object.entries(SAMPLES)) {
      buffers[name] = [];
      for (let i = 1; i <= n; i++) {
        fetch(`audio/sfx/${name}${i}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))
          .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
          .then(buf => buffers[name].push(buf)).catch(() => {});
      }
    }
  }
  /** Putar rekaman; kembalikan false bila tidak ada (pemanggil memakai suara buatan kode). */
  function sample(name, v = 1, delay = 0) {
    const list = buffers[name];
    if (!ac || !list || !list.length) return false;
    try {
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = list[Math.floor(Math.random() * list.length)];
      g.gain.value = v;
      src.connect(g); g.connect(sfxBus);
      src.start(ac.currentTime + delay);
      return true;
    } catch (e) { return false; }
  }

  const sfx = {
    correct: () => { tone(660, .12); tone(990, .18, 'square', .1); },
    crit:    () => { tone(660, .1); tone(990, .1, 'square', .08); tone(1320, .25, 'square', .16); },
    slash:   () => sample('slash', .9) || noise(.16, {freq: 3200, freqEnd: 700, v: .25}),
    wrong:   () => { tone(330, .2, 'sawtooth', 0, .1); tone(220, .35, 'sawtooth', .15, .1); },
    hurt:    () => { tone(180, .12, 'square', 0, .12); tone(120, .15, 'square', .06, .12); },
    defeat:  () => [784, 523, 392, 262].forEach((f, i) => tone(f, .14, 'triangle', i * .07, .2)),
    levelUp: () => arp([523, 659, 784, 1047, 1319], .12, 'square', .12, .22),
    /** Serangan musuh, berbeda per jenis tubuh. */
    enemy(kind) {
      if (kind === 'bat') { tone(1400, .08, 'square', 0, .06, 2300); tone(1700, .08, 'square', .07, .05, 2600); }
      else if (kind === 'slime') tone(520, .2, 'sine', 0, .3, 110);
      else if (kind === 'mushroom') noise(.2, {type: 'lowpass', freq: 1400, freqEnd: 300, v: .35});
      else if (kind === 'rock') { tone(95, .3, 'sine', 0, .4, 45); noise(.22, {type: 'lowpass', freq: 500, v: .3}); }
      else if (kind === 'dragon') { tone(120, .45, 'sawtooth', 0, .12, 65); tone(127, .45, 'sawtooth', 0, .08, 70); noise(.4, {type: 'lowpass', freq: 600, v: .2}); }
      else if (kind === 'crab') { [0, .08].forEach(d => noise(.05, {type: 'highpass', freq: 2500, v: .3, delay: d})); tone(200, .1, 'square', 0, .08); }
      else if (kind === 'ghost') { tone(500, .45, 'sine', 0, .18, 260); tone(520, .45, 'sine', .05, .1, 250); }
      else tone(300, .15, 'square', 0, .1, 150);
    },
    coin:    () => { if (!sample('coin', .8)) { tone(988, .07, 'square', 0, .07); tone(1319, .16, 'square', .07, .07); } },
    loot:    () => { sample('loot', .8); tone(784, .08, 'triangle', .05, .14); tone(1175, .14, 'triangle', .13, .14); },
    potion:  () => [0, .12, .24].forEach(d => tone(380, .12, 'sine', d, .22, 760)),
    buy:     () => { sfx.coin(); tone(2093, .35, 'triangle', .16, .12); },
    craft:   () => [0, .25, .5].forEach(d => { if (!sample('craft', .7, d)) { tone(1800, .14, 'triangle', d, .14, 1500); noise(.05, {type: 'highpass', freq: 3000, v: .2, delay: d}); } }),
    equip:   () => { if (!sample('equip', .9)) { tone(300, .06, 'square', 0, .1); tone(450, .1, 'square', .05, .1); } },
    click:   () => sample('click', .7) || tone(700, .03, 'square', 0, .035),
    back:    () => sample('back', .8) || tone(500, .04, 'square', 0, .035),
    toggle:  () => sample('toggle', .8) || tone(900, .04, 'square', 0, .05),
    confirm: () => sample('confirm', .8) || tone(880, .08, 'triangle', 0, .15),
    book:    () => sample('book', .9) || noise(.08, {freq: 2000, v: .1}),
    bookOpen: () => sample('bookOpen', .9) || noise(.08, {freq: 1500, v: .1}),
    door:    () => sample('door', .8) || tone(110, .4, 'sawtooth', 0, .06, 80),
    chest:   () => { sample('chest', .9); arp([523, 659, 784, 1047, 1319, 1568], .07, 'triangle', .18, .2); },
    fanfare: () => { [523, 523, 523, 659].forEach((f, i) => tone(f, .12, 'square', i * .13, .11)); tone(784, .2, 'square', .52, .11); tone(1047, .6, 'square', .72, .12); }
  };

  /* ===== Musik ===== */
  /* Lagu ditulis per not 1/8: 'C5' = nada, '.' = tahan nada sebelumnya, '-' = diam.
     Drum: k = kick, s = snare, h = hi-hat, '-' = diam. Semua lagu adalah karya orisinal untuk game ini. */
  const SONGS = {
    home: {bpm: 112, // ceria, C mayor
      lead: 'C5 . E5 . G5 . E5 . F5 . A5 . G5 . E5 . D5 . F5 . E5 . C5 . D5 . . . G4 . . . ' +
            'C5 . E5 . G5 . C6 . A5 . G5 . F5 . E5 . D5 . E5 . F5 . D5 . C5 . . . - . - . ',
      bass: 'C3 . G3 . C3 . G3 . F3 . C4 . C3 . G3 . D3 . A3 . C3 . G3 . G2 . D3 . G2 . B2 . ' +
            'C3 . G3 . E3 . G3 . F3 . C4 . C3 . G3 . G2 . D3 . G2 . B2 . C3 . G3 . C3 . - . ',
      drum: 'k - h - s - h - '},
    field: {bpm: 132, // petualangan bersemangat, G mayor
      lead: 'G4 . B4 . D5 . G5 . F#5 . E5 . D5 . B4 . C5 . E5 . G5 . E5 . D5 . . . . . - - ' +
            'G4 . B4 . D5 . G5 . A5 . G5 . F#5 . E5 . D5 . C5 . B4 . A4 . G4 . . . - . - . ',
      bass: 'G2 . D3 . G2 . D3 . D3 . A3 . D3 . A3 . C3 . G3 . C3 . G3 . D3 . A3 . D3 . F#3 . ' +
            'G2 . D3 . G2 . D3 . E3 . B3 . C3 . G3 . D3 . A3 . D3 . A3 . G2 . D3 . G2 . - . ',
      drum: 'k h s h k k s h '},
    /* Peta Petualangan: mars bersemangat, D mayor */
    map: {bpm: 144,
      lead: 'D5 . A4 . D5 . F#5 . A5 . . . F#5 . D5 . G5 . B5 . A5 . G5 . F#5 . E5 . D5 . E5 . ' +
            'D5 . A4 . D5 . F#5 . A5 . . . D6 . A5 . B5 . G5 . E5 . C#5 . D5 . . . - . A4 . ',
      bass: 'D3 . A3 . D3 . A3 . D3 . A3 . D3 . A3 . G2 . D3 . G2 . D3 . A2 . E3 . A2 . E3 . ' +
            'D3 . A3 . D3 . A3 . F#2 . C#3 . F#2 . A2 . G2 . D3 . A2 . E3 . D3 . A3 . D3 - - . ',
      drum: 'k h s h k k s h '},
    /* ===== Musik cutscene per suasana (cutscene.js memilihnya; langkah cerita boleh menggantinya dengan "music") ===== */
    csCalm: {bpm: 92, // tenang & penasaran, F mayor
      lead: 'A4 . . . C5 . . . F5 . . . E5 . D5 . C5 . . . A4 . . . G4 . . . . . . . ' +
            'A4 . . . C5 . . . F5 . . . G5 . A5 . G5 . . . E5 . C5 . F5 . . . . . . . ',
      bass: 'F2 . . . C3 . . . A#2 . . . F2 . . . F2 . . . A2 . . . C3 . . . G2 . . . ' +
            'F2 . . . C3 . . . D3 . . . A#2 . . . C3 . . . C3 . . . F2 . . . C3 . . . ',
      drum: 'k - - - - - - - '},
    csVillain: {bpm: 110, // Penyihir Kusut: mengendap-endap & licik, E minor
      lead: 'E4 - G4 - A#4 - B4 . - - B4 - A#4 - G4 - E4 - G4 - A#4 - B4 . D5 . C5 . B4 . - - ' +
            'E4 - G4 - A#4 - B4 . - - E5 - D#5 - D5 - C5 - B4 - A#4 - A4 - G4 . F#4 . E4 . - - ',
      bass: 'E2 - B2 - E2 - B2 - E2 - B2 - E2 - B2 - E2 - B2 - E2 - B2 - G2 - D3 - G2 - B2 - ' +
            'E2 - B2 - E2 - B2 - C3 - G2 - C3 - G2 - A2 - E2 - A2 - E2 - B2 - F#2 - B2 . . . ',
      drum: 'k - - h s - - h '},
    csSad: {bpm: 76, // sedih / kehilangan, A minor (tanpa drum)
      lead: 'E5 . . . D5 . C5 . B4 . . . A4 . . . C5 . . . B4 . A4 . G#4 . . . . . . . ' +
            'A4 . . . C5 . E5 . F5 . . . E5 . D5 . C5 . B4 . A4 . G#4 . A4 . . . . . . . ',
      bass: 'A2 . . . . . . . F2 . . . . . . . D3 . . . . . . . E2 . . . . . . . ' +
            'A2 . . . . . . . D3 . . . . . . . E2 . . . . . . . A2 . . . . . . . ',
      drum: ''},
    csWin: {bpm: 126, // menang & gembira, C mayor
      lead: 'C5 . C5 . G5 . . . E5 . G5 . C6 . . . A5 . G5 . F5 . E5 . D5 . E5 . G5 . . . ' +
            'C5 . C5 . G5 . . . E5 . G5 . C6 . D6 . E6 . D6 . C6 . B5 . C6 . . . G5 . - . ',
      bass: 'C3 . G3 . C3 . G3 . C3 . G3 . E3 . G3 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . B2 . ' +
            'C3 . G3 . C3 . G3 . A2 . E3 . A2 . E3 . F2 . C3 . G2 . D3 . C3 . G3 . C3 . - . ',
      drum: 'k h s h k h s h '},
    boss: {bpm: 152, // tegang, A minor
      lead: 'A4 . C5 . E5 . A4 . G4 . B4 . E5 . G4 . F4 . A4 . C5 . F4 . E4 . G#4 . B4 . E5 . ' +
            'A4 A4 C5 . E5 E5 A5 . G5 . E5 . D5 . B4 . C5 . A4 . F4 . A4 . G#4 . . . E4 . . . ',
      bass: 'A2 A2 A2 A2 A2 A2 A2 A2 G2 G2 G2 G2 G2 G2 G2 G2 F2 F2 F2 F2 F2 F2 F2 F2 E2 E2 E2 E2 E2 E2 E2 E2 ' +
            'A2 A2 A2 A2 A2 A2 A2 A2 G2 G2 G2 G2 G2 G2 G2 G2 F2 F2 F2 F2 F2 F2 F2 F2 E2 E2 E2 E2 E2 E2 E2 E2 ',
      drum: 'k h s h k h s s '},
    dungeon: {bpm: 96, // misterius, D minor
      lead: 'D5 . . . F5 . . . E5 . . . A4 . . . D5 . . . F5 . G5 . A5 . . . . . . . ' +
            'C5 . . . E5 . . . D5 . . . A4 . . . F5 . E5 . D5 . C5 . D5 . . . . . . . ',
      bass: 'D3 . . . A2 . . . C3 . . . A2 . . . D3 . . . A2 . . . D3 . . . A2 . . . ' +
            'C3 . . . G2 . . . D3 . . . A2 . . . A#2 . . . C3 . . . D3 . . . . . . . ',
      drum: 'k - - - h - - - '},
    exam: {bpm: 88, // tenang, F mayor (tanpa drum agar fokus)
      lead: 'F5 . . . A5 . . . G5 . . . E5 . . . F5 . . . C5 . . . D5 . . . C5 . . . ' +
            'A4 . . . C5 . . . A#4 . . . D5 . . . C5 . . . E5 . . . F5 . . . . . . . ',
      bass: 'F2 . . . C3 . . . C3 . . . G2 . . . F2 . . . A2 . . . A#2 . . . C3 . . . ' +
            'F2 . . . C3 . . . A#2 . . . F2 . . . C3 . . . G2 . . . F2 . . . . . . . ',
      drum: ''},
    /* ===== Kelas 2 (2026-12-02): suasana per peta/dungeon (data.js "music") ===== */
    k2kota: {bpm: 136, // Kota Seribu: ramai & ceria, D mayor
      lead: 'D5 F#5 A5 . F#5 . D5 . E5 G5 B5 . A5 . F#5 . G5 . E5 . C#5 . E5 . D5 . . . A4 . . . ' +
            'D5 F#5 A5 . B5 . A5 . G5 . F#5 . E5 . D5 . E5 F#5 G5 . A5 . C#5 . D5 . . . - . - . ',
      bass: 'D3 . A3 . D3 . A3 . G2 . D3 . G2 . D3 . E3 . B3 . A2 . E3 . D3 . A3 . A2 . C#3 . ' +
            'D3 . A3 . G2 . D3 . E3 . B3 . A2 . E3 . G2 . D3 . A2 . E3 . D3 . A3 . D3 . - . ',
      drum: 'k h s h k k s h'},
    k2alam: {bpm: 116, // alam tenang, G mayor
      lead: 'B4 . D5 . G5 . . . F#5 . E5 . D5 . . . C5 . E5 . A5 . . . G5 . F#5 . G5 . . . ' +
            'B4 . D5 . G5 . A5 . B5 . . . A5 . G5 . E5 . . . F#5 . A5 . D5 . . . . . - . ',
      bass: 'G2 . . . D3 . . . E3 . . . B2 . . . C3 . . . A2 . . . D3 . . . G2 . . . ' +
            'G2 . . . D3 . . . E3 . . . C3 . . . A2 . . . D3 . . . D3 . . . D2 . . . ',
      drum: 'k - h - s - h -'},
    k2hujan: {bpm: 104, // hujan lembut, A minor
      lead: 'A4 . C5 . E5 . . . D5 . C5 . B4 . . . C5 . A4 . G4 . . . A4 . . . - . - . ' +
            'E5 . G5 . A5 . . . G5 . E5 . D5 . . . E5 . C5 . B4 . G#4 . A4 . . . - . - . ',
      bass: 'A2 . E3 . A2 . E3 . G2 . D3 . G2 . D3 . F2 . C3 . F2 . C3 . E2 . B2 . E2 . B2 . ' +
            'C3 . G3 . C3 . G3 . G2 . D3 . G2 . D3 . F2 . C3 . E2 . B2 . A2 . E3 . A2 . - . ',
      drum: 'k - h h - - h -'},
    k2petir: {bpm: 144, // badai menegangkan, D minor
      lead: 'D5 . D5 F5 . D5 A5 . G5 . F5 . E5 . C5 . D5 . D5 F5 . D5 A#5 . A5 . G5 . F5 . E5 . ' +
            'F5 . A5 . D6 . C6 . A#5 . A5 . G5 . A5 . F5 . E5 . D5 . C#5 . D5 . . . - . - . ',
      bass: 'D2 D2 D3 D2 D2 D2 D3 D2 A#1 A#1 A#2 A#1 C2 C2 C3 C2 D2 D2 D3 D2 D2 D2 D3 D2 A#1 A#1 A#2 A#1 A1 A1 A2 A1 ' +
            'F2 F2 F3 F2 C2 C2 C3 C2 A#1 A#1 A#2 A#1 A1 A1 A2 A1 D2 D2 D3 D2 D2 D2 D3 D2 A1 A1 A2 A1 D2 . . . ',
      drum: 'k h s h k k s h'},
    k2salju: {bpm: 100, // malam bersalju berkilau, E minor
      lead: 'B5 . . . E6 . . . D6 . B5 . G5 . . . A5 . . . B5 . G5 . E5 . . . . . . . ' +
            'G5 . . . B5 . . . A5 . F#5 . D5 . . . E5 . G5 . F#5 . D#5 . E5 . . . . . . . ',
      bass: 'E2 . . . B2 . . . C3 . . . G2 . . . A2 . . . E2 . . . B2 . . . E2 . . . ' +
            'C3 . . . G2 . . . D3 . . . A2 . . . A2 . . . B2 . . . E2 . . . . . . . ',
      drum: 'k - - - h - - -'},
    k2mesin: {bpm: 120, // mesin & tik-tok jam: not putus-putus, C mayor
      lead: 'C5 - E5 - G5 - E5 - C5 - E5 - G5 - C6 - B5 - G5 - D5 - G5 - B5 - D6 - C6 . - . ' +
            'A4 - C5 - F5 - A5 - G5 - E5 - C5 - E5 - F5 - D5 - B4 - D5 - C5 . . . - . - . ',
      bass: 'C3 - G2 - C3 - G2 - C3 - G2 - C3 - G2 - G2 - D3 - G2 - D3 - G2 - D3 - C3 - G2 - ' +
            'F2 - C3 - F2 - C3 - C3 - G2 - C3 - G2 - G2 - D3 - G2 - B2 - C3 - G2 - C3 - - - ',
      drum: 'k h s h'}
  };

  const SEMI = {C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11};
  const freqOf = n => { const m = n.match(/^([A-G]#?)(\d)$/); return 440 * Math.pow(2, (12 * (+m[2] + 1) + SEMI[m[1]] - 69) / 12); };
  /** Ubah teks not menjadi daftar {pos, freq, len} (len dalam langkah 1/8). */
  function parse(str) {
    const tok = str.trim().split(/\s+/), out = [];
    tok.forEach((t, i) => {
      if (t === '.' || t === '-') return;
      let len = 1;
      while (tok[i + len] === '.') len++;
      out.push({pos: i, freq: freqOf(t), len});
    });
    return {notes: out, steps: tok.length};
  }
  const parsed = {};
  for (const [id, s] of Object.entries(SONGS)) {
    const lead = parse(s.lead), bass = parse(s.bass);
    parsed[id] = {bpm: s.bpm, lead: lead.notes, bass: bass.notes, steps: lead.steps, drum: s.drum.trim().split(/\s+/).filter(Boolean)};
  }

  /* ===== Musik MP3 (2026-12-04): Ninja Adventure oleh Pixel-Boy & AAA, CC0 (pixel-boy.itch.io/ninja-adventure-asset-pack).
     File di audio/musik/ (mono 64 kbps). Belum termuat/gagal, atau Orang Tua mematikan "Musik baru" → chiptune "alt" (atau id yang sama).
     g = penyeimbang keras per lagu (target rata-rata ≈ -17 dB, setara chiptune). Kelas 2 (k2*) memakai MP3 juga sejak 2026-12-05; chiptune k2* tetap jadi cadangan. */
  const MP3 = {
    home: {file: 'beranda', g: 1.29}, map: {file: 'peta', g: 0.63}, field: {file: 'battle', g: 0.78}, // field = pertarungan biasa (Battle Theme B, The Cynic Project, CC0)
    dungeon: {file: 'dungeon', g: 0.95}, boss: {file: 'boss', g: 0.91}, exam: {file: 'ujian', g: 0.72},
    desa: {file: 'desa', alt: 'home', g: 1.23}, csCalm: {file: 'cerita', g: 0.88}, csVillain: {file: 'penjahat', g: 0.65},
    learn: {file: 'kelas', alt: 'home', g: 0.82}, // layar Kelas: Sunny (ceria & semangat)
    csSad: {file: 'sedih', g: 1.8}, csWin: {file: 'gembira', g: 1.45}, ending: {file: 'ending', alt: 'csWin', g: 1.12},
    // dungeon = layar menu Dungeon (+ cadangan); tiap dungeon punya lagu sendiri (data.js "music")
    dgGua: {file: 'dgGua', alt: 'dungeon', g: 0.69}, dgKapal: {file: 'dgKapal', alt: 'dungeon', g: 1.8}, dgPerpus: {file: 'dgPerpus', alt: 'dungeon', g: 0.73},
    dgMenara: {file: 'dgMenara', alt: 'k2mesin', g: 1.8}, dgPetir: {file: 'dgPetir', alt: 'k2petir', g: 0.68},
    dgSalju: {file: 'dgSalju', alt: 'k2salju', g: 0.79},
    // 2026-12-05: medan Kelas 2 → lagu pertarungan yang sama dengan Kelas 1; Pabrik Angka → lagu Menara Jam (sama-sama mesin)
    k2kota: {file: 'battle', g: 0.78}, k2alam: {file: 'battle', g: 0.78}, k2hujan: {file: 'battle', g: 0.78},
    tower: {file: 'dgMenara', alt: 'boss', g: 1.8}, // 🗼 Menara Tanpa Akhir: Ascension
    k2petir: {file: 'battle', g: 0.78}, k2salju: {file: 'battle', g: 0.78}, k2mesin: {file: 'dgMenara', g: 1.8}}; // Icy Realm (The Cynic Project, CC0); Pabrik Angka tetap chiptune mesin k2mesin
  const MP3_GAIN = 0.9;
  let useMp3 = true;
  const mp3Buf = {}, mp3Load = {};
  let src = null, chip = null;
  function loadMp3(id) {
    const f = MP3[id].file; // simpanan per file: beberapa id bisa memakai lagu yang sama
    if (!ac || mp3Load[f]) return mp3Load[f];
    return (mp3Load[f] = fetch(`audio/musik/${f}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
      .then(buf => (mp3Buf[f] = buf)).catch(() => { delete mp3Load[f]; return null; }));
  }
  function startMp3(id) {
    try {
      const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(MP3_GAIN * (MP3[id].g || 1), ac.currentTime + 0.6);
      src = ac.createBufferSource(); src.buffer = mp3Buf[MP3[id].file]; src.loop = true;
      src.connect(g); g.connect(musicBus); src.start();
    } catch (e) { src = null; startChip(MP3[id].alt || id); }
  }
  function startChip(id) {
    if (!parsed[id]) return;
    chip = id; step = 0; nextT = ac.currentTime + 0.08;
    timer = setInterval(schedule, 40);
  }

  let wanted = null, current = null, timer = null, nextT = 0, step = 0;
  /** Jadwalkan not yang akan berbunyi sebentar lagi (cara standar agar tempo stabil). */
  function schedule() {
    const song = parsed[chip], st = 60 / song.bpm / 2; // durasi 1 langkah (not 1/8)
    while (nextT < ac.currentTime + 0.15) {
      const delay = nextT - ac.currentTime;
      song.lead.filter(n => n.pos === step).forEach(n => tone(n.freq, n.len * st * 0.95, 'square', delay, 0.06, 0, musicBus));
      song.bass.filter(n => n.pos === step).forEach(n => tone(n.freq, n.len * st * 0.95, 'triangle', delay, 0.16, 0, musicBus));
      if (song.drum.length) {
        const d = song.drum[step % song.drum.length];
        if (d === 'k') tone(140, .12, 'sine', delay, .35, 45, musicBus);
        else if (d === 's') noise(.1, {freq: 1800, v: .12, delay, bus: musicBus});
        else if (d === 'h') noise(.03, {type: 'highpass', freq: 7000, v: .06, delay, bus: musicBus});
      }
      nextT += st;
      step = (step + 1) % song.steps;
    }
  }
  const music = {
    /** Mainkan lagu (id dari SONGS). Lagu yang sama tidak diulang dari awal. */
    play(id) {
      wanted = id;
      if (!ac || current === id) return;
      this.stop(); wanted = id; current = id;
      if (!MP3[id] || !useMp3) return startChip(MP3[id] ? MP3[id].alt || id : id);
      if (mp3Buf[MP3[id].file]) return startMp3(id);
      loadMp3(id).then(buf => { if (current !== id) return; if (buf) startMp3(id); else startChip(MP3[id].alt || id); });
    },
    stop() {
      clearInterval(timer); timer = null; current = null; chip = null;
      if (src) { try { src.stop(); } catch (e) { /* sudah berhenti */ } src = null; }
    },
    /** Orang Tua → "Musik baru": false = semua musik chiptune buatan sendiri. Lagu yang sedang main diganti. */
    setMp3(on) {
      if (useMp3 === !!on) return;
      useMp3 = !!on;
      const c = current || wanted;
      if (ac && c) { this.stop(); this.play(c); }
    },
    get current() { return current; }
  };

  /** Bacakan teks dengan suara bawaan HP/komputer (Bahasa Indonesia bila tersedia). */
  function speak(text) {
    try {
      const synth = window.speechSynthesis;
      if (!synth || !text) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID'; u.rate = 0.9;
      const voice = synth.getVoices().find(v => /^id/i.test(v.lang));
      if (voice) u.voice = voice;
      synth.speak(u);
    } catch (e) { /* suara tidak tersedia */ }
  }

  /* ===== Pilihan suara (Orang Tua → 🎧 Coba Suara) =====
     DEFAULT_PICKS = pilihan bawaan (dipilih orang tua 2026-11-25); file di audio/pilihan/<id>.mp3.
     HP ini bisa menimpa per efek (localStorage); '-' = pakai suara lama (buatan kode / rekaman di atas). */
  // 2026-12-04: serang, kritikal, benar, salah & terkena → efek Ninja Adventure (CC0, sepaket dengan musik). Pilihan lama tetap ada di Coba Suara.
  const DEFAULT_PICKS = {correct: 'ninjaSuccess1', wrong: 'njCancel2', slash: 'njSlash', crit: 'njExplosion', hurt: 'njHit5',
    // 2026-12-05: monster kalah, naik level, medali & peti → jingle Ninja juga (sepaket dengan musik baru)
    defeat: 'njBonus', levelUp: 'ninjaLevelUp1', fanfare: 'ninjaSuccess3', chest: 'ninjaSecret1', click: 'uiRoll1', potion: 'phaserUp3'};
  const PICK_KEY = 'mathQuest.sfxPick';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(PICK_KEY) || '{}') || {}; } catch (e) { saved = {}; }
  /* Sekali (2026-12-04): pilihan tersimpan untuk 5 efek pertarungan dihapus (dulu tersimpan saat memilih bawaan lama)
     → bawaan baru (Ninja) terpakai. Efek lain (klik, koin, dll.) tetap. Setelah ini Coba Suara bisa mengubahnya lagi. */
  try {
    if (localStorage.getItem(PICK_KEY + 'V') !== '2') {
      ['correct', 'wrong', 'slash', 'crit', 'hurt'].forEach(k => delete saved[k]); // orang tua minta 5 efek ini memakai Ninja
      localStorage.setItem(PICK_KEY, JSON.stringify(saved));
      localStorage.setItem(PICK_KEY + 'V', '2');
    }
    // Sekali lagi (2026-12-05): jingle monster kalah, naik level, medali & peti → bawaan Ninja
    if (localStorage.getItem(PICK_KEY + 'V') !== '3') {
      ['defeat', 'levelUp', 'fanfare', 'chest'].forEach(k => delete saved[k]);
      localStorage.setItem(PICK_KEY, JSON.stringify(saved));
      localStorage.setItem(PICK_KEY + 'V', '3');
    }
  } catch (e) { /* abaikan */ }
  let picks = {};
  const merge = () => {
    for (const k of Object.keys(saved)) if (saved[k] === DEFAULT_PICKS[k]) delete saved[k]; // sama dengan bawaan = bukan penimpaan
    picks = Object.assign({}, DEFAULT_PICKS, saved);
    for (const k of Object.keys(picks)) if (picks[k] === '-') delete picks[k];
  };
  merge();
  const pickBuf = {}, pickLoading = {};
  function loadPick(id) {
    if (!ac || !id || pickLoading[id]) return pickLoading[id];
    return (pickLoading[id] = fetch(`audio/pilihan/${id}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)))
      .then(buf => (pickBuf[id] = buf)).catch(() => { delete pickLoading[id]; return null; }));
  }
  function playBuf(buf) {
    try { const src = ac.createBufferSource(); src.buffer = buf; src.connect(sfxBus); src.start(); return true; } catch (e) { return false; }
  }
  // Bungkus semua efek: bila ada pilihan yang sudah termuat → putar itu; selain itu → suara lama
  const base = {};
  for (const k of Object.keys(sfx)) {
    base[k] = sfx[k];
    sfx[k] = (...a) => { const id = picks[k]; if (id && ac && pickBuf[id] && playBuf(pickBuf[id])) return; return base[k](...a); };
  }
  const choose = {
    /** Pilihan yang berlaku: {efek: idFile}; efek tanpa entri = suara lama. */
    get: () => Object.assign({}, picks),
    defaults: () => Object.assign({}, DEFAULT_PICKS),
    /** id kosong = suara lama. Bila sama dengan bawaan, penimpaan dihapus. */
    set(slot, id) {
      const want = id || '-', def = DEFAULT_PICKS[slot] || '-';
      if (want === def) delete saved[slot]; else saved[slot] = want;
      try { localStorage.setItem(PICK_KEY, JSON.stringify(saved)); } catch (e) { /* abaikan */ }
      merge(); loadPick(id);
    },
    changed: () => Object.keys(saved).length,
    reset() { saved = {}; merge(); try { localStorage.removeItem(PICK_KEY); } catch (e) { /* abaikan */ } },
    /** Dengarkan contoh: id file, atau kosong = suara lama efek itu. */
    preview(slot, id) {
      unlock();
      if (!id) return base[slot] && base[slot]();
      if (pickBuf[id]) return playBuf(pickBuf[id]);
      const p = loadPick(id);
      if (p) p.then(buf => buf && playBuf(buf));
    }
  };

  return {unlock, sfx, music, speak, setVolumes, SONGS, choose, loaded: () => Object.fromEntries(Object.entries(buffers).map(([k, v]) => [k, v.length]))};
})();
