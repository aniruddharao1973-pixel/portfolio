# Portfolio CMS REST API Reference

Base URL: `/api` (Proxied in development via Vite to `http://localhost:5000/api`)

Authentication uses an HTTP-only signed JWT cookie (`portfolio_admin_token`). Public endpoints return only published/visible records; admin mutations require a valid session cookie.

---

## Endpoints by Module

| Group | Method & Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Verify server status and PostgreSQL connectivity |
| **Auth** | `POST /api/auth/login` | Public (Rate Limited) | Authenticate admin and set HTTP-only JWT cookie |
| | `POST /api/auth/logout` | Public | Clear session cookie |
| | `GET /api/auth/me` | Admin | Return current authenticated admin user |
| | `PUT /api/auth/password` | Admin | Update administrator password |
| **Profile** | `GET /api/profile` | Public | Fetch personal information, active resume, visible social links, site settings summary |
| | `PUT /api/profile` | Admin | Update personal information fields, specializations, verified highlights, profile/hero media |
| **Pages & Nav** | `GET /api/pages` | Public / Preview | List pages |
| | `GET /api/pages/:slug` | Public / Preview | Fetch page sections and content blocks (`?preview=true` returns drafts for admin) |
| | `PUT /api/pages/:slug` | Admin | Update page title / SEO metadata |
| | `GET /api/pages/navigation/all` | Public / Admin | List header and footer navigation items |
| | `POST /api/pages/navigation` | Admin | Create navigation item |
| | `PUT /api/pages/navigation/:id` | Admin | Update navigation label/path/visibility |
| | `DELETE /api/pages/navigation/:id` | Admin | Delete navigation item |
| | `PATCH /api/pages/navigation/reorder` | Admin | Reorder navigation items |
| **Content** | `GET /api/content/settings` | Public | Get `SiteSettings` |
| | `PUT /api/content/settings` | Admin | Update `SiteSettings` |
| | `GET /api/content/blocks` | Public / Preview | Filter content blocks |
| | `POST /api/content/blocks` | Admin | Create content block |
| | `PUT /api/content/blocks/:id` | Admin | Inline save or draft save (`saveAsDraft: true`) with revision log |
| | `PATCH /api/content/blocks/:id/publish` | Admin | Publish/unpublish block |
| | `PATCH /api/content/blocks/reorder` | Admin | Reorder blocks |
| **Experience** | `GET /api/experience` | Public / Drafts | List experience timeline |
| | `POST /api/experience` | Admin | Create role |
| | `PUT /api/experience/:id` | Admin | Update role |
| | `PATCH /api/experience/:id/status` | Admin | Toggle `DRAFT` / `PUBLISHED` |
| | `PATCH /api/experience/reorder` | Admin | Reorder timeline |
| | `DELETE /api/experience/:id` | Admin | Soft delete |
| **Skills** | `GET /api/skills` | Public / Hidden | List categorized technical skills |
| | `POST/PUT/DELETE /api/skills/categories...` | Admin | Manage skill categories |
| | `POST/PUT/DELETE/PATCH /api/skills...` | Admin | Manage & reorder skills |
| **Education** | `GET/POST/PUT/PATCH/DELETE /api/education...` | Public Read / Admin Write | Academic records |
| **Certifications** | `GET/POST/PUT/PATCH/DELETE /api/certifications...` | Public Read / Admin Write | Credentials & certificates |
| **Achievements** | `GET/POST/PUT/PATCH/DELETE /api/achievements...` | Public Read / Admin Write | Verified milestones |
| **Projects** | `GET /api/projects` | Public / Drafts | List projects (starts `[]`) |
| | `GET /api/projects/:slug` | Public / Preview | Project detail + embedded demo config |
| | `POST/PUT/PATCH/DELETE /api/projects...` | Admin | Create, edit, publish, reorder, delete projects |
| **Blog** | `GET /api/blog` | Public / Drafts | Paginated posts (`?page=&limit=&category=&search=&tag=`) |
| | `GET /api/blog/categories` | Public | List blog categories |
| | `GET /api/blog/:slug` | Public / Preview | Read article |
| | `POST/PUT/PATCH/DELETE /api/blog...` | Admin | Manage articles & categories |
| **Hobbies** | `GET/POST/PUT/PATCH/DELETE /api/hobbies...` | Public Read / Admin Write | Personal interests (starts `[]`) |
| **Social Links** | `GET/POST/PUT/PATCH/DELETE /api/social-links...` | Public Read / Admin Write | Social profiles |
| **Media** | `GET /api/media` | Admin | List media assets with usage counts |
| | `POST /api/media/upload` | Admin | Upload image/PDF (`multipart/form-data`) |
| | `PUT /api/media/:id` | Admin | Update alt/caption or replace file |
| | `DELETE /api/media/:id` | Admin | Delete file from storage and DB |
| **Resume** | `GET /api/resume/active` | Public | Active resume metadata |
| | `GET /api/resume/download` | Public | Stream active PDF and increment download counter |
| | `GET/POST/PATCH/DELETE /api/resume...` | Admin | Manage resume PDFs |
| **Contact** | `POST /api/contact` | Public (Rate Limited) | Submit contact enquiry (with honeypot spam check) |
| | `GET/PATCH/DELETE /api/contact...` | Admin | Search, filter, mark Read/Archived, delete enquiries |
| **GitHub** | `GET /api/github` | Public | Live GitHub profile, repos, language distribution, events |
| | `POST /api/github/refresh` | Admin | Bust cache and refresh GitHub telemetry |
| **Admin** | `GET /api/admin/overview` | Admin | Real PostgreSQL counts + recent revisions |
| | `GET /api/admin/revisions` | Admin | Paginated content revision log |
| | `GET/PUT /api/admin/seo` | Admin | Global and per-page SEO configuration |
| **SEO** | `GET /sitemap.xml` | Public | Dynamic XML sitemap |
| | `GET /robots.txt` | Public | Dynamic crawler directives |
