import { motion } from 'framer-motion';
import { UI_COPY, type Lang } from '../data/i18n';
import type { AchievementItem } from '../data/portfolio';
import { PlaceholderFrame } from './PlaceholderFrame';

interface AchievementsProps {
  lang: Lang;
  certificates: AchievementItem[];
}

export function Achievements({ lang, certificates }: AchievementsProps) {
  const copy = UI_COPY[lang].achievements;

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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {certificates.map((item, idx) => (
            <motion.article
              key={`${item.category}-${idx}`}
              initial={{ opacity: 1, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF] p-4 dark:border-[#303133] dark:bg-[#1B1C1E]"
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
      </div>
    </section>
  );
}
