// Halaman Sertifikat: kelompok, batas tanggal, dan isian wajib.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { bangun, bukaMesin, halamanBaru, layani } from './bantu.mjs';

const kursus = (ubah) => {
  const isi = {
    id: 'uji', nama: 'Kursus Uji', url: 'https://example.com/', kelompok: 'mulai', untuk_apa: 'a', untuk_siapa: 'b',
    jam: 'c', hasil: 'd', syarat: '', bahasa: 'e', batas: '', dicek: '2026-12-27', catatan: '', ...ubah,
  };
  return '- ' + Object.entries(isi).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n  ') + '\n';
};
const contoh = { 'data/sertifikat.yaml': [
  kursus({ id: 'lewat', batas: '2027-01-31' }), kursus({ id: 'hari-ini', batas: '2027-02-01' }), kursus({ id: 'bebas' }),
].join('') };

let mesin;
const tutup = [];
before(async () => { mesin = await bukaMesin(); });
after(async () => { await mesin?.close(); for (const t of tutup) await t(); });
const buka = async (folder, jam) => {
  const situs = await layani(folder);
  tutup.push(situs.tutup);
  const page = await halamanBaru(mesin);
  if (jam) await page.clock.setFixedTime(new Date(jam));
  await page.goto(`${situs.url}/sertifikat/`);
  return page;
};
const kelompok = (page, id) => page.locator(`[data-kursus="${id}"]`).evaluate((e) => e.closest('[data-kelompok]').dataset.kelompok);

test('kursus lewat batas pindah ke sudah tutup', async () => {
  const page = await buka(await bangun({ jam: '2027-02-01T09:00:00+09:00', tulis: contoh }), '2027-02-01T09:00:00+09:00');
  assert.equal(await kelompok(page, 'lewat'), 'tutup');
  assert.equal(await kelompok(page, 'hari-ini'), 'mulai');
  assert.equal(await kelompok(page, 'bebas'), 'mulai');
});

test('label tutup muncul walau situs belum dibangun ulang', async () => {
  const folder = await bangun({ jam: '2027-01-15T09:00:00+09:00', tulis: contoh });
  const terlihat = (page, id) => page.locator(`[data-kursus="${id}"] [data-tutup]`).isVisible();
  const sebelum = await buka(folder, '2027-01-31T09:00:00+09:00');
  assert.equal(await terlihat(sebelum, 'lewat'), false);
  const sesudah = await buka(folder, '2027-02-01T09:00:00+09:00');
  assert.equal(await terlihat(sesudah, 'lewat'), true);
  assert.equal(await terlihat(sesudah, 'hari-ini'), false);
  assert.equal(await sesudah.locator('[data-kursus="bebas"] [data-tutup]').count(), 0);
});

test('isian wajib yang kosong menggagalkan bangunan', async () => {
  await assert.rejects(bangun({ tulis: { 'data/sertifikat.yaml': kursus({ hasil: '' }) } }), /sertifikat\.yaml: Kursus Uji: isian hasil kosong/);
  await assert.rejects(bangun({ tulis: { 'data/sertifikat.yaml': kursus({ kelompok: 'lain' }) } }), /sertifikat\.yaml: Kursus Uji: kelompok lain tidak dikenal/);
});

test('data asli', async () => {
  const page = await buka(await bangun());
  for (const k of ['mulai', 'kode', 'aplikasi']) assert.ok(await page.locator(`[data-kelompok="${k}"] [data-kursus]`).count(), k);
  for (const u of await page.locator('[data-kursus] a').evaluateAll((a) => a.map((x) => x.href))) assert.match(u, /^https:/);
  assert.match(await page.locator('[data-kursus="lfd121"]').innerText(), /Sedang saya jalani/);
  assert.deepEqual(page.galat, []);
});
