# Naskah sesi

Dibacakan apa adanya, sama untuk semua peserta. Lama sesi sekitar 15 menit. Diadaptasi dari naskah Assignment 3.

**Peran:** satu fasilitator (membaca naskah), satu pencatat waktu, satu pencatat pengamatan. Maksimal tiga orang, supaya peserta tidak merasa dikerumuni.

## 0. Persiapan

- Buka build yang akan diuji dan catat commit hash-nya di lembar observasi.
- Pakai **Microsoft Edge** dengan internet menyala: internet diperlukan untuk suara Bahasa Indonesia di V2b dan untuk memuat tampilan VR di VR1. Nyalakan suara laptop dan coba tombol Bacakan sekali.
- Muat ulang halaman supaya semua pilihan kembali ke awal.
- Jangan perlihatkan layar sebelum V1. Buka Google Sheet tim dan `ANSWER_KEY.md` di HP atau laptop pencatat, jangan di laptop uji.

## 1. Persetujuan

> "Permisi, kami mahasiswa mata kuliah Information Visualisation di ITS. Kami sedang menguji sebuah tampilan data gempa, bukan menguji Anda. Boleh minta waktu sekitar **15 menit**?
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

Kalimatnya sama dengan sheet Pertanyaan di Google Sheet tim.

**V1, 30 detik, tanpa menyentuh**
> "Silakan lihat dulu tanpa menyentuh apa pun. Menurut Anda, apa yang ingin disampaikan dashboard ini?"

**V2, batas 60 detik**
> "Sekarang dashboard boleh digunakan. Ada berapa gempa dalam radius 100 km dari Ambon?"

**V3, batas 60 detik**
> "Di Sumatera, berapa kedalaman gempa yang paling dalam?"

**V4, batas 90 detik**
> "Pada 2018, region mana yang jumlah gempanya paling naik dibanding rata-rata region tersebut?"

**V5, batas 90 detik**
> "Pada November 2019 ada gempa M7,1 dekat Ternate. Berapa magnitude aftershock terbesarnya?"

**V6, batas 90 detik**
> "Kapan gempa besar di Flores Sea tahun 2021 terjadi? Sebutkan tanggal dan jamnya."

**V2b, batas 120 detik, di laptop, mouse dan trackpad disingkirkan**
> "Sekarang hanya gunakan keyboard. Ada berapa gempa dalam radius 100 km dari Bengkulu? Boleh memakai tombol Bacakan."

**VR1, batas 90 detik, di halaman 3D / VR (tombol "Tampilan 3D / VR" di kanan atas). Di laptop, tampilan bisa diputar dengan drag**
> "Sekarang di tampilan VR, klik Deep. Gempa dalam paling banyak berada di bawah daerah mana?"

## 4. Setelah setiap tugas

> "Secara keseluruhan, tugas tadi terasa bagaimana? Tunjuk angkanya: **1 = sangat sulit** sampai **7 = sangat mudah**."

Peserta menunjuk kartu 1–7. Jangan bereaksi terhadap angkanya.

## 5. Penutup

> "Selesai, terima kasih banyak. Bagian mana yang paling membingungkan? Dan kalau boleh mengubah satu hal dari tampilan ini, apa yang akan Anda ubah?"

Tulis jawabannya di `notes`, tanpa data pribadi. **Sebelum peserta pergi, periksa: semua waktu dan semua angka SEQ sudah terisi.**
