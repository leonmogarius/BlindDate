import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import { sendDocument } from "@/lib/evolution";
import { writeRecord } from "@/lib/storage";
import type { ProfileRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WHATSAPP_CAPTION =
  "Here's your curated Blind Date profile from Bona Ventura ✨\n\n" +
  "Keep it somewhere safe — your full name, photo, and personal details stay " +
  "private with us, and your identity is verified only in person. We can't wait " +
  "to welcome you to the Skybar.";

export async function POST(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return Response.json({ ok: false, error: "Bad id" }, { status: 400 });
  }

  const recordFile = path.join(process.cwd(), "private", "profiles", `${id}.json`);
  let record: ProfileRecord;
  try {
    record = JSON.parse(await fs.readFile(recordFile, "utf8")) as ProfileRecord;
  } catch {
    return Response.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const pdfPath = path.join(process.cwd(), "public", "profiles", id, "profile.pdf");
  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await fs.readFile(pdfPath);
  } catch {
    return Response.json({ ok: false, error: "PDF card file not found" }, { status: 404 });
  }

  try {
    const res = await sendDocument({
      phone: record.input.phone,
      pdf: pdfBuffer,
      fileName: `${record.input.nickName || "Participant"}-Profile.pdf`,
      caption: WHATSAPP_CAPTION,
    });

    record.steps.whatsapp = "live";
    await writeRecord(record);

    return Response.json({ ok: true, result: res });
  } catch (err) {
    console.error("[admin/send-whatsapp] failed:", err);
    return Response.json(
      {
        ok: false,
        error: "WhatsApp delivery failed: " + (err instanceof Error ? err.message : String(err)),
      },
      { status: 500 },
    );
  }
}
