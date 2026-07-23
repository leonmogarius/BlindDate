import { promises as fs } from "fs";
import path from "path";
import { isAdmin } from "@/lib/adminAuth";
import type { ProfileRecord } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(_request: Request, ctx: RouteContext<"/api/admin/photo/[id]">) {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]+$/i.test(id)) {
    return new Response("Bad id", { status: 400 });
  }

  // Resolve the real-photo path from the (trusted) stored record.
  const recordFile = path.join(process.cwd(), "private", "profiles", `${id}.json`);
  let originalPath: string;
  try {
    const rec = JSON.parse(await fs.readFile(recordFile, "utf8")) as ProfileRecord;
    originalPath = rec.originalPhotoPath;
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const abs = path.join(process.cwd(), originalPath);
  const privateRoot = path.join(process.cwd(), "private");
  if (!abs.startsWith(privateRoot + path.sep)) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const buf = await fs.readFile(abs);
    const ext = path.extname(abs).slice(1).toLowerCase();
    return new Response(buf, {
      headers: {
        "Content-Type": MIME[ext] ?? "image/jpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
