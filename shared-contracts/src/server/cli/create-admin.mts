import { ensureDatabaseReady } from "../bootstrap.ts";
import { createAdminUser } from "../repositories/auth-repo.ts";

const email = process.argv[2] || process.env.ADMIN_INITIAL_EMAIL;
const name = process.argv[3] || process.env.ADMIN_INITIAL_NAME || "Studio Administrator";
const password = process.argv[4] || process.env.ADMIN_INITIAL_PASSWORD;

if (!email || !password) {
  console.error(
    "Usage: node shared-contracts/src/server/cli/create-admin.mts <email> <name> <password>"
  );
  process.exit(1);
}

const db = await ensureDatabaseReady();
try {
  const user = await createAdminUser(db, {
    email,
    name,
    password,
    role: "super_admin",
  });
  console.log(`Provisioned super_admin account: ${user.email} (${user.id})`);
} finally {
  await db.close();
}
