import { HERO_METRICS, STUDIO_BANNER_SRC } from '../data/portfolioData';
import { SmartImage } from './SmartImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface HeroProps {
  whatsappUrl: string;
  whatsappNumber: string;
  onWhatsAppClick: (source: string) => void;
}

const MARQUEE_ITEMS = [
  'HTML · CSS · JavaScript',
  'React & Modern Web Apps',
  'WordPress & Laravel Builds',
  'E-Commerce Storefronts',
  'US & Canada Friendly Support',
  'Fast Responsive Performance',
];

export function Hero({ whatsappUrl, whatsappNumber, onWhatsAppClick }: HeroProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-[#071229] via-[#050B18] to-[#050B18]"
    >
      {/* Subtle top radial cobalt glow harmonizing seamlessly with the banner */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 55% at 50% 10%, rgba(30, 120, 255, 0.35), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-12 pt-8 sm:pt-10 lg:px-10 lg:pb-16 lg:pt-12">
        {/* Top Homepage Banner */}
        <div className="overflow-hidden rounded-2xl border border-[#1E78FF]/30 bg-[#061024] shadow-[0_24px_60px_-20px_rgba(30,120,255,0.28)]">
          <SmartImage
            src={STUDIO_BANNER_SRC}
            alt="MJLAB — Md Naym Hasan, Professional Website Developer specializing in HTML, CSS, JavaScript, React, WordPress, and Laravel"
            fallbackTitle="MJLAB — Md Naym Hasan"
            fallbackSubtitle="Professional Website Developer"
            loading="eager"
            className="aspect-[16/9] w-full"
            imgClassName="h-full w-full object-cover"
          />
        </div>

        {/* Centered WhatsApp Action directly underneath the banner */}
        <div className="mt-8 flex flex-col items-center justify-center text-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onWhatsAppClick('hero_center_whatsapp')}
            className="group inline-flex min-h-[56px] items-center justify-center gap-3 rounded-xl bg-[#25D366] px-8 py-3.5 text-base font-semibold text-[#05180E] shadow-[0_12px_32px_-8px_rgba(37,211,102,0.45)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#1EBE5A] sm:text-lg"
          >
            <WhatsAppIcon className="h-6 w-6 shrink-0" />
            <span>Message on WhatsApp</span>
            <span className="hidden text-sm font-medium opacity-80 tabular-nums sm:inline">
              · {whatsappNumber}
            </span>
          </a>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A3B3CC] sm:text-base">
            Direct, custom website development by Md Naym Hasan. Fast response on
            WhatsApp for business websites, e-commerce stores, SaaS platforms, and
            redesigns across the US, Canada, and worldwide.
          </p>
        </div>

        {/* Full-width 4-column proof strip with plain normal numerals (no dotted zero) */}
        <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-white/[0.1] pt-8 md:grid-cols-4 lg:mt-14">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-1.5 text-center md:text-left">
              <p className="font-display tabular-nums text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl">
                {metric.value}
              </p>
              <p className="text-xs leading-snug text-[#A3B3CC] sm:text-sm">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle architectural marquee ribbon divider */}
      <div
        className="overflow-hidden border-y border-white/[0.08] bg-[#081224] py-3.5"
        aria-hidden="true"
      >
        <div className="marquee-track">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              className="flex shrink-0 items-center gap-8 pr-8 text-xs font-medium tracking-wide text-[#A3B3CC]"
            >
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${dupIndex}-${item}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-[#1E78FF]">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
