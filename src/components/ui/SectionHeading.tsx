import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: SectionHeadingProps) {
  if (align === "center") {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="accent">{eyebrow}</Badge>
        <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
          {title}
        </h2>
        {description && (
          <p className="studio-lead-text mt-4 text-[var(--muted)]">
            {description}
          </p>
        )}
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <Badge variant="accent">{eyebrow}</Badge>
        <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
          {title}
        </h2>
        {description && (
          <p className="studio-lead-text mt-4 text-[var(--muted)]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
