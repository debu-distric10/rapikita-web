// Isi pelajaran asli: panjang, cerita, gambar, dan peringatan yang wajib ada.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { akar, bangun, bukaMesin, halamanBaru, layani, semuaAlamat } from './bantu.mjs';

let situs, mesin;
const teks = {};
const halaman = {};
const kata = (t) => t.trim().split(/\s+/).length;
const TERLARANG = ['kartu identitas', 'nomor rekening', 'kata sandi', 'slip gaji'];
before(async () => {
  situs = await layani(await bangun());
  mesin = await bukaMesin();
  for (const u of (await semuaAlamat(situs.url)).map((x) => new URL(x, situs.url).pathname).filter((p) => /^\/belajar\/\d-/.test(p))) {
    const n = Number(u.match(/\d/)[0]);
    halaman[n] = await halamanBaru(mesin);
    await halaman[n].goto(situs.url + u);
    teks[n] = await halaman[n].innerText('main');
  }
});
after(async () => { await mesin?.close(); await situs?.tutup(); });

test('tepat lima pelajaran bernomor 1 sampai 5', () => assert.deepEqual(Object.keys(teks), ['1', '2', '3', '4', '5']));

for (const n of [1, 2, 3, 4, 5]) test(`aturan umum pelajaran ${n}`, async () => {
  const p = halaman[n];
  assert.ok(kata(teks[n]) <= 900, `${kata(teks[n])} kata`);
  assert.ok(kata(await p.locator('[data-bagian=cerita] p').first().innerText()) <= 80);
  assert.doesNotMatch(teks[n], /\baku\b|\bku\b/i);
  assert.ok(await p.locator('[data-salin]').count() >= 1);
  const babak = (await p.getAttribute('[data-bagian=cerita] a', 'href')).split('#')[1];
  assert.match(await (await fetch(`${situs.url}/perjalanan/`)).text(), new RegExp(`id="?${babak}\\b`));
  for (const g of await p.locator('main img').all()) {
    for (const s of ['alt', 'width', 'height']) assert.ok(await g.getAttribute(s), s);
    const berkas = join(akar, 'static', await g.getAttribute('src'));
    assert.ok(existsSync(berkas) && statSync(berkas).size <= 100 * 1024);
  }
  const nomor = await p.locator('.langkah > ol').evaluateAll((e) => e.flatMap((o) => [...o.children].map((_, i) => o.start + i)));
  assert.deepEqual(nomor, nomor.map((_, i) => i + 1));
});

test('peringatan data pribadi di pelajaran 1 dan 3', () => {
  for (const n of [1, 3]) for (const t of TERLARANG) assert.ok(teks[n].toLowerCase().includes(t), `${n}: ${t}`);
});
test('angka pengecek', () => {
  for (const [n, a] of [[2, '7.500'], [2, '225.000'], [3, '3.000'], [3, '87.500'], [5, '7.500']]) assert.ok(teks[n].includes(a), `${n}: ${a}`);
});
test('pelajaran 5: latihan, dan satu tautan YenRapi', async () => {
  assert.match(teks[5], /bukan pengganti slip gaji/);
  assert.equal(await halaman[5].locator('main a[href="https://yenrapi.rapikita.com/"]').count(), 1);
});
