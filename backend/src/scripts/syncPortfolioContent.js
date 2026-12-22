import { prisma } from '../config/prisma.js';
import { bootstrapAdmin } from './bootstrapAdmin.js';

export const GITHUB_USERNAME = 'aniruddharao1973-pixel';
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;

export const VERIFIED_SPECIALIZATIONS = [
  'Full-Stack Application Development',
  'Enterprise CRM & Workflow Systems',
  'Android Mobile Development',
  'Database Architecture & Prisma ORM',
  'Industrial AI & Computer Vision',
  'Predictive Analytics & Machine Learning',
  'Interactive 3D Web Experiences',
  'Cloud & Production Deployment',
];

export const VERIFIED_SKILL_CATEGORIES = [
  {
    name: 'Programming Languages',
    slug: 'programming-languages',
    description:
      'Core programming languages applied across full-stack web applications, Android mobile development, and AI/ML services.',
    order: 1,
    skills: [
      { name: 'JavaScript', description: 'Used across all 6 full-stack web, real-time, and interactive 3D applications.' },
      { name: 'Python', description: 'Used for FastAPI services, machine learning, computer vision, OCR, and data processing.' },
      { name: 'Kotlin', description: 'Used for native Android application development with Jetpack Compose.' },
    ],
  },
  {
    name: 'Frontend Development',
    slug: 'frontend-development',
    description:
      'Component-driven interfaces, enterprise data grids, interactive analytics, motion systems, and 3D web graphics.',
    order: 2,
    skills: [
      { name: 'React.js', description: 'Primary UI library across all 6 portfolio, enterprise, and industrial platforms.' },
      { name: 'Vite', description: 'Fast frontend build and development toolchain across React applications.' },
      { name: 'Tailwind CSS', description: 'Utility-first styling system for responsive enterprise and CMS interfaces.' },
      { name: 'Framer Motion', description: 'Declarative animations, scroll choreography, and UI micro-interactions.' },
      { name: 'Recharts', description: 'Interactive operational charts and analytics dashboards.' },
      { name: 'Redux Toolkit', description: 'Predictable state management for enterprise CRM and quotation workflows.' },
      { name: 'AG Grid', description: 'High-density enterprise data grids for structured tabular workflows.' },
      { name: 'Three.js', description: 'WebGL 3D rendering engine for interactive architectural scenes.' },
      { name: 'React Three Fiber', description: 'React renderer for declarative Three.js 3D experiences.' },
      { name: 'React Three Drei', description: 'Reusable helpers and abstractions for React Three Fiber scenes.' },
    ],
  },
  {
    name: 'Backend Development',
    slug: 'backend-development',
    description:
      'Scalable REST APIs, real-time event streaming, authentication, schema validation, and scheduled automation.',
    order: 3,
    skills: [
      { name: 'Node.js', description: 'Server-side JavaScript runtime powering all 6 project backends.' },
      { name: 'Express.js', description: 'HTTP server and modular REST API framework across all 6 projects.' },
      { name: 'REST APIs', description: 'Structured, authenticated HTTP APIs for web, mobile, and enterprise clients.' },
      { name: 'JWT', description: 'Stateless JSON Web Token authentication for web and Android applications.' },
      { name: 'FastAPI', description: 'High-performance Python API framework for AI, ML, and computer vision inference.' },
      { name: 'Socket.IO', description: 'Bidirectional real-time event communication for enterprise CRM workflows.' },
      { name: 'Server-Sent Events', description: 'Real-time unidirectional streaming for live industrial production monitoring.' },
      { name: 'Zod', description: 'Runtime request payload and schema validation for full-stack APIs.' },
      { name: 'node-cron', description: 'Scheduled background jobs and recurring operational workflows.' },
    ],
  },
  {
    name: 'Database Technologies',
    slug: 'database-technologies',
    description:
      'Relational database architecture, schema migrations, query optimization, and type-safe ORM modeling.',
    order: 4,
    skills: [
      { name: 'PostgreSQL', description: 'Primary relational database across all 6 applications.' },
      { name: 'Prisma ORM', description: 'Schema modeling, migrations, and typed database access across all 6 projects.' },
      { name: 'MySQL', description: 'Relational storage integration for industrial manufacturing data.' },
      { name: 'SQLite', description: 'Lightweight embedded database support for local and edge data workflows.' },
    ],
  },
  {
    name: 'Android Development',
    slug: 'android-development',
    description:
      'Native Android UI architecture, typed REST networking, and automated mobile build tooling.',
    order: 5,
    skills: [
      { name: 'Jetpack Compose', description: 'Modern declarative Android UI toolkit used in CASHCUE.' },
      { name: 'Android SDK', description: 'Core Android platform APIs, lifecycle management, and notification workflows.' },
      { name: 'Retrofit', description: 'Type-safe HTTP client for Android REST API integration.' },
      { name: 'OkHttp', description: 'HTTP networking layer with interceptors for authenticated mobile requests.' },
      { name: 'Gradle', description: 'Android build automation and dependency management.' },
    ],
  },
  {
    name: 'AI, Machine Learning & Computer Vision',
    slug: 'ai-ml-computer-vision',
    description:
      'Applied predictive modeling, visual quality inspection, OCR, facial recognition, and local/cloud AI inference.',
    order: 6,
    skills: [
      { name: 'Ultralytics YOLO', description: 'Real-time object detection and visual quality inspection pipelines.' },
      { name: 'OpenCV', description: 'Image preprocessing, frame analysis, and computer vision workflows.' },
      { name: 'PaddleOCR', description: 'Optical character recognition for industrial text extraction.' },
      { name: 'InsightFace', description: 'Deep learning facial recognition and identity analysis.' },
      { name: 'ONNX Runtime', description: 'Optimized cross-platform inference runtime for production AI models.' },
      { name: 'LightGBM', description: 'Gradient boosting models for tabular predictive analytics.' },
      { name: 'Scikit-learn', description: 'Classical machine learning pipelines, preprocessing, and model evaluation.' },
      { name: 'SciPy', description: 'Scientific computing and statistical analysis for industrial data.' },
      { name: 'Pandas', description: 'Structured tabular data manipulation and feature engineering.' },
      { name: 'NumPy', description: 'High-performance numerical array computation.' },
      { name: 'Pillow', description: 'Python image manipulation and format conversion utilities.' },
      { name: 'TensorFlow.js', description: 'Client-side browser inference for interactive AI workflows.' },
      { name: 'Sarvam AI', description: 'Applied AI API integration for domain-specific language workflows.' },
      { name: 'Ollama', description: 'Local LLM runtime integration for on-premise AI capabilities.' },
    ],
  },
  {
    name: 'Cloud & DevOps',
    slug: 'cloud-devops',
    description:
      'Cloud virtual machines, reverse proxies, SSL/TLS automation, process management, and CI/CD pipelines.',
    order: 7,
    skills: [
      { name: 'Microsoft Azure VM', description: 'Production cloud virtual machine hosting for full-stack applications.' },
      { name: 'Nginx', description: 'Reverse proxy, static asset serving, and HTTPS routing.' },
      { name: 'PM2', description: 'Node.js process supervision, zero-downtime restarts, and runtime monitoring.' },
      { name: 'Certbot', description: 'Automated Let’s Encrypt TLS certificate provisioning and renewal.' },
      { name: 'IIS Reverse Proxy', description: 'Windows Server reverse proxy configuration for web application hosting.' },
      { name: 'GitHub Actions', description: 'Automated CI/CD workflows for build verification and deployment pipelines.' },
    ],
  },
  {
    name: 'Libraries, Integrations & Development Tools',
    slug: 'libraries-integrations-tools',
    description:
      'Document generation, spreadsheet automation, transactional email services, and third-party API integrations.',
    order: 8,
    skills: [
      { name: 'ExcelJS', description: 'Programmatic Excel workbook generation and formatting for enterprise reports.' },
      { name: 'Resend', description: 'Transactional email delivery API for operational notifications and alerts.' },
      { name: 'SheetJS', description: 'Spreadsheet parsing and export utilities for structured data workflows.' },
      { name: 'React PDF Renderer', description: 'Declarative React-based PDF report and document generation.' },
      { name: 'PDF Libraries', description: 'Automated quotation and operational PDF document generation.' },
      { name: 'AWS SES', description: 'Scalable transactional email integration for enterprise CRM messaging.' },
      { name: 'Google APIs', description: 'External productivity and workspace service integrations.' },
    ],
  },
];

export const VERIFIED_PROJECTS = [
  {
    slug: 'cashcue',
    title: 'CASHCUE',
    subtitle: 'Payment Tracking & Notification Application',
    category: 'Personal Project',
    isFeatured: true,
    status: 'PUBLISHED',
    order: 1,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Vite',
      'Kotlin',
      'Jetpack Compose',
      'Android SDK',
      'Node.js',
      'Express.js',
      'REST APIs',
      'PostgreSQL',
      'Prisma ORM',
      'JWT',
      'Retrofit',
      'OkHttp',
      'Gradle',
      'GitHub Actions',
    ],
    summary:
      'A personal full-stack web and native Android application designed for structured payment tracking, schedule visibility, and timely payment notifications across mobile and web clients.',
    caseStudy: `
      <h3>Personal Project Overview</h3>
      <p><strong>CASHCUE</strong> is an independently built personal project focused on solving day-to-day payment tracking and reminder management across both Android mobile devices and the web. Both clients share a unified backend API and relational database so payment records and notification states stay synchronized.</p>
      <h3>Key Capabilities</h3>
      <ul>
        <li>Cross-platform payment tracking with a native Android application built in Kotlin and Jetpack Compose alongside a React.js and Vite web interface.</li>
        <li>JWT-authenticated REST APIs built with Node.js and Express.js for secure user sessions and structured data operations.</li>
        <li>Normalized relational persistence using PostgreSQL and Prisma ORM for reliable payment histories and notification states.</li>
        <li>Automated build and integration workflows powered by Gradle and GitHub Actions.</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>System Architecture</h3>
      <ul>
        <li><strong>Android Client:</strong> Built with Kotlin, Jetpack Compose, and Android SDK, consuming backend endpoints via Retrofit and OkHttp with JWT authorization interceptors.</li>
        <li><strong>Web Client:</strong> Built with React.js, JavaScript, and Vite for fast responsive management from desktop or mobile browsers.</li>
        <li><strong>Backend &amp; Data Layer:</strong> Node.js and Express.js REST API layer backed by PostgreSQL and Prisma ORM for type-safe queries and schema migrations.</li>
        <li><strong>Build &amp; CI:</strong> Gradle-managed Android builds paired with GitHub Actions automation.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Unified REST API contract shared between the Kotlin Android app (Retrofit/OkHttp) and the React.js web client.</li>
        <li>Stateless JWT authentication flow protecting user-scoped payment and notification endpoints.</li>
        <li>Prisma ORM schema definitions managing relational integrity across payment records and reminder schedules.</li>
      </ul>
    `.trim(),
  },
  {
    slug: 'kaushalam',
    title: 'KAUSHALAM',
    subtitle: 'Employee Skill & Training Management Platform',
    category: 'Enterprise Web Application',
    isFeatured: true,
    status: 'PUBLISHED',
    order: 2,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express.js',
      'REST APIs',
      'PostgreSQL',
      'Prisma ORM',
      'ExcelJS',
      'SheetJS',
      'React PDF Renderer',
      'Python',
    ],
    summary:
      'A full-stack employee skill and training management platform supporting competency tracking, training program coordination, structured Excel import/export, automated PDF reports, and Python-assisted data processing.',
    caseStudy: `
      <h3>Platform Overview</h3>
      <p><strong>KAUSHALAM</strong> centralizes employee skill matrices, training records, and competency tracking into a structured full-stack web platform. It replaces fragmented spreadsheets with a relational database while preserving seamless spreadsheet and PDF reporting workflows.</p>
      <h3>Key Capabilities</h3>
      <ul>
        <li>Interactive skill and training management workflows built with React.js, Vite, and Tailwind CSS.</li>
        <li>Structured Excel workbook generation and ingestion powered by ExcelJS and SheetJS.</li>
        <li>Automated, formatted PDF documentation and skill reports generated with React PDF Renderer.</li>
        <li>Python-assisted data processing utilities integrated alongside the Node.js and Express.js backend.</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>System Architecture</h3>
      <ul>
        <li><strong>Frontend:</strong> React.js, JavaScript, Vite, and Tailwind CSS with React PDF Renderer for structured printable reports.</li>
        <li><strong>Backend API:</strong> Node.js and Express.js REST APIs orchestrating CRUD operations, reporting endpoints, and workbook processing.</li>
        <li><strong>Data &amp; Processing:</strong> PostgreSQL with Prisma ORM for relational skill/training models, complemented by ExcelJS, SheetJS, and Python processing scripts.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Relational schema in PostgreSQL via Prisma ORM modeling employees, skill categories, assessments, and training schedules.</li>
        <li>Bidirectional spreadsheet pipelines using SheetJS for parsing structured uploads and ExcelJS for styled multi-sheet exports.</li>
        <li>Declarative PDF report templates built with React PDF Renderer.</li>
      </ul>
    `.trim(),
  },
  {
    slug: 'micrologic-edge',
    title: 'MICROLOGIC EDGE',
    subtitle: 'Enterprise CRM & Quotation Management System',
    category: 'Enterprise CRM & Systems',
    isFeatured: true,
    status: 'PUBLISHED',
    order: 3,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'Redux Toolkit',
      'AG Grid',
      'Recharts',
      'Framer Motion',
      'Node.js',
      'Express.js',
      'Socket.IO',
      'REST APIs',
      'PostgreSQL',
      'Prisma ORM',
      'AWS SES',
      'Google APIs',
      'Resend',
      'ExcelJS',
      'PDF libraries',
    ],
    summary:
      'An enterprise CRM and quotation management system engineered with real-time updates, high-density data grids, interactive analytics, transactional email pipelines, external API integrations, and automated quotation document exports.',
    caseStudy: `
      <h3>System Overview</h3>
      <p><strong>MICROLOGIC EDGE</strong> manages end-to-end customer relationships, lead pipelines, and structured quotation workflows. Designed for dense operational data and multi-user collaboration, it combines predictable state management with real-time synchronization and automated document generation.</p>
      <h3>Key Capabilities</h3>
      <ul>
        <li>High-density CRM and quotation data views powered by AG Grid and managed with Redux Toolkit.</li>
        <li>Interactive pipeline and operational visualizations built using Recharts and smooth transitions with Framer Motion.</li>
        <li>Live multi-user updates over Socket.IO alongside structured Node.js and Express.js REST APIs.</li>
        <li>Automated email communication via AWS SES and Resend, external workflow connections via Google APIs, and quotation exports using ExcelJS and PDF libraries.</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>System Architecture</h3>
      <ul>
        <li><strong>Frontend:</strong> React.js, JavaScript, Vite, Tailwind CSS, Redux Toolkit, AG Grid, Recharts, and Framer Motion.</li>
        <li><strong>Backend &amp; Real-Time Layer:</strong> Node.js and Express.js serving REST APIs alongside Socket.IO for live event propagation.</li>
        <li><strong>Persistence &amp; Integrations:</strong> PostgreSQL with Prisma ORM, integrated with AWS SES, Resend, Google APIs, ExcelJS, and PDF generation libraries.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Centralized Redux Toolkit store synchronizing REST responses and Socket.IO real-time events cleanly into AG Grid tables.</li>
        <li>Multi-provider transactional email support leveraging AWS SES and Resend for reliable quotation dispatch and notifications.</li>
        <li>Automated document generation pipelines producing formatted Excel workbooks (ExcelJS) and quotation PDFs.</li>
      </ul>
    `.trim(),
  },
  {
    slug: 'mts-nayati',
    title: 'MTS NAYATI',
    subtitle: 'Project & Ticket Management System',
    category: 'Operations & Workflow Systems',
    isFeatured: false,
    status: 'PUBLISHED',
    order: 4,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'Recharts',
      'Node.js',
      'Express.js',
      'REST APIs',
      'PostgreSQL',
      'Prisma ORM',
      'Resend API',
      'node-cron',
      'IIS Reverse Proxy',
    ],
    summary:
      'A full-stack project and ticket management platform featuring operational reporting, automated scheduled tasks, transactional email alerts, and reverse-proxied Windows Server deployment.',
    caseStudy: `
      <h3>System Overview</h3>
      <p><strong>MTS NAYATI</strong> streamlines project tracking and issue/ticket lifecycle management with clear status visibility, scheduled operational reminders, and visual workload reporting.</p>
      <h3>Key Capabilities</h3>
      <ul>
        <li>Responsive project and ticket tracking interface built with React.js, Vite, and Tailwind CSS.</li>
        <li>Operational metrics and ticket trend charts rendered with Recharts.</li>
        <li>Automated scheduled workflows via node-cron paired with Resend API email notifications.</li>
        <li>Production hosting routed through IIS Reverse Proxy in front of the Node.js and Express.js backend.</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>System Architecture</h3>
      <ul>
        <li><strong>Frontend:</strong> React.js, JavaScript, Vite, Tailwind CSS, and Recharts.</li>
        <li><strong>Backend &amp; Automation:</strong> Node.js and Express.js REST APIs with node-cron background schedulers and Resend API email delivery.</li>
        <li><strong>Database &amp; Hosting:</strong> PostgreSQL with Prisma ORM, deployed behind an IIS Reverse Proxy.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Structured ticket states, assignments, and project relations persisted in PostgreSQL via Prisma ORM.</li>
        <li>Recurring job scheduling implemented with node-cron to trigger timely notifications via Resend API.</li>
        <li>IIS Reverse Proxy routing rules cleanly exposing the Node.js API and Vite frontend build.</li>
      </ul>
    `.trim(),
  },
  {
    slug: 'portofolio',
    title: 'PORTOFOLIO',
    subtitle: 'Dynamic Full-Stack Portfolio CMS with Interactive 3D Experience',
    category: 'Full-Stack Web & 3D CMS',
    isFeatured: true,
    status: 'PUBLISHED',
    order: 5,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'Three.js',
      'React Three Fiber',
      'React Three Drei',
      'Framer Motion',
      'Node.js',
      'Express.js',
      'REST APIs',
      'PostgreSQL',
      'Prisma ORM',
      'JWT',
      'Zod',
      'Microsoft Azure VM',
      'Nginx',
      'PM2',
      'Certbot',
    ],
    summary:
      'A dynamic, database-driven full-stack portfolio CMS featuring an interactive 3D WebGL experience, inline content management, JWT-protected admin workflows, Zod-validated APIs, and production deployment on Microsoft Azure VM.',
    caseStudy: `
      <h3>System Overview</h3>
      <p><strong>PORTOFOLIO</strong> is a complete full-stack content management system and personal engineering showcase. Every page section, project case study, technical skill matrix, and contact enquiry is stored in PostgreSQL and editable through a secure admin dashboard or inline CMS controls.</p>
      <h3>Key Capabilities</h3>
      <ul>
        <li>Interactive 3D architectural viewport built with Three.js, React Three Fiber, and React Three Drei, paired with Framer Motion scroll interactions.</li>
        <li>Full CMS admin dashboard with JWT authentication, revision tracking, draft/publish workflows, and Zod request validation.</li>
        <li>Production cloud deployment on a Microsoft Azure VM managed with Nginx reverse proxy, PM2 process supervision, and Certbot SSL/TLS automation.</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>System Architecture</h3>
      <ul>
        <li><strong>Frontend &amp; 3D Layer:</strong> React.js, JavaScript, Vite, Tailwind CSS, Three.js, React Three Fiber, React Three Drei, and Framer Motion.</li>
        <li><strong>Backend &amp; Security:</strong> Node.js and Express.js REST APIs with JWT cookie/token authentication and Zod input validation.</li>
        <li><strong>Database &amp; Cloud Infrastructure:</strong> PostgreSQL and Prisma ORM hosted on Microsoft Azure VM with Nginx, PM2, and Certbot HTTPS certificates.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Modular Prisma schema covering pages, sections, content blocks, projects, skills, media assets, enquiries, and content revisions.</li>
        <li>Strict Zod schema validation and HTML sanitization across all CMS mutation endpoints.</li>
        <li>Automated TLS termination via Certbot and Nginx proxying traffic to PM2-managed Node.js processes on Microsoft Azure VM.</li>
      </ul>
    `.trim(),
  },
  {
    slug: 'facteyes-analytics',
    title: 'FACTEYES ANALYTICS',
    subtitle:
      'Industrial Analytics, Predictive ML & Multi-Service Computer Vision Platform',
    category: 'Industrial Analytics & Vision',
    isFeatured: true,
    status: 'PUBLISHED',
    order: 6,
    repositoryUrl: '',
    liveUrl: '',
    technologies: [
      'React.js',
      'JavaScript',
      'Python',
      'Node.js',
      'Express.js',
      'FastAPI',
      'PostgreSQL',
      'MySQL',
      'SQLite',
      'Prisma',
      'LightGBM',
      'Scikit-learn',
      'SciPy',
      'Pandas',
      'NumPy',
      'Ultralytics YOLO',
      'OpenCV',
      'PaddleOCR',
      'Pillow',
      'InsightFace',
      'ONNX Runtime',
      'TensorFlow.js',
      'Sarvam AI',
      'Ollama',
      'Server-Sent Events',
    ],
    summary:
      'A multi-service industrial manufacturing analytics and computer vision platform combining a PM2-managed Node.js backend, a Python/Uvicorn predictive analytics service, and a FastAPI vision service for PCB inspection, button inspection, label detection & OCR, employee facial recognition, and real-time production monitoring.',
    caseStudy: `
      <h3>Platform Overview</h3>
      <p><strong>FactEyes Analytics</strong> is a multi-service industrial manufacturing intelligence platform engineered to automate visual quality inspection, workforce identity verification, predictive production analytics, and real-time shop-floor monitoring.</p>
      <h3>Confirmed Industrial Modules</h3>
      <ul>
        <li><strong>PCB &amp; Button Visual Inspection:</strong> Automated optical defect and component verification pipelines built with Ultralytics YOLO, OpenCV, Pillow, and ONNX Runtime.</li>
        <li><strong>Label Detection &amp; OCR:</strong> High-accuracy industrial label localization and text extraction powered by PaddleOCR and OpenCV preprocessing.</li>
        <li><strong>Employee Enrollment &amp; Recognition:</strong> Biometric enrollment and real-time facial recognition workflows powered by InsightFace and ONNX Runtime.</li>
        <li><strong>Predictive Analytics &amp; Production Monitoring:</strong> Dedicated Python predictive service using LightGBM, Scikit-learn, SciPy, Pandas, and NumPy, paired with live React.js monitoring dashboards over Server-Sent Events (SSE).</li>
      </ul>
    `.trim(),
    architectureNotes: `
      <h3>Multi-Service Architecture</h3>
      <ul>
        <li><strong>Main Node.js Backend:</strong> Node.js and Express.js application server managed by PM2, serving REST APIs, coordinating service requests, and streaming live telemetry via Server-Sent Events (SSE).</li>
        <li><strong>Python Predictive Service:</strong> Isolated Python/Uvicorn microservice executing tabular machine learning and statistical models (LightGBM, Scikit-learn, SciPy, Pandas, NumPy).</li>
        <li><strong>Python Computer Vision Service:</strong> Dedicated FastAPI &amp; Uvicorn inference service running Ultralytics YOLO, OpenCV, PaddleOCR, Pillow, InsightFace, and ONNX Runtime.</li>
        <li><strong>Frontend, AI &amp; Persistence:</strong> React.js interface with TensorFlow.js, multi-database support across PostgreSQL, MySQL, and SQLite via Prisma, plus Ollama and Sarvam AI integrations.</li>
      </ul>
    `.trim(),
    technicalDocs: `
      <h3>Technical Implementation Highlights</h3>
      <ul>
        <li>Clean process isolation across the PM2-managed Node.js core and dedicated Python virtual environments for predictive ML and FastAPI computer vision inference.</li>
        <li>Real-time push updates to the React.js dashboard using Server-Sent Events (SSE) for immediate inspection feedback and shop-floor visibility.</li>
        <li>Cross-database persistence strategy using Prisma alongside PostgreSQL, MySQL, and SQLite for operational records, inspection logs, and model outputs.</li>
      </ul>
    `.trim(),
  },
];

export async function syncPortfolioContent() {
  console.log('Synchronizing verified portfolio content with PostgreSQL...');

  const admin = await bootstrapAdmin();

  // 1. Update SiteSettings (GitHub username & accurate metadata)
  await prisma.siteSettings.upsert({
    where: { siteKey: 'default' },
    update: {
      siteTitle: 'Aniruddha Rao — Full-Stack & Data Engineer',
      personalName: 'Aniruddha Rao',
      designation: 'Full-Stack & Data Engineer',
      githubUsername: GITHUB_USERNAME,
      metaDescription:
        'Engineering portfolio of Aniruddha Rao showcasing full-stack web applications, data engineering, enterprise CRM systems, database architecture, cloud deployment, and industrial computer vision.',
      footerSummary:
        'Dynamic full-stack engineering portfolio spanning React.js, Node.js, PostgreSQL, Data Engineering, Microsoft Azure VM, and Industrial Computer Vision.',
    },
    create: {
      siteKey: 'default',
      siteTitle: 'Aniruddha Rao — Full-Stack & Data Engineer',
      metaDescription:
        'Engineering portfolio of Aniruddha Rao showcasing full-stack web applications, data engineering, enterprise CRM systems, database architecture, cloud deployment, and industrial computer vision.',
      personalName: 'Aniruddha Rao',
      designation: 'Full-Stack & Data Engineer',
      copyrightText: 'All rights reserved.',
      footerSummary:
        'Dynamic full-stack engineering portfolio spanning React.js, Node.js, PostgreSQL, Data Engineering, Microsoft Azure VM, and Industrial Computer Vision.',
      contactEmail: '',
      contactLocation: '',
      githubUsername: GITHUB_USERNAME,
      sectionVisibility: {
        home: true,
        about: true,
        experience: true,
        skills: true,
        projects: true,
        education: true,
        certifications: true,
        achievements: true,
        github: true,
        blog: true,
        hobbies: true,
        contact: true,
      },
      designConfig: {
        theme: 'precision-industrial-editorial',
        accentColor: '#1D4ED8',
      },
      seoConfig: {
        robotsIndex: true,
        ogType: 'website',
      },
    },
  });

  // 2. Update PersonalInformation specializations & bio to match verified experience
  await prisma.personalInformation.upsert({
    where: { profileKey: 'primary' },
    update: {
      fullName: 'Aniruddha Rao',
      designation: 'Full-Stack & Data Engineer',
      headline: 'Full-Stack & Data Engineer',
      availabilityStatus: 'Open to Full-Stack & Data Engineering Roles',
      specializations: VERIFIED_SPECIALIZATIONS,
      shortBio:
        'Engineering full-stack web applications, data engineering workflows, enterprise CRM and operations platforms, relational database architectures, cloud deployments, and industrial computer vision systems.',
      longBio:
        'Hands-on engineering experience spanning Full-Stack Application Development, Data Engineering, Enterprise CRM & Workflow Systems, Database Architecture with PostgreSQL & Prisma ORM, Cloud Deployment on Microsoft Azure VM, and Industrial Machine Learning & Computer Vision.',
    },
    create: {
      profileKey: 'primary',
      fullName: 'Aniruddha Rao',
      designation: 'Full-Stack & Data Engineer',
      headline: 'Full-Stack & Data Engineer',
      shortBio:
        'Engineering full-stack web applications, data engineering workflows, enterprise CRM and operations platforms, relational database architectures, cloud deployments, and industrial computer vision systems.',
      longBio:
        'Hands-on engineering experience spanning Full-Stack Application Development, Data Engineering, Enterprise CRM & Workflow Systems, Database Architecture with PostgreSQL & Prisma ORM, Cloud Deployment on Microsoft Azure VM, and Industrial Machine Learning & Computer Vision.',
      availabilityStatus: 'Open to Full-Stack & Data Engineering Roles',
      isAvailable: true,
      location: '',
      email: '',
      specializations: VERIFIED_SPECIALIZATIONS,
      highlights: [],
    },
  });

  // 3. Upsert GitHub SocialLink with verified URL
  const existingGithub = await prisma.socialLink.findFirst({
    where: {
      OR: [
        { platform: { equals: 'GitHub', mode: 'insensitive' } },
        { iconName: { equals: 'github', mode: 'insensitive' } },
      ],
    },
  });

  if (existingGithub) {
    await prisma.socialLink.update({
      where: { id: existingGithub.id },
      data: {
        platform: 'GitHub',
        label: 'GitHub',
        url: GITHUB_PROFILE_URL,
        iconName: 'github',
        isVisible: true,
      },
    });
  } else {
    await prisma.socialLink.create({
      data: {
        platform: 'GitHub',
        label: 'GitHub',
        url: GITHUB_PROFILE_URL,
        iconName: 'github',
        isVisible: true,
        order: 1,
      },
    });
  }

  // 4. Replace SkillCategories & Skills with the consolidated 8 verified categories
  // Remove obsolete categories that are no longer part of the 8-category structure
  const targetCategorySlugs = VERIFIED_SKILL_CATEGORIES.map((c) => c.slug);
  await prisma.skillCategory.deleteMany({
    where: {
      slug: { notIn: targetCategorySlugs },
    },
  });

  for (const cat of VERIFIED_SKILL_CATEGORIES) {
    const category = await prisma.skillCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        isVisible: true,
        order: cat.order,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        isVisible: true,
        order: cat.order,
      },
    });

    const targetSkillNames = cat.skills.map((s) => s.name);
    await prisma.skill.deleteMany({
      where: {
        categoryId: category.id,
        name: { notIn: targetSkillNames },
      },
    });

    for (let i = 0; i < cat.skills.length; i += 1) {
      const skillItem = cat.skills[i];
      await prisma.skill.upsert({
        where: {
          categoryId_name: {
            categoryId: category.id,
            name: skillItem.name,
          },
        },
        update: {
          description: skillItem.description,
          isVisible: true,
          order: i + 1,
        },
        create: {
          categoryId: category.id,
          name: skillItem.name,
          description: skillItem.description,
          isVisible: true,
          order: i + 1,
        },
      });
    }
  }

  // 5. Remove legacy placeholder slug if replaced by facteyes-analytics, then upsert the 6 verified Projects
  await prisma.project.deleteMany({
    where: { slug: 'industrial-ai-ml-computer-vision-platform' },
  });

  for (const proj of VERIFIED_PROJECTS) {
    const existing = await prisma.project.findUnique({ where: { slug: proj.slug } });
    const saved = await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        title: proj.title,
        subtitle: proj.subtitle,
        summary: proj.summary,
        category: proj.category,
        technologies: proj.technologies,
        caseStudy: proj.caseStudy,
        architectureNotes: proj.architectureNotes,
        technicalDocs: proj.technicalDocs,
        repositoryUrl: proj.repositoryUrl,
        liveUrl: proj.liveUrl,
        isFeatured: proj.isFeatured,
        status: proj.status,
        order: proj.order,
        deletedAt: null,
      },
      create: {
        slug: proj.slug,
        title: proj.title,
        subtitle: proj.subtitle,
        summary: proj.summary,
        category: proj.category,
        technologies: proj.technologies,
        caseStudy: proj.caseStudy,
        architectureNotes: proj.architectureNotes,
        technicalDocs: proj.technicalDocs,
        demoType: 'NONE',
        demoConfig: {},
        galleryAssetIds: [],
        repositoryUrl: proj.repositoryUrl,
        liveUrl: proj.liveUrl,
        isFeatured: proj.isFeatured,
        status: proj.status,
        order: proj.order,
      },
    });

    await prisma.contentRevision.create({
      data: {
        entityType: 'Project',
        entityId: saved.id,
        action: existing ? 'UPDATE' : 'CREATE',
        summary: `${existing ? 'Updated' : 'Created'} verified project "${saved.title}"`,
        previousData: existing || null,
        newData: saved,
        adminId: admin?.id || null,
      },
    });
  }

  // 6. Update CMS copy blocks on global/home/skills/projects pages to reflect verified experience accurately
  const blockUpdates = [
    {
      pageSlug: 'global',
      sectionKey: 'header',
      blockKey: 'brand_mark',
      content: 'Aniruddha Rao',
    },
    {
      pageSlug: 'global',
      sectionKey: 'header',
      blockKey: 'brand_subtitle',
      content: 'Full-Stack & Data',
    },
    {
      pageSlug: 'home',
      sectionKey: 'hero',
      blockKey: 'intro_lead',
      content:
        'Building full-stack web applications, data engineering workflows, enterprise CRM and operations platforms, scalable PostgreSQL architectures, cloud deployments, and industrial computer vision systems.',
    },
    {
      pageSlug: 'home',
      sectionKey: 'specializations',
      blockKey: 'section_description',
      content:
        'Combining full-stack software engineering, data engineering, relational database architecture, cloud infrastructure, and industrial machine learning & computer vision.',
    },
    {
      pageSlug: 'projects',
      sectionKey: 'header',
      blockKey: 'subtitle',
      content:
        'Personal and enterprise engineering projects spanning full-stack web systems, Android development, CRM platforms, interactive 3D CMS architecture, and industrial AI & computer vision.',
    },
    {
      pageSlug: 'skills',
      sectionKey: 'header',
      blockKey: 'subtitle',
      content:
        'Consolidated technologies demonstrated across full-stack web, Android, enterprise systems, database architecture, cloud deployment, and industrial AI & computer vision projects.',
    },
  ];

  for (const upd of blockUpdates) {
    const page = await prisma.sitePage.findUnique({ where: { slug: upd.pageSlug } });
    if (!page) continue;
    const section = await prisma.contentSection.findUnique({
      where: { pageId_key: { pageId: page.id, key: upd.sectionKey } },
    });
    if (!section) continue;
    await prisma.contentBlock.updateMany({
      where: { sectionId: section.id, key: upd.blockKey },
      data: { content: upd.content, status: 'PUBLISHED' },
    });
  }

  console.log(
    `Portfolio sync complete: ${VERIFIED_PROJECTS.length} projects, ${VERIFIED_SKILL_CATEGORIES.length} skill categories, GitHub @${GITHUB_USERNAME}.`
  );
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  syncPortfolioContent()
    .catch((err) => {
      console.error('Portfolio sync failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
