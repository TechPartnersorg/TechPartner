import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool, type PoolClient } from "pg";

export type SqlPrimitive = string | number | boolean | null;
export type DatabaseDialect = "postgres" | "sqlite";

export interface SqlExecutor {
  readonly dialect: DatabaseDialect;
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: SqlPrimitive[]
  ): Promise<T[]>;
  queryOne<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: SqlPrimitive[]
  ): Promise<T | null>;
  execute(sql: string, params?: SqlPrimitive[]): Promise<{ rowCount: number }>;
  execScript(sqlScript: string): Promise<void>;
}

export interface DatabaseClient extends SqlExecutor {
  transaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

type SqliteStatementSync = {
  all(...params: Array<string | number | null>): Array<Record<string, unknown>>;
  run(...params: Array<string | number | null>): { changes: number | bigint };
};

type SqliteDatabaseSync = {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatementSync;
  close(): void;
};

export function toBool(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

export function findWorkspaceRoot(): string {
  const startDirs = [
    process.cwd(),
    path.dirname(/*turbopackIgnore: true*/ fileURLToPath(import.meta.url)),
  ];
  for (const startDir of startDirs) {
    let dir = startDir;
    for (let i = 0; i < 8; i++) {
      const pkgPath = path.join(/*turbopackIgnore: true*/ dir, "package.json");
      const sharedPath = path.join(
        /*turbopackIgnore: true*/ dir,
        "shared-contracts"
      );
      if (
        existsSync(/*turbopackIgnore: true*/ pkgPath) &&
        existsSync(/*turbopackIgnore: true*/ sharedPath)
      ) {
        return dir;
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return process.cwd();
}

export function translateSqlForSqlite(
  sql: string,
  params: SqlPrimitive[] = []
): { sql: string; values: Array<string | number | null> } {
  const values: Array<string | number | null> = [];
  let out = "";
  let inSingleQuote = false;
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "'";
        i += 2;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      i += 1;
      continue;
    }

    if (!inSingleQuote && ch === "$") {
      let j = i + 1;
      while (j < sql.length && sql[j] >= "0" && sql[j] <= "9") {
        j += 1;
      }
      if (j > i + 1) {
        const idx = Number.parseInt(sql.slice(i + 1, j), 10) - 1;
        const raw = idx >= 0 && idx < params.length ? params[idx] : null;
        if (typeof raw === "boolean") {
          values.push(raw ? 1 : 0);
        } else if (raw === undefined) {
          values.push(null);
        } else {
          values.push(raw);
        }
        out += "?";
        i = j;
        continue;
      }
    }

    out += ch;
    i += 1;
  }

  return { sql: out, values };
}

class SqliteClient implements DatabaseClient {
  readonly dialect: DatabaseDialect = "sqlite";
  private readonly db: SqliteDatabaseSync;
  private txDepth = 0;

  constructor(filePath: string) {
    if (filePath !== ":memory:") {
      mkdirSync(path.dirname(filePath), { recursive: true });
    }
    const getBuiltin = (
      process as unknown as {
        getBuiltinModule?: (id: string) => {
          DatabaseSync?: new (path: string) => SqliteDatabaseSync;
        };
      }
    ).getBuiltinModule;
    const sqliteModule = getBuiltin?.("node:sqlite");
    if (!sqliteModule?.DatabaseSync) {
      throw new Error(
        "Built-in node:sqlite module is unavailable in this Node.js runtime. Upgrade to Node.js 22.5+ or configure DATABASE_URL for PostgreSQL."
      );
    }
    this.db = new sqliteModule.DatabaseSync(filePath);
    if (filePath !== ":memory:") {
      this.db.exec("PRAGMA busy_timeout = 5000;");
      this.db.exec("PRAGMA journal_mode = WAL;");
    }
    this.db.exec("PRAGMA foreign_keys = ON;");
  }

  async query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T[]> {
    const translated = translateSqlForSqlite(sql, params);
    const stmt = this.db.prepare(translated.sql);
    return stmt.all(...translated.values) as T[];
  }

  async queryOne<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<{ rowCount: number }> {
    const translated = translateSqlForSqlite(sql, params);
    const stmt = this.db.prepare(translated.sql);
    const result = stmt.run(...translated.values);
    return { rowCount: Number(result.changes) };
  }

  async execScript(sqlScript: string): Promise<void> {
    this.db.exec(sqlScript);
  }

  async transaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
    const isTopLevel = this.txDepth === 0;
    const savepoint = `sp_${this.txDepth}`;
    this.txDepth += 1;
    this.db.exec(isTopLevel ? "BEGIN IMMEDIATE;" : `SAVEPOINT ${savepoint};`);
    try {
      const result = await fn(this);
      this.db.exec(isTopLevel ? "COMMIT;" : `RELEASE SAVEPOINT ${savepoint};`);
      return result;
    } catch (error) {
      this.db.exec(
        isTopLevel ? "ROLLBACK;" : `ROLLBACK TO SAVEPOINT ${savepoint};`
      );
      throw error;
    } finally {
      this.txDepth -= 1;
    }
  }

  async close(): Promise<void> {
    this.db.close();
  }
}

class PostgresTxExecutor implements SqlExecutor {
  readonly dialect: DatabaseDialect = "postgres";
  private readonly client: PoolClient;
  constructor(client: PoolClient) {
    this.client = client;
  }

  async query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T[]> {
    const res = await this.client.query(sql, params);
    return res.rows as T[];
  }

  async queryOne<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<{ rowCount: number }> {
    const res = await this.client.query(sql, params);
    return { rowCount: res.rowCount ?? 0 };
  }

  async execScript(sqlScript: string): Promise<void> {
    await this.client.query(sqlScript);
  }
}

class PostgresClient implements DatabaseClient {
  readonly dialect: DatabaseDialect = "postgres";
  private readonly pool: Pool;

  constructor(connectionString: string) {
    const useSsl =
      !connectionString.includes("localhost") &&
      !connectionString.includes("127.0.0.1") &&
      process.env.DATABASE_SSL !== "disable";

    this.pool = new Pool({
      connectionString,
      max: Number.parseInt(process.env.DATABASE_POOL_MAX || "10", 10),
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    });
  }

  async query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T[]> {
    const res = await this.pool.query(sql, params);
    return res.rows as T[];
  }

  async queryOne<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(
    sql: string,
    params: SqlPrimitive[] = []
  ): Promise<{ rowCount: number }> {
    const res = await this.pool.query(sql, params);
    return { rowCount: res.rowCount ?? 0 };
  }

  async execScript(sqlScript: string): Promise<void> {
    await this.pool.query(sqlScript);
  }

  async transaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await fn(new PostgresTxExecutor(client));
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

export type DatabaseConfigOptions = {
  databaseUrl?: string;
  sqlitePath?: string;
};

export function createDatabaseClient(
  options?: DatabaseConfigOptions
): DatabaseClient {
  const url = options?.databaseUrl ?? process.env.DATABASE_URL?.trim();
  if (
    url &&
    (url.startsWith("postgres://") || url.startsWith("postgresql://"))
  ) {
    return new PostgresClient(url);
  }

  if (options?.sqlitePath) {
    return new SqliteClient(options.sqlitePath);
  }

  if (url?.startsWith("file:")) {
    return new SqliteClient(url.slice("file:".length));
  }

  const envPath = process.env.WDS_SQLITE_PATH?.trim();
  if (envPath) {
    return new SqliteClient(envPath);
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "DATABASE_URL (PostgreSQL) is required when running on Vercel. Configure a shared PostgreSQL DATABASE_URL in both Vercel project settings."
    );
  }

  const root = findWorkspaceRoot();
  return new SqliteClient(
    path.join(/*turbopackIgnore: true*/ root, ".data", "studio.db")
  );
}

const globalForDb = globalThis as typeof globalThis & {
  __wdsDbClient?: DatabaseClient;
  __wdsDbInitPromise?: Promise<void>;
};

export function getSharedDatabase(): DatabaseClient {
  if (!globalForDb.__wdsDbClient) {
    globalForDb.__wdsDbClient = createDatabaseClient();
  }
  return globalForDb.__wdsDbClient;
}

export async function resetSharedDatabaseForTests(
  client?: DatabaseClient
): Promise<void> {
  if (globalForDb.__wdsDbClient) {
    await globalForDb.__wdsDbClient.close().catch(() => {});
  }
  globalForDb.__wdsDbClient = client;
  globalForDb.__wdsDbInitPromise = undefined;
}
