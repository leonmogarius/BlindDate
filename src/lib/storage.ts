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

/** Persist the original photo for manual KYC. Returns an internal-only path. */
export async function saveOriginalPhoto(
  id: string,
  buffer: Buffer,
  ext: string,
): Promise<string> {
  const file = path.join(PRIVATE_UPLOADS, `${id}.${ext}`);
  await fs.writeFile(file, buffer);
  return `private/uploads/${id}.${ext}`;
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
  return {
    absPath,
    publicUrl: `${publicBaseUrl}/tmp-uploads/${id}.${ext}`,
  };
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
