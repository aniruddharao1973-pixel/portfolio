import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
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
      {/* ACT 1 — Full-Viewport Parallax Keynote Hero */}
      <section
        ref={heroRef}
        className="hero-ambient-glow min-h-[calc(100vh-4rem)] flex flex-col justify-between py-12 sm:py-16"
      >
        <div className="container-editorial my-auto">
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: heroY, scale: heroScale, opacity: heroOpacity }
            }
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl mx-auto text-center space-y-6"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full bg-structural border border-black/[0.06]">
                <EditableBlock
                  block={eyebrow.block}
                  value={eyebrow.value}
                  as="span"
                  className="eyebrow-label"
                  onUpdated={updateBlockState}
                />
              </span>

              {(profile?.availabilityStatus || isEditMode) && (
                <span className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-black/[0.07] rounded-full text-xs font-medium text-ink shadow-sm">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      profile?.isAvailable !== false ? 'bg-emerald' : 'bg-ochre'
                    }`}
                  />
                  <EditableProfileField
                    field="availabilityStatus"
                    label="Availability Status"
                    value={profile?.availabilityStatus || ''}
                    placeholder="[Set Availability Status]"
                  />
                </span>
              )}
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

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[72px] font-semibold text-ink leading-[1.03] tracking-[-0.045em]">
              <EditableProfileField
                field="designation"
                label="Professional Designation"
                value={profile?.designation || 'Data & Full-Stack Engineering Professional'}
              />
            </h1>

            <EditableBlock
              block={introLead.block}
              value={introLead.value}
              as="p"
              multiline
              className="text-lg sm:text-2xl text-muted leading-relaxed max-w-2xl mx-auto font-normal"
              onUpdated={updateBlockState}
            />

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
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
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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

        <div className="container-editorial flex justify-center pt-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-subtle">
            <span>Scroll to explore the architecture</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-cobalt" />
          </div>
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
