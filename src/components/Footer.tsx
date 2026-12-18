import { ShieldCheck } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FooterProps {
  whatsappUrl: string;
  onOpenAdmin: () => void;
  onWhatsAppClick: (source: string) => void;
}

export function Footer({ whatsappUrl, onOpenAdmin, onWhatsAppClick }: FooterProps) {
  return (
    <footer className="bg-[#050B18] py-12 text-[#A3B3CC]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center lg:px-10">
        <div>
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#F4F7FC]"
          >
            MJLAB
          </a>
          <p className="mt-1.5 text-xs text-[#A3B3CC]">
            Md Naym Hasan · Gazipur Kaliakoir, Dhaka, Bangladesh
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium"
        >
          <a href="#work" className="transition-colors hover:text-[#F4F7FC]">
            Selected Work
          </a>
          <a href="#packages" className="transition-colors hover:text-[#F4F7FC]">
            Packages
          </a>
          <a href="#process" className="transition-colors hover:text-[#F4F7FC]">
            Process
          </a>
          <a href="#about" className="transition-colors hover:text-[#F4F7FC]">
            About
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onWhatsAppClick('footer_whatsapp')}
            className="inline-flex items-center gap-1.5 text-[#25D366] transition-colors hover:text-[#4DE082]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </nav>

        <div className="flex flex-wrap items-center gap-5">
          <p className="tabular-nums text-xs text-[#7E92B2]">
            © 2026 MJLAB. All rights reserved.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.14] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:border-[#1E78FF] hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#5BA3FF]" />
            <span>Admin</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
