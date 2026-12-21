import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { About } from './components/About';
import { Achievements } from './components/Achievements';
import { AdminModal } from './components/AdminModal';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProjectDetail } from './components/ProjectDetail';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { SocialConnect } from './components/SocialConnect';
import { SplashScreen } from './components/SplashScreen';
import type { Lang } from './data/i18n';
import { applyUICopy } from './data/i18n';
import {
  PROJECTS,
  applyPortfolioSettings,
  getDefaultPortfolioSettings,
  ACHIEVEMENTS,
  type AchievementItem,
  type PortfolioSettings,
  type ProjectItem,
} from './data/portfolio';
import { supabase } from './lib/supabase';
import { applyTheme, readStoredTheme, type Theme } from './lib/theme';

const LANG_KEY = 'clevonext-lang';

function readStoredLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === 'en' || stored === 'id') return stored;
  } catch {
    /* storage blocked — fall through to browser language */
  }
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readStoredLang);
  const [theme, setTheme] = useState<Theme>(readStoredTheme);
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [certificates, setCertificates] = useState<AchievementItem[]>(ACHIEVEMENTS);
  const [portfolioSettings, setPortfolioSettings] = useState<PortfolioSettings>(getDefaultPortfolioSettings);
  const [, setSettingsRevision] = useState(0);
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const [sessionViews] = useState<number>(() => {
    try {
      const count = Number(window.sessionStorage.getItem('clevonext-views') ?? '0') + 1;
      window.sessionStorage.setItem('clevonext-views', String(count));
      return count;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'id'
        ? 'M. Arsyil Afif Madani — CLEVONEXT | Software Developer'
        : 'M. Arsyil Afif Madani — CLEVONEXT | Software Developer';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        lang === 'id'
          ? 'Portofolio resmi M. Arsyil Afif Madani (CLEVONEXT) — Software Developer yang membangun produk digital modern, platform web, aplikasi, dan inovasi IoT.'
          : 'Official portfolio of M. Arsyil Afif Madani (CLEVONEXT) — Software Developer building modern digital products, web platforms, applications, and IoT innovations.'
      );
    }
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore storage errors */
    }
  }, [lang]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('portfolio_certificates')
      .select('id, category, title, issuer, year, note, image_src, link_url')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!data || data.length === 0) return;
        setCertificates(data.map((row) => ({
          id: row.id,
          category: row.category || 'Certification',
          title: row.title,
          issuer: row.issuer || '',
          year: row.year || '',
          note: row.note || '',
          imageSrc: row.image_src || '',
          linkUrl: row.link_url || '',
        })));
      });
    supabase
      .from('portfolio_settings')
      .select('value')
      .eq('key', 'site')
      .maybeSingle()
      .then(({ data }) => {
        if (!data?.value) return;
        const settings = data.value as PortfolioSettings;
        applyPortfolioSettings(settings);
        if (settings.copy) applyUICopy(settings.copy);
        setPortfolioSettings(settings);
        setSettingsRevision((revision) => revision + 1);
      });

    supabase
      .from('portfolio_projects')
      .select('slug, summary, mode, live_url, app_url, repo_url, image_src, slides')
      .then(({ data }) => {
        if (!data || data.length === 0) return;
        setProjects((prev) =>
          prev.map((item) => {
            const row = data.find((r) => r.slug === item.slug);
            if (!row) return item;
            return {
              ...item,
              summary: row.summary || item.summary,
              mode: row.mode === 'gallery' || row.mode === 'app' ? row.mode : 'website',
              liveUrl: row.live_url || item.liveUrl,
              appUrl: row.app_url || item.appUrl,
              repoUrl: row.repo_url || item.repoUrl,
              imageSrc: row.image_src || item.imageSrc,
              slides: Array.isArray(row.slides) && row.slides.length > 0 ? row.slides : item.slides,
            };
          })
        );
      });
  }, []);

  // Visitor tracking: one "view" row per page view; skip when Supabase is unconfigured.
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('portfolio_visitors')
      .insert({
        path: selectedProjectSlug ? `/project/${selectedProjectSlug}` : '/',
        lang,
        user_agent: navigator.userAgent,
      })
      .then(({ error }) => {
        if (error) console.warn('Visitor tracking skipped:', error.message);
      });
    // Only track on route change, not on language toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectSlug]);

  const handleToggleLang = () => setLang((prev) => (prev === 'en' ? 'id' : 'en'));

  const handleToggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const handleSaveProject = (updated: ProjectItem) => {
    setProjects((prev) => prev.map((p) => (p.slug === updated.slug ? updated : p)));
  };

  const handleCreateProject = (created: ProjectItem) => {
    setProjects((prev) => [...prev, created]);
  };

  const handleDeleteProject = (slug: string) => {
    setProjects((prev) => prev.filter((p) => p.slug !== slug));
  };

  const handleSaveSettings = (settings: PortfolioSettings) => {
    applyPortfolioSettings(settings);
    if (settings.copy) applyUICopy(settings.copy);
    setPortfolioSettings(settings);
    setSettingsRevision((revision) => revision + 1);
  };

  const selectedProject = projects.find((p) => p.slug === selectedProjectSlug) ?? null;

  return (
    <MotionConfig reducedMotion="user">
      <SplashScreen
        visible={splashVisible}
        lang={lang}
        onFinished={() => setSplashVisible(false)}
      />
      <div className="min-h-screen bg-[#F6F5F1] text-[#191919] transition-colors duration-300 dark:bg-[#0D0E0F] dark:text-[#F5F5F3]">
        <Navbar
          lang={lang}
          theme={theme}
          onToggleLang={handleToggleLang}
          onToggleTheme={handleToggleTheme}
          onNavigateHome={() => setSelectedProjectSlug(null)}
          detailOpen={selectedProject !== null}
        />
        <main>
          {selectedProject ? (
            <ProjectDetail
              lang={lang}
              project={selectedProject}
              onBack={() => setSelectedProjectSlug(null)}
            />
          ) : (
            <>
              <Hero lang={lang} />
              <SocialConnect lang={lang} />
              <About lang={lang} />
              <Projects lang={lang} projects={projects} onSelectProject={(project) => setSelectedProjectSlug(project.slug)} />
              <Skills lang={lang} />
              <Experience lang={lang} />
              <Achievements lang={lang} certificates={certificates} />
              <Contact lang={lang} />
            </>
          )}
        </main>
        <Footer
          lang={lang}
          onOpenAdmin={() => setAdminOpen(true)}
          onNavigateHome={() => setSelectedProjectSlug(null)}
        />
        <AdminModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          projects={projects}
          certificates={certificates}
          onCertificatesChange={setCertificates}
          settings={portfolioSettings}
          onSaveSettings={handleSaveSettings}
          onSaveProject={handleSaveProject}
          onCreateProject={handleCreateProject}
          onDeleteProject={handleDeleteProject}
          localSessionViews={sessionViews}
        />
      </div>
    </MotionConfig>
  );
}
