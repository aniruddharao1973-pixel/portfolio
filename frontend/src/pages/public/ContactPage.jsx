import { useState } from 'react';
import { Mail, MapPin, ExternalLink, CheckCircle2 } from 'lucide-react';
import { contactApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { useToast } from '../../context/ToastContext.jsx';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { StatefulButton } from '../../components/ui/StatefulButton.jsx';

export function ContactPage() {
  const { profile, settings, socialLinks } = useSite();
  const { getBlock, updateBlockState } = usePageContent('contact');
  const toast = useToast();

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
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [buttonStatus, setButtonStatus] = useState('idle');

  const email = profile?.email || settings?.contactEmail || '';
  const location = profile?.location || settings?.contactLocation || '';
  const visibleSocials = socialLinks.filter((s) => s.url && s.url.trim().length > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setButtonStatus('loading');
    try {
      await contactApi.submit(form);
      setSent(true);
      setButtonStatus('success');
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
      toast.success('Enquiry submitted and recorded successfully.');
      setTimeout(() => setButtonStatus('idle'), 3500);
    } catch (err) {
      setButtonStatus('idle');
      toast.error(err.message || 'Unable to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-editorial py-16 space-y-14">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-5 space-y-6">
          <div className="bento-tile p-7 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-semibold text-ink pb-3 border-b border-black/[0.06]">
              Direct Channels
            </h2>

            {email ? (
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white border border-black/[0.05] text-cobalt">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="eyebrow-label">Professional Email</p>
                  <a href={`mailto:${email}`} className="text-sm font-medium text-ink hover:text-cobalt">
                    {email}
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">
                Configure direct email in Admin Dashboard → Profile / Settings.
              </p>
            )}

            {location && (
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white border border-black/[0.05] text-cobalt">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="eyebrow-label">Location</p>
                  <p className="text-sm text-ink">{location}</p>
                </div>
              </div>
            )}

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
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-ink hover:text-cobalt"
                    >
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
          <div className="arch-card p-7 sm:p-9 space-y-6">
            <EditableBlock
              block={formHeading.block}
              value={formHeading.value}
              as="h2"
              className="font-display text-xl font-semibold text-ink pb-3 border-b border-black/[0.06]"
              onUpdated={updateBlockState}
            />

            {sent && (
              <div className="p-4 bg-emerald-50 border border-emerald/25 rounded-[16px] flex items-center gap-3 text-sm text-ink">
                <CheckCircle2 className="w-5 h-5 text-emerald shrink-0" />
                <span>Thank you — your message has been stored and will be reviewed shortly.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  className="arch-input"
                  placeholder="Collaboration, Data Engineering, Full-Stack Role..."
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
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  className="arch-input resize-y"
                  placeholder="Share project context, timeline, or enquiry details..."
                />
              </div>

              <StatefulButton
                status={buttonStatus}
                idleLabel={submitLabel.value || 'Send Enquiry'}
                loadingLabel="Sending..."
                successLabel="Enquiry Sent"
                disabled={submitting}
              />
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
