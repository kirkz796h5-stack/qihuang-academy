/**
 * Database initialization script — runs before server start.
 * - Creates tables + seeds if the database is empty or missing.
 * - Skips seeding if data already exists (preserves user purchases, comments, etc.)
 */
import { DatabaseSync } from "node:sqlite";
import { execSync } from "node:child_process";

const dbPath = process.env.SQLITE_PATH || "dev.db";

function isSeeded() {
  try {
    const db = new DatabaseSync(dbPath);
    const row = db.prepare("SELECT COUNT(*) as c FROM Course").get();
    db.close?.();
    return row && row.c > 0;
  } catch {
    return false;
  }
}

if (isSeeded()) {
  console.log("[init-db] Database already has data, skipping seed.");
  process.exit(0);
} else {
  console.log("[init-db] Database empty or missing — running seed...");
  execSync("node seed.mjs", { stdio: "inherit", env: process.env });
  console.log("[init-db] Seed complete.");
}
