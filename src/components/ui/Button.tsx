"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { getGsap, isFinePointerDevice, prefersReducedMotion } from "@/lib/gsap";

type ButtonVariant = "primary" | "accent" | "neon" | "secondary" | "outline" | "ghost";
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
    "bg-[var(--primary)] text-[var(--primary-foreground)] border border-transparent hover:bg-[var(--primary-hover)] shadow-[0_0_24px_-6px_var(--glow-neon)] hover:shadow-[0_0_32px_-4px_var(--glow-cyan)]",
  accent:
    "bg-[var(--accent)] text-[var(--accent-foreground)] border border-[var(--border-accent)] hover:bg-[var(--accent-hover)] shadow-[0_0_24px_-6px_var(--glow-neon)] hover:shadow-[0_0_32px_-4px_var(--glow-cyan)]",
  neon:
    "bg-[var(--background-secondary)] text-[var(--foreground)] border border-[var(--accent)] hover:border-[var(--accent-strong)] hover:bg-[var(--surface-secondary)] shadow-[0_0_20px_-4px_var(--glow-neon)] hover:shadow-[0_0_28px_-2px_var(--glow-cyan)]",
  secondary:
    "bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-secondary)]",
  outline:
    "bg-transparent text-[var(--foreground)] border border-[var(--border-strong)] hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)]",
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

  const btnRef = useRef<HTMLElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = btnRef.current;
    const sheen = sheenRef.current;
    if (!el || !sheen || prefersReducedMotion() || !isFinePointerDevice()) {
      return;
    }

    const { gsap } = getGsap();

    const onPointerEnter = () => {
      gsap.to(el, {
        scale: 1.03,
        duration: 0.3,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.fromTo(
        sheen,
        { xPercent: -135, opacity: 0.75 },
        { xPercent: 235, opacity: 0, duration: 0.62, ease: "power2.out", overwrite: "auto" }
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
      const offsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
      gsap.to(el, {
        x: offsetX,
        y: offsetY,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const onPointerLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.32,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      gsap.set(el, { clearProps: "transform" });
    };
  }, []);

  const baseClass = `group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium whitespace-nowrap transition-colors duration-300 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  const sheenOverlay = (
    <span
      ref={sheenRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0"
    />
  );

  if (typeof props.href === "string") {
    if (props.external) {
      return (
        <a
          ref={btnRef as RefObject<HTMLAnchorElement>}
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          onClick={props.onClick}
          className={baseClass}
        >
          {sheenOverlay}
          {children}
        </a>
      );
    }

    if (props.href.startsWith("mailto:") || props.href.startsWith("tel:")) {
      return (
        <a
          ref={btnRef as RefObject<HTMLAnchorElement>}
          href={props.href}
          aria-label={ariaLabel}
          onClick={props.onClick}
          className={baseClass}
        >
          {sheenOverlay}
          {children}
        </a>
      );
    }

    return (
      <Link
        ref={btnRef as RefObject<HTMLAnchorElement>}
        href={props.href}
        aria-label={ariaLabel}
        onClick={props.onClick}
        className={baseClass}
      >
        {sheenOverlay}
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={btnRef as RefObject<HTMLButtonElement>}
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-label={ariaLabel}
      className={baseClass}
    >
      {sheenOverlay}
      {children}
    </button>
  );
}
