import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Flag,
  Globe,
  Layout,
  Mail,
  MapPin,
  Monitor,
  PenTool,
  Server,
  Star,
  User,
} from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import { SITE, SKILL_GROUPS, TECH_STACK_BADGES } from '../data/portfolio';

interface SkillsProps {
  lang: Lang;
}

const GROUP_ICONS: Record<string, typeof Layout> = {
  frontend: Layout,
  backend: Server,
  design: PenTool,
  tools: Monitor,
};

const REPO_ICON = 'h-3.5 w-3.5 shrink-0';

/** Map each skill domain to a short repo-style description and primary language label. */
const GROUP_REPO_META: Record<string, { summary: Record<Lang, string>; language: string }> = {
  frontend: {
    summary: {
      en: 'Building responsive, accessible interfaces with modern component architecture and fluid interactions.',
      id: 'Membangun antarmuka responsif dan aksesibel dengan arsitektur komponen modern dan interaksi yang luwes.',
    },
    language: 'JavaScript',
  },
  backend: {
    summary: {
      en: 'Designing structured server logic, relational schemas, and reliable application foundations.',
      id: 'Merancang logika server terstruktur, skema relasional, dan fondasi aplikasi yang andal.',
    },
    language: 'PHP',
  },
  design: {
    summary: {
      en: 'Translating complex ideas into clear user flows, balanced typography, and cohesive visual systems.',
      id: 'Menerjemahkan ide kompleks menjadi alur pengguna yang jelas, tipografi seimbang, dan sistem visual yang kohesif.',
    },
    language: 'Figma',
  },
  tools: {
    summary: {
      en: 'Daily workflow tools for version control, collaboration, and disciplined software delivery.',
      id: 'Peralatan kerja harian untuk kontrol versi, kolaborasi, dan pengiriman perangkat lunak yang disiplin.',
    },
    language: 'Git',
  },
};

const BADGE_ACCENT: Record<string, string> = {
  JavaScript: '#C9A227',
  PHP: '#6B7FA3',
  Figma: '#E0603A',
  Git: '#D9573A',
};

export function Skills({ lang }: SkillsProps) {
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const copy = UI_COPY[lang].skills;

  const toggleTech = (name: string) => {
    setSelectedTech((prev) => (prev === name ? null : name));
  };

  const matchedGroups = selectedTech
    ? SKILL_GROUPS.filter((g) => g.items.includes(selectedTech))
    : SKILL_GROUPS;

  return (
    <section
      id="skills"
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

        {/* GitHub-profile style layout: profile sidebar left, content right */}
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left profile column */}
          <aside className="lg:col-span-3">
            {/* Circular avatar placeholder */}
            <div className="flex flex-col items-center lg:items-start">
              <div
                role="img"
                aria-label={`Portrait of ${SITE.owner}`}
                className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[#E5E3DD] bg-[#FFFFFF] text-[#686868] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#A5A5A3] lg:h-44 lg:w-44"
              >
                {SITE.profileImage ? (
                  <img src={SITE.profileImage} alt={SITE.owner} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-12 w-12 lg:h-16 lg:w-16" aria-hidden="true" />
                )}
              </div>

              <h3 className="mt-4 text-xl leading-tight font-semibold tracking-[-0.02em] text-[#191919] dark:text-[#F5F5F3]">
                {SITE.owner}
              </h3>
              <p className="mt-0.5 text-sm text-[#686868] dark:text-[#A5A5A3]">
                {SITE.brand} · {SITE.role}
              </p>
            </div>

            <a
              href="#contact"
              className="mt-4 block w-full rounded-lg border border-[#E5E3DD] bg-[#F6F5F1] px-3 py-1.5 text-center text-sm font-medium text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
            >
              {copy.connectBtn}
            </a>

            <ul className="mt-4 space-y-2.5 text-sm text-[#686868] dark:text-[#A5A5A3]">
              <li className="flex items-center gap-2">
                <BookOpen className={REPO_ICON} aria-hidden="true" />
                <span>
                  {lang === 'id'
                    ? 'Siswa SMK Software Engineering'
                    : 'Software Engineering Vocational Student'}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className={REPO_ICON} aria-hidden="true" />
                <span>{SITE.location}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className={REPO_ICON} aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="truncate hover:text-[#191919] dark:hover:text-[#F5F5F3]">
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Globe className={REPO_ICON} aria-hidden="true" />
                <span>
                  {matchedGroups.length} / {SKILL_GROUPS.length}{' '}
                  {lang === 'id' ? 'domain keahlian' : 'skill domains'}
                </span>
              </li>
              {selectedTech && (
                <li className="flex items-center gap-2">
                  <Flag className={REPO_ICON} aria-hidden="true" />
                  <span>
                    {copy.filteredBy}: {selectedTech}
                  </span>
                </li>
              )}
            </ul>
          </aside>

          {/* Right content column */}
          <div className="space-y-6 lg:col-span-9">
            {/* Tech Stack panel */}
            <div className="rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] p-5 dark:border-[#303133] dark:bg-[#151617] sm:p-6">
              <div className="flex items-center justify-between gap-3 font-mono text-xs text-[#8A8A86] dark:text-[#777875]">
                <span>{SITE.brand} / README.md</span>
                {selectedTech && (
                  <button
                    type="button"
                    onClick={() => setSelectedTech(null)}
                    className="font-sans text-xs font-medium text-[#191919] underline underline-offset-4 dark:text-[#F5F5F3]"
                  >
                    {copy.reset}
                  </button>
                )}
              </div>

              <h3 className="mt-4 flex items-center gap-2 text-xl font-semibold tracking-[-0.01em] text-[#191919] dark:text-[#F5F5F3]">
                <Monitor className="h-5 w-5" aria-hidden="true" />
                {copy.techStackTitle}
              </h3>

              <div
                className="mt-4 flex flex-wrap gap-2"
                role="group"
                aria-label="Filter by technology"
              >
                {TECH_STACK_BADGES.map((badge) => {
                  const isSelected = selectedTech === badge.name;
                  const isDimmed = Boolean(selectedTech) && !isSelected;

                  return (
                    <button
                      key={badge.name}
                      type="button"
                      onClick={() => toggleTech(badge.name)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-[0.04em] text-white uppercase transition-opacity duration-200 ${
                        isSelected ? 'ring-2 ring-[#191919] ring-offset-2 ring-offset-[#FFFFFF] dark:ring-[#F5F5F3] dark:ring-offset-[#151617]' : ''
                      } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                      style={{ backgroundColor: badge.color }}
                    >
                      {badge.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skill domains as repository cards */}
            <div>
              <h3 className="mb-3 text-base font-semibold text-[#191919] dark:text-[#F5F5F3]">
                {copy.domainsTitle}
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {matchedGroups.map((group, index) => {
                  const Icon = GROUP_ICONS[group.id] ?? Layout;
                  const meta = GROUP_REPO_META[group.id];
                  const langColor = selectedTech
                    ? TECH_STACK_BADGES.find((b) => b.name === selectedTech)?.color ?? '#8A8A86'
                    : BADGE_ACCENT[meta?.language ?? ''] ?? '#8A8A86';

                  return (
                    <motion.article
                      key={group.id}
                      initial={{ opacity: 1, y: 0 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.35, delay: index * 0.04 }}
                      className="flex flex-col rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] p-4 transition-colors hover:border-[#C9C6BE] dark:border-[#303133] dark:bg-[#151617] dark:hover:border-[#4A4B4E] sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <Icon className="h-4 w-4 shrink-0 text-[#686868] dark:text-[#A5A5A3]" aria-hidden="true" />
                          <h4 className="truncate text-[15px] font-semibold text-[#191919] dark:text-[#F5F5F3]">
                            {group.category}
                          </h4>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#E5E3DD] px-2 py-0.5 text-[10px] font-medium text-[#8A8A86] dark:border-[#303133] dark:text-[#777875]">
                          Public
                        </span>
                      </div>

                      <p className="mt-2.5 flex-1 text-[13px] leading-relaxed text-[#686868] dark:text-[#A5A5A3]">
                        {meta?.summary[lang] ?? group.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#686868] dark:text-[#A5A5A3]">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: langColor }}
                            aria-hidden="true"
                          />
                          {selectedTech ?? meta?.language ?? group.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5" aria-hidden="true" />
                          {group.items.length}
                        </span>
                      </div>

                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-md bg-[#F6F5F1] px-2 py-0.5 text-[11px] font-medium text-[#686868] dark:bg-[#1B1C1E] dark:text-[#A5A5A3]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </motion.article>
                  );
                })}
              </div>

              {matchedGroups.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#E5E3DD] p-6 text-center text-sm text-[#686868] dark:border-[#303133] dark:text-[#A5A5A3]">
                  {lang === 'id'
                    ? 'Belum ada domain keahlian yang cocok dengan filter ini.'
                    : 'No skill domain matches this filter yet.'}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
