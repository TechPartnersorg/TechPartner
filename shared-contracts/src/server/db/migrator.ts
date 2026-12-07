import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findWorkspaceRoot, type DatabaseClient } from "./client.ts";

function getMigrationsDir(dialect: "postgres" | "sqlite"): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(here, "..", "..", "..", "migrations", dialect),
    path.resolve(findWorkspaceRoot(), "shared-contracts", "migrations", dialect),
    path.resolve(process.cwd(), "shared-contracts", "migrations", dialect),
    path.resolve(process.cwd(), "..", "shared-contracts", "migrations", dialect),
    path.resolve(
      process.cwd(),
      "node_modules",
      "@wds",
      "shared",
      "migrations",
      dialect
    ),
    path.resolve(
      process.cwd(),
      "..",
      "node_modules",
      "@wds",
      "shared",
      "migrations",
      dialect
    ),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `Could not locate SQL migrations directory for dialect "${dialect}". Checked: ${candidates.join(", ")}`
  );
}

export async function migrateUp(db: DatabaseClient): Promise<string[]> {
  const migrationsDir = getMigrationsDir(db.dialect);
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith("_up.sql"))
    .sort();

  await db.execScript(
    `CREATE TABLE IF NOT EXISTS _schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );`
  );

  const appliedRows = await db.query<{ version: string }>(
    "SELECT version FROM _schema_migrations"
  );
  const applied = new Set(appliedRows.map((row) => row.version));

  const newlyApplied: string[] = [];
  for (const file of files) {
    const version = file.replace(/_up\.sql$/, "");
    if (applied.has(version)) continue;

    const sql = readFileSync(path.join(migrationsDir, file), "utf8");
    await db.transaction(async (tx) => {
      if (tx.dialect === "postgres") {
        await tx.query("SELECT pg_advisory_xact_lock(72819401)");
      }
      const alreadyApplied = await tx.queryOne<{ version: string }>(
        "SELECT version FROM _schema_migrations WHERE version = $1",
        [version]
      );
      if (alreadyApplied) return;

      await tx.execScript(sql);
      await tx.execute(
        "INSERT INTO _schema_migrations (version, applied_at) VALUES ($1, $2)",
        [version, new Date().toISOString()]
      );
      newlyApplied.push(version);
    });
  }

  return newlyApplied;
}

export async function migrateDown(
  db: DatabaseClient,
  targetVersion?: string
): Promise<string[]> {
  const migrationsDir = getMigrationsDir(db.dialect);
  const appliedRows = await db.query<{ version: string }>(
    "SELECT version FROM _schema_migrations ORDER BY version DESC"
  );

  const rolledBack: string[] = [];
  for (const row of appliedRows) {
    const version = row.version;
    if (targetVersion && version !== targetVersion) {
      continue;
    }
    const downPath = path.join(migrationsDir, `${version}_down.sql`);
    const sql = readFileSync(downPath, "utf8");
    await db.transaction(async (tx) => {
      await tx.execScript(sql);
      await tx.execute("DELETE FROM _schema_migrations WHERE version = $1", [
        version,
      ]);
    });
    rolledBack.push(version);
    if (!targetVersion) break; // Roll back the latest one by default
  }

  return rolledBack;
}
