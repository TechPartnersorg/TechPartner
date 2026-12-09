"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { TextReveal } from "@/components/animations/TextReveal";
import { HeroVisual } from "@/components/hero/HeroVisual";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

const HERO_ANCHORS = [
  { label: "Architecture", value: "Requirement-Driven" },
  { label: "Stacks", value: "Web, Mobile & APIs" },
  { label: "Delivery", value: "Ready or Custom" },
] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(".hero-stagger", {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        clearProps: "transform,opacity",
      }).from(
        ".hero-visual-entrance",
        {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.88,
          ease: "expo.out",
          clearProps: "transform,opacity",
        },
        0.12
      );

      gsap.to(".hero-glow-orb", {
        y: -18,
        scale: 1.09,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".hero-grid-parallax", {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });

      gsap.to(".hero-visual-parallax", {
        y: -26,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.75,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative overflow-hidden border-b border-[var(--border)]">
      {/* Subtle architectural grid & ambient electric-blue glow */}
      <div
        aria-hidden="true"
        className="hero-grid-parallax studio-grid-bg pointer-events-none absolute inset-0 opacity-35"
      />
      <div
        aria-hidden="true"
        className="hero-glow-orb pointer-events-none absolute -top-32 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[var(--glow-platinum)] opacity-55 blur-3xl"
      />

      <div className="studio-container relative pb-12 pt-8 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14 xl:pb-22 xl:pt-16">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Left Narrative Column */}
          <div className="w-full min-w-0 lg:col-span-6">
            <div className="hero-stagger">
              <Badge variant="accent" className="max-w-full text-[10px] sm:text-[11px]">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Digital Showroom &amp; Bespoke Engineering</span>
              </Badge>
            </div>

            <TextReveal triggerOnScroll={false} delay={0.1} stagger={0.055}>
              <h1 className="studio-hero-title mt-5 font-semibold text-[var(--foreground)] sm:mt-6">
                Build Something{" "}
                <span className="font-bold metallic-accent-text">
                  Exceptional.
                </span>
              </h1>
            </TextReveal>

            <p className="hero-stagger studio-lead-text mt-5 max-w-xl text-[var(--muted)] sm:mt-6">
              A curated showroom of ready-made websites and bespoke software engineering —
              selecting the right frontend, backend, mobile, API, and database stack around
              your requirements rather than a single preset framework.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-stagger mt-7 flex w-full min-w-0 flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center sm:mt-8 sm:gap-3.5">
              <StudioButton
                href="/websites"
                variant="accent"
                size="lg"
                className="w-full max-w-full min-[460px]:w-auto"
              >
                <span>Explore Websites</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </StudioButton>

              <StudioButton
                href="/services"
                variant="primary"
                size="lg"
                className="w-full max-w-full min-[460px]:w-auto"
              >
                <span>Build Your Website</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </StudioButton>

              <StudioButton
                href="/contact"
                variant="outline"
                size="lg"
                className="w-full max-w-full min-[460px]:w-auto"
              >
                <span>Contact Me</span>
              </StudioButton>
            </div>

            {/* Studio Craft Anchors */}
            <dl className="hero-stagger mt-7 grid w-full min-w-0 grid-cols-3 gap-2.5 border-t border-[var(--border)] pt-5 sm:mt-10 sm:gap-6 sm:pt-7">
              {HERO_ANCHORS.map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="truncate text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--muted)] min-[380px]:text-[10px] sm:text-[11px] sm:tracking-[0.14em]">
                    {label}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold leading-snug text-[var(--foreground)] min-[420px]:text-sm">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Interactive Digital Showroom Visual */}
          <div className="hero-visual-parallax w-full min-w-0 lg:col-span-6">
            <div className="hero-visual-entrance w-full min-w-0">
              <HeroVisual />
            </div>
          </div>
        </div>
      </div>

      <GsapGlowLine className="relative z-10" />
    </section>
  );
}
