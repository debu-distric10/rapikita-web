// Judul, menu, kaki, Tentang, dan gambar.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { akar, bangun, bukaMesin, halamanBaru, layani } from './bantu.mjs';

let folder, situs, mesin;
before(async () => { folder = await bangun(); situs = await layani(folder); mesin = await bukaMesin(); });
after(async () => { await mesin?.close(); await situs?.tutup(); });

const baca = (dir, alamat) => fs.readFile(path.join(dir, alamat, 'index.html'), 'utf8');
const menu = (html) => [...html.match(/<header class=["']?kepala[^]*?<\/header>/)[0].matchAll(/<a [^>]*>([^<]+)<\/a>/g)].slice(1).map((m) => m[1]);
const kaki = (html) => html.match(/<footer[^]*<\/footer>/)[0];

test('bagian kosong tidak masuk menu', async () => {
  const kosong = await baca(folder, 'tentang');
  assert.ok(!menu(kosong).includes('Tulisan'));
  assert.doesNotMatch(kaki(kosong), /RSS/);
  const isi = await bangun({ tulis: { 'content/tulisan/uji.md': '---\ntitle: Uji\ndate: 2026-12-01\n---\nIsi.\n' } });
  const berisi = await baca(isi, 'tentang');
  assert.ok(menu(berisi).includes('Tulisan'));
  assert.match(kaki(berisi), /RSS/);
});

test('Tentang memuat dua aplikasi dan tautan Perjalanan', async () => {
  const page = await halamanBaru(mesin);
  await page.goto(`${situs.url}/tentang/`);
  assert.equal(await page.locator('h1').count(), 1);
  assert.deepEqual(await page.locator('main h3').allTextContents(), ['YenRapi', 'RupiahRapi']);
  assert.equal(await page.locator('main a[href="/perjalanan/"]').count(), 1);
  assert.equal(await page.locator('main a[href*="com.rupiahrapi.app"]').count(), 1);
});

test('foto wajah hanya tampil kalau berkasnya diisi', async () => {
  const isi = await fs.readFile(path.join(akar, 'content/tentang.md'), 'utf8');
  for (const [foto, jumlah] of [['', 0], ['gambar/hp-yenrapi.png', 1]]) {
    const dir = await bangun({ tulis: { 'content/tentang.md': isi.replace(/^foto: .*$/m, `foto: "${foto}"`) } });
    assert.equal((await baca(dir, 'tentang')).split('alt="Foto Achmad"').length - 1, jumlah);
  }
});

test('semua gambar <= 100 KB dan tanpa metadata', async () => {
  const dir = path.join(akar, 'static/gambar');
  for (const f of await fs.readdir(dir, { recursive: true })) {
    if (!/\.(png|jpe?g|webp)$/.test(f)) continue;
    const isi = await fs.readFile(path.join(dir, f));
    assert.ok(isi.length <= 100 * 1024, `${f} ${isi.length}`);
    for (const m of ['Exif', 'eXIf', 'EXIF', 'ns.adobe.com/xap']) assert.ok(!isi.includes(m), `${f} memuat ${m}`);
  }
});

test('dukungan YenRapi tidak ditautkan', async () => {
  for (const f of await fs.readdir(folder, { recursive: true })) {
    if (f.endsWith('.html')) assert.doesNotMatch(await fs.readFile(path.join(folder, f), 'utf8'), /yenrapi\.rapikita\.com\/(dukung|sponsor)/, f);
  }
});
