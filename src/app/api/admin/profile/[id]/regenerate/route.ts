import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import { config } from "@/lib/config";
import {
  getOriginalPhotoBuffer,
  publishTemp,
  unpublishTemp,
  fetchToBuffer,
  rasterExt,
  saveProfileAsset,
  writeRecord,
} from "@/lib/storage";
import { generateAvatar } from "@/lib/kie";
import { buildProfilePdf } from "@/lib/pdf";
import { INTERESTS, PERSONALITIES } from "@/lib/formConfig";
import type { ProfileRecord, InterestPill } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function interestPills(ids: string[]): InterestPill[] {
  return ids
    .map((id) => INTERESTS.find((i) => i.id === id))
    .filter((i): i is (typeof INTERESTS)[number] => Boolean(i))
    .map((i) => ({ emoji: i.emoji ?? "•", label: i.label }));
}

function personalityLabel(id: string): string {
  return PERSONALITIES.find((p) => p.id === id)?.label ?? "";
}

/** POST /api/admin/profile/[id]/regenerate — trigger kie.ai Flux Kontext Disney photo regeneration. */
export async function POST(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return Response.json({ ok: false, error: "Bad id" }, { status: 400 });
  }

  const file = path.join(process.cwd(), "private", "profiles", `${id}.json`);
  let record: ProfileRecord;
  try {
    record = JSON.parse(await fs.readFile(file, "utf8")) as ProfileRecord;
  } catch {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const photoInfo = await getOriginalPhotoBuffer(id);
  if (!photoInfo) {
    return Response.json(
      { ok: false, error: "Original photo not found for this profile." },
      { status: 400 },
    );
  }

  const temp = await publishTemp(
    id,
    photoInfo.buffer,
    photoInfo.ext,
    config.publicBaseUrl,
  );

  try {
    const { imageUrl } = await generateAvatar(temp.publicUrl);
    const fetched = await fetchToBuffer(imageUrl);
    const avatarExt = rasterExt(fetched.contentType, "jpg");
    const saved = await saveProfileAsset(id, `avatar.${avatarExt}`, fetched.buffer);

    // Rebuild PDF with new avatar & existing summary
    const pills = interestPills(record.input.interests);
    const pLabel = personalityLabel(record.input.personality);

    const pdf = await buildProfilePdf({
      avatarBuffer: fetched.buffer,
      nickName: record.input.nickName,
      age: record.age,
      gender: record.input.gender,
      personality: pLabel,
      summary: record.summary,
      interests: pills,
    });
    const pdfSaved = await saveProfileAsset(id, "profile.pdf", pdf);

    const v = Date.now();
    record.avatarPath = `${saved.urlPath}?v=${v}`;
    record.pdfPath = `${pdfSaved.urlPath}?v=${v}`;
    record.steps.avatar = "live";
    await writeRecord(record);

    return Response.json({ ok: true, record });
  } catch (err) {
    console.error("[admin/regenerate] failed:", err);
    return Response.json(
      {
        ok: false,
        error:
          "Avatar regeneration failed: " +
          (err instanceof Error ? err.message : String(err)) +
          ". Please ensure the stored photo contains a clear human face and try again.",
      },
      { status: 500 },
    );
  } finally {
    await unpublishTemp(temp.absPath);
  }
}
