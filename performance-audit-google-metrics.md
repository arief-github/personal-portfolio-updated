# Performance Audit Report (Google Metrics)

Tanggal audit: 2026-07-28  
Scope: seluruh project (production runtime + dev/build time), tanpa menjalankan aplikasi

## Report

### Ringkasan eksekutif

Project ini secara struktur sudah cukup baik untuk SEO dan static content, tetapi ada beberapa sumber bottleneck yang berisiko langsung ke metrik Google, terutama LCP dan INP:

1. Payload image besar pada area above-the-fold dan grid konten visual.
2. Banyak animasi client-side berbasis framer-motion yang dirender berulang.
3. Parsing markdown di card proyek pada client menggunakan react-markdown.
4. Pipeline blog membaca dan memproses file MDX berulang dari filesystem.
5. Data statis besar (resume + gallery + certifications) dipusatkan ke satu objek impor global.

Catatan pengukuran:

- Audit ini adalah static architecture review (tanpa lab run Lighthouse/WebPageTest, tanpa field data CrUX).
- Temuan di bawah adalah performance risks yang sangat mungkin berdampak ke metric target Anda.

### Baseline target Google metrics

- LCP: < 2.5s
- INP: < 200ms
- CLS: < 0.1
- TTFB: < 800ms

### Temuan utama dan dampak ke metric

#### 1) Risiko tinggi pada LCP dan transfer size (gambar besar)

- Total aset di folder public sekitar 5.59 MB.
- Beberapa file gambar terbesar:
  - public/showcase/mango.png ~1.76 MB
  - public/showcase/daytona.png ~0.59 MB
  - public/masonry/me-9.jpg ~0.32 MB
  - public/masonry/me-11.jpg ~0.30 MB

Dampak:

- LCP berisiko melewati 2.5s di koneksi mobile menengah/lambat.
- TTFB dapat terlihat lebih buruk secara user-perceived karena transfer awal berat meskipun server render cepat.

#### 2) Risiko INP dari animasi client-side yang padat

Ada banyak komponen interaktif berbasis framer-motion:

- src/components/magicui/blur-fade.tsx
- src/components/magicui/blur-fade-text.tsx
- src/components/magicui/dock.tsx
- src/components/resume-card.tsx

Pola yang menambah biaya main-thread:

- AnimatePresence dipakai luas untuk banyak elemen list.
- useInView + observer pada banyak card/section.
- Dock melakukan transform/spring animation berdasarkan pergerakan mouse.

Dampak:

- INP bisa naik saat halaman punya banyak node visible + animasi aktif bersamaan.

#### 3) Risiko CPU render di client: react-markdown di tiap ProjectCard

Project card merender description lewat react-markdown meski kontennya mostly plain text ringkas.

Dampak:

- Menambah JS parse/execute dan render cost pada halaman home.
- Mempengaruhi FCP/INP (khususnya perangkat low-end).

#### 4) Risiko build-time dan request-time blog pipeline

Di src/data/blog.ts:

- fs.readdirSync + fs.readFileSync dipakai untuk tiap post.
- getAllPosts memanggil getPost (yang menjalankan markdownToHTML) untuk semua post.
- Di blog detail, generateStaticParams dan generateMetadata juga memicu pembacaan data.

Dampak:

- Build time naik seiring jumlah post.
- TTFB/response time pada mode non-static penuh berisiko meningkat jika cache strategy tidak ketat.

#### 5) Risiko arsitektur data monolitik untuk seluruh halaman utama

src/data/resume.tsx menampung data sangat besar (work, projects, certifications, gallery) dalam satu object DATA yang diimpor lintas halaman.

Dampak:

- Menurunkan locality dan memperbesar blast radius perubahan kecil.
- Potensi pembengkakan payload serialisasi untuk area yang seharusnya tidak perlu semua data sekaligus.

#### 6) Indikasi masalah coding pattern yang bisa memicu overhead

Di src/app/page.tsx ada penggunaan useMemo pada file tanpa directive use client.

Dampak:

- Risiko inkonsistensi RSC/client boundary.
- Berpotensi memicu refactor mahal atau fallback arsitektur yang kurang optimal jika tidak dirapikan lebih dini.

### Ringkasan terhadap target metrik

- LCP: High risk (utama dari gambar besar + banyak media visual).
- INP: Medium-High risk (animasi dan interaksi banyak komponen client).
- CLS: Medium risk (belum terlihat issue fatal, tetapi perlu pastikan dimensi media konsisten pada seluruh viewport).
- TTFB: Low-Medium risk pada halaman static; Medium risk saat konten/blog scale up tanpa cache precompute yang baik.

### Dev/build-time assessment

Faktor yang memperlambat iterasi development dan build:

1. Stack markdown pipeline cukup berat (unified + remark + rehype + shiki/pretty-code).
2. Pembacaan file MDX sinkron dan berulang.
3. Dependency footprint cukup besar untuk UI interaktif dan markdown rendering.
4. Data tunggal besar di resume.tsx meningkatkan frekuensi invalidasi module saat edit konten.

## Code yang membuat slow

### A. Hooks memoization di halaman utama yang tidak memberi leverage nyata

File: src/app/page.tsx

```tsx
import { useMemo } from "react";

const projects = useMemo(() => DATA.projects, []);
const work = useMemo(() => DATA.work, []);
const education = useMemo(() => DATA.education, []);
const skills = useMemo(() => DATA.skills, []);
const certifications = useMemo(() => DATA.certifications, []);
```

Kenapa lambat/tidak efektif:

- Menambah kompleksitas render path tanpa benefit berarti untuk data statis.
- Berisiko boundary mismatch pada App Router (RSC vs client hooks).

### B. Animasi banyak elemen dengan AnimatePresence + useInView

File: src/components/magicui/blur-fade.tsx

```tsx
const inViewResult = useInView(ref, {
  once: true,
  margin: inViewMargin,
});

<AnimatePresence>
  <motion.div
    initial="hidden"
    animate={isInView ? "visible" : "hidden"}
    transition={{ delay: 0.04 + delay, duration, ease: "easeOut" }}
  >
    {children}
  </motion.div>
</AnimatePresence>;
```

Kenapa lambat:

- Banyak observer + animation mount/transition bila dipakai di banyak list item.

### C. Dock animation berbasis pergerakan mouse per frame

File: src/components/magicui/dock.tsx

```tsx
onMouseMove={(e) => mousex.set(e.pageX)}
...
const widthSync = useTransform(distanceCalc, [-distance, 0, distance], [40, magnification, 40]);
const width = useSpring(widthSync as MotionValue<number>, {
  mass: 0.1,
  stiffness: 150,
  damping: 12,
});
```

Kenapa lambat:

- Realtime pointer-driven animation meningkatkan kerja main thread.

### D. Markdown parser di setiap kartu proyek

File: src/components/project-card.tsx

```tsx
import Markdown from "react-markdown";

<Markdown className="prose ...">{description}</Markdown>;
```

Kenapa lambat:

- Overhead parser markdown di sisi client untuk teks deskripsi pendek.

### E. Video autoplay pada card

File: src/components/project-card.tsx

```tsx
<video
  src={video}
  autoPlay
  loop
  muted
  playsInline
  className="pointer-events-none ..."
/>
```

Kenapa lambat:

- Decode dan compositing video meningkatkan CPU/GPU cost meskipun dilazy-load.

### F. File-based blog parsing sinkron + berulang

File: src/data/blog.ts

```ts
function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

const source = fs.readFileSync(filePath, "utf-8");

const p = await unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypePrettyCode, { theme: { light: "min-light", dark: "min-dark" } })
  .use(rehypeStringify)
  .process(markdown);
```

Kenapa lambat:

- Parsing+highlighting markdown mahal dan dipanggil di beberapa jalur data.

### G. Random suggestion non-deterministic per render

File: src/app/blog/components/SuggestedReads.tsx

```tsx
const shuffled = [...filteredPosts].sort(() => 0.5 - Math.random());
const suggestions = shuffled.slice(0, 3);
```

Kenapa lambat/tidak stabil:

- Sorting random bukan bottleneck terbesar, tetapi membuat output tidak deterministik (sulit cache/trace), serta work tambahan tiap render.

## Improvement suggestion

### Prioritas 1 (impact tinggi, effort rendah-menengah)

1. Optimasi gambar kritikal dan payload media.

- Konversi aset besar ke WebP/AVIF.
- Resize aset showcase agar sesuai tampilan nyata (hindari over-resolution).
- Tetapkan sizes pada komponen next/image dengan fill/responsive.
- Tetapkan priority hanya untuk elemen LCP utama; sisanya lazy.

2. Kurangi JS client di halaman utama.

- Hapus useMemo yang tidak perlu untuk data statis.
- Tetapkan section non-interaktif tetap server-rendered murni.
- Pertimbangkan dynamic import untuk blok berat yang di bawah fold.

3. Turunkan biaya animasi.

- Batasi BlurFade hanya pada hero + heading penting (bukan seluruh item list).
- Matikan/meminimalkan animation complexity di mobile.
- Gunakan prefers-reduced-motion sebagai fallback default untuk device low-end.

### Prioritas 2 (impact tinggi, effort menengah)

4. Refactor project card description.

- Jika description hanya plain text, ganti react-markdown dengan rendering teks biasa.
- Jika markdown tetap dibutuhkan, pre-render markdown ke HTML saat build (server), bukan parse di client.

5. Stabilkan arsitektur blog parsing.

- Buat metadata index precomputed saat build (satu kali parse frontmatter).
- Pisahkan fungsi metadata-only dan content-to-html agar tidak parse full konten di jalur list.
- Terapkan caching hasil parsing per slug.

6. Kurangi biaya video.

- Ganti autoplay video dengan poster image + user-trigger play.
- Batasi autoplay hanya untuk viewport besar dan koneksi memadai.

### Prioritas 3 (impact menengah, effort menengah)

7. Pecah data monolitik DATA menjadi modul berdasarkan seam domain.

- Pisah menjadi data/profile.ts, data/work.ts, data/projects.ts, data/certifications.ts, data/gallery.ts.
- Tujuan: meningkatkan locality, mengurangi invalidation scope, dan mempermudah selective loading.

8. Rapikan dependency footprint.

- Audit dependency yang tidak dipakai (contoh: package motion terpasang tetapi belum terlihat dipakai).
- Kurangi library runtime berat yang tidak esensial untuk first view.

### Rencana validasi setelah implementasi (disarankan)

1. Jalankan Lighthouse (mobile, throttling default) untuk homepage dan blog.
2. Bandingkan Web Vitals sebelum/sesudah: LCP, INP, CLS, TBT.
3. Bandingkan build time: next build duration dan output chunk size.
4. Monitor field metrics di Search Console/Core Web Vitals setelah deploy.

### Target hasil realistis setelah optimasi

Jika prioritas 1 dan 2 diterapkan dengan baik:

- LCP: potensi turun 20-45% pada mobile.
- INP: potensi turun 15-35% pada halaman dengan banyak animasi.
- Bundle client critical path: potensi turun signifikan (tergantung seberapa jauh markdown/animasi dipangkas).
- Build-time blog: lebih stabil saat jumlah post bertambah.
