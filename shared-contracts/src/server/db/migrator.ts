import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  findWorkspaceRoot,
  type DatabaseClient,
  type DatabaseDialect,
} from "./client.ts";
import {
  EMBEDDED_MIGRATIONS,
  type EmbeddedMigration,
} from "./embedded-migrations.ts";

function tryGetMigrationsDir(dialect: DatabaseDialect): string | null {
  const here = path.dirname(/*turbopackIgnore: true*/ fileURLToPath(import.meta.url));
  const workspaceRoot = findWorkspaceRoot();
  const candidates = [
    path.resolve(/*turbopackIgnore: true*/ here, "..", "..", "..", "migrations", dialect),
    path.resolve(/*turbopackIgnore: true*/ workspaceRoot, "shared-contracts", "migrations", dialect),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), "shared-contracts", "migrations", dialect),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), "..", "shared-contracts", "migrations", dialect),
    path.resolve(
      /*turbopackIgnore: true*/ process.cwd(),
      "node_modules",
      "@wds",
      "shared",
      "migrations",
      dialect
    ),
    path.resolve(
      /*turbopackIgnore: true*/ process.cwd(),
      "..",
      "node_modules",
      "@wds",
      "shared",
      "migrations",
      dialect
    ),
  ];

  for (const candidate of candidates) {
    if (existsSync(/*turbopackIgnore: true*/ candidate)) {
      return candidate;
    }
  }

  return null;
}

function loadMigrationsForDialect(dialect: DatabaseDialect): EmbeddedMigration[] {
  const migrationsDir = tryGetMigrationsDir(dialect);
  if (!migrationsDir) {
    return EMBEDDED_MIGRATIONS[dialect];
  }

  try {
    const files = readdirSync(/*turbopackIgnore: true*/ migrationsDir)
      .filter((f) => f.endsWith("_up.sql"))
      .sort();

    if (files.length === 0) {
      return EMBEDDED_MIGRATIONS[dialect];
    }

    return files.map((file) => {
      const version = file.replace(/_up\.sql$/, "");
      const upPath = path.join(/*turbopackIgnore: true*/ migrationsDir, file);
      const downPath = path.join(
        /*turbopackIgnore: true*/ migrationsDir,
        `${version}_down.sql`
      );
      const upSql = readFileSync(/*turbopackIgnore: true*/ upPath, "utf8");
      const downSql = existsSync(/*turbopackIgnore: true*/ downPath)
        ? readFileSync(/*turbopackIgnore: true*/ downPath, "utf8")
        : EMBEDDED_MIGRATIONS[dialect].find((m) => m.version === version)
            ?.downSql ?? "";
      return { version, upSql, downSql };
    });
  } catch {
    return EMBEDDED_MIGRATIONS[dialect];
  }
}

export async function migrateUp(db: DatabaseClient): Promise<string[]> {
  const migrations = loadMigrationsForDialect(db.dialect);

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
  for (const migration of migrations) {
    if (applied.has(migration.version)) continue;

    await db.transaction(async (tx) => {
      if (tx.dialect === "postgres") {
        await tx.query("SELECT pg_advisory_xact_lock(72819401)");
      }
      const alreadyApplied = await tx.queryOne<{ version: string }>(
        "SELECT version FROM _schema_migrations WHERE version = $1",
        [migration.version]
      );
      if (alreadyApplied) return;

      await tx.execScript(migration.upSql);
      await tx.execute(
        "INSERT INTO _schema_migrations (version, applied_at) VALUES ($1, $2)",
        [migration.version, new Date().toISOString()]
      );
      newlyApplied.push(migration.version);
    });
  }

  return newlyApplied;
}

export async function migrateDown(
  db: DatabaseClient,
  targetVersion?: string
): Promise<string[]> {
  const migrations = loadMigrationsForDialect(db.dialect);
  const byVersion = new Map(migrations.map((m) => [m.version, m]));
  const appliedRows = await db.query<{ version: string }>(
    "SELECT version FROM _schema_migrations ORDER BY version DESC"
  );

  const rolledBack: string[] = [];
  for (const row of appliedRows) {
    const version = row.version;
    if (targetVersion && version !== targetVersion) {
      continue;
    }
    const migration = byVersion.get(version);
    if (!migration?.downSql) {
      throw new Error(
        `Missing rollback SQL for migration "${version}" (${db.dialect}).`
      );
    }
    await db.transaction(async (tx) => {
      await tx.execScript(migration.downSql);
      await tx.execute("DELETE FROM _schema_migrations WHERE version = $1", [
        version,
      ]);
    });
    rolledBack.push(version);
    if (!targetVersion) break; // Roll back the latest one by default
  }

  return rolledBack;
}
