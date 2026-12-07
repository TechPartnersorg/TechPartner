import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type BaseProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  ariaLabel?: string;
};

type LinkButtonProps = BaseProps & {
  href: string;
  external?: boolean;
  onClick?: () => void;
};

type ActionButtonProps = BaseProps & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
};

export type StudioButtonProps = LinkButtonProps | ActionButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--primary)] text-[var(--primary-foreground)] border border-transparent hover:bg-[var(--primary-hover)] shadow-[0_12px_30px_-12px_var(--glow-charcoal)]",
  accent:
    "bg-[var(--accent)] text-[var(--accent-foreground)] border border-[var(--border-accent)] hover:bg-[var(--accent-hover)] shadow-[0_12px_32px_-10px_var(--glow-platinum)]",
  secondary:
    "bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]",
  outline:
    "bg-transparent text-[var(--foreground)] border border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]",
  ghost:
    "bg-transparent text-[var(--foreground)] border border-transparent hover:bg-[var(--surface)]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-xs tracking-[0.04em]",
  md: "min-h-11 px-5 py-2.5 text-sm tracking-[0.02em]",
  lg: "min-h-12 px-6 py-3 text-[15px] tracking-[0.015em] sm:px-7",
};

export function StudioButton(props: StudioButtonProps) {
  const {
    children,
    variant = "primary",
    size = "md",
    className = "",
    ariaLabel,
  } = props;

  const baseClass = `group relative inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  if (typeof props.href === "string") {
    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          onClick={props.onClick}
          className={baseClass}
        >
          {children}
        </a>
      );
    }

    if (props.href.startsWith("mailto:") || props.href.startsWith("tel:")) {
      return (
        <a
          href={props.href}
          aria-label={ariaLabel}
          onClick={props.onClick}
          className={baseClass}
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={props.href}
        aria-label={ariaLabel}
        onClick={props.onClick}
        className={baseClass}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-label={ariaLabel}
      className={baseClass}
    >
      {children}
    </button>
  );
}
