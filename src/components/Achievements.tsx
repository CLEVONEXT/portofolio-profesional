import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import type { AchievementItem } from '../data/portfolio';
import { PlaceholderFrame } from './PlaceholderFrame';

interface AchievementsProps {
  lang: Lang;
  certificates: AchievementItem[];
}

export function Achievements({ lang, certificates }: AchievementsProps) {
  const copy = UI_COPY[lang].achievements;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 16;
    if (step > 0) {
      const idx = Math.round(el.scrollLeft / step);
      setActiveIndex(Math.max(0, Math.min(certificates.length - 1, idx)));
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
      id="achievements"
      className="bg-[#F6F5F1] py-20 text-[#191919] dark:bg-[#0D0E0F] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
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

        {/* Horizontal snap carousel on mobile, 3-column grid on desktop */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
        >
          {certificates.map((item, idx) => (
            <motion.article
              key={`${item.category}-${idx}`}
              initial={{ opacity: 1, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-4 dark:border-[#303133] dark:bg-[#1B1C1E] md:w-auto md:max-w-none md:shrink"
            >
              <div>
                <PlaceholderFrame
                  src={item.imageSrc}
                  alt={item.title}
                  label={`${item.category} Documentation`}
                  aspectClass="aspect-[16/10]"
                  roundedClass="rounded-xl"
                />

                <div className="mt-4 flex items-center justify-between gap-3 px-1">
                  <span className="text-xs font-semibold text-[#686868] dark:text-[#A5A5A3]">
                    {item.category}
                  </span>
                  <span className="text-xs text-[#8A8A86] dark:text-[#777875]">{item.year}</span>
                </div>

                <h3 className="mt-1.5 px-1 text-lg leading-snug font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                  {item.title}
                </h3>
                <p className="mt-1 px-1 text-sm text-[#686868] dark:text-[#A5A5A3]">{item.issuer}</p>
              </div>

              <p className="mt-4 border-t border-[#E5E3DD] px-1 pt-4 text-sm leading-relaxed text-[#686868] dark:border-[#303133] dark:text-[#A5A5A3]">
                {item.note}
              </p>
              {item.linkUrl && (
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center justify-center rounded-full border border-[#E5E3DD] px-4 py-2 text-sm font-medium hover:border-[#191919] dark:border-[#303133] dark:hover:border-[#F5F5F3]"
                >
                  Lihat sertifikat
                </a>
              )}
            </motion.article>
          ))}
        </div>

        {/* Mobile carousel controls */}
        {certificates.length > 1 && (
          <div className="mt-4 flex items-center justify-between md:hidden">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Achievement slides">
              {certificates.map((item, idx) => (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`Lihat ${item.title}`}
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
                aria-label="Sertifikat sebelumnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(Math.min(certificates.length - 1, activeIndex + 1))}
                disabled={activeIndex === certificates.length - 1}
                aria-label="Sertifikat berikutnya"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
