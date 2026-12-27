// Pelajaran contoh, supaya uji kerangka tidak bergantung pada isi pelajaran asli.
export const PERINTAH = 'Baris satu <b>& "dua"\n\nPekerjaan saya:';

export function pelajaran(ubah = {}) {
  const isi = {
    title: 'Pelajaran uji', description: 'Untuk menguji.', nomor: 1, cerita: 'Cerita pendek.', cerita_asal: 'h01',
    tugas: 'Coba satu.', berhasil: 'Sudah dicoba.', pengalaman: 'Kata Achmad.', dicek: '2026-12-27',
    sumber: [{ teks: 'Contoh', url: 'https://example.com/' }], ...ubah,
  };
  isi.weight = isi.nomor;
  const depan = Object.entries(isi).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n');
  return `---\n${depan}\n---\n\n1. Salin ini.\n\n{{< perintah >}}\n${PERINTAH}\n{{< /perintah >}}\n\n2. Selesai.\n`;
}

export const limaPelajaran = {
  'content/belajar': null,
  'content/belajar/_index.md': '---\ntitle: "Belajar"\n---\n',
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`content/belajar/${n}-uji.md`, pelajaran({ nomor: n, title: `Pelajaran ${n}` })])),
};
