// Beranda peta: tombol utama, enam kotak, dan keadaan sulit.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bangun, besarkanHuruf, bukaMesin, halamanBaru, layani } from './bantu.mjs';
import { limaPelajaran } from './contoh.mjs';

const KUNCI = 'rapikita.belajar.v1';
let situs, mesin;
before(async () => { situs = await layani(await bangun({ tulis: limaPelajaran })); mesin = await bukaMesin(); });
after(async () => { await mesin?.close(); await situs?.tutup(); });

const buka = async (simpanan, opsi, alamat = '/') => {
  const page = await halamanBaru(mesin, opsi);
  await page.goto(situs.url + alamat);
  if (simpanan) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KUNCI, simpanan]);
    await page.reload();
  }
  return page;
};
const keadaan = (page) => page.locator('[data-peta] > li').evaluateAll((e) => e.map((x) => x.dataset.keadaan));
const lurus = (page, n) => page.locator(`[data-nomor="${n}"] > *`).evaluate((e) => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(e).transform));

for (const [simpanan, tulisan, tujuan] of [
  [null, 'Mulai pelajaran 1, 10 menit', '/belajar/1-'],
  ['{"selesai":[1]}', 'Lanjut pelajaran 2, 10 menit', '/belajar/2-'],
  ['{"selesai":[1,3]}', 'Lanjut pelajaran 2, 10 menit', '/belajar/2-'],
  ['{"selesai":[1,2,3,4,5]}', 'Lihat kursus gratis', '/sertifikat/'],
  ['{rusak', 'Mulai pelajaran 1, 10 menit', '/belajar/1-'],
  ['{"selesai":[99,"1",null,2]}', 'Mulai pelajaran 1, 10 menit', '/belajar/1-'],
  ['null', 'Mulai pelajaran 1, 10 menit', '/belajar/1-'],
]) test(`tombol utama untuk ${simpanan}`, async () => {
  const page = await buka(simpanan);
  const tombol = page.locator('[data-tombol-utama]');
  assert.equal(await tombol.innerText(), tulisan);
  assert.ok((await tombol.getAttribute('href')).startsWith(tujuan));
  assert.deepEqual(page.galat, []);
});

test('enam kotak, dan yang selesai menjadi lurus', async () => {
  const page = await buka('{"selesai":[1,2]}', { gerakMinimal: true });
  assert.deepEqual(await keadaan(page), ['selesai', 'selesai', 'di-sini', 'belum', 'belum', 'belum']);
  assert.deepEqual(await Promise.all([1, 2, 3, 4, 6].map((n) => lurus(page, n))), [true, true, false, false, false]);
  assert.match(await page.innerText('[data-nomor="6"]'), /Sedang disiapkan/);
  const habis = await buka('{"selesai":[1,2,3,4,5]}');
  assert.match(await habis.innerText('[data-nomor="6"]'), /Simpan dulu tangkapan layar karyamu/);
});

test('Kembali sesudah menandai selesai', async () => {
  const page = await buka();
  await page.click('[data-tombol-utama]');
  await page.click('[data-tandai="1"]');
  await page.goBack();
  assert.equal((await keadaan(page))[0], 'selesai');
  await page.evaluate((k) => {
    localStorage.setItem(k, '{"selesai":[1,2]}');
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  }, KUNCI);
  assert.deepEqual((await keadaan(page)).slice(0, 3), ['selesai', 'selesai', 'di-sini']);
});

test('Mulai lagi hanya tampil kalau ada kemajuan, dan mengosongkannya', async () => {
  const page = await buka();
  const ulang = page.locator('[data-mulai-lagi]');
  assert.equal(await ulang.isVisible(), false);
  const berisi = await buka('{"selesai":[1,2]}');
  await berisi.click('[data-mulai-lagi]');
  assert.equal(await berisi.locator('[data-mulai-lagi]').isVisible(), false);
  assert.equal((await keadaan(berisi))[0], 'di-sini');
  assert.equal(await berisi.evaluate((k) => localStorage.getItem(k), KUNCI), '{"selesai":[]}');
});

test('penyimpanan diblokir: peta utuh, tombol ke pelajaran 1, tanpa galat', async () => {
  const page = await halamanBaru(mesin);
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('ditolak', 'SecurityError'); } }));
  await page.goto(situs.url);
  assert.equal((await keadaan(page)).length, 6);
  assert.match(await page.getAttribute('[data-tombol-utama]', 'href'), /^\/belajar\/1-/);
  assert.deepEqual(page.galat, []);
});

test('tanpa JavaScript kelima pelajaran dan tombol utama tetap bisa dibuka', async () => {
  for (const alamat of ['/', '/belajar/']) {
    const page = await buka(null, { js: false }, alamat);
    assert.equal(await page.locator('[data-peta] a[href^="/belajar/"]:visible').count(), 5);
    assert.equal(await page.innerText('[data-tombol-utama]'), 'Mulai pelajaran 1, 10 menit');
  }
});

test('gerak minimal: kotak berubah tanpa animasi', async () => {
  const page = await buka(null, { gerakMinimal: true });
  assert.equal(await page.locator('[data-nomor="1"] > *').evaluate((e) => getComputedStyle(e).transitionDuration), '0s');
});

test('muat di layar 360 dengan huruf 1,3 kali', async () => {
  const page = await buka('{"selesai":[1,2,3,4,5]}');
  await besarkanHuruf(page, 1.3);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 360);
  assert.equal(await page.locator('[data-peta] span').evaluateAll((e) => e.filter((x) => x.scrollWidth > x.clientWidth + 1).length), 0);
});

test('menu', async () => {
  const page = await buka();
  assert.deepEqual(await page.locator('.kepala nav a').allInnerTexts(), ['Belajar', 'Sertifikat', 'Tentang']);
});
