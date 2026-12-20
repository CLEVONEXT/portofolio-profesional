import { motion } from 'framer-motion';
import { UI_COPY, type Lang } from '../data/i18n';

interface AboutProps {
  lang: Lang;
}

export function About({ lang }: AboutProps) {
  const copy = UI_COPY[lang].about;

  return (
    <section
      id="about"
      className="bg-[#F6F5F1] py-20 text-[#191919] dark:bg-[#0D0E0F] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div>
            <span className="meta-label">{copy.eyebrow}</span>
            <h2 className="mt-3 max-w-xl text-[1.9rem] leading-[1.15] font-semibold tracking-[-0.02em] text-[#191919] dark:text-[#F5F5F3] sm:text-4xl">
              {copy.headlineStart}{' '}
              <span className="text-[#686868] dark:text-[#A5A5A3]">{copy.headlineItalic}</span>
            </h2>
          </div>
        </div>

        <div className="mt-10 max-w-5xl">
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="grid gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <p className="text-[17px] leading-relaxed text-[#191919] dark:text-[#F5F5F3]">
                {copy.intro}
              </p>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                {copy.journey}
              </p>
            </div>

            <dl className="mt-2 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E5E3DD] bg-[#E5E3DD] dark:border-[#303133] dark:bg-[#303133] sm:grid-cols-3 lg:col-span-12">
              {copy.highlights.map((item) => (
                <div key={item.label} className="bg-[#FFFFFF] p-5 dark:bg-[#1B1C1E]">
                  <dt className="meta-label">{item.label}</dt>
                  <dd className="mt-2 text-sm leading-relaxed font-medium text-[#191919] dark:text-[#F5F5F3]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
