import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import { SITE } from '../data/portfolio';
import { CvModal } from './CvModal';
import { PlaceholderFrame } from './PlaceholderFrame';

interface HeroProps {
  lang: Lang;
}

export function Hero({ lang }: HeroProps) {
  const copy = UI_COPY[lang].hero;
  const [cvOpen, setCvOpen] = useState(false);

  return (
    <section
      id="top"
      className="bg-[#F6F5F1] pt-20 pb-16 text-[#191919] dark:bg-[#0D0E0F] dark:text-[#F5F5F3] sm:pt-32 sm:pb-24 md:pt-40"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* Mobile: label → headline → description → CTA → portrait.
            Desktop: split editorial with text left, portrait right. */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Text column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:order-1 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-3 py-1 dark:border-[#303133] dark:bg-[#1B1C1E]">
              <span className="text-[11px] font-semibold tracking-[0.08em] text-[#686868] dark:text-[#A5A5A3]">
                {copy.badge}
              </span>
            </span>

            <h1 className="mt-5 text-[2.15rem] leading-[1.12] font-bold tracking-[-0.03em] text-[#191919] dark:text-[#F5F5F3] sm:text-5xl lg:text-[3.6rem]">
              {copy.headlineStart}{' '}
              <span className="text-[#686868] dark:text-[#A5A5A3]">{copy.headlineItalic}</span>{' '}
              {copy.headlineEnd}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3] sm:text-base">
              {copy.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-[#191919] px-5 py-3 text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]"
              >
                {copy.ctaWork}
                <ArrowDownRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
              >
                {copy.ctaConnect}
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setCvOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
              >
                <FileText className="h-4 w-4" />
                {copy.ctaCv}
              </button>
            </div>
          </motion.div>

          {/* Portrait column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:order-2 lg:col-span-5"
          >
            <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
              <PlaceholderFrame
                src={SITE.profileImage || undefined}
                alt={`Portrait of ${SITE.owner}`}
                label={`Portrait of ${SITE.owner}`}
                aspectClass="aspect-[4/5] lg:aspect-[4/5]"
                roundedClass="rounded-2xl"
              />

              {/* Name plate overlapping the bottom edge of the portrait */}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-[#E5E3DD] bg-[#FFFFFF]/95 px-4 py-3 [backdrop-filter:blur(8px)] dark:border-[#303133] dark:bg-[#1B1C1E]/95">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#191919] dark:text-[#F5F5F3]">
                    {SITE.owner}
                  </p>
                  <p className="truncate text-xs text-[#686868] dark:text-[#A5A5A3]">
                    {SITE.role} · {SITE.brand}
                  </p>
                </div>
                <span className="ml-3 hidden shrink-0 text-xs text-[#8A8A86] dark:text-[#777875] sm:block">
                  {SITE.location}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} lang={lang} />
    </section>
  );
}
