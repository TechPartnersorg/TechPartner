import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  }).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, salt, expected.length, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
    });
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

function getAnalyticsSaltSecret(): string {
  const configured =
    process.env.ANALYTICS_HASH_SECRET?.trim() ||
    process.env.AUTH_SESSION_SECRET?.trim();
  if (configured) return configured;
  // Ephemeral per-process fallback when unconfigured in local dev/tests; never persisted.
  return "wds-local-dev-ephemeral-salt";
}

/**
 * Generates a daily rotating privacy-preserving visitor hash.
 * Raw IP addresses are never persisted to the database.
 */
export function hashDailyVisitor(
  ip: string,
  userAgent: string,
  dateStr = new Date().toISOString().slice(0, 10)
): string {
  const normalizedIp = ip.trim() || "unknown";
  const uaBucket = categorizeBrowser(userAgent) + "|" + categorizeDevice(userAgent);
  return createHash("sha256")
    .update(`${getAnalyticsSaltSecret()}|${dateStr}|${normalizedIp}|${uaBucket}`)
    .digest("hex")
    .slice(0, 32);
}

export function hashIpForAudit(ip: string): string {
  const normalizedIp = ip.trim() || "unknown";
  return createHash("sha256")
    .update(`${getAnalyticsSaltSecret()}|audit|${normalizedIp}`)
    .digest("hex")
    .slice(0, 24);
}

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|headlesschrome|lighthouse|pingdom|uptime|curl|wget|python-requests|go-http-client|bytespider|petalbot|yandex|baidu|semrush|ahrefs|mj12bot|facebookexternalhit|twitterbot|whatsapp/i;

export function isLikelyBotUserAgent(userAgent: string): boolean {
  if (!userAgent || userAgent.trim().length < 8) return true;
  return BOT_PATTERN.test(userAgent);
}

export function categorizeDevice(
  userAgent: string
): "desktop" | "tablet" | "mobile" | "bot" {
  if (isLikelyBotUserAgent(userAgent)) return "bot";
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

export function categorizeBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (ua.includes("edg/")) return "Edge";
  if (ua.includes("opr/") || ua.includes("opera")) return "Opera";
  if (ua.includes("chrome/") && !ua.includes("edg/")) return "Chrome";
  if (ua.includes("firefox/")) return "Firefox";
  if (ua.includes("safari/") && !ua.includes("chrome/")) return "Safari";
  return "Other";
}
