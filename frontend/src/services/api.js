const API_BASE = '/api';

async function request(path, options = {}) {
  const { body, headers = {}, isFormData = false, ...rest } = options;

  const config = {
    credentials: 'include',
    headers: {
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...rest,
  };

  if (body !== undefined) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${path}`, config);
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      payload?.details?.[0]?.message ||
      payload?.error ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.details || null;
    throw error;
  }

  return payload;
}

export const authApi = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  session: () => request('/auth/session'),
  me: () => request('/auth/me'),
  changePassword: (data) => request('/auth/password', { method: 'PUT', body: data }),
};

export const profileApi = {
  get: () => request('/profile'),
  update: (data) => request('/profile', { method: 'PUT', body: data }),
};

export const pagesApi = {
  list: (preview = false) => request(`/pages${preview ? '?preview=true' : ''}`),
  getBySlug: (slug, preview = false) =>
    request(`/pages/${encodeURIComponent(slug)}${preview ? '?preview=true' : ''}`),
  updatePage: (slug, data) =>
    request(`/pages/${encodeURIComponent(slug)}`, { method: 'PUT', body: data }),
  getNavigation: (includeHidden = false) =>
    request(`/pages/navigation/all${includeHidden ? '?includeHidden=true' : ''}`),
  createNav: (data) => request('/pages/navigation', { method: 'POST', body: data }),
  updateNav: (id, data) => request(`/pages/navigation/${id}`, { method: 'PUT', body: data }),
  deleteNav: (id) => request(`/pages/navigation/${id}`, { method: 'DELETE' }),
  reorderNav: (items) =>
    request('/pages/navigation/reorder', { method: 'PATCH', body: { items } }),
};

export const contentApi = {
  getSettings: () => request('/content/settings'),
  updateSettings: (data) => request('/content/settings', { method: 'PUT', body: data }),
  getBlocks: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/content/blocks${qs ? `?${qs}` : ''}`);
  },
  createBlock: (data) => request('/content/blocks', { method: 'POST', body: data }),
  updateBlock: (id, data) => request(`/content/blocks/${id}`, { method: 'PUT', body: data }),
  publishBlock: (id, status) =>
    request(`/content/blocks/${id}/publish`, { method: 'PATCH', body: { status } }),
  reorderBlocks: (items) =>
    request('/content/blocks/reorder', { method: 'PATCH', body: { items } }),
  updateSection: (id, data) => request(`/content/sections/${id}`, { method: 'PUT', body: data }),
  reorderSections: (items) =>
    request('/content/sections/reorder', { method: 'PATCH', body: { items } }),
};

export const experienceApi = {
  list: (includeDrafts = false) =>
    request(`/experience${includeDrafts ? '?includeDrafts=true' : ''}`),
  create: (data) => request('/experience', { method: 'POST', body: data }),
  update: (id, data) => request(`/experience/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/experience/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) => request('/experience/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/experience/${id}`, { method: 'DELETE' }),
};

export const skillsApi = {
  list: (includeHidden = false) =>
    request(`/skills${includeHidden ? '?includeHidden=true' : ''}`),
  createCategory: (data) => request('/skills/categories', { method: 'POST', body: data }),
  updateCategory: (id, data) =>
    request(`/skills/categories/${id}`, { method: 'PUT', body: data }),
  deleteCategory: (id) => request(`/skills/categories/${id}`, { method: 'DELETE' }),
  reorderCategories: (items) =>
    request('/skills/categories/reorder', { method: 'PATCH', body: { items } }),
  createSkill: (data) => request('/skills', { method: 'POST', body: data }),
  updateSkill: (id, data) => request(`/skills/${id}`, { method: 'PUT', body: data }),
  deleteSkill: (id) => request(`/skills/${id}`, { method: 'DELETE' }),
  reorderSkills: (items) => request('/skills/reorder', { method: 'PATCH', body: { items } }),
};

export const educationApi = {
  list: (includeDrafts = false) =>
    request(`/education${includeDrafts ? '?includeDrafts=true' : ''}`),
  create: (data) => request('/education', { method: 'POST', body: data }),
  update: (id, data) => request(`/education/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/education/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) => request('/education/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/education/${id}`, { method: 'DELETE' }),
};

export const certificationsApi = {
  list: (includeDrafts = false) =>
    request(`/certifications${includeDrafts ? '?includeDrafts=true' : ''}`),
  create: (data) => request('/certifications', { method: 'POST', body: data }),
  update: (id, data) => request(`/certifications/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/certifications/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) =>
    request('/certifications/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/certifications/${id}`, { method: 'DELETE' }),
};

export const achievementsApi = {
  list: (includeDrafts = false) =>
    request(`/achievements${includeDrafts ? '?includeDrafts=true' : ''}`),
  create: (data) => request('/achievements', { method: 'POST', body: data }),
  update: (id, data) => request(`/achievements/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/achievements/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) =>
    request('/achievements/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/achievements/${id}`, { method: 'DELETE' }),
};

export const projectsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/projects${qs ? `?${qs}` : ''}`);
  },
  getBySlug: (slug, preview = false) =>
    request(`/projects/${encodeURIComponent(slug)}${preview ? '?preview=true' : ''}`),
  create: (data) => request('/projects', { method: 'POST', body: data }),
  update: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/projects/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) => request('/projects/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
};

export const blogApi = {
  listCategories: () => request('/blog/categories'),
  createCategory: (data) => request('/blog/categories', { method: 'POST', body: data }),
  updateCategory: (id, data) => request(`/blog/categories/${id}`, { method: 'PUT', body: data }),
  deleteCategory: (id) => request(`/blog/categories/${id}`, { method: 'DELETE' }),
  listPosts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/blog${qs ? `?${qs}` : ''}`);
  },
  getBySlug: (slug, preview = false) =>
    request(`/blog/${encodeURIComponent(slug)}${preview ? '?preview=true' : ''}`),
  createPost: (data) => request('/blog', { method: 'POST', body: data }),
  updatePost: (id, data) => request(`/blog/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/blog/${id}/status`, { method: 'PATCH', body: { status } }),
  removePost: (id) => request(`/blog/${id}`, { method: 'DELETE' }),
};

export const hobbiesApi = {
  list: (includeHidden = false) =>
    request(`/hobbies${includeHidden ? '?includeHidden=true' : ''}`),
  create: (data) => request('/hobbies', { method: 'POST', body: data }),
  update: (id, data) => request(`/hobbies/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) =>
    request(`/hobbies/${id}/status`, { method: 'PATCH', body: { status } }),
  reorder: (items) => request('/hobbies/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/hobbies/${id}`, { method: 'DELETE' }),
};

export const socialApi = {
  list: (includeHidden = false) =>
    request(`/social-links${includeHidden ? '?includeHidden=true' : ''}`),
  create: (data) => request('/social-links', { method: 'POST', body: data }),
  update: (id, data) => request(`/social-links/${id}`, { method: 'PUT', body: data }),
  reorder: (items) => request('/social-links/reorder', { method: 'PATCH', body: { items } }),
  remove: (id) => request(`/social-links/${id}`, { method: 'DELETE' }),
};

export const mediaApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/media${qs ? `?${qs}` : ''}`);
  },
  upload: (file, { category = 'GENERAL', altText = '', caption = '' } = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('altText', altText);
    formData.append('caption', caption);
    return request('/media/upload', { method: 'POST', body: formData, isFormData: true });
  },
  update: (id, { file = null, category, altText, caption } = {}) => {
    const formData = new FormData();
    if (file) formData.append('file', file);
    if (category !== undefined) formData.append('category', category);
    if (altText !== undefined) formData.append('altText', altText);
    if (caption !== undefined) formData.append('caption', caption);
    return request(`/media/${id}`, { method: 'PUT', body: formData, isFormData: true });
  },
  remove: (id) => request(`/media/${id}`, { method: 'DELETE' }),
};

export const resumeApi = {
  getActive: () => request('/resume/active'),
  list: () => request('/resume'),
  upload: (file, { title = '', isActive = true } = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    formData.append('isActive', String(isActive));
    return request('/resume/upload', { method: 'POST', body: formData, isFormData: true });
  },
  activate: (id) => request(`/resume/${id}/activate`, { method: 'PATCH' }),
  remove: (id) => request(`/resume/${id}`, { method: 'DELETE' }),
};

export const contactApi = {
  submit: (data) => request('/contact', { method: 'POST', body: data }),
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/contact${qs ? `?${qs}` : ''}`);
  },
  updateStatus: (id, status) =>
    request(`/contact/${id}`, { method: 'PATCH', body: { status } }),
  remove: (id) => request(`/contact/${id}`, { method: 'DELETE' }),
};

export const githubApi = {
  getActivity: () => request('/github'),
  refresh: () => request('/github/refresh', { method: 'POST' }),
};

export const adminApi = {
  getOverview: () => request('/admin/overview'),
  getRevisions: (page = 1, limit = 25) =>
    request(`/admin/revisions?page=${page}&limit=${limit}`),
  getSeo: () => request('/admin/seo'),
  updateSeo: (data) => request('/admin/seo', { method: 'PUT', body: data }),
};
