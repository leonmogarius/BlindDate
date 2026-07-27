import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import { deleteProfile, saveOriginalPhoto, saveProfileAsset, writeRecord } from "@/lib/storage";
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

/** GET /api/admin/profile/[id] — fetch full profile record. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return Response.json({ ok: false, error: "Bad id" }, { status: 400 });
  }
  const file = path.join(process.cwd(), "private", "profiles", `${id}.json`);
  try {
    const rec = JSON.parse(await fs.readFile(file, "utf8")) as ProfileRecord;
    return Response.json({ ok: true, record: rec });
  } catch {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }
}

/** DELETE /api/admin/profile/[id] — delete profile and all assets. */
export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return Response.json({ ok: false, error: "Bad id" }, { status: 400 });
  }
  try {
    await deleteProfile(id);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

/** PUT /api/admin/profile/[id] — update profile details (phone, nickname, etc.) and optional photo. */
export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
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

  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const fullName = form.get("fullName") ? String(form.get("fullName")).trim() : record.input.fullName;
      const nickName = form.get("nickName") ? String(form.get("nickName")).trim() : record.input.nickName;
      let phone = form.get("phone") ? String(form.get("phone")).trim() : record.input.phone;
      phone = phone.replace(/[^\d]/g, "");
      if (phone.startsWith("0")) phone = "62" + phone.slice(1);

      const photo = form.get("photo");
      if (photo instanceof File && photo.size > 0) {
        const ext = photo.name.endsWith(".png") ? "png" : "jpg";
        const buffer = Buffer.from(await photo.arrayBuffer());
        const originalPhotoPath = await saveOriginalPhoto(id, buffer, ext);
        record.originalPhotoPath = originalPhotoPath;
      }

      record.input.fullName = fullName;
      record.input.nickName = nickName;
      record.input.phone = phone;
    } else {
      const body = (await request.json()) as Partial<ProfileRecord["input"]>;
      if (body.fullName !== undefined) record.input.fullName = body.fullName;
      if (body.nickName !== undefined) record.input.nickName = body.nickName;
      if (body.phone !== undefined) {
        let digits = body.phone.replace(/[^\d]/g, "");
        if (digits.startsWith("0")) digits = "62" + digits.slice(1);
        record.input.phone = digits;
      }
    }

    // Rebuild PDF
    const pills = interestPills(record.input.interests);
    const pLabel = personalityLabel(record.input.personality);
    
    // Read avatar buffer if exists
    let avatarBuffer: Buffer | null = null;
    try {
      const avatarAbsPath = path.join(process.cwd(), "public", "profiles", id, "avatar.jpg");
      avatarBuffer = await fs.readFile(avatarAbsPath);
    } catch {
      /* ignore */
    }

    const pdf = await buildProfilePdf({
      avatarBuffer,
      nickName: record.input.nickName,
      age: record.age,
      gender: record.input.gender,
      personality: pLabel,
      summary: record.summary,
      interests: pills,
    });
    const pdfSaved = await saveProfileAsset(id, "profile.pdf", pdf);
    record.pdfPath = pdfSaved.urlPath;

    await writeRecord(record);
    return Response.json({ ok: true, record });
  } catch (err) {
    return Response.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
