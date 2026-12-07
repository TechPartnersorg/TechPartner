"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { buildMailtoHref, buildWhatsAppHref } from "@/config/studio";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { StudioButton } from "@/components/ui/Button";

type StudioCTAProps = {
  eyebrow?: string;
  headline?: string;
  description?: string;
};

export function StudioCTA({
  eyebrow = "Custom Commissions",
  headline = "Don't see what you're looking for?",
  description = "Tell me what you need and I'll build it for you — tailored visual identity, responsive Next.js engineering, and seamless launch.",
}: StudioCTAProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      gsap.to(".cta-orb-top", {
        y: 36,
        x: -22,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
      gsap.to(".cta-orb-bottom", {
        y: -34,
        x: 24,
        scale: 1.14,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section className="studio-container studio-section-y">
      <Reveal>
        <div
          ref={boxRef}
          className="studio-cta-surface relative overflow-hidden rounded-[1.75rem] border px-5 py-10 text-[#F5F8FF] sm:rounded-[2rem] sm:px-10 sm:py-12 lg:px-14 lg:py-14"
        >
          <GsapGlowLine className="absolute left-0 right-0 top-0" />
          <div
            aria-hidden="true"
            className="cta-orb-top pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[rgba(0,168,255,0.24)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="cta-orb-bottom pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[rgba(0,229,255,0.16)] blur-3xl"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <Reveal direction="scale" yOffset={12}>
                <span className="inline-flex items-center rounded-full border border-[rgba(0,229,255,0.4)] bg-[rgba(0,168,255,0.14)] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#00E5FF]">
                  {eyebrow}
                </span>
              </Reveal>
              <TextReveal delay={0.05}>
                <h2 className="studio-section-title mt-5 font-semibold text-[#F5F8FF]">
                  {headline}
                </h2>
              </TextReveal>
              <Reveal yOffset={16} delay={0.1}>
                <p className="studio-lead-text mt-4 text-[#A6B4C8]">
                  {description}
                </p>
              </Reveal>
            </div>

            <Reveal
              direction="right"
              delay={0.12}
              className="flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center lg:justify-end"
            >
              <StudioButton
                href="/contact"
                variant="primary"
                size="lg"
                className="w-full min-[460px]:w-auto"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </StudioButton>

              <a
                href={buildWhatsAppHref(
                  "Hello Web Design Studio, I'd like to start a custom website project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.38)] bg-[#101B30]/80 px-6 text-sm font-medium text-[#F5F8FF] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00E5FF] hover:bg-[#101B30] hover:shadow-[0_0_24px_-6px_rgba(0,229,255,0.4)] min-[460px]:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-[#00E5FF]" />
                <span>WhatsApp</span>
              </a>

              <a
                href={buildMailtoHref({
                  subject: "Custom Website Commission — Web Design Studio",
                })}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.25)] bg-transparent px-6 text-sm font-medium text-[#F5F8FF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00A8FF] hover:bg-[rgba(0,168,255,0.12)] min-[460px]:w-auto"
              >
                <Mail className="h-4 w-4 text-[#A6B4C8]" />
                <span>Email</span>
              </a>
            </Reveal>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
