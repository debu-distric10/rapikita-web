// Halaman Perjalanan: beranda lama yang dipindah utuh.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { akar, bangun, bukaMesin, halamanBaru, layani } from './bantu.mjs';

let folder, situs, mesin;
before(async () => { folder = await bangun(); situs = await layani(folder); mesin = await bukaMesin(); });
after(async () => { await mesin?.close(); await situs?.tutup(); });

test('Perjalanan membawa 17 adegan, gaya, dan skrip lamanya', async () => {
  const page = await halamanBaru(mesin);
  await page.goto(`${situs.url}/perjalanan/`);
  assert.equal(await page.locator('.stop').count(), 17);
  assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'), '#0b1120');
  const pola = /\/(css\/meja|js\/meja)\./g;
  assert.equal((await page.content()).match(pola).length, 2);
  await page.goto(situs.url);
  assert.equal((await page.content()).match(pola), null);
  assert.deepEqual(page.galat, []);
});

test('alamat babak langsung membuka babaknya', async () => {
  const page = await halamanBaru(mesin);
  await page.goto(`${situs.url}/perjalanan/#h04`);
  await page.waitForFunction(() => document.querySelector('.stop.aktif')?.id === 'h04', null, { timeout: 1500 });
  await page.evaluate(() => { location.hash = 'h24'; });
  await page.waitForFunction(() => document.querySelector('.stop.aktif')?.id === 'h24', null, { timeout: 1500 });
});

test('jenis pekerjaan tidak disebut di situs maupun data', async () => {
  const daftar = [];
  for (const [dir, akhiran] of [[folder, '.html'], [path.join(akar, 'data'), '.yaml']]) {
    for (const f of await fs.readdir(dir, { recursive: true })) if (f.endsWith(akhiran)) daftar.push(path.join(dir, f));
  }
  assert.ok(daftar.length > 8);
  for (const f of daftar) assert.doesNotMatch(await fs.readFile(f, 'utf8'), /konstruksi|kerja lapangan/i, f);
});

test('foto Perjalanan ringan dan bersih', async () => {
  const dir = path.join(akar, 'static/gambar/perjalanan');
  for (const f of await fs.readdir(dir)) {
    const isi = await fs.readFile(path.join(dir, f));
    assert.ok(isi.length <= 100 * 1024, `${f} ${isi.length}`);
    assert.ok(!isi.includes('Exif'), f);
  }
});
