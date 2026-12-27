/* Halaman terang: tanda selesai, peta, tombol salin, dan label kursus yang sudah tutup.
   Semua isi tetap terbaca tanpa berkas ini. Tidak ada yang dikirim ke mana pun. */
(() => {
  const KUNCI = "rapikita.belajar.v1";
  const semua = (pilih) => Array.from(document.querySelectorAll(pilih));

  function bacaSelesai() {
    try {
      const isi = JSON.parse(localStorage.getItem(KUNCI)).selesai;
      return [...new Set(isi.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))].sort();
    } catch {
      return [];
    }
  }

  function simpanSelesai(angka) {
    try {
      localStorage.setItem(KUNCI, JSON.stringify({ selesai: [...angka].sort() }));
      return true;
    } catch {
      return false;
    }
  }

  /* Peta */
  const peta = document.querySelector("[data-peta]");
  const utama = document.querySelector("[data-tombol-utama]");
  const ulang = document.querySelector("[data-mulai-lagi]");

  function gambarPeta() {
    if (!peta || !utama) return;
    const selesai = bacaSelesai();
    const berikut = [1, 2, 3, 4, 5].find((n) => !selesai.includes(n));
    for (const li of peta.children) {
      const n = Number(li.dataset.nomor);
      const ket = li.querySelector("[data-ket]");
      if (n === 6) {
        ket.textContent = berikut ? "Sedang disiapkan" : "Tempat memajangnya sedang saya siapkan. Simpan dulu tangkapan layar karyamu.";
        continue;
      }
      const keadaan = selesai.includes(n) ? "selesai" : n === berikut ? "di-sini" : "belum";
      li.dataset.keadaan = keadaan;
      ket.textContent = { selesai: "Selesai", "di-sini": "Kamu di sini", belum: "10 menit" }[keadaan];
    }
    const tujuan = berikut && peta.querySelector(`[data-nomor="${berikut}"] a`);
    utama.href = tujuan ? tujuan.getAttribute("href") : utama.dataset.lanjut;
    utama.textContent = tujuan ? `${berikut === 1 ? "Mulai" : "Lanjut"} pelajaran ${berikut}, 10 menit` : "Lihat kursus gratis";
    ulang.hidden = selesai.length === 0;
  }

  if (ulang) ulang.addEventListener("click", () => { simpanSelesai([]); gambarPeta(); });

  /* Tanda selesai */
  const tandai = document.querySelector("[data-tandai]");

  function gambarTanda(ditekan) {
    if (!tandai) return;
    tandai.setAttribute("aria-pressed", String(ditekan));
    tandai.textContent = ditekan ? "Sudah selesai" : "Tandai selesai";
  }

  if (tandai) {
    const nomor = Number(tandai.dataset.tandai);
    const kabar = tandai.parentElement.querySelector("[data-kabar]");
    tandai.hidden = false;
    tandai.addEventListener("click", () => {
      const ditekan = tandai.getAttribute("aria-pressed") !== "true";
      const lain = bacaSelesai().filter((n) => n !== nomor);
      const tersimpan = simpanSelesai(ditekan ? [...lain, nomor] : lain);
      gambarTanda(ditekan);
      kabar.textContent = tersimpan ? "" : "Browser ini tidak menyimpan tanda. Pelajarannya tetap bisa dilanjutkan.";
    });
  }

  // pageshow juga terjadi saat tombol Kembali memulihkan halaman lama tanpa menjalankan skrip lagi.
  addEventListener("pageshow", () => {
    gambarPeta();
    if (tandai) gambarTanda(bacaSelesai().includes(Number(tandai.dataset.tandai)));
  });
  gambarPeta();

  /* Salin */
  async function salin(teks) {
    try {
      await navigator.clipboard.writeText(teks);
      return true;
    } catch {
      const kotak = document.createElement("textarea");
      kotak.value = teks;
      kotak.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
      document.body.append(kotak);
      kotak.select();
      let berhasil = false;
      try { berhasil = document.execCommand("copy"); } catch { /* dibiarkan, ditangani di bawah */ }
      kotak.remove();
      return berhasil;
    }
  }

  semua("[data-salin]").forEach((tombol) => {
    const teks = tombol.parentElement.querySelector("[data-teks]");
    const kabar = tombol.parentElement.querySelector("[data-kabar]");
    tombol.hidden = false;
    tombol.addEventListener("click", async () => {
      if (await salin(teks.textContent)) {
        kabar.textContent = "Tersalin";
        return;
      }
      getSelection().selectAllChildren(teks);
      kabar.textContent = "Tekan lama teks yang terpilih, lalu pilih Salin.";
    });
  });

  /* Kursus yang lewat batas. Situs hanya dibangun ulang saat ada perubahan, jadi dihitung juga di sini. */
  const kini = new Date();
  const hariIni = [kini.getFullYear(), kini.getMonth() + 1, kini.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  semua("[data-batas]").forEach((k) => {
    if (hariIni > k.dataset.batas) k.querySelector("[data-tutup]").hidden = false;
  });
})();
