import { isAdminAuthenticated } from "@/lib/auth";
import { hasDatabase } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return Response.json({ authenticated, dbConfigured: hasDatabase() });
}
