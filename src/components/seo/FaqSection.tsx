import type { FaqItem } from "@/types/studio";
import { buildFaqJsonLd } from "@/lib/seo-schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";

type FaqSectionProps = {
  eyebrow?: string;
  heading: string;
  description?: string;
  faqs: FaqItem[];
  className?: string;
};

export function FaqSection({
  eyebrow = "Frequently Asked Questions",
  heading,
  description,
  faqs,
  className = "",
}: FaqSectionProps) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className={className}>
      <JsonLd data={buildFaqJsonLd(faqs)} />
      <div className="max-w-2xl">
        <Badge variant="outline">{eyebrow}</Badge>
        <h2 className="studio-section-title mt-3 font-semibold text-[var(--foreground)]">
          {heading}
        </h2>
        {description && (
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
            {description}
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {faqs.map((faq) => (
          <article
            key={faq.question}
            className="rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem]"
          >
            <h3 className="text-sm font-semibold leading-snug text-[var(--foreground)] sm:text-base">
              {faq.question}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
              {faq.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
