import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import {
  contentApi,
  pagesApi,
  socialApi,
  adminApi,
  authApi,
} from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminSettingsPage() {
  const { refreshSite } = useSite();
  const toast = useToast();

  const [tab, setTab] = useState('general');
  const [settings, setSettings] = useState({
    siteTitle: '',
    metaDescription: '',
    personalName: '',
    designation: '',
    copyrightText: '',
    footerSummary: '',
    contactEmail: '',
    contactLocation: '',
    githubUsername: '',
    sectionVisibility: {},
  });
  const [navItems, setNavItems] = useState([]);
  const [newNav, setNewNav] = useState({ location: 'HEADER', label: '', path: '' });
  const [socials, setSocials] = useState([]);
  const [newSocial, setNewSocial] = useState({ platform: '', label: '', url: '', iconName: '' });
  const [seoPages, setSeoPages] = useState([]);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const loadAll = async () => {
    const [setRes, navRes, socRes, seoRes] = await Promise.all([
      contentApi.getSettings(),
      pagesApi.getNavigation(true),
      socialApi.list(true),
      adminApi.getSeo(),
    ]);
    if (setRes.data) {
      setSettings({
        siteTitle: setRes.data.siteTitle || '',
        metaDescription: setRes.data.metaDescription || '',
        personalName: setRes.data.personalName || '',
        designation: setRes.data.designation || '',
        copyrightText: setRes.data.copyrightText || '',
        footerSummary: setRes.data.footerSummary || '',
        contactEmail: setRes.data.contactEmail || '',
        contactLocation: setRes.data.contactLocation || '',
        githubUsername: setRes.data.githubUsername || '',
        sectionVisibility: setRes.data.sectionVisibility || {},
      });
    }
    setNavItems(navRes.data?.all || []);
    setSocials(socRes.data || []);
    setSeoPages(seoRes.data?.pages || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveGeneral = async (e) => {
    e.preventDefault();
    try {
      await contentApi.updateSettings(settings);
      await refreshSite();
      toast.success('Website settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    }
  };

  const addNav = async (e) => {
    e.preventDefault();
    await pagesApi.createNav({ ...newNav, order: navItems.length + 1 });
    setNewNav({ location: 'HEADER', label: '', path: '' });
    await refreshSite();
    toast.success('Navigation item added');
    loadAll();
  };

  const addSocial = async (e) => {
    e.preventDefault();
    await socialApi.create({ ...newSocial, isVisible: true, order: socials.length + 1 });
    setNewSocial({ platform: '', label: '', url: '', iconName: '' });
    await refreshSite();
    toast.success('Social profile added');
    loadAll();
  };

  const saveSeo = async (e) => {
    e.preventDefault();
    await adminApi.updateSeo({
      siteTitle: settings.siteTitle,
      metaDescription: settings.metaDescription,
      pages: seoPages.map((p) => ({
        slug: p.slug,
        metaTitle: p.metaTitle,
        metaDescription: p.metaDescription,
      })),
    });
    toast.success('SEO metadata saved');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      toast.success('Administrator password updated');
    } catch (err) {
      toast.error(err.message || 'Password update failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">CONFIGURATION</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">
          Website, Navigation, Social &amp; SEO Settings
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'general', label: 'General & GitHub' },
          { id: 'navigation', label: 'Navigation Menus' },
          { id: 'social', label: 'Social Links' },
          { id: 'seo', label: 'SEO Metadata' },
          { id: 'security', label: 'Admin Security' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-mono rounded-[3px] border ${
              tab === t.id
                ? 'bg-obsidian text-white border-obsidian'
                : 'bg-surface text-muted border-hairline'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <form onSubmit={saveGeneral} className="arch-card p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="eyebrow-label block">Site Title</label>
              <input
                type="text"
                value={settings.siteTitle}
                onChange={(e) => setSettings((s) => ({ ...s, siteTitle: e.target.value }))}
                className="arch-input"
              />
            </div>
            <div className="space-y-1">
              <label className="eyebrow-label block">GitHub Username (Live API Integration)</label>
              <input
                type="text"
                placeholder="e.g. octocat"
                value={settings.githubUsername}
                onChange={(e) => setSettings((s) => ({ ...s, githubUsername: e.target.value }))}
                className="arch-input"
              />
            </div>
            <div className="space-y-1">
              <label className="eyebrow-label block">Personal Name</label>
              <input
                type="text"
                value={settings.personalName}
                onChange={(e) => setSettings((s) => ({ ...s, personalName: e.target.value }))}
                className="arch-input"
              />
            </div>
            <div className="space-y-1">
              <label className="eyebrow-label block">Designation</label>
              <input
                type="text"
                value={settings.designation}
                onChange={(e) => setSettings((s) => ({ ...s, designation: e.target.value }))}
                className="arch-input"
              />
            </div>
            <div className="space-y-1">
              <label className="eyebrow-label block">Contact Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))}
                className="arch-input"
              />
            </div>
            <div className="space-y-1">
              <label className="eyebrow-label block">Location</label>
              <input
                type="text"
                value={settings.contactLocation}
                onChange={(e) => setSettings((s) => ({ ...s, contactLocation: e.target.value }))}
                className="arch-input"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="eyebrow-label block">Footer Summary</label>
            <textarea
              rows={2}
              value={settings.footerSummary}
              onChange={(e) => setSettings((s) => ({ ...s, footerSummary: e.target.value }))}
              className="arch-input"
            />
          </div>

          <div className="space-y-1">
            <label className="eyebrow-label block">Copyright Text</label>
            <input
              type="text"
              value={settings.copyrightText}
              onChange={(e) => setSettings((s) => ({ ...s, copyrightText: e.target.value }))}
              className="arch-input"
            />
          </div>

          <button type="submit" className="arch-btn-primary">
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </form>
      )}

      {tab === 'navigation' && (
        <div className="space-y-6">
          <form onSubmit={addNav} className="arch-card p-6 flex flex-wrap gap-3 items-end">
            <select
              value={newNav.location}
              onChange={(e) => setNewNav((n) => ({ ...n, location: e.target.value }))}
              className="arch-input w-36"
            >
              <option value="HEADER">HEADER</option>
              <option value="FOOTER">FOOTER</option>
            </select>
            <input
              type="text"
              required
              placeholder="Label"
              value={newNav.label}
              onChange={(e) => setNewNav((n) => ({ ...n, label: e.target.value }))}
              className="arch-input flex-1 min-w-[160px]"
            />
            <input
              type="text"
              required
              placeholder="Path (e.g. /projects)"
              value={newNav.path}
              onChange={(e) => setNewNav((n) => ({ ...n, path: e.target.value }))}
              className="arch-input flex-1 min-w-[160px]"
            />
            <button type="submit" className="arch-btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Link
            </button>
          </form>

          <div className="space-y-2">
            {navItems.map((item, idx) => (
              <div key={item.id} className="arch-card p-3.5 flex flex-wrap items-center gap-3">
                <span className="px-2 py-0.5 text-[10px] font-mono bg-structural rounded">
                  {item.location}
                </span>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setNavItems((prev) =>
                      prev.map((n) => (n.id === item.id ? { ...n, label: e.target.value } : n))
                    )
                  }
                  className="arch-input w-40 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={item.path}
                  onChange={(e) =>
                    setNavItems((prev) =>
                      prev.map((n) => (n.id === item.id ? { ...n, path: e.target.value } : n))
                    )
                  }
                  className="arch-input w-44 py-1.5 text-xs font-mono"
                />
                <label className="text-xs inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={item.isVisible}
                    onChange={(e) =>
                      setNavItems((prev) =>
                        prev.map((n) =>
                          n.id === item.id ? { ...n, isVisible: e.target.checked } : n
                        )
                      )
                    }
                  />
                  Visible
                </label>
                <div className="ml-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await pagesApi.updateNav(item.id, {
                        label: item.label,
                        path: item.path,
                        isVisible: item.isVisible,
                      });
                      await refreshSite();
                      toast.success('Nav item saved');
                    }}
                    className="arch-btn-secondary text-xs py-1 px-2.5"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await pagesApi.deleteNav(item.id);
                      await refreshSite();
                      loadAll();
                    }}
                    className="p-1.5 text-crimson border border-hairline rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'social' && (
        <div className="space-y-6">
          <form onSubmit={addSocial} className="arch-card p-6 grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Platform (e.g. LinkedIn)"
              value={newSocial.platform}
              onChange={(e) => setNewSocial((s) => ({ ...s, platform: e.target.value, iconName: e.target.value.toLowerCase() }))}
              className="arch-input"
            />
            <input
              type="text"
              required
              placeholder="Display Label"
              value={newSocial.label}
              onChange={(e) => setNewSocial((s) => ({ ...s, label: e.target.value }))}
              className="arch-input"
            />
            <input
              type="url"
              required
              placeholder="https://..."
              value={newSocial.url}
              onChange={(e) => setNewSocial((s) => ({ ...s, url: e.target.value }))}
              className="arch-input"
            />
            <button type="submit" className="arch-btn-primary text-xs">
              <Plus className="w-4 h-4" /> Add Profile
            </button>
          </form>

          <div className="space-y-2.5">
            {socials.map((soc) => (
              <div key={soc.id} className="arch-card p-4 flex flex-wrap items-center gap-3">
                <span className="font-display font-semibold text-sm w-28">{soc.platform}</span>
                <input
                  type="text"
                  value={soc.url}
                  placeholder="https://..."
                  onChange={(e) =>
                    setSocials((prev) =>
                      prev.map((s) => (s.id === soc.id ? { ...s, url: e.target.value } : s))
                    )
                  }
                  className="arch-input flex-1 min-w-[200px]"
                />
                <label className="text-xs inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={soc.isVisible}
                    onChange={(e) =>
                      setSocials((prev) =>
                        prev.map((s) =>
                          s.id === soc.id ? { ...s, isVisible: e.target.checked } : s
                        )
                      )
                    }
                  />
                  Visible
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    await socialApi.update(soc.id, { url: soc.url, isVisible: soc.isVisible });
                    await refreshSite();
                    toast.success('Social link saved');
                  }}
                  className="arch-btn-secondary text-xs py-1.5 px-3"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await socialApi.remove(soc.id);
                    await refreshSite();
                    loadAll();
                  }}
                  className="p-1.5 text-crimson border border-hairline rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'seo' && (
        <form onSubmit={saveSeo} className="arch-card p-6 space-y-5">
          <div className="space-y-1">
            <label className="eyebrow-label block">Default Meta Description</label>
            <textarea
              rows={2}
              value={settings.metaDescription}
              onChange={(e) => setSettings((s) => ({ ...s, metaDescription: e.target.value }))}
              className="arch-input"
            />
          </div>

          <div className="space-y-4 pt-2 border-t border-hairline">
            <h2 className="font-display text-lg font-semibold text-ink">Per-Page SEO Metadata</h2>
            {seoPages.map((page) => (
              <div key={page.id} className="p-4 bg-canvas border border-hairline rounded-[4px] space-y-2">
                <p className="font-mono text-xs text-cobalt uppercase">/{page.slug}</p>
                <input
                  type="text"
                  value={page.metaTitle}
                  onChange={(e) =>
                    setSeoPages((prev) =>
                      prev.map((p) => (p.id === page.id ? { ...p, metaTitle: e.target.value } : p))
                    )
                  }
                  placeholder="Meta Title"
                  className="arch-input"
                />
                <input
                  type="text"
                  value={page.metaDescription}
                  onChange={(e) =>
                    setSeoPages((prev) =>
                      prev.map((p) =>
                        p.id === page.id ? { ...p, metaDescription: e.target.value } : p
                      )
                    )
                  }
                  placeholder="Meta Description"
                  className="arch-input"
                />
              </div>
            ))}
          </div>

          <button type="submit" className="arch-btn-primary">
            <Save className="w-4 h-4" /> Save SEO Metadata
          </button>
        </form>
      )}

      {tab === 'security' && (
        <form onSubmit={changePassword} className="arch-card p-6 max-w-md space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">Change Administrator Password</h2>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
            className="arch-input"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="New Password (min 10 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
            className="arch-input"
          />
          <button type="submit" className="arch-btn-primary">
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}
