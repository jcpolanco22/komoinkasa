import { Pool } from "pg";
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_SITE_IMAGES,
  MENU_ITEMS,
  type SiteContentConfig,
} from "@/data/menu";

const globalForPg = globalThis as typeof globalThis & {
  __komoPgPool?: Pool;
};

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!globalForPg.__komoPgPool) {
    globalForPg.__komoPgPool = new Pool({ connectionString: url });
  }
  return globalForPg.__komoPgPool;
}

async function ensureTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS komo_site_config (
      id INTEGER PRIMARY KEY DEFAULT 1,
      config JSONB NOT NULL,
      admin_password TEXT NOT NULL DEFAULT 'admin123',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

function mergeConfig(raw: Partial<SiteContentConfig> | null | undefined): SiteContentConfig {
  const images = {
    ...DEFAULT_SITE_IMAGES,
    ...(raw?.images ?? {}),
  };
  const menuItems =
    Array.isArray(raw?.menuItems) && raw.menuItems.length > 0
      ? raw.menuItems
      : MENU_ITEMS;
  return { images, menuItems };
}

/** Load site configuration from PostgreSQL if available, falling back to static defaults. */
export async function getSiteConfig(): Promise<{
  config: SiteContentConfig;
  dbConfigured: boolean;
}> {
  if (!hasDatabase()) {
    return { config: DEFAULT_SITE_CONFIG, dbConfigured: false };
  }
  try {
    const pool = getPool();
    await ensureTable(pool);
    const { rows } = await pool.query<{ config: SiteContentConfig }>(
      "SELECT config FROM komo_site_config WHERE id = 1 LIMIT 1"
    );
    if (rows.length === 0) {
      await pool.query(
        "INSERT INTO komo_site_config (id, config) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING",
        [JSON.stringify(DEFAULT_SITE_CONFIG)]
      );
      return { config: DEFAULT_SITE_CONFIG, dbConfigured: true };
    }
    return { config: mergeConfig(rows[0].config), dbConfigured: true };
  } catch (err) {
    console.error("Failed reading komo_site_config:", err);
    return { config: DEFAULT_SITE_CONFIG, dbConfigured: true };
  }
}

export async function saveSiteConfig(config: SiteContentConfig): Promise<SiteContentConfig> {
  const pool = getPool();
  await ensureTable(pool);
  const clean = mergeConfig(config);
  await pool.query(
    `INSERT INTO komo_site_config (id, config, updated_at)
     VALUES (1, $1::jsonb, NOW())
     ON CONFLICT (id) DO UPDATE
     SET config = EXCLUDED.config, updated_at = NOW()`,
    [JSON.stringify(clean)]
  );
  return clean;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password) return false;
  if (!hasDatabase()) {
    const expected = process.env.ADMIN_PASSWORD || "admin123";
    return password === expected;
  }
  const pool = getPool();
  await ensureTable(pool);
  const { rows } = await pool.query<{ admin_password: string }>(
    "SELECT admin_password FROM komo_site_config WHERE id = 1 LIMIT 1"
  );
  if (rows.length === 0) {
    await pool.query(
      "INSERT INTO komo_site_config (id, config) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING",
      [JSON.stringify(DEFAULT_SITE_CONFIG)]
    );
    return password === (process.env.ADMIN_PASSWORD || "admin123");
  }
  return password === (rows[0].admin_password || "admin123");
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const pool = getPool();
  await ensureTable(pool);
  await pool.query(
    `INSERT INTO komo_site_config (id, config, admin_password, updated_at)
     VALUES (1, $1::jsonb, $2, NOW())
     ON CONFLICT (id) DO UPDATE
     SET admin_password = EXCLUDED.admin_password, updated_at = NOW()`,
    [JSON.stringify(DEFAULT_SITE_CONFIG), newPassword]
  );
}
