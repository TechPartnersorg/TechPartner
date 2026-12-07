type TechnologyBadgeProps = {
  label: string;
  size?: "sm" | "md";
};

export function TechnologyBadge({ label, size = "sm" }: TechnologyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 font-mono text-[var(--foreground-secondary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)] hover:shadow-[0_0_12px_-4px_var(--glow-neon)] ${
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
    >
      {label}
    </span>
  );
}
