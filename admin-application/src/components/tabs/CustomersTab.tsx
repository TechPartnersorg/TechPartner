"use client";

import { useEffect, useState } from "react";
import type {
  AccountStatus,
  CustomerProjectSummary,
  ProjectStatus,
  SafeUserProfile,
} from "@wds/shared";

type CustomerRow = SafeUserProfile & {
  inquiryCount: number;
  projectCount: number;
  completedProjectCount: number;
};

type AdminProjectRow = CustomerProjectSummary & {
  customerUserId: string;
  customerName: string;
  customerEmail: string;
};

export function CustomersTab() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [projects, setProjects] = useState<AdminProjectRow[]>([]);
  const [msg, setMsg] = useState("");

  // New project form
  const [customerId, setCustomerId] = useState("");
  const [title, setTitle] = useState("");
  const [projectType, setProjectType] = useState("Custom Website Development");
  const [projStatus, setProjStatus] = useState<ProjectStatus>("completed");

  const loadAll = async () => {
    const res = await fetch("/api/customers");
    if (!res.ok) return;
    const data = (await res.json()) as {
      customers: CustomerRow[];
      projects: AdminProjectRow[];
    };
    setCustomers(data.customers || []);
    setProjects(data.projects || []);
    if (!customerId && data.customers?.length) {
      setCustomerId(data.customers[0].id);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/customers")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            customers: CustomerRow[];
            projects: AdminProjectRow[];
          } | null
        ) => {
          if (!active || !data) return;
          setCustomers(data.customers || []);
          setProjects(data.projects || []);
          if (data.customers?.length) {
            setCustomerId(data.customers[0].id);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleStatus = async (cust: CustomerRow) => {
    const next: AccountStatus = cust.status === "active" ? "suspended" : "active";
    const res = await fetch(`/api/customers/${encodeURIComponent(cust.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      setMsg(`Updated ${cust.email} to ${next}.`);
      await loadAll();
    }
  };

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !title.trim()) return;
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerUserId: customerId,
        title,
        projectType,
        status: projStatus,
      }),
    });
    if (res.ok) {
      setMsg("Project created and linked to customer.");
      setTitle("");
      await loadAll();
    }
  };

  const updateProjectStatus = async (projectId: string, status: ProjectStatus) => {
    const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMsg("Project status updated.");
      await loadAll();
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {msg && (
        <p className="rounded-xl border border-[var(--border-strong)] bg-[rgba(0,168,255,0.12)] px-4 py-2 text-[var(--accent-strong)]">
          {msg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Customer Accounts ({customers.length})
          </h2>
          {customers.length === 0 ? (
            <p className="mt-3 text-[var(--muted)]">
              No public customer accounts registered yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5"
                >
                  <div>
                    <p className="font-semibold text-[var(--fg)]">
                      {c.name} ({c.email})
                    </p>
                    <p className="text-[var(--muted)]">
                      {c.inquiryCount} inquiries · {c.projectCount} projects (
                      {c.completedProjectCount} completed) · Status: {c.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStatus(c)}
                    className="rounded-full border border-[var(--border-strong)] px-3 py-1 font-medium text-[var(--accent-strong)]"
                  >
                    {c.status === "active" ? "Suspend" : "Activate"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={createProject}
          className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5 lg:col-span-5"
        >
          <h2 className="text-base font-semibold text-[var(--fg)]">
            Create / Assign Customer Project
          </h2>
          <p className="text-[var(--muted)]">
            Marking a project completed enables that verified customer to submit a
            moderated review.
          </p>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Customer</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            >
              {customers.length === 0 ? (
                <option value="">No customers yet</option>
              ) : (
                customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.email})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[var(--muted)]">Project Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Client Storefront Launch"
              className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[var(--muted)]">Type</label>
              <input
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[var(--muted)]">Initial Status</label>
              <select
                value={projStatus}
                onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[var(--fg)]"
              >
                <option value="pending">pending</option>
                <option value="in_progress">in_progress</option>
                <option value="completed">completed</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!customerId}
            className="h-9 rounded-full bg-[var(--accent)] px-5 font-semibold text-[#030712] disabled:opacity-50"
          >
            Create Project
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--elevated)] p-5">
        <h2 className="text-base font-semibold text-[var(--fg)]">
          All Client Projects ({projects.length})
        </h2>
        <div className="mt-3 space-y-2">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <div>
                <span className="font-semibold text-[var(--fg)]">{p.title}</span> ·{" "}
                <span className="text-[var(--muted)]">
                  {p.customerName} ({p.customerEmail})
                </span>
              </div>
              <select
                value={p.status}
                onChange={(e) =>
                  updateProjectStatus(p.id, e.target.value as ProjectStatus)
                }
                className="h-8 rounded border border-[var(--border)] bg-[var(--elevated)] px-2 text-[var(--fg)]"
              >
                <option value="pending">pending</option>
                <option value="in_progress">in_progress</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
