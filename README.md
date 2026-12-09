# Portfolio — Full-Stack Dynamic Portfolio CMS

A database-driven, full-stack personal portfolio CMS built for a **Data & Full-Stack Engineering Professional**, featuring a **React + Vite + Tailwind CSS** frontend, an interactive **Three.js / React Three Fiber** hero viewport, a **website-wide inline visual editor (`EDIT WEBSITE`)**, a private **`/admin` CMS dashboard**, and a **Node.js + Express + Prisma + PostgreSQL** backend.

---

## Architecture Overview

```
portfolio/
├── frontend/               # React 18 + Vite + Tailwind CSS + Framer Motion + Recharts + R3F
├── backend/                # Node.js + Express REST API + Prisma ORM
│   └── prisma/             # schema.prisma, migrations/, seed.js
├── uploads/                # Local media & PDF storage (Azure Blob adapter ready)
├── deploy/                 # Nginx reverse-proxy config for Azure VM
├── docs/                   # DESIGN_SYSTEM.md & API.md
├── ecosystem.config.cjs    # PM2 process configuration
└── .env.example            # Environment variable template
```

### Key Features
- **Zero Hardcoded Public Copy:** Headings, descriptions, navigation labels, footer copy, empty states, and profile text are stored in PostgreSQL (`SitePage`, `ContentSection`, `ContentBlock`, `NavigationItem`, `PersonalInformation`) and editable inline.
- **Website-Wide Visual Editor:** Sign in at `/admin/login`, then click **EDIT WEBSITE** in the top admin bar to click any heading, paragraph, rich-text block, navigation label, or image directly on the public site and save or draft changes immediately.
- **Private Admin Dashboard (`/admin`):** Manage Personal Info, About Narrative, Experience, Technical Skills (no arbitrary proficiency percentages), Projects (starts empty with 0 records), Education, Certifications, Achievements, Technical Blog, Hobbies, Contact Enquiries, Media Library, Resume PDFs, Navigation, Social Links, GitHub Integration, and SEO Metadata.
- **Higgsfield MCP Ready & Runtime-Independent:** Visuals can be generated offline during development via Higgsfield MCP and stored locally in `uploads/` via the Media Library. The deployed site has zero runtime dependency on Higgsfield and falls back seamlessly to the interactive Three.js topology canvas.

---

## Prerequisites

- **Node.js** 20+ (tested on Node 24)
- **PostgreSQL** 16+ & **pgAdmin 4**
- **npm**

---

## Local Development Setup

### 1. Create Database in PostgreSQL / pgAdmin 4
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

> **Note:** `npm run prisma:seed` creates your administrator account (from `backend/.env`), base site settings, editable page/section blocks, 10 skill categories with your initial 32 skills, and 8 blog categories. It leaves **Projects, Experience, Education, Certifications, Achievements, Blog Posts, and Hobbies empty** so no fabricated content is published.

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

Visit `http://localhost:5173` for the public portfolio, and `http://localhost:5173/admin/login` to sign in.

---

## Using Visual Editing & CMS

1. Go to `/admin/login` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env` (change your password anytime in **Admin Dashboard → Site & SEO Settings → Admin Security**).
2. Click **EDIT WEBSITE** in the top bar while browsing any public page.
3. Click any highlighted heading, paragraph, button label, navigation item, or image to edit in place and click **Save & Publish** (or **Save Draft**).
4. Use `/admin` to add verified Experience, Education, Certifications, Achievements, Projects (with optional embedded dashboard/chart/table demos), Blog Articles, Hobbies, Resume PDF, and your GitHub username.

---

## Production Deployment (Microsoft Azure VM + PM2 + Nginx)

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
   - Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/portfolio`, update `server_name`, symlink to `/etc/nginx/sites-enabled/`, run `sudo nginx -t && sudo systemctl reload nginx`.
   - Enable TLS with Certbot: `sudo certbot --nginx -d yourdomain.com`.

---

## Troubleshooting

- **Database connection fails:** Verify PostgreSQL service is running, database `portfolio` exists in pgAdmin 4, and `DATABASE_URL` in `backend/.env` matches your password/port.
- **401 on Admin actions in production behind HTTPS:** Ensure Nginx forwards `X-Forwarded-Proto $scheme` (included in `deploy/nginx.conf`) since Express `trust proxy` is enabled for secure cookies.
- **Uploads not loading:** Ensure `LOCAL_UPLOAD_DIR` resolves to the writable `uploads/` folder and Nginx proxies `/uploads/` to Express.
- **GitHub page shows unconfigured:** Add your GitHub username under **Admin Dashboard → Site & SEO Settings → General & GitHub**.
