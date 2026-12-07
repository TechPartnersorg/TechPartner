"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

export function GsapScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
      gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.18,
          invalidateOnRefresh: true,
        },
      });
    }, bar);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#1677FF] via-[#00A8FF] to-[#00E5FF] shadow-[0_0_12px_var(--glow-cyan)]"
      />
    </div>
  );
}
