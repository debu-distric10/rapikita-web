// Semua halaman: lebar, ukuran sentuh dan huruf, tanpa JavaScript, gerak minimal.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bangun, besarkanHuruf, bukaMesin, halamanBaru, layani, semuaAlamat } from './bantu.mjs';

let situs, mesin, alamat;
before(async () => {
  situs = await layani(await bangun());
  mesin = await bukaMesin();
  alamat = (await semuaAlamat(situs.url)).map((u) => new URL(u, situs.url).pathname);
  assert.ok(alamat.length >= 10, alamat.join(' '));
});
after(async () => { await mesin?.close(); await situs?.tutup(); });
const terang = () => alamat.filter((a) => a !== '/perjalanan/');
const lebarIsi = (page) => page.evaluate(() => document.documentElement.scrollWidth);

for (const lebar of [360, 390, 1280]) test(`tampilan di ${lebar}`, async () => {
  const salah = [];
  for (const a of alamat) {
    const page = await halamanBaru(mesin, { lebar });
    await page.goto(situs.url + a);
    if (await lebarIsi(page) > lebar) salah.push(`${a} melebar`);
    if (await page.locator('h1').count() !== 1) salah.push(`${a} h1`);
    if (page.galat.length) salah.push(`${a} ${page.galat}`);
    if (a !== '/perjalanan/') salah.push(...(await page.evaluate(() => {
      const tampil = (e) => e.getClientRects().length > 0;
      const sentuh = [...document.querySelectorAll('button, .tombol, header a, [data-peta] a, footer nav a')].filter(tampil)
        .filter((e) => e.offsetHeight < 44).map((e) => `sentuh ${e.offsetHeight} ${e.textContent.trim()}`);
      const kecil = [...document.querySelectorAll('main p, main li, main dd, main dt, main pre')].filter(tampil)
        .filter((e) => !e.closest('.sumber, [data-peta]') && !e.matches('.kursus-dicek, .peta-simpan'))
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 17).map((e) => `huruf ${getComputedStyle(e).fontSize} ${e.textContent.trim().slice(0, 40)}`);
      return [...sentuh, ...kecil];
    })).map((x) => `${a} ${x}`));
    await page.context().close();
  }
  assert.deepEqual(salah, []);
});

test('huruf 1,3 kali di layar 360', async () => {
  const salah = [];
  for (const a of terang()) {
    const page = await halamanBaru(mesin);
    await page.goto(situs.url + a);
    await besarkanHuruf(page, 1.3);
    if (await lebarIsi(page) > 360) salah.push(a);
    await page.context().close();
  }
  assert.deepEqual(salah, []);
});

test('tanpa JavaScript', async () => {
  for (const a of terang()) {
    const page = await halamanBaru(mesin, { js: false });
    await page.goto(situs.url + a);
    assert.ok(await page.locator('h1').isVisible(), a);
    assert.ok((await page.innerText('main')).length > 80, a);
    await page.context().close();
  }
});

test('gerak minimal', async () => {
  for (const a of terang()) {
    const page = await halamanBaru(mesin, { gerakMinimal: true });
    await page.goto(situs.url + a);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, a);
    await page.context().close();
  }
});

test('semua tautan dan gambar di dalam situs ada', async () => {
  const salah = [];
  const page = await halamanBaru(mesin);
  const cek = new Map();
  for (const a of alamat) {
    await page.goto(situs.url + a);
    for (const u of await page.locator('a[href], img[src]').evaluateAll((e) => e.map((x) => x.href || x.src))) {
      if (!u.startsWith(situs.url)) continue;
      if (!cek.has(u)) cek.set(u, (await fetch(u)).status);
      if (cek.get(u) !== 200) salah.push(`${a} -> ${u}`);
    }
  }
  assert.deepEqual(salah, []);
});
