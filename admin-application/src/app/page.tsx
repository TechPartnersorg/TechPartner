import { connection } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { AdminConsoleShell } from "@/components/AdminConsoleShell";

export default async function AdminHomePage() {
  await connection();
  const user = await getAuthenticatedAdmin();
  return <AdminConsoleShell initialUser={user} />;
}
