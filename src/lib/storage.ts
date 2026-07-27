import { promises as fs } from "fs";
import path from "path";

/**
 * Filesystem layer with strict privacy separation:
 *  - private/   → original photos + profile records (PII). NEVER served by Next.
 *  - public/profiles/<id>/  → masked avatar + PDF (public-safe, no name/phone).
 *  - public/tmp-uploads/    → briefly exposes the original photo so kie.ai can
 *                             fetch it, then is deleted immediately (see pipeline).
 */

const ROOT = process.cwd();
const PRIVATE_UPLOADS = path.join(ROOT, "private", "uploads");
const PRIVATE_PROFILES = path.join(ROOT, "private", "profiles");
const PUBLIC_PROFILES = path.join(ROOT, "public", "profiles");
const PUBLIC_TMP = path.join(ROOT, "public", "tmp-uploads");

export async function ensureDirs(): Promise<void> {
  await Promise.all([
    fs.mkdir(PRIVATE_UPLOADS, { recursive: true }),
    fs.mkdir(PRIVATE_PROFILES, { recursive: true }),
    fs.mkdir(PUBLIC_PROFILES, { recursive: true }),
    fs.mkdir(PUBLIC_TMP, { recursive: true }),
  ]);
}

/** Persist the original photo for manual KYC. Removes any old photo files for this profile ID first. */
export async function saveOriginalPhoto(
  id: string,
  buffer: Buffer,
  ext: string,
): Promise<string> {
  try {
    const existing = await fs.readdir(PRIVATE_UPLOADS);
    for (const f of existing) {
      if (f.startsWith(`${id}.`)) {
        await fs.rm(path.join(PRIVATE_UPLOADS, f), { force: true }).catch(() => {});
      }
    }
  } catch {
    /* ignore */
  }

  const file = path.join(PRIVATE_UPLOADS, `${id}.${ext}`);
  await fs.writeFile(file, buffer);
  return `private/uploads/${id}.${ext}`;
}

/** Read the stored original photo buffer for a profile id (returns newest file if multiple exist). */
export async function getOriginalPhotoBuffer(
  id: string,
): Promise<{ buffer: Buffer; ext: string } | null> {
  try {
    const files = await fs.readdir(PRIVATE_UPLOADS);
    const matches = files.filter((f) => f.startsWith(`${id}.`));
    if (matches.length === 0) return null;

    let newestFile = matches[0];
    if (matches.length > 1) {
      let maxMtime = 0;
      for (const m of matches) {
        const stat = await fs.stat(path.join(PRIVATE_UPLOADS, m)).catch(() => null);
        if (stat && stat.mtimeMs > maxMtime) {
          maxMtime = stat.mtimeMs;
          newestFile = m;
        }
      }
    }

    const absPath = path.join(PRIVATE_UPLOADS, newestFile);
    const buffer = await fs.readFile(absPath);
    const ext = path.extname(newestFile).slice(1) || "jpg";
    return { buffer, ext };
  } catch {
    return null;
  }
}

/**
 * Briefly publish the original photo so kie.ai can fetch it by URL.
 * MUST be paired with unpublishTemp() as soon as kie has consumed it.
 */
export async function publishTemp(
  id: string,
  buffer: Buffer,
  ext: string,
  publicBaseUrl: string,
): Promise<{ absPath: string; publicUrl: string }> {
  const absPath = path.join(PUBLIC_TMP, `${id}.${ext}`);
  await fs.writeFile(absPath, buffer);

  let publicUrl = `${publicBaseUrl}/tmp-uploads/${id}.${ext}`;
  const mimeType = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;

  // 1. Try Litterbox (litterbox.catbox.moe - fast temporary CDN accessible by kie.ai)
  try {
    const formData = new FormData();
    formData.append("reqtype", "fileupload");
    formData.append("time", "1h");
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
    formData.append("fileToUpload", blob, `${id}.${ext}`);

    const res = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const urlText = (await res.text()).trim();
      if (urlText.startsWith("http")) {
        console.log("[storage] Litterbox temp upload succeeded:", urlText);
        return { absPath, publicUrl: urlText };
      }
    }
  } catch (err) {
    console.warn("[storage] litterbox upload failed, trying fallback:", err);
  }

  // 2. Try Catbox.moe
  try {
    const formData = new FormData();
    formData.append("reqtype", "fileupload");
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
    formData.append("fileToUpload", blob, `${id}.${ext}`);

    const res = await fetch("https://catbox.moe/user/api.php", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const urlText = (await res.text()).trim();
      if (urlText.startsWith("http")) {
        return { absPath, publicUrl: urlText };
      }
    }
  } catch (err) {
    console.warn("[storage] catbox.moe upload failed, fallback to local publicUrl:", err);
  }

  return { absPath, publicUrl };
}

export async function unpublishTemp(absPath: string): Promise<void> {
  await fs.rm(absPath, { force: true }).catch(() => {});
}

/** Save a public-safe profile asset (masked avatar / PDF). Returns its URL path. */
export async function saveProfileAsset(
  id: string,
  name: string,
  buffer: Buffer,
): Promise<{ absPath: string; urlPath: string }> {
  const dir = path.join(PUBLIC_PROFILES, id);
  await fs.mkdir(dir, { recursive: true });

  // Clean up any old avatar files if saving a new avatar asset
  if (name.startsWith("avatar.")) {
    try {
      const existing = await fs.readdir(dir);
      for (const f of existing) {
        if (f.startsWith("avatar.")) {
          await fs.rm(path.join(dir, f), { force: true }).catch(() => {});
        }
      }
    } catch {
      /* ignore */
    }
  }

  const absPath = path.join(dir, name);
  await fs.writeFile(absPath, buffer);
  return { absPath, urlPath: `/profiles/${id}/${name}` };
}

/** Persist the full internal record (contains phone + original photo path). */
export async function writeRecord(record: unknown): Promise<void> {
  const file = path.join(PRIVATE_PROFILES, `${(record as { id: string }).id}.json`);
  await fs.writeFile(file, JSON.stringify(record, null, 2));
}

/** Branded SVG placeholder used for the avatar in mock mode (web preview only). */
export function placeholderAvatarSvg(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e3923"/>
      <stop offset="1" stop-color="#16291a"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <circle cx="256" cy="256" r="150" fill="none" stroke="#c89214" stroke-width="3" opacity="0.7"/>
  <circle cx="256" cy="210" r="58" fill="#d4af37"/>
  <path d="M150 372c0-58 47-105 106-105s106 47 106 105" fill="#d4af37"/>
  <text x="256" y="470" font-family="Georgia, serif" font-size="26" fill="#c89214" text-anchor="middle" letter-spacing="3">BONA VENTURA</text>
</svg>`;
}

/** Fetch a URL to a Buffer (used to pull the generated avatar from kie.ai). */
export async function fetchToBuffer(url: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed (${res.status}) for ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    contentType: res.headers.get("content-type") ?? "image/jpeg",
  };
}

/** Map a content-type or filename to a raster extension kie/pdfkit can handle. */
export function rasterExt(contentType: string, fallback = "jpg"): string {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return fallback;
}

/** Delete all files associated with a profile (private upload, JSON record, public asset folder). */
export async function deleteProfile(id: string): Promise<void> {
  const profileDir = path.join(PUBLIC_PROFILES, id);
  const recordFile = path.join(PRIVATE_PROFILES, `${id}.json`);

  await fs.rm(profileDir, { recursive: true, force: true }).catch(() => {});
  await fs.rm(recordFile, { force: true }).catch(() => {});

  try {
    const files = await fs.readdir(PRIVATE_UPLOADS);
    for (const f of files) {
      if (f.startsWith(`${id}.`)) {
        await fs.rm(path.join(PRIVATE_UPLOADS, f), { force: true }).catch(() => {});
      }
    }
  } catch {
    /* ignore */
  }
}



