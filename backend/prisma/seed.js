import { prisma } from '../src/config/prisma.js';
import { bootstrapAdmin } from '../src/scripts/bootstrapAdmin.js';

const SPECIALIZATIONS = [
  'Full-Stack Application Development',
  'Data Engineering',
  'Manufacturing Automation',
  'Industrial Analytics',
  'Database Development',
  'Artificial Intelligence',
  'Predictive Analytics',
  'Cloud Technologies',
  'Software Engineering',
];

const SKILL_CATEGORIES = [
  {
    name: 'Programming Languages',
    slug: 'programming-languages',
    description: 'Core languages used across systems, data pipelines, and web applications.',
    order: 1,
    skills: ['Python', 'JavaScript', 'SQL', 'Java', 'C++'],
  },
  {
    name: 'Frontend Development',
    slug: 'frontend-development',
    description: 'Modern client-side interfaces, styling systems, and build tooling.',
    order: 2,
    skills: ['React', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite'],
  },
  {
    name: 'Backend Development',
    slug: 'backend-development',
    description: 'REST APIs, application servers, and high-performance services.',
    order: 3,
    skills: ['Node.js', 'Express.js', 'FastAPI'],
  },
  {
    name: 'Databases',
    slug: 'databases',
    description: 'Relational database design, modeling, querying, and ORM management.',
    order: 4,
    skills: ['PostgreSQL', 'Microsoft SQL Server', 'MySQL', 'Prisma ORM'],
  },
  {
    name: 'Data Engineering',
    slug: 'data-engineering',
    description: 'Automated ingestion, transformation pipelines, and orchestration workflows.',
    order: 5,
    skills: ['ETL', 'Data Pipelines', 'Data Transformation', 'Azure Data Factory', 'Azure Logic Apps'],
  },
  {
    name: 'Data Analytics',
    slug: 'data-analytics',
    description: 'Operational reporting, analytical modeling, and business intelligence.',
    order: 6,
    skills: ['Power BI'],
  },
  {
    name: 'AI / Machine Learning',
    slug: 'ai-machine-learning',
    description: 'Applied computer vision, predictive modeling, and LLM system integration.',
    order: 7,
    skills: ['Computer Vision', 'Predictive Analytics', 'AI Integration', 'LLM Integration'],
  },
  {
    name: 'Cloud Technologies',
    slug: 'cloud-technologies',
    description: 'Cloud infrastructure, managed services, and virtual machine deployments.',
    order: 8,
    skills: ['Microsoft Azure'],
  },
  {
    name: 'DevOps & Development Tools',
    slug: 'devops-development-tools',
    description: 'Version control, containerization, and process supervision.',
    order: 9,
    skills: ['Git', 'GitHub', 'PM2', 'Docker'],
  },
  {
    name: 'Other Technologies',
    slug: 'other-technologies',
    description: 'Additional engineering tools, industrial protocols, and supporting platforms.',
    order: 10,
    skills: [],
  },
];

const BLOG_CATEGORIES = [
  { name: 'Data Engineering', slug: 'data-engineering', order: 1 },
  { name: 'Full-Stack Development', slug: 'full-stack-development', order: 2 },
  { name: 'Database Management', slug: 'database-management', order: 3 },
  { name: 'Manufacturing Technology', slug: 'manufacturing-technology', order: 4 },
  { name: 'Industrial Automation', slug: 'industrial-automation', order: 5 },
  { name: 'Artificial Intelligence', slug: 'artificial-intelligence', order: 6 },
  { name: 'Computer Vision', slug: 'computer-vision', order: 7 },
  { name: 'Cloud Technologies', slug: 'cloud-technologies', order: 8 },
];

const PAGES_SEED = [
  {
    slug: 'global',
    title: 'Global Chrome & Footer',
    metaTitle: 'Global Layout Copy',
    metaDescription: 'Editable global header and footer labels.',
    isVisible: false,
    order: 0,
    sections: [
      {
        key: 'header',
        title: 'Header Chrome',
        subtitle: 'Navigation bar branding and primary action.',
        order: 1,
        blocks: [
          { key: 'brand_mark', label: 'Brand Name', blockType: 'TEXT', content: 'Portfolio', order: 1 },
          { key: 'brand_subtitle', label: 'Header Subtitle', blockType: 'TEXT', content: 'Data & Full-Stack', order: 2 },
          { key: 'header_cta', label: 'Header Action Button', blockType: 'BUTTON', content: 'Get in Touch', order: 3 },
        ],
      },
      {
        key: 'footer',
        title: 'Footer Content',
        subtitle: 'Editable footer identity, summary, and copyright.',
        order: 2,
        blocks: [
          { key: 'footer_eyebrow', label: 'Footer Eyebrow', blockType: 'TEXT', content: 'SYSTEMS ARCHITECTURE & DATA ENGINEERING', order: 1 },
          { key: 'footer_headline', label: 'Footer Headline', blockType: 'TEXT', content: 'Building resilient full-stack applications and industrial data systems.', order: 2 },
          { key: 'footer_summary', label: 'Footer Summary', blockType: 'MULTILINE', content: 'Database-driven engineering portfolio covering full-stack software, automated data pipelines, industrial analytics, and applied AI.', order: 3 },
          { key: 'footer_nav_heading', label: 'Footer Navigation Heading', blockType: 'TEXT', content: 'Navigation', order: 4 },
          { key: 'footer_connect_heading', label: 'Footer Connect Heading', blockType: 'TEXT', content: 'Connect', order: 5 },
          { key: 'footer_copyright', label: 'Copyright Notice', blockType: 'TEXT', content: 'All rights reserved.', order: 6 },
          { key: 'back_to_top', label: 'Back to Top Label', blockType: 'BUTTON', content: 'Back to Top', order: 7 },
        ],
      },
    ],
  },
  {
    slug: 'home',
    title: 'Home',
    metaTitle: 'Data & Full-Stack Engineering Portfolio',
    metaDescription: 'Personal engineering portfolio showcasing full-stack software, data engineering, manufacturing automation, industrial analytics, and applied AI.',
    isVisible: true,
    order: 1,
    sections: [
      {
        key: 'hero',
        title: 'Hero Introduction',
        subtitle: 'Primary engineering identity and action links.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Hero Eyebrow', blockType: 'TEXT', content: 'PORTFOLIO // ENGINEERING SYSTEMS', order: 1 },
          { key: 'intro_lead', label: 'Professional Introduction', blockType: 'MULTILINE', content: 'Designing and delivering end-to-end web applications, resilient data pipelines, industrial analytics workflows, and practical AI integrations.', order: 2 },
          { key: 'primary_cta', label: 'Primary CTA Label', blockType: 'BUTTON', content: 'View Projects', order: 3 },
          { key: 'secondary_cta', label: 'Secondary CTA Label', blockType: 'BUTTON', content: 'Contact Me', order: 4 },
          { key: 'resume_cta', label: 'Resume CTA Label', blockType: 'BUTTON', content: 'Download Resume', order: 5 },
          { key: 'hero_visual_caption', label: 'Hero Visual Caption', blockType: 'TEXT', content: 'Interactive System Topology & Architecture Viewport', order: 6 },
        ],
      },
      {
        key: 'specializations',
        title: 'Core Engineering Disciplines',
        subtitle: 'Technical domains spanning application software, data platforms, and industrial automation.',
        order: 2,
        blocks: [
          { key: 'section_eyebrow', label: 'Disciplines Eyebrow', blockType: 'TEXT', content: 'CAPABILITIES', order: 1 },
          { key: 'section_heading', label: 'Disciplines Heading', blockType: 'TEXT', content: 'Engineering Specializations', order: 2 },
          { key: 'section_description', label: 'Disciplines Description', blockType: 'MULTILINE', content: 'Combining full-stack software engineering, relational database architecture, ETL orchestration, and applied machine learning.', order: 3 },
        ],
      },
      {
        key: 'highlights',
        title: 'Professional Highlights',
        subtitle: 'Verified engineering focus areas and foundational pillars.',
        order: 3,
        blocks: [
          { key: 'section_eyebrow', label: 'Highlights Eyebrow', blockType: 'TEXT', content: 'OVERVIEW', order: 1 },
          { key: 'section_heading', label: 'Highlights Heading', blockType: 'TEXT', content: 'Architecture Across the Stack', order: 2 },
          { key: 'empty_highlights_note', label: 'Highlights Empty State', blockType: 'MULTILINE', content: 'Verified profile highlights can be curated and published from the Admin Dashboard or inline editor.', order: 3 },
        ],
      },
    ],
  },
  {
    slug: 'about',
    title: 'About Me',
    metaTitle: 'About — Data & Full-Stack Engineering Professional',
    metaDescription: 'Professional biography, technical background, engineering philosophy, and problem-solving approach.',
    isVisible: true,
    order: 2,
    sections: [
      {
        key: 'header',
        title: 'About Header',
        subtitle: 'Introduction to engineering philosophy and career direction.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'About Eyebrow', blockType: 'TEXT', content: 'PROFILE & PHILOSOPHY', order: 1 },
          { key: 'heading', label: 'About Heading', blockType: 'TEXT', content: 'Engineering Software, Data Systems & Industrial Intelligence', order: 2 },
          { key: 'subtitle', label: 'About Subtitle', blockType: 'MULTILINE', content: 'A structured overview of my technical background, system design principles, and focus across data engineering and full-stack software.', order: 3 },
        ],
      },
      {
        key: 'narrative',
        title: 'Engineering Narrative',
        subtitle: 'Editable biography, philosophy, and aspirations.',
        order: 2,
        blocks: [
          { key: 'biography_heading', label: 'Biography Heading', blockType: 'TEXT', content: 'Professional Biography', order: 1 },
          { key: 'biography_body', label: 'Biography Content', blockType: 'RICHTEXT', content: '<p>I work across full-stack application development, data engineering, manufacturing automation, and applied artificial intelligence. My focus is building dependable software backed by clean relational databases, observable data pipelines, and thoughtful user interfaces.</p>', order: 2 },
          { key: 'journey_heading', label: 'Career Journey Heading', blockType: 'TEXT', content: 'Technical Background & Career Journey', order: 3 },
          { key: 'journey_body', label: 'Career Journey Content', blockType: 'RICHTEXT', content: '<p>Across software engineering, database development, and industrial analytics, I bridge operational data sources with modern web applications and predictive workflows.</p>', order: 4 },
          { key: 'philosophy_heading', label: 'Philosophy Heading', blockType: 'TEXT', content: 'Engineering Philosophy & Problem-Solving Approach', order: 5 },
          { key: 'philosophy_body', label: 'Philosophy Content', blockType: 'RICHTEXT', content: '<p>Prioritize clear system boundaries, measurable reliability, normalized data models, and maintainable architecture over unnecessary complexity.</p>', order: 6 },
          { key: 'aspirations_heading', label: 'Aspirations Heading', blockType: 'TEXT', content: 'Engineering Interests & Career Aspirations', order: 7 },
          { key: 'aspirations_body', label: 'Aspirations Content', blockType: 'RICHTEXT', content: '<p>Continuing to architect scalable data platforms, intelligent manufacturing analytics, and production-grade full-stack applications on cloud infrastructure.</p>', order: 8 },
        ],
      },
    ],
  },
  {
    slug: 'experience',
    title: 'Experience',
    metaTitle: 'Professional Experience',
    metaDescription: 'Verified career timeline, engineering roles, responsibilities, and technologies.',
    isVisible: true,
    order: 3,
    sections: [
      {
        key: 'header',
        title: 'Experience Header',
        subtitle: 'Timeline of verified professional roles and engineering contributions.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Experience Eyebrow', blockType: 'TEXT', content: 'CAREER TIMELINE', order: 1 },
          { key: 'heading', label: 'Experience Heading', blockType: 'TEXT', content: 'Professional Experience', order: 2 },
          { key: 'subtitle', label: 'Experience Subtitle', blockType: 'MULTILINE', content: 'Verified roles, technical responsibilities, system architectures delivered, and technologies applied.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'Experience Timeline Ready for Verified Entries', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'No unverified roles are pre-populated. Add and publish verified experience records through the Admin Dashboard.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'skills',
    title: 'Technical Skills',
    metaTitle: 'Technical Skills & Stack',
    metaDescription: 'Categorized technical capabilities across languages, frameworks, databases, data engineering, AI, and cloud.',
    isVisible: true,
    order: 4,
    sections: [
      {
        key: 'header',
        title: 'Skills Header',
        subtitle: 'Organized engineering capability matrix.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Skills Eyebrow', blockType: 'TEXT', content: 'TECHNICAL MATRIX', order: 1 },
          { key: 'heading', label: 'Skills Heading', blockType: 'TEXT', content: 'Technologies & Engineering Stack', order: 2 },
          { key: 'subtitle', label: 'Skills Subtitle', blockType: 'MULTILINE', content: 'Tools, languages, databases, data engineering platforms, and cloud technologies used in production workflows.', order: 3 },
        ],
      },
    ],
  },
  {
    slug: 'projects',
    title: 'Projects',
    metaTitle: 'Projects & Case Studies',
    metaDescription: 'Engineering projects, system architectures, case studies, and interactive demonstrations.',
    isVisible: true,
    order: 5,
    sections: [
      {
        key: 'header',
        title: 'Projects Header',
        subtitle: 'Architectural case studies and interactive demonstrations.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Projects Eyebrow', blockType: 'TEXT', content: 'SELECTED WORK', order: 1 },
          { key: 'heading', label: 'Projects Heading', blockType: 'TEXT', content: 'Engineering Projects & Case Studies', order: 2 },
          { key: 'subtitle', label: 'Projects Subtitle', blockType: 'MULTILINE', content: 'Full-stack applications, data pipelines, industrial analytics dashboards, and applied AI systems.', order: 3 },
        ],
      },
      {
        key: 'empty_state',
        title: 'Projects Empty State',
        subtitle: 'Configurable empty state shown when no projects are published yet.',
        order: 2,
        blocks: [
          { key: 'empty_badge', label: 'Empty State Badge', blockType: 'BADGE', content: 'CURATION IN PROGRESS', order: 1 },
          { key: 'empty_heading', label: 'Empty State Heading', blockType: 'TEXT', content: 'Project Case Studies Are Being Curated', order: 2 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Real engineering case studies, system architectures, and interactive embedded demonstrations will appear here as they are published from the Portfolio CMS.', order: 3 },
          { key: 'empty_cta', label: 'Empty State CTA', blockType: 'BUTTON', content: 'Explore Technical Stack', order: 4 },
        ],
      },
    ],
  },
  {
    slug: 'education',
    title: 'Education',
    metaTitle: 'Education & Academic Foundation',
    metaDescription: 'Academic qualifications, specializations, and supporting credentials.',
    isVisible: true,
    order: 6,
    sections: [
      {
        key: 'header',
        title: 'Education Header',
        subtitle: 'Academic degrees, specializations, and coursework.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Education Eyebrow', blockType: 'TEXT', content: 'ACADEMIC BACKGROUND', order: 1 },
          { key: 'heading', label: 'Education Heading', blockType: 'TEXT', content: 'Education & Foundation', order: 2 },
          { key: 'subtitle', label: 'Education Subtitle', blockType: 'MULTILINE', content: 'Formal academic degrees, technical specializations, and documented scholastic milestones.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'Academic Records Ready to Publish', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Add verified degree records and supporting documents via the Admin Dashboard.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'certifications',
    title: 'Certifications',
    metaTitle: 'Certifications & Continuous Learning',
    metaDescription: 'Verified industry certifications, credentials, and specialized training.',
    isVisible: true,
    order: 7,
    sections: [
      {
        key: 'header',
        title: 'Certifications Header',
        subtitle: 'Verified credentials and structured learning records.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Certifications Eyebrow', blockType: 'TEXT', content: 'CREDENTIALS', order: 1 },
          { key: 'heading', label: 'Certifications Heading', blockType: 'TEXT', content: 'Certifications & Learning', order: 2 },
          { key: 'subtitle', label: 'Certifications Subtitle', blockType: 'MULTILINE', content: 'Verified technical credentials, issuing authorities, completion dates, and credential IDs.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'No Certifications Published Yet', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Upload certificates, PDFs, and verification links from the Admin Dashboard.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'achievements',
    title: 'Achievements',
    metaTitle: 'Achievements & Milestones',
    metaDescription: 'Verified professional milestones, engineering accomplishments, and measurable impact.',
    isVisible: true,
    order: 8,
    sections: [
      {
        key: 'header',
        title: 'Achievements Header',
        subtitle: 'Verifiable recognitions and engineering milestones.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Achievements Eyebrow', blockType: 'TEXT', content: 'MILESTONES', order: 1 },
          { key: 'heading', label: 'Achievements Heading', blockType: 'TEXT', content: 'Engineering Achievements & Impact', order: 2 },
          { key: 'subtitle', label: 'Achievements Subtitle', blockType: 'MULTILINE', content: 'Documented technical accomplishments, awards, and verified business or operational outcomes.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'Verified Achievements Will Appear Here', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Publish real, verifiable milestones and awards from the Admin Dashboard.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'github',
    title: 'GitHub Activity',
    metaTitle: 'GitHub & Development Activity',
    metaDescription: 'Live public GitHub repositories, language distribution, and engineering activity.',
    isVisible: true,
    order: 9,
    sections: [
      {
        key: 'header',
        title: 'GitHub Activity Header',
        subtitle: 'Live repository telemetry sourced directly from the GitHub API.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'GitHub Eyebrow', blockType: 'TEXT', content: 'OPEN SOURCE & CODE', order: 1 },
          { key: 'heading', label: 'GitHub Heading', blockType: 'TEXT', content: 'GitHub & Development Activity', order: 2 },
          { key: 'subtitle', label: 'GitHub Subtitle', blockType: 'MULTILINE', content: 'Real-time public repositories, language breakdown, and recent activity synchronized from GitHub.', order: 3 },
        ],
      },
    ],
  },
  {
    slug: 'blog',
    title: 'Technical Insights',
    metaTitle: 'Technical Insights & Engineering Blog',
    metaDescription: 'Articles on data engineering, full-stack systems, databases, manufacturing technology, AI, and cloud.',
    isVisible: true,
    order: 10,
    sections: [
      {
        key: 'header',
        title: 'Blog Header',
        subtitle: 'Architecture notes and technical deep dives.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Blog Eyebrow', blockType: 'TEXT', content: 'TECHNICAL WRITING', order: 1 },
          { key: 'heading', label: 'Blog Heading', blockType: 'TEXT', content: 'Technical Insights & Field Notes', order: 2 },
          { key: 'subtitle', label: 'Blog Subtitle', blockType: 'MULTILINE', content: 'Engineering write-ups covering data pipelines, full-stack architecture, industrial automation, computer vision, and cloud systems.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'No Articles Published Yet', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Author and publish technical articles directly from the CMS rich-text editor.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'hobbies',
    title: 'Hobbies & Interests',
    metaTitle: 'Hobbies & Personal Interests',
    metaDescription: 'Personal pursuits, technical curiosities, and creative interests.',
    isVisible: true,
    order: 11,
    sections: [
      {
        key: 'header',
        title: 'Hobbies Header',
        subtitle: 'Interests outside core day-to-day engineering deliverables.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Hobbies Eyebrow', blockType: 'TEXT', content: 'BEYOND WORK', order: 1 },
          { key: 'heading', label: 'Hobbies Heading', blockType: 'TEXT', content: 'Hobbies & Personal Interests', order: 2 },
          { key: 'subtitle', label: 'Hobbies Subtitle', blockType: 'MULTILINE', content: 'Interests, exploration areas, and activities added and managed dynamically.', order: 3 },
          { key: 'empty_title', label: 'Empty State Title', blockType: 'TEXT', content: 'Hobbies & Interests Not Added Yet', order: 4 },
          { key: 'empty_description', label: 'Empty State Description', blockType: 'MULTILINE', content: 'Add personal hobbies with images and descriptions through the Admin Dashboard.', order: 5 },
        ],
      },
    ],
  },
  {
    slug: 'contact',
    title: 'Contact',
    metaTitle: 'Contact & Collaboration Enquiries',
    metaDescription: 'Send a direct enquiry for engineering collaboration, consulting, or professional opportunities.',
    isVisible: true,
    order: 12,
    sections: [
      {
        key: 'header',
        title: 'Contact Header',
        subtitle: 'Direct channels for engineering collaboration and opportunities.',
        order: 1,
        blocks: [
          { key: 'eyebrow', label: 'Contact Eyebrow', blockType: 'TEXT', content: 'GET IN TOUCH', order: 1 },
          { key: 'heading', label: 'Contact Heading', blockType: 'TEXT', content: 'Start an Engineering Conversation', order: 2 },
          { key: 'subtitle', label: 'Contact Subtitle', blockType: 'MULTILINE', content: 'Reach out regarding full-stack development, data engineering architecture, industrial analytics, or professional roles.', order: 3 },
          { key: 'form_heading', label: 'Form Heading', blockType: 'TEXT', content: 'Direct Enquiry Form', order: 4 },
          { key: 'submit_label', label: 'Submit Button Label', blockType: 'BUTTON', content: 'Send Enquiry', order: 5 },
        ],
      },
    ],
  },
];

const HEADER_NAV = [
  { label: 'Home', path: '/', order: 1, pageSlug: 'home' },
  { label: 'About', path: '/about', order: 2, pageSlug: 'about' },
  { label: 'Experience', path: '/experience', order: 3, pageSlug: 'experience' },
  { label: 'Skills', path: '/skills', order: 4, pageSlug: 'skills' },
  { label: 'Projects', path: '/projects', order: 5, pageSlug: 'projects' },
  { label: 'Education', path: '/education', order: 6, pageSlug: 'education' },
  { label: 'Insights', path: '/blog', order: 7, pageSlug: 'blog' },
  { label: 'Contact', path: '/contact', order: 8, pageSlug: 'contact' },
];

const FOOTER_NAV = [
  { label: 'Home', path: '/', order: 1, pageSlug: 'home' },
  { label: 'About', path: '/about', order: 2, pageSlug: 'about' },
  { label: 'Projects', path: '/projects', order: 3, pageSlug: 'projects' },
  { label: 'Skills', path: '/skills', order: 4, pageSlug: 'skills' },
  { label: 'Certifications', path: '/certifications', order: 5, pageSlug: 'certifications' },
  { label: 'Achievements', path: '/achievements', order: 6, pageSlug: 'achievements' },
  { label: 'GitHub', path: '/github', order: 7, pageSlug: 'github' },
  { label: 'Insights', path: '/blog', order: 8, pageSlug: 'blog' },
  { label: 'Hobbies', path: '/hobbies', order: 9, pageSlug: 'hobbies' },
  { label: 'Contact', path: '/contact', order: 10, pageSlug: 'contact' },
];

async function seed() {
  console.log('Starting portfolio database seed...');

  const admin = await bootstrapAdmin();
  console.log(`Admin verified: ${admin.email}`);

  await prisma.siteSettings.upsert({
    where: { siteKey: 'default' },
    update: {},
    create: {
      siteKey: 'default',
      siteTitle: 'Data & Full-Stack Engineering Portfolio',
      metaDescription:
        'Dynamic full-stack portfolio CMS for Data & Full-Stack Engineering, Manufacturing Automation, Industrial Analytics, and Applied AI.',
      personalName: '',
      designation: 'Data & Full-Stack Engineering Professional',
      copyrightText: 'All rights reserved.',
      footerSummary:
        'Database-driven engineering portfolio built with React, Node.js, Express, Prisma, and PostgreSQL.',
      contactEmail: '',
      contactLocation: '',
      githubUsername: '',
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

  await prisma.personalInformation.upsert({
    where: { profileKey: 'primary' },
    update: {},
    create: {
      profileKey: 'primary',
      fullName: '',
      designation: 'Data & Full-Stack Engineering Professional',
      headline: 'Data & Full-Stack Engineering Professional',
      shortBio:
        'Engineering full-stack applications, automated data pipelines, industrial analytics systems, database architectures, and applied AI solutions.',
      longBio:
        'Specializing in Full-Stack Application Development, Data Engineering, Manufacturing Automation, Industrial Analytics, Database Development, Artificial Intelligence, Predictive Analytics, Cloud Technologies, and Software Engineering.',
      availabilityStatus: 'Available for Engineering & Data Architecture Opportunities',
      isAvailable: true,
      location: '',
      email: '',
      specializations: SPECIALIZATIONS,
      highlights: [],
    },
  });

  // Seed pages, sections, and content blocks idempotently
  const pageIdBySlug = {};
  for (const pageSeed of PAGES_SEED) {
    const page = await prisma.sitePage.upsert({
      where: { slug: pageSeed.slug },
      update: {
        title: pageSeed.title,
        order: pageSeed.order,
      },
      create: {
        slug: pageSeed.slug,
        title: pageSeed.title,
        metaTitle: pageSeed.metaTitle,
        metaDescription: pageSeed.metaDescription,
        status: 'PUBLISHED',
        isVisible: pageSeed.isVisible,
        order: pageSeed.order,
      },
    });
    pageIdBySlug[page.slug] = page.id;

    for (const secSeed of pageSeed.sections) {
      const section = await prisma.contentSection.upsert({
        where: {
          pageId_key: {
            pageId: page.id,
            key: secSeed.key,
          },
        },
        update: {},
        create: {
          pageId: page.id,
          key: secSeed.key,
          title: secSeed.title,
          subtitle: secSeed.subtitle,
          status: 'PUBLISHED',
          isVisible: true,
          order: secSeed.order,
        },
      });

      for (const blkSeed of secSeed.blocks) {
        await prisma.contentBlock.upsert({
          where: {
            sectionId_key: {
              sectionId: section.id,
              key: blkSeed.key,
            },
          },
          update: {},
          create: {
            sectionId: section.id,
            key: blkSeed.key,
            label: blkSeed.label,
            blockType: blkSeed.blockType,
            content: blkSeed.content,
            status: 'PUBLISHED',
            isVisible: true,
            order: blkSeed.order,
          },
        });
      }
    }
  }

  // Seed Navigation items if empty for that location
  const existingHeaderNav = await prisma.navigationItem.count({ where: { location: 'HEADER' } });
  if (existingHeaderNav === 0) {
    for (const item of HEADER_NAV) {
      await prisma.navigationItem.create({
        data: {
          location: 'HEADER',
          label: item.label,
          path: item.path,
          order: item.order,
          isVisible: true,
          pageId: pageIdBySlug[item.pageSlug] || null,
        },
      });
    }
  }

  const existingFooterNav = await prisma.navigationItem.count({ where: { location: 'FOOTER' } });
  if (existingFooterNav === 0) {
    for (const item of FOOTER_NAV) {
      await prisma.navigationItem.create({
        data: {
          location: 'FOOTER',
          label: item.label,
          path: item.path,
          order: item.order,
          isVisible: true,
          pageId: pageIdBySlug[item.pageSlug] || null,
        },
      });
    }
  }

  // Seed Skill Categories and verified initial skills (no arbitrary proficiency percentages)
  for (const catSeed of SKILL_CATEGORIES) {
    const category = await prisma.skillCategory.upsert({
      where: { slug: catSeed.slug },
      update: {},
      create: {
        name: catSeed.name,
        slug: catSeed.slug,
        description: catSeed.description,
        isVisible: true,
        order: catSeed.order,
      },
    });

    for (let i = 0; i < catSeed.skills.length; i += 1) {
      const skillName = catSeed.skills[i];
      await prisma.skill.upsert({
        where: {
          categoryId_name: {
            categoryId: category.id,
            name: skillName,
          },
        },
        update: {},
        create: {
          categoryId: category.id,
          name: skillName,
          description: '',
          isVisible: true,
          order: i + 1,
        },
      });
    }
  }

  // Seed Blog Categories
  for (const blogCat of BLOG_CATEGORIES) {
    await prisma.blogCategory.upsert({
      where: { slug: blogCat.slug },
      update: {},
      create: {
        name: blogCat.name,
        slug: blogCat.slug,
        order: blogCat.order,
      },
    });
  }

  // Seed hidden placeholder SocialLinks ready to be configured in Admin
  const existingSocialCount = await prisma.socialLink.count();
  if (existingSocialCount === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: 'LinkedIn',
          label: 'LinkedIn',
          url: '',
          iconName: 'linkedin',
          isVisible: false,
          order: 1,
        },
        {
          platform: 'GitHub',
          label: 'GitHub',
          url: '',
          iconName: 'github',
          isVisible: false,
          order: 2,
        },
      ],
    });
  }

  console.log('Seed completed cleanly. Projects, Experience, Education, Certifications, Achievements, BlogPosts, and Hobbies remain empty.');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
