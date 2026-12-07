"use client";

import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/format";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type AnimatedINRProps = {
  value: number;
  className?: string;
};

export function AnimatedINR({ value, className = "" }: AnimatedINRProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (currentRef.current === value) return;

    if (prefersReducedMotion()) {
      currentRef.current = value;
      const timer = window.setTimeout(() => setDisplayValue(value), 0);
      return () => window.clearTimeout(timer);
    }

    const { gsap } = getGsap();
    const proxy = { amount: currentRef.current };
    const tween = gsap.to(proxy, {
      amount: value,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        const rounded = Math.round(proxy.amount);
        currentRef.current = rounded;
        setDisplayValue(rounded);
      },
      onComplete: () => {
        currentRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      tween.kill();
    };
  }, [value]);

  return <span className={className}>{formatINR(displayValue)}</span>;
}
