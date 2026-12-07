import { createDatabaseClient, getSharedDatabase, type DatabaseClient } from "./db/client.ts";
import { migrateUp } from "./db/migrator.ts";
import { seedDatabase } from "./db/seed.ts";

const globalForBoot = globalThis as typeof globalThis & {
  __wdsDbReady?: Promise<DatabaseClient>;
};

export async function ensureDatabaseReady(
  customDb?: DatabaseClient
): Promise<DatabaseClient> {
  if (customDb) {
    await migrateUp(customDb);
    await seedDatabase(customDb);
    return customDb;
  }

  if (!globalForBoot.__wdsDbReady) {
    globalForBoot.__wdsDbReady = (async () => {
      const db = getSharedDatabase();
      await migrateUp(db);
      await seedDatabase(db);
      return db;
    })().catch((err) => {
      globalForBoot.__wdsDbReady = undefined;
      throw err;
    });
  }

  return globalForBoot.__wdsDbReady;
}

export async function createTestDatabase(
  sqlitePath = ":memory:"
): Promise<DatabaseClient> {
  const db = createDatabaseClient({ sqlitePath });
  await migrateUp(db);
  await seedDatabase(db);
  return db;
}
