"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

export function PageTransition({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousPathnameRef = useRef<string | null>(null);
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    const isInitialLoad = previousPathnameRef.current === null;
    const isRouteChange = previousPathnameRef.current !== pathname;
    previousPathnameRef.current = pathname;

    if (pathname === "/" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (!window.location.hash && ((isInitialLoad && pathname === "/") || isRouteChange)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      const raf = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [pathname]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.88, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }, el);

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div ref={containerRef} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
