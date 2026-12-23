import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Menu,
  X,
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  Github,
  Linkedin,
  Instagram,
  Globe,
  Mail,
  MapPin,
  Download,
  Layers,
  Home,
  User,
  Briefcase,
  Cpu,
  FolderGit2,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminEditBar } from '../components/cms/AdminEditBar.jsx';
import { EditableNavItem } from '../components/cms/EditableNavItem.jsx';
import { EditableBlock } from '../components/cms/EditableBlock.jsx';
import { EditableProfileField } from '../components/cms/EditableProfileField.jsx';
import { FloatingDock } from '../components/ui/FloatingDock.jsx';
import { BrandLogo } from '../components/common/BrandLogo.jsx';

const FALLBACK_HEADER_NAV = [
  { id: 'fb-h-home', label: 'Home', path: '/' },
  { id: 'fb-h-about', label: 'About', path: '/about' },
  { id: 'fb-h-exp', label: 'Experience', path: '/experience' },
  { id: 'fb-h-skills', label: 'Skills', path: '/skills' },
  { id: 'fb-h-projects', label: 'Projects', path: '/projects' },
  { id: 'fb-h-edu', label: 'Education', path: '/education' },
  { id: 'fb-h-blog', label: 'Insights', path: '/blog' },
  { id: 'fb-h-contact', label: 'Contact', path: '/contact' },
];

const FALLBACK_FOOTER_NAV = [
  { id: 'fb-f-home', label: 'Home', path: '/' },
  { id: 'fb-f-about', label: 'About', path: '/about' },
  { id: 'fb-f-projects', label: 'Projects', path: '/projects' },
  { id: 'fb-f-skills', label: 'Skills', path: '/skills' },
  { id: 'fb-f-certs', label: 'Certifications', path: '/certifications' },
  { id: 'fb-f-ach', label: 'Achievements', path: '/achievements' },
  { id: 'fb-f-gh', label: 'GitHub', path: '/github' },
  { id: 'fb-f-blog', label: 'Insights', path: '/blog' },
  { id: 'fb-f-hobbies', label: 'Hobbies', path: '/hobbies' },
  { id: 'fb-f-contact', label: 'Contact', path: '/contact' },
];

function SocialIcon({ iconName }) {
  const key = (iconName || '').toLowerCase();
  if (key.includes('github')) return <Github className="w-4 h-4" />;
  if (key.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
  if (key.includes('instagram')) return <Instagram className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

function NavRouteIcon({ path }) {
  const p = (path || '').toLowerCase();
  if (p === '/') return <Home className="w-4 h-4" />;
  if (p.startsWith('/about')) return <User className="w-4 h-4" />;
  if (p.startsWith('/experience')) return <Briefcase className="w-4 h-4" />;
  if (p.startsWith('/skills')) return <Cpu className="w-4 h-4" />;
  if (p.startsWith('/projects')) return <FolderGit2 className="w-4 h-4" />;
  if (p.startsWith('/education')) return <GraduationCap className="w-4 h-4" />;
  if (p.startsWith('/blog')) return <BookOpen className="w-4 h-4" />;
  if (p.startsWith('/contact')) return <Mail className="w-4 h-4" />;
  return <Layers className="w-4 h-4" />;
}

function resolvePageSurfaceClass(pathname) {
  const p = (pathname || '/').toLowerCase();
  if (p === '/') return 'bg-white';
  if (p.startsWith('/projects')) return 'page-surface-projects';
  if (p.startsWith('/skills')) return 'page-surface-skills';
  if (p.startsWith('/about') || p.startsWith('/experience')) return 'page-surface-about';
  if (p.startsWith('/contact')) return 'page-surface-contact';
  if (p.startsWith('/github')) return 'page-surface-github';
  if (
    p.startsWith('/education') ||
    p.startsWith('/certifications') ||
    p.startsWith('/achievements')
  ) {
    return 'page-surface-credentials';
  }
  return 'page-surface-editorial';
}

function BrandEmblem({ size = 'md' }) {
  return <BrandLogo size={size} />;
}

export function PublicLayout() {
  const {
    navigation,
    profile,
    settings,
    activeResume,
    socialLinks,
    getGlobalBlock,
    refreshSite,
    isEditMode,
  } = useSite();
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const { scrollYProgress } = useScroll();
  const headerProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const brandMark = getGlobalBlock('header', 'brand_mark', 'Aniruddha Rao');
  const brandSubtitle = getGlobalBlock('header', 'brand_subtitle', 'Full-Stack & Data');
  const headerCta = getGlobalBlock('header', 'header_cta', 'Get in Touch');

  const footerEyebrow = getGlobalBlock(
    'footer',
    'footer_eyebrow',
    'SYSTEMS ARCHITECTURE & DATA ENGINEERING'
  );
  const footerHeadline = getGlobalBlock(
    'footer',
    'footer_headline',
    'Building resilient full-stack applications and industrial data systems.'
  );
  const footerSummary = getGlobalBlock('footer', 'footer_summary', settings?.footerSummary || '');
  const footerCopyright = getGlobalBlock(
    'footer',
    'footer_copyright',
    settings?.copyrightText || 'All rights reserved.'
  );
  const backToTop = getGlobalBlock('footer', 'back_to_top', 'Back to Top');

  const displayName = profile?.fullName || settings?.personalName || '';
  const displayDesignation =
    profile?.designation || settings?.designation || 'Full-Stack & Data Engineer';
  const contactEmail = profile?.email || settings?.contactEmail || '';
  const contactLocation = profile?.location || settings?.contactLocation || '';
  const visibleSocials = socialLinks.filter((s) => s.url && s.url.trim().length > 0);

  const headerNav = navigation.header?.length > 0 ? navigation.header : FALLBACK_HEADER_NAV;
  const footerNav = navigation.footer?.length > 0 ? navigation.footer : FALLBACK_FOOTER_NAV;
  const splitIndex = Math.ceil(footerNav.length / 2);
  const footerColPrimary = footerNav.slice(0, splitIndex);
  const footerColSecondary = footerNav.slice(splitIndex);
  const isContactPage = pathname.startsWith('/contact');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <AdminEditBar />

      {/* Apple.in / Google Products Frosted Glass Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-2xl border-b border-black/[0.06]">
        <div className="container-editorial h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <BrandEmblem size="md" />
            <div className="flex items-center gap-2.5">
              <div className="flex flex-col leading-none">
                <span className="font-display font-bold text-[15.5px] tracking-[-0.025em] text-ink group-hover:text-cobalt transition-colors">
                  {displayName ? (
                    displayName
                  ) : (
                    <EditableBlock
                      block={brandMark.block}
                      value={brandMark.value}
                      as="span"
                      onUpdated={refreshSite}
                    />
                  )}
                </span>
                <span className="sm:hidden text-[10.5px] font-medium text-muted mt-0.5">
                  {brandSubtitle.value}
                </span>
              </div>
              <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-cobalt/15 text-[11px] font-semibold tracking-tight text-cobalt">
                <span className="w-1.5 h-1.5 rounded-full bg-cobalt/80" />
                <EditableBlock
                  block={brandSubtitle.block}
                  value={brandSubtitle.value}
                  as="span"
                  onUpdated={refreshSite}
                />
              </span>
            </div>
          </Link>

          {/* Center Pill Rail */}
          <nav
            className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-structural border border-black/[0.05]"
            aria-label="Primary navigation"
          >
            {headerNav.map((item) => (
              <EditableNavItem
                key={item.id}
                item={item}
                className="px-3.5 py-1.5 rounded-full text-[13px] font-medium text-muted hover:text-ink transition-all"
                activeClassName="!bg-white !text-ink !font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              />
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-ink text-white text-xs font-medium hover:bg-cobalt transition-colors shadow-sm"
            >
              <EditableBlock
                block={headerCta.block}
                value={headerCta.value}
                as="span"
                onUpdated={refreshSite}
              />
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-full bg-structural text-ink border border-black/[0.05]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <motion.div
          style={{ scaleX: headerProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-cobalt/85"
          aria-hidden="true"
        />
      </header>

      {/* Light Apple Liquid-Glass Framer Motion Mobile & Tablet Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
            {/* Soft Light Frosted Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/15 backdrop-blur-[6px]"
            />

            {/* Liquid Glass Slide-In Sheet */}
            <motion.aside
              initial={{ x: '100%', opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 my-2.5 mr-2.5 w-[calc(100vw-2.5rem)] max-w-[324px] h-[calc(100dvh-1.25rem)] rounded-[28px] bg-white/70 backdrop-blur-2xl backdrop-saturate-150 border border-white/75 shadow-[0_24px_64px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] text-ink flex flex-col justify-between overflow-hidden"
            >
              {/* Subtle Specular Glass Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full opacity-75"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,113,227,0.16) 0%, rgba(147,197,253,0.12) 45%, rgba(255,255,255,0) 75%)',
                }}
              />

              {/* Glass Brand Header */}
              <div className="relative z-10 px-5 pt-5 pb-4 flex items-center justify-between gap-3 border-b border-white/60 bg-white/30">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <BrandEmblem />
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-[15px] text-ink truncate">
                      {displayName || brandMark.value}
                    </p>
                    <p className="text-[11px] font-medium text-ink/60 truncate">
                      {brandSubtitle.value}
                    </p>
                  </div>
                </Link>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full bg-white/75 hover:bg-white border border-white/80 shadow-sm flex items-center justify-center text-ink transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Staggered Framer Motion Glass Navigation List (no numbers) */}
              <motion.nav
                aria-label="Mobile navigation"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.04,
                      delayChildren: 0.05,
                    },
                  },
                }}
                className="relative z-10 flex-1 overflow-y-auto px-4 py-4 space-y-1.5 no-scrollbar"
              >
                <p className="px-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
                  Navigation
                </p>

                {headerNav.map((item) => {
                  const isActive =
                    item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
                  return (
                    <motion.div
                      key={item.id}
                      variants={{
                        hidden: { opacity: 0, x: 18 },
                        visible: {
                          opacity: 1,
                          x: 0,
                          transition: {
                            type: 'spring',
                            stiffness: 340,
                            damping: 28,
                          },
                        },
                      }}
                    >
                      <motion.div whileTap={{ scale: 0.98 }}>
                        <Link
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={`group/sidebar relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                            isActive
                              ? 'text-cobalt font-semibold'
                              : 'text-ink/85 hover:text-ink hover:bg-white/45'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="mobileSidebarActivePill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-2xl bg-white/90 border border-white shadow-[0_6px_20px_-6px_rgba(0,113,227,0.22),inset_0_1px_0_rgba(255,255,255,1)]"
                            />
                          )}

                          <span className="relative z-10 flex items-center gap-3 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                                isActive
                                  ? 'bg-cobalt text-white shadow-sm'
                                  : 'bg-white/75 border border-white/80 text-ink/70 group-hover/sidebar:bg-white group-hover/sidebar:text-cobalt shadow-[0_2px_8px_rgba(15,23,42,0.05)]'
                              }`}
                            >
                              <NavRouteIcon path={item.path} />
                            </span>
                            <span className="truncate transition-transform duration-150 group-hover/sidebar:translate-x-0.5">
                              {item.label}
                            </span>
                          </span>

                          <ChevronRight
                            className={`relative z-10 w-4 h-4 shrink-0 transition-transform duration-150 group-hover/sidebar:translate-x-0.5 ${
                              isActive ? 'text-cobalt' : 'text-ink/35 group-hover/sidebar:text-ink/60'
                            }`}
                          />
                        </Link>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </motion.nav>

              {/* Frosted Glass Footer Section */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.14 }}
                className="relative z-10 p-4 bg-white/45 border-t border-white/65 space-y-3"
              >
                {profile?.availabilityStatus && (
                  <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white/75 border border-white/85 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
                    <span className="relative flex h-2 w-2 mt-1 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-60" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
                    </span>
                    <p className="text-[11.5px] font-medium text-ink/85 leading-snug">
                      {profile.availabilityStatus}
                    </p>
                  </div>
                )}

                {visibleSocials.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {visibleSocials.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-white/85 hover:bg-white border border-white/90 text-xs font-medium text-ink hover:text-cobalt shadow-sm transition-colors"
                      >
                        <SocialIcon iconName={link.iconName || link.platform} />
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="w-full arch-btn-primary text-xs py-2.5 shadow-[0_8px_20px_-6px_rgba(0,113,227,0.45)]"
                >
                  <span>{headerCta.value}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main className={`flex-1 transition-colors duration-300 ${resolvePageSurfaceClass(pathname)}`}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* High-Contrast Midnight Slate Footer (Desktop, Tablet & Mobile) */}
      <footer className="relative bg-[#0B1120] border-t border-white/[0.08] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[320px] opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,113,227,0.28) 0%, rgba(79,70,229,0.12) 45%, rgba(11,17,32,0) 75%)',
          }}
        />

        <div className="container-editorial relative z-10 pt-12 pb-24 md:pb-28 space-y-12">
          {/* Elevated Pre-Footer Showcase Bento Card (hidden on /contact to avoid redundant CTA) */}
          {!isContactPage && (
            <div className="relative overflow-hidden bg-gradient-to-br from-[#131C31] via-[#111827] to-[#0F172A] rounded-[28px] sm:rounded-[32px] border border-white/[0.1] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.65)] p-7 sm:p-11">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-80"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,113,227,0.24) 0%, rgba(16,185,129,0.10) 55%, rgba(15,23,42,0) 75%)',
                }}
              />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
                <div className="space-y-3 max-w-2xl">
                  <EditableBlock
                    block={footerEyebrow.block}
                    value={footerEyebrow.value}
                    as="p"
                    className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]"
                    onUpdated={refreshSite}
                  />
                  <EditableBlock
                    block={footerHeadline.block}
                    value={footerHeadline.value}
                    as="h2"
                    className="font-display text-2xl sm:text-4xl font-semibold text-white leading-[1.12] tracking-[-0.03em]"
                    onUpdated={refreshSite}
                  />
                  <EditableBlock
                    block={footerSummary.block}
                    value={footerSummary.value}
                    as="p"
                    multiline
                    className="text-sm sm:text-base text-slate-300 leading-relaxed"
                    onUpdated={refreshSite}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link to="/contact" className="arch-btn-primary">
                    <span>Start a Conversation</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  {activeResume ? (
                    <a
                      href="/api/resume/download"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium bg-white/10 text-white rounded-full border border-white/15 hover:bg-white/15 transition-all"
                      download
                    >
                      <Download className="w-4 h-4" />
                      <span>Resume PDF</span>
                    </a>
                  ) : (
                    <Link
                      to="/skills"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium bg-white/10 text-white rounded-full border border-white/15 hover:bg-white/15 transition-all"
                    >
                      <Layers className="w-4 h-4" />
                      <span>Explore Stack</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Dark-Glass Bento Directory Grid (Mobile, Tablet & Desktop) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
            {/* Identity & Availability */}
            <div className="lg:col-span-4 bg-white/[0.04] rounded-[24px] border border-white/[0.08] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <BrandEmblem dark />
                <div className="min-w-0">
                  {(displayName || isEditMode) && (
                    <p className="font-display font-semibold text-base text-white truncate">
                      <EditableProfileField
                        field="fullName"
                        label="Personal Name"
                        value={displayName}
                        placeholder="[Add Your Name]"
                      />
                    </p>
                  )}
                  <p className="text-xs font-medium text-slate-300 leading-snug">
                    <EditableProfileField
                      field="designation"
                      label="Professional Designation"
                      value={displayDesignation}
                    />
                  </p>
                </div>
              </div>

              {profile?.availabilityStatus && (
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#10B981]/10 border border-[#34D399]/25 text-xs font-medium text-[#A7F3D0] leading-snug">
                  <span className="relative flex h-2 w-2 shrink-0">
                    {profile?.isAvailable !== false && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34D399] opacity-65" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${
                        profile?.isAvailable !== false ? 'bg-[#34D399]' : 'bg-amber-400'
                      }`}
                    />
                  </span>
                  <span>{profile.availabilityStatus}</span>
                </div>
              )}

              {contactLocation && (
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{contactLocation}</span>
                </p>
              )}
            </div>

            {/* Portfolio & Explore side-by-side 2-column dark-glass card */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-6 bg-white/[0.04] rounded-[24px] border border-white/[0.08] p-6">
              <div className="space-y-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                  Portfolio
                </h3>
                <ul className="space-y-2.5 text-[13px]">
                  {footerColPrimary.map((item) => (
                    <li key={item.id}>
                      <EditableNavItem
                        item={item}
                        className="text-slate-300 hover:text-white transition-colors"
                        activeClassName="!text-[#60A5FA] font-semibold"
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                  Explore
                </h3>
                <ul className="space-y-2.5 text-[13px]">
                  {footerColSecondary.map((item) => (
                    <li key={item.id}>
                      <EditableNavItem
                        item={item}
                        className="text-slate-300 hover:text-white transition-colors"
                        activeClassName="!text-[#60A5FA] font-semibold"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Connect */}
            <div className="lg:col-span-4 bg-white/[0.04] rounded-[24px] border border-white/[0.08] p-6 space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
                Connect
              </h3>
              <div className="space-y-3 text-[13px]">
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-[#60A5FA]" />
                    <span>{contactEmail}</span>
                  </a>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  {visibleSocials.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.08] border border-white/[0.12] text-xs font-medium text-white hover:bg-white/[0.14] hover:border-[#60A5FA]/50 transition-colors"
                    >
                      <SocialIcon iconName={link.iconName || link.platform} />
                      <span>{link.label}</span>
                    </a>
                  ))}

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cobalt/20 border border-cobalt/40 text-xs font-semibold text-[#93C5FD] hover:bg-cobalt hover:text-white transition-colors"
                  >
                    <span>Send a direct enquiry</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {visibleSocials.length === 0 && isEditMode && (
                  <p className="text-xs text-[#60A5FA]">
                    Tip: Add LinkedIn &amp; GitHub URLs in Admin Settings → Social Links.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Utility & Copyright Strip */}
          <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              <span>Copyright © {new Date().getFullYear()}</span>
              {displayName && <span>{displayName}.</span>}
              <EditableBlock
                block={footerCopyright.block}
                value={footerCopyright.value}
                as="span"
                onUpdated={refreshSite}
              />
            </div>

            <div className="flex items-center justify-center gap-3">
              {!isAuthenticated && (
                <Link
                  to="/admin/login"
                  className="px-3 py-1.5 rounded-full text-xs text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/[0.08] border border-white/[0.12] rounded-full text-white hover:bg-white/[0.15] transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <EditableBlock
                  block={backToTop.block}
                  value={backToTop.value}
                  as="span"
                  onUpdated={refreshSite}
                />
              </button>
            </div>
          </div>
        </div>
      </footer>
      <FloatingDock />
    </div>
  );
}
