"use client";

import { useEffect, useRef } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type GsapGlowLineProps = {
  className?: string;
  once?: boolean;
};

export function GsapGlowLine({
  className = "",
  once = false,
}: GsapGlowLineProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      const pulse = () => {
        gsap.fromTo(
          el,
          { scaleX: 0.08, opacity: 0.2, transformOrigin: "center center" },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.95,
            ease: "expo.out",
            overwrite: "auto",
            clearProps: "transform,opacity",
          }
        );
      };

      const rect = el.getBoundingClientRect();
      if (
        rect.top < window.innerHeight * 0.98 &&
        rect.bottom > 0
      ) {
        pulse();
      } else {
        gsap.set(el, { scaleX: 0.08, opacity: 0.2 });
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top 97%",
        end: "bottom 3%",
        once,
        onEnter: pulse,
        onEnterBack: once ? undefined : pulse,
        onLeave: once
          ? undefined
          : () => gsap.to(el, { scaleX: 0.15, opacity: 0.2, duration: 0.2 }),
        onLeaveBack: once
          ? undefined
          : () => gsap.to(el, { scaleX: 0.15, opacity: 0.2, duration: 0.2 }),
      });
    }, el);

    return () => ctx.revert();
  }, [once]);

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className={`studio-separator-glow ${className}`}
    />
  );
}
