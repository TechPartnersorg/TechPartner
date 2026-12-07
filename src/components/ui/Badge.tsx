import type { ReactNode } from "react";

type BadgeVariant = "default" | "accent" | "outline" | "charcoal";

type BadgeProps = {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
};

const variantClasses: Record<BadgeVariant, string> = {
  default:
    "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)]",
  accent:
    "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-[0_0_14px_-6px_var(--glow-neon)]",
  outline:
    "border-[var(--border-strong)] bg-transparent text-[var(--muted)]",
  charcoal:
    "border-[var(--border-strong)] bg-[var(--background-secondary)]/90 text-[var(--foreground)]",
};

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.06em] uppercase transition-colors ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
