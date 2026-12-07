"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type RevealDirection = "up" | "down" | "left" | "right" | "scale";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  direction?: RevealDirection;
  once?: boolean;
  className?: string;
};

export function Reveal({
  children,
  delay = 0,
  yOffset = 28,
  direction = "up",
  once = false,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      const initialVars: gsap.TweenVars =
        direction === "left"
          ? { x: -32, y: 0, scale: 0.98 }
          : direction === "right"
            ? { x: 32, y: 0, scale: 0.98 }
            : direction === "scale"
              ? { x: 0, y: 14, scale: 0.92 }
              : direction === "down"
                ? { x: 0, y: -yOffset, scale: 0.97 }
                : { x: 0, y: yOffset, scale: 0.97 };

      const playEnter = (fromBottom: boolean, animDelay: number) => {
        const enterVars =
          direction === "up" && !fromBottom
            ? { x: 0, y: -Math.min(yOffset, 26), scale: 0.97 }
            : initialVars;

        gsap.fromTo(
          el,
          { ...enterVars, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: fromBottom ? 0.68 : 0.6,
            delay: animDelay,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform",
          }
        );
      };

      const rect = el.getBoundingClientRect();
      const initiallyInView =
        rect.top < window.innerHeight * 0.94 &&
        rect.bottom > window.innerHeight * 0.04;

      if (!initiallyInView) {
        gsap.set(el, { ...initialVars, opacity: 0 });
      } else {
        playEnter(true, delay);
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        end: "bottom 8%",
        once,
        onEnter: () => playEnter(true, delay),
        onLeave: once
          ? undefined
          : () => {
              gsap.to(el, {
                y: direction === "left" || direction === "right" ? 0 : -18,
                opacity: 0.08,
                scale: 0.97,
                duration: 0.22,
                overwrite: "auto",
              });
            },
        onEnterBack: once ? undefined : () => playEnter(false, 0),
        onLeaveBack: once
          ? undefined
          : () => {
              gsap.to(el, {
                y: direction === "left" || direction === "right" ? 0 : 20,
                opacity: 0.08,
                scale: 0.97,
                duration: 0.22,
                overwrite: "auto",
              });
            },
      });
    }, el);

    return () => ctx.revert();
  }, [delay, yOffset, direction, once]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
