/* Mesin scroll perjalanan utuh RapiKita (17 adegan: Pembuka + 16 Babak)
   Menggerakkan kamera latar (parallax + zoom halus + crossfade),
   meluruskan deretan kotak RapiKita sesuai progres, dan menyinkronkan linimasa vertikal. */

(() => {
  const root = document.documentElement;
  const track = document.querySelector(".track");
  const fotos = Array.from(document.querySelectorAll(".adegan-foto"));
  const stops = Array.from(document.querySelectorAll(".stop"));
  const titik = Array.from(document.querySelectorAll(".linimasa-item"));
  const garisIsi = document.querySelector(".linimasa-isi");
  const statusEl = document.querySelector(".bawah-status");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");

  const jumlah = stops.length;
  if (!track || jumlah === 0) return;

  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const jarakPerBabak = () => Math.max(window.innerHeight * 1.15, 760);

  function aturTinggiTrack() {
    const tinggi = window.innerHeight + jarakPerBabak() * (jumlah - 1);
    track.style.height = `${Math.round(tinggi)}px`;
  }

  function lompatKe(indeks) {
    const i = Math.max(0, Math.min(jumlah - 1, indeks));
    window.scrollTo({
      top: Math.round(i * jarakPerBabak()),
      behavior: kurangiGerak ? "auto" : "smooth",
    });
  }

  document.querySelectorAll("[data-lompat]").forEach((el) => {
    el.addEventListener("click", () => {
      const idx = parseInt(el.getAttribute("data-lompat"), 10);
      if (!Number.isNaN(idx)) lompatKe(idx);
    });
  });

  if (btnPrev) btnPrev.addEventListener("click", () => lompatKe(indeksAktif - 1));
  if (btnNext) btnNext.addEventListener("click", () => lompatKe(indeksAktif + 1));

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      lompatKe(indeksAktif + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      lompatKe(indeksAktif - 1);
    }
  });

  let progresTarget = 0;
  let progresHalus = 0;
  let indeksAktif = 0;
  let kecepatan = 0;

  function hitungProgres() {
    const maks = Math.max(1, track.offsetHeight - window.innerHeight);
    return Math.max(0, Math.min(1, window.scrollY / maks));
  }

  function perbarui(p) {
    // Kirim variabel CSS --p (0..1) untuk meluruskan kotak-kotak RapiKita
    root.style.setProperty("--p", p.toFixed(4));

    const f = p * (jumlah - 1);
    const kiri = Math.floor(f);
    const kanan = Math.min(jumlah - 1, kiri + 1);
    const t = f - kiri;
    const s = t * t * (3 - 2 * t);

    fotos.forEach((foto, i) => {
      if (i === kiri && i === kanan) {
        foto.style.opacity = "1";
        foto.style.transform = kurangiGerak ? "none" : "scale(1.02) translate3d(0, 0, 0)";
      } else if (i === kiri) {
        foto.style.opacity = String(1 - s);
        if (!kurangiGerak) {
          const skala = 1.02 + s * 0.08;
          const geserY = -s * 2.2;
          foto.style.transform = `scale(${skala.toFixed(4)}) translate3d(0, ${geserY.toFixed(3)}%, 0)`;
        }
      } else if (i === kanan) {
        foto.style.opacity = String(s);
        if (!kurangiGerak) {
          const skala = 1.08 - s * 0.06;
          const geserY = (1 - s) * 2.2;
          foto.style.transform = `scale(${skala.toFixed(4)}) translate3d(0, ${geserY.toFixed(3)}%, 0)`;
        }
      } else {
        foto.style.opacity = "0";
      }
    });

    const terdekat = Math.round(f);
    const jarak = Math.abs(f - terdekat);
    const sedangBergerak = jarak > 0.28 || Math.abs(kecepatan) > 0.022;

    indeksAktif = terdekat;
    root.classList.toggle("at-top", p < 0.02);
    root.classList.toggle("moving", !kurangiGerak && sedangBergerak && p >= 0.02);

    stops.forEach((stop, i) => stop.classList.toggle("aktif", i === terdekat));

    if (garisIsi) garisIsi.style.height = `${(p * 100).toFixed(2)}%`;
    titik.forEach((btn, i) => {
      if (i === terdekat) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });

    if (statusEl) {
      statusEl.textContent = stops[terdekat].getAttribute("data-nama") || "";
    }
    if (btnPrev) btnPrev.disabled = terdekat <= 0;
    if (btnNext) btnNext.disabled = terdekat >= jumlah - 1;
  }

  function jalan() {
    progresTarget = hitungProgres();
    const selisih = progresTarget - progresHalus;
    if (kurangiGerak) {
      progresHalus = progresTarget;
      kecepatan = 0;
    } else {
      progresHalus += selisih * 0.12;
      if (Math.abs(selisih) < 0.0001) progresHalus = progresTarget;
      kecepatan = selisih;
    }
    perbarui(progresHalus);
    requestAnimationFrame(jalan);
  }

  // Alamat seperti /perjalanan/#h04 langsung membuka babaknya, tanpa melintas di babak lain.
  function bukaDariAlamat() {
    const i = stops.findIndex((s) => s.id && `#${s.id}` === location.hash);
    if (i < 0) return;
    window.scrollTo({ top: Math.round(i * jarakPerBabak()), behavior: "instant" });
    progresHalus = i / (jumlah - 1);
  }

  aturTinggiTrack();
  bukaDariAlamat();
  window.addEventListener("hashchange", bukaDariAlamat);
  window.addEventListener("resize", aturTinggiTrack);
  perbarui(hitungProgres());
  // Tata letak bisa bergeser sampai foto selesai dimuat, tetapi pembaca yang sudah menggulir jangan ditarik kembali.
  let sudahDisentuh = false;
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((e) =>
    window.addEventListener(e, () => { sudahDisentuh = true; }, { once: true, passive: true }));
  window.addEventListener("load", () => { if (!sudahDisentuh) bukaDariAlamat(); });
  requestAnimationFrame(jalan);
})();
