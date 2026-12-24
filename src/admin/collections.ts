/**
 * The forms of the admin pages. Field names are the note properties that
 * `portfolio-content/scripts/build-json.mjs` reads. Safe to import on the client.
 */
export interface Field {
  name: string;
  label: string;
  type: "text" | "list" | "url" | "image";
  required?: boolean;
  hint?: string;
  placeholder?: string;
}

export interface Collection {
  label: string;
  /** One item, for headings and buttons. */
  singular: string;
  /** The `type` property of its notes. */
  type: string;
  folder: string;
  fields: Field[];
  /** Property shown under the title in the list. */
  subtitle: string;
  body: { label: string; hint?: string };
}

const WEB_BODY_HINT =
  "Web hanya menampilkan teks sebelum heading pertama (#). Bagian setelahnya hanya muncul di halaman Quartz.";

const PERIOD: Field[] = [
  { name: "start", label: "Mulai", type: "text", required: true, placeholder: "Aug 2025" },
  {
    name: "end",
    label: "Selesai",
    type: "text",
    placeholder: "Now",
    hint: "Kosongkan bila masih berjalan.",
  },
];

export const COLLECTIONS: Record<string, Collection> = {
  work: {
    label: "Pekerjaan",
    singular: "pekerjaan",
    type: "work",
    folder: "Work",
    subtitle: "role",
    fields: [
      { name: "title", label: "Perusahaan", type: "text", required: true },
      { name: "role", label: "Posisi", type: "text", required: true },
      { name: "location", label: "Lokasi", type: "text" },
      ...PERIOD,
      { name: "website", label: "Situs perusahaan", type: "url" },
      { name: "logo", label: "Logo", type: "image" },
    ],
    body: { label: "Deskripsi", hint: WEB_BODY_HINT },
  },
  education: {
    label: "Pendidikan",
    singular: "pendidikan",
    type: "education",
    folder: "Education",
    subtitle: "degree",
    fields: [
      { name: "title", label: "Sekolah atau kampus", type: "text", required: true },
      { name: "degree", label: "Jurusan atau gelar", type: "text", required: true },
      ...PERIOD,
      { name: "website", label: "Situs", type: "url" },
      { name: "logo", label: "Logo", type: "image" },
    ],
    body: { label: "Catatan", hint: "Hanya muncul di halaman Quartz." },
  },
  projects: {
    label: "Proyek",
    singular: "proyek",
    type: "project",
    folder: "Projects",
    subtitle: "dates",
    fields: [
      { name: "title", label: "Nama proyek", type: "text", required: true },
      { name: "dates", label: "Periode", type: "text", placeholder: "Jan 2026 - Present" },
      { name: "technologies", label: "Teknologi", type: "list", hint: "Pisahkan dengan koma." },
      { name: "website", label: "Situs proyek", type: "url" },
      { name: "source", label: "Kode sumber", type: "url" },
      { name: "image", label: "Gambar", type: "image" },
      { name: "video", label: "Video", type: "url", hint: "Alamat file .mp4." },
      { name: "poster", label: "Gambar sampul video", type: "image" },
    ],
    body: { label: "Deskripsi", hint: `Boleh memakai Markdown. ${WEB_BODY_HINT}` },
  },
  certifications: {
    label: "Sertifikat",
    singular: "sertifikat",
    type: "certification",
    folder: "Certifications",
    subtitle: "dates",
    fields: [
      { name: "title", label: "Nama sertifikat", type: "text", required: true },
      {
        name: "dates",
        label: "Masa berlaku",
        type: "text",
        placeholder: "Issued Jan 2025 - Expires Jan 2028",
      },
      { name: "location", label: "Lokasi", type: "text" },
      { name: "certificate", label: "Tautan sertifikat", type: "url" },
      { name: "image", label: "Logo penerbit", type: "image" },
    ],
    body: { label: "Deskripsi", hint: WEB_BODY_HINT },
  },
};

/** The key comes from the address bar, so inherited names such as "constructor" must not match. */
export function findCollection(key: string): Collection | undefined {
  return Object.hasOwn(COLLECTIONS, key) ? COLLECTIONS[key] : undefined;
}

export const PROFILE_PATH = "Profile.md";
export const PROFILE_FIELDS: Field[] = [
  { name: "title", label: "Nama", type: "text", required: true },
  { name: "initials", label: "Inisial", type: "text", required: true },
  { name: "description", label: "Tagline", type: "text", required: true },
  { name: "url", label: "Alamat web", type: "url", required: true },
  { name: "location", label: "Lokasi", type: "text" },
  { name: "locationLink", label: "Tautan lokasi", type: "url" },
  { name: "avatar", label: "Foto profil", type: "image" },
  { name: "skills", label: "Skill", type: "list", hint: "Pisahkan dengan koma." },
  { name: "github", label: "GitHub", type: "url" },
  { name: "linkedin", label: "LinkedIn", type: "url" },
];
export const PROFILE_BODY = { label: "About", hint: WEB_BODY_HINT };

export const GALLERY_PATH = "Gallery.md";

/** Total size of the images in one save, below the server's 4 MB request limit. */
export const MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;

/** Values as the forms hold them. Lists are comma-separated. */
export type FormValues = Record<string, string>;

/** An image of the vault: its path, and an address that also works before publishing. */
export interface VaultImage {
  path: string;
  url: string;
}

export interface Photo {
  /** Vault path, or "" for a new photo sent along as a file. */
  src: string;
  ratio: string;
  alt: string;
}

/** Page for a CSRF token that was changed or removed. */
export const CSRF_ERROR_PATH = "/admin/csrf-error";

/** Sent along with every save. */
export interface Proof {
  /** Token read from the button that was pressed. */
  csrf: string;
  /** Value of the honeypot field, which people never see and only bots fill in. */
  trap: string;
}

/** `next` is the page to open after saving, `message` tells what happened. */
export type ActionResult =
  | { next: string; message?: string; error?: undefined }
  | {
      error: string;
      fields?: Record<string, string>;
      /** Replaces an expired token, so that the open form can be sent again. */
      csrf?: string;
    };
