# Portfolio

Web portfolio dan blog dengan Next.js 14, shadcn/ui, dan Magic UI. Berawal dari template [dillionverma/portfolio](https://github.com/dillionverma/portfolio).

# Sumber konten

| Konten | Sumber | Cara mengubah |
| --- | --- | --- |
| Portfolio | Vault Obsidian di [`portfolio-content/content`](./portfolio-content) | Edit catatan lalu push ke `main`. GitHub Actions menerbitkan halaman Quartz dan `portfolio.json`. |
| Blog | Situs Quartz [programming-wiki-site](https://arief-github.github.io/programming-wiki-site/) | Terbitkan catatan di wiki. Tidak ada yang perlu diubah di repo ini. |
| Artikel lama | `content/*.mdx` | Tersembunyi otomatis setelah catatan berjudul sama terbit di wiki. |

Web memeriksa konten baru paling sering setiap 10 menit (ISR), jadi hosting harus menjalankan server Next.js, misalnya Vercel. Static export tidak didukung.

# Menjalankan di lokal

```bash
pnpm install
pnpm dev
```

Variabel opsional:

- `PORTFOLIO_CONTENT_URL`: alamat situs Quartz portfolio.
- `WIKI_URL`: alamat situs Quartz untuk blog.

`src/data/portfolio.snapshot.json` dipakai hanya bila `portfolio.json` belum pernah terbit. Perbarui dengan `pnpm content:snapshot`.

# License

Licensed under the [MIT license](https://github.com/dillionverma/portfolio/blob/main/LICENSE.md).
