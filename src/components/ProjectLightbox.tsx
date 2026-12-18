import { useEffect } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { SmartImage } from './SmartImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  whatsappUrl: string;
  onClose: () => void;
  onWhatsAppClick: (source: string) => void;
}

export function ProjectLightbox({
  project,
  whatsappUrl,
  onClose,
  onWhatsAppClick,
}: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B18]/85 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0B1528]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-4 sm:px-8">
          <div className="min-w-0 text-xs text-[#A3B3CC]">
            <span>{project.client}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{project.location}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">{project.year}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.16] text-[#F4F7FC] transition-colors duration-150 hover:border-white/40 hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
          {/* Media header */}
          <div className="mb-8 overflow-hidden rounded-xl border border-white/[0.08] bg-[#050B18]">
            {project.image ? (
              <SmartImage
                src={project.image}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                fallbackSubtitle={project.category}
                className="aspect-[16/9] w-full"
                imgClassName="h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/9] flex-col justify-between bg-gradient-to-br from-[#11203B] to-[#050B18] p-8 sm:p-10">
                <div className="text-xs text-[#A3B3CC]">
                  {project.category} · {project.location}
                </div>
                <div>
                  <p className="font-display text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl">
                    {project.title}
                  </p>
                  <p className="mt-2 tabular-nums text-base font-medium text-[#5BA3FF]">
                    {project.headlineMetric}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Title + metric */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
            <div>
              <h2
                id="lightbox-project-title"
                className="font-display text-2xl font-semibold tracking-tight text-[#F4F7FC] sm:text-3xl"
              >
                {project.title}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#A3B3CC] sm:text-base">
                {project.summary}
              </p>
            </div>
            <div className="shrink-0 md:text-right">
              <p className="tabular-nums text-sm font-semibold text-[#5BA3FF]">
                {project.headlineMetric}
              </p>
              <p className="mt-1 text-xs text-[#A3B3CC]">
                Delivered in <span className="tabular-nums text-[#F4F7FC]">{project.timeline}</span>
              </p>
            </div>
          </div>

          {/* Case study breakdown */}
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-[#F4F7FC]">Challenge</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A3B3CC]">
                {project.challenge}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F4F7FC]">Approach</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A3B3CC]">
                {project.solution}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F4F7FC]">Result</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A3B3CC]">
                {project.outcome}
              </p>
            </div>
          </div>

          {/* Deliverables & stack */}
          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F4F7FC]">Key Deliverables</h3>
              <ul className="mt-3 space-y-2">
                {project.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#A3B3CC]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5BA3FF]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#F4F7FC]">Technology Used</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3B3CC]">
                {project.stack.join(' · ')}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onWhatsAppClick(`project_${project.id}`)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#05180E] transition-colors duration-150 hover:bg-[#1EBE5A]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Ask on WhatsApp</span>
                </a>

                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/[0.2] px-4 py-2.5 text-sm font-medium text-[#F4F7FC] transition-colors duration-150 hover:border-white/40"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
