import { studioConfig } from "@/config/studio";
import type { ContactFormValues } from "@/types/studio";

export type ContactSubmissionResult =
  | { mode: "api"; ok: true; message: string }
  | { mode: "api"; ok: false; message: string }
  | { mode: "direct-dispatch"; ok: true; message: string };

export function formatInquirySummary(values: ContactFormValues): string {
  const lines = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Project Type: ${values.projectType}`,
    `Budget Range: ${values.budget}`,
  ];
  if (values.websiteSlug) {
    lines.push(`Selected Website: ${values.websiteSlug}`);
  }
  if (values.packageName) {
    lines.push(`Selected Package: ${values.packageName}`);
  }
  lines.push("", "Project Brief:", values.message);
  return lines.join("\n");
}

/**
 * Clean contact submission adapter.
 * - If NEXT_PUBLIC_CONTACT_ENDPOINT is configured, dispatches a JSON POST request.
 * - Otherwise returns a transparent 'direct-dispatch' state so the UI presents
 *   truthful Email / WhatsApp / Copy Brief handoff without faking a backend response.
 */
export async function submitStudioInquiry(
  values: ContactFormValues
): Promise<ContactSubmissionResult> {
  const endpoint = studioConfig.contact.endpoint;

  if (!endpoint) {
    return {
      mode: "direct-dispatch",
      ok: true,
      message:
        "Your structured inquiry brief is prepared. Choose Email or WhatsApp below to send it directly to the studio.",
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...values,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      return {
        mode: "api",
        ok: false,
        message: "The inquiry endpoint returned an error. Please use WhatsApp or Email directly.",
      };
    }

    return {
      mode: "api",
      ok: true,
      message: "Your inquiry has been delivered. Expect a personal reply within 24 hours.",
    };
  } catch {
    return {
      mode: "api",
      ok: false,
      message: "Network issue while sending inquiry. Please use WhatsApp or Email directly.",
    };
  }
}
