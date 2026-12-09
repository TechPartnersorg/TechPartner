import { studioConfig } from "@/config/studio";
import { formatINR } from "@/lib/format";

export type InquiryEmailPayload = {
  inquiryId: string;
  createdAt: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  budgetRange: string;
  categoryName?: string;
  websiteName?: string;
  packageName?: string;
  technologyPreferences?: string[];
  message: string;
  sourcePath?: string;
  quotation?: {
    quoteNumber: string;
    oneTimeTotal: number;
    recurringMonthlyTotal: number;
    recurringAnnualTotal: number;
  } | null;
};

export type EmailSendResult = {
  sent: boolean;
  skipped?: boolean;
  emailId?: string;
  error?: string;
};

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM_EMAIL = "TechPartners <onboarding@resend.dev>";
const REQUEST_TIMEOUT_MS = 8000;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInquiryEmailContent(payload: InquiryEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const subjectPrefix = payload.websiteName
    ? `${payload.websiteName} (${payload.projectType})`
    : payload.categoryName
      ? `${payload.categoryName} — ${payload.projectType}`
      : payload.projectType;
  const subject = `[${payload.inquiryId}] New Inquiry: ${subjectPrefix} — ${payload.name}`;

  const rows: Array<[string, string]> = [
    ["Inquiry Reference", payload.inquiryId],
    ["Submitted At", payload.createdAt],
    ["Client Name", payload.name],
    ["Client Email", payload.email],
    ...(payload.phone ? [["Phone / WhatsApp", payload.phone] as [string, string]] : []),
    ["Project Type", payload.projectType],
    ["Estimated Budget", payload.budgetRange],
    ...(payload.categoryName
      ? [["Selected Category", payload.categoryName] as [string, string]]
      : []),
    ...(payload.websiteName
      ? [["Selected Project", payload.websiteName] as [string, string]]
      : []),
    ...(payload.packageName
      ? [["Selected Package", payload.packageName] as [string, string]]
      : []),
    ...(payload.technologyPreferences && payload.technologyPreferences.length > 0
      ? [
          [
            "Tech Preferences",
            payload.technologyPreferences.join(", "),
          ] as [string, string],
        ]
      : []),
    ...(payload.sourcePath
      ? [["Source Route", payload.sourcePath] as [string, string]]
      : []),
  ];

  if (payload.quotation) {
    rows.push(
      ["Quotation Number", payload.quotation.quoteNumber],
      ["One-Time Total", formatINR(payload.quotation.oneTimeTotal)]
    );
    if (payload.quotation.recurringMonthlyTotal > 0) {
      rows.push([
        "Monthly Maintenance",
        `${formatINR(payload.quotation.recurringMonthlyTotal)}/mo`,
      ]);
    }
    if (payload.quotation.recurringAnnualTotal > 0) {
      rows.push([
        "Annual Maintenance",
        `${formatINR(payload.quotation.recurringAnnualTotal)}/yr`,
      ]);
    }
  }

  const text = [
    `TechPartners — New Project Inquiry Brief`,
    `========================================`,
    ...rows.map(([label, val]) => `${label}: ${val}`),
    ``,
    `Project Requirements & Goals:`,
    payload.message,
  ].join("\n");

  const tableRowsHtml = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#334155;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f4f7fe;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#071124;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #dbe4f3;border-radius:16px;overflow:hidden;">
      <div style="padding:20px 24px;background:linear-gradient(135deg,#030712 0%,#0a1222 100%);color:#f5f8ff;border-bottom:2px solid #00a8ff;">
        <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#00e5ff;font-weight:700;">TechPartners Studio</div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:600;">New Project Inquiry Brief</h1>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.5;">
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div style="margin-top:18px;padding:14px 16px;background:#f8faff;border:1px solid #dbe4f3;border-radius:12px;">
          <div style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#4b5e7e;font-weight:700;margin-bottom:6px;">Project Requirements &amp; Goals</div>
          <div style="font-size:13px;line-height:1.6;color:#071124;white-space:pre-wrap;">${escapeHtml(payload.message)}</div>
        </div>
      </div>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}

export async function sendInquiryEmail(
  payload: InquiryEmailPayload,
  options?: { apiKey?: string; from?: string; to?: string }
): Promise<EmailSendResult> {
  const apiKey = (options?.apiKey ?? process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) {
    return { sent: false, skipped: true };
  }

  const from = (
    options?.from ??
    process.env.RESEND_FROM_EMAIL ??
    DEFAULT_FROM_EMAIL
  ).trim();
  const to = (
    options?.to ??
    process.env.RESEND_TO_EMAIL ??
    studioConfig.contact.email
  ).trim();

  const { subject, text, html } = buildInquiryEmailContent(payload);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: payload.email,
        subject,
        html,
        text,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      id?: string;
      message?: string;
      name?: string;
    } | null;

    if (!response.ok) {
      return {
        sent: false,
        error: data?.message || `Resend returned HTTP ${response.status}`,
      };
    }

    return {
      sent: true,
      emailId: data?.id,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected Resend network failure";
    return {
      sent: false,
      error: message,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
