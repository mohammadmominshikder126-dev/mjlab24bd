import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/portfolioData';
import { SmartImage } from './SmartImage';

interface WorkShowcaseProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'SaaS & Tech',
  'E-Commerce',
  'Local & B2B',
];

function CustomProjectPreview({ type }: { type: 'dental' | 'billing' }) {
  if (type === 'dental') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#F4F7FC] p-6 text-[#050B18] sm:p-7">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#475569]">
          <span>Cedar Dental</span>
          <span>EN / FR · Ottawa</span>
        </div>

        <div className="my-5">
          <p className="font-display text-2xl font-semibold leading-tight tracking-tight text-[#050B18]">
            Calm care across three clinics.
          </p>
          <p className="mt-2 text-xs text-[#475569]">
            Direct insurance estimates and 30-second appointment requests.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-black/10 pt-4 text-[11px]">
          <div>
            <p className="tabular-nums font-semibold text-[#050B18]">08:00</p>
            <p className="text-[#475569]">Mon–Sat</p>
          </div>
          <div>
            <p className="tabular-nums font-semibold text-[#050B18]">30s</p>
            <p className="text-[#475569]">Booking</p>
          </div>
          <div>
            <p className="tabular-nums font-semibold text-[#050B18]">+92</p>
            <p className="text-[#475569]">Patients/mo</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#0E1B33] p-6 text-[#F4F7FC] sm:p-7">
      <div className="flex items-center justify-between text-[11px] font-medium text-[#A3B3CC]">
        <span>Metriclane</span>
        <span className="font-medium text-[#5BA3FF]">Usage Estimator</span>
      </div>

      <div className="my-5 space-y-3">
        <div className="flex items-baseline justify-between border-b border-white/[0.1] pb-2">
          <span className="text-xs text-[#A3B3CC]">100k metered events</span>
          <span className="tabular-nums text-lg font-semibold text-[#F4F7FC]">
            $49/mo
          </span>
        </div>
        <div className="flex items-baseline justify-between border-b border-white/[0.1] pb-2">
          <span className="text-xs text-[#A3B3CC]">1M metered events</span>
          <span className="tabular-nums text-lg font-semibold text-[#F4F7FC]">
            $189/mo
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
          <div className="h-full w-3/5 rounded-full bg-[#1E78FF]" />
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#A3B3CC]">
        <span>Self-serve checkout</span>
        <span className="tabular-nums font-medium text-[#F4F7FC]">2.4x signups</span>
      </div>
    </div>
  );
}

export function WorkShowcase({ projects, onSelectProject }: WorkShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <section id="work" className="bg-[#050B18] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Section Header + Filter Segmented Control */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/[0.1] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-[#5BA3FF]">Selected Work</p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F7FC] sm:text-4xl lg:text-5xl">
              Recent launches engineered for measurable growth.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by industry"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.1] bg-[#0B1528] p-1"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#1E78FF] text-white'
                      : 'text-[#A3B3CC] hover:text-[#F4F7FC]'
                  }`}
                >
                  {category === 'All' ? 'All Work' : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProjects.map((project) => {
            const isWide =
              activeCategory === 'All' && project.layoutSpan === 'wide';

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B1528] transition-colors duration-200 hover:border-[#1E78FF]/50 ${
                  isWide ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="flex h-full w-full cursor-pointer flex-col text-left"
                >
                  {/* Visual media container */}
                  <div
                    className={`relative w-full overflow-hidden border-b border-white/[0.08] bg-[#071021] ${
                      isWide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    {project.image ? (
                      <SmartImage
                        src={project.image}
                        alt={project.imageAlt}
                        fallbackTitle={project.title}
                        fallbackSubtitle={project.category}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : project.customPreviewType ? (
                      <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
                        <CustomProjectPreview type={project.customPreviewType} />
                      </div>
                    ) : (
                      <SmartImage
                        alt={project.imageAlt}
                        fallbackTitle={project.title}
                        fallbackSubtitle={project.category}
                        className="h-full w-full"
                      />
                    )}
                  </div>

                  {/* Card content — unboxed metadata & clean normal numbers */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#A3B3CC]">
                        <span>{project.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>

                      <div className="mt-2.5 flex items-start justify-between gap-4">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-[#F4F7FC] transition-colors duration-150 group-hover:text-[#5BA3FF] sm:text-2xl">
                          {project.title}
                        </h3>
                        <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#A3B3CC] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5BA3FF]" />
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A3B3CC]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                      <span className="tabular-nums font-medium text-[#5BA3FF]">
                        {project.headlineMetric}
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-medium text-[#F4F7FC]">
                        View Case Study
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
