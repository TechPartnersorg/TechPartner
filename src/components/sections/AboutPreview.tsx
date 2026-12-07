import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { Badge } from "@/components/ui/Badge";

const STUDIO_ETHOS = [
  "Direct collaboration from visual architecture through live launch",
  "Modular TypeScript codebases built cleanly for future expansion",
  "Intentional light, dark, and system-aware visual design tokens",
  "Optimized for Vercel edge delivery and custom infrastructure",
];

export function AboutPreview() {
  return (
    <section className="studio-container pt-14 sm:pt-20 lg:pt-24">
      <Reveal>
        <div className="grid items-center gap-8 rounded-[1.75rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 sm:rounded-[2rem] sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-14">
          <div className="lg:col-span-7">
            <Badge variant="outline">About the Studio</Badge>
            <h2 className="studio-section-title mt-5 font-semibold text-[var(--foreground)]">
              Crafted with{" "}
              <span className="font-serif italic font-medium text-[var(--accent-strong)]">
                engineering rigor
              </span>{" "}
              and design restraint.
            </h2>
            <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
              Website Design Studio operates as an independent digital design studio and
              showroom. Every ready-made edition and custom build is crafted personally —
              prioritizing visual clarity, smooth interaction, and clean maintainable code.
            </p>
            <Link
              href="/about"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-strong)]"
            >
              <span>Read Studio Philosophy</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="lg:col-span-5">
            <ul className="space-y-3">
              {STUDIO_ETHOS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 text-sm text-[var(--foreground-secondary)]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
