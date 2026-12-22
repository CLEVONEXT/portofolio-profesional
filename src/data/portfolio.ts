import { UI_COPY, type UILanguages } from './i18n';

export interface NavItem {
  id: string;
  label: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  description: string;
  items: string[];
  span: 'wide' | 'standard';
}

export interface ProjectSlide {
  imageUrl: string;
  label: string;
  description: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  overview: string;
  challenges: string;
  contribution: string;
  stack: string[];
  mode: 'website' | 'app' | 'gallery';
  slides?: ProjectSlide[];
  featured?: boolean;
  aspect: 'landscape' | 'portrait' | 'square';
  liveUrl?: string;
  appUrl?: string;
  repoUrl?: string;
  imageSrc?: string;
  imageAlt: string;
}

export interface ExperienceItem {
  period: string;
  category: string;
  role: string;
  organization: string;
  summary: string;
  isPlaceholder?: boolean;
}

export interface AchievementItem {
  id?: string;
  category: string;
  title: string;
  issuer: string;
  year: string;
  note: string;
  imageSrc?: string;
  linkUrl?: string;
  isPlaceholder?: boolean;
}

export const SITE = {
  owner: 'M. Arsyil Afif Madani',
  brand: 'CLEVONEXT',
  role: 'Software Developer',
  email: 'hello@clevonext.dev',
  location: 'Indonesia',
  profileImage: '',
  cvUrl: '',
  cvFileName: 'CV-M-Arsyil-Afif-Madani.webp',
  socials: [
    { label: 'GitHub', href: 'https://github.com/', handle: 'GitHub' },
    { label: 'LinkedIn', href: 'https://linkedin.com/', handle: 'LinkedIn' },
    { label: 'Instagram', href: 'https://instagram.com/', handle: 'Instagram' },
    { label: 'TikTok', href: 'https://tiktok.com/', handle: 'TikTok' },
    { label: 'Email', href: 'mailto:hello@clevonext.dev', handle: 'hello@clevonext.dev' },
  ] as SocialLink[],
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
];

export const ABOUT_CONTENT = {
  headline: 'Passionate about technology, driven by curiosity.',
  intro:
    "I'm M. Arsyil Afif Madani, a Software Engineering vocational student and software developer focused on crafting thoughtful digital products under CLEVONEXT.",
  journey:
    '[Placeholder — Share your personal development journey, how you started exploring software and IoT, and what motivates your craft.]',
  highlights: [
    {
      label: 'EDUCATION',
      value: 'Software Engineering Vocational Student.',
    },
    {
      label: 'FOCUS',
      value: 'Web Development, IoT, and Digital Product Development.',
    },
    {
      label: 'GOAL',
      value: 'Building innovative solutions that solve real-world problems.',
    },
  ],
};

export interface TechBadge {
  name: string;
  color: string;
}

export const TECH_STACK_BADGES: TechBadge[] = [
  { name: 'HTML', color: '#E34F26' },
  { name: 'CSS', color: '#264DE4' },
  { name: 'JavaScript', color: '#C9A227' },
  { name: 'React', color: '#0891B2' },
  { name: 'Tailwind CSS', color: '#0EA5A4' },
  { name: 'PHP', color: '#6B7FA3' },
  { name: 'Laravel', color: '#D1453B' },
  { name: 'Database Management', color: '#4F7A94' },
  { name: 'Figma', color: '#E0603A' },
  { name: 'Git', color: '#D9573A' },
  { name: 'GitHub', color: '#3A3A3D' },
  { name: 'VS Code', color: '#1F7FBF' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    category: 'Frontend',
    description:
      'Building responsive, accessible interfaces with modern component architectures and fluid interactions.',
    items: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
    span: 'wide',
  },
  {
    id: 'backend',
    category: 'Backend',
    description:
      'Designing structured server logic, relational schemas, and reliable web application foundations.',
    items: ['PHP', 'Laravel', 'Database Management'],
    span: 'standard',
  },
  {
    id: 'design',
    category: 'Design',
    description:
      'Translating complex ideas into clear user flows, balanced typography, and cohesive visual systems.',
    items: ['Figma', 'UI/UX Design'],
    span: 'standard',
  },
  {
    id: 'tools',
    category: 'Tools',
    description:
      'Daily workflow tools for version control, collaboration, and disciplined software delivery.',
    items: ['Git', 'GitHub', 'VS Code'],
    span: 'wide',
  },
];

export interface PortfolioSettings {
  profile: {
    owner: string;
    brand: string;
    role: string;
    email: string;
    location: string;
    profileImage: string;
    cvUrl?: string;
    cvFileName?: string;
  };
  socials: SocialLink[];
  about: {
    headline: string;
    intro: string;
    journey: string;
    highlights: { label: string; value: string }[];
  };
  skillGroups: SkillGroup[];
  techBadges: TechBadge[];
  experience?: ExperienceItem[];
  deletedProjectSlugs?: string[];
  copy: UILanguages;
}

export function getDefaultPortfolioSettings(): PortfolioSettings {
  return {
    profile: {
      owner: SITE.owner,
      brand: SITE.brand,
      role: SITE.role,
      email: SITE.email,
      location: SITE.location,
      profileImage: SITE.profileImage,
      cvUrl: SITE.cvUrl,
      cvFileName: SITE.cvFileName,
    },
    socials: SITE.socials.map((social) => ({ ...social })),
    about: {
      headline: ABOUT_CONTENT.headline,
      intro: ABOUT_CONTENT.intro,
      journey: ABOUT_CONTENT.journey,
      highlights: ABOUT_CONTENT.highlights.map((h) => ({ ...h })),
    },
    skillGroups: SKILL_GROUPS.map((group) => ({ ...group, items: [...group.items] })),
    techBadges: TECH_STACK_BADGES.map((badge) => ({ ...badge })),
    experience: EXPERIENCE.map((item) => ({ ...item })),
    deletedProjectSlugs: [],
    copy: JSON.parse(JSON.stringify(UI_COPY)) as UILanguages,
  };
}

export function applyPortfolioSettings(settings: PortfolioSettings) {
  Object.assign(SITE, settings.profile);
  SITE.socials.splice(0, SITE.socials.length, ...settings.socials.map((social) => ({ ...social })));
  Object.assign(ABOUT_CONTENT, {
    ...settings.about,
    highlights:
      settings.about?.highlights && settings.about.highlights.length > 0
        ? settings.about.highlights.map((h) => ({ ...h }))
        : ABOUT_CONTENT.highlights,
  });
  SKILL_GROUPS.splice(
    0,
    SKILL_GROUPS.length,
    ...settings.skillGroups.map((group) => ({ ...group, items: [...group.items] }))
  );
  TECH_STACK_BADGES.splice(
    0,
    TECH_STACK_BADGES.length,
    ...settings.techBadges.map((badge) => ({ ...badge }))
  );
  if (Array.isArray(settings.experience)) {
    EXPERIENCE.splice(
      0,
      EXPERIENCE.length,
      ...settings.experience.map((item) => ({ ...item }))
    );
  }
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'clevonext',
    title: 'CLEVONEXT',
    category: 'Digital Platform',
    year: '2025',
    role: 'Founder & Lead Developer',
    summary: 'Personal technology brand and digital platform.',
    overview:
      '[Placeholder — Describe the vision behind CLEVONEXT, its digital platform architecture, and the products built under this brand.]',
    challenges:
      '[Placeholder — Outline key technical or design challenges solved while establishing the platform.]',
    contribution: 'Brand direction, UI/UX design, and full-stack web implementation.',
    stack: ['React', 'Tailwind CSS', 'UI/UX Design'],
    mode: 'website',
    featured: true,
    aspect: 'landscape',
    imageAlt: 'CLEVONEXT digital platform preview',
  },
  {
    slug: 'jayfatien',
    title: 'JAYFATIEN',
    category: 'Web Application',
    year: '2025',
    role: 'Software Developer',
    summary: 'Digital wedding invitation platform.',
    overview:
      '[Placeholder — Describe how JAYFATIEN delivers customizable digital wedding invitations with responsive layouts and smooth guest experiences.]',
    challenges:
      '[Placeholder — Highlight performance, mobile responsiveness, or personalization challenges addressed.]',
    contribution: 'Frontend architecture, interactive invitation templates, and responsive design.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    mode: 'website',
    aspect: 'portrait',
    imageAlt: 'JAYFATIEN digital wedding invitation platform preview',
  },
  {
    slug: 'lokapedia',
    title: 'LOKAPEDIA',
    category: 'Web Platform',
    year: '2024',
    role: 'Full-Stack Developer',
    summary: 'Digital platform for UMKM.',
    overview:
      '[Placeholder — Explain how LOKAPEDIA helps local UMKM businesses establish a digital presence and connect with customers.]',
    challenges:
      '[Placeholder — Note backend data modeling, usability for non-technical sellers, and workflow optimization.]',
    contribution: 'Backend development with Laravel, database structure, and UI implementation.',
    stack: ['PHP', 'Laravel', 'Tailwind CSS'],
    mode: 'website',
    aspect: 'square',
    imageAlt: 'LOKAPEDIA platform for UMKM preview',
  },
  {
    slug: 'mindville',
    title: 'Mindville Agritech',
    category: 'Agritech & IoT',
    year: '2024',
    role: 'Product & Web Developer',
    summary: 'Smart agriculture and IoT innovation.',
    overview:
      '[Placeholder — Detail how Mindville Agritech combines smart agriculture concepts with IoT monitoring and web interfaces.]',
    challenges:
      '[Placeholder — Describe sensor integration, data visualization, and field usability considerations.]',
    contribution: 'Product design, interface prototyping in Figma, and frontend development.',
    stack: ['React', 'Figma', 'Tailwind CSS'],
    mode: 'website',
    aspect: 'landscape',
    imageAlt: 'Mindville Agritech smart agriculture preview',
  },
  {
    slug: 'skymesh',
    title: 'SKYMESH',
    category: 'IoT Innovation',
    year: '2024',
    role: 'Developer & Designer',
    summary: 'IoT-based agricultural innovation.',
    overview:
      '[Placeholder — Explain the SKYMESH agricultural IoT system, its hardware setup, and how data flows from field sensors to users.]',
    challenges:
      '[Placeholder — Describe connectivity, power, or environmental constraints in agricultural IoT deployment.]',
    contribution: 'System flow design, IoT prototype documentation, and interface concepts.',
    stack: ['IoT', 'JavaScript', 'React'],
    mode: 'gallery',
    slides: [
      {
        imageUrl: '',
        label: 'IoT Hardware Prototype',
        description:
          '[Placeholder — First slide showcasing the physical IoT device prototype and field hardware setup.]',
      },
      {
        imageUrl: '',
        label: 'IoT System Flow',
        description:
          '[Placeholder — Second slide illustrating the sensor network architecture, data transmission, and monitoring flow.]',
      },
    ],
    aspect: 'portrait',
    imageAlt: 'SKYMESH IoT agricultural innovation preview',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: 'Present',
    category: 'Venture',
    role: 'Founder & Software Developer',
    organization: 'CLEVONEXT',
    summary:
      'Building personal software products, web platforms, and exploring digital product design.',
    isPlaceholder: true,
  },
  {
    period: 'Ongoing',
    category: 'Education',
    role: 'Software Engineering vocational student',
    organization: 'SMK KRIAN 1 SIDOARJO',
    summary:
      '[Placeholder — Add your academic focus, key subjects, or extracurricular tech involvement.]',
    isPlaceholder: true,
  },
  {
    period: 'Timeline',
    category: 'Competitions & Projects',
    role: '[Placeholder — Competition / Program Role]',
    organization: '[Event / Organization]',
    summary:
      '[Placeholder — Add verified technology competitions, community programs, or collaborative project milestones.]',
    isPlaceholder: true,
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    category: 'Award',
    title: '[Placeholder — Competition Award]',
    issuer: '[Organizer / Institution]',
    year: 'Year',
    note: '[Placeholder — Add actual competition result and supporting photograph when ready.]',
    isPlaceholder: true,
  },
  {
    category: 'Certification',
    title: '[Placeholder — Verified Certification]',
    issuer: '[Issuing Organization]',
    year: 'Year',
    note: '[Placeholder — Add actual certification details and verification link.]',
    isPlaceholder: true,
  },
  {
    category: 'Program',
    title: '[Placeholder — Technology Program / Innovation]',
    issuer: '[Program / Institution]',
    year: 'Year',
    note: '[Placeholder — Add actual program participation or innovation documentation.]',
    isPlaceholder: true,
  },
];
