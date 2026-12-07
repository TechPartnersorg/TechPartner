"use client";

import { cloneElement, Fragment, isValidElement, useEffect, useRef } from "react";
import type { ReactElement, ReactNode } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

type TextRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  triggerOnScroll?: boolean;
  once?: boolean;
};

type InlineElementProps = {
  children?: ReactNode;
  className?: string;
};

function renderSplitWords(
  node: ReactNode,
  keyPrefix: string,
  inheritedClass = ""
): ReactNode {
  if (node === null || node === undefined || typeof node === "boolean") {
    return null;
  }

  if (typeof node === "string" || typeof node === "number") {
    const tokens = String(node).split(/(\s+)/);
    return tokens.map((token, idx) => {
      if (!token) return null;
      if (/^\s+$/.test(token)) {
        return <Fragment key={`${keyPrefix}-sp-${idx}`}>{token}</Fragment>;
      }
      return (
        <span
          key={`${keyPrefix}-w-${idx}`}
          className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]"
        >
          <span
            className={`gsap-reveal-word inline-block will-change-transform ${inheritedClass}`.trim()}
          >
            {token}
          </span>
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <Fragment key={`${keyPrefix}-arr-${idx}`}>
        {renderSplitWords(child, `${keyPrefix}-${idx}`, inheritedClass)}
      </Fragment>
    ));
  }

  if (isValidElement(node)) {
    const element = node as ReactElement<InlineElementProps>;

    if (element.type === Fragment) {
      return (
        <Fragment key={keyPrefix}>
          {renderSplitWords(
            element.props.children,
            `${keyPrefix}-frag`,
            inheritedClass
          )}
        </Fragment>
      );
    }

    if (
      element.type === "span" ||
      element.type === "strong" ||
      element.type === "em"
    ) {
      const elClass = element.props.className ?? "";
      const hasGradientClip = elClass.includes("metallic-accent-text");
      const nextInherited = [inheritedClass, elClass].filter(Boolean).join(" ");

      if (hasGradientClip) {
        return (
          <Fragment key={keyPrefix}>
            {renderSplitWords(
              element.props.children,
              `${keyPrefix}-clip`,
              nextInherited
            )}
          </Fragment>
        );
      }

      const Tag = element.type;
      return (
        <Tag key={keyPrefix} className={elClass}>
          {renderSplitWords(
            element.props.children,
            `${keyPrefix}-in`,
            inheritedClass
          )}
        </Tag>
      );
    }

    if (typeof element.type === "string" && element.props?.children) {
      const Tag = element.type;
      const { children, ...restProps } = element.props;
      return (
        <Tag key={keyPrefix} {...restProps}>
          {renderSplitWords(children, `${keyPrefix}-tag`, inheritedClass)}
        </Tag>
      );
    }

    return element;
  }

  return node;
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
  const splitContent = renderSplitWords(children, "tr");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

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

    return () => ctx.revert();
  }, [delay, stagger, triggerOnScroll, once]);

  return (
    <div ref={ref} className={className}>
      {splitContent}
    </div>
  );
}
