import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import type { ProjectItem } from '../data/portfolio';
import { PlaceholderFrame } from './PlaceholderFrame';

interface ProjectDetailProps {
  lang: Lang;
  project: ProjectItem;
  onBack: () => void;
}

const CHIP =
  'rounded-full border border-[#E5E3DD] px-3 py-1 text-xs font-medium text-[#686868] dark:border-[#303133] dark:text-[#A5A5A3]';

export function ProjectDetail({ lang, project, onBack }: ProjectDetailProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const copy = UI_COPY[lang].projects;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSlideIndex(0);
  }, [project.slug]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const slides = project.mode === 'gallery' ? (project.slides ?? []) : [];
  const currentSlide = slides[slideIndex] ?? null;

  const prevSlide = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    if (slides.length === 0) return;
    setSlideIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const primaryLink =
    project.mode === 'app' && project.appUrl
      ? { href: project.appUrl, label: copy.openApp }
      : project.liveUrl
        ? { href: project.liveUrl, label: copy.visitLive }
        : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#F6F5F1] pt-24 pb-mobile-nav text-[#191919] dark:bg-[#0D0E0F] dark:text-[#F5F5F3] sm:pt-32 md:pb-20"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToProjects}
        </button>

        {/* Header */}
        <header className="mt-8 border-b border-[#E5E3DD] pb-8 dark:border-[#303133]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#686868] dark:text-[#A5A5A3]">
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
                <span aria-hidden="true">·</span>
                <span className="font-normal">{project.role}</span>
              </div>

              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#191919] dark:text-[#F5F5F3] sm:text-5xl">
                {project.title}
              </h1>
              <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                {project.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {primaryLink ? (
                <a
                  href={primaryLink.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                >
                  {primaryLink.label}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <a
                  href="#contact"
                  onClick={onBack}
                  className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                >
                  {copy.inquire}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Cover image or gallery carousel */}
        <div className="mt-8">
          {project.mode === 'gallery' && slides.length > 0 && currentSlide ? (
            <div className="space-y-4">
              <PlaceholderFrame
                src={currentSlide.imageUrl || undefined}
                alt={`${project.title} — ${currentSlide.label}`}
                label={currentSlide.label}
                aspectClass="aspect-[16/9]"
                roundedClass="rounded-2xl"
                fit="contain"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-3 dark:border-[#303133] dark:bg-[#1B1C1E]">
                <div className="flex flex-wrap gap-1.5">
                  {slides.map((slide, idx) => (
                    <button
                      key={`${slide.label}-${idx}`}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        idx === slideIndex
                          ? 'bg-[#191919] text-[#F5F5F3] dark:bg-[#F5F5F3] dark:text-[#0D0E0F]'
                          : 'text-[#686868] hover:text-[#191919] dark:text-[#A5A5A3] dark:hover:text-[#F5F5F3]'
                      }`}
                    >
                      {slide.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="rounded-full border border-[#E5E3DD] p-2 text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="rounded-full border border-[#E5E3DD] p-2 text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 dark:border-[#303133] dark:bg-[#1B1C1E]">
                <span className="meta-label">{currentSlide.label}</span>
                <p className="mt-2 text-[15px] leading-relaxed text-[#191919] dark:text-[#F5F5F3]">
                  {currentSlide.description}
                </p>
              </div>
            </div>
          ) : (
            <PlaceholderFrame
              src={project.imageSrc}
              alt={project.imageAlt}
              label={`${project.title} Preview`}
              aspectClass="aspect-[16/9]"
              roundedClass="rounded-2xl"
              fit="contain"
            />
          )}
        </div>

        {/* Case study body */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E5E3DD] pt-10 dark:border-[#303133] md:grid-cols-12">
          <div className="space-y-8 md:col-span-8">
            <section>
              <h2 className="text-xl font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                {copy.overview}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                {project.overview}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                {copy.challenges}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                {project.challenges}
              </p>
            </section>
          </div>

          <aside className="md:col-span-4">
            <div className="rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 dark:border-[#303133] dark:bg-[#1B1C1E]">
              <h3 className="meta-label">{copy.technologies}</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <li key={tech} className={CHIP}>
                    {tech}
                  </li>
                ))}
              </ul>

              <h3 className="meta-label mt-6">{copy.contribution}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#191919] dark:text-[#F5F5F3]">
                {project.contribution}
              </p>

              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#191919] underline underline-offset-4 dark:text-[#F5F5F3]"
                >
                  GitHub Repository
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </motion.article>
  );
}
