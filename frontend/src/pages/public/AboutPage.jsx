import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { EditableImage } from '../../components/cms/EditableImage.jsx';
import { EditableProfileField } from '../../components/cms/EditableProfileField.jsx';
import { TracingBeam } from '../../components/ui/TracingBeam.jsx';
import { profileApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export function AboutPage() {
  const { profile, setProfile, isEditMode } = useSite();
  const { getBlock, updateBlockState, loading } = usePageContent('about');
  const toast = useToast();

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
  const portraitUrl = profile?.profileImage?.url || '/images/profile.jpg';

  const handleProfileImage = async (asset) => {
    try {
      const res = await profileApi.update({ profileImageId: asset.id });
      setProfile(res.data);
      toast.success('Profile image updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile image');
    }
  };

  const handleClearProfileImage = async () => {
    try {
      const res = await profileApi.update({ profileImageId: null });
      setProfile(res.data);
      toast.info('Profile image removed');
    } catch (err) {
      toast.error(err.message || 'Failed to remove profile image');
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
    <div className="container-editorial py-16 space-y-14">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
          <div className="bento-tile p-3 overflow-hidden">
            {isEditMode ? (
              <div className="aspect-[4/5]">
                <EditableImage
                  asset={profile?.profileImage || { url: portraitUrl, altText: profile?.fullName || 'Aniruddha Rao' }}
                  category="PROFILE"
                  label="Profile Photo"
                  className="w-full h-full"
                  imgClassName="w-full h-full object-cover object-[50%_18%] rounded-[22px]"
                  onSelectAsset={handleProfileImage}
                  onClearAsset={profile?.profileImage ? handleClearProfileImage : null}
                />
              </div>
            ) : (
              <div className="relative aspect-[4/5] rounded-[22px] overflow-hidden bg-slate-100 group">
                <img
                  src={portraitUrl}
                  alt={profile?.fullName || 'Aniruddha Rao'}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_18%] group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="font-display font-semibold text-base leading-tight">
                    {profile?.fullName || 'Aniruddha Rao'}
                  </p>
                  <p className="text-xs text-white/80 mt-0.5">
                    {profile?.designation || 'Full-Stack & Data Engineer'}
                  </p>
                </div>
              </div>
            )}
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
