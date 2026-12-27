// Kerangka pelajaran: susunan, salin, tanda selesai, dan keadaan sulit.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bangun, besarkanHuruf, bukaMesin, halamanBaru, layani } from './bantu.mjs';
import { limaPelajaran, pelajaran, PERINTAH } from './contoh.mjs';

let situs, mesin;
before(async () => { situs = await layani(await bangun({ tulis: limaPelajaran })); mesin = await bukaMesin(); });
after(async () => { await mesin?.close(); await situs?.tutup(); });

const buka = async (opsi, siapkan, alamat = '/belajar/1-uji/') => {
  const page = await halamanBaru(mesin, opsi);
  if (siapkan) await page.addInitScript(siapkan);
  await page.goto(situs.url + alamat);
  return page;
};
const bagian = (page) => page.locator('[data-bagian]').evaluateAll((e) => e.map((x) => x.dataset.bagian));
const URUTAN = ['untuk-apa', 'cerita', 'langkah', 'tugas', 'berhasil', 'pengalaman', 'selesai', 'sumber'];
const simpanan = (page) => page.evaluate(() => localStorage.getItem('rapikita.belajar.v1'));

test('susunan pelajaran tetap', async () => {
  const page = await buka();
  assert.deepEqual(await bagian(page), URUTAN);
  assert.equal(await page.locator('[data-bagian=cerita] a').getAttribute('href'), '/perjalanan/#h01');
});

test('pengalaman kosong tidak tampil', async () => {
  const lain = await layani(await bangun({ tulis: { ...limaPelajaran, 'content/belajar/1-uji.md': pelajaran({ pengalaman: '' }) } }));
  const page = await halamanBaru(mesin);
  await page.goto(`${lain.url}/belajar/1-uji/`);
  assert.deepEqual(await bagian(page), URUTAN.filter((b) => b !== 'pengalaman'));
  assert.doesNotMatch(await page.innerText('main'), /Dari Achmad/);
  await lain.tutup();
});

test('isian wajib yang kosong menggagalkan bangunan', async () => {
  await assert.rejects(bangun({ tulis: { ...limaPelajaran, 'content/belajar/1-uji.md': pelajaran({ berhasil: '' }) } }), /1-uji\.md: isian berhasil kosong/);
});

test('salin memberi teks yang persis sama', async () => {
  const page = await buka();
  await page.click('[data-salin]');
  await page.waitForFunction(() => document.querySelector('.perintah [data-kabar]').textContent === 'Tersalin');
  assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'), PERINTAH);
});

test('salin ditolak: teks terpilih dan ada petunjuk', async () => {
  const page = await buka({}, () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = () => false;
  });
  await page.click('[data-salin]');
  await page.waitForFunction(() => document.querySelector('.perintah [data-kabar]').textContent);
  assert.equal(await page.evaluate(() => getSelection().toString()), PERINTAH);
  assert.equal(await page.textContent('.perintah [data-kabar]'), 'Tekan lama teks yang terpilih, lalu pilih Salin.');
});

test('tanda selesai tersimpan dan bisa dibatalkan', async () => {
  const page = await buka();
  const tombol = page.locator('[data-tandai="1"]');
  assert.equal(await tombol.innerText(), 'Tandai selesai');
  await tombol.click();
  assert.equal(await tombol.getAttribute('aria-pressed'), 'true');
  assert.equal(await tombol.innerText(), 'Sudah selesai');
  assert.equal(await simpanan(page), '{"selesai":[1]}');
  await page.reload();
  assert.equal(await tombol.getAttribute('aria-pressed'), 'true');
  await tombol.click();
  assert.equal(await tombol.getAttribute('aria-pressed'), 'false');
  assert.equal(await simpanan(page), '{"selesai":[]}');
});

test('penyimpanan diblokir', async () => {
  const page = await buka({}, () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('ditolak', 'SecurityError'); } }));
  await page.click('[data-tandai="1"]');
  assert.equal(await page.textContent('[data-bagian=selesai] [data-kabar]'), 'Browser ini tidak menyimpan tanda. Pelajarannya tetap bisa dilanjutkan.');
  assert.deepEqual(page.galat, []);
});

test('tanpa JavaScript isinya terbaca, tombol salin dan selesai tidak tampil', async () => {
  const page = await buka({ js: false });
  assert.match(await page.innerText('main'), /Pekerjaan saya:/);
  assert.equal(await page.locator('main button:visible').count(), 0);
  assert.equal(await page.locator('[data-bagian=selesai] a:visible').count(), 1);
});

test('muat di layar 360 dengan huruf 1,3 kali', async () => {
  const page = await buka();
  await besarkanHuruf(page, 1.3);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 360);
});

test('ukuran', async () => {
  const page = await halamanBaru(mesin);
  let berat = 0;
  page.on('response', async (r) => { if (r.request().resourceType() !== 'image') berat += (await r.body()).length; });
  await page.goto(`${situs.url}/belajar/1-uji/`, { waitUntil: 'networkidle' });
  assert.ok(berat > 50_000 && berat <= 150 * 1024, `${berat} byte`);
  for (const t of await page.locator('main button:visible, main a.tombol:visible').all()) assert.ok((await t.boundingBox()).height >= 44);
  const kecil = await page.locator('main p, main li, main pre').evaluateAll((e) => e.filter((x) => !x.closest('[data-bagian=sumber]') && parseFloat(getComputedStyle(x).fontSize) < 17).length);
  assert.equal(kecil, 0);
});
