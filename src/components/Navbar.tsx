import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';

interface NavbarProps {
  whatsappUrl: string;
  onWhatsAppClick: (source: string) => void;
}

const NAV_LINKS = [
  { label: 'Selected Work', href: '#work' },
  { label: 'Packages', href: '#packages' },
  { label: 'Process', href: '#process' },
  { label: 'About', href: '#about' },
];

export function Navbar({ whatsappUrl, onWhatsAppClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#050B18]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-[#F4F7FC] transition-colors duration-150 hover:text-[#3B8BFF]"
        >
          MJLAB
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 text-sm font-medium text-[#A3B3CC] md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 transition-colors duration-150 hover:text-[#F4F7FC]"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#1E78FF] transition-transform duration-150 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action — WhatsApp link replacing order button */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onWhatsAppClick('header_whatsapp')}
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-[#05180E] transition-colors duration-150 hover:bg-[#1EBE5A] md:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.15] text-[#F4F7FC] transition-colors duration-150 hover:border-white/35 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-white/[0.08] bg-[#050B18] px-6 py-5 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center border-b border-white/[0.08] text-base font-medium text-[#F4F7FC] transition-colors hover:text-[#3B8BFF]"
              >
                {link.label}
              </a>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setMobileOpen(false);
                onWhatsAppClick('mobile_header_whatsapp');
              }}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#05180E] transition-colors hover:bg-[#1EBE5A]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
