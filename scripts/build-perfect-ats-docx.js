import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generador maestro del CV ATS de Andrés Eduardo Brochero Álvarez
 * Basado en la información oficial de su perfil profesional de LinkedIn (https://www.linkedin.com/in/aebrochero/)
 * Permite personalización dinámica completa según la oferta laboral:
 * - Subtítulo / Headline adaptado
 * - Professional Summary adaptado
 * - Core Skills reordenadas y destacadas con las keywords ATS de la oferta
 */
export function buildAndresAtsDocx(customization = {}) {
  const {
    customSubtitle = 'Frontend Developer & AI/SDD Specialist | Next.js, React, TypeScript, Tailwind CSS | Full Stack (Node.js & PostgreSQL) | AI Agents (Cursor/Antigravity) | Playwright | Cloud (AWS/GCP)',
    customSummary = null,
    highlightedSkills = null,
  } = customization;

  const summary =
    customSummary ||
    'Frontend & Full Stack Developer (Mechatronics Engineer) and AI Supervisor & Analyst with 4+ years of software engineering experience, specializing in building modern, accessible, responsive, and high-performance web applications. Core expertise in Next.js (App Router, Server Actions, SSR), React.js, TypeScript, and Tailwind CSS, with a strong emphasis on modular component architecture, web accessibility (WCAG 2.2), and performance optimization. Brings 1.5 years of specialized experience in AI Agents, Custom Agent Skills, Cursor, and Google Antigravity, acting as an AI Supervisor & Analyst applying engineering best practices and Spec-Driven Development (SDD). Proven track record building REST APIs, BFF layers, and server-side logic using Node.js, Server Actions, and PHP with PostgreSQL and MySQL, backed by 3 years of experience using Postman and Insomnia for API request testing, 2 years in Moodle LMS and GLPI ITSM, extensive IT & Software Programming Ticket Resolution (User Stories [US] & Issues [IS]), Playwright/Vitest/Jest testing, and 1 year of Cloud & Infrastructure engineering on GCP and AWS. Bilingual in Spanish (Native) and English (Full Professional Proficiency).';

  const FONT_FAMILY = 'Calibri';
  const COLOR_NAVY = '1E3A8A';
  const COLOR_BLUE = '2563EB';
  const COLOR_DARK = '111827';
  const COLOR_MUTED = '4B5563';
  const COLOR_BODY = '374151';

  function sectionHeader(title) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 180, after: 70 },
      border: {
        bottom: {
          color: COLOR_NAVY,
          space: 4,
          value: BorderStyle.SINGLE,
          size: 8,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          size: 21, // 10.5pt
          color: COLOR_NAVY,
          font: FONT_FAMILY,
        }),
      ],
    });
  }

  function roleHeader(titleCompany, dates) {
    return new Paragraph({
      spacing: { before: 110, after: 30 },
      children: [
        new TextRun({
          text: titleCompany,
          bold: true,
          size: 20, // 10pt
          color: COLOR_DARK,
          font: FONT_FAMILY,
        }),
        new TextRun({
          text: `   |   ${dates}`,
          italics: true,
          size: 19, // 9.5pt
          color: COLOR_MUTED,
          font: FONT_FAMILY,
        }),
      ],
    });
  }

  function contextParagraph(text) {
    return new Paragraph({
      spacing: { before: 20, after: 50 },
      children: [
        new TextRun({
          text,
          italics: true,
          size: 18, // 9pt
          color: COLOR_MUTED,
          font: FONT_FAMILY,
        }),
      ],
    });
  }

  function bullet(boldLabel, text) {
    return new Paragraph({
      bullet: { level: 0 },
      spacing: { before: 25, after: 25 },
      children: [
        new TextRun({
          text: boldLabel + ' ',
          bold: true,
          size: 19, // 9.5pt
          color: COLOR_DARK,
          font: FONT_FAMILY,
        }),
        new TextRun({
          text,
          size: 19,
          color: COLOR_BODY,
          font: FONT_FAMILY,
        }),
      ],
    });
  }

  function bodyParagraph(text) {
    return new Paragraph({
      spacing: { before: 50, after: 70 },
      children: [
        new TextRun({
          text,
          size: 19, // 9.5pt
          color: COLOR_BODY,
          font: FONT_FAMILY,
        }),
      ],
    });
  }

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 864, right: 864 }, // 0.5in top/bottom, 0.6in left/right
          },
        },
        children: [
          // ==========================================
          // 1. HEADER (NAME & CONTACT)
          // ==========================================
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 30, before: 0 },
            children: [
              new TextRun({
                text: 'ANDRÉS EDUARDO BROCHERO ÁLVAREZ',
                bold: true,
                size: 34, // 17pt
                color: COLOR_NAVY,
                font: FONT_FAMILY,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 50, before: 0 },
            children: [
              new TextRun({
                text: customSubtitle,
                bold: true,
                size: 20, // 10pt
                color: COLOR_BLUE,
                font: FONT_FAMILY,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120, before: 0 },
            children: [
              new TextRun({
                text: 'Pereira, Risaralda, Colombia (Open to Remote, Hybrid & On-site)   |   +57 312 508 6035\naebrochero@utp.edu.co   |   andresaws9401@gmail.com   |   LinkedIn: linkedin.com/in/aebrochero   |   GitHub: github.com/aebrochero',
                size: 18, // 9pt
                color: COLOR_MUTED,
                font: FONT_FAMILY,
              }),
            ],
          }),

          // ==========================================
          // 2. PROFESSIONAL SUMMARY
          // ==========================================
          sectionHeader('Professional Summary'),
          bodyParagraph(summary),

          // ==========================================
          // 3. CORE TECHNICAL & PROFESSIONAL SKILLS
          // ==========================================
          sectionHeader('Core Technical & Professional Skills'),
          bullet(
            'Frontend Engineering (Core Focus):',
            highlightedSkills?.frontend ||
              'Next.js (App Router, Server Actions, Route Handlers, SSR/SSG), React.js, TypeScript, JavaScript (ES6+), Tailwind CSS, HTML5, CSS3, Framer Motion, Figma, Responsive Web Design, Modular Component Architecture.'
          ),
          bullet(
            'AI Agents, SDD & Agentic Engineering (1.5 Years):',
            highlightedSkills?.ai ||
              'AI Supervisor & Analyst, Spec-Driven Development (SDD), AI Agents Orchestration, Custom Agent Skills Authoring, Cursor IDE, Google Antigravity, Google Gemini API Integration, AI Code Auditing & Best Practices.'
          ),
          bullet(
            'Full Stack, Backend, Databases & API Testing:',
            highlightedSkills?.backend ||
              'Node.js, REST APIs, Web Services API, Backend-For-Frontend (BFF), Postman & Insomnia (3 Years — API Request Testing, Payload & Auth Debugging), PostgreSQL, MySQL, PhpMyAdmin, PHP.'
          ),
          bullet(
            'LMS, ITSM & Ticket Resolution (US / IS):',
            highlightedSkills?.itsm ||
              'Moodle LMS & GLPI IT Service Management (2 Years — Custom Plugins, Modules & Administration), IT & Software Programming Ticket Resolution, User Stories (US) & Issues (IS) Lifecycle Management.'
          ),
          bullet(
            'Testing, Quality & Accessibility (a11y):',
            highlightedSkills?.testing ||
              'Playwright (End-to-End Testing), Vitest, Jest, React Testing Library, Web Accessibility (WCAG 2.2 Compliance), Core Web Vitals Optimization, Zod Schema Validation, DOMPurify Sanitization.'
          ),
          bullet(
            'Cloud, DevOps & Infrastructure (1 Year):',
            highlightedSkills?.cloud ||
              'Google Cloud Platform (GCP), Amazon Web Services (AWS), Docker, GitLab CI/CD Pipelines, Linux Server Administration, Nginx, WordPress, ScraperAPI, PowerShell & Cronjobs.'
          ),
          bullet(
            'Languages:',
            'Spanish (Native or Bilingual Proficiency), English (Full Professional Proficiency).'
          ),

          // ==========================================
          // 4. PROFESSIONAL EXPERIENCE
          // ==========================================
          sectionHeader('Professional Experience'),

          // ROLE 1: SENA - Frontend Developer
          roleHeader(
            'Frontend Developer & AI / SDD Workflow Specialist | Servicio Nacional de Aprendizaje (SENA)',
            'Feb 2025 – Present | Dosquebradas, Risaralda, Colombia'
          ),
          contextParagraph(
            'Frontend Developer on the engineering team building the Betowa ecosystem (SENA / Sofia Plus national platform), contributing to three mission-critical web applications: Oferta Sofia Plus, Admin Betowa, and Selección Betowa. Stack: Next.js, React.js, TypeScript, Tailwind CSS, Node.js, PostgreSQL, Cursor, Antigravity, AI Agents & Skills, SDD, Postman, Insomnia, Playwright, Vitest, Jest.'
          ),
          bullet(
            'Modern Frontend Architecture:',
            'Built responsive, accessible, and high-performance web applications using Next.js (App Router, Server Actions, SSR), React.js, TypeScript, and Tailwind CSS with modular component architecture.'
          ),
          bullet(
            'AI Supervision, Agentic Workflows & Spec-Driven Development (SDD) (1.5 Years Exp.):',
            'Acted as AI Supervisor & Analyst leveraging Cursor, Google Antigravity, AI Agents, and custom Agent Skills under Spec-Driven Development (SDD) methodology to accelerate feature delivery while enforcing strict architectural, security, and clean-code best practices.'
          ),
          bullet(
            'Oferta Sofia Plus (Public Educational Offer & Student Enrollment):',
            'Developed public catalog search, course discovery, registration workflows, secure authentication integration, and document processing with strict input validation (Zod) and XSS sanitization (DOMPurify).'
          ),
          bullet(
            'Admin Betowa (Back-Office Administration Portal):',
            'Created modular administrative dashboards, interactive data tables, rich-text document management (Lexical & TipTap), and granular role-based access controls (RBAC).'
          ),
          bullet(
            'Selección Betowa (Applicant Examination & Assessment Engine):',
            'Implemented a resilient, timed 20-question evaluation engine with real-time state management and fluid animations (Framer Motion) for high-concurrency nationwide applicant testing.'
          ),
          bullet(
            'User Stories (US), Issues (IS) & API Testing (Postman / Insomnia):',
            'Delivered end-to-end programming tickets across Agile sprints—implementing User Stories (US) and resolving technical Issues (IS)/bugs—while executing rigorous REST API request testing and contract verification with Postman and Insomnia (3 years total experience).'
          ),
          bullet(
            'Accessibility (WCAG 2.2), Automated Testing & CI/CD:',
            'Ensured WCAG 2.2 accessibility compliance and optimized Core Web Vitals; implemented automated E2E tests using Playwright and component/unit tests with Vitest, Jest, and Testing Library; connected Node.js Server Actions and REST APIs with PostgreSQL; automated deployments via GitLab CI/CD.'
          ),

          // ROLE 2: SENA - Backend Developer
          roleHeader(
            'Backend Developer (Desarrollador de Back-End) | Servicio Nacional de Aprendizaje (SENA)',
            'Feb 2024 – Dec 2024 | Dosquebradas, Risaralda, Colombia'
          ),
          contextParagraph(
            'Backend software engineer responsible for the development, customization, and database maintenance of the institutional LMS Zajuna platform. Stack: PHP, Moodle (2 Years exp.), PostgreSQL, Postman/Insomnia, AI-Assisted Development, Data Analytics, Technical Documentation.'
          ),
          bullet(
            'Moodle LMS Plugins & Modules (Zajuna):',
            'Designed, developed, and maintained custom plugins and new functional modules for the LMS Zajuna learning management platform using PHP and Moodle architecture (part of 2 years of specialized Moodle & GLPI experience).'
          ),
          bullet(
            'Programming Ticket Resolution (US & IS) & API Verification:',
            'Resolved backend programming tickets, functional User Stories (US), and production Issues (IS), testing web service endpoints and payloads with Postman and Insomnia.'
          ),
          bullet(
            'Academic Data Analysis & PostgreSQL Management:',
            'Engineered web modules and reporting interfaces oriented toward data analysis and performance tracking of instructors and learners; managed and queried relational databases using PostgreSQL alongside technical documentation.'
          ),

          // ROLE 3: Servitel - Software Developer
          roleHeader(
            'Software Developer (Desarrollador de Software) | Servitel',
            'Mar 2021 – Feb 2024 (3 Years) | Pereira, Risaralda, Colombia (Remote)'
          ),
          contextParagraph(
            'Full-cycle Software Developer and infrastructure administrator managing client applications, relational databases, ITSM platforms, and cloud/development servers. Stack: PHP, MySQL, PhpMyAdmin, GLPI & Moodle (2 Years), Postman/Insomnia (3 Years), Google Cloud Platform (GCP), WordPress.'
          ),
          bullet(
            'Software Development & API Request Testing (Postman / Insomnia):',
            'Developed, enhanced, and maintained web applications and backend business logic in PHP for Servitel and its portfolio of enterprise clients, utilizing Postman and Insomnia to test HTTP requests, webhooks, and API endpoints.'
          ),
          bullet(
            'ITSM (GLPI), Moodle & Ticket Resolution (IT / Programming US & IS):',
            'Implemented, customized, and administered GLPI IT Service Management and Moodle environments (2 years of experience), leading end-to-end resolution of IT infrastructure tickets, software programming Issues (IS), and client User Stories (US).'
          ),
          bullet(
            'Database Administration (MySQL):',
            'Executed ongoing database administration, query optimization, backups, and schema maintenance for client MySQL databases utilizing PhpMyAdmin.'
          ),
          bullet(
            'Cloud & Development Server Administration:',
            'Administered development servers and Google Cloud infrastructure, overseeing deployment pipelines, hosting environments, and corporate/client web portals via WordPress.'
          ),

          // ROLE 4: Earlier Roles
          roleHeader(
            'Earlier Professional Experience | Operations & Academic IT',
            '2014 – 2019'
          ),
          bullet(
            'Assistant Manager (Gerente Asistente) — Coppel S.A. de C.V. (Aug 2017 – Apr 2019 | Mexico City):',
            'Directed goal-oriented retail operations under high-pressure environments, leading staff training and retention, inventory shrinkage control, sales supervision, and customer satisfaction.'
          ),
          bullet(
            'IT Lab Monitor (Monitor) — Universidad Tecnológica de Pereira (Aug 2014 – Jun 2016 | Pereira, Colombia):',
            'Managed computer systems laboratories and IT educational resources supporting university faculty and students.'
          ),

          // ==========================================
          // 5. FEATURED TECHNICAL PROJECTS
          // ==========================================
          sectionHeader('Featured Technical Projects'),
          bullet(
            'Job Hunter & ATS Tailor Automation:',
            'Automated job prospecting and ATS tailoring platform built with Spec-Driven Development (SDD), AI Agents & Custom Skills, Node.js (ES Modules), ScraperAPI (anti-bot extraction), Google Gemini API (AI scoring & keyword matching), dynamic .docx generation, and automated cron scheduling.'
          ),

          // ==========================================
          // 6. EDUCATION
          // ==========================================
          sectionHeader('Education'),
          bodyParagraph(
            'B.S. in Mechatronics Engineering (Ingeniero en Mecatrónica) — Universidad Tecnológica de Pereira (UTP), Risaralda, Colombia (2011 – 2016)\nEngineering by propaedeutic cycles integrating electrical, electronics, mechanical, and software engineering principles for complex problem solving and technological innovation.'
          ),

          // ==========================================
          // 7. ATS KEYWORD TOKENS
          // ==========================================
          sectionHeader('ATS Keyword Bank'),
          bodyParagraph(
            '[ATS KEYWORDS]: Next.js, React.js, TypeScript, JavaScript, Node.js, PostgreSQL, Tailwind CSS, HTML5, CSS3, App Router, Server Actions, SSR, AI Agents (1.5 Years), Agent Skills, Cursor, Google Antigravity, AI Supervisor & Analyst, Spec-Driven Development (SDD), REST APIs, Web Services API, Postman (3 Years), Insomnia (3 Years), API Testing, Moodle (2 Years), GLPI (2 Years), IT & Programming Ticket Resolution, User Stories (US), Issues (IS), Playwright, Vitest, Jest, React Testing Library, WCAG 2.2 Accessibility, Figma, Framer Motion, Zod, DOMPurify, Lexical, TipTap, PHP, MySQL, PhpMyAdmin, Google Cloud Platform (GCP), Amazon Web Services (AWS), Docker, GitLab CI/CD, Linux, PowerShell, Cronjobs, Google Gemini API, ScraperAPI, Full Stack Development, Technical Documentation, Bilingual English.'
          ),
        ],
      },
    ],
  });
}

// Si se ejecuta directamente (`pnpm run build:cv`), actualiza el archivo base del repositorio
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) {
  async function generateAll() {
    const doc = buildAndresAtsDocx();
    const buffer = await Packer.toBuffer(doc);

    const baseCvDir = path.resolve(__dirname, '..', 'base_cv');
    if (!fs.existsSync(baseCvDir)) {
      fs.mkdirSync(baseCvDir, { recursive: true });
    }

    const targetPath = path.join(baseCvDir, 'CV_ATS_Base.docx');
    fs.writeFileSync(targetPath, buffer);
    console.log(`✅ Base ATS CV written to: ${targetPath} (${buffer.length} bytes)`);
  }

  generateAll().catch((err) => {
    console.error('❌ Error generating base ATS CV:', err);
    process.exit(1);
  });
}
