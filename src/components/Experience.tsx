import { motion } from 'framer-motion';
import { UI_COPY, type Lang } from '../data/i18n';
import { EXPERIENCE, type ExperienceItem } from '../data/portfolio';

interface ExperienceProps {
  lang: Lang;
  experience?: ExperienceItem[];
}

const DEFAULT_EN_EXPERIENCE: ExperienceItem[] = [
  {
    period: 'Present',
    category: 'Venture',
    role: 'Founder & Software Developer',
    organization: 'CLEVONEXT',
    summary:
      'Building personal software products, web platforms, and exploring digital product design.',
  },
  {
    period: 'Ongoing',
    category: 'Education',
    role: 'Informatics Engineering Student',
    organization: '[University / Institution Name]',
    summary:
      '[Placeholder — Add your academic focus, coursework highlights, or campus tech community involvement.]',
  },
  {
    period: 'Timeline',
    category: 'Competitions & Projects',
    role: '[Placeholder — Competition / Program Role]',
    organization: '[Event / Organization]',
    summary:
      '[Placeholder — Add verified technology competitions, community programs, or collaborative project milestones.]',
  },
];

const EXPERIENCE_ID: ExperienceItem[] = [
  {
    period: 'Saat Ini',
    category: 'Usaha & Karya',
    role: 'Founder & Software Developer',
    organization: 'CLEVONEXT',
    summary:
      'Membangun produk perangkat lunak pribadi, platform web, dan mengeksplorasi desain produk digital.',
  },
  {
    period: 'Berlangsung',
    category: 'Pendidikan',
    role: 'Mahasiswa Teknik Informatika',
    organization: '[Nama Universitas / Institusi]',
    summary:
      '[Placeholder — Tambahkan fokus akademik, mata kuliah unggulan, atau keterlibatan komunitas teknologi kampus.]',
  },
  {
    period: 'Linimasa',
    category: 'Kompetisi & Proyek',
    role: '[Placeholder — Peran Kompetisi / Program]',
    organization: '[Acara / Organisasi]',
    summary:
      '[Placeholder — Tambahkan kompetisi teknologi terverifikasi, program komunitas, atau pencapaian proyek kolaboratif.]',
  },
];

export function Experience({ lang, experience }: ExperienceProps) {
  const copy = UI_COPY[lang].experience;
  const source = experience ?? EXPERIENCE;

  const isUntouchedDefault =
    source.length === DEFAULT_EN_EXPERIENCE.length &&
    source.every(
      (item, i) =>
        item.role === DEFAULT_EN_EXPERIENCE[i]?.role &&
        item.organization === DEFAULT_EN_EXPERIENCE[i]?.organization &&
        item.summary === DEFAULT_EN_EXPERIENCE[i]?.summary
    );

  const items = lang === 'id' && isUntouchedDefault ? EXPERIENCE_ID : source;

  return (
    <section
      id="experience"
      className="bg-[#ECEBE6] py-20 text-[#191919] dark:bg-[#151617] dark:text-[#F5F5F3] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-xl sm:mb-10">
          <span className="meta-label">{copy.eyebrow}</span>
          <h2 className="mt-3 text-[1.9rem] leading-[1.15] font-semibold tracking-[-0.02em] text-[#191919] dark:text-[#F5F5F3] sm:text-4xl">
            {copy.headlineStart}{' '}
            <span className="text-[#686868] dark:text-[#A5A5A3]">{copy.headlineItalic}</span>
          </h2>
        </div>

        {items.length === 0 ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9C6BE] bg-[#FFFFFF] px-6 py-10 text-center dark:border-[#303133] dark:bg-[#1B1C1E]">
            <p className="text-sm text-[#686868] dark:text-[#A5A5A3]">
              {lang === 'id'
                ? 'Belum ada data perjalanan. Tambahkan melalui Panel Admin.'
                : 'No experience entries yet. Add them via the Admin Panel.'}
            </p>
          </div>
        ) : (
          <ol className="relative border-l border-[#E5E3DD] pl-6 dark:border-[#303133] sm:pl-8">
            {items.map((item, idx) => (
              <motion.li
                key={`${item.organization}-${idx}`}
                initial={{ opacity: 1, y: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="relative pb-9 last:pb-0"
              >
                <span
                  className="absolute top-1.5 -left-[29px] h-2.5 w-2.5 rounded-full border-2 border-[#F6F5F1] bg-[#191919] dark:border-[#0D0E0F] dark:bg-[#F5F5F3] sm:-left-[37px]"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:gap-6">
                  <div className="sm:col-span-3">
                    <p className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F3]">
                      {item.period}
                    </p>
                    <span className="mt-0.5 block text-xs font-medium text-[#686868] dark:text-[#A5A5A3]">
                      {item.category}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="text-lg font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#686868] dark:text-[#A5A5A3]">
                      {item.organization}
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
