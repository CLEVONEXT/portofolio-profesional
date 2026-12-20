import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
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
  const secondary = projects.filter((p) => p.slug !== featured.slug);

  return (
    <section
      id="projects"
      className="bg-[#ECEBE6] py-20 text-[#191919] dark:bg-[#151617] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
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

        {/* Featured project — one large, calm card */}
        <motion.article
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45 }}
          onClick={() => onSelectProject(featured)}
          className={`${CARD} grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-8`}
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

        {/* Secondary projects — balanced asymmetric grid on desktop, single column on mobile */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          {secondary.map((project, idx) => {
            const colClass =
              idx % 3 === 0 ? 'md:col-span-7' : idx % 3 === 1 ? 'md:col-span-5' : 'md:col-span-6';
            const previewSrc = project.imageSrc || project.slides?.[0]?.imageUrl;

            return (
              <motion.article
                key={project.slug}
                initial={{ opacity: 1, y: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => onSelectProject(project)}
                className={`${CARD} flex flex-col p-4 sm:p-5 ${colClass}`}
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
    </section>
  );
}
