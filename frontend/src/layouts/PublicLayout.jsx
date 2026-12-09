import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Menu,
  X,
  ArrowUp,
  ArrowUpRight,
  Github,
  Linkedin,
  Globe,
  Mail,
  MapPin,
  Download,
  Layers,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminEditBar } from '../components/cms/AdminEditBar.jsx';
import { EditableNavItem } from '../components/cms/EditableNavItem.jsx';
import { EditableBlock } from '../components/cms/EditableBlock.jsx';
import { EditableProfileField } from '../components/cms/EditableProfileField.jsx';
import { FloatingDock } from '../components/ui/FloatingDock.jsx';

function SocialIcon({ iconName }) {
  const key = (iconName || '').toLowerCase();
  if (key.includes('github')) return <Github className="w-4 h-4" />;
  if (key.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
}

function BrandEmblem() {
  return (
    <span className="w-8 h-8 rounded-[10px] bg-ink text-white flex items-center justify-center shrink-0 shadow-sm">
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 12 12 17 22 12" />
        <polyline points="2 17 12 22 22 17" />
      </svg>
    </span>
  );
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const headerProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const brandMark = getGlobalBlock('header', 'brand_mark', 'Portfolio');
  const brandSubtitle = getGlobalBlock('header', 'brand_subtitle', 'Data & Full-Stack');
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
    profile?.designation || settings?.designation || 'Data & Full-Stack Engineering Professional';
  const contactEmail = profile?.email || settings?.contactEmail || '';
  const contactLocation = profile?.location || settings?.contactLocation || '';
  const visibleSocials = socialLinks.filter((s) => s.url && s.url.trim().length > 0);

  const footerNav = navigation.footer || [];
  const splitIndex = Math.ceil(footerNav.length / 2);
  const footerColPrimary = footerNav.slice(0, splitIndex);
  const footerColSecondary = footerNav.slice(splitIndex);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <AdminEditBar />

      {/* Apple.in / Google Products Frosted Glass Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-2xl border-b border-black/[0.06]">
        <div className="container-editorial h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <BrandEmblem />
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-[15px] tracking-tight text-ink">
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
              <span className="hidden xl:inline-flex items-center gap-2 text-xs text-muted border-l border-black/[0.1] pl-2.5">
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
            {(navigation.header || []).map((item) => (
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

        {mobileOpen && (
          <div className="lg:hidden border-t border-black/[0.06] bg-white/95 backdrop-blur-xl">
            <div className="container-editorial py-5 flex flex-col gap-2">
              {(navigation.header || []).map((item) => (
                <EditableNavItem
                  key={item.id}
                  item={item}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-structural"
                  activeClassName="!bg-structural !text-cobalt !font-semibold"
                />
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="arch-btn-primary text-xs w-full mt-2"
              >
                {headerCta.value}
              </Link>
            </div>
          </div>
        )}

        <motion.div
          style={{ scaleX: headerProgress, transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-cobalt/85"
          aria-hidden="true"
        />
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Redesigned Apple.in / Google Products Light Footer */}
      <footer className="bg-structural border-t border-black/[0.06] mt-24 text-ink">
        <div className="container-editorial pt-12 pb-24 md:pb-28 space-y-14">
          {/* Elevated Pre-Footer Showcase Bento Card */}
          <div className="relative overflow-hidden bg-white rounded-[32px] border border-black/[0.06] shadow-bento p-8 sm:p-12">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-70"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,113,227,0.12) 0%, rgba(24,128,56,0.05) 55%, rgba(255,255,255,0) 75%)',
              }}
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <EditableBlock
                  block={footerEyebrow.block}
                  value={footerEyebrow.value}
                  as="p"
                  className="eyebrow-label"
                  onUpdated={refreshSite}
                />
                <EditableBlock
                  block={footerHeadline.block}
                  value={footerHeadline.value}
                  as="h2"
                  className="font-display text-2xl sm:text-4xl font-semibold text-ink leading-[1.12] tracking-[-0.03em]"
                  onUpdated={refreshSite}
                />
                <EditableBlock
                  block={footerSummary.block}
                  value={footerSummary.value}
                  as="p"
                  multiline
                  className="text-sm sm:text-base text-muted leading-relaxed"
                  onUpdated={refreshSite}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link to="/contact" className="arch-btn-primary">
                  <span>Start a Conversation</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                {activeResume ? (
                  <a href="/api/resume/download" className="arch-btn-secondary" download>
                    <Download className="w-4 h-4" />
                    <span>Resume PDF</span>
                  </a>
                ) : (
                  <Link to="/skills" className="arch-btn-secondary">
                    <Layers className="w-4 h-4" />
                    <span>Explore Stack</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Apple.in Directory Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 px-1">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <BrandEmblem />
                <div>
                  {(displayName || isEditMode) && (
                    <p className="font-display font-semibold text-base text-ink">
                      <EditableProfileField
                        field="fullName"
                        label="Personal Name"
                        value={displayName}
                        placeholder="[Add Your Name]"
                      />
                    </p>
                  )}
                  <p className="text-xs font-medium text-muted">
                    <EditableProfileField
                      field="designation"
                      label="Professional Designation"
                      value={displayDesignation}
                    />
                  </p>
                </div>
              </div>

              {profile?.availabilityStatus && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-ink shadow-sm">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      profile?.isAvailable !== false ? 'bg-emerald' : 'bg-ochre'
                    }`}
                  />
                  <span>{profile.availabilityStatus}</span>
                </div>
              )}

              {contactLocation && (
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <MapPin className="w-3.5 h-3.5 text-subtle" />
                  <span>{contactLocation}</span>
                </p>
              )}
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-ink tracking-wide">Portfolio</h3>
              <ul className="space-y-2 text-[13px]">
                {footerColPrimary.map((item) => (
                  <li key={item.id}>
                    <EditableNavItem
                      item={item}
                      className="text-muted hover:text-ink transition-colors"
                      activeClassName="!text-cobalt font-medium"
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-ink tracking-wide">Explore</h3>
              <ul className="space-y-2 text-[13px]">
                {footerColSecondary.map((item) => (
                  <li key={item.id}>
                    <EditableNavItem
                      item={item}
                      className="text-muted hover:text-ink transition-colors"
                      activeClassName="!text-cobalt font-medium"
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-xs font-semibold text-ink tracking-wide">Connect</h3>
              <div className="space-y-2.5 text-[13px]">
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 text-muted hover:text-cobalt transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{contactEmail}</span>
                  </a>
                )}

                {visibleSocials.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {visibleSocials.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-ink hover:border-cobalt hover:text-cobalt transition-colors shadow-sm"
                      >
                        <SocialIcon iconName={link.iconName || link.platform} />
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
                  >
                    <span>Send a direct enquiry</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {visibleSocials.length === 0 && isEditMode && (
                  <p className="text-xs text-cobalt">
                    Tip: Add LinkedIn &amp; GitHub URLs in Admin Settings → Social Links.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Utility & Copyright Strip */}
          <div className="pt-6 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
            <div className="flex flex-wrap items-center gap-2">
              <span>Copyright © {new Date().getFullYear()}</span>
              {displayName && <span>{displayName}.</span>}
              <EditableBlock
                block={footerCopyright.block}
                value={footerCopyright.value}
                as="span"
                onUpdated={refreshSite}
              />
            </div>

            <div className="flex items-center gap-3">
              {!isAuthenticated && (
                <Link
                  to="/admin/login"
                  className="text-xs text-subtle hover:text-ink transition-colors"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white border border-black/[0.07] rounded-full text-ink hover:border-cobalt transition-colors shadow-sm"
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
