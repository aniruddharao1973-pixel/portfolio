import { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { EditableProfileField } from '../../components/cms/EditableProfileField.jsx';
import { TracingBeam } from '../../components/ui/TracingBeam.jsx';

export function AboutPage() {
  const { profile, isEditMode } = useSite();
  const { getBlock, updateBlockState, loading } = usePageContent('about');
  const [isShielded, setIsShielded] = useState(false);
  const shieldTimerRef = useRef(null);

  const eyebrow = getBlock('header', 'eyebrow', 'PROFILE & PHILOSOPHY');
  const heading = getBlock('header', 'heading', 'About Me');
  const subtitle = getBlock('header', 'subtitle', '');

  const bioHeading = getBlock('narrative', 'biography_heading', 'Professional Biography');
  const bioBody = getBlock('narrative', 'biography_body', '');
  const journeyHeading = getBlock('narrative', 'journey_heading', 'Technical Background & Career Journey');
  const journeyBody = getBlock('narrative', 'journey_body', '');
  const philHeading = getBlock('narrative', 'philosophy_heading', 'Engineering Philosophy & Problem-Solving Approach');
  const philBody = getBlock('narrative', 'philosophy_body', '');
  const aspHeading = getBlock('narrative', 'aspirations_heading', 'Engineering Interests & Career Aspirations');
  const aspBody = getBlock('narrative', 'aspirations_body', '');

  const specializations = Array.isArray(profile?.specializations) ? profile.specializations : [];
  const portraitUrl = profile?.profileImage?.url || '/images/aniruddha-portrait.jpg';

  useEffect(() => {
    if (isEditMode) {
      setIsShielded(false);
      return undefined;
    }

    const triggerTemporaryShield = () => {
      setIsShielded(true);
      if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current);
      shieldTimerRef.current = window.setTimeout(() => {
        if (!document.hidden && document.hasFocus()) {
          setIsShielded(false);
        }
      }, 1800);
    };

    const handleKeyDown = (e) => {
      const key = (e.key || '').toLowerCase();
      const isModifier = e.ctrlKey || e.metaKey;
      const isPrintScreen = e.key === 'PrintScreen' || e.keyCode === 44;
      const isMacScreenshot = e.metaKey && e.shiftKey && ['3', '4', '5'].includes(key);
      const isBlockedShortcut =
        isPrintScreen ||
        isMacScreenshot ||
        (isModifier && ['s', 'p', 'c', 'u'].includes(key)) ||
        (e.ctrlKey && e.shiftKey && ['s', 'i'].includes(key));

      if (isBlockedShortcut) {
        e.preventDefault();
        e.stopPropagation();
        triggerTemporaryShield();
        if (isPrintScreen && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
      }
    };

    const handleVisibility = () => {
      setIsShielded(document.hidden);
    };

    const handleBlur = () => {
      setIsShielded(true);
    };

    const handleFocus = () => {
      if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current);
      setIsShielded(false);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyDown, true);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyDown, true);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isEditMode]);

  const blockAction = (e) => {
    if (!isEditMode) {
      e.preventDefault();
    }
  };

  if (loading) {
    return (
      <div className="container-editorial py-20">
        <p className="text-sm text-muted">Loading profile...</p>
      </div>
    );
  }

  return (
    <div
      onContextMenu={blockAction}
      onCopy={blockAction}
      onCut={blockAction}
      onDragStart={blockAction}
      className={`about-protected-section relative container-editorial py-16 space-y-14 ${
        !isEditMode ? 'select-none' : ''
      }`}
    >
      {/* Privacy Veil triggered on tab switch / blur / screenshot shortcuts */}
      {isShielded && !isEditMode && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-50 bg-white/85 backdrop-blur-2xl flex items-center justify-center p-6"
        >
          <div className="max-w-sm w-full rounded-[28px] bg-white border border-black/[0.08] shadow-2xl p-7 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cobalt/10 text-cobalt flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Content Protected
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              Copying, printing, and screen capture are restricted on the About section. Return to
              this tab to continue viewing.
            </p>
          </div>
        </div>
      )}

      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-all duration-150 ${
          isShielded && !isEditMode ? 'blur-2xl opacity-10 pointer-events-none' : ''
        }`}
      >
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
          {/* Mobile-only HD Profile Portrait (copy, drag & long-press protected) */}
          <div className="md:hidden bento-tile p-3 overflow-hidden protected-media">
            <div
              onContextMenu={blockAction}
              onDragStart={blockAction}
              className="relative aspect-[4/5] rounded-[22px] overflow-hidden bg-slate-100 protected-media"
            >
              <img
                src={portraitUrl}
                alt={profile?.fullName || 'Aniruddha Rao'}
                loading="eager"
                decoding="async"
                draggable={false}
                onContextMenu={blockAction}
                onDragStart={blockAction}
                className="w-full h-full object-cover object-[50%_18%] pointer-events-none select-none"
              />
              {/* Transparent protective shield preventing long-press save / right-click / drag */}
              <div
                aria-hidden="true"
                onContextMenu={blockAction}
                onDragStart={blockAction}
                className="absolute inset-0 z-10 bg-transparent"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 text-white">
                <p className="font-display font-semibold text-base leading-tight">
                  {profile?.fullName || 'Aniruddha Rao'}
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  {profile?.designation || 'Full-Stack & Data Engineer'}
                </p>
              </div>
            </div>
          </div>

          <div className="bento-tile p-7 space-y-5">
            <p className="eyebrow-label">Identity &amp; Focus</p>
            {(profile?.fullName || isEditMode) && (
              <div>
                <p className="text-xs text-subtle">Name</p>
                <p className="font-display font-semibold text-lg text-ink">
                  <EditableProfileField
                    field="fullName"
                    label="Personal Name"
                    value={profile?.fullName || ''}
                    placeholder="[Add Personal Name]"
                  />
                </p>
              </div>
            )}

            <div>
              <p className="text-xs text-subtle">Designation</p>
              <p className="text-sm font-medium text-ink mt-0.5">
                <EditableProfileField
                  field="designation"
                  label="Designation"
                  value={profile?.designation || ''}
                />
              </p>
            </div>

            {(profile?.location || isEditMode) && (
              <div>
                <p className="text-xs text-subtle">Location</p>
                <p className="text-sm text-ink mt-0.5">
                  <EditableProfileField
                    field="location"
                    label="Location"
                    value={profile?.location || ''}
                    placeholder="[Add Location]"
                  />
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-black/[0.07] space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Specializations
              </p>
              <div className="flex flex-wrap gap-1.5">
                {specializations.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 bg-white border border-black/[0.05] rounded-full text-xs font-medium text-ink shadow-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-8">
          <TracingBeam className="space-y-6">
            {[
              { heading: bioHeading, body: bioBody },
              { heading: journeyHeading, body: journeyBody },
              { heading: philHeading, body: philBody },
              { heading: aspHeading, body: aspBody },
            ].map((section, idx) => (
              <article key={idx} className="arch-card p-7 sm:p-9 space-y-4 mb-6 last:mb-0">
                <EditableBlock
                  block={section.heading.block}
                  value={section.heading.value}
                  as="h2"
                  className="font-display text-xl sm:text-2xl font-semibold text-ink pb-3 border-b border-black/[0.06]"
                  onUpdated={updateBlockState}
                />
                <EditableBlock
                  block={section.body.block}
                  value={section.body.value}
                  richText
                  onUpdated={updateBlockState}
                />
              </article>
            ))}
          </TracingBeam>
        </div>
      </div>
    </div>
  );
}
