/* Uji otomatis pembuat soal (Node, tanpa browser): node tools/uji-soal.js [jumlah per jenis, default 300]
   Memakai spesifikasi asli semua peta & dungeon (MQ.Data.allFields/allDungeons). Memeriksa tiap soal:
   jawaban ada di pilihan, pilihan tidak kembar, tidak ada "undefined"/"NaN" di teks, petunjuk bisa dibuat,
   dan pembuat soal tidak macet (batas 3 detik per jenis per spesifikasi). Keluar dengan kode 1 bila ada masalah. */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const JS = path.join(__dirname, '..', 'js');
const N = +process.argv[2] || 300;

// lingkungan browser tiruan secukupnya untuk sprites/visuals (kanvas → data URL palsu)
const fakeCtx = new Proxy({}, {get: (t, k) => (k in t ? t[k] : () => ({data: new Uint8ClampedArray(4)})), set: (t, k, v) => ((t[k] = v), true)});
const ctx = {console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Proxy, Uint8ClampedArray, Error};
ctx.window = ctx;
ctx.document = {createElement: () => ({getContext: () => fakeCtx, toDataURL: () => 'data:,', width: 0, height: 0, style: {}}),
                body: {classList: {contains: () => false}}};
ctx.localStorage = {getItem: () => null, setItem() {}};
vm.createContext(ctx);
for (const f of ['questions.js', 'sprites.js', 'visuals.js', 'data.js', 'balance.js', 'pixelart.js', 'monsters.js', 'itemart.js']) {
  vm.runInContext(fs.readFileSync(path.join(JS, f), 'utf8'), ctx, {filename: f});
}

// semua spesifikasi asli: tiap peta & dungeon semua kelas, tiap jenis soal di dalamnya
const D = ctx.MQ.Data, places = D.allFields().concat(D.allDungeons()).filter(p => p.spec && p.spec.kinds);
const jobs = [];
for (const p of places) for (const k of p.spec.kinds) jobs.push({place: p.id, kind: k, spec: Object.assign({}, p.spec, {kinds: [k]})});

ctx.__check = q => {
  const bad = [];
  const vals = (q.choices || []).map(c => String(c.v));
  if (!vals.length) bad.push('tanpa pilihan');
  if (!vals.includes(String(q.ans))) bad.push(`jawaban ${q.ans} tidak ada di pilihan [${vals}]`);
  if (new Set(vals).size !== vals.length) bad.push(`pilihan kembar [${vals}]`);
  const txt = [q.text, q.speak, q.view, ...(q.choices || []).map(c => c.html)].join(' ');
  if (/undefined|NaN|\[object/.test(txt)) bad.push('teks berisi undefined/NaN');
  if (q.hint) { const h = q.hint(); if (h && /undefined|NaN/.test(h)) bad.push('petunjuk berisi undefined/NaN'); }
  return bad;
};

const problems = {};
let total = 0;
for (const j of jobs) {
  ctx.__spec = j.spec; ctx.__n = N; ctx.__out = [];
  try {
    vm.runInContext(`for (let i = 0; i < __n; i++) { const q = MQ.Questions.make(__spec); const b = __check(q); if (b.length) __out.push(b[0] + ' · "' + q.text + '"'); }`,
      ctx, {timeout: 3000});
  } catch (e) { ctx.__out.push(/timed out/.test(e.message) ? 'MACET (lebih dari 3 detik)' : 'ERROR ' + e.message); }
  total += N;
  if (ctx.__out.length) problems[`${j.place} / ${j.kind}`] = [...new Set(ctx.__out)].slice(0, 3);
}

const keys = Object.keys(problems);
console.log(`${jobs.length} pasangan tempat×jenis, ${total} soal dibuat.`);
if (!keys.length) { console.log('Semua aman.'); process.exit(0); }
for (const k of keys) console.log(`✗ ${k}\n   ${problems[k].join('\n   ')}`);
process.exit(1);
