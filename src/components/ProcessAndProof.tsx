import {
  PROCESS_STEPS,
  STUDIO_BANNER_SRC,
  TESTIMONIALS,
} from '../data/portfolioData';
import { SmartImage } from './SmartImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProcessAndProofProps {
  whatsappUrl: string;
  whatsappNumber: string;
  onWhatsAppClick: (source: string) => void;
}

export function ProcessAndProof({
  whatsappUrl,
  whatsappNumber,
  onWhatsAppClick,
}: ProcessAndProofProps) {
  return (
    <div className="bg-[#050B18] text-[#F4F7FC]">
      {/* Process Section */}
      <section id="process" className="border-b border-white/[0.08] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#5BA3FF]">How We Work</p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              A direct four-step build from kickoff to launch day.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/[0.1] pt-10 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#A3B3CC]">
                    <span className="tabular-nums font-semibold text-[#5BA3FF]">
                      {step.number}.
                    </span>
                    <span className="tabular-nums">{step.duration}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-[#F4F7FC]">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#A3B3CC]">
                    {step.description}
                  </p>
                </div>

                <p className="mt-6 border-t border-white/[0.08] pt-3 text-xs text-[#CBD5E1]">
                  {step.deliverable}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Testimonials */}
      <section id="about" className="border-b border-white/[0.08] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          {/* Split Founder About */}
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#1E78FF]/25 bg-[#0B1528] p-6 sm:p-8">
                <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#050B18]">
                  <SmartImage
                    src={STUDIO_BANNER_SRC}
                    alt="Md Naym Hasan — Founder and Developer at MJLAB"
                    fallbackTitle="Md Naym Hasan"
                    fallbackSubtitle="MJLAB · Website Developer"
                    className="aspect-[16/9] w-full"
                    imgClassName="h-full w-full object-cover object-left"
                  />
                </div>

                <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#A3B3CC]">Developer</span>
                    <span className="font-semibold text-[#F4F7FC]">Md Naym Hasan</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#A3B3CC]">Studio</span>
                    <span className="font-semibold text-[#F4F7FC]">MJLAB</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#A3B3CC]">Location</span>
                    <span className="text-right text-[#F4F7FC]">
                      Gazipur Kaliakoir, Dhaka, BD
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#A3B3CC]">WhatsApp</span>
                    <span className="tabular-nums font-medium text-[#25D366]">
                      {whatsappNumber}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-sm font-medium text-[#5BA3FF]">About MJLAB</p>
                <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  Work directly with the developer building your website.
                </h2>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A3B3CC]">
                  I build custom websites for founders, e-commerce brands, and growing
                  companies across the United States, Canada, and worldwide. Every build
                  combines clean design, fast mobile performance, and direct WhatsApp
                  communication from kickoff to final launch.
                </p>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A3B3CC]">
                  Core technologies include HTML, CSS, JavaScript, React, WordPress, and
                  Laravel—allowing you to launch any design or category website with full
                  ownership and reliable long-term maintainability.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/[0.1] pt-8 sm:grid-cols-3">
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-[#F4F7FC]">
                    HTML · CSS · JS
                  </p>
                  <p className="mt-1 text-xs text-[#A3B3CC]">
                    Clean responsive foundations
                  </p>
                </div>
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-[#F4F7FC]">
                    React · Laravel
                  </p>
                  <p className="mt-1 text-xs text-[#A3B3CC]">
                    Modern web apps &amp; APIs
                  </p>
                </div>
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-[#F4F7FC]">
                    WordPress · 100%
                  </p>
                  <p className="mt-1 text-xs text-[#A3B3CC]">
                    CMS sites &amp; full ownership
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Client Testimonials */}
          <div className="mt-20 border-t border-white/[0.1] pt-14">
            <p className="text-sm font-medium text-[#5BA3FF]">Client Outcomes</p>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between border-t border-white/[0.1] pt-6"
                >
                  <blockquote className="text-base leading-relaxed text-[#E2E8F0]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <figcaption className="mt-6">
                    <p className="tabular-nums text-xs font-semibold text-[#5BA3FF]">
                      {item.result}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#F4F7FC]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#A3B3CC]">
                      {item.role}, {item.company} · {item.city}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Final Direct WhatsApp Callout (No Order Form) */}
          <div className="mt-20 rounded-2xl border border-[#1E78FF]/30 bg-gradient-to-br from-[#0B1936] to-[#081224] px-6 py-12 text-center sm:px-10 lg:py-16">
            <p className="text-sm font-medium text-[#5BA3FF]">Start Immediately</p>
            <h2 className="text-balance mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl">
              Let&apos;s build your dream website together.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A3B3CC] sm:text-base">
              Share your idea, design reference, or business category directly on
              WhatsApp for a fast reply and clear fixed quote.
            </p>
            <div className="mt-8 flex justify-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onWhatsAppClick('bottom_cta_whatsapp')}
                className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-8 py-3.5 text-base font-semibold text-[#05180E] transition-colors duration-150 hover:bg-[#1EBE5A]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                <span>Chat on WhatsApp Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
