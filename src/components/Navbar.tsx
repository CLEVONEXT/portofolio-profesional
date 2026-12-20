import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Cpu, Home, Languages, Mail, Moon, Sun } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/i18n';
import { NAV_ITEMS, SITE } from '../data/portfolio';
import type { Theme } from '../lib/theme';

interface NavbarProps {
  lang: Lang;
  theme: Theme;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onNavigateHome?: () => void;
  /** When a project detail is open, highlight Home and treat it as the active item. */
  detailOpen?: boolean;
}

export function Navbar({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onNavigateHome,
  detailOpen = false,
}: NavbarProps) {
  const [isCompact, setIsCompact] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');
  const copy = UI_COPY[lang].nav;

  const navLabelMap: Record<string, string> = {
    about: copy.about,
    projects: copy.projects,
    skills: copy.skills,
    experience: copy.experience,
    achievements: copy.achievements,
  };

  useEffect(() => {
    const onScroll = () => setIsCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (detailOpen) return;
    const sectionIds = ['top', ...NAV_ITEMS.map((item) => item.id), 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [detailOpen]);

  const currentActive = detailOpen ? 'top' : activeId;

  const mobileTabs = [
    { id: 'top', label: copy.home, icon: Home },
    { id: 'projects', label: copy.projects, icon: Briefcase },
    { id: 'skills', label: copy.skills, icon: Cpu },
    { id: 'contact', label: copy.contact, icon: Mail },
  ];

  return (
    <>
      {/* Desktop adaptive navbar — wide on top, compact after scroll */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden justify-center px-4 md:flex sm:px-6">
        <motion.nav
          aria-label="Primary navigation"
          initial={false}
          animate={{
            maxWidth: isCompact ? 860 : 1180,
            marginTop: isCompact ? 10 : 18,
            paddingLeft: isCompact ? 18 : 24,
            paddingRight: isCompact ? 18 : 24,
            paddingTop: isCompact ? 8 : 12,
            paddingBottom: isCompact ? 8 : 12,
          }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-auto flex w-full items-center justify-between rounded-full border transition-[background-color,box-shadow,border-color] duration-300 ${
            isCompact
              ? 'border-[#E5E3DD]/90 bg-[#F6F5F1]/92 shadow-[0_6px_20px_rgba(25,25,25,0.08)] [backdrop-filter:blur(12px)_saturate(1.2)] dark:border-[#303133]/90 dark:bg-[#151617]/90 dark:shadow-[0_6px_20px_rgba(0,0,0,0.4)]'
              : 'border-[#E5E3DD]/80 bg-[#F6F5F1]/76 shadow-[0_2px_8px_rgba(25,25,25,0.03)] [backdrop-filter:blur(10px)_saturate(1.1)] dark:border-[#303133]/80 dark:bg-[#0D0E0F]/70'
          }`}
        >
          <a
            href="#top"
            onClick={onNavigateHome}
            className="flex items-center gap-2 text-[#191919] dark:text-[#F5F5F3]"
          >
            <motion.span
              initial={false}
              animate={{ fontSize: isCompact ? '0.9rem' : '0.98rem' }}
              transition={{ duration: 0.25 }}
              className="font-semibold tracking-[-0.01em]"
            >
              {SITE.brand}
            </motion.span>
          </a>

          <motion.ul
            initial={false}
            animate={{ gap: isCompact ? 20 : 28 }}
            transition={{ duration: 0.3 }}
            className="flex items-center"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={onNavigateHome}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative py-0.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#191919] dark:text-[#F5F5F3]'
                        : 'text-[#686868] hover:text-[#191919] dark:text-[#A5A5A3] dark:hover:text-[#F5F5F3]'
                    }`}
                  >
                    {navLabelMap[item.id] ?? item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-[#191919] dark:bg-[#F5F5F3]"
                        aria-hidden="true"
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </motion.ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Mode gelap' : 'Mode cerah'}
              title={theme === 'light' ? 'Mode gelap' : 'Mode cerah'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Ganti bahasa English / Indonesia"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 px-3 text-xs font-semibold text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'EN' : 'ID'}</span>
            </button>

            <a
              href="#contact"
              onClick={onNavigateHome}
              className={`inline-flex items-center rounded-full bg-[#191919] text-sm font-medium text-[#F5F5F3] transition-colors hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6] ${
                isCompact ? 'px-4 py-1.5' : 'px-5 py-2'
              }`}
            >
              {copy.contact}
            </a>
          </div>
        </motion.nav>
      </header>

      {/* Mobile header — logo left, theme + lang right */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E5E3DD]/80 bg-[#F6F5F1]/90 px-4 py-3 [backdrop-filter:blur(12px)_saturate(1.2)] dark:border-[#303133]/80 dark:bg-[#0D0E0F]/88 md:hidden">
        <div className="flex items-center justify-between">
          <a
            href="#top"
            onClick={onNavigateHome}
            className="flex items-center gap-2 text-[#191919] dark:text-[#F5F5F3]"
          >
            <span className="text-[0.95rem] font-semibold tracking-[-0.01em]">{SITE.brand}</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Mode gelap' : 'Mode cerah'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 text-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Ganti bahasa English / Indonesia"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 px-3 text-xs font-semibold text-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3]"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'EN' : 'ID'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation — compact, safe-area aware */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-3 bottom-0 z-40 mb-2 rounded-2xl border border-[#E5E3DD] bg-[#FFFFFF]/94 px-1.5 pt-1.5 pb-1.5 shadow-[0_6px_20px_rgba(25,25,25,0.10)] [backdrop-filter:blur(12px)_saturate(1.2)] dark:border-[#303133] dark:bg-[#151617]/94 dark:shadow-[0_6px_20px_rgba(0,0,0,0.45)] md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        <ul className="grid grid-cols-4 gap-0.5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              currentActive === tab.id || (tab.id === 'top' && currentActive === 'about');
            return (
              <li key={tab.id} className="relative">
                <a
                  href={`#${tab.id}`}
                  onClick={onNavigateHome}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium transition-colors ${
                    isActive
                      ? 'text-[#F5F5F3] dark:text-[#0D0E0F]'
                      : 'text-[#686868] dark:text-[#A5A5A3]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-tab-active"
                      className="absolute inset-0 rounded-xl bg-[#191919] dark:bg-[#F5F5F3]"
                      aria-hidden="true"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <Icon className="relative h-4 w-4" />
                  <span className="relative">{tab.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
