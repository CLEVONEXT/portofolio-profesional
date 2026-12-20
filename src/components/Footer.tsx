import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { UI_COPY, type Lang } from '../data/i18n';
import { NAV_ITEMS, SITE } from '../data/portfolio';

interface FooterProps {
  lang: Lang;
  onOpenAdmin: () => void;
  onNavigateHome?: () => void;
}

export function Footer({ lang, onOpenAdmin, onNavigateHome }: FooterProps) {
  const copy = UI_COPY[lang].footer;
  const navCopy = UI_COPY[lang].nav;

  const navLabelMap: Record<string, string> = {
    about: navCopy.about,
    projects: navCopy.projects,
    skills: navCopy.skills,
    experience: navCopy.experience,
    achievements: navCopy.achievements,
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Double-tap support for touch devices (dblclick alone does not fire reliably on mobile).
  const lastTapRef = useRef(0);
  const handleTouchEnd = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 350) {
      onOpenAdmin();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-[#E5E3DD] bg-[#ECEBE6] text-[#686868] dark:border-[#303133] dark:bg-[#151617] dark:text-[#A5A5A3]">
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-mobile-nav sm:px-6 lg:px-8 md:pt-16">
        {/* Main grid — brand full-width on mobile, nav + connect sit side by side */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-12 md:gap-10">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-5">
            {/* Brand name is the discreet admin entry: double-click (or double-tap on touch) opens the admin login. */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onDoubleClick={onOpenAdmin}
                onTouchEnd={handleTouchEnd}
                title={copy.adminTitle}
                aria-label={copy.adminTitle}
                className="cursor-default rounded-md font-semibold tracking-[-0.01em] text-[#191919] transition-colors select-none hover:text-[#191919] dark:text-[#F5F5F3]"
              >
                {SITE.brand}
              </button>
            </div>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed">{copy.tagline}</p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5E3DD] bg-[#FFFFFF] px-3.5 py-1.5 dark:border-[#303133] dark:bg-[#1B1C1E]">
              <span className="text-xs font-medium text-[#191919] dark:text-[#F5F5F3]">
                {copy.statusLabel} · {copy.statusValue}
              </span>
            </div>
          </div>

          {/* Navigation column */}
          <div className="col-span-1 md:col-span-3">
            <h3 className="meta-label">{copy.exploreHeading}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={onNavigateHome}
                    className="transition-colors hover:text-[#191919] dark:hover:text-[#F5F5F3]"
                  >
                    {navLabelMap[item.id] ?? item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#contact"
                  onClick={onNavigateHome}
                  className="transition-colors hover:text-[#191919] dark:hover:text-[#F5F5F3]"
                >
                  {navCopy.contact}
                </a>
              </li>
            </ul>
          </div>

          {/* Connect column */}
          <div className="col-span-1 md:col-span-4">
            <h3 className="meta-label">{copy.connectHeading}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SITE.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#191919] dark:hover:text-[#F5F5F3]"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#E5E3DD] pt-6 text-xs dark:border-[#303133]">
          <p>
            © {new Date().getFullYear()} {SITE.owner}
          </p>

          <div className="flex items-center gap-4">
            <span>{copy.rights}</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 font-medium text-[#191919] transition-colors dark:text-[#F5F5F3]"
            >
              {copy.backToTop}
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
