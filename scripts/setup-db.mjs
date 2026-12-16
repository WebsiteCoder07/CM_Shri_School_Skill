// Runs all SQL migrations against Supabase during the Netlify build, so the
// database schema is applied automatically — no manual SQL steps.
//
// Requires SUPABASE_DB_URL (a Postgres connection string from the Supabase
// dashboard: Connect → Postgres → session pooler or direct connection).
// If the variable is missing we warn and continue (the app shows a banner).
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.SUPABASE_DB_URL;

if (!url) {
  console.warn(
    "\n⚠️  SUPABASE_DB_URL is not set — skipping automatic database migration.\n" +
      "   Set it in Netlify (Site settings → Environment variables) using the\n" +
      "   Postgres connection string from Supabase → Dashboard → Connect → Postgres.\n" +
      "   Without it the app will show a 'database not initialised' banner.\n"
  );
  process.exit(0);
}

const dir = join(root, "supabase", "migrations");
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
if (files.length === 0) {
  console.error("No migration files found in supabase/migrations");
  process.exit(1);
}

const { default: pg } = await import("pg");
const isSupabase = /supabase/i.test(url);
const client = new pg.Client({
  connectionString: url,
  ...(isSupabase ? { ssl: { rejectUnauthorized: false } } : {}),
});

try {
  await client.connect();
  console.log(`Connected to database — applying ${files.length} migration(s)…`);
  for (const file of files) {
    const sql = readFileSync(join(dir, file), "utf8");
    console.log(`  → ${file}`);
    await client.query(sql);
  }
  console.log("✓ Database schema is up to date.");
} catch (err) {
  console.error("✗ Database migration failed:", err.message);
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
