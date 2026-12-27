---
title: "Minta dengan jelas"
description: "Kamu meminta hal yang sama dua kali, lalu melihat sendiri bedanya."
nomor: 2
weight: 2
cerita: "Hari pertama membuat YenRapi, saya ketemu error. Dari situ saya minta satu aturan sederhana: semua pekerjaan dipecah kecil-kecil supaya tidak berputar-putar. Hasilnya, hampir enam puluh langkah kecil selesai dalam satu hari."
cerita_asal: "h02"
tugas: |
  Bandingkan dua jawabannya. Yang pertama biasanya cuma bertanya balik atau menebak, karena AI belum tahu apa-apa tentang kamu. Yang kedua bisa langsung menghitung, karena kamu menyebut tiga hal:

  - **Keadaan:** upahnya berapa, lemburnya kapan
  - **Tujuan:** hitung uang lembur minggu ini
  - **Bentuk hasil:** tabel, lalu totalnya

  Tiga hal ini bisa dipakai untuk meminta apa saja.
berhasil: |
  Jawaban kedua memberi satu angka total: **7.500 yen** untuk contoh Jepang, atau **Rp225.000** untuk contoh Indonesia.

  Angkamu beda? Bisa jadi AI-nya salah hitung. Itu memang bisa terjadi, dan pelajaran 3 menunjukkan cara mengeceknya.
pengalaman: ""
dicek: "2026-12-27"
sumber:
  - teks: "Upah lembur di Jepang, Kementerian Tenaga Kerja Jepang (Jepang)"
    url: "https://www.check-roudou.mhlw.go.jp/qa/roudousya/chingin/q3.html"
  - teks: "Upah lembur di Indonesia, PP 35/2021 Pasal 31"
    url: "https://jdih.kemnaker.go.id/asset/data_puu/PP352021.pdf"
---

1. Buka lagi aplikasi AI yang kamu pakai di pelajaran 1, lalu mulai chat baru.
2. Ketik pendek saja: **Hitung uang lembur saya**. Kirim, lalu baca jawabannya.
3. Sekarang salin salah satu pesan di bawah ini, tempel di chat yang sama, lalu kirim.

{{< perintah untuk="Kerja di Jepang" >}}
Saya kerja di Jepang. Upah saya 1.200 yen per jam, dan lembur dibayar 1,25 kali upah itu. Minggu ini saya lembur hari Senin 2 jam dan hari Rabu 3 jam. Hitung uang lembur saya minggu ini. Tampilkan dalam tabel berisi hari, jam, dan uangnya, lalu tulis totalnya di bawah tabel.
{{< /perintah >}}

{{< perintah untuk="Kerja di Indonesia" >}}
Saya kerja di Indonesia. Upah saya Rp25.000 per jam. Lembur jam pertama di tiap hari dibayar 1,5 kali, jam berikutnya 2 kali. Minggu ini saya lembur hari Senin 2 jam dan hari Rabu 3 jam. Hitung uang lembur saya minggu ini. Tampilkan dalam tabel berisi hari, jam, dan uangnya, lalu tulis totalnya di bawah tabel.
{{< /perintah >}}

Angka tadi cuma contoh. Kalau mau, ulangi dengan angkamu sendiri. Cukup angkanya, jangan foto slip gajimu.
