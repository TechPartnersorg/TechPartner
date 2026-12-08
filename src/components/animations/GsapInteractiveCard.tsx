"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { getGsap, isFinePointerDevice, prefersReducedMotion } from "@/lib/gsap";

type GsapInteractiveCardProps = {
  children: ReactNode;
  className?: string;
  href?: string;
  as?: "div" | "article";
  id?: string;
  tiltStrength?: number;
  liftY?: number;
  glowRadius?: number;
  glowOpacity?: number;
};

export function GsapInteractiveCard({
  children,
  className = "",
  href,
  as = "div",
  id,
  tiltStrength = 2.5,
  liftY = -4,
  glowRadius = 260,
  glowOpacity = 0.11,
}: GsapInteractiveCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    const glow = glowRef.current;
    if (!el || !glow || prefersReducedMotion() || !isFinePointerDevice()) {
      return;
    }

    const { gsap } = getGsap();
    const icons = Array.from(el.querySelectorAll<HTMLElement>("[data-gsap-icon]"));
    const arrows = Array.from(el.querySelectorAll<HTMLElement>("[data-gsap-arrow]"));

    gsap.set(el, { transformPerspective: 1000 });

    const onPointerEnter = () => {
      gsap.to(el, {
        y: liftY,
        scale: 1.008,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(glow, {
        opacity: 1,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });

      if (icons.length > 0) {
        gsap.to(icons, {
          scale: 1.06,
          rotate: -2,
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (arrows.length > 0) {
        gsap.to(arrows, {
          x: 2.5,
          y: -2.5,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      gsap.to(el, {
        rotateX: (0.5 - relY) * tiltStrength * 2,
        rotateY: (relX - 0.5) * tiltStrength * 2,
        duration: 0.42,
        ease: "power2.out",
        overwrite: "auto",
      });
      glow.style.setProperty("--card-mx", `${e.clientX - rect.left}px`);
      glow.style.setProperty("--card-my", `${e.clientY - rect.top}px`);
    };

    const onPointerLeave = () => {
      gsap.to(el, {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        scale: 1,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(glow, {
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });

      if (icons.length > 0) {
        gsap.to(icons, {
          scale: 1,
          rotate: 0,
          duration: 0.32,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (arrows.length > 0) {
        gsap.to(arrows, {
          x: 0,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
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
  }, [tiltStrength, liftY]);

  const innerOverlay = (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 opacity-0"
      style={{
        background: `radial-gradient(${glowRadius}px circle at var(--card-mx, 50%) var(--card-my, 50%), rgba(0, 229, 255, ${glowOpacity}), transparent 70%)`,
      }}
    />
  );

  const combinedClass = `relative overflow-hidden ${className}`;

  if (href) {
    return (
      <Link
        id={id}
        ref={cardRef as RefObject<HTMLAnchorElement>}
        href={href}
        className={combinedClass}
      >
        {innerOverlay}
        {children}
      </Link>
    );
  }

  if (as === "article") {
    return (
      <article
        id={id}
        ref={cardRef}
        className={combinedClass}
      >
        {innerOverlay}
        {children}
      </article>
    );
  }

  return (
    <div
      id={id}
      ref={cardRef as RefObject<HTMLDivElement>}
      className={combinedClass}
    >
      {innerOverlay}
      {children}
    </div>
  );
}
