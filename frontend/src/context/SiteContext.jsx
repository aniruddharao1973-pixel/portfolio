import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { contentApi, pagesApi, profileApi } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const SiteContext = createContext(null);

const VERIFIED_DEFAULT_SOCIALS = [
  {
    id: 'default-github',
    platform: 'GitHub',
    label: 'GitHub',
    url: 'https://github.com/aniruddharao1973-pixel',
    iconName: 'github',
    order: 1,
  },
  {
    id: 'default-linkedin',
    platform: 'LinkedIn',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/aniruddh-v-a1610ni',
    iconName: 'linkedin',
    order: 2,
  },
  {
    id: 'default-instagram',
    platform: 'Instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/itsaniruddh16/',
    iconName: 'instagram',
    order: 3,
  },
];

function mergeSocialLinks(apiLinks = []) {
  const validApi = (apiLinks || []).filter((s) => s?.url && s.url.trim().length > 0);
  const existingKeys = new Set(
    validApi.map((s) => (s.iconName || s.platform || s.label || '').toLowerCase())
  );
  const merged = [...validApi];
  for (const def of VERIFIED_DEFAULT_SOCIALS) {
    if (!existingKeys.has(def.iconName)) {
      merged.push(def);
    }
  }
  return merged.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export function SiteProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [settings, setSettings] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeResume, setActiveResume] = useState(null);
  const [socialLinks, setSocialLinks] = useState([]);
  const [navigation, setNavigation] = useState({ header: [], footer: [], all: [] });
  const [globalPage, setGlobalPage] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isEditMode, setIsEditMode] = useState(false);
  const [previewDrafts, setPreviewDrafts] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsEditMode(false);
      setPreviewDrafts(false);
    }
  }, [isAuthenticated]);

  const refreshSite = useCallback(async () => {
    try {
      const [settingsRes, profileRes, navRes, globalRes] = await Promise.all([
        contentApi.getSettings(),
        profileApi.get(),
        pagesApi.getNavigation(false),
        pagesApi.getBySlug('global', isAuthenticated && (isEditMode || previewDrafts)).catch(
          () => ({ data: null })
        ),
      ]);

      setSettings(settingsRes.data || null);
      setProfile(profileRes.data?.profile || null);
      setActiveResume(profileRes.data?.activeResume || null);
      setSocialLinks(mergeSocialLinks(profileRes.data?.socialLinks || []));
      setNavigation(navRes.data || { header: [], footer: [], all: [] });
      setGlobalPage(globalRes.data || null);
    } catch (error) {
      console.error('Failed to load site context:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isEditMode, previewDrafts]);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  const toggleEditMode = useCallback(() => {
    if (!isAuthenticated) return;
    setIsEditMode((prev) => {
      const next = !prev;
      if (next) setPreviewDrafts(true);
      return next;
    });
  }, [isAuthenticated]);

  const togglePreviewDrafts = useCallback(() => {
    if (!isAuthenticated) return;
    setPreviewDrafts((prev) => !prev);
  }, [isAuthenticated]);

  const getGlobalBlock = useCallback(
    (sectionKey, blockKey, fallback = '') => {
      const section = globalPage?.sections?.find((s) => s.key === sectionKey);
      const block = section?.blocks?.find((b) => b.key === blockKey);
      if (!block) return { block: null, value: fallback };
      const value =
        previewDrafts && block.draftContent !== null && block.draftContent !== undefined
          ? block.draftContent
          : block.content;
      return { block, value: value || fallback };
    },
    [globalPage, previewDrafts]
  );

  return (
    <SiteContext.Provider
      value={{
        settings,
        profile,
        activeResume,
        socialLinks,
        navigation,
        globalPage,
        loading,
        isEditMode: isAuthenticated && isEditMode,
        previewDrafts: isAuthenticated && previewDrafts,
        setIsEditMode,
        toggleEditMode,
        togglePreviewDrafts,
        refreshSite,
        setProfile,
        setSettings,
        getGlobalBlock,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
