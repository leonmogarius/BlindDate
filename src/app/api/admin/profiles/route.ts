import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import type { ProfileRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const dir = path.join(process.cwd(), "private", "profiles");
  let files: string[] = [];
  try {
    files = await fs.readdir(dir);
  } catch {
    return Response.json({ ok: true, profiles: [] });
  }

  const profiles = [];
  for (const f of files.filter((x) => x.endsWith(".json"))) {
    try {
      const rec = JSON.parse(
        await fs.readFile(path.join(dir, f), "utf8"),
      ) as ProfileRecord;
      profiles.push({
        id: rec.id,
        createdAt: rec.createdAt,
        fullName: rec.input.fullName,
        nickName: rec.input.nickName,
        age: rec.age,
        gender: rec.input.gender,
        phone: rec.input.phone,
        ethnicity: rec.input.ethnicity,
        status: rec.status,
        steps: rec.steps,
        avatarUrl: rec.avatarPath,
        pdfUrl: rec.pdfPath,
      });
    } catch {
      /* skip corrupt */
    }
  }
  profiles.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return Response.json({ ok: true, profiles });
}
