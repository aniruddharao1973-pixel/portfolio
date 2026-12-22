import {
  Smartphone,
  GraduationCap,
  BarChart3,
  TicketCheck,
  Box,
  BrainCircuit,
  Layers,
} from 'lucide-react';

const PROJECT_THEME_MAP = {
  cashcue: {
    icon: Smartphone,
    accent: '#188038',
    badgeClass: 'bg-emerald-50 text-emerald border-emerald/25',
    bannerStyle:
      'linear-gradient(135deg, rgba(24,128,56,0.14) 0%, rgba(16,185,129,0.06) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Android · Web · Payments',
  },
  kaushalam: {
    icon: GraduationCap,
    accent: '#0071E3',
    badgeClass: 'bg-blue-50 text-cobalt border-blue-200/80',
    bannerStyle:
      'linear-gradient(135deg, rgba(0,113,227,0.14) 0%, rgba(56,189,248,0.07) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Skills · Training · Reporting',
  },
  'micrologic-edge': {
    icon: BarChart3,
    accent: '#4F46E5',
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    bannerStyle:
      'linear-gradient(135deg, rgba(79,70,229,0.14) 0%, rgba(99,102,241,0.06) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Enterprise CRM · Quotations · Realtime',
  },
  'mts-nayati': {
    icon: TicketCheck,
    accent: '#D97706',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
    bannerStyle:
      'linear-gradient(135deg, rgba(217,119,6,0.14) 0%, rgba(245,158,11,0.06) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Projects · Ticketing · Automation',
  },
  portofolio: {
    icon: Box,
    accent: '#0284C7',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
    bannerStyle:
      'linear-gradient(135deg, rgba(2,132,199,0.14) 0%, rgba(0,113,227,0.07) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Full-Stack CMS · 3D WebGL · Azure VM',
  },
  'industrial-ai-ml-computer-vision-platform': {
    icon: BrainCircuit,
    accent: '#7C3AED',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200/80',
    bannerStyle:
      'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(59,130,246,0.07) 50%, rgba(255,255,255,0.92) 100%)',
    domainLabel: 'Computer Vision · OCR · Predictive ML',
  },
};

const DEFAULT_THEME = {
  icon: Layers,
  accent: '#0071E3',
  badgeClass: 'bg-blue-50 text-cobalt border-blue-200/80',
  bannerStyle:
    'linear-gradient(135deg, rgba(0,113,227,0.12) 0%, rgba(148,163,184,0.06) 50%, rgba(255,255,255,0.92) 100%)',
  domainLabel: 'Engineering Case Study',
};

export function getProjectVisual(project) {
  const slug = (project?.slug || '').toLowerCase().trim();
  if (PROJECT_THEME_MAP[slug]) return PROJECT_THEME_MAP[slug];
  return DEFAULT_THEME;
}

export function isPersonalProject(project) {
  return (project?.category || '').trim().toLowerCase() === 'personal project';
}

/**
 * Matches a skill name (e.g., "Prisma ORM", "Resend", "PDF Libraries")
 * against a project's technologies array (e.g., "Prisma", "Resend API", "PDF libraries").
 */
export function projectMatchesSkill(project, skillName) {
  const techs = Array.isArray(project?.technologies) ? project.technologies : [];
  const norm = (str) =>
    String(str || '')
      .toLowerCase()
      .replace(/\s+orm$/i, '')
      .replace(/\s+api$/i, '')
      .trim();

  const target = norm(skillName);
  if (!target) return false;

  return techs.some((t) => {
    const candidate = norm(t);
    return candidate === target || candidate.includes(target) || target.includes(candidate);
  });
}
