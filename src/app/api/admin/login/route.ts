import { ADMIN_PASSWORD, sessionToken, sessionCookie } from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: string };
    password = body.password ?? "";
  } catch {
    /* empty body */
  }

  if (!password || password !== ADMIN_PASSWORD) {
    return Response.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Set-Cookie": sessionCookie(sessionToken()) },
  });
}
