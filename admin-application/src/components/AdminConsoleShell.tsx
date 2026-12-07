"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Globe,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareCheck,
  Shield,
  Users,
} from "lucide-react";
import type { SafeUserProfile } from "@wds/shared";
import { AdminLoginView } from "@/components/AdminLoginView";
import { AnalyticsTab } from "@/components/tabs/AnalyticsTab";
import { CustomersTab } from "@/components/tabs/CustomersTab";
import { InquiriesTab } from "@/components/tabs/InquiriesTab";
import { OverviewTab } from "@/components/tabs/OverviewTab";
import { PricingTab } from "@/components/tabs/PricingTab";
import { ReviewsTab } from "@/components/tabs/ReviewsTab";
import { SecurityTab } from "@/components/tabs/SecurityTab";
import { WebsitesTab } from "@/components/tabs/WebsitesTab";

type TabId =
  | "overview"
  | "websites"
  | "pricing"
  | "inquiries"
  | "reviews"
  | "customers"
  | "analytics"
  | "security";

const NAV_TABS: Array<{
  id: TabId;
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Dashboard", Icon: LayoutDashboard },
  { id: "websites", label: "Websites", Icon: Globe },
  { id: "pricing", label: "Pricing & Plans", Icon: IndianRupee },
  { id: "inquiries", label: "Inquiries & Quotes", Icon: Mail },
  { id: "reviews", label: "Reviews", Icon: MessageSquareCheck },
  { id: "customers", label: "Customers & Projects", Icon: Users },
  { id: "analytics", label: "Analytics", Icon: BarChart3 },
  { id: "security", label: "Security & Audit", Icon: Shield },
];

export function AdminConsoleShell({
  initialUser,
}: {
  initialUser: SafeUserProfile | null;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SafeUserProfile | null>(initialUser);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const handleLoginSuccess = async () => {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = (await res.json()) as { user: SafeUserProfile };
      setUser(data.user);
      router.refresh();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  };

  if (!user) {
    return <AdminLoginView onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-b border-[var(--border)] bg-[var(--surface)] p-4 lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-strong)]">
              Web Design Studio
            </p>
            <h1 className="text-base font-semibold text-[var(--fg)]">
              Admin Console
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--fg)] lg:hidden"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:mt-6 lg:flex-col lg:overflow-visible">
          {NAV_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                activeTab === id
                  ? "bg-[rgba(0,168,255,0.16)] text-[var(--accent-strong)] border border-[var(--border-strong)]"
                  : "text-[var(--muted)] hover:bg-[var(--elevated)] hover:text-[var(--fg)] border border-transparent"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-8 hidden border-t border-[var(--border)] pt-4 text-xs lg:block">
          <p className="font-semibold text-[var(--fg)]">{user.name}</p>
          <p className="truncate text-[var(--muted)]">{user.email}</p>
          <p className="mt-1 font-mono text-[10px] uppercase text-[var(--accent-strong)]">
            Role: {user.role}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--elevated)] py-2 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        {activeTab === "overview" && <OverviewTab />}
        {activeTab === "websites" && <WebsitesTab />}
        {activeTab === "pricing" && <PricingTab />}
        {activeTab === "inquiries" && <InquiriesTab />}
        {activeTab === "reviews" && <ReviewsTab />}
        {activeTab === "customers" && <CustomersTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "security" && <SecurityTab currentUser={user} />}
      </main>
    </div>
  );
}
