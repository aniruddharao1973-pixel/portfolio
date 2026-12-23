import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Mail,
  MapPin,
  ExternalLink,
  CheckCircle2,
  RotateCcw,
  Github,
  Linkedin,
  Instagram,
  Globe,
} from 'lucide-react';
import { contactApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { useToast } from '../../context/ToastContext.jsx';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import {
  PaperFoldStage,
  PaperPlaneActionButton,
  PaperPlaneInBoxFlight,
} from '../../components/ui/PaperPlaneSend.jsx';

function ContactSocialIcon({ iconName }) {
  const key = (iconName || '').toLowerCase();
  if (key.includes('github')) return <Github className="w-3.5 h-3.5" />;
  if (key.includes('linkedin')) return <Linkedin className="w-3.5 h-3.5" />;
  if (key.includes('instagram')) return <Instagram className="w-3.5 h-3.5" />;
  return <Globe className="w-3.5 h-3.5" />;
}

export function ContactPage() {
  const { profile, settings, socialLinks, isEditMode } = useSite();
  const { getBlock, updateBlockState } = usePageContent('contact');
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const eyebrow = getBlock('header', 'eyebrow', 'GET IN TOUCH');
  const heading = getBlock('header', 'heading', 'Start an Engineering Conversation');
  const subtitle = getBlock('header', 'subtitle', '');
  const formHeading = getBlock('header', 'form_heading', 'Direct Enquiry Form');
  const submitLabel = getBlock('header', 'submit_label', 'Send Enquiry');

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  // 'idle' | 'submitting' | 'folding' | 'flying' | 'sent'
  const [phase, setPhase] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSent, setLastSent] = useState({ name: '', subject: '', message: '' });
  const [flightBox, setFlightBox] = useState(null);
  const [pulseKey, setPulseKey] = useState(0);

  const cardRef = useRef(null);
  const formRef = useRef(null);
  const stageRef = useRef(null);
  const sendButtonRef = useRef(null);
  const timersRef = useRef([]);

  const email = profile?.email || settings?.contactEmail || '';
  const location = profile?.location || settings?.contactLocation || '';
  const visibleSocials = socialLinks.filter((s) => s.url && s.url.trim().length > 0);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const buttonStatus =
    phase === 'idle' ? 'idle' : phase === 'sent' ? 'sent' : 'sending';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (phase !== 'idle') return;

    clearTimers();
    setErrorMsg('');
    setPhase('submitting');

    const snapshot = {
      name: form.name.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    try {
      await contactApi.submit(form);
      setLastSent(snapshot);
      setForm({ name: '', email: '', subject: '', message: '', website: '' });

      if (prefersReducedMotion) {
        setPulseKey((k) => k + 1);
        setPhase('sent');
        toast.success('Enquiry submitted and recorded successfully.');
        return;
      }

      // 1. Fold message into origami paper airplane inside the enquiry card
      setPhase('folding');

      // 2. Measure card-local coordinates and fly strictly inside the card to the Send button
      timersRef.current.push(
        window.setTimeout(() => {
          const cardRect = cardRef.current?.getBoundingClientRect();
          const stageRect = stageRef.current?.getBoundingClientRect();
          const btnRect = sendButtonRef.current?.getBoundingClientRect();

          if (cardRect && cardRect.width > 0 && cardRect.height > 0) {
            const start = stageRect
              ? {
                  x: stageRect.left - cardRect.left + stageRect.width / 2,
                  y: stageRect.top - cardRect.top + stageRect.height * 0.44,
                }
              : {
                  x: cardRect.width / 2,
                  y: cardRect.height * 0.38,
                };

            const target = btnRect
              ? {
                  x: btnRect.left - cardRect.left + btnRect.width / 2,
                  y: btnRect.top - cardRect.top + btnRect.height / 2,
                }
              : {
                  x: cardRect.width - 104,
                  y: cardRect.height - 44,
                };

            setFlightBox({
              width: cardRect.width,
              height: cardRect.height,
              start,
              target,
            });
            setPhase('flying');
          } else {
            setPulseKey((k) => k + 1);
            setPhase('sent');
            toast.success('Enquiry submitted and recorded successfully.');
          }
        }, 600)
      );
    } catch (err) {
      setPhase('idle');
      const message = err?.message || 'Unable to send enquiry. Please try again.';
      setErrorMsg(message);
      toast.error(message);
    }
  };

  const handlePlaneLanded = () => {
    setPulseKey((k) => k + 1);
    setPhase('sent');
    toast.success('Enquiry submitted and recorded successfully.');
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && phase === 'idle') {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const handleReset = () => {
    clearTimers();
    setErrorMsg('');
    setFlightBox(null);
    setPhase('idle');
  };

  return (
    <div className="container-editorial py-16 space-y-14">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-5 space-y-6">
          <div className="bento-tile p-7 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-black/[0.06]">
              <div className="min-w-0">
                <p className="eyebrow-label">CONNECT DIRECTLY</p>
                <h2 className="font-display text-xl font-semibold text-ink mt-1 whitespace-nowrap">
                  Direct Channels
                </h2>
              </div>
              {profile?.isAvailable !== false && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald/25 text-[11px] font-semibold text-emerald shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
                  Available
                </span>
              )}
            </div>

            {profile?.availabilityStatus && (
              <p className="text-sm text-ink/85 leading-relaxed bg-[#F4F7FB] border border-slate-200/75 rounded-2xl px-4 py-3">
                {profile.availabilityStatus}
              </p>
            )}

            {email ? (
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#F4F7FB] border border-black/[0.05] text-cobalt shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="eyebrow-label">Professional Email</p>
                  <a
                    href={`mailto:${email}`}
                    className="text-sm font-medium text-ink hover:text-cobalt break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>
            ) : isEditMode ? (
              <p className="text-xs text-cobalt">
                Tip: Configure direct email in Admin Dashboard → Profile / Settings.
              </p>
            ) : null}

            {location && (
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#F4F7FB] border border-black/[0.05] text-cobalt shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="eyebrow-label">Location</p>
                  <p className="text-sm text-ink">{location}</p>
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-black/[0.06]">
              <p className="eyebrow-label">Discussion Areas</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'Full-Stack Web Apps',
                  'Data Engineering & Analytics',
                  'Enterprise CRM & Systems',
                  'Industrial AI & Vision',
                  'PostgreSQL & Azure VM',
                ].map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1 rounded-full bg-[#F4F7FB] border border-slate-200/75 text-xs font-medium text-ink/85"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {visibleSocials.length > 0 && (
              <div className="pt-4 border-t border-black/[0.06] space-y-2.5">
                <p className="eyebrow-label">Professional Profiles</p>
                <div className="flex flex-wrap gap-2">
                  {visibleSocials.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-black/[0.08] text-xs font-semibold text-ink hover:text-cobalt hover:border-cobalt/40 shadow-sm transition-colors"
                    >
                      <ContactSocialIcon iconName={link.iconName || link.platform} />
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 text-muted" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        <div className="lg:col-span-7">
          <form
            ref={(el) => {
              cardRef.current = el;
              formRef.current = el;
            }}
            onSubmit={handleSubmit}
            onKeyDown={handleKeyDown}
            className="relative arch-card overflow-hidden flex flex-col justify-between"
          >
            {/* Paper airplane flight stays strictly INSIDE this card and lands on the Send button */}
            {phase === 'flying' && flightBox && (
              <PaperPlaneInBoxFlight flightBox={flightBox} onLanded={handlePlaneLanded} />
            )}

            {/* Upper Card Content: Form -> Fold Stage -> Sent Confirmation */}
            <AnimatePresence mode="wait" initial={false}>
              {phase === 'folding' || phase === 'flying' ? (
                <motion.div
                  key="paper-fold-stage"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <PaperFoldStage
                    stageRef={stageRef}
                    phase={phase}
                    name={lastSent.name}
                    subject={lastSent.subject}
                    message={lastSent.message}
                  />
                </motion.div>
              ) : phase === 'sent' ? (
                <motion.div
                  key="sent-confirmation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-[300px] sm:min-h-[340px] px-7 sm:px-9 py-10 flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald/20 text-emerald flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <div className="space-y-2 max-w-md">
                    <p className="eyebrow-label text-emerald">ENQUIRY DELIVERED</p>
                    <h2 className="font-display text-2xl font-semibold text-ink">
                      Thank you{lastSent.name ? `, ${lastSent.name}` : ''}.
                    </h2>
                    <p className="text-sm text-muted leading-relaxed">
                      Your enquiry
                      {lastSent.subject ? ` regarding “${lastSent.subject}”` : ''} has been
                      recorded successfully. I will get back to you soon.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="enquiry-fields"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="p-7 sm:p-9 pb-6 space-y-6"
                >
                  <EditableBlock
                    block={formHeading.block}
                    value={formHeading.value}
                    as="h2"
                    className="font-display text-xl font-semibold text-ink pb-3 border-b border-black/[0.06]"
                    onUpdated={updateBlockState}
                  />

                  {errorMsg && (
                    <div
                      role="alert"
                      className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200/80 text-xs font-medium text-crimson"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="eyebrow-label block" htmlFor="contact-name">
                          Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          minLength={2}
                          disabled={phase === 'submitting'}
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          className="arch-input"
                          placeholder="Your name"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="eyebrow-label block" htmlFor="contact-email">
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          disabled={phase === 'submitting'}
                          value={form.email}
                          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                          className="arch-input"
                          placeholder="you@company.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="eyebrow-label block" htmlFor="contact-subject">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        minLength={3}
                        disabled={phase === 'submitting'}
                        value={form.subject}
                        onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                        className="arch-input"
                        placeholder="Full-Stack Role, Android App, Industrial AI Collaboration..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="eyebrow-label block" htmlFor="contact-message">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        minLength={10}
                        rows={5}
                        disabled={phase === 'submitting'}
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        className="arch-input resize-y"
                        placeholder="Share project context, timeline, or enquiry details..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Persistent Bottom Action Bar inside the box so the plane lands directly on the Send button */}
            <div className="relative z-20 px-7 sm:px-9 py-4 bg-structural/50 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
              <AnimatePresence mode="wait" initial={false}>
                {phase === 'idle' ? (
                  <motion.span
                    key="hint"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="text-xs text-subtle select-none"
                  >
                    Ctrl / ⌘ + Enter to send
                  </motion.span>
                ) : phase === 'sent' ? (
                  <motion.button
                    key="reset-btn"
                    type="button"
                    onClick={handleReset}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cobalt hover:underline focus:outline-none"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Send Another Enquiry</span>
                  </motion.button>
                ) : (
                  <motion.span
                    key="sending-status"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="text-xs font-medium text-muted"
                  >
                    {phase === 'flying'
                      ? 'Delivering enquiry...'
                      : phase === 'folding'
                        ? 'Preparing enquiry...'
                        : 'Submitting enquiry...'}
                  </motion.span>
                )}
              </AnimatePresence>

              <PaperPlaneActionButton
                buttonRef={sendButtonRef}
                status={buttonStatus}
                idleLabel={submitLabel.value || 'Send Enquiry'}
                pulseKey={pulseKey}
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
