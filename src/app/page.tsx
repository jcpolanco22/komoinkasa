import KomoSite from "@/components/KomoSite";
import { getSiteConfig } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { config } = await getSiteConfig();
  return <KomoSite initialConfig={config} />;
}
