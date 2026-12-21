import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import type { AchievementItem } from '../data/portfolio';

interface AchievementsProps {
  lang: Lang;
  certificates: AchievementItem[];
}

const BENTO_SHAPES = [
  'md:col-span-2',
  'md:col-span-1 md:row-span-2',
  'md:col-span-2',
  'md:col-span-1',
  'md:col-span-2',
  'md:col-span-3',
];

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

        {/* Editorial bento grid — cards only, no images */}
        {certificates.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9C6BE] bg-[#FFFFFF] px-6 py-12 text-center dark:border-[#303133] dark:bg-[#1B1C1E]">
            <p className="text-base font-medium text-[#191919] dark:text-[#F5F5F3]">
              {lang === 'id' ? 'Belum ada sertifikat untuk ditampilkan.' : 'No certificates to show yet.'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#686868] dark:text-[#A5A5A3]">
              {lang === 'id'
                ? 'Tambahkan sertifikat baru melalui Panel Admin untuk menampilkannya di sini.'
                : 'Add a new certificate from the Admin Panel to display it here.'}
            </p>
          </div>
        ) : (
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2 md:mx-0 md:grid md:auto-rows-[minmax(170px,auto)] md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
        >
          {certificates.map((item, idx) => (
            <motion.article
              key={`${item.category}-${idx}`}
              initial={{ opacity: 1, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={`flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#C9C6BE] dark:border-[#303133] dark:bg-[#1B1C1E] dark:hover:border-[#4A4B4E] md:w-auto md:max-w-none md:shrink ${BENTO_SHAPES[idx % BENTO_SHAPES.length]}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#E5E3DD] px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#686868] uppercase dark:border-[#303133] dark:text-[#A5A5A3]">
                    {item.category}
                  </span>
                  <span className="text-xs font-medium text-[#8A8A86] dark:text-[#777875]">
                    {item.year}
                  </span>
                </div>

                <h3 className="mt-4 text-lg leading-snug font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#686868] dark:text-[#A5A5A3]">
                  {item.issuer}
                </p>
              </div>

              <div className="mt-4 border-t border-[#E5E3DD] pt-3 dark:border-[#303133]">
                <p className="text-sm leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                  {item.note}
                </p>
                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#191919] underline underline-offset-4 dark:text-[#F5F5F3]"
                  >
                    Lihat sertifikat
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
        )}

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
