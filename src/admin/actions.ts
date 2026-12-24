"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  CSRF_ERROR_PATH,
  GALLERY_PATH,
  PROFILE_FIELDS,
  PROFILE_PATH,
  findCollection,
  type ActionResult,
  type Collection,
  type Field,
  type Photo,
  type Proof,
} from "./collections";
import { REPO } from "./config";
import { commit, countRecentCommits, GitHubError, readHead, type Change, type VaultTree } from "./github";
import { readUpload } from "./images";
import { noteFileName, replaceGallery, stringifyNote, type Note } from "./notes";
import { checkCsrfToken, csrfToken, endSession, getSession } from "./session";
import { IMAGE_PATTERN, inCollection, readCollection, readNote, titleOf } from "./vault";

/*
 * Every export here is a public endpoint. Each one goes through `save`, which
 * checks the session, the CSRF token and the honeypot before anything else.
 */

const MAX_TEXT = 500;
const MAX_BODY = 20_000;

/**
 * Limit on saves, for a stolen session or a script gone wrong. The commits
 * themselves are counted: the site runs as many short-lived instances, so a
 * counter in memory would start again at zero all the time.
 */
const MAX_SAVES = 20;
const SAVE_WINDOW_MINUTES = 10;
const CHANGED_ELSEWHERE =
  "Catatan ini sudah berubah di tempat lain, misalnya di Obsidian. Salin isian Anda, muat ulang halaman, lalu coba lagi.";

/** A problem the user can solve. Its message is shown in the form. */
class Invalid extends Error {
  constructor(
    message: string,
    readonly fields?: Record<string, string>
  ) {
    super(message);
  }
}

interface Work {
  message: string;
  changes: Change[];
}

/** Runs one change against the current vault and commits it. The client then opens `next`. */
async function save(
  proof: Proof,
  next: string,
  work: (token: string, vault: VaultTree) => Promise<Work>
): Promise<ActionResult> {
  const session = getSession();
  if (!session) {
    return { error: "Sesi Anda habis. Login lagi di tab baru, lalu simpan ulang di sini." };
  }

  const csrf = checkCsrfToken(session, proof?.csrf);
  if (csrf === "invalid") return { next: CSRF_ERROR_PATH };
  if (csrf === "expired") {
    return {
      error: "Halaman ini sudah lama terbuka, jadi token keamanannya diperbarui. Isian Anda masih ada, tekan tombolnya sekali lagi.",
      csrf: csrfToken(session),
    };
  }
  if (proof.trap) {
    return {
      error: "Isian tersembunyi ikut terisi, biasanya oleh pengisi otomatis browser. Muat ulang halaman, lalu coba lagi.",
    };
  }

  let saved = false;
  try {
    const since = new Date(Date.now() - SAVE_WINDOW_MINUTES * 60_000);
    const [vault, recentSaves] = await Promise.all([
      readHead(session.token),
      countRecentCommits(session.token, since, MAX_SAVES),
    ]);
    if (recentSaves >= MAX_SAVES) {
      throw new Invalid(
        `Sudah ada ${MAX_SAVES} perubahan dalam ${SAVE_WINDOW_MINUTES} menit terakhir. Tunggu beberapa menit, lalu simpan lagi.`
      );
    }
    const { message, changes } = await work(session.token, vault);
    if (changes.length > 0) {
      await commit(session.token, vault, message, changes);
      saved = true;
    }
  } catch (error) {
    if (error instanceof Invalid) return { error: error.message, fields: error.fields };
    console.error(error);
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return {
        error:
          "GitHub tidak menjawab tepat waktu. Mungkin perubahan sudah tersimpan, jadi periksa dulu di tab baru sebelum menyimpan ulang.",
      };
    }
    if (!(error instanceof GitHubError)) return { error: "Gagal menyimpan. Coba lagi." };
    switch (error.status) {
      case 401:
        return { error: "Login GitHub sudah tidak berlaku. Login lagi di tab baru, lalu simpan ulang." };
      case 403:
      case 404:
        return {
          error: `GitHub menolak perubahan. Pastikan aplikasi GitHub sudah dipasang di repo ${REPO} dengan izin Contents: Read and write.`,
        };
      case 409:
      case 422:
        return { error: "Ada perubahan lain yang masuk bersamaan. Coba simpan lagi." };
      default:
        return { error: "GitHub sedang bermasalah. Coba lagi sebentar lagi." };
    }
  }

  // Makes the browser drop the admin pages it remembers. The tag is on nothing:
  // `revalidatePath` would also throw away the texts that `readText` keeps.
  revalidateTag("admin-pages");
  return {
    next,
    message: saved
      ? "Tersimpan. Perubahan tampil di web dalam 1 sampai 2 menit."
      : "Tidak ada yang berubah, jadi tidak ada yang disimpan.",
  };
}

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function isWebUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Checks the form and returns note properties, the body and new images. */
async function readForm(form: FormData, fields: Field[], vault: VaultTree, current?: Note) {
  const errors: Record<string, string> = {};
  const data: Record<string, unknown> = {};
  const uploads: Change[] = [];

  for (const field of fields) {
    let value = text(form, field.name).replace(/\s+/g, " ");

    if (field.type === "image") {
      const file = form.get(`${field.name}__file`);
      if (file instanceof File && file.size > 0) {
        const upload = await readUpload(file, text(form, "title") || field.name);
        if (!upload) {
          errors[field.name] = "Gunakan gambar JPG, PNG, atau WebP.";
          continue;
        }
        uploads.push(upload);
        value = upload.path;
      } else if (
        value &&
        value !== current?.data[field.name] &&
        !(IMAGE_PATTERN.test(value) && vault.files.has(value))
      ) {
        errors[field.name] = "Gambar ini tidak ada di vault.";
      }
    }

    if (field.required && !value) errors[field.name] = "Wajib diisi.";
    else if (value.length > MAX_TEXT) errors[field.name] = `Maksimal ${MAX_TEXT} karakter.`;
    else if (
      field.type === "url" &&
      value &&
      value !== current?.data[field.name] &&
      !isWebUrl(value)
    ) {
      errors[field.name] = "Tulis alamat lengkap, diawali https://";
    }

    data[field.name] =
      field.type === "list"
        ? Array.from(new Set(value.split(",").map((item) => item.trim()).filter(Boolean)))
        : value;
  }

  const body = text(form, "body").replace(/\r\n?/g, "\n");
  if (body.length > MAX_BODY) errors.body = `Maksimal ${MAX_BODY} karakter.`;

  if (Object.keys(errors).length > 0) {
    throw new Invalid("Beberapa isian perlu diperbaiki.", errors);
  }
  return { data, body, uploads };
}

/** Updated properties. An empty one that the note never had is left out. */
function mergeData(note: Note, data: Record<string, unknown>) {
  const added = Object.entries(data).filter(
    ([key, value]) => key in note.data || (Array.isArray(value) ? value.length > 0 : value !== "")
  );
  return { ...note.data, ...Object.fromEntries(added) };
}

/** A change to an existing note, or nothing when its content stays the same. */
function rewrite(note: Note, data: Record<string, unknown>, body = note.body): Change[] {
  const content = stringifyNote(data, body);
  return content === stringifyNote(note.data, note.body) ? [] : [{ path: note.path, content }];
}

/** Numbers the notes from `first` in the given order. */
function renumber(notes: Note[], first = 1): Change[] {
  return notes.flatMap((note, index) => rewrite(note, { ...note.data, order: first + index }));
}

function collectionOf(key: string): Collection {
  const collection = findCollection(key);
  if (!collection) throw new Invalid("Jenis konten tidak dikenal.");
  return collection;
}

/** A note of the collection, as long as it is still the version the form was opened with. */
async function collectionNote(
  token: string,
  vault: VaultTree,
  collection: Collection,
  path: string,
  sha: string
) {
  if (!inCollection(collection, path)) throw new Invalid("Catatan tidak dikenal.");
  const note = await currentNote(token, vault, path, sha);
  // For example index.md, the page of the folder itself.
  if (note.data.type !== collection.type) throw new Invalid("Catatan tidak dikenal.");
  return note;
}

async function currentNote(token: string, vault: VaultTree, path: string, sha: string) {
  const note = await readNote(token, vault, path);
  if (!note || note.sha !== sha) throw new Invalid(CHANGED_ELSEWHERE);
  return note;
}

export async function createNote(proof: Proof, key: string, form: FormData): Promise<ActionResult> {
  return save(proof, `/admin/${key}`, async (token, vault) => {
    const collection = collectionOf(key);
    const { data, body, uploads } = await readForm(form, collection.fields, vault);

    const name = noteFileName(String(data.title));
    if (!name) throw new Invalid("Beberapa isian perlu diperbaiki.", { title: "Pakai huruf atau angka." });
    const path = `${collection.folder}/${name}.md`;
    // Windows and macOS treat names that differ only in case as the same file.
    const taken = Array.from(vault.files.keys()).some(
      (file) => file.toLowerCase() === path.toLowerCase()
    );
    if (taken) {
      throw new Invalid("Beberapa isian perlu diperbaiki.", {
        title: "Sudah ada catatan dengan nama ini. Beri pembeda, misalnya tahun.",
      });
    }

    const { notes } = await readCollection(token, vault, collection);
    const { title, ...rest } = data;
    const properties = {
      type: collection.type,
      title,
      order: 1,
      ...rest,
      publish: form.get("publish") === "on",
    };
    return {
      message: `content: tambah ${collection.singular} ${name}`,
      changes: [{ path, content: stringifyNote(properties, body) }, ...uploads, ...renumber(notes, 2)],
    };
  });
}

export async function updateNote(
  proof: Proof,
  key: string,
  path: string,
  sha: string,
  form: FormData
): Promise<ActionResult> {
  return save(proof, `/admin/${key}`, async (token, vault) => {
    const collection = collectionOf(key);
    const note = await collectionNote(token, vault, collection, path, sha);
    const { data, body, uploads } = await readForm(form, collection.fields, vault, note);
    return {
      message: `content: ubah ${collection.singular} ${titleOf(note)}`,
      changes: [
        ...rewrite(note, { ...mergeData(note, data), publish: form.get("publish") === "on" }, body),
        ...uploads,
      ],
    };
  });
}

export async function deleteNote(
  proof: Proof,
  key: string,
  path: string,
  sha: string
): Promise<ActionResult> {
  return save(proof, `/admin/${key}`, async (token, vault) => {
    const collection = collectionOf(key);
    const note = await collectionNote(token, vault, collection, path, sha);
    return {
      message: `content: hapus ${collection.singular} ${titleOf(note)}`,
      changes: [{ path, content: null }],
    };
  });
}

export async function reorderNotes(
  proof: Proof,
  key: string,
  paths: string[]
): Promise<ActionResult> {
  return save(proof, `/admin/${key}`, async (token, vault) => {
    const collection = collectionOf(key);
    const { notes } = await readCollection(token, vault, collection);
    const byPath = new Map(notes.map((note) => [note.path, note]));
    const ordered = Array.from(new Set(paths)).flatMap((path) => byPath.get(path) ?? []);
    if (ordered.length !== notes.length || paths.length !== notes.length) {
      throw new Invalid("Daftar ini sudah berubah di tempat lain. Muat ulang halaman, lalu coba lagi.");
    }
    return { message: `content: ubah urutan ${collection.singular}`, changes: renumber(ordered) };
  });
}

export async function updateProfile(proof: Proof, sha: string, form: FormData): Promise<ActionResult> {
  return save(proof, "/admin", async (token, vault) => {
    const note = await currentNote(token, vault, PROFILE_PATH, sha);
    const { data, body, uploads } = await readForm(form, PROFILE_FIELDS, vault, note);
    return {
      message: "content: ubah profil",
      changes: [...rewrite(note, mergeData(note, data), body), ...uploads],
    };
  });
}

/** `photos` is JSON. A photo with an empty `src` has its image in `file-<index>`. */
export async function updateGallery(
  proof: Proof,
  sha: string,
  form: FormData
): Promise<ActionResult> {
  return save(proof, "/admin", async (token, vault) => {
    const note = await currentNote(token, vault, GALLERY_PATH, sha);
    const uploads: Change[] = [];
    const photos: Photo[] = [];
    const errors: Record<string, string> = {};

    let rows: Photo[];
    try {
      rows = JSON.parse(text(form, "photos"));
    } catch {
      throw new Invalid("Data galeri tidak terbaca. Muat ulang halaman, lalu coba lagi.");
    }
    if (!Array.isArray(rows)) throw new Invalid("Data galeri tidak terbaca.");
    for (const [index, row] of Array.from(rows.entries())) {
      // A "|" would end the table cell early.
      const alt = String(row?.alt ?? "").replace(/[|\s]+/g, " ").trim();
      const ratio = String(row?.ratio ?? "");
      let src = String(row?.src ?? "");

      const file = form.get(`file-${index}`);
      if (!src && file instanceof File) {
        const upload = await readUpload(file, alt || "foto");
        if (upload) {
          uploads.push(upload);
          src = upload.path;
        }
      }
      const known = uploads.some(({ path }) => path === src) || vault.files.has(src);
      if (!IMAGE_PATTERN.test(src) || !known || /[|\]]/.test(src)) {
        errors[index] = "Gambar tidak terbaca. Gunakan JPG, PNG, atau WebP.";
      } else if (photos.some((photo) => photo.src === src)) {
        errors[index] = "Foto ini sudah ada di galeri.";
      } else if (!alt || alt.length > MAX_TEXT) {
        errors[index] = "Isi deskripsi foto dengan singkat.";
      } else if (!/^[1-9]\d{0,4}\/[1-9]\d{0,4}$/.test(ratio)) {
        errors[index] = "Rasio tidak valid.";
      }
      photos.push({ src, ratio, alt });
    }
    if (Object.keys(errors).length > 0) {
      throw new Invalid("Beberapa foto perlu diperbaiki.", errors);
    }

    return {
      message: "content: ubah galeri",
      changes: [...rewrite(note, note.data, replaceGallery(note.body, photos)), ...uploads],
    };
  });
}

export async function logout(form: FormData) {
  const session = getSession();
  // Otherwise another site could sign the user out. An old token of ours is fine here.
  if (session && checkCsrfToken(session, form.get("csrf")) === "invalid") redirect(CSRF_ERROR_PATH);
  endSession();
  redirect("/admin/login");
}
