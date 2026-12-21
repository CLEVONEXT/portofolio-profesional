import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import type { ProjectItem } from '../data/portfolio';
import { PlaceholderFrame } from './PlaceholderFrame';

interface ProjectsProps {
  lang: Lang;
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const ASPECT_MAP: Record<ProjectItem['aspect'], string> = {
  landscape: 'aspect-[16/10]',
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
};

const CARD =
  'group cursor-pointer rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] transition-[border-color,transform] duration-300 hover:border-[#C9C6BE] hover:-translate-y-0.5 dark:border-[#303133] dark:bg-[#1B1C1E] dark:hover:border-[#4A4B4E]';
const CHIP =
  'rounded-full border border-[#E5E3DD] px-2.5 py-1 text-xs font-medium text-[#686868] dark:border-[#303133] dark:text-[#A5A5A3]';

export function Projects({ lang, projects, onSelectProject }: ProjectsProps) {
  const copy = UI_COPY[lang].projects;
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const secondary = featured ? projects.filter((p) => p.slug !== featured.slug) : [];
  const allOrdered = featured ? [featured, ...secondary] : [];

  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 16; // card width + gap-4 (16px)
    if (step > 0) {
      const idx = Math.round(el.scrollLeft / step);
      setActiveIndex(Math.max(0, Math.min(allOrdered.length - 1, idx)));
    }
  };

  const scrollToCard = (index: number) => {
    const el = trackRef.current;
    if (!el || !el.children[index]) return;
    const target = el.children[index] as HTMLElement;
    el.scrollTo({ left: target.offsetLeft - 20, behavior: 'smooth' });
    setActiveIndex(index);
  };

  return (
    <section
      id="projects"
      className="bg-[#ECEBE6] py-20 text-[#191919] dark:bg-[#151617] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div>
            <span className="meta-label">{copy.eyebrow}</span>
            <h2 className="mt-3 text-[1.9rem] leading-[1.15] font-semibold tracking-[-0.02em] text-[#191919] dark:text-[#F5F5F3] sm:text-4xl">
              {copy.headlineStart}{' '}
              <span className="text-[#686868] dark:text-[#A5A5A3]">{copy.headlineItalic}</span>
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
            {copy.subtitle}
          </p>
        </div>

        {/* Empty state — all projects were removed */}
        {projects.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9C6BE] bg-[#F6F5F1] px-6 py-12 text-center dark:border-[#303133] dark:bg-[#1B1C1E]">
            <p className="text-base font-medium text-[#191919] dark:text-[#F5F5F3]">
              {lang === 'id' ? 'Belum ada proyek untuk ditampilkan.' : 'No projects to show yet.'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#686868] dark:text-[#A5A5A3]">
              {lang === 'id'
                ? 'Tambahkan proyek baru melalui Panel Admin untuk menampilkannya di sini.'
                : 'Add a new project from the Admin Panel to display it here.'}
            </p>
          </div>
        ) : (
        <>
        {/* Mobile horizontal snap carousel */}
        <div className="md:hidden">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2"
          >
            {allOrdered.map((project) => {
              const previewSrc = project.imageSrc || project.slides?.[0]?.imageUrl;
              return (
                <article
                  key={project.slug}
                  onClick={() => onSelectProject(project)}
                  className={`${CARD} flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col p-4`}
                >
                  <PlaceholderFrame
                    src={previewSrc}
                    alt={project.imageAlt}
                    label={project.title}
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-xl"
                  />

                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#686868] dark:text-[#A5A5A3]">
                        {project.category}
                      </span>
                      <span className="text-xs text-[#8A8A86] dark:text-[#777875]">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.015em] text-[#191919] dark:text-[#F5F5F3]">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                      {project.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 3).map((tech) => (
                        <li key={tech} className={`${CHIP} list-none`}>
                          {tech}
                        </li>
                      ))}
                    </div>

                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(project);
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#191919] px-4 py-2.5 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F]"
                      >
                        {copy.viewProject}
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Mobile carousel controls */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Project slides">
              {allOrdered.map((project, idx) => (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={lang === 'id' ? `Lihat ${project.title}` : `View ${project.title}`}
                  aria-selected={activeIndex === idx}
                  className={`h-1.5 rounded-full transition-all ${
                    activeIndex === idx
                      ? 'w-6 bg-[#191919] dark:bg-[#F5F5F3]'
                      : 'w-1.5 bg-[#C9C6BE] dark:bg-[#4A4B4E]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToCard(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
                aria-label={lang === 'id' ? 'Proyek sebelumnya' : 'Previous project'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(Math.min(allOrdered.length - 1, activeIndex + 1))}
                disabled={activeIndex === allOrdered.length - 1}
                aria-label={lang === 'id' ? 'Proyek berikutnya' : 'Next project'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop & tablet asymmetric layout */}
        <div className="hidden md:block">
          <motion.article
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45 }}
            onClick={() => onSelectProject(featured)}
            className={`${CARD} grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-8`}
          >
            <div className="lg:col-span-7">
              <PlaceholderFrame
                src={featured.imageSrc}
                alt={featured.imageAlt}
                label={featured.title}
                aspectClass={ASPECT_MAP[featured.aspect]}
                roundedClass="rounded-xl"
              />
            </div>

            <div className="flex flex-col lg:col-span-5 lg:pl-2">
              <span className="text-xs font-semibold text-[#686868] dark:text-[#A5A5A3]">
                {featured.category} · {featured.year}
              </span>
              <h3 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.02em] text-[#191919] dark:text-[#F5F5F3] sm:text-3xl">
                {featured.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                {featured.summary}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5">
                {featured.stack.map((tech) => (
                  <li key={tech} className={CHIP}>
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProject(featured);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                >
                  {copy.viewProject}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.article>

          <div className="mt-6 grid grid-cols-12 gap-6">
            {secondary.map((project, idx) => {
              const colClass =
                idx % 3 === 0 ? 'col-span-7' : idx % 3 === 1 ? 'col-span-5' : 'col-span-6';
              const previewSrc = project.imageSrc || project.slides?.[0]?.imageUrl;

              return (
                <motion.article
                  key={project.slug}
                  initial={{ opacity: 1, y: 0 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  onClick={() => onSelectProject(project)}
                  className={`${CARD} flex flex-col p-5 ${colClass}`}
                >
                  <PlaceholderFrame
                    src={previewSrc}
                    alt={project.imageAlt}
                    label={project.title}
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-xl"
                  />

                  <div className="mt-5 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#686868] dark:text-[#A5A5A3]">
                        {project.category}
                      </span>
                      <span className="text-xs text-[#8A8A86] dark:text-[#777875]">
                        {project.year}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.015em] text-[#191919] dark:text-[#F5F5F3]">
                      {project.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                      {project.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                      <ul className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <li key={tech} className={CHIP}>
                            {tech}
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(project);
                        }}
                        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[#191919] transition-colors group-hover:underline group-hover:underline-offset-4 dark:text-[#F5F5F3]"
                      >
                        {copy.viewProject}
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
        </>
        )}
      </div>
    </section>
  );
}
