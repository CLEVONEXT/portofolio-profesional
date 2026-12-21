import { ArrowUpRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { UI_COPY, type Lang } from '../data/i18n';
import { SITE } from '../data/portfolio';

/** Lucide has no brand glyphs for GitHub / LinkedIn / Instagram / TikTok; use recognizable inline SVG marks. */
const ICONS: Record<string, ReactElement> = {
  GitHub: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.15c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.52c0-1.32-.02-3.01-1.83-3.01-1.84 0-2.12 1.43-2.12 2.91V21h-4V9Z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  TikTok: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.84-2.48V9.77a5.68 5.68 0 1 0 4.93 5.64V8.9a7.35 7.35 0 0 0 4.3 1.38V7.19a4.3 4.3 0 0 1-3.24-1.37Z" />
    </svg>
  ),
  Email: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  ),
};

interface SocialConnectProps {
  lang: Lang;
}

export function SocialConnect({ lang }: SocialConnectProps) {
  const label = UI_COPY[lang].hero.connect;

  return (
    <section aria-label={label} className="border-y border-[#E5E3DD] bg-[#ECEBE6] dark:border-[#303133] dark:bg-[#151617]">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-[#191919] dark:text-[#F5F5F3]">{label}</span>
          <span className="text-xs text-[#686868] dark:text-[#A5A5A3]">
            {SITE.socials.length} {lang === 'id' ? 'kanal' : 'channels'}
          </span>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SITE.socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target={social.href.startsWith('mailto:') ? undefined : '_blank'}
                rel={social.href.startsWith('mailto:') ? undefined : 'noreferrer'}
                aria-label={social.label}
                title={social.label}
                className="group flex min-h-20 items-center gap-3 rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] p-4 text-[#191919] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#191919] hover:shadow-lg dark:border-[#303133] dark:bg-[#1B1C1E] dark:text-[#F5F5F3] dark:hover:border-[#F5F5F3]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5E3DD] dark:border-[#303133]">
                  {ICONS[social.label] ?? <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{social.label}</span>
                  <span className="mt-0.5 block truncate text-xs text-[#686868] dark:text-[#A5A5A3]">{social.handle}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
