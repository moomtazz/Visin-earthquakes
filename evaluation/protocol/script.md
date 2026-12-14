# Naskah sesi

Dibacakan apa adanya, sama untuk semua peserta. Lama sesi sekitar 12 menit. Diadaptasi dari naskah Assignment 3.

**Peran:** satu fasilitator (membaca naskah), satu pencatat waktu, satu pencatat pengamatan. Maksimal tiga orang, supaya peserta tidak merasa dikerumuni.

## 0. Persiapan

- Buka build yang akan diuji dan catat commit hash-nya di lembar observasi.
- Pakai **Microsoft Edge** dengan internet menyala, karena suara Bahasa Indonesia untuk V2b diambil lewat internet. Nyalakan suara laptop dan coba tombol Bacakan sekali.
- Muat ulang halaman supaya semua pilihan kembali ke awal.
- Jangan perlihatkan layar sebelum V1. Simpan `ANSWER_KEY.md` di HP pencatat, jangan di laptop uji.

## 1. Persetujuan

> "Permisi, kami mahasiswa mata kuliah Information Visualisation di ITS. Kami sedang menguji sebuah tampilan data gempa, bukan menguji Anda. Boleh minta waktu sekitar **12 menit**?
>
> Nanti saya minta Anda melihat dan memakai tampilan itu, lalu menjawab beberapa pertanyaan. Kalau ada yang membingungkan, itu kekurangan tampilannya, dan justru itu yang kami cari.
>
> Kami **tidak** mencatat nama, NRP, nomor HP, e-mail, foto, atau rekaman suara. Anda hanya ditulis sebagai kode, misalnya S03. Yang kami catat: jawaban Anda, waktunya, dan apa yang Anda lakukan di layar. Catatan itu akan dipublikasikan bersama tugas kami.
>
> Isinya tentang gempa bumi. Kalau topik ini membuat Anda tidak nyaman, Anda boleh menolak. Anda juga boleh **berhenti kapan saja** tanpa alasan, dan boleh minta catatan Anda dihapus.
>
> Apakah Anda bersedia ikut?"

Lanjut hanya kalau jawabannya jelas "ya". Kalau tidak, ucapkan terima kasih dan berhenti.

## 2. Penyaringan

| Pertanyaan | Kolom |
|---|---|
| "Usia Anda sudah 18 tahun atau lebih?" | `age_18_plus`, harus `yes` |
| "Apakah Anda mengambil mata kuliah EA234506 Information Visualisation?" | `not_in_ea234506`, `yes` berarti **tidak** mengambil |
| "Latar belakang pendidikan atau pekerjaan Anda di bidang sains atau teknik?" | `model_reader`: tidak = M1 atau M2, ya = M3 |
| "Biasanya Anda membaca berita lewat HP atau laptop?" | `model_reader`: laptop = M1, HP = M2 |
| "Seberapa sering Anda melihat grafik atau peta di berita: sering, jarang, atau tidak pernah?" | `notes` |

## 3. Kartu tugas

Jangan memberi petunjuk, jangan menunjuk, jangan membenarkan atau menyalahkan jawaban. Kalau peserta bertanya caranya: "Silakan dicoba sesuai perkiraan Anda."

**V1, 30 detik, tanpa menyentuh**
> "Silakan lihat tampilan ini tanpa menyentuh apa pun. Menurut Anda, tampilan ini sedang memberi tahu apa?"

**V2, batas 60 detik**
> "Sekarang Anda boleh memakai tampilannya. Ada berapa gempa dalam jarak 100 kilometer dari kota Ambon?"

**V3, batas 60 detik**
> "Di wilayah Sumatera, gempa yang paling dalam ada di kedalaman berapa kilometer?"

**V4, batas 90 detik**
> "Tahun 2018 gempanya lebih banyak dari biasanya. Wilayah mana yang paling naik dibandingkan rata-rata wilayah itu sendiri?"

**V5, batas 90 detik**
> "Pada November 2019 ada gempa besar, magnitudo 7,1, di dekat Ternate. Dari gempa-gempa yang menyusul di sekitarnya, yang paling kuat magnitudonya berapa?"

**V6, batas 90 detik**
> "Pada tahun 2021 ada gempa besar di Laut Flores. Tepatnya tanggal berapa, dan jam berapa?"

**V2b, batas 120 detik, di laptop, mouse dan trackpad disingkirkan**
> "Sekarang coba tanpa mouse dan tanpa menyentuh layar, hanya dengan keyboard. Ada berapa gempa dalam jarak 100 kilometer dari kota Bengkulu? Anda boleh meminta tampilannya membacakan jawabannya."

## 4. Setelah setiap tugas

> "Secara keseluruhan, tugas tadi terasa bagaimana? Tunjuk angkanya: **1 = sangat sulit** sampai **7 = sangat mudah**."

Peserta menunjuk kartu 1–7. Jangan bereaksi terhadap angkanya.

## 5. Penutup

> "Selesai, terima kasih banyak. Bagian mana yang paling membingungkan? Dan kalau boleh mengubah satu hal dari tampilan ini, apa yang akan Anda ubah?"

Tulis jawabannya di `notes`, tanpa data pribadi. **Sebelum peserta pergi, periksa: semua waktu dan semua angka SEQ sudah terisi.**
