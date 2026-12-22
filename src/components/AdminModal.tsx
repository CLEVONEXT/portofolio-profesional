import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  Award,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  MousePointerClick,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import type { AchievementItem, PortfolioSettings, ProjectItem, ProjectSlide } from '../data/portfolio';
import { UI_COPY, applyUICopy, type UILanguages } from '../data/i18n';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { translateLeaves, twin, type Bilingual, type SiteCopy, type TargetLang } from '../lib/translate';
import {
  formatBytes,
  uploadAssetWithProgress,
  type UploadProgressInfo,
} from '../lib/storageUpload';
import { ImageCropModal, type AspectPreset } from './ImageCropModal';

interface VisitorRow {
  id: string;
  path: string;
  lang: string;
  visited_at: string;
  user_agent?: string;
}

interface MessageRow {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  certificates: AchievementItem[];
  onCertificatesChange: (certificates: AchievementItem[]) => void;
  settings: PortfolioSettings;
  onSaveSettings: (settings: PortfolioSettings) => void;
  onSaveProject: (updated: ProjectItem) => void;
  onCreateProject: (created: ProjectItem) => void;
  onDeleteProject: (slug: string) => void;
  localSessionViews: number;
}

type AdminTab = 'overview' | 'visitors' | 'messages' | 'projects' | 'certificates' | 'settings';
type SettingsSection = 'profile' | 'photo' | 'cv' | 'about' | 'experience' | 'socials' | 'skills' | 'copy';

const FONT = 'font-sans';

const INPUT =
  'mt-1.5 w-full rounded-xl border border-[#303133] bg-[#151617] px-3.5 py-2.5 text-sm text-[#F5F5F3] placeholder:text-[#777875] focus:border-[#F5F5F3] focus:outline-none';

const CARD =
  'rounded-2xl border border-[#303133] bg-[#151617] p-4';

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
}

export function AdminModal({
  open,
  onClose,
  projects,
  certificates,
  onCertificatesChange,
  settings,
  onSaveSettings,
  onSaveProject,
  onCreateProject,
  onDeleteProject,
  localSessionViews,
}: AdminModalProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const authErrorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (authError) authErrorRef.current?.focus();
  }, [authError]);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [totalVisitors, setTotalVisitors] = useState<number>(0);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [messagesError, setMessagesError] = useState('');

  const [selectedSlug, setSelectedSlug] = useState(projects[0]?.slug ?? '');
  const [draft, setDraft] = useState<ProjectItem | null>(projects[0] ?? null);
  const [isCreating, setIsCreating] = useState(false);
  const [stackInput, setStackInput] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState<PortfolioSettings>(settings);
  const [settingsText, setSettingsText] = useState('');
  const [copyText, setCopyText] = useState('');
  const [autoLang, setAutoLang] = useState<TargetLang>('en');
  const [translating, setTranslating] = useState(false);
  const [settingsSaveMessage, setSettingsSaveMessage] = useState('');
  const [profileUploadLoading, setProfileUploadLoading] = useState(false);
  const [profileUploadError, setProfileUploadError] = useState('');
  const [profileUploadProgress, setProfileUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [cvUploadLoading, setCvUploadLoading] = useState(false);
  const [cvUploadError, setCvUploadError] = useState('');
  const [cvUploadProgress, setCvUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [certificateUploadProgress, setCertificateUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [projectUploadLoading, setProjectUploadLoading] = useState(false);
  const [projectUploadError, setProjectUploadError] = useState('');
  const [projectUploadProgress, setProjectUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [cropTarget, setCropTarget] = useState<{
    file: File;
    aspect: AspectPreset;
    preserveQuality?: boolean;
    onDone: (croppedFile: File) => void;
  } | null>(null);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('profile');

  const [certificateDraft, setCertificateDraft] = useState<AchievementItem | null>(certificates[0] ?? null);
  const [selectedCertificateId, setSelectedCertificateId] = useState(certificates[0]?.id ?? '');
  const [isCreatingCertificate, setIsCreatingCertificate] = useState(false);
  const [certificateUploadLoading, setCertificateUploadLoading] = useState(false);
  const [certificateUploadError, setCertificateUploadError] = useState('');
  const [certificateMessage, setCertificateMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'project' | 'certificate' | 'message'; id: string } | null>(null);

  useEffect(() => {
    if (isCreatingCertificate) return;
    const found = certificates.find((item) => item.id === selectedCertificateId) ?? certificates[0] ?? null;
    setCertificateDraft(found ? { ...found } : null);
  }, [certificates, selectedCertificateId, isCreatingCertificate]);

  useEffect(() => setSettingsDraft(settings), [settings]);
  useEffect(() => {
    // Show only the chosen editor language; saving mirrors it into EN/ID automatically.
    const full = (settingsDraft.copy ?? UI_COPY) as unknown as Bilingual<SiteCopy>;
    setCopyText(JSON.stringify(full[autoLang] ?? {}, null, 2));
  }, [settingsDraft.copy, autoLang]);
  useEffect(() => {
    if (tab === 'settings') {
      setSettingsText(JSON.stringify({
        skillGroups: settingsDraft.skillGroups,
        techBadges: settingsDraft.techBadges,
      }, null, 2));
    }
  }, [tab]); // initialize JSON when the settings tab is opened

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => subscription.unsubscribe();
  }, []);

  // Load analytics whenever the panel opens while signed in
  useEffect(() => {
    if (!open || !session || !supabase) return;
    supabase
      .from('portfolio_visitors')
      .select('id, path, lang, visited_at, user_agent', { count: 'exact' })
      .order('visited_at', { ascending: false })
      .limit(100)
      .then(({ data, count, error }) => {
        if (error) return;
        setVisitors(data ?? []);
        setTotalVisitors(count ?? data?.length ?? 0);
      });

    supabase
      .from('portfolio_messages')
      .select('id, name, email, message, created_at')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (error) {
          setMessagesError(error.message);
          return;
        }
        setMessagesError('');
        setMessages(data ?? []);
      });
  }, [open, session]);

  useEffect(() => {
    if (isCreating) return;
    const found = projects.find((p) => p.slug === selectedSlug) ?? projects[0] ?? null;
    setDraft(found ? { ...found, slides: found.slides ? [...found.slides] : [] } : null);
    setStackInput(found ? found.stack.join(', ') : '');
    setSaveMessage('');
    setSaveError('');
  }, [selectedSlug, projects, open, isCreating]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const todayPrefix = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const todayVisitors = visitors.filter((v) => v.visited_at?.startsWith(todayPrefix)).length;
  const uniquePaths = new Set(visitors.map((v) => v.path || '/')).size;
  const langBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    visitors.forEach((v) => {
      const key = (v.lang || 'en').toUpperCase();
      counts[key] = (counts[key] ?? 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [visitors]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setAuthLoading(false);
    if (error) {
      setAuthError(error.message);
    } else {
      setPassword('');
      setShowPassword(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const startNewProject = () => {
    const newSlug = `project-${Date.now()}`;
    setIsCreating(true);
    const blank: ProjectItem = {
      slug: newSlug,
      title: 'New Project',
      category: 'Web & App',
      year: String(new Date().getFullYear()),
      role: 'Developer',
      summary: '',
      overview: '',
      challenges: '',
      contribution: '',
      stack: ['React'],
      mode: 'website',
      aspect: 'landscape',
      imageAlt: 'Project preview',
      slides: [],
    };
    setDraft(blank);
    setStackInput('React');
    setSaveMessage('');
    setSaveError('');
  };

  const updateSlide = (index: number, patch: Partial<ProjectSlide>) => {
    if (!draft) return;
    const nextSlides = [...(draft.slides ?? [])];
    nextSlides[index] = { ...nextSlides[index], ...patch };
    setDraft({ ...draft, slides: nextSlides });
  };

  const addSlide = () => {
    if (!draft) return;
    const nextSlides = [
      ...(draft.slides ?? []),
      { imageUrl: '', label: 'New Slide', description: '' },
    ];
    setDraft({ ...draft, slides: nextSlides });
  };

  const removeSlide = (index: number) => {
    if (!draft) return;
    const nextSlides = (draft.slides ?? []).filter((_, idx) => idx !== index);
    setDraft({ ...draft, slides: nextSlides });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft || !supabase) return;
    setSaving(true);
    setSaveMessage('');
    setSaveError('');

    const normalized: ProjectItem = {
      ...draft,
      stack: stackInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const { error } = await supabase.from('portfolio_projects').upsert(
      {
        slug: normalized.slug,
        title: normalized.title,
        category: normalized.category,
        year: normalized.year,
        role: normalized.role,
        summary: normalized.summary,
        overview: normalized.overview,
        challenges: normalized.challenges,
        contribution: normalized.contribution,
        stack: normalized.stack,
        mode: normalized.mode,
        live_url: normalized.liveUrl ?? '',
        app_url: normalized.appUrl ?? '',
        repo_url: normalized.repoUrl ?? '',
        image_src: normalized.imageSrc ?? '',
        slides: normalized.slides ?? [],
      },
      { onConflict: 'slug' }
    );

    setSaving(false);
    if (error) {
      setSaveError(`Supabase error: ${error.message}`);
      return;
    }

    if (isCreating) {
      onCreateProject(normalized);
      setIsCreating(false);
      setSelectedSlug(normalized.slug);
    } else {
      onSaveProject(normalized);
    }

    if (settingsDraft.deletedProjectSlugs?.includes(normalized.slug)) {
      const nextSettings: PortfolioSettings = {
        ...settingsDraft,
        deletedProjectSlugs: settingsDraft.deletedProjectSlugs.filter(
          (s) => s !== normalized.slug
        ),
      };
      setSettingsDraft(nextSettings);
      onSaveSettings(nextSettings);
      await supabase
        .from('portfolio_settings')
        .upsert({ key: 'site', value: nextSettings }, { onConflict: 'key' });
    }

    setSaveMessage('Saved to Supabase successfully.');
  };

  const handleDelete = async (slugOverride?: string) => {
    const targetSlug = slugOverride ?? draft?.slug;
    if (!targetSlug || !supabase) return;
    setSaving(true);
    setSaveError('');
    const { error } = await supabase.from('portfolio_projects').delete().eq('slug', targetSlug);
    if (error) {
      setSaving(false);
      setSaveError(`Delete error: ${error.message}`);
      return;
    }

    const prevDeleted = settingsDraft.deletedProjectSlugs ?? [];
    if (!prevDeleted.includes(targetSlug)) {
      const nextSettings: PortfolioSettings = {
        ...settingsDraft,
        deletedProjectSlugs: [...prevDeleted, targetSlug],
      };
      setSettingsDraft(nextSettings);
      onSaveSettings(nextSettings);
      const { error: settingsErr } = await supabase
        .from('portfolio_settings')
        .upsert({ key: 'site', value: nextSettings }, { onConflict: 'key' });
      if (settingsErr) {
        setSaving(false);
        setSaveError(`Delete sync error: ${settingsErr.message}`);
        return;
      }
    }

    setSaving(false);
    onDeleteProject(targetSlug);
    const remaining = projects.filter((p) => p.slug !== targetSlug);
    if (remaining[0]) setSelectedSlug(remaining[0].slug);
    else setSelectedSlug('');
    setSaveMessage('Project removed.');
  };

  const handleDeleteMessage = async (id: string) => {
    setConfirmDelete(null);
    if (!supabase) return;
    const { error } = await supabase.from('portfolio_messages').delete().eq('id', id);
    if (!error) setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleDeleteProjectBySlug = async (slug: string) => {
    setConfirmDelete(null);
    if (draft?.slug === slug) {
      setIsCreating(false);
    }
    await handleDelete(slug);
  };

  const handleDeleteCertificateById = async (id: string) => {
    setConfirmDelete(null);
    if (!supabase) return;
    setSaving(true);
    const { error } = await supabase
      .from('portfolio_certificates')
      .delete()
      .eq('id', id);
    setSaving(false);
    if (error) {
      setCertificateUploadError(error.message);
      return;
    }
    const next = certificates.filter((item) => item.id !== id);
    onCertificatesChange(next);
    if (certificateDraft?.id === id) {
      setIsCreatingCertificate(false);
      setSelectedCertificateId(next[0]?.id ?? '');
      setCertificateDraft(next[0] ?? null);
    }
  };

  const startNewCertificate = () => {
    setIsCreatingCertificate(true);
    setSelectedCertificateId('');
    setCertificateDraft({
      id: `certificate-${Date.now()}`,
      category: 'Certification',
      title: 'Sertifikat Baru',
      issuer: '',
      year: String(new Date().getFullYear()),
      note: '',
      imageSrc: '',
      linkUrl: '',
    });
    setCertificateMessage('');
  };

  const handleCertificateUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCertificateUploadError('File harus berupa gambar.');
      return;
    }
    setCertificateUploadLoading(true);
    setCertificateUploadError('');
    setCertificateUploadProgress(null);
    try {
      const publicUrl = await uploadAssetWithProgress(file, 'certificates', setCertificateUploadProgress);
      setCertificateDraft((current) => (current ? { ...current, imageSrc: publicUrl } : current));
    } catch (err) {
      setCertificateUploadError(err instanceof Error ? err.message : 'Upload sertifikat gagal.');
    } finally {
      setCertificateUploadLoading(false);
    }
  };

  const handleSaveCertificate = async (e: FormEvent) => {
    e.preventDefault();
    if (!certificateDraft || !supabase) return;
    setSaving(true);
    setCertificateMessage('');
    const id = certificateDraft.id || `certificate-${Date.now()}`;
    const { error } = await supabase.from('portfolio_certificates').upsert({
      id,
      category: certificateDraft.category,
      title: certificateDraft.title,
      issuer: certificateDraft.issuer,
      year: certificateDraft.year,
      note: certificateDraft.note,
      image_src: certificateDraft.imageSrc || '',
      link_url: certificateDraft.linkUrl || '',
    }, { onConflict: 'id' });
    setSaving(false);
    if (error) {
      setCertificateUploadError(error.message);
      return;
    }
    const normalized = { ...certificateDraft, id };
    const next = certificates.some((item) => item.id === id)
      ? certificates.map((item) => item.id === id ? normalized : item)
      : [normalized, ...certificates];
    onCertificatesChange(next);
    setIsCreatingCertificate(false);
    setSelectedCertificateId(id);
    setCertificateDraft(normalized);
    setCertificateMessage('Sertifikat tersimpan.');
  };

  const handleDeleteCertificate = async () => {
    if (!certificateDraft?.id || !supabase) return;
    setSaving(true);
    const { error } = await supabase
      .from('portfolio_certificates')
      .delete()
      .eq('id', certificateDraft.id);
    setSaving(false);
    if (error) {
      setCertificateUploadError(error.message);
      return;
    }
    const next = certificates.filter((item) => item.id !== certificateDraft.id);
    onCertificatesChange(next);
    setIsCreatingCertificate(false);
    setSelectedCertificateId(next[0]?.id ?? '');
    setCertificateDraft(next[0] ?? null);
  };

  const handleProjectImageUpload = async (file: File, slideIndex?: number) => {
    setProjectUploadLoading(true);
    setProjectUploadError('');
    setProjectUploadProgress(null);
    try {
      const publicUrl = await uploadAssetWithProgress(file, 'projects', setProjectUploadProgress);
      if (typeof slideIndex === 'number') {
        updateSlide(slideIndex, { imageUrl: publicUrl });
      } else {
        setDraft((current) => (current ? { ...current, imageSrc: publicUrl } : current));
      }
    } catch (err) {
      setProjectUploadError(err instanceof Error ? err.message : 'Upload gambar proyek gagal.');
    } finally {
      setProjectUploadLoading(false);
    }
  };

  const openImageCropper = (
    file: File | undefined,
    aspect: AspectPreset,
    onDone: (croppedFile: File) => void,
    inputEl?: HTMLInputElement | null,
    preserveQuality = false
  ) => {
    if (inputEl) inputEl.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onDone(file);
      return;
    }
    setCropTarget({ file, aspect, preserveQuality, onDone });
  };

  const handleAutoLanguage = async () => {
    if (!copyText.trim()) return;
    setTranslating(true);
    try {
      const mirrored = await twin(JSON.parse(copyText) as SiteCopy, autoLang);
      setCopyText(JSON.stringify(mirrored, null, 2));
      setSettingsSaveMessage(`Terjemahan ${autoLang === 'en' ? 'EN → ID' : 'ID → EN'} siap. Tekan Simpan untuk menyimpan.`);
    } catch {
      setSaveError('JSON teks website tidak valid.');
    }
    setTranslating(false);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setSettingsSaveMessage('');
    setSaveError('');
    let parsedSkills = settingsDraft.skillGroups;
    let parsedBadges = settingsDraft.techBadges;
    if (settingsText.trim()) {
      try {
        const parsed = JSON.parse(settingsText) as {
          skillGroups?: PortfolioSettings['skillGroups'];
          techBadges?: PortfolioSettings['techBadges'];
        };
        parsedSkills = parsed.skillGroups ?? parsedSkills;
        parsedBadges = parsed.techBadges ?? parsedBadges;
      } catch {
        setSaveError('JSON Skill/tech badges tidak valid.');
        setSaving(false);
        return;
      }
    }
    const normalized = { ...settingsDraft, skillGroups: parsedSkills, techBadges: parsedBadges };
    let parsedCopy: UILanguages = normalized.copy ?? UI_COPY;
    if (copyText.trim()) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(copyText);
      } catch {
        setSaveError('JSON teks website tidak valid.');
        setSaving(false);
        return;
      }
      // Auto-language: the editor shows one language; write it to that slot and translate the other.
      if (parsed && typeof parsed === 'object' && 'en' in parsed && 'id' in parsed) {
        parsedCopy = parsed as UILanguages;
      } else {
        const single = parsed as SiteCopy;
        setTranslating(true);
        const en = autoLang === 'en' ? single : undefined;
        const id = autoLang === 'id' ? single : undefined;
        const enFallback = en ?? ((await translateLeaves(single, 'en')) as unknown as SiteCopy);
        const idFallback = id ?? ((await translateLeaves(en ?? single, 'id')) as unknown as SiteCopy);
        parsedCopy = { en: enFallback, id: idFallback } as unknown as UILanguages;
        setTranslating(false);
      }
    }
    const withCopy = { ...normalized, copy: parsedCopy };
    const { error } = await supabase
      .from('portfolio_settings')
      .upsert({ key: 'site', value: withCopy }, { onConflict: 'key' });
    setSaving(false);
    if (error) {
      setSaveError(`Supabase error: ${error.message}`);
      return;
    }
    setSettingsDraft(withCopy);
    applyUICopy(parsedCopy);
    onSaveSettings(withCopy);
    setSettingsSaveMessage('Pengaturan tersimpan.');
  };

  const updateSocial = (index: number, patch: Partial<PortfolioSettings['socials'][number]>) => {
    setSettingsDraft((current) => ({
      ...current,
      socials: current.socials.map((social, socialIndex) =>
        socialIndex === index ? { ...social, ...patch } : social
      ),
    }));
  };

  const addSocial = () => {
    setSettingsDraft((current) => ({
      ...current,
      socials: [
        ...current.socials,
        { label: 'New Social', href: 'https://', handle: 'New Social' },
      ],
    }));
  };

  const removeSocial = (index: number) => {
    setSettingsDraft((current) => ({
      ...current,
      socials: current.socials.filter((_, socialIndex) => socialIndex !== index),
    }));
  };

  const handleProfileUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileUploadError('File harus berupa gambar.');
      return;
    }
    setProfileUploadLoading(true);
    setProfileUploadError('');
    setProfileUploadProgress(null);
    try {
      const publicUrl = await uploadAssetWithProgress(file, 'profile', setProfileUploadProgress);
      setSettingsDraft((current) => ({
        ...current,
        profile: { ...current.profile, profileImage: publicUrl },
      }));
    } catch (err) {
      setProfileUploadError(err instanceof Error ? err.message : 'Upload foto gagal.');
    } finally {
      setProfileUploadLoading(false);
    }
  };

  const handleCvUpload = async (file: File | undefined) => {
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isImage && !isPdf) {
      setCvUploadError('File CV harus berupa gambar (WebP/PNG/JPG) atau PDF.');
      return;
    }
    setCvUploadLoading(true);
    setCvUploadError('');
    setCvUploadProgress(null);
    try {
      const publicUrl = await uploadAssetWithProgress(file, 'cv', setCvUploadProgress);
      setSettingsDraft((current) => ({
        ...current,
        profile: {
          ...current.profile,
          cvUrl: publicUrl,
          cvFileName: file.name || 'CV-M-Arsyil-Afif-Madani.webp',
        },
      }));
    } catch (err) {
      setCvUploadError(err instanceof Error ? err.message : 'Upload CV gagal.');
    } finally {
      setCvUploadLoading(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof Activity; count?: number }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'visitors', label: 'Pengunjung', icon: Users, count: totalVisitors },
    { id: 'messages', label: 'Pesan', icon: Mail, count: messages.length },
    { id: 'projects', label: 'Proyek', icon: FolderKanban, count: projects.length },
    { id: 'certificates', label: 'Sertifikat', icon: Award, count: certificates.length },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  const activeTab = tabs.find((t) => t.id === tab) ?? tabs[0];

  const selectTab = (next: AdminTab) => {
    setTab(next);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 flex bg-[#0D0E0F] text-[#F5F5F3] ${FONT}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-panel-title"
        >
          {/* Sidebar (desktop) */}
          {session && (
            <aside className="hidden w-60 shrink-0 flex-col border-r border-[#303133] bg-[#151617] lg:flex">
              <div className="flex items-center gap-2 px-5 py-5">
                <span className="text-sm font-semibold tracking-[-0.01em]">CLEVONEXT Admin</span>
              </div>

              <nav aria-label="Admin sections" className="flex-1 space-y-1 px-3">
                {tabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active
                          ? 'bg-[#222325] text-[#F5F5F3]'
                          : 'text-[#A5A5A3] hover:bg-[#1B1C1E] hover:text-[#F5F5F3]'
                        }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.count !== undefined && (
                        <span className="text-xs text-[#777875]">{item.count}</span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="space-y-2 border-t border-[#303133] p-3">
                <p className="truncate px-2 text-xs text-[#777875]">{session.user.email}</p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#A5A5A3] transition-colors hover:bg-[#1B1C1E] hover:text-[#F5F5F3]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#A5A5A3] transition-colors hover:bg-[#1B1C1E] hover:text-[#F5F5F3]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Tutup / Lihat Situs
                </button>
              </div>
            </aside>
          )}

          {/* Main area */}
          <div className="relative flex min-w-0 flex-1 flex-col">
            {!session && (
              <header className="flex items-center justify-between gap-3 border-b border-[#303133] bg-[#151617] px-4 py-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="text-sm font-semibold tracking-[-0.01em]">CLEVONEXT Admin</span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="rounded-full border border-[#303133] p-2 text-[#A5A5A3] hover:border-[#F5F5F3] hover:text-[#F5F5F3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>
            )}

            {/* Top bar (dashboard only) */}
            {session && (
            <header className="flex items-center justify-between gap-3 border-b border-[#303133] bg-[#151617] px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="min-w-0">
                  <h2 id="admin-panel-title" className="truncate text-base font-semibold sm:text-lg">
                    {session ? activeTab.label : 'Admin Panel'}
                  </h2>
                  <p className="hidden text-xs text-[#777875] sm:block">
                    Kelola konten portofolio CLEVONEXT
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="rounded-full border border-[#303133] p-2 text-[#A5A5A3] hover:border-[#F5F5F3] hover:text-[#F5F5F3]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            )}

            <div className="flex-1 overflow-y-auto px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-8">
              <div className="mx-auto w-full max-w-4xl">
                {!isSupabaseConfigured ? (
                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[#303133] bg-[#151617] p-6 text-sm text-[#A5A5A3]">
                    <p id="admin-panel-title" className="font-medium text-[#F5F5F3]">
                      Supabase belum dikonfigurasi.
                    </p>
                    <p className="mt-2 leading-relaxed">
                      Salin <code className="text-[#F5F5F3]">.env.example</code> menjadi{' '}
                      <code className="text-[#F5F5F3]">.env</code> lalu isi{' '}
                      <code className="text-[#F5F5F3]">VITE_SUPABASE_URL</code> dan{' '}
                      <code className="text-[#F5F5F3]">VITE_SUPABASE_ANON_KEY</code>. Jalankan{' '}
                      <code className="text-[#F5F5F3]">supabase/schema.sql</code> lalu buat user
                      admin di Authentication untuk mengaktifkan login, manajemen proyek, pesan,
                      dan pelacakan pengunjung.
                    </p>
                  </div>
                ) : !session ? (
                  <div className="flex items-center justify-center py-6 sm:py-12">
                    <motion.form
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      onSubmit={handleLogin}
                      className="w-full max-w-sm rounded-2xl border border-[#303133] bg-[#151617] p-6 sm:p-8"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#303133] bg-[#1B1C1E] text-[#F5F5F3]">
                        <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 id="admin-panel-title" className="mt-4 text-xl font-semibold tracking-[-0.01em]">
                        Admin Login
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#A5A5A3]">
                        Masuk dengan akun admin untuk mengelola konten portofolio.
                      </p>

                      <div className="mt-6 space-y-4">
                        <div>
                          <label
                            htmlFor="admin-email"
                            className="block text-xs font-medium text-[#A5A5A3]"
                          >
                            Email
                          </label>
                          <input
                            id="admin-email"
                            type="email"
                            required
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@domain.com"
                            className={INPUT}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="admin-password"
                            className="block text-xs font-medium text-[#A5A5A3]"
                          >
                            Password
                          </label>
                          <div className="relative">
                            <input
                              id="admin-password"
                              type={showPassword ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••"
                              className={`${INPUT} pr-11`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                              className="absolute top-1/2 right-2 mt-[3px] -translate-y-1/2 rounded-lg p-2 text-[#777875] hover:text-[#F5F5F3]"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {authError && (
                        <p
                          ref={authErrorRef}
                          tabIndex={-1}
                          role="alert"
                          className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2.5 text-xs leading-relaxed text-red-300 outline-none"
                        >
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F5F3] px-4 py-2.5 text-sm font-semibold text-[#0D0E0F] transition-colors hover:bg-[#D9D9D6] disabled:opacity-60"
                      >
                        {authLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                        {authLoading ? 'Memverifikasi...' : 'Sign In'}
                      </button>

                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#A5A5A3] transition-colors hover:text-[#F5F5F3]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Kembali ke situs
                      </button>
                    </motion.form>
                  </div>
                ) : (
                  <div>
                    {/* Dashboard overview */}
                    {tab === 'overview' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                          {[
                            { label: 'Total Pengunjung', value: totalVisitors, icon: Users },
                            { label: 'Masuk Hari Ini', value: todayVisitors, icon: Eye },
                            { label: 'Sesi Browser Ini', value: localSessionViews, icon: Activity },
                            { label: 'Halaman Dilihat', value: uniquePaths, icon: MousePointerClick },
                          ].map((stat) => {
                            const Icon = stat.icon;
                            return (
                              <div key={stat.label} className={CARD}>
                                <div className="flex items-center justify-between text-xs text-[#A5A5A3]">
                                  <span>{stat.label}</span>
                                  <Icon className="h-4 w-4 text-[#777875]" />
                                </div>
                                <p className="mt-2 text-2xl font-semibold">
                                  {stat.value}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div className={CARD}>
                            <h3 className="text-sm font-semibold">Pengunjung per Bahasa</h3>
                            {langBreakdown.length === 0 ? (
                              <p className="mt-3 text-xs text-[#A5A5A3]">
                                Belum ada data pengunjung.
                              </p>
                            ) : (
                              <ul className="mt-4 space-y-3">
                                {langBreakdown.map(([code, count]) => {
                                  const pct = visitors.length
                                    ? Math.round((count / visitors.length) * 100)
                                    : 0;
                                  return (
                                    <li key={code} className="text-xs">
                                      <div className="flex justify-between text-[#D4D4D2]">
                                        <span className="font-medium">{code}</span>
                                        <span>
                                          {count} · {pct}%
                                        </span>
                                      </div>
                                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#222325]">
                                        <div
                                          className="h-full rounded-full bg-[#F5F5F3]"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>

                          <div className={CARD}>
                            <h3 className="text-sm font-semibold">Aktivitas Terbaru</h3>
                            {visitors.length === 0 ? (
                              <p className="mt-3 text-xs text-[#A5A5A3]">
                                Belum ada aktivitas tercatat.
                              </p>
                            ) : (
                              <ul className="mt-4 space-y-2.5">
                                {visitors.slice(0, 5).map((v) => (
                                  <li
                                    key={v.id}
                                    className="flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="truncate text-[#F5F5F3]">{v.path || '/'}</span>
                                    <span className="shrink-0 text-[#777875]">
                                      {v.lang?.toUpperCase() || 'EN'} · {formatDate(v.visited_at)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => selectTab('projects')}
                            className="rounded-full bg-[#F5F5F3] px-4 py-2 text-xs font-semibold text-[#0D0E0F] hover:bg-[#D9D9D6]"
                          >
                            Kelola Proyek
                          </button>
                          <button
                            type="button"
                            onClick={() => selectTab('messages')}
                            className="rounded-full border border-[#303133] px-4 py-2 text-xs font-medium text-[#F5F5F3] hover:border-[#F5F5F3]"
                          >
                            Lihat Pesan
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Visitors */}
                    {tab === 'visitors' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                          <div className={CARD}>
                            <div className="flex items-center justify-between text-xs text-[#A5A5A3]">
                              <span>Total Pengunjung</span>
                              <Users className="h-4 w-4 text-[#777875]" />
                            </div>
                            <p className="mt-2 text-2xl font-semibold">{totalVisitors}</p>
                          </div>
                          <div className={CARD}>
                            <div className="flex items-center justify-between text-xs text-[#A5A5A3]">
                              <span>Masuk Hari Ini</span>
                              <Eye className="h-4 w-4 text-[#777875]" />
                            </div>
                            <p className="mt-2 text-2xl font-semibold">{todayVisitors}</p>
                          </div>
                          <div className={CARD}>
                            <div className="flex items-center justify-between text-xs text-[#A5A5A3]">
                              <span>Halaman Dilihat</span>
                              <MousePointerClick className="h-4 w-4 text-[#777875]" />
                            </div>
                            <p className="mt-2 text-2xl font-semibold">{uniquePaths}</p>
                          </div>
                        </div>

                        <div className={CARD}>
                          <h3 className="text-sm font-semibold">Log Pengunjung Terbaru</h3>
                          {visitors.length === 0 ? (
                            <p className="mt-3 text-xs text-[#A5A5A3]">
                              Belum ada data di tabel{' '}
                              <code className="text-[#F5F5F3]">portfolio_visitors</code>.
                            </p>
                          ) : (
                            <div className="mt-2 max-h-[50vh] divide-y divide-[#303133] overflow-y-auto">
                              {visitors.map((v) => (
                                <div
                                  key={v.id}
                                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                                >
                                  <span className="text-[#F5F5F3]">{v.path || '/'}</span>
                                  <span className="text-[#A5A5A3]">
                                    {v.lang?.toUpperCase() || 'EN'} · {formatDate(v.visited_at)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Messages */}
                    {tab === 'messages' && (
                      <div className={CARD}>
                        <h3 className="text-sm font-semibold">Pesan Masuk</h3>
                        {messagesError ? (
                          <p className="mt-3 text-xs text-[#A5A5A3]">
                            Tabel <code className="text-[#F5F5F3]">portfolio_messages</code> belum
                            tersedia atau akses ditolak: {messagesError}
                          </p>
                        ) : messages.length === 0 ? (
                          <p className="mt-3 text-xs text-[#A5A5A3]">
                            Belum ada pesan. Formulir kontak akan menyimpan pesan ke tabel{' '}
                            <code className="text-[#F5F5F3]">portfolio_messages</code> saat
                            Supabase aktif.
                          </p>
                        ) : (
                          <ul className="mt-2 divide-y divide-[#303133]">
                            {messages.map((m) => (
                              <li key={m.id} className="py-3 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-medium text-[#F5F5F3]">
                                    {m.name} <span className="text-[#A5A5A3]">· {m.email}</span>
                                  </span>
                                  <span className="flex items-center gap-3 text-[#A5A5A3]">
                                    {formatDate(m.created_at)}
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMessage(m.id)}
                                      aria-label="Hapus pesan"
                                      className="text-[#A5A5A3] hover:text-red-400"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </span>
                                </div>
                                <p className="mt-1.5 leading-relaxed text-[#D4D4D2]">{m.message}</p>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {/* Projects */}
                    {tab === 'projects' && (
                      draft ? (
                      <form onSubmit={handleSave} className="space-y-5">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <label htmlFor="admin-project-select" className="block text-xs font-medium text-[#A5A5A3]">
                              Pilih Proyek
                            </label>
                            <button
                              type="button"
                              onClick={startNewProject}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-4 py-2 text-xs font-medium text-[#F5F5F3] hover:border-[#F5F5F3]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Tambah Proyek
                            </button>
                          </div>
                          <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl border border-[#303133] bg-[#151617] p-2">
                            {projects.map((p) => {
                              const active = !isCreating && selectedSlug === p.slug;
                              const confirming = confirmDelete?.type === 'project' && confirmDelete.id === p.slug;
                              return (
                                <div
                                  key={p.slug}
                                  className={`flex items-center gap-2 rounded-xl border p-2.5 ${active ? 'border-[#F5F5F3] bg-[#222325]' : 'border-[#303133] hover:border-[#777875]'}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCreating(false);
                                      setSelectedSlug(p.slug);
                                    }}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <p className="truncate text-sm font-medium text-[#F5F5F3]">{p.title}</p>
                                    <p className="mt-0.5 truncate text-xs text-[#777875]">
                                      {p.category || 'Proyek'} · {p.year}
                                    </p>
                                  </button>
                                  {confirming ? (
                                    <span className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteProjectBySlug(p.slug)}
                                        disabled={saving}
                                        className="rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-400"
                                      >
                                        Hapus
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDelete(null)}
                                        className="rounded-full border border-[#303133] px-2.5 py-1 text-[11px] text-[#A5A5A3] hover:text-[#F5F5F3]"
                                      >
                                        Batal
                                      </button>
                                    </span>
                                  ) : (
                                    <span className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIsCreating(false);
                                          setSelectedSlug(p.slug);
                                        }}
                                        aria-label={`Edit proyek ${p.title}`}
                                        title="Edit proyek"
                                        className="rounded-lg border border-[#303133] p-2 text-[#A5A5A3] hover:border-[#F5F5F3] hover:text-[#F5F5F3]"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDelete({ type: 'project', id: p.slug })}
                                        aria-label={`Hapus proyek ${p.title}`}
                                        title="Hapus proyek"
                                        className="rounded-lg border border-[#303133] p-2 text-[#A5A5A3] hover:border-red-400 hover:text-red-400"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                            {projects.length === 0 && (
                              <p className="px-2 py-3 text-center text-xs text-[#777875]">Belum ada proyek.</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Pencil className="h-3.5 w-3.5 text-[#A5A5A3]" aria-hidden="true" />
                          <span className="text-xs font-medium text-[#A5A5A3]">
                            {isCreating ? 'Proyek Baru' : 'Edit Detail Proyek'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Judul Proyek
                            </label>
                            <input
                              type="text"
                              required
                              value={draft.title}
                              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                              className={INPUT}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Kategori
                            </label>
                            <input
                              type="text"
                              value={draft.category}
                              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                              className={INPUT}
                            />
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-medium text-[#A5A5A3]">
                            Tipe Proyek (Website / Aplikasi / Galeri Foto)
                          </span>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {(
                              [
                                { id: 'website', label: 'Website' },
                                { id: 'app', label: 'Aplikasi' },
                                { id: 'gallery', label: 'Galeri Foto' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setDraft({ ...draft, mode: opt.id })}
                                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-medium transition-colors ${draft.mode === opt.id
                                    ? 'border-[#F5F5F3] bg-[#F5F5F3] text-[#0D0E0F]'
                                    : 'border-[#303133] text-[#A5A5A3] hover:text-[#F5F5F3]'
                                  }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#A5A5A3]">
                            Ringkasan Singkat
                          </label>
                          <textarea
                            rows={2}
                            value={draft.summary}
                            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                            className={INPUT}
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Overview (Detail Halaman)
                            </label>
                            <textarea
                              rows={3}
                              value={draft.overview}
                              onChange={(e) => setDraft({ ...draft, overview: e.target.value })}
                              className={INPUT}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Tantangan &amp; Solusi
                            </label>
                            <textarea
                              rows={3}
                              value={draft.challenges}
                              onChange={(e) => setDraft({ ...draft, challenges: e.target.value })}
                              className={INPUT}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#A5A5A3]">
                            Kontribusi
                          </label>
                          <input
                            type="text"
                            value={draft.contribution}
                            onChange={(e) => setDraft({ ...draft, contribution: e.target.value })}
                            className={INPUT}
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Tech Stack (pisahkan dengan koma)
                            </label>
                            <input
                              type="text"
                              value={stackInput}
                              onChange={(e) => setStackInput(e.target.value)}
                              className={INPUT}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#A5A5A3]">
                              Tahun
                            </label>
                            <input
                              type="text"
                              value={draft.year}
                              onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                              className={INPUT}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#A5A5A3]">
                            Peran / Role
                          </label>
                          <input
                            type="text"
                            value={draft.role}
                            onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                            className={INPUT}
                          />
                        </div>

                        {draft.mode !== 'gallery' ? (
                          <div className="space-y-3 rounded-2xl border border-[#303133] bg-[#151617] p-4">
                            {draft.mode === 'website' ? (
                              <div>
                                <label className="block text-xs text-[#A5A5A3]">URL Website</label>
                                <input
                                  type="url"
                                  value={draft.liveUrl ?? ''}
                                  onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                                  placeholder="https://..."
                                  className={INPUT}
                                />
                              </div>
                            ) : (
                              <div>
                                <label className="block text-xs text-[#A5A5A3]">
                                  URL Aplikasi (APK / Store / Demo)
                                </label>
                                <input
                                  type="url"
                                  value={draft.appUrl ?? ''}
                                  onChange={(e) => setDraft({ ...draft, appUrl: e.target.value })}
                                  placeholder="https://..."
                                  className={INPUT}
                                />
                              </div>
                            )}
                            <div>
                              <label className="block text-xs text-[#A5A5A3]">URL Repository</label>
                              <input
                                type="url"
                                value={draft.repoUrl ?? ''}
                                onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
                                placeholder="https://github.com/..."
                                className={INPUT}
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-[#A5A5A3]">
                                URL Gambar Sampul
                              </label>
                              <input
                                type="url"
                                value={draft.imageSrc ?? ''}
                                onChange={(e) => setDraft({ ...draft, imageSrc: e.target.value })}
                                placeholder="https://..."
                                className={INPUT}
                              />
                              <input
                                type="file"
                                accept="image/*"
                                disabled={projectUploadLoading}
                                onChange={(e) =>
                                  openImageCropper(
                                    e.target.files?.[0],
                                    '16:10',
                                    (cropped) => void handleProjectImageUpload(cropped),
                                    e.target
                                  )
                                }
                                className="mt-2 block w-full text-xs text-[#A5A5A3] file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F5F3] file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-[#0D0E0F]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-[#A5A5A3]">
                                Deskripsi Gambar (Alt)
                              </label>
                              <input
                                type="text"
                                value={draft.imageAlt}
                                onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
                                className={INPUT}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3 rounded-2xl border border-[#303133] bg-[#151617] p-4">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-medium text-[#F5F5F3]">
                                Slide Galeri (per gambar beda deskripsi)
                              </span>
                              <button
                                type="button"
                                onClick={addSlide}
                                className="inline-flex items-center gap-1 rounded-full border border-[#303133] px-3 py-1.5 text-xs text-[#F5F5F3] hover:border-[#F5F5F3]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Tambah Slide
                              </button>
                            </div>

                            {(draft.slides ?? []).map((slide, idx) => (
                              <div
                                key={idx}
                                className="space-y-2.5 rounded-xl border border-[#303133] bg-[#1B1C1E] p-3"
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={slide.label}
                                    onChange={(e) => updateSlide(idx, { label: e.target.value })}
                                    placeholder="Judul Slide"
                                    className={`${INPUT} mt-0`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeSlide(idx)}
                                    aria-label="Remove slide"
                                    className="rounded-lg border border-[#303133] p-2 text-[#A5A5A3] hover:text-red-400"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <input
                                  type="url"
                                  value={slide.imageUrl}
                                  onChange={(e) => updateSlide(idx, { imageUrl: e.target.value })}
                                  placeholder="URL Gambar Slide"
                                  className={`${INPUT} mt-0`}
                                />
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={projectUploadLoading}
                                  onChange={(e) =>
                                    openImageCropper(
                                      e.target.files?.[0],
                                      '16:10',
                                      (cropped) => void handleProjectImageUpload(cropped, idx),
                                      e.target
                                    )
                                  }
                                  className="block w-full text-xs text-[#A5A5A3] file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F5F3] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0D0E0F]"
                                />
                                <textarea
                                  rows={2}
                                  value={slide.description}
                                  onChange={(e) =>
                                    updateSlide(idx, { description: e.target.value })
                                  }
                                  placeholder="Deskripsi khusus untuk slide ini..."
                                  className={`${INPUT} mt-0`}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {projectUploadLoading && projectUploadProgress && (
                          <div className="space-y-1.5 rounded-xl border border-[#303133] bg-[#0D0E0F] p-3">
                            <div className="flex items-center justify-between text-xs text-[#F5F5F3]">
                              <span>
                                {projectUploadProgress.stage === 'compressing'
                                  ? 'Mengompresi gambar...'
                                  : `Mengupload gambar proyek... (${formatBytes(projectUploadProgress.loadedBytes)} / ${formatBytes(projectUploadProgress.totalBytes)})`}
                              </span>
                              <span className="font-mono font-semibold">{projectUploadProgress.percent}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#222325]">
                              <div
                                className="h-full rounded-full bg-[#F5F5F3] transition-all duration-150"
                                style={{ width: `${projectUploadProgress.percent}%` }}
                              />
                            </div>
                          </div>
                        )}
                        {projectUploadError && <p className="text-xs text-red-400">{projectUploadError}</p>}
                        {saveError && <p className="text-xs text-red-400">{saveError}</p>}
                        {saveMessage && <p className="text-xs text-[#F5F5F3]">{saveMessage}</p>}

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          {!isCreating && (
                            <button
                              type="button"
                              onClick={() => void handleDelete()}
                              disabled={saving}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-4 py-2.5 text-xs font-medium text-red-400 hover:border-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus Proyek
                            </button>
                          )}
                          <button
                            type="submit"
                            disabled={saving}
                            className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#F5F5F3] px-5 py-2.5 text-xs font-semibold text-[#0D0E0F] hover:bg-[#D9D9D6] disabled:opacity-50"
                          >
                            <Save className="h-4 w-4" />
                            {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                          </button>
                        </div>
                      </form>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-[#777875]">Belum ada proyek.</p>
                            <button
                              type="button"
                              onClick={startNewProject}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-4 py-2 text-xs font-medium text-[#F5F5F3] hover:border-[#F5F5F3]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Tambah Proyek
                            </button>
                          </div>
                          <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-[#303133] text-sm text-[#777875]">
                            Buat proyek baru untuk mulai mengisi detailnya.
                          </div>
                        </div>
                      )
                    )}

                    {tab === 'certificates' && (
                      <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
                        <aside className="rounded-2xl border border-[#303133] bg-[#151617] p-3">
                          <button
                            type="button"
                            onClick={startNewCertificate}
                            className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5F5F3] px-3 py-2.5 text-xs font-semibold text-[#0D0E0F]"
                          >
                            <Plus className="h-4 w-4" />
                            Sertifikat Baru
                          </button>
                          <div className="space-y-2">
                            {certificates.map((item) => {
                              const certId = item.id ?? '';
                              const confirming = confirmDelete?.type === 'certificate' && confirmDelete.id === certId;
                              return (
                                <div
                                  key={item.id ?? item.title}
                                  className={`flex items-center gap-2 rounded-xl border p-2.5 ${selectedCertificateId === item.id ? 'border-[#F5F5F3] bg-[#222325]' : 'border-[#303133] hover:border-[#777875]'}`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCreatingCertificate(false);
                                      setSelectedCertificateId(item.id ?? '');
                                    }}
                                    className="min-w-0 flex-1 text-left"
                                  >
                                    <p className="truncate text-sm font-medium">{item.title}</p>
                                    <p className="mt-0.5 truncate text-xs text-[#777875]">
                                      {item.issuer || item.category}
                                    </p>
                                  </button>
                                  {confirming ? (
                                    <span className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteCertificateById(certId)}
                                        disabled={saving}
                                        className="rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-400"
                                      >
                                        Hapus
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDelete(null)}
                                        className="rounded-full border border-[#303133] px-2.5 py-1 text-[11px] text-[#A5A5A3] hover:text-[#F5F5F3]"
                                      >
                                        Batal
                                      </button>
                                    </span>
                                  ) : (
                                    <span className="flex shrink-0 items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIsCreatingCertificate(false);
                                          setSelectedCertificateId(item.id ?? '');
                                        }}
                                        aria-label={`Edit sertifikat ${item.title}`}
                                        title="Edit sertifikat"
                                        className="rounded-lg border border-[#303133] p-2 text-[#A5A5A3] hover:border-[#F5F5F3] hover:text-[#F5F5F3]"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDelete({ type: 'certificate', id: certId })}
                                        aria-label={`Hapus sertifikat ${item.title}`}
                                        title="Hapus sertifikat"
                                        className="rounded-lg border border-[#303133] p-2 text-[#A5A5A3] hover:border-red-400 hover:text-red-400"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                            {certificates.length === 0 && (
                              <p className="px-2 py-3 text-center text-xs text-[#777875]">Belum ada sertifikat.</p>
                            )}
                          </div>
                        </aside>

                        {certificateDraft ? (
                          <form onSubmit={handleSaveCertificate} className="space-y-4 rounded-2xl border border-[#303133] bg-[#151617] p-5">
                            <div className="flex items-center gap-2">
                              <Pencil className="h-3.5 w-3.5 text-[#A5A5A3]" aria-hidden="true" />
                              <span className="text-xs font-medium text-[#A5A5A3]">
                                {isCreatingCertificate ? 'Sertifikat Baru' : 'Edit Detail Sertifikat'}
                              </span>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <label className="text-xs text-[#A5A5A3]">Judul</label>
                                <input value={certificateDraft.title} onChange={(e) => setCertificateDraft({ ...certificateDraft, title: e.target.value })} className={INPUT} />
                              </div>
                              <div>
                                <label className="text-xs text-[#A5A5A3]">Penerbit</label>
                                <input value={certificateDraft.issuer} onChange={(e) => setCertificateDraft({ ...certificateDraft, issuer: e.target.value })} className={INPUT} />
                              </div>
                              <div>
                                <label className="text-xs text-[#A5A5A3]">Kategori</label>
                                <input value={certificateDraft.category} onChange={(e) => setCertificateDraft({ ...certificateDraft, category: e.target.value })} className={INPUT} />
                              </div>
                              <div>
                                <label className="text-xs text-[#A5A5A3]">Tahun</label>
                                <input value={certificateDraft.year} onChange={(e) => setCertificateDraft({ ...certificateDraft, year: e.target.value })} className={INPUT} />
                              </div>
                            </div>

                            <div>
                              <label className="text-xs text-[#A5A5A3]">Deskripsi</label>
                              <textarea rows={4} value={certificateDraft.note} onChange={(e) => setCertificateDraft({ ...certificateDraft, note: e.target.value })} className={INPUT} />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <label className="text-xs text-[#A5A5A3]">Link sertifikat</label>
                                <input type="url" value={certificateDraft.linkUrl ?? ''} onChange={(e) => setCertificateDraft({ ...certificateDraft, linkUrl: e.target.value })} placeholder="Tempel URL sertifikat" className={INPUT} />
                              </div>
                              <div>
                                <label className="text-xs text-[#A5A5A3]">URL foto sertifikat</label>
                                <input type="url" value={certificateDraft.imageSrc ?? ''} onChange={(e) => setCertificateDraft({ ...certificateDraft, imageSrc: e.target.value })} placeholder="https://..." className={INPUT} />
                              </div>
                            </div>

                            <div>
                              <label className="text-xs text-[#A5A5A3]">Atau upload foto sertifikat</label>
                              <input type="file" accept="image/*" disabled={certificateUploadLoading} onChange={(e) => openImageCropper(e.target.files?.[0], '16:10', (cropped) => void handleCertificateUpload(cropped), e.target)} className="mt-1.5 block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F5F3] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#0D0E0F]" />
                            </div>

                            {certificateDraft.imageSrc && (
                              <img src={certificateDraft.imageSrc} alt="Preview sertifikat" className="max-h-72 w-full rounded-xl object-contain bg-[#0D0E0F]" />
                            )}
                            {certificateUploadLoading && certificateUploadProgress && (
                              <div className="space-y-1.5 rounded-xl border border-[#303133] bg-[#0D0E0F] p-3">
                                <div className="flex items-center justify-between text-xs text-[#F5F5F3]">
                                  <span>
                                    {certificateUploadProgress.stage === 'compressing'
                                      ? 'Mengompresi gambar...'
                                      : `Mengupload sertifikat... (${formatBytes(certificateUploadProgress.loadedBytes)} / ${formatBytes(certificateUploadProgress.totalBytes)})`}
                                  </span>
                                  <span className="font-mono font-semibold">{certificateUploadProgress.percent}%</span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#222325]">
                                  <div
                                    className="h-full rounded-full bg-[#F5F5F3] transition-all duration-150"
                                    style={{ width: `${certificateUploadProgress.percent}%` }}
                                  />
                                </div>
                              </div>
                            )}
                            {certificateUploadError && <p className="text-xs text-red-400">{certificateUploadError}</p>}
                            {certificateMessage && <p className="text-xs text-emerald-400">{certificateMessage}</p>}

                            <div className="flex items-center justify-between gap-3">
                              {certificateDraft.id && (
                                <button type="button" onClick={handleDeleteCertificate} disabled={saving} className="inline-flex items-center gap-2 rounded-full border border-red-500/60 px-4 py-2 text-xs text-red-400">
                                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                                </button>
                              )}
                              <button type="submit" disabled={saving} className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#F5F5F3] px-5 py-2.5 text-xs font-semibold text-[#0D0E0F]">
                                <Save className="h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan Sertifikat'}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-[#303133] text-sm text-[#777875]">
                            Pilih atau buat sertifikat baru.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Settings */}
                    {tab === 'settings' && (
                      <form onSubmit={handleSaveSettings} className="space-y-5">
                        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#303133] bg-[#151617] p-2">
                          {([
                            ['profile', 'Profil'],
                            ['photo', 'Foto'],
                            ['cv', 'CV'],
                            ['about', 'Tentang'],
                            ['experience', 'Perjalanan'],
                            ['socials', 'Sosial'],
                            ['skills', 'Skill'],
                            ['copy', 'Teks Website'],
                          ] as const).map(([id, label]) => (
                            <button
                              type="button"
                              key={id}
                              onClick={() => setSettingsSection(id)}
                              className={`rounded-xl px-3.5 py-2 text-xs font-medium ${settingsSection === id ? 'bg-[#F5F5F3] text-[#0D0E0F]' : 'text-[#A5A5A3] hover:bg-[#222325] hover:text-[#F5F5F3]'}`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {settingsSection === 'profile' && (
                        <div className="grid gap-4 rounded-2xl border border-[#303133] bg-[#151617] p-5 md:grid-cols-2">
                          {([
                            ['owner', 'Nama profil'],
                            ['brand', 'Nama brand'],
                            ['role', 'Peran'],
                            ['email', 'Email'],
                            ['location', 'Lokasi'],
                          ] as const).map(([key, label]) => (
                            <div key={key}>
                              <label className="block text-xs font-medium text-[#A5A5A3]">{label}</label>
                              <input
                                value={settingsDraft.profile[key]}
                                onChange={(e) => setSettingsDraft({
                                  ...settingsDraft,
                                  profile: { ...settingsDraft.profile, [key]: e.target.value },
                                })}
                                className={INPUT}
                              />
                            </div>
                          ))}
                        </div>
                        )}

                        {settingsSection === 'photo' && (
                        <div className="rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <label className="block text-xs font-medium text-[#A5A5A3]">Foto profil</label>
                          <div className="mt-3 flex items-center gap-4">
                            {settingsDraft.profile.profileImage ? (
                              <img
                                src={settingsDraft.profile.profileImage}
                                alt="Preview foto profil"
                                className="h-20 w-20 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#303133] text-xs text-[#A5A5A3]">
                                Preview
                              </div>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              disabled={profileUploadLoading}
                              onChange={(event) =>
                                openImageCropper(
                                  event.target.files?.[0],
                                  '4:5',
                                  (cropped) => void handleProfileUpload(cropped),
                                  event.target,
                                  true
                                )
                              }
                              className="block max-w-full text-xs text-[#A5A5A3] file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F5F3] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#0D0E0F]"
                            />
                          </div>
                          {profileUploadLoading && profileUploadProgress && (
                            <div className="mt-3 space-y-1.5 rounded-xl border border-[#303133] bg-[#0D0E0F] p-3">
                              <div className="flex items-center justify-between text-xs text-[#F5F5F3]">
                                <span>
                                  {profileUploadProgress.stage === 'compressing'
                                    ? 'Mengompresi foto agar lebih cepat...'
                                    : `Mengupload foto... (${formatBytes(profileUploadProgress.loadedBytes)} / ${formatBytes(profileUploadProgress.totalBytes)})`}
                                </span>
                                <span className="font-mono font-semibold">{profileUploadProgress.percent}%</span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#222325]">
                                <div
                                  className="h-full rounded-full bg-[#F5F5F3] transition-all duration-150"
                                  style={{ width: `${profileUploadProgress.percent}%` }}
                                />
                              </div>
                            </div>
                          )}
                          {profileUploadError && <p className="mt-2 text-xs text-red-400">{profileUploadError}</p>}
                          <p className="mt-2 text-[11px] text-[#777875]">Pilih gambar; URL publik dibuat otomatis.</p>
                        </div>
                        )}

                        {settingsSection === 'cv' && (
                        <div className="rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <label className="block text-xs font-medium text-[#A5A5A3]">Curriculum Vitae</label>
                          <div className="mt-3 flex items-center gap-4">
                            {settingsDraft.profile.cvUrl ? (
                              settingsDraft.profile.cvUrl.toLowerCase().includes('.pdf') ? (
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#303133] text-center text-[10px] font-semibold text-[#F5F5F3]">
                                  PDF
                                </div>
                              ) : (
                                <img
                                  src={settingsDraft.profile.cvUrl}
                                  alt="Preview CV"
                                  className="h-20 w-20 shrink-0 rounded-xl bg-[#0D0E0F] object-contain"
                                />
                              )
                            ) : (
                              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#303133] text-xs text-[#A5A5A3]">
                                Preview
                              </div>
                            )}
                            <input
                              type="file"
                              accept="image/webp,image/*,.pdf"
                              disabled={cvUploadLoading}
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
                                  event.target.value = '';
                                  void handleCvUpload(file);
                                  return;
                                }
                                openImageCropper(
                                  file,
                                  'free',
                                  (cropped) => void handleCvUpload(cropped),
                                  event.target,
                                  true
                                );
                              }}
                              className="block max-w-full text-xs text-[#A5A5A3] file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F5F3] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#0D0E0F]"
                            />
                          </div>
                          {settingsDraft.profile.cvUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setSettingsDraft({
                                  ...settingsDraft,
                                  profile: { ...settingsDraft.profile, cvUrl: '', cvFileName: '' },
                                })
                              }
                              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-red-500/60 px-3 py-1.5 text-xs text-red-400 hover:border-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus CV
                            </button>
                          )}
                          {cvUploadLoading && cvUploadProgress && (
                            <div className="mt-3 space-y-1.5 rounded-xl border border-[#303133] bg-[#0D0E0F] p-3">
                              <div className="flex items-center justify-between text-xs text-[#F5F5F3]">
                                <span>
                                  {cvUploadProgress.stage === 'compressing'
                                    ? 'Mengompresi CV...'
                                    : `Mengupload CV... (${formatBytes(cvUploadProgress.loadedBytes)} / ${formatBytes(cvUploadProgress.totalBytes)})`}
                                </span>
                                <span className="font-mono font-semibold">{cvUploadProgress.percent}%</span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#222325]">
                                <div
                                  className="h-full rounded-full bg-[#F5F5F3] transition-all duration-150"
                                  style={{ width: `${cvUploadProgress.percent}%` }}
                                />
                              </div>
                            </div>
                          )}
                          {cvUploadError && <p className="mt-2 text-xs text-red-400">{cvUploadError}</p>}
                          <p className="mt-2 text-[11px] text-[#777875]">
                            Pilih file CV (gambar WebP/PNG/JPG atau PDF); URL publik dibuat otomatis.
                          </p>
                        </div>
                        )}

                        {settingsSection === 'about' && (
                        <div className="space-y-4 rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          {([
                            ['headline', 'Headline tentang'],
                            ['intro', 'Deskripsi profil'],
                            ['journey', 'Perjalanan'],
                          ] as const).map(([key, label]) => (
                            <div key={key}>
                              <label className="block text-xs font-medium text-[#A5A5A3]">{label}</label>
                              <textarea
                                rows={key === 'headline' ? 2 : 4}
                                value={settingsDraft.about[key]}
                                onChange={(e) => setSettingsDraft({
                                  ...settingsDraft,
                                  about: { ...settingsDraft.about, [key]: e.target.value },
                                })}
                                className={INPUT}
                              />
                            </div>
                          ))}

                          <div className="border-t border-[#303133] pt-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <h4 className="text-sm font-medium text-[#F5F5F3]">
                                  Kartu Highlight (Education, Focus, Goal)
                                </h4>
                                <p className="mt-0.5 text-[11px] text-[#777875]">
                                  Tambah, ubah, atau hapus highlight pada bagian About Me.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setSettingsDraft({
                                    ...settingsDraft,
                                    about: {
                                      ...settingsDraft.about,
                                      highlights: [
                                        ...(settingsDraft.about.highlights ?? []),
                                        { label: 'HIGHLIGHT', value: '' },
                                      ],
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-3 py-1.5 text-xs font-medium text-[#F5F5F3] hover:border-[#F5F5F3]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Tambah Highlight
                              </button>
                            </div>

                            <div className="mt-3 space-y-3">
                              {(settingsDraft.about.highlights ?? []).map((item, idx) => (
                                <div
                                  key={idx}
                                  className="grid grid-cols-1 gap-2 rounded-xl border border-[#303133] bg-[#1B1C1E] p-3 sm:grid-cols-[140px_1fr_auto]"
                                >
                                  <input
                                    type="text"
                                    value={item.label}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.about.highlights ?? [])];
                                      next[idx] = { ...next[idx], label: e.target.value };
                                      setSettingsDraft({
                                        ...settingsDraft,
                                        about: { ...settingsDraft.about, highlights: next },
                                      });
                                    }}
                                    placeholder="Label (misal: EDUCATION)"
                                    className="rounded-lg border border-[#303133] bg-[#151617] px-3 py-2 text-xs text-[#F5F5F3]"
                                  />
                                  <input
                                    type="text"
                                    value={item.value}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.about.highlights ?? [])];
                                      next[idx] = { ...next[idx], value: e.target.value };
                                      setSettingsDraft({
                                        ...settingsDraft,
                                        about: { ...settingsDraft.about, highlights: next },
                                      });
                                    }}
                                    placeholder="Deskripsi highlight"
                                    className="rounded-lg border border-[#303133] bg-[#151617] px-3 py-2 text-xs text-[#F5F5F3]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = (settingsDraft.about.highlights ?? []).filter(
                                        (_, i) => i !== idx
                                      );
                                      setSettingsDraft({
                                        ...settingsDraft,
                                        about: { ...settingsDraft.about, highlights: next },
                                      });
                                    }}
                                    aria-label="Hapus highlight"
                                    className="inline-flex items-center justify-center rounded-lg border border-[#303133] px-2.5 py-2 text-xs text-red-400 hover:border-red-400"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        )}

                        {settingsSection === 'experience' && (
                        <div className="space-y-4 rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-medium text-[#F5F5F3]">
                                Pengalaman &amp; Perjalanan
                              </h3>
                              <p className="mt-1 text-[11px] text-[#777875]">
                                Tambah, ubah, atau hapus daftar pengalaman &amp; perjalanan, lalu klik Simpan Pengaturan.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSettingsDraft({
                                  ...settingsDraft,
                                  experience: [
                                    ...(settingsDraft.experience ?? []),
                                    {
                                      period: '2026',
                                      category: 'Pengalaman',
                                      role: '',
                                      organization: '',
                                      summary: '',
                                    },
                                  ],
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-3 py-1.5 text-xs font-medium text-[#F5F5F3] hover:border-[#F5F5F3]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Tambah Perjalanan
                            </button>
                          </div>

                          <div className="space-y-4">
                            {(settingsDraft.experience ?? []).map((item, idx) => (
                              <div
                                key={idx}
                                className="space-y-3 rounded-xl border border-[#303133] bg-[#1B1C1E] p-4"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-[#A5A5A3]">
                                    Item #{idx + 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = (settingsDraft.experience ?? []).filter(
                                        (_, i) => i !== idx
                                      );
                                      setSettingsDraft({ ...settingsDraft, experience: next });
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#303133] px-2.5 py-1 text-xs text-red-400 hover:border-red-400"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <input
                                    type="text"
                                    value={item.period}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.experience ?? [])];
                                      next[idx] = { ...next[idx], period: e.target.value };
                                      setSettingsDraft({ ...settingsDraft, experience: next });
                                    }}
                                    placeholder="Periode (misal: Saat Ini / 2025)"
                                    className={`${INPUT} mt-0`}
                                  />
                                  <input
                                    type="text"
                                    value={item.category}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.experience ?? [])];
                                      next[idx] = { ...next[idx], category: e.target.value };
                                      setSettingsDraft({ ...settingsDraft, experience: next });
                                    }}
                                    placeholder="Kategori (misal: Pendidikan / Usaha)"
                                    className={`${INPUT} mt-0`}
                                  />
                                  <input
                                    type="text"
                                    value={item.role}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.experience ?? [])];
                                      next[idx] = { ...next[idx], role: e.target.value };
                                      setSettingsDraft({ ...settingsDraft, experience: next });
                                    }}
                                    placeholder="Peran / Judul"
                                    className={`${INPUT} mt-0`}
                                  />
                                  <input
                                    type="text"
                                    value={item.organization}
                                    onChange={(e) => {
                                      const next = [...(settingsDraft.experience ?? [])];
                                      next[idx] = { ...next[idx], organization: e.target.value };
                                      setSettingsDraft({ ...settingsDraft, experience: next });
                                    }}
                                    placeholder="Organisasi / Institusi"
                                    className={`${INPUT} mt-0`}
                                  />
                                </div>

                                <textarea
                                  rows={2}
                                  value={item.summary}
                                  onChange={(e) => {
                                    const next = [...(settingsDraft.experience ?? [])];
                                    next[idx] = { ...next[idx], summary: e.target.value };
                                    setSettingsDraft({ ...settingsDraft, experience: next });
                                  }}
                                  placeholder="Deskripsi singkat..."
                                  className={`${INPUT} mt-0`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                        )}

                        {settingsSection === 'socials' && (
                        <div className="rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-medium text-[#F5F5F3]">Tautan sosial</h3>
                              <p className="mt-1 text-[11px] text-[#777875]">Tempel atau ubah URL langsung pada setiap kartu.</p>
                            </div>
                            <button
                              type="button"
                              onClick={addSocial}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#303133] px-3 py-2 text-xs font-medium hover:border-[#F5F5F3]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Tambah
                            </button>
                          </div>

                          <div className="mt-4 grid gap-3 md:grid-cols-2">
                            {settingsDraft.socials.map((social, index) => (
                              <div key={`${social.label}-${index}`} className="rounded-xl border border-[#303133] p-3">
                                <div className="grid gap-2">
                                  <input
                                    aria-label={`Nama sosial ${index + 1}`}
                                    value={social.label}
                                    onChange={(e) => updateSocial(index, {
                                      label: e.target.value,
                                      handle: social.handle || e.target.value,
                                    })}
                                    placeholder="Nama platform"
                                    className={INPUT}
                                  />
                                  <input
                                    aria-label={`Link sosial ${index + 1}`}
                                    type="url"
                                    value={social.href}
                                    onChange={(e) => updateSocial(index, { href: e.target.value })}
                                    onPaste={(e) => updateSocial(index, { href: e.clipboardData.getData('text').trim() })}
                                    placeholder="Tempel link sosial"
                                    className={INPUT}
                                  />
                                </div>
                                <div className="mt-3 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => removeSocial(index)}
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        )}

                        {settingsSection === 'skills' && (
                        <div className="rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <label className="block text-xs font-medium text-[#A5A5A3]">
                            Skill groups dan tech badges (JSON)
                          </label>
                          <textarea
                            rows={18}
                            value={settingsText}
                            onChange={(e) => setSettingsText(e.target.value)}
                            className={`${INPUT} mt-2 font-mono text-xs`}
                          />
                          <p className="mt-1.5 text-[11px] text-[#777875]">
                            Ubah nama/item/deskripsi skill pada `skillGroups`, dan badge pada `techBadges`.
                          </p>
                        </div>
                        )}
                        {settingsSection === 'copy' && (
                        <div className="rounded-2xl border border-[#303133] bg-[#151617] p-5">
                          <label className="block text-sm font-medium text-[#F5F5F3]">Teks semua halaman (EN / ID)</label>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#777875]">
                            Tulis teks satu bahasa saja di bawah ini, lalu tekan Simpan. Bahasa lainnya (EN atau ID) akan diterjemahkan otomatis.
                            Struktur JSON tidak boleh dihapus.
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {(['en', 'id'] as const).map((l) => (
                              <button
                                key={l}
                                type="button"
                                onClick={() => {
                                  // Switch editor language: load that language's current copy into the textarea.
                                  const full = (settingsDraft.copy ?? UI_COPY) as unknown as Bilingual<SiteCopy>;
                                  setAutoLang(l);
                                  setCopyText(JSON.stringify(full[l] ?? {}, null, 2));
                                  setSettingsSaveMessage('');
                                }}
                                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${autoLang === l ? 'bg-[#F5F5F3] text-[#0D0E0F]' : 'border border-[#303133] text-[#A5A5A3]'}`}
                              >
                                {l === 'en' ? 'English → otomatis Indonesia' : 'Indonesia → otomatis English'}
                              </button>
                            ))}
                            <button
                              type="button"
                              disabled={translating}
                              onClick={handleAutoLanguage}
                              className="rounded-full border border-[#303133] px-3 py-1.5 text-[11px] font-semibold text-[#F5F5F3] hover:bg-[#1B1C1E] disabled:opacity-50"
                            >
                              {translating ? 'Menerjemahkan...' : 'Terjemahkan sekarang'}
                            </button>
                          </div>
                          <textarea
                            rows={28}
                            value={copyText}
                            onChange={(e) => setCopyText(e.target.value)}
                            className={`${INPUT} mt-3 font-mono text-xs`}
                          />
                        </div>
                        )}

                        {projectUploadLoading && projectUploadProgress && (
                          <div className="space-y-1.5 rounded-xl border border-[#303133] bg-[#0D0E0F] p-3">
                            <div className="flex items-center justify-between text-xs text-[#F5F5F3]">
                              <span>
                                {projectUploadProgress.stage === 'compressing'
                                  ? 'Mengompresi gambar...'
                                  : `Mengupload gambar proyek... (${formatBytes(projectUploadProgress.loadedBytes)} / ${formatBytes(projectUploadProgress.totalBytes)})`}
                              </span>
                              <span className="font-mono font-semibold">{projectUploadProgress.percent}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#222325]">
                              <div
                                className="h-full rounded-full bg-[#F5F5F3] transition-all duration-150"
                                style={{ width: `${projectUploadProgress.percent}%` }}
                              />
                            </div>
                          </div>
                        )}
                        {projectUploadError && <p className="text-xs text-red-400">{projectUploadError}</p>}
                        {saveError && <p className="text-xs text-red-400">{saveError}</p>}
                        {settingsSaveMessage && <p className="text-xs text-emerald-400">{settingsSaveMessage}</p>}

                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-[#A5A5A3]">
                            Login sebagai <span className="text-[#F5F5F3]">{session.user.email}</span>
                            <span className="block mt-1">Sesi browser ini: {localSessionViews} view</span>
                          </div>
                          <button
                            type="submit"
                            disabled={saving || !supabase}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F3] px-5 py-2.5 text-xs font-semibold text-[#0D0E0F] disabled:opacity-50"
                          >
                            <Save className="h-4 w-4" />
                            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom navigation (mobile & tablet) */}
            {session && (
              <nav
                aria-label="Admin sections"
                className="absolute right-0 bottom-0 left-0 z-20 grid grid-cols-6 border-t border-[#303133] bg-[#151617]/95 backdrop-blur-md lg:hidden"
              >
                {tabs.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex flex-col items-center justify-center gap-1 px-1 py-2.5 text-[10px] font-medium transition-colors ${active
                          ? 'text-[#F5F5F3]'
                          : 'text-[#777875] hover:text-[#A5A5A3]'
                        }`}
                    >
                      {active && (
                        <span className="absolute top-0 h-0.5 w-6 rounded-full bg-[#F5F5F3]" aria-hidden="true" />
                      )}
                      <span className="relative">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                        {item.count !== undefined && item.count > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 rounded-full bg-[#F5F5F3] px-1 text-[9px] leading-3 font-semibold text-[#0D0E0F]">
                            {item.count > 99 ? '99+' : item.count}
                          </span>
                        )}
                      </span>
                      <span className="max-w-full truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        </motion.div>
      )}
      <ImageCropModal
        file={cropTarget?.file ?? null}
        defaultAspect={cropTarget?.aspect ?? 'free'}
        preserveQuality={cropTarget?.preserveQuality ?? false}
        onCancel={() => setCropTarget(null)}
        onConfirm={(croppedFile) => {
          const done = cropTarget?.onDone;
          setCropTarget(null);
          done?.(croppedFile);
        }}
      />
    </AnimatePresence>
  );
}
