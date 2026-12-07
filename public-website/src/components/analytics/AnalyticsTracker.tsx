"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SESSION_STORAGE_KEY = "wds_analytics_sid";

function getOrCreateSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `${Date.now()}`;
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;

    const sessionId = getOrCreateSessionId();
    const isProjectDetail =
      pathname.startsWith("/websites/") && pathname.split("/").length >= 3;
    const websiteSlug = isProjectDetail
      ? pathname.slice("/websites/".length).split("/")[0]
      : undefined;

    const eventType = isProjectDetail
      ? "project_view"
      : pathname.startsWith("/services")
        ? "service_view"
        : "page_view";

    const payload = JSON.stringify({
      sessionId,
      eventType,
      path: pathname,
      websiteSlug,
      referrer: document.referrer || undefined,
    });

    fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Non-blocking telemetry
    });
  }, [pathname]);

  return null;
}
