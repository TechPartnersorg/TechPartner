"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type TextRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  triggerOnScroll?: boolean;
  once?: boolean;
};

/**
 * Splits text nodes into masked word spans strictly after client hydration so
 * Server Component JSX props crossing the RSC Flight boundary never cause
 * server/client hydration mismatches.
 */
function splitElementWordsForReveal(root: HTMLElement): () => void {
  const restorableClasses = new Map<HTMLElement, string>();
  const textReplacements: Array<{
    parent: Node;
    originalText: Text;
    insertedNodes: Node[];
  }> = [];

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      textNodes.push(current as Text);
    }
    current = walker.nextNode();
  }

  for (const textNode of textNodes) {
    const raw = textNode.nodeValue ?? "";
    const parent = textNode.parentNode;
    const parentEl = textNode.parentElement;
    if (!parent || !parentEl || !/\S/.test(raw)) continue;
    if (
      parentEl.closest(
        "svg, button, [aria-hidden='true'], .sr-only, .gsap-reveal-word"
      )
    ) {
      continue;
    }

    const inheritedGradientClasses: string[] = [];
    let ancestor: HTMLElement | null = parentEl;
    while (ancestor && ancestor !== root) {
      const cls = ancestor.className;
      if (typeof cls === "string" && cls.includes("metallic-accent-text")) {
        inheritedGradientClasses.push(cls);
        if (!restorableClasses.has(ancestor)) {
          restorableClasses.set(ancestor, cls);
          ancestor.className = cls
            .split(/\s+/)
            .filter((token) => token && token !== "metallic-accent-text")
            .join(" ");
        }
      }
      ancestor = ancestor.parentElement;
    }

    const inheritedClass = inheritedGradientClasses.join(" ").trim();
    const tokens = raw.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    const insertedNodes: Node[] = [];

    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        const spaceNode = document.createTextNode(token);
        fragment.appendChild(spaceNode);
        insertedNodes.push(spaceNode);
        continue;
      }

      const outer = document.createElement("span");
      outer.className =
        "inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]";

      const inner = document.createElement("span");
      inner.className = inheritedClass
        ? `gsap-reveal-word inline-block will-change-transform ${inheritedClass}`
        : "gsap-reveal-word inline-block will-change-transform";
      inner.textContent = token;

      outer.appendChild(inner);
      fragment.appendChild(outer);
      insertedNodes.push(outer);
    }

    if (insertedNodes.length > 0) {
      parent.replaceChild(fragment, textNode);
      textReplacements.push({ parent, originalText: textNode, insertedNodes });
    }
  }

  return () => {
    for (let i = textReplacements.length - 1; i >= 0; i -= 1) {
      const { parent, originalText, insertedNodes } = textReplacements[i];
      const anchor = insertedNodes[0];
      if (anchor && anchor.parentNode === parent) {
        parent.insertBefore(originalText, anchor);
      }
      for (const node of insertedNodes) {
        if (node.parentNode === parent) {
          parent.removeChild(node);
        }
      }
    }
    for (const [el, originalClass] of restorableClasses.entries()) {
      el.className = originalClass;
    }
  };
}

export function TextReveal({
  children,
  className = "",
  delay = 0,
  stagger = 0.036,
  triggerOnScroll = true,
  once = false,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const restoreSplit = splitElementWordsForReveal(el);
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      const words = Array.from(el.querySelectorAll<HTMLElement>(".gsap-reveal-word"));
      if (words.length === 0) return;

      const animateIn = (fromBottom: boolean, animDelay: number) => {
        gsap.fromTo(
          words,
          {
            yPercent: fromBottom ? 116 : -110,
            opacity: 0,
            skewY: fromBottom ? 3 : -2.5,
          },
          {
            yPercent: 0,
            opacity: 1,
            skewY: 0,
            duration: fromBottom ? 0.72 : 0.62,
            delay: animDelay,
            stagger: { each: stagger, from: fromBottom ? "start" : "end" },
            ease: "expo.out",
            overwrite: "auto",
            clearProps: "transform",
          }
        );
      };

      if (!triggerOnScroll) {
        animateIn(true, delay);
        return;
      }

      const rect = el.getBoundingClientRect();
      const initiallyInView =
        rect.top < window.innerHeight * 0.94 &&
        rect.bottom > window.innerHeight * 0.04;

      if (!initiallyInView) {
        gsap.set(words, { yPercent: 116, opacity: 0 });
      } else {
        animateIn(true, delay);
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        end: "bottom 8%",
        once,
        onEnter: () => animateIn(true, delay),
        onLeave: once
          ? undefined
          : () => {
              gsap.to(words, {
                yPercent: -85,
                opacity: 0.06,
                duration: 0.2,
                overwrite: "auto",
              });
            },
        onEnterBack: once ? undefined : () => animateIn(false, 0),
        onLeaveBack: once
          ? undefined
          : () => {
              gsap.to(words, {
                yPercent: 112,
                opacity: 0.06,
                duration: 0.2,
                overwrite: "auto",
              });
            },
      });
    }, el);

    return () => {
      ctx.revert();
      restoreSplit();
    };
  }, [delay, stagger, triggerOnScroll, once]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
