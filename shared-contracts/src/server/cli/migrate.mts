import { getSharedDatabase } from "../db/client.ts";
import { migrateDown, migrateUp } from "../db/migrator.ts";

const direction = process.argv[2] === "down" ? "down" : "up";
const db = getSharedDatabase();

try {
  if (direction === "down") {
    const rolledBack = await migrateDown(db, process.argv[3]);
    console.log("Rolled back migrations:", rolledBack);
  } else {
    const applied = await migrateUp(db);
    console.log("Applied migrations:", applied);
  }
} finally {
  await db.close();
}
