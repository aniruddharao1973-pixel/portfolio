# Aniruddha Rao — Full-Stack & Data Engineer Portfolio CMS

A database-driven, full-stack personal portfolio and CMS built for a **Full-Stack & Data Engineer**, featuring a **React 18 + Vite + Tailwind CSS** frontend, interactive architecture & live stack showcases, a **website-wide inline visual editor (`EDIT WEBSITE`)**, a redesigned **Portfolio CMS Studio (`/admin`)**, and a **Node.js + Express + Prisma + PostgreSQL** backend — deployable as a single-project **Vercel Services** app or on an **Azure VM**.

---

## Application Preview

### Home & Architecture Showcase
![Home Page](docs/screenshots/home.png)

### Engineering Projects & Case Studies
![Projects Page](docs/screenshots/projects.png)

### Technologies & Engineering Stack
![Skills Page](docs/screenshots/skills.png)

### Contact & Direct Enquiry Form
![Contact Page](docs/screenshots/contact.png)

### Portfolio CMS Studio (Admin Login)
![Admin CMS Login](docs/screenshots/admin-login.png)

---

## Key Features

- **Zero Hardcoded Public Copy:** Headings, descriptions, navigation labels, footer copy, empty states, and profile metadata are stored in PostgreSQL (`SitePage`, `ContentSection`, `ContentBlock`, `NavigationItem`, `PersonalInformation`) and editable inline.
- **Interactive Home Experience:** Full-width desktop layout with custom **AR** branding, animated 3-circle gooey page loader, and an interactive **Architecture Console / System Map / Live Stack Explorer**.
- **Website-Wide Visual Editor:** Sign in at `/admin/login`, then click **EDIT WEBSITE** in the top admin bar to click any heading, paragraph, rich-text block, navigation label, or image directly on the public site and save or draft changes immediately.
- **Redesigned Admin CMS Studio (`/admin`):** Manage Personal Info, About Narrative, Experience, Technical Skills (interactive project-linked skill matrix), Projects & Case Studies, Education, Certifications, Achievements, Technical Blog / Insights, Hobbies, Contact Enquiries, Media Library, Resume PDFs, Navigation, Social Links (GitHub, LinkedIn, Instagram), and SEO Metadata.
- **Security & Content Protection:** HTTP-only JWT admin sessions, Zod schema validation, `xss` HTML sanitization, Helmet security headers, rate limiting, and copy/drag/print deterrent protection on the About page and portrait.
- **Flexible Deployment:** Configured for single-project **Vercel Services** (`vercel.json` routing `/api/*`, `/sitemap.xml`, and `/robots.txt` to Express and all other routes to the Vite SPA) as well as **Microsoft Azure VM + PM2 + Nginx**.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Framer Motion, React Router 6, Recharts, Three.js / React Three Fiber, Lucide React |
| **Backend** | Node.js, Express 4, Prisma ORM 6, PostgreSQL 16+, Zod, `xss`, Helmet, JWT (`bcryptjs`, `cookie-parser`), Multer |
| **Deployment** | Vercel Services (`vercel.json`) or Azure VM + PM2 (`ecosystem.config.cjs`) + Nginx (`deploy/nginx.conf`) |

---

## Architecture Overview

```text
portfolio/
├── frontend/               # React 18 + Vite + Tailwind CSS + Framer Motion + Recharts + R3F
├── backend/                # Node.js + Express REST API + Prisma ORM
│   ├── prisma/             # schema.prisma, migrations/, seed.js
│   └── src/vercelEntry.js  # Serverless entrypoint for Vercel Services
├── uploads/                # Local media & PDF storage
├── deploy/                 # Nginx reverse-proxy config for Azure VM
├── docs/                   # DESIGN_SYSTEM.md, API.md, and screenshots/
├── vercel.json             # Single-project Vercel Services config (frontend + backend)
├── ecosystem.config.cjs    # PM2 process configuration
├── package.json            # Monorepo helper scripts (build, db:deploy, db:seed, db:sync)
└── .env.example            # Environment variable template
```

---

## Prerequisites

- **Node.js** 20+ (tested on Node 24)
- **PostgreSQL** 16+ (e.g., local PostgreSQL / pgAdmin 4 or Neon Postgres)
- **npm**

---

## Local Development Setup

### 1. Create Database in PostgreSQL
Create a dedicated database named `portfolio` in PostgreSQL (via pgAdmin 4 or `psql`).

### 2. Configure Environment Variables
Copy `.env.example` into `backend/.env` and fill in your real values (never commit `backend/.env`):

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/portfolio?schema=public"
JWT_SECRET=<64-char-random-hex>
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
SITE_URL=http://localhost:5173
STORAGE_DRIVER=local
LOCAL_UPLOAD_DIR=../uploads
ADMIN_EMAIL=admin@portfolio.local
ADMIN_PASSWORD=<strong-password>
ADMIN_NAME=Portfolio Administrator
```

### 3. Install Dependencies, Migrate, and Seed Database

```bash
# Backend
cd backend
npm install
npx prisma migrate deploy
npx prisma generate
npm run prisma:seed

# Frontend
cd ../frontend
npm install
```

You can also use the root monorepo helper scripts:
```bash
npm run build       # Generate Prisma client + build frontend
npm run db:deploy   # Apply Prisma migrations
npm run db:seed     # Seed initial CMS data & admin account
npm run db:sync     # Sync portfolio content script
```

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend API (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend Vite dev server (port 5173)
cd frontend
npm run dev
```

Visit `http://localhost:5173` for the public portfolio, and `http://localhost:5173/admin/login` to sign in to the CMS.

---

## Using Visual Editing & CMS

1. Go to `/admin/login` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env` (you can update your password anytime under **Admin Dashboard → Site & SEO Settings → Admin Security**).
2. Click **EDIT WEBSITE** in the top bar while browsing any public page.
3. Click any highlighted heading, paragraph, button label, navigation item, or image to edit in place and click **Save & Publish** (or **Save Draft**).
4. Use `/admin` to manage Experience, Education, Certifications, Achievements, Projects, Skills, Blog Articles, Hobbies, Resume PDF, Contact Enquiries, and Social/GitHub settings.

---

## Production Deployment

### Option A: Vercel Services (Recommended)

This repository includes a `vercel.json` configured for single-project **Vercel Services**, serving `frontend/` (Vite) and `backend/` (Express via `src/vercelEntry.js`) under one domain:

1. Connect the GitHub repository to Vercel.
2. Add your production environment variables (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, etc.) in Vercel Project Settings.
3. Run `npx prisma migrate deploy` against your production PostgreSQL database (e.g., Neon Postgres).
4. Deploy — Vercel automatically builds the frontend, runs `npx prisma generate` for the backend, and routes `/api/*`, `/sitemap.xml`, and `/robots.txt` to Express.

### Option B: Microsoft Azure VM + PM2 + Nginx

1. **Provision VM:** Install Node.js 20+, PostgreSQL, Nginx, and PM2 (`npm i -g pm2`).
2. **Clone & Configure:**
   - Clone repository to `/var/www/portfolio`.
   - Create `backend/.env` with `NODE_ENV=production`, production `DATABASE_URL`, strong `JWT_SECRET`, and your domain in `FRONTEND_URL` & `SITE_URL`.
3. **Database & Build:**
   ```bash
   cd /var/www/portfolio/backend
   npm ci --omit=dev
   npx prisma migrate deploy
   npx prisma generate
   npm run prisma:seed   # or npm run bootstrap:admin

   cd /var/www/portfolio/frontend
   npm ci
   npm run build
   ```
4. **Start Backend with PM2:**
   ```bash
   cd /var/www/portfolio
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
5. **Configure Nginx & HTTPS:**
   - Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/portfolio`, update `server_name`, symlink to `/etc/nginx/sites-enabled/`, and run `sudo nginx -t && sudo systemctl reload nginx`.
   - Enable TLS with Certbot: `sudo certbot --nginx -d yourdomain.com`.

---

## Troubleshooting

- **Database connection fails:** Verify PostgreSQL service is running, database `portfolio` exists, and `DATABASE_URL` in `backend/.env` matches your credentials and port.
- **401 on Admin actions in production behind HTTPS:** Ensure your reverse proxy forwards `X-Forwarded-Proto $scheme` (included in `deploy/nginx.conf`) since Express `trust proxy` is enabled for secure cookies.
- **Uploads not loading:** Ensure `LOCAL_UPLOAD_DIR` resolves to the writable `uploads/` folder and Nginx proxies `/uploads/` to Express.
- **GitHub page shows unconfigured:** Add your GitHub username under **Admin Dashboard → Site & SEO Settings → General & GitHub**.
