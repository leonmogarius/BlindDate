import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import type { ProfileRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, ctx: RouteContext<"/api/admin/profile/[id]">) {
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
