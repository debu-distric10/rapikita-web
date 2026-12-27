---
title: "Buat penghitung lembur"
description: "Kamu membuat halaman kecil yang bisa menghitung, tanpa menulis kode sendiri."
nomor: 5
weight: 5
cerita: "Slip gaji ada, struk belanja ada, bukti kiriman ke keluarga ada, tapi semuanya tercecer. Mencatat di Excel terasa ribet. Saya cari aplikasi yang pas, tidak ketemu. Jadi saya pikir: kenapa tidak dibuat sendiri saja?"
cerita_asal: "h01"
tugas: |
  Ambil tangkapan layar halaman buatanmu, dengan namamu di bawahnya. Tunjukkan ke satu orang.

  Ini latihan, bukan pengganti slip gaji. Hitungan lembur yang sebenarnya bisa berbeda, misalnya untuk lembur malam atau hari libur.
berhasil: "Halamanmu menghitung 7.500 dengan benar, dan tangkapan layarnya sudah tersimpan di HP."
pengalaman: "Waktu buatan saya pertama kali muncul di layar HP, saya diam dan bangga. Saya buka dan tekan berkali-kali karena belum percaya, lalu saya tunjukkan ke orang."
dicek: "2026-12-27"
sumber:
  - teks: "Membuat halaman di Claude, disebut artifact (Inggris)"
    url: "https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them"
  - teks: "Membuat aplikasi kecil di Gemini dengan Canvas"
    url: "https://support.google.com/gemini/answer/16047321?hl=id&co=GENIE.Platform%3DAndroid"
---

1. Mulai chat baru. Kalau kamu memakai Gemini, tekan tombol tambah di kotak tulis lalu pilih **Canvas** dulu.
2. Salin pesan ini, tempel, lalu kirim. Tunggu sampai halamannya jadi, lalu buka.

{{< perintah >}}
Buatkan halaman penghitung uang lembur yang bisa dipakai di HP. Isinya tiga kotak: upah per jam, jumlah jam lembur, dan pengali dengan isi awal 1,25. Beri satu tombol Hitung, lalu tampilkan hasilnya dengan huruf besar. Semua tulisannya bahasa Indonesia.
{{< /perintah >}}

**Di Claude yang muncul cuma tulisan atau kode?** Buka **Settings**, lalu **Capabilities**, dan nyalakan **Create and edit files** (kadang namanya **Cloud code execution and file creation**). Kembali ke chat, lalu kirim lagi pesannya.

3. Coba dengan angka yang sudah kamu tahu jawabannya: upah **1.200**, jam **5**, pengali **1,25**. Hasilnya harus **7.500**.
4. Hasilnya bukan 7.500? Kirim pesan ini, lalu coba lagi. Kalau sudah benar, lewati.

{{< perintah >}}
Saya menulis angka seperti ini: 1.200 untuk seribu dua ratus, dan 1,25 untuk satu seperempat. Pastikan hitungannya tetap benar.
{{< /perintah >}}

5. Sekarang jadikan milikmu. Salin pesan ini, sambung dengan nama panggilanmu, lalu kirim.

{{< perintah >}}
Tambahkan pilihan yen atau rupiah, lalu tulis di bagian bawah: Buatan
{{< /perintah >}}

6. Minta satu perubahan lagi yang kamu mau, misalnya warnanya. Lalu coba lagi angka di langkah 3, karena perubahan kecil bisa merusak yang tadinya benar.

Hasilnya kira-kira seperti ini. Punyamu pasti sedikit berbeda.

{{< layar src="gambar/belajar/5-penghitung.webp" alt="Contoh halaman penghitung uang lembur dengan pilihan rupiah atau yen, tiga kotak isian, tombol Hitung, hasil 7.500, dan tulisan Buatan Rina di bawahnya." >}}

YenRapi juga berawal dari masalah gaji saya sendiri. Bedanya cuma satu: saya teruskan. Kalau penasaran jadinya seperti apa, lihat [YenRapi](https://yenrapi.rapikita.com/).
