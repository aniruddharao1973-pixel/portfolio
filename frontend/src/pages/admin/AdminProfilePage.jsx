import { useEffect, useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { profileApi, pagesApi, contentApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ArrayFieldInput } from '../../components/admin/ArrayFieldInput.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';
import { RichTextEditor } from '../../components/common/RichTextEditor.jsx';

export function AdminProfilePage() {
  const { refreshSite } = useSite();
  const toast = useToast();

  const [form, setForm] = useState({
    fullName: '',
    designation: '',
    headline: '',
    shortBio: '',
    longBio: '',
    availabilityStatus: '',
    isAvailable: true,
    location: '',
    email: '',
    specializations: [],
    highlights: [],
    profileImageId: null,
    heroImageId: null,
  });
  const [profileAsset, setProfileAsset] = useState(null);
  const [heroAsset, setHeroAsset] = useState(null);
  const [aboutBlocks, setAboutBlocks] = useState([]);
  const [pickerTarget, setPickerTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([profileApi.get(), pagesApi.getBySlug('about', true)]).then(
      ([profRes, aboutRes]) => {
        const p = profRes.data?.profile;
        if (p) {
          setForm({
            fullName: p.fullName || '',
            designation: p.designation || '',
            headline: p.headline || '',
            shortBio: p.shortBio || '',
            longBio: p.longBio || '',
            availabilityStatus: p.availabilityStatus || '',
            isAvailable: p.isAvailable ?? true,
            location: p.location || '',
            email: p.email || '',
            specializations: Array.isArray(p.specializations) ? p.specializations : [],
            highlights: Array.isArray(p.highlights) ? p.highlights : [],
            profileImageId: p.profileImageId || null,
            heroImageId: p.heroImageId || null,
          });
          setProfileAsset(p.profileImage || null);
          setHeroAsset(p.heroImage || null);
        }
        const narrative = aboutRes.data?.sections?.find((s) => s.key === 'narrative');
        setAboutBlocks(narrative?.blocks || []);
      }
    );
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await profileApi.update(form);
      await refreshSite();
      toast.success('Profile details saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const saveAboutBlock = async (block) => {
    try {
      await contentApi.updateBlock(block.id, { content: block.content, status: 'PUBLISHED' });
      toast.success(`Updated "${block.label || block.key}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to save About block');
    }
  };

  const addHighlight = () => {
    setForm((f) => ({
      ...f,
      highlights: [...f.highlights, { label: '', value: '', note: '' }],
    }));
  };

  const updateHighlight = (idx, key, val) => {
    setForm((f) => ({
      ...f,
      highlights: f.highlights.map((h, i) => (i === idx ? { ...h, [key]: val } : h)),
    }));
  };

  const removeHighlight = (idx) => {
    setForm((f) => ({
      ...f,
      highlights: f.highlights.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-10">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">IDENTITY &amp; ABOUT</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">
          Personal Information &amp; About Narrative
        </h1>
      </div>

      <form onSubmit={saveProfile} className="arch-card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              className="arch-input"
              placeholder="Your full name"
            />
          </div>
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Professional Designation</label>
            <input
              type="text"
              required
              value={form.designation}
              onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
              className="arch-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Professional Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="arch-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="arch-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Availability Status Text</label>
            <input
              type="text"
              value={form.availabilityStatus}
              onChange={(e) => setForm((f) => ({ ...f, availabilityStatus: e.target.value }))}
              className="arch-input"
            />
          </div>
          <label className="inline-flex items-center gap-2 pt-5 text-sm">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
            />
            <span>Show active green availability indicator</span>
          </label>
        </div>

        <div className="space-y-1.5">
          <label className="eyebrow-label block">Short Bio</label>
          <textarea
            rows={3}
            value={form.shortBio}
            onChange={(e) => setForm((f) => ({ ...f, shortBio: e.target.value }))}
            className="arch-input"
          />
        </div>

        <ArrayFieldInput
          label="Technical Specializations"
          values={form.specializations}
          onChange={(specializations) => setForm((f) => ({ ...f, specializations }))}
          placeholder="Add specialization..."
        />

        <div className="space-y-3 pt-2 border-t border-hairline">
          <div className="flex items-center justify-between">
            <span className="eyebrow-label">Verified Professional Highlights (Optional)</span>
            <button type="button" onClick={addHighlight} className="arch-btn-secondary text-xs py-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Highlight
            </button>
          </div>
          {form.highlights.map((hl, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={hl.label}
                onChange={(e) => updateHighlight(idx, 'label', e.target.value)}
                placeholder="Label"
                className="arch-input sm:col-span-3"
              />
              <input
                type="text"
                value={hl.value}
                onChange={(e) => updateHighlight(idx, 'value', e.target.value)}
                placeholder="Verified Fact / Metric"
                className="arch-input sm:col-span-4"
              />
              <input
                type="text"
                value={hl.note || ''}
                onChange={(e) => updateHighlight(idx, 'note', e.target.value)}
                placeholder="Context note"
                className="arch-input sm:col-span-4"
              />
              <button
                type="button"
                onClick={() => removeHighlight(idx)}
                className="p-2 text-muted hover:text-crimson sm:col-span-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-hairline">
          <div className="space-y-2">
            <span className="eyebrow-label block">Profile Image</span>
            <div className="flex items-center gap-3">
              {profileAsset?.url && (
                <img
                  src={profileAsset.url}
                  alt="Profile"
                  className="w-16 h-16 object-cover rounded-[4px] border border-hairline"
                />
              )}
              <button
                type="button"
                onClick={() => setPickerTarget('profile')}
                className="arch-btn-secondary text-xs"
              >
                {profileAsset ? 'Replace Profile Photo' : 'Select / Upload Photo'}
              </button>
              {profileAsset && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileAsset(null);
                    setForm((f) => ({ ...f, profileImageId: null }));
                  }}
                  className="text-xs text-crimson hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <span className="eyebrow-label block">Hero Visual (Optional Override for 3D Canvas)</span>
            <div className="flex items-center gap-3">
              {heroAsset?.url && (
                <img
                  src={heroAsset.url}
                  alt="Hero"
                  className="w-16 h-16 object-cover rounded-[4px] border border-hairline"
                />
              )}
              <button
                type="button"
                onClick={() => setPickerTarget('hero')}
                className="arch-btn-secondary text-xs"
              >
                {heroAsset ? 'Replace Hero Image' : 'Select / Upload Hero'}
              </button>
              {heroAsset && (
                <button
                  type="button"
                  onClick={() => {
                    setHeroAsset(null);
                    setForm((f) => ({ ...f, heroImageId: null }));
                  }}
                  className="text-xs text-crimson hover:underline"
                >
                  Use 3D Canvas
                </button>
              )}
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="arch-btn-primary">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Personal Information'}</span>
        </button>
      </form>

      {/* About Page Rich-Text Content Blocks */}
      <section className="arch-card p-6 space-y-6">
        <h2 className="font-display text-xl font-semibold text-ink pb-3 border-b border-hairline">
          About Page Narrative Blocks
        </h2>
        <div className="space-y-6">
          {aboutBlocks.map((blk) => (
            <div key={blk.id} className="space-y-2 pb-4 border-b border-hairline last:border-b-0">
              <div className="flex items-center justify-between">
                <label className="eyebrow-label">{blk.label || blk.key}</label>
                <button
                  type="button"
                  onClick={() => saveAboutBlock(blk)}
                  className="arch-btn-secondary text-xs py-1 px-3"
                >
                  <Save className="w-3.5 h-3.5" /> Save Block
                </button>
              </div>
              {blk.blockType === 'RICHTEXT' ? (
                <RichTextEditor
                  value={blk.content}
                  onChange={(val) =>
                    setAboutBlocks((prev) =>
                      prev.map((item) => (item.id === blk.id ? { ...item, content: val } : item))
                    )
                  }
                  minHeight="140px"
                />
              ) : (
                <input
                  type="text"
                  value={blk.content}
                  onChange={(e) =>
                    setAboutBlocks((prev) =>
                      prev.map((item) =>
                        item.id === blk.id ? { ...item, content: e.target.value } : item
                      )
                    )
                  }
                  className="arch-input"
                />
              )}
            </div>
          ))}
        </div>
      </section>

      <MediaPickerModal
        isOpen={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        category={pickerTarget === 'hero' ? 'GENERATED' : 'PROFILE'}
        onSelect={(asset) => {
          if (pickerTarget === 'profile') {
            setProfileAsset(asset);
            setForm((f) => ({ ...f, profileImageId: asset.id }));
          } else {
            setHeroAsset(asset);
            setForm((f) => ({ ...f, heroImageId: asset.id }));
          }
        }}
      />
    </div>
  );
}
