import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

/**
 * Dynamic route handler to serve public profile assets (PDFs, avatars) generated at runtime.
 * In Next.js standalone mode, files written to /public at runtime are served via this route handler.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; filename: string }> }
) {
  const { id, filename } = await params;
  const safeId = path.basename(id);
  const safeFilename = path.basename(filename);
  const filePath = path.join(process.cwd(), "public", "profiles", safeId, safeFilename);

  try {
    let fileBuffer: Buffer;
    try {
      fileBuffer = await fs.readFile(filePath);
    } catch (e) {
      // If profile.pdf is requested but missing, attempt to rebuild it dynamically
      if (safeFilename === "profile.pdf") {
        const recordFile = path.join(process.cwd(), "private", "profiles", `${safeId}.json`);
        const recordRaw = await fs.readFile(recordFile, "utf8").catch(() => null);
        if (recordRaw) {
          const record = JSON.parse(recordRaw);
          const { buildProfilePdf } = await import("@/lib/pdf");
          const { INTERESTS, PERSONALITIES } = await import("@/lib/formConfig");
          
          const pills = record.input.interests
            .map((i: string) => INTERESTS.find((it) => it.id === i))
            .filter(Boolean)
            .map((i: { emoji?: string; label: string }) => ({ emoji: i.emoji ?? "•", label: i.label }));
          const pLabel = PERSONALITIES.find((p) => p.id === record.input.personality)?.label ?? "";
          
          let avatarBuffer: Buffer | null = null;
          try {
            avatarBuffer = await fs.readFile(path.join(process.cwd(), "public", "profiles", safeId, "avatar.jpg"));
          } catch {
            /* ignore */
          }

          fileBuffer = await buildProfilePdf({
            avatarBuffer,
            nickName: record.input.nickName,
            age: record.age,
            gender: record.input.gender,
            personality: pLabel,
            summary: record.summary,
            interests: pills,
          });

          await fs.mkdir(path.dirname(filePath), { recursive: true });
          await fs.writeFile(filePath, fileBuffer).catch(() => {});
        } else {
          throw e;
        }
      } else {
        throw e;
      }
    }

    const ext = path.extname(safeFilename).toLowerCase();

    let contentType = "application/octet-stream";
    if (ext === ".pdf") contentType = "application/pdf";
    if (ext === ".png") contentType = "image/png";
    if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
    if (ext === ".webp") contentType = "image/webp";
    if (ext === ".svg") contentType = "image/svg+xml";

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch {
    return new NextResponse("Profile asset not found", { status: 404 });
  }
}
