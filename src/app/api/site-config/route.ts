import { isAdminAuthenticated } from "@/lib/auth";
import {
  getSiteConfig,
  hasDatabase,
  saveSiteConfig,
  updateAdminPassword,
} from "@/lib/site-store";
import type { SiteContentConfig } from "@/data/menu";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getSiteConfig();
  return Response.json(data);
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!hasDatabase()) {
    return Response.json(
      {
        error:
          "Falta conectar la base de datos PostgreSQL (DATABASE_URL) en Vercel para guardar cambios permanentemente.",
      },
      { status: 503 }
    );
  }
  try {
    const body = (await req.json()) as {
      config?: SiteContentConfig;
      newPassword?: string;
    };
    if (body.newPassword && body.newPassword.trim().length >= 4) {
      await updateAdminPassword(body.newPassword.trim());
    }
    if (!body.config) {
      const latest = await getSiteConfig();
      return Response.json({ ok: true, config: latest.config });
    }
    const saved = await saveSiteConfig(body.config);
    return Response.json({ ok: true, config: saved });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "No se pudieron guardar los cambios" },
      { status: 500 }
    );
  }
}
