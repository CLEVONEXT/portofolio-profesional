import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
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
  const [selected, setSelected] = useState<AchievementItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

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

        {/* Interactive editorial bento grid with certificate images */}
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
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-5 px-5 pb-2 md:mx-0 md:grid md:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] md:items-start md:gap-5 md:overflow-visible md:px-0 md:pb-0"
          >
            {certificates.map((item, idx) => {
              const hasNote = Boolean(item.note?.trim());
              return (
              <motion.article
                key={item.id || `${item.category}-${idx}`}
                initial={{ opacity: 1, y: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => setSelected(item)}
                className="group flex w-[84vw] max-w-[340px] shrink-0 cursor-pointer snap-start flex-col rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#C9C6BE] dark:border-[#303133] dark:bg-[#1B1C1E] dark:hover:border-[#4A4B4E] sm:p-5 md:w-auto md:max-w-none md:shrink"
              >
                <div>
                  <PlaceholderFrame
                    src={item.imageSrc}
                    alt={item.title}
                    label={`${item.category} Documentation`}
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-xl"
                    fit="contain"
                  />

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="rounded-full border border-[#E5E3DD] px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#686868] uppercase dark:border-[#303133] dark:text-[#A5A5A3]">
                      {item.category}
                    </span>
                    <span className="text-xs font-medium text-[#8A8A86] dark:text-[#777875]">
                      {item.year}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg leading-snug font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                    {item.title}
                  </h3>
                  {item.issuer && (
                    <p className="mt-1 text-sm font-medium text-[#686868] dark:text-[#A5A5A3]">
                      {item.issuer}
                    </p>
                  )}
                </div>

                {hasNote && (
                  <p className="mt-3 line-clamp-2 border-t border-[#E5E3DD] pt-3 text-sm leading-relaxed text-[#686868] dark:border-[#303133] dark:text-[#A5A5A3]">
                    {item.note}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E3DD] pt-3 dark:border-[#303133]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(item);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#191919] group-hover:underline group-hover:underline-offset-4 dark:text-[#F5F5F3]"
                  >
                    {lang === 'id' ? 'Lihat detail' : 'View details'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-medium text-[#686868] underline underline-offset-4 hover:text-[#191919] dark:text-[#A5A5A3] dark:hover:text-[#F5F5F3]"
                    >
                      {lang === 'id' ? 'Buka tautan' : 'Open link'}
                    </a>
                  )}
                </div>
              </motion.article>
              );
            })}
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
                  aria-label={lang === 'id' ? `Lihat ${item.title}` : `View ${item.title}`}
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
                aria-label={lang === 'id' ? 'Sertifikat sebelumnya' : 'Previous certificate'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(Math.min(certificates.length - 1, activeIndex + 1))}
                disabled={activeIndex === certificates.length - 1}
                aria-label={lang === 'id' ? 'Sertifikat berikutnya' : 'Next certificate'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#191919] disabled:opacity-40 dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Certificate Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0E0F]/80 p-4 [backdrop-filter:blur(6px)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 text-[#191919] shadow-2xl dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E5E3DD] pb-4 dark:border-[#303133]">
                <div>
                  <span className="text-xs font-semibold tracking-[0.06em] text-[#686868] uppercase dark:text-[#A5A5A3]">
                    {selected.category} · {selected.year}
                  </span>
                  <h3 id="certificate-modal-title" className="mt-1 text-xl font-semibold sm:text-2xl">
                    {selected.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#686868] dark:text-[#A5A5A3]">
                    {selected.issuer}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close certificate details"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E3DD] text-[#686868] hover:border-[#191919] hover:text-[#191919] dark:border-[#303133] dark:text-[#A5A5A3] dark:hover:border-[#F5F5F3] dark:hover:text-[#F5F5F3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">
                {selected.imageSrc ? (
                  <div className="overflow-hidden rounded-xl border border-[#E5E3DD] bg-[#F6F5F1] p-2 dark:border-[#303133] dark:bg-[#0D0E0F]">
                    <img
                      src={selected.imageSrc}
                      alt={selected.title}
                      className="mx-auto max-h-[65vh] w-full rounded-lg object-contain"
                    />
                  </div>
                ) : (
                  <PlaceholderFrame
                    alt={selected.title}
                    label={`${selected.category} Documentation`}
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-xl"
                  />
                )}
              </div>

              {selected.note && (
                <div className="mt-5 rounded-xl border border-[#E5E3DD] bg-[#F6F5F1] p-4 dark:border-[#303133] dark:bg-[#0D0E0F]">
                  <p className="text-sm leading-relaxed text-[#191919] dark:text-[#F5F5F3]">
                    {selected.note}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                {selected.linkUrl && (
                  <a
                    href={selected.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
                  >
                    {lang === 'id' ? 'Lihat Sertifikat Asli' : 'Open Credential'}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-[#E5E3DD] px-5 py-2.5 text-sm font-medium text-[#191919] hover:border-[#191919] dark:border-[#303133] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
                >
                  {lang === 'id' ? 'Tutup' : 'Close'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
