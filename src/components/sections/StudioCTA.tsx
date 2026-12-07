import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { buildMailtoHref, buildWhatsAppHref } from "@/config/studio";
import { Reveal } from "@/components/animations/Reveal";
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
  return (
    <section className="studio-container studio-section-y">
      <Reveal>
        <div className="relative overflow-hidden rounded-[1.75rem] border border-[#474B4F] bg-gradient-to-br from-[#242424] via-[#2C2F33] to-[#474B4F] px-5 py-10 text-[#FFFFFF] shadow-[var(--shadow-elevated)] sm:rounded-[2.25rem] sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[rgba(217,217,217,0.14)] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[rgba(159,163,167,0.16)] blur-3xl"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-[#9FA3A7]/45 bg-white/10 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#D9D9D9]">
                {eyebrow}
              </span>
              <h2 className="studio-section-title mt-5 font-semibold text-[#FFFFFF]">
                {headline}
              </h2>
              <p className="studio-lead-text mt-4 text-[#D9D9D9]">
                {description}
              </p>
            </div>

            <div className="flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center lg:justify-end">
              <StudioButton
                href="/contact"
                variant="secondary"
                size="lg"
                className="w-full !border-[#FFFFFF] !bg-[#FFFFFF] !text-[#242424] hover:!bg-[#D9D9D9] min-[460px]:w-auto"
              >
                <span>Start a Project</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </StudioButton>

              <a
                href={buildWhatsAppHref(
                  "Hello Website Design Studio, I'd like to start a custom website project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#9FA3A7]/45 bg-white/10 px-6 text-sm font-medium text-[#FFFFFF] backdrop-blur-md transition-colors hover:border-[#FFFFFF] hover:bg-white/20 min-[460px]:w-auto"
              >
                <MessageCircle className="h-4 w-4 text-[#D9D9D9]" />
                <span>WhatsApp</span>
              </a>

              <a
                href={buildMailtoHref({
                  subject: "Custom Website Commission — Website Design Studio",
                })}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#9FA3A7]/45 bg-transparent px-6 text-sm font-medium text-[#FFFFFF] transition-colors hover:border-[#FFFFFF] hover:bg-white/10 min-[460px]:w-auto"
              >
                <Mail className="h-4 w-4 text-[#D9D9D9]" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
