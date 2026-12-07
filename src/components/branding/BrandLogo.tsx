import Image from "next/image";
import { BRANDING_ASSETS } from "@/config/branding";

type BrandLogoProps = {
  variant?: "lockup" | "compact" | "primary" | "icon";
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  showSubtext?: boolean;
  className?: string;
};

const COMPACT_HEIGHT: Record<"sm" | "md" | "lg", string> = {
  sm: "h-6 w-auto sm:h-7",
  md: "h-7 w-auto sm:h-9",
  lg: "h-10 w-auto sm:h-12",
};

export function BrandLogo({
  variant = "lockup",
  size = "md",
  priority = false,
  showSubtext = false,
  className = "",
}: BrandLogoProps) {
  if (variant === "primary") {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <Image
          src={BRANDING_ASSETS.logo.primaryDark}
          alt="Web Design Studio"
          width={637}
          height={318}
          priority={priority}
          className="hidden h-auto w-44 object-contain dark:block sm:w-52"
        />
        <Image
          src={BRANDING_ASSETS.logo.primaryLight}
          alt="Web Design Studio"
          width={688}
          height={324}
          priority={priority}
          className="block h-auto w-44 object-contain dark:hidden sm:w-52"
        />
      </span>
    );
  }

  if (variant === "icon") {
    return (
      <span className={`inline-flex shrink-0 items-center ${className}`}>
        <Image
          src={BRANDING_ASSETS.icons.dark}
          alt="Web Design Studio icon"
          width={512}
          height={512}
          priority={priority}
          className="hidden h-10 w-10 rounded-xl object-contain dark:block"
        />
        <Image
          src={BRANDING_ASSETS.icons.light}
          alt="Web Design Studio icon"
          width={512}
          height={512}
          priority={priority}
          className="block h-10 w-10 rounded-xl object-contain dark:hidden"
        />
      </span>
    );
  }

  const compactMark = (
    <span className="relative inline-flex shrink-0 items-center">
      <Image
        src={BRANDING_ASSETS.logo.compactDark}
        alt="Web Design Studio W mark"
        width={610}
        height={260}
        priority={priority}
        className={`hidden object-contain dark:block ${COMPACT_HEIGHT[size]}`}
      />
      <Image
        src={BRANDING_ASSETS.logo.compactLight}
        alt="Web Design Studio W mark"
        width={550}
        height={250}
        priority={priority}
        className={`block object-contain dark:hidden ${COMPACT_HEIGHT[size]}`}
      />
    </span>
  );

  if (variant === "compact") {
    return <span className={`inline-flex items-center ${className}`}>{compactMark}</span>;
  }

  return (
    <span className={`inline-flex min-w-0 items-center gap-2 sm:gap-3 ${className}`}>
      {compactMark}
      <span aria-hidden="true" className="studio-vertical-glow h-6 shrink-0 sm:h-8" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground)] min-[375px]:text-xs min-[375px]:tracking-[0.11em] sm:text-sm sm:tracking-[0.14em]">
          Web Design Studio
        </span>
        {showSubtext && (
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--muted)] sm:block">
            Digital Architecture
          </span>
        )}
      </span>
    </span>
  );
}
