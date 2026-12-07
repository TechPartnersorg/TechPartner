type TechnologyBadgeProps = {
  label: string;
  size?: "sm" | "md";
};

export function TechnologyBadge({ label, size = "sm" }: TechnologyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 font-mono text-[var(--foreground-secondary)] transition-colors duration-200 hover:border-[var(--border-accent)] ${
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
    >
      {label}
    </span>
  );
}
