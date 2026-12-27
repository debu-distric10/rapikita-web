// Alat bersama untuk uji: membangun situs di folder sementara, melayaninya, dan membukanya dengan Chrome.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, rmSync } from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

export const akar = path.resolve(import.meta.dirname, '..');
const VERSI = '0.170.1';
const jalankan = promisify(execFile);
const sementara = [];
process.on('exit', () => sementara.forEach((f) => rmSync(f, { recursive: true, force: true })));

let hugoSiap;
function cariHugo() {
  hugoSiap ??= (async () => {
    const lokal = path.join(akar, '.alat', 'hugo.exe');
    const hugo = existsSync(lokal) ? lokal : 'hugo';
    const { stdout } = await jalankan(hugo, ['version']).catch(() => {
      throw new Error(`Hugo tidak ditemukan. Taruh Hugo ${VERSI} di .alat/ atau di PATH.`);
    });
    if (!stdout.includes(`v${VERSI}`)) throw new Error(`Butuh Hugo ${VERSI}, yang ada: ${stdout.trim()}`);
    return hugo;
  })();
  return hugoSiap;
}

/** Membangun salinan situs. `tulis`: { jalur: isi }, null menghapus jalur itu dari salinan. */
export async function bangun({ jam, tulis = {} } = {}) {
  const hugo = await cariHugo();
  const kerja = await fs.mkdtemp(path.join(os.tmpdir(), 'rapikita-uji-'));
  sementara.push(kerja);
  for (const n of ['archetypes', 'assets', 'content', 'data', 'layouts', 'static', 'hugo.toml']) {
    await fs.cp(path.join(akar, n), path.join(kerja, n), { recursive: true });
  }
  for (const [jalur, isi] of Object.entries(tulis)) {
    const letak = path.join(kerja, jalur);
    if (isi === null) { await fs.rm(letak, { recursive: true, force: true }); continue; }
    await fs.mkdir(path.dirname(letak), { recursive: true });
    await fs.writeFile(letak, isi);
  }
  try {
    await jalankan(hugo, ['--gc', '--minify', '--panicOnWarning', ...(jam ? ['--clock', jam] : [])], { cwd: kerja });
  } catch (e) {
    throw new Error(`Hugo gagal: ${e.stderr}${e.stdout}`);
  }
  return path.join(kerja, 'public');
}

const jenis = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.xml': 'application/xml',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
};

export async function layani(folder, port = 0) {
  const server = http.createServer(async (minta, jawab) => {
    try {
      let berkas = path.join(folder, decodeURIComponent(new URL(minta.url, 'http://x').pathname));
      if ((await fs.stat(berkas)).isDirectory()) berkas = path.join(berkas, 'index.html');
      const isi = await fs.readFile(berkas);
      jawab.setHeader('content-type', jenis[path.extname(berkas)] ?? 'application/octet-stream');
      jawab.end(isi);
    } catch {
      jawab.statusCode = 404;
      jawab.end();
    }
  });
  await new Promise((selesai) => server.listen(port, '127.0.0.1', selesai));
  return {
    url: `http://localhost:${server.address().port}`,
    tutup: () => new Promise((selesai) => { server.close(selesai); server.closeAllConnections(); }),
  };
}

export const bukaMesin = () => chromium.launch({ channel: 'chrome' });

export async function halamanBaru(mesin, { lebar = 360, js = true, gerakMinimal = false } = {}) {
  const konteks = await mesin.newContext({
    viewport: { width: lebar, height: 780 },
    javaScriptEnabled: js,
    reducedMotion: gerakMinimal ? 'reduce' : 'no-preference',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await konteks.newPage();
  page.galat = [];
  page.on('pageerror', (e) => page.galat.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.galat.push(m.text()); });
  return page;
}

export async function semuaAlamat(url) {
  const peta = await (await fetch(`${url}/sitemap.xml`)).text();
  return [...peta.matchAll(/<loc>([^<]+)/g)].map(([, u]) => new URL(u).pathname);
}

/** Meniru huruf HP yang diperbesar: semua ukuran dibaca dulu, baru dikalikan. */
export const besarkanHuruf = (page, kali) => page.evaluate((k) => {
  const semua = [...document.body.querySelectorAll('*')].map((e) => [e, parseFloat(getComputedStyle(e).fontSize)]);
  for (const [e, ukuran] of semua) e.style.fontSize = `${ukuran * k}px`;
}, kali);
