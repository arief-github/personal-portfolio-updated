# Portfolio Content

Konten web portfolio dalam bentuk vault Obsidian. Setiap push ke `main` yang mengubah folder ini menjalankan GitHub Actions yang menerbitkan dua hal ke GitHub Pages:

1. Halaman statis Quartz.
2. `static/portfolio.json`, yang dibaca web portfolio Next.js. Workflow lalu meminta web mengambil versi baru. Bila permintaan itu gagal, web mengambilnya sendiri dalam sekitar 10 menit.

## Mengedit konten

Pakai halaman `/admin` di web portfolio, atau buka folder `portfolio-content/content/` sebagai vault di Obsidian.

| Catatan | Isi |
| --- | --- |
| `Profile.md` | Nama, tagline, skill, tautan sosial. Isi catatan menjadi bagian About. |
| `Work/` | Satu catatan per pekerjaan |
| `Education/` | Satu catatan per pendidikan |
| `Projects/` | Satu catatan per proyek |
| `Certifications/` | Satu catatan per sertifikat |
| `Gallery.md` | Tabel foto. Urutan baris adalah urutan tampil. |
| `assets/` | Semua gambar. Tulis path-nya sebagai `assets/nama-file.png`. |

Aturan:

- Hanya catatan dengan `publish: true` yang terbit.
- `order` menentukan urutan, mulai dari 1.
- Web hanya menampilkan teks sebelum heading pertama. Bagian di bawah heading hanya muncul di halaman Quartz.
- Repo dan situs ini publik. Jangan menulis nomor telepon atau data pribadi lain di sini.

Jika property wajib kosong atau gambar tidak ditemukan, workflow gagal dan versi terakhir tetap tayang. Cek di lokal dari folder ini dengan `npm ci && npm run json`.

## Setup sekali saja

Di Settings → Pages, pilih Source: **GitHub Actions**. Untuk custom domain, isi repository variable `SITE_BASE_URL`.
