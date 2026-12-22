import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Award, Briefcase, Cpu, Home, Languages, Mail, Moon, Sun } from 'lucide-react';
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
    let rafId = 0;
    const sectionIds = ['top', ...NAV_ITEMS.map((item) => item.id), 'contact'];

    const updateNavState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setIsCompact(scrollY > 80);

      if (detailOpen) return;

      if (scrollY < 80) {
        setActiveId('top');
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId('contact');
        return;
      }

      // Pick the last section whose top edge has passed the comfortable reading threshold.
      const threshold = 150;
      let current = 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateNavState);
      }
    };

    updateNavState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [detailOpen]);

  const handleSectionClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();

      const scrollToTarget = () => {
        if (id === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setActiveId('top');
          return;
        }
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveId(id);
        }
      };

      if (detailOpen && onNavigateHome) {
        onNavigateHome();
        // Wait for ProjectDetail to unmount and home sections to render before scrolling.
        window.requestAnimationFrame(() => {
          window.setTimeout(scrollToTarget, 40);
        });
      } else {
        scrollToTarget();
      }
    },
    [detailOpen, onNavigateHome]
  );

  const currentActive = detailOpen ? 'top' : activeId;

  // Map secondary sections to the closest mobile bottom tab so one tab is always active.
  const mobileActiveId =
    currentActive === 'about'
      ? 'top'
      : currentActive === 'experience'
        ? 'skills'
        : currentActive;

  const mobileTabs = [
    { id: 'top', label: copy.home, icon: Home },
    { id: 'projects', label: copy.projects, icon: Briefcase },
    { id: 'skills', label: copy.skills, icon: Cpu },
    { id: 'achievements', label: lang === 'id' ? 'Sertifikat' : 'Awards', icon: Award },
    { id: 'contact', label: copy.contact, icon: Mail },
  ];

  return (
    <>
      {/* Desktop adaptive navbar — wide on top, compact after scroll */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 hidden justify-center px-4 md:flex sm:px-6">
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto flex w-full items-center justify-between rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCompact
              ? 'mt-2.5 max-w-[860px] border-[#FFFFFF]/65 bg-[#F6F5F1]/72 px-4.5 py-2 shadow-[0_8px_28px_rgba(25,25,25,0.08)] ring-1 ring-inset ring-[#FFFFFF]/60 [backdrop-filter:blur(18px)_saturate(1.5)] dark:border-[#FFFFFF]/12 dark:bg-[#151617]/72 dark:shadow-[0_8px_28px_rgba(0,0,0,0.45)] dark:ring-[#FFFFFF]/8'
              : 'mt-4 max-w-[1180px] border-[#FFFFFF]/55 bg-[#F6F5F1]/60 px-6 py-3 shadow-[0_4px_16px_rgba(25,25,25,0.04)] ring-1 ring-inset ring-[#FFFFFF]/50 [backdrop-filter:blur(14px)_saturate(1.4)] dark:border-[#FFFFFF]/10 dark:bg-[#0D0E0F]/58 dark:ring-[#FFFFFF]/6'
          }`}
        >
          <a
            href="#top"
            onClick={(e) => handleSectionClick(e, 'top')}
            className={`flex items-center gap-2 font-semibold tracking-[-0.01em] text-[#191919] transition-transform duration-300 dark:text-[#F5F5F3] ${
              isCompact ? 'scale-95 text-[0.95rem]' : 'scale-100 text-base'
            }`}
          >
            {SITE.brand}
          </a>

          <ul
            className={`flex items-center transition-all duration-300 ${
              isCompact ? 'gap-5' : 'gap-7'
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleSectionClick(e, item.id)}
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
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                lang === 'id'
                  ? theme === 'light'
                    ? 'Mode gelap'
                    : 'Mode cerah'
                  : theme === 'light'
                    ? 'Dark mode'
                    : 'Light mode'
              }
              title={
                lang === 'id'
                  ? theme === 'light'
                    ? 'Mode gelap'
                    : 'Mode cerah'
                  : theme === 'light'
                    ? 'Dark mode'
                    : 'Light mode'
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={
                lang === 'id'
                  ? 'Ganti bahasa English / Indonesia'
                  : 'Switch language English / Indonesian'
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 px-3 text-xs font-semibold text-[#191919] transition-colors hover:border-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'EN' : 'ID'}</span>
            </button>

            <a
              href="#contact"
              onClick={(e) => handleSectionClick(e, 'contact')}
              aria-current={currentActive === 'contact' ? 'location' : undefined}
              className={`inline-flex items-center rounded-full text-sm font-medium transition-all ${
                currentActive === 'contact'
                  ? 'bg-[#2E2F31] text-[#F5F5F3] ring-2 ring-[#191919]/25 dark:bg-[#D9D9D6] dark:text-[#0D0E0F] dark:ring-[#F5F5F3]/25'
                  : 'bg-[#191919] text-[#F5F5F3] hover:bg-[#2E2F31] dark:bg-[#F5F5F3] dark:text-[#0D0E0F] dark:hover:bg-[#D9D9D6]'
              } ${isCompact ? 'px-4 py-1.5' : 'px-5 py-2'}`}
            >
              {copy.contact}
            </a>
          </div>
        </nav>
      </header>

      {/* Mobile header — frosted glassmorphism */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#FFFFFF]/50 bg-[#F6F5F1]/70 px-4 py-3 [backdrop-filter:blur(18px)_saturate(1.5)] dark:border-[#FFFFFF]/10 dark:bg-[#0D0E0F]/68 md:hidden">
        <div className="flex items-center justify-between">
          <a
            href="#top"
            onClick={(e) => handleSectionClick(e, 'top')}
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
              aria-label={
                lang === 'id'
                  ? 'Ganti bahasa English / Indonesia'
                  : 'Switch language English / Indonesian'
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E3DD] bg-[#FFFFFF]/70 px-3 text-xs font-semibold text-[#191919] dark:border-[#303133] dark:bg-[#1B1C1E]/70 dark:text-[#F5F5F3]"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'EN' : 'ID'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation — matching Admin bottom bar with top active indicator */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-3 bottom-0 z-40 mb-2 rounded-2xl border border-[#FFFFFF]/65 bg-[#FFFFFF]/78 px-1.5 pt-1 pb-1.5 shadow-[0_8px_28px_rgba(25,25,25,0.12)] ring-1 ring-inset ring-[#FFFFFF]/60 [backdrop-filter:blur(18px)_saturate(1.5)] dark:border-[#FFFFFF]/12 dark:bg-[#151617]/82 dark:shadow-[0_8px_28px_rgba(0,0,0,0.5)] dark:ring-[#FFFFFF]/8 md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        <ul className="grid grid-cols-5 gap-0.5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = mobileActiveId === tab.id;
            return (
              <li key={tab.id} className="relative">
                <a
                  href={`#${tab.id}`}
                  onClick={(e) => handleSectionClick(e, tab.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors ${
                    isActive
                      ? 'text-[#191919] dark:text-[#F5F5F3]'
                      : 'text-[#686868] hover:text-[#191919] dark:text-[#A5A5A3] dark:hover:text-[#F5F5F3]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-tab-active"
                      className="absolute top-0 h-0.5 w-6 rounded-full bg-[#191919] dark:bg-[#F5F5F3]"
                      aria-hidden="true"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <Icon
                    className="relative h-[18px] w-[18px]"
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                  <span className="relative max-w-full truncate">{tab.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
