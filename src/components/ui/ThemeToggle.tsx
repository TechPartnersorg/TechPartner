"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { ThemePreference } from "@/types/studio";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

type ThemeToggleProps = {
  idPrefix?: string;
  showLabels?: boolean;
  compact?: boolean;
};

export function ThemeToggle({
  idPrefix = "header",
  showLabels = false,
  compact = false,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (compact) {
    const activePref = mounted ? theme : "system";
    const nextPref: ThemePreference =
      activePref === "system" ? "light" : activePref === "light" ? "dark" : "system";
    const CurrentIcon =
      activePref === "light" ? Sun : activePref === "dark" ? Moon : Monitor;

    return (
      <button
        type="button"
        onClick={() => setTheme(nextPref)}
        aria-label={`Theme: ${activePref}. Switch to ${nextPref} theme`}
        title={`Theme: ${activePref} (tap to cycle)`}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/90 text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
      >
        <CurrentIcon className="h-4 w-4" strokeWidth={1.8} />
      </button>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={`inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/85 p-1 backdrop-blur-md ${
        showLabels ? "w-full justify-between" : ""
      }`}
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const isActive = mounted ? theme === value : value === "system";
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-full transition-colors duration-200 focus-visible:outline-none ${
              showLabels
                ? "min-h-11 flex-1 px-3 py-2 text-xs font-medium"
                : "h-9 w-9"
            } ${
              isActive
                ? "text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`theme-active-${idPrefix}`}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-full border border-[var(--border-accent)] bg-[var(--background-elevated)] shadow-sm"
              />
            )}
            <Icon className="relative z-10 h-4 w-4" strokeWidth={1.75} />
            {showLabels && (
              <span className="relative z-10 capitalize">{value}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
