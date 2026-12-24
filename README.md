# Portfolio

Web portfolio dan blog dengan Next.js 14, shadcn/ui, dan Magic UI. Berawal dari template [dillionverma/portfolio](https://github.com/dillionverma/portfolio).

# Sumber konten

| Konten | Sumber | Cara mengubah |
| --- | --- | --- |
| Portfolio | Vault Obsidian di [`portfolio-content/content`](./portfolio-content) | Pakai [halaman admin](#halaman-admin), atau edit catatan lalu push ke `main`. GitHub Actions menerbitkan halaman Quartz dan `portfolio.json`. |
| Blog | Situs Quartz [programming-wiki-site](https://arief-github.github.io/programming-wiki-site/) | Terbitkan catatan di wiki. Tidak ada yang perlu diubah di repo ini. |
| Artikel lama | `content/*.mdx` | Tersembunyi otomatis setelah catatan berjudul sama terbit di wiki. |

Setelah konten portfolio terbit, workflow meminta web memperbarui halamannya lewat `/api/revalidate`. Bila itu gagal, dan untuk blog, web memeriksa sendiri setiap 10 menit (ISR), jadi hosting harus menjalankan server Next.js, misalnya Vercel. Static export tidak didukung.

Commit yang hanya mengubah `portfolio-content/` tidak memicu build Vercel (`vercel.json`). Untuk memaksa build, pilih Redeploy dan hilangkan centang **Use project's Ignore Build Step**. Bila domain berganti, isi repository variable `SITE_URL`.

# Halaman admin

`/admin` mengubah vault lewat formulir. Setiap simpan menjadi satu commit ke `main` atas nama akun yang login. Hanya akun `arief-github` yang bisa masuk (diatur di `src/admin/config.ts`), dan blog tidak diatur di sini.

Bila catatan yang sama juga diedit di Obsidian, jalankan `git pull` dulu. Admin menolak menyimpan bila catatannya sudah berubah sejak formulir dibuka.

Setup sekali saja:

1. Buka [formulir GitHub App yang sudah terisi](https://github.com/settings/apps/new?name=arief-portfolio-admin&url=https://personal-portfolio-updated-five.vercel.app&callback_urls[]=https://personal-portfolio-updated-five.vercel.app/admin/callback&public=false&webhook_active=false&contents=write&actions=read), lalu pilih **Create GitHub App**. Izinnya hanya Contents (tulis) dan Actions (baca).
2. Di halaman aplikasi itu, salin **Client ID** dan buat **client secret**.
3. Buka **Install App** dan pasang hanya di repo ini.
4. Di Vercel → Settings → Environment Variables, isi untuk **Production**: `GITHUB_APP_CLIENT_ID` dan `GITHUB_APP_CLIENT_SECRET`. Deploy ulang supaya terbaca.

Jangan pernah menulis client secret di repo ini. Bila bocor, buat yang baru di GitHub, hapus yang lama, dan ganti isinya di Vercel. Semua sesi admin langsung berakhir. Bila domain berganti, ubah juga Callback URL aplikasi.

## Keamanan

- **CSRF:** setiap tombol yang mengubah sesuatu (`CsrfButton`) membawa token di `value`-nya, dan server memeriksanya. Token yang diubah atau dihapus membuka halaman error CSRF. Token yang kedaluwarsa diperbarui tanpa menghilangkan isian. Halaman admin juga tidak bisa ditampilkan di dalam frame situs lain.
- **Honeypot:** formulir punya isian tersembunyi. Bila terisi, simpan ditolak.
- **Batas simpan:** 20 commit ke vault per 10 menit (`src/admin/actions.ts`). Yang dihitung adalah commit di GitHub, termasuk push dari Obsidian.
- **Batas kunjungan per IP:** diatur di Vercel supaya permintaan berlebih berhenti sebelum sampai ke aplikasi. Paket Hobby mendapat [satu aturan gratis](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).

Aturan di Vercel dibuat sekali saja, di Firewall → Configure → New Rule:

1. **If:** Request Path, Starts with, `/admin`. Tambahkan dengan **OR**: Request Path, Equals, `/api/revalidate`.
2. **Then:** Rate Limit, Fixed Window, 60 detik, 120 permintaan, dengan kunci IP, lalu Too Many Requests (429).
3. Pilih Save Rule, Review Changes, lalu Publish.

# Menjalankan di lokal

```bash
pnpm install
pnpm dev
```

Variabel opsional:

- `PORTFOLIO_CONTENT_URL`: alamat situs Quartz portfolio.
- `WIKI_URL`: alamat situs Quartz untuk blog.
- `GITHUB_APP_CLIENT_ID` dan `GITHUB_APP_CLIENT_SECRET`: login halaman admin.

Supaya login admin jalan di lokal:

1. Di pengaturan GitHub App, tambahkan callback URL kedua, `http://localhost:3000/admin/callback`. Yang pertama harus tetap alamat produksi.
2. Buat client secret baru khusus lokal, lalu isi kedua variabel di atas dalam `.env.local` (tidak ikut ter-commit) dan jalankan ulang `pnpm dev`.
3. Buka lewat `http://localhost:3000`, bukan `127.0.0.1` atau alamat IP.

Simpan dari admin lokal tetap membuat commit sungguhan di `main`.

`src/data/portfolio.snapshot.json` dipakai hanya bila `portfolio.json` belum pernah terbit. Perbarui dengan `pnpm content:snapshot`.

# License

Licensed under the [MIT license](https://github.com/dillionverma/portfolio/blob/main/LICENSE.md).
