import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { EditableProfileField } from '../../components/cms/EditableProfileField.jsx';
import { ScrollArchitectureShowcase } from '../../components/visuals/ScrollArchitectureShowcase.jsx';
import { ScrollRevealStatement } from '../../components/home/ScrollRevealStatement.jsx';
import { StickyCapabilitiesShowcase } from '../../components/home/StickyCapabilitiesShowcase.jsx';
import { AppleFeatureCarousel } from '../../components/home/AppleFeatureCarousel.jsx';
import { FlipWords } from '../../components/ui/FlipWords.jsx';
import { DotGridBackground } from '../../components/ui/DotGridBackground.jsx';
import { profileApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export function HomePage() {
  const { profile, activeResume, socialLinks, setProfile, isEditMode } = useSite();
  const { getBlock, updateBlockState } = usePageContent('home');
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroY = useTransform(heroScroll, [0, 1], [0, 90]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);

  const eyebrow = getBlock('hero', 'eyebrow', 'PORTFOLIO // ENGINEERING SYSTEMS');
  const introLead = getBlock('hero', 'intro_lead', '');
  const primaryCta = getBlock('hero', 'primary_cta', 'View Projects');
  const secondaryCta = getBlock('hero', 'secondary_cta', 'Contact Me');
  const resumeCta = getBlock('hero', 'resume_cta', 'Download Resume');
  const heroCaption = getBlock(
    'hero',
    'hero_visual_caption',
    'Interactive System Topology & Architecture Viewport'
  );

  const specEyebrow = getBlock('specializations', 'section_eyebrow', 'CAPABILITIES');
  const specHeading = getBlock('specializations', 'section_heading', 'Engineering Specializations');
  const specDesc = getBlock('specializations', 'section_description', '');

  const hlEyebrow = getBlock('highlights', 'section_eyebrow', 'OVERVIEW');
  const hlHeading = getBlock('highlights', 'section_heading', 'Architecture Across the Stack');
  const hlEmpty = getBlock('highlights', 'empty_highlights_note', '');

  const specializations = Array.isArray(profile?.specializations) ? profile.specializations : [];
  const highlights = Array.isArray(profile?.highlights) ? profile.highlights : [];
  const visibleSocials = socialLinks.filter((s) => s.url && s.url.trim().length > 0);
  const avatarUrl = profile?.profileImage?.url || '/images/profile.jpg';

  const handleSelectHeroImage = async (asset) => {
    try {
      const res = await profileApi.update({ heroImageId: asset.id });
      setProfile(res.data);
      toast.success('Hero visual updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update hero visual');
    }
  };

  const handleClearHeroImage = async () => {
    try {
      const res = await profileApi.update({ heroImageId: null });
      setProfile(res.data);
      toast.info('Reverted hero viewport to interactive 3D architecture');
    } catch (err) {
      toast.error(err.message || 'Failed to clear hero visual');
    }
  };

  return (
    <div className="bg-white">
      {/* ACT 1 — Focused Above-the-Fold Keynote Hero (Peeks into Console Below) */}
      <section
        ref={heroRef}
        className="relative hero-ambient-glow pt-12 sm:pt-16 pb-6 sm:pb-10"
      >
        <DotGridBackground className="opacity-85" />
        <div className="container-editorial relative z-10">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: heroY, scale: heroScale, opacity: heroOpacity }
            }
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl mx-auto text-center space-y-5"
          >
            {/* Single Clean Status Pill (eyebrow stays editable in Edit Mode) */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {(profile?.availabilityStatus || isEditMode) && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/90 backdrop-blur-md border border-black/[0.08] rounded-full text-xs font-medium text-ink shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                  <span className="relative flex h-2 w-2">
                    {profile?.isAvailable !== false && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-60" />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${profile?.isAvailable !== false ? 'bg-emerald' : 'bg-ochre'
                        }`}
                    />
                  </span>
                  <EditableProfileField
                    field="availabilityStatus"
                    label="Availability Status"
                    value={profile?.availabilityStatus || ''}
                    placeholder="[Set Availability Status]"
                  />
                </span>
              )}

              {isEditMode && (
                <span className="px-3.5 py-1 rounded-full bg-structural border border-black/[0.06]">
                  <EditableBlock
                    block={eyebrow.block}
                    value={eyebrow.value}
                    as="span"
                    className="eyebrow-label"
                    onUpdated={updateBlockState}
                  />
                </span>
              )}
            </div>

            {/* Clean Circular HD Profile Avatar */}
            <div className="flex justify-center pt-1">
              <div className="relative inline-block">
                <div
                  aria-hidden="true"
                  className="absolute -inset-1 rounded-full bg-gradient-to-tr from-cobalt/35 via-indigo-400/25 to-emerald/35 blur-md opacity-80"
                />
                <img
                  src={avatarUrl}
                  alt={profile?.fullName || 'Aniruddha Rao'}
                  loading="eager"
                  decoding="async"
                  className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover object-[50%_18%] ring-4 ring-white shadow-[0_12px_30px_-8px_rgba(15,23,42,0.22)]"
                />
                {profile?.isAvailable !== false && (
                  <span
                    title="Available for opportunities"
                    className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald ring-2 ring-white shadow-sm"
                  />
                )}
              </div>
            </div>

            {(profile?.fullName || isEditMode) && (
              <p className="font-display text-lg sm:text-xl font-semibold text-cobalt">
                <EditableProfileField
                  field="fullName"
                  label="Personal Name"
                  value={profile?.fullName || ''}
                  placeholder="[Add Personal Name]"
                />
              </p>
            )}

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[68px] font-semibold text-ink leading-[1.14] tracking-[-0.035em] pb-2">
              <EditableProfileField
                field="designation"
                label="Professional Designation"
                value={profile?.designation || 'Full-Stack & Data Engineer'}
              />
            </h1>

            <EditableBlock
              block={introLead.block}
              value={introLead.value}
              as="p"
              multiline
              className="text-base sm:text-xl text-muted leading-relaxed max-w-2xl mx-auto font-normal"
              onUpdated={updateBlockState}
            />

            {specializations.length > 0 && (
              <div className="text-sm sm:text-base text-muted flex flex-wrap items-center justify-center gap-1.5">
                <span>Focused on</span>
                <FlipWords words={specializations} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/projects" className="arch-btn-primary px-7 py-3">
                <EditableBlock
                  block={primaryCta.block}
                  value={primaryCta.value}
                  as="span"
                  onUpdated={updateBlockState}
                />
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link to="/contact" className="arch-btn-secondary px-7 py-3">
                <Mail className="w-4 h-4" />
                <EditableBlock
                  block={secondaryCta.block}
                  value={secondaryCta.value}
                  as="span"
                  onUpdated={updateBlockState}
                />
              </Link>

              {activeResume && (
                <a href="/api/resume/download" className="arch-btn-secondary px-7 py-3" download>
                  <Download className="w-4 h-4" />
                  <EditableBlock
                    block={resumeCta.block}
                    value={resumeCta.value}
                    as="span"
                    onUpdated={updateBlockState}
                  />
                </a>
              )}
            </div>

            {visibleSocials.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {visibleSocials.map((link) => {
                  const iconKey = (link.iconName || link.platform || '').toLowerCase();
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-structural/80 hover:bg-structural text-xs font-medium text-muted hover:text-cobalt transition-colors"
                    >
                      {iconKey.includes('github') ? (
                        <Github className="w-3.5 h-3.5" />
                      ) : iconKey.includes('linkedin') ? (
                        <Linkedin className="w-3.5 h-3.5" />
                      ) : null}
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ACT 2 — Full-Bleed Scroll-Driven 3D Exploded Architecture Monolith */}
      <ScrollArchitectureShowcase
        heroImage={profile?.heroImage}
        onSelectHeroImage={handleSelectHeroImage}
        onClearHeroImage={profile?.heroImage ? handleClearHeroImage : null}
        captionBlock={heroCaption}
        onCaptionUpdated={updateBlockState}
      />

      {/* ACT 3 — Scroll-Illuminated Kinetic Engineering Statement */}
      <ScrollRevealStatement statement={profile?.shortBio} />

      {/* ACT 4 — Sticky Split-Screen Capabilities Showcase */}
      <StickyCapabilitiesShowcase
        specializations={specializations}
        eyebrowBlock={specEyebrow}
        headingBlock={specHeading}
        descBlock={specDesc}
        onBlockUpdated={updateBlockState}
      />

      {/* ACT 5 — Verified Highlights (Only if configured or in Edit Mode) */}
      {(highlights.length > 0 || isEditMode) && (
        <section className="py-24 bg-white border-b border-black/[0.05]">
          <div className="container-editorial space-y-10">
            <div className="space-y-2 max-w-2xl">
              <EditableBlock
                block={hlEyebrow.block}
                value={hlEyebrow.value}
                as="p"
                className="eyebrow-label"
                onUpdated={updateBlockState}
              />
              <EditableBlock
                block={hlHeading.block}
                value={hlHeading.value}
                as="h2"
                className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.03em]"
                onUpdated={updateBlockState}
              />
            </div>

            {highlights.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {highlights.map((item, idx) => (
                  <div key={idx} className="bento-tile p-7 space-y-2">
                    <p className="eyebrow-label">{item.label}</p>
                    <p className="font-display text-3xl font-semibold text-ink tracking-tight">
                      {item.value}
                    </p>
                    {item.note && <p className="text-sm text-muted">{item.note}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bento-tile p-7 border-dashed">
                <EditableBlock
                  block={hlEmpty.block}
                  value={hlEmpty.value}
                  as="p"
                  multiline
                  className="text-sm text-muted"
                  onUpdated={updateBlockState}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ACT 6 — Apple "Get to Know" Horizontal Showcase Carousel */}
      <AppleFeatureCarousel />
    </div>
  );
}
