import { randomUUID } from "node:crypto";
import type {
  AnalyticsSummaryReport,
  AnalyticsTimeRange,
} from "../../types.ts";
import { sanitizePlainText, sanitizeSlug } from "../../validation.ts";
import {
  categorizeBrowser,
  categorizeDevice,
  hashDailyVisitor,
  hashSessionToken,
  isLikelyBotUserAgent,
} from "../crypto.ts";
import { toBool, type DatabaseClient } from "../db/client.ts";

function classifyRouteGroup(pathname: string): string {
  if (pathname === "/") return "home";
  if (pathname === "/websites") return "portfolio";
  if (pathname.startsWith("/websites/")) return "project_detail";
  if (pathname.startsWith("/services")) return "services";
  if (pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/about")) return "about";
  if (pathname.startsWith("/reviews")) return "reviews";
  return "other";
}

function normalizeTrackPath(rawPath: string): string {
  const cleaned = sanitizePlainText(rawPath, 240).split("?")[0].split("#")[0];
  if (!cleaned || !cleaned.startsWith("/")) return "/";
  if (cleaned.length > 1 && cleaned.endsWith("/")) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

function extractReferrerDomain(referrer?: string | null): string | null {
  if (!referrer) return null;
  try {
    const parsed = new URL(referrer);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.hostname.slice(0, 120);
  } catch {
    return null;
  }
}

export type RecordAnalyticsInput = {
  sessionId?: string | null;
  eventType:
    | "page_view"
    | "project_view"
    | "service_view"
    | "quote_calculated"
    | "inquiry_submitted";
  path: string;
  websiteSlug?: string | null;
  referrer?: string | null;
  ip: string;
  userAgent: string;
};

export async function recordAnalyticsEvent(
  db: DatabaseClient,
  input: RecordAnalyticsInput
): Promise<{ sessionId: string; recorded: boolean; filteredBot: boolean }> {
  const isBot = isLikelyBotUserAgent(input.userAgent);
  const path = normalizeTrackPath(input.path);
  const routeGroup = classifyRouteGroup(path);
  const now = new Date();
  const nowIso = now.toISOString();
  const dateKey = nowIso.slice(0, 10);
  const visitorHash = hashDailyVisitor(input.ip, input.userAgent, dateKey);

  let websiteSlug = input.websiteSlug ? sanitizeSlug(input.websiteSlug, 80) : null;
  if (!websiteSlug && path.startsWith("/websites/")) {
    websiteSlug = sanitizeSlug(path.slice("/websites/".length).split("/")[0], 80);
  }

  let websiteId: string | null = null;
  if (websiteSlug) {
    const site = await db.queryOne<{ id: string }>(
      "SELECT id FROM websites WHERE slug = $1",
      [websiteSlug]
    );
    websiteId = site?.id ?? null;
  }

  const clientSessionId = sanitizePlainText(input.sessionId ?? "", 120) || randomUUID();
  const sessionTokenHash = hashSessionToken(clientSessionId);

  return db.transaction(async (tx) => {
    const existingSession = await tx.queryOne<{
      id: string;
      started_at: string;
      pageview_count: number;
    }>(
      "SELECT id, started_at, pageview_count FROM analytics_sessions WHERE session_token_hash = $1",
      [sessionTokenHash]
    );

    let dbSessionId: string;

    if (!existingSession) {
      dbSessionId = randomUUID();
      const priorSession = await tx.queryOne<{ id: string }>(
        "SELECT id FROM analytics_sessions WHERE visitor_hash = $1 LIMIT 1",
        [visitorHash]
      );
      const isReturning = Boolean(priorSession);
      const initialPageViews =
        input.eventType === "page_view" ||
        input.eventType === "project_view" ||
        input.eventType === "service_view"
          ? 1
          : 0;

      await tx.execute(
        `INSERT INTO analytics_sessions (
          id, visitor_hash, session_token_hash, is_returning,
          device_type, browser_family, referrer_domain, landing_path,
          started_at, last_seen_at, duration_seconds, pageview_count
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,0,$11)`,
        [
          dbSessionId,
          visitorHash,
          sessionTokenHash,
          isReturning,
          categorizeDevice(input.userAgent),
          categorizeBrowser(input.userAgent),
          extractReferrerDomain(input.referrer),
          path,
          nowIso,
          nowIso,
          initialPageViews,
        ]
      );
    } else {
      dbSessionId = existingSession.id;
      const startedMs = new Date(existingSession.started_at).getTime();
      const durationSec = Number.isFinite(startedMs)
        ? Math.max(0, Math.min(86_400, Math.round((now.getTime() - startedMs) / 1000)))
        : 0;
      const incrementPageView =
        input.eventType === "page_view" ||
        input.eventType === "project_view" ||
        input.eventType === "service_view"
          ? 1
          : 0;

      await tx.execute(
        `UPDATE analytics_sessions
         SET last_seen_at = $1,
             duration_seconds = $2,
             pageview_count = pageview_count + $3
         WHERE id = $4`,
        [nowIso, durationSec, incrementPageView, dbSessionId]
      );
    }

    await tx.execute(
      `INSERT INTO analytics_events (
        id, session_id, event_type, path, route_group,
        website_id, website_slug, is_bot, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        randomUUID(),
        dbSessionId,
        input.eventType,
        path,
        routeGroup,
        websiteId,
        websiteSlug,
        isBot,
        nowIso,
      ]
    );

    return {
      sessionId: clientSessionId,
      recorded: true,
      filteredBot: isBot,
    };
  });
}

export function resolveAnalyticsDateWindow(
  preset: AnalyticsTimeRange,
  customFrom?: string | null,
  customTo?: string | null,
  now = new Date()
): { preset: AnalyticsTimeRange; fromIso: string; toIso: string } {
  const endOfToday = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );
  const startOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );

  switch (preset) {
    case "today":
      return {
        preset,
        fromIso: startOfToday.toISOString(),
        toIso: endOfToday.toISOString(),
      };
    case "yesterday": {
      const yStart = new Date(startOfToday.getTime() - 86_400_000);
      const yEnd = new Date(startOfToday.getTime() - 1);
      return {
        preset,
        fromIso: yStart.toISOString(),
        toIso: yEnd.toISOString(),
      };
    }
    case "7d":
      return {
        preset,
        fromIso: new Date(startOfToday.getTime() - 6 * 86_400_000).toISOString(),
        toIso: endOfToday.toISOString(),
      };
    case "30d":
      return {
        preset,
        fromIso: new Date(startOfToday.getTime() - 29 * 86_400_000).toISOString(),
        toIso: endOfToday.toISOString(),
      };
    case "90d":
      return {
        preset,
        fromIso: new Date(startOfToday.getTime() - 89 * 86_400_000).toISOString(),
        toIso: endOfToday.toISOString(),
      };
    case "custom": {
      const parsedFrom = customFrom ? new Date(customFrom) : null;
      const parsedTo = customTo ? new Date(customTo) : null;
      if (
        parsedFrom &&
        parsedTo &&
        !Number.isNaN(parsedFrom.getTime()) &&
        !Number.isNaN(parsedTo.getTime()) &&
        parsedFrom <= parsedTo
      ) {
        const normalizedTo = new Date(
          Date.UTC(
            parsedTo.getUTCFullYear(),
            parsedTo.getUTCMonth(),
            parsedTo.getUTCDate(),
            23,
            59,
            59,
            999
          )
        );
        return {
          preset,
          fromIso: parsedFrom.toISOString(),
          toIso: normalizedTo.toISOString(),
        };
      }
      return {
        preset: "30d",
        fromIso: new Date(startOfToday.getTime() - 29 * 86_400_000).toISOString(),
        toIso: endOfToday.toISOString(),
      };
    }
  }
}

export async function getAnalyticsReport(
  db: DatabaseClient,
  options: {
    preset?: AnalyticsTimeRange;
    from?: string | null;
    to?: string | null;
  } = {}
): Promise<AnalyticsSummaryReport> {
  const window = resolveAnalyticsDateWindow(
    options.preset ?? "30d",
    options.from,
    options.to
  );

  const [sessionRows, eventRows, websiteRows] = await Promise.all([
    db.query<Record<string, unknown>>(
      `SELECT id, visitor_hash, is_returning, device_type, duration_seconds, pageview_count, started_at
       FROM analytics_sessions
       WHERE started_at >= $1 AND started_at <= $2 AND device_type != 'bot'`,
      [window.fromIso, window.toIso]
    ),
    db.query<Record<string, unknown>>(
      `SELECT e.session_id, e.event_type, e.path, e.route_group, e.website_slug, e.created_at, s.visitor_hash
       FROM analytics_events e
       JOIN analytics_sessions s ON s.id = e.session_id
       WHERE e.created_at >= $1 AND e.created_at <= $2 AND e.is_bot = $3 AND s.device_type != 'bot'`,
      [window.fromIso, window.toIso, false]
    ),
    db.query<{ slug: string; name: string }>(
      "SELECT slug, name FROM websites ORDER BY name ASC"
    ),
  ]);

  const uniqueVisitorSet = new Set<string>();
  const newVisitorSet = new Set<string>();
  const returningVisitorSet = new Set<string>();
  let totalDuration = 0;
  let singlePageSessions = 0;

  for (const s of sessionRows) {
    const vHash = String(s.visitor_hash);
    uniqueVisitorSet.add(vHash);
    if (toBool(s.is_returning)) {
      returningVisitorSet.add(vHash);
    } else {
      newVisitorSet.add(vHash);
    }
    totalDuration += Number(s.duration_seconds) || 0;
    if ((Number(s.pageview_count) || 0) <= 1) {
      singlePageSessions += 1;
    }
  }

  let totalPageViews = 0;
  let homepageViews = 0;
  let portfolioViews = 0;
  let projectDetailViews = 0;
  let servicePageViews = 0;
  let contactPageViews = 0;

  const pageViewStats = new Map<
    string,
    { views: number; visitors: Set<string> }
  >();
  const projectStats = new Map<
    string,
    { totalViews: number; visitors: Set<string>; quoteCalculations: number }
  >();
  for (const w of websiteRows) {
    projectStats.set(w.slug, {
      totalViews: 0,
      visitors: new Set<string>(),
      quoteCalculations: 0,
    });
  }

  const dailyMap = new Map<
    string,
    { pageViews: number; visitors: Set<string>; sessions: Set<string> }
  >();

  for (const ev of eventRows) {
    const evType = String(ev.event_type);
    const path = String(ev.path);
    const routeGroup = String(ev.route_group);
    const vHash = String(ev.visitor_hash);
    const sessionId = String(ev.session_id);
    const day = String(ev.created_at).slice(0, 10);
    const siteSlug = ev.website_slug ? String(ev.website_slug) : null;

    let dayEntry = dailyMap.get(day);
    if (!dayEntry) {
      dayEntry = { pageViews: 0, visitors: new Set(), sessions: new Set() };
      dailyMap.set(day, dayEntry);
    }
    dayEntry.visitors.add(vHash);
    dayEntry.sessions.add(sessionId);

    const isViewEvent =
      evType === "page_view" ||
      evType === "project_view" ||
      evType === "service_view";

    if (isViewEvent) {
      totalPageViews += 1;
      dayEntry.pageViews += 1;

      if (routeGroup === "home") homepageViews += 1;
      else if (routeGroup === "portfolio") portfolioViews += 1;
      else if (routeGroup === "project_detail") projectDetailViews += 1;
      else if (routeGroup === "services") servicePageViews += 1;
      else if (routeGroup === "contact") contactPageViews += 1;

      const pStat = pageViewStats.get(path) ?? {
        views: 0,
        visitors: new Set<string>(),
      };
      pStat.views += 1;
      pStat.visitors.add(vHash);
      pageViewStats.set(path, pStat);

      if (siteSlug) {
        const pr = projectStats.get(siteSlug) ?? {
          totalViews: 0,
          visitors: new Set<string>(),
          quoteCalculations: 0,
        };
        pr.totalViews += 1;
        pr.visitors.add(vHash);
        projectStats.set(siteSlug, pr);
      }
    } else if (evType === "quote_calculated" && siteSlug) {
      const pr = projectStats.get(siteSlug) ?? {
        totalViews: 0,
        visitors: new Set<string>(),
        quoteCalculations: 0,
      };
      pr.quoteCalculations += 1;
      projectStats.set(siteSlug, pr);
    }
  }

  const pageList = Array.from(pageViewStats.entries()).map(([path, stat]) => ({
    path,
    views: stat.views,
    uniqueVisitors: stat.visitors.size,
  }));

  const mostVisitedPages = [...pageList]
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);
  const leastVisitedPages = [...pageList]
    .sort((a, b) => a.views - b.views)
    .slice(0, 10);

  const websiteNameMap = new Map(websiteRows.map((w) => [w.slug, w.name]));
  const projectAnalytics = Array.from(projectStats.entries())
    .map(([websiteSlug, stat]) => ({
      websiteSlug,
      websiteName: websiteNameMap.get(websiteSlug) ?? websiteSlug,
      totalViews: stat.totalViews,
      uniqueVisitors: stat.visitors.size,
      quoteCalculations: stat.quoteCalculations,
    }))
    .sort((a, b) => b.totalViews - a.totalViews);

  const dailySeries = Array.from(dailyMap.entries())
    .sort(([dA], [dB]) => dA.localeCompare(dB))
    .map(([date, stat]) => ({
      date,
      pageViews: stat.pageViews,
      visitors: stat.visitors.size,
      sessions: stat.sessions.size,
    }));

  const sessionCount = sessionRows.length;

  return {
    range: {
      preset: window.preset,
      from: window.fromIso,
      to: window.toIso,
    },
    overview: {
      totalVisitors: sessionCount,
      uniqueVisitors: uniqueVisitorSet.size,
      totalPageViews,
      sessions: sessionCount,
      newVisitors: newVisitorSet.size,
      returningVisitors: returningVisitorSet.size,
      avgSessionDurationSeconds:
        sessionCount > 0 ? Math.round(totalDuration / sessionCount) : 0,
      bounceRatePercent:
        sessionCount > 0
          ? Math.round((singlePageSessions / sessionCount) * 100)
          : 0,
    },
    pageBreakdown: {
      homepageViews,
      portfolioViews,
      projectDetailViews,
      servicePageViews,
      contactPageViews,
    },
    mostVisitedPages,
    leastVisitedPages,
    projectAnalytics,
    dailySeries,
  };
}
