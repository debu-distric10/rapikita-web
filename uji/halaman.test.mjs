// Halaman, tautan, judul, dan menu. SITUS=https://rapikita.com memeriksa situs yang tayang.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bangun, layani, semuaAlamat } from './bantu.mjs';

const tayang = process.env.SITUS?.replace(/\/$/, '');
let situs;
before(async () => { situs = tayang ? { url: tayang, tutup() {} } : await layani(await bangun()); });
after(() => situs?.tutup());

const ambil = async (alamat) => (await fetch(situs.url + alamat)).text();

test('semua halaman, tautan, dan berkas di dalam situs menjawab 200', async () => {
  const antre = await semuaAlamat(situs.url);
  assert.ok(antre.length > 3);
  const lihat = new Set();
  const rusak = [];
  while (antre.length) {
    const alamat = antre.pop();
    if (lihat.has(alamat)) continue;
    lihat.add(alamat);
    const jawab = await fetch(situs.url + alamat);
    if (jawab.status !== 200) { rusak.push(`${alamat} ${jawab.status}`); continue; }
    if (!jawab.headers.get('content-type')?.includes('html')) { await jawab.arrayBuffer(); continue; }
    for (const [, tujuan] of (await jawab.text()).matchAll(/\s(?:href|src)=["']?([^"'\s>]+)/g)) {
      const u = new URL(tujuan.replaceAll('&amp;', '&'), 'https://rapikita.com' + alamat);
      if (u.origin === 'https://rapikita.com') antre.push(u.pathname);
    }
  }
  assert.deepEqual(rusak, []);
});

test('kegagalan membangun menyebut pesan Hugo', { skip: tayang }, async () => {
  await assert.rejects(bangun({ tulis: { 'layouts/home.html': '{{ errorf "sengaja" }}' } }), /sengaja/);
});

test('judul halaman', async () => {
  for (const alamat of await semuaAlamat(situs.url)) {
    const [, judul] = (await ambil(alamat)).match(/<title>([^<]*)<\/title>/);
    if (alamat === '/') assert.equal(judul, 'Rapi kita · Belajar AI dari nol');
    else assert.match(judul, /^.+ · Rapi kita$/, alamat);
  }
});
