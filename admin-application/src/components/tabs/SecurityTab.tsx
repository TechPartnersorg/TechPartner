"use client";

import { useEffect, useState } from "react";
import type { SafeUserProfile, UserRole } from "@wds/shared";

type AuditEntry = {
  id: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export function SecurityTab({ currentUser }: { currentUser: SafeUserProfile }) {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [adminUsers, setAdminUsers] = useState<SafeUserProfile[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Exclude<UserRole, "customer">>("catalog_editor");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const isSuperAdmin = currentUser.role === "super_admin";

  const loadSecurity = async () => {
    const logsRes = await fetch("/api/audit-logs");
    if (logsRes.ok) {
      const data = (await logsRes.json()) as { logs: AuditEntry[] };
      setLogs(data.logs || []);
    }
    if (isSuperAdmin) {
      const usersRes = await fetch("/api/admin-users");
      if (usersRes.ok) {
        const data = (await usersRes.json()) as { users: SafeUserProfile[] };
        setAdminUsers(data.users || []);
      }
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/audit-logs")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { logs: AuditEntry[] } | null) => {
        if (active && d) setLogs(d.logs || []);
      })
      .catch(() => {});

    if (isSuperAdmin) {
      fetch("/api/admin-users")
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { users: SafeUserProfile[] } | null) => {
          if (active && d) setAdminUsers(d.users || []);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin-users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErr(data.error || "Unable to create admin account.");
      return;
    }
    setMsg(`Created admin account for ${email}.`);
    setName("");
    setEmail("");
    setPassword("");
    await loadSecurity();
  };

  const toggleAdminStatus = async (u: SafeUserProfile) => {
    const res = await fetch(`/api/admin-users/${encodeURIComponent(u.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: u.status === "active" ? "suspended" : "active",
      }),
    });
    if (res.ok) {
      await loadSecurity();
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {isSuperAdmin && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 lg:col-span-7">
            <h2 className="text-base font-semibold text-[var(--fg)]">
              Admin Accounts &amp; RBAC Roles ({adminUsers.length})
            </h2>
            <div className="mt-3 space-y-2">
              {adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div>
                    <p className="font-semibold text-[var(--fg)]">
                      {u.name} ({u.email})
                    </p>
                    <p className="font-mono text-[11px] text-[var(--accent-strong)]">
                      Role: {u.role} · Status: {u.status}
                    </p>
                  </div>
                  {u.id !== currentUser.id && (
                    <button
                      type="button"
                      onClick={() => toggleAdminStatus(u)}
                      className="rounded-full border border-[var(--border-strong)] px-3 py-1"
                    >
                      {u.status === "active" ? "Suspend" : "Activate"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateAdmin}
            className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 lg:col-span-5"
          >
            <h2 className="text-base font-semibold text-[var(--fg)]">
              Provision New Staff / Admin Account
            </h2>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Staff Name"
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@yourdomain.com"
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Strong password (8+ chars, alphanumeric)"
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as Exclude<UserRole, "customer">)
              }
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            >
              <option value="support_agent">support_agent</option>
              <option value="catalog_editor">catalog_editor</option>
              <option value="admin">admin</option>
              <option value="super_admin">super_admin</option>
            </select>
            {msg && <p className="text-[var(--accent-strong)]">{msg}</p>}
            {err && <p className="text-red-300">{err}</p>}
            <button
              type="submit"
              className="h-9 rounded-full bg-[var(--accent)] px-5 font-semibold text-[#030712]"
            >
              Create Staff Account
            </button>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          Admin Audit Logs ({logs.length})
        </h2>
        <div className="mt-3 max-h-96 overflow-y-auto space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-[var(--accent-strong)]">
                  {log.action}
                </span>{" "}
                · {log.actorEmail} ·{" "}
                <span className="text-[var(--muted)]">
                  {log.resourceType}:{log.resourceId}
                </span>
              </div>
              <time className="font-mono text-[11px] text-[var(--muted)]">
                {new Date(log.createdAt).toLocaleString("en-IN")}
              </time>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
