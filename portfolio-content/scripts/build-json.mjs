// Membaca vault di content/ dan menulis portfolio.json untuk web portfolio.
// Pakai: node scripts/build-json.mjs <file-output>
//
// Build digagalkan bila ada property wajib yang kosong atau file gambar yang
// tidak ada, supaya konten rusak tidak pernah terbit.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const CONTENT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const output = process.argv[2] ?? "portfolio.json";
const errors = [];

function readNotes(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      return { file: path.relative(CONTENT, file), data, body: content };
    })
    // Aturan yang sama dengan filter ExplicitPublish di Quartz.
    .filter(({ data }) => data.publish === true || data.publish === "true");
}

/** Pembaca property sebuah catatan yang mencatat kesalahan beserta nama filenya. */
function reader({ file, data, body }) {
  const text = (key) => {
    const value = data[key];
    if (value === undefined || value === null) return "";
    // YAML mengubah tanggal seperti 2024-01-15 menjadi Date.
    return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).trim();
  };
  return {
    text,
    required(key) {
      const value = text(key);
      if (!value) errors.push(`${file}: property "${key}" wajib diisi`);
      return value;
    },
    title: text("title") || path.basename(file, ".md"),
    list: (key) => (Array.isArray(data[key]) ? data[key].map(String) : []),
    asset: (key) => asset(file, text(key)),
    // Hanya paragraf sebelum heading pertama yang tampil di web. Bagian
    // setelahnya boleh dipakai untuk catatan panjang di halaman Quartz.
    description: body.split(/^#{1,6} /m)[0].trim(),
  };
}

/** Path gambar di vault menjadi path hasil build Quartz (lihat slugifyFilePath). */
function asset(file, value) {
  if (!value || /^https?:/.test(value)) return value;
  if (!value.startsWith("assets/") || !fs.existsSync(path.join(CONTENT, value))) {
    errors.push(`${file}: gambar "${value}" tidak ditemukan di content/assets`);
  }
  const slug = value
    .replace(/\s/g, "-")
    .replace(/&/g, "-and-")
    .replace(/%/g, "-percent")
    .replace(/[?#]/g, "");
  return slug.slice("assets".length);
}

const notes = readNotes(CONTENT);

function collect(type, map) {
  return notes
    .filter(({ data }) => data.type === type)
    .sort(
      (a, b) =>
        Number(a.data.order ?? Infinity) - Number(b.data.order ?? Infinity) ||
        a.file.localeCompare(b.file)
    )
    .map((note) => map(reader(note), note));
}

function single(type, map) {
  const found = collect(type, map);
  if (found.length !== 1) {
    errors.push(`Harus ada tepat satu catatan dengan type "${type}", ditemukan ${found.length}`);
  }
  return found[0];
}

const portfolio = {
  version: 1,
  profile: single("profile", (n) => ({
    name: n.title,
    initials: n.required("initials"),
    url: n.required("url"),
    location: n.text("location"),
    locationLink: n.text("locationLink"),
    description: n.required("description"),
    summary: n.description,
    avatar: n.asset("avatar"),
    skills: n.list("skills"),
    social: { github: n.text("github"), linkedin: n.text("linkedin") },
  })),
  work: collect("work", (n) => ({
    company: n.title,
    role: n.required("role"),
    location: n.text("location"),
    start: n.required("start"),
    end: n.text("end"),
    website: n.text("website"),
    logo: n.asset("logo"),
    description: n.description,
  })),
  education: collect("education", (n) => ({
    school: n.title,
    degree: n.required("degree"),
    start: n.required("start"),
    end: n.text("end"),
    website: n.text("website"),
    logo: n.asset("logo"),
  })),
  projects: collect("project", (n) => ({
    title: n.title,
    dates: n.text("dates"),
    description: n.description,
    technologies: n.list("technologies"),
    website: n.text("website"),
    source: n.text("source"),
    image: n.asset("image"),
    video: n.asset("video"),
    poster: n.asset("poster"),
  })),
  certifications: collect("certification", (n) => ({
    title: n.title,
    dates: n.text("dates"),
    location: n.text("location"),
    description: n.description,
    image: n.asset("image"),
    certificate: n.text("certificate"),
  })),
  gallery: single("gallery", (_n, { file, body }) =>
    body
      .split("\n")
      .map((line) => line.match(/^\|\s*!\[\[([^\]|]+)\]\]\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|/))
      .filter(Boolean)
      .map(([, src, ratio, alt]) => {
        if (!/^\d+\/\d+$/.test(ratio)) errors.push(`${file}: rasio "${ratio}" untuk ${src} tidak valid`);
        return { src: asset(file, src), ratio, alt };
      })
  ),
};

if (errors.length > 0) {
  console.error(`portfolio.json tidak dibuat:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
fs.writeFileSync(output, JSON.stringify(portfolio, null, 2) + "\n");
console.log(
  `${output}: ${portfolio.work.length} work, ${portfolio.projects.length} projects, ` +
    `${portfolio.certifications.length} certifications, ${portfolio.gallery.length} foto`
);
