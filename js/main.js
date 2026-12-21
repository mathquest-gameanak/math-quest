/* Math Quest — titik mulai. */
'use strict';
MQ.Audio.setVolumes(MQ.State.S.settings.music, MQ.State.S.settings.sfx);
MQ.Audio.music.setMp3(MQ.State.S.settings.mp3Music !== false);
/* Tampilan "Petualangan" (ubin Kenney) = bawaan. Tampilan lama (biru) bisa dipilih di Orang Tua → Pengaturan,
   atau lewat alamat: ?skin=k (Petualangan) / ?skin=0 (lama). Disimpan 'lama' hanya bila memilih tampilan lama. */
MQ.Skin = (() => {
  const KEY = 'mathQuest.skin';
  const get = () => { try { return localStorage.getItem(KEY) !== 'lama'; } catch (e) { return true; } };
  const set = on => { try { localStorage.setItem(KEY, on ? 'k' : 'lama'); } catch (e) { /* abaikan */ } document.body.classList.toggle('skinK', on); };
  const q = new URLSearchParams(location.search).get('skin');
  set(q === null ? get() : q === 'k');
  return {get, set};
})();
MQ.UI.init();
// Pertama kali main (belum ada pahlawan) → Buat Karakter dulu
if (MQ.State.S.hero) { MQ.UI.show('home'); MQ.Cutscene.playOnce('prolog'); } // pemain lama juga menonton prolog sekali
else MQ.Create.open('home');

/* Main offline (PWA): daftarkan service worker jika diizinkan (HTTPS / localhost).
   Di tempat yang tidak mengizinkan (mis. pratinjau artifact), gagal diam-diam: game tetap jalan online. */
// minta simpanan permanen agar browser tidak menghapus progress bila game lama tidak dibuka (Safari: 7 hari)
try { const st = navigator.storage; if (st && st.persist) st.persisted().then(p => p || st.persist()).catch(() => {}); } catch (e) { /* - */ }
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Versi baru terpasang → muat ulang sekali agar langsung dipakai (tidak perlu buka aplikasi dua kali).
  // Sedang bertarung / menonton cerita → tunggu sampai pindah layar (screens.js memeriksa MQ.needReload).
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const busy = document.querySelector('#scr-battle.on') || !document.getElementById('cutscene').hidden;
      if (busy) MQ.needReload = true; else location.reload();
    }, {once: true});
  }
}
