"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type GsapStaggerGridProps = {
  children: ReactNode;
  className?: string;
  stagger?: number;
  yOffset?: number;
  once?: boolean;
  refreshKey?: string | number;
};

export function GsapStaggerGrid({
  children,
  className = "",
  stagger = 0.06,
  yOffset = 34,
  once = false,
  refreshKey,
}: GsapStaggerGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      const items = Array.from(el.children) as HTMLElement[];
      if (items.length === 0) return;

      gsap.set(items, { transformPerspective: 950 });

      const inViewNow: HTMLElement[] = [];
      const belowFoldNow: HTMLElement[] = [];

      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (
          rect.top < window.innerHeight * 0.95 &&
          rect.bottom > window.innerHeight * 0.04
        ) {
          inViewNow.push(item);
        } else {
          belowFoldNow.push(item);
        }
      });

      if (belowFoldNow.length > 0) {
        gsap.set(belowFoldNow, {
          y: yOffset,
          opacity: 0,
          scale: 0.94,
          rotateX: 7,
        });
      }

      if (inViewNow.length > 0) {
        gsap.fromTo(
          inViewNow,
          { y: yOffset, opacity: 0, scale: 0.94, rotateX: 7 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotateX: 0,
            duration: 0.65,
            stagger: { each: stagger, from: "start" },
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform",
          }
        );
      }

      ScrollTrigger.batch(items, {
        interval: 0.09,
        batchMax: 5,
        start: "top 92%",
        end: "bottom 8%",
        once,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: yOffset, opacity: 0, scale: 0.93, rotateX: 8 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              rotateX: 0,
              duration: 0.65,
              stagger: { each: stagger, from: "start" },
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        },
        onLeave: once
          ? undefined
          : (batch) => {
              gsap.to(batch, {
                y: -20,
                opacity: 0.08,
                scale: 0.95,
                duration: 0.22,
                stagger: 0.02,
                overwrite: "auto",
              });
            },
        onEnterBack: once
          ? undefined
          : (batch) => {
              gsap.fromTo(
                batch,
                { y: -26, opacity: 0.08, scale: 0.94, rotateX: -6 },
                {
                  y: 0,
                  opacity: 1,
                  scale: 1,
                  rotateX: 0,
                  duration: 0.6,
                  stagger: { each: stagger, from: "end" },
                  ease: "power3.out",
                  overwrite: "auto",
                  clearProps: "transform",
                }
              );
            },
        onLeaveBack: once
          ? undefined
          : (batch) => {
              gsap.to(batch, {
                y: 22,
                opacity: 0.08,
                scale: 0.95,
                duration: 0.22,
                stagger: 0.02,
                overwrite: "auto",
              });
            },
      });
    }, el);

    return () => ctx.revert();
  }, [stagger, yOffset, once, refreshKey]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
