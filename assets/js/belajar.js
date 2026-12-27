/* Halaman terang: label kursus yang sudah tutup. Semua isi tetap terbaca tanpa berkas ini. */
(() => {
  // Situs hanya dibangun ulang saat ada perubahan, jadi batas tanggal juga dihitung di perangkat pembaca.
  const kini = new Date();
  const hariIni = [kini.getFullYear(), kini.getMonth() + 1, kini.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  document.querySelectorAll("[data-batas]").forEach((k) => {
    if (hariIni > k.dataset.batas) k.querySelector("[data-tutup]").hidden = false;
  });
})();
