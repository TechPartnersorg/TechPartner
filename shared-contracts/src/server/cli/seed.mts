import { getSharedDatabase } from "../db/client.ts";
import { migrateUp } from "../db/migrator.ts";
import { seedDatabase } from "../db/seed.ts";

const db = getSharedDatabase();
try {
  await migrateUp(db);
  await seedDatabase(db);
  console.log("Database migrated and seeded successfully.");
  if (!process.env.ADMIN_INITIAL_EMAIL || !process.env.ADMIN_INITIAL_PASSWORD) {
    console.log(
      "Note: No ADMIN_INITIAL_EMAIL / ADMIN_INITIAL_PASSWORD set. Run `node shared-contracts/src/server/cli/create-admin.mts <email> <name> <password>` to provision an initial admin account."
    );
  }
} finally {
  await db.close();
}
