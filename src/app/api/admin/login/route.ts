import { ADMIN_COOKIE, createSessionToken } from "@/lib/auth";
import { verifyAdminPassword } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const password = String(body.password || "");
    const valid = await verifyAdminPassword(password);
    if (!valid) {
      return Response.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }
    const token = createSessionToken();
    const res = Response.json({ ok: true });
    res.headers.append(
      "Set-Cookie",
      `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`
    );
    return res;
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Error verificando acceso" }, { status: 500 });
  }
}
