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
    customSubtitle = 'Frontend Developer | Next.js, React, TypeScript, Tailwind CSS | Full Stack with Node.js & PostgreSQL | Testing (Playwright) | Cloud (AWS/GCP)',
    customSummary = null,
    highlightedSkills = null,
  } = customization;

  const summary =
    customSummary ||
    'Frontend & Full Stack Developer (Mechatronics Engineer) with 4+ years of software engineering experience, specializing in building modern, accessible, responsive, and high-performance web applications. Core expertise in Next.js (App Router, Server Actions, SSR), React.js, TypeScript, and Tailwind CSS, with a strong emphasis on modular component architecture, web accessibility (WCAG 2.2), and performance optimization. Proven track record building efficient REST APIs, Backend-For-Frontend (BFF) layers, and server-side logic using Node.js, Server Actions, and PHP, seamlessly integrated with PostgreSQL and MySQL for robust data management. Experienced in end-to-end testing with Playwright, component/unit testing with Vitest, Jest, and Testing Library, and 1 year of hands-on Cloud & Infrastructure engineering deploying services on Google Cloud Platform (GCP) and Amazon Web Services (AWS) using Docker and GitLab CI/CD pipelines. Passionate about turning complex requirements into intuitive user experiences through clean code, technical documentation, and active teamwork. Bilingual in Spanish (Native) and English (Full Professional Proficiency).';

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
            'Full Stack, Backend & Databases:',
            highlightedSkills?.backend ||
              'Node.js, REST APIs, Web Services API, Backend-For-Frontend (BFF), PostgreSQL, MySQL, PhpMyAdmin, PHP, Moodle (LMS Plugins & Modules), Server-Side Logic & Data Modeling.'
          ),
          bullet(
            'Testing, Quality & Accessibility (a11y):',
            highlightedSkills?.testing ||
              'Playwright (End-to-End Testing), Vitest, Jest, React Testing Library, Web Accessibility (WCAG 2.2 Compliance), Core Web Vitals Optimization, Zod Schema Validation, DOMPurify Sanitization.'
          ),
          bullet(
            'Cloud, DevOps & Infrastructure (1 Year):',
            highlightedSkills?.cloud ||
              'Google Cloud Platform (GCP), Amazon Web Services (AWS), Docker, GitLab CI/CD Pipelines, Linux Server Administration, Nginx, WordPress, GLPI IT Service Management, PowerShell & Cronjobs.'
          ),
          bullet(
            'AI, Automation & Engineering Practices:',
            highlightedSkills?.agile ||
              'Google Gemini API Integration, ScraperAPI, Automated Workflows, Technical Documentation, Executive Reporting, SOLID Principles, Clean Code, Agile / SCRUM Teamwork.'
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
            'Frontend Developer | Servicio Nacional de Aprendizaje (SENA)',
            'Feb 2025 – Present | Dosquebradas, Risaralda, Colombia'
          ),
          contextParagraph(
            'Frontend Developer on the engineering team building the Betowa ecosystem (SENA / Sofia Plus national platform), contributing to three mission-critical web applications: Oferta Sofia Plus, Admin Betowa, and Selección Betowa. Stack: Next.js, React.js, TypeScript, Tailwind CSS, Node.js, PostgreSQL, Playwright, Vitest, Jest.'
          ),
          bullet(
            'Modern Frontend Architecture:',
            'Built responsive, accessible, and high-performance web applications using Next.js (App Router, Server Actions, SSR), React.js, TypeScript, and Tailwind CSS with modular component architecture.'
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
            'Accessibility (WCAG 2.2) & UX Standards:',
            'Ensured WCAG 2.2 accessibility compliance, translated Figma designs into pixel-accurate responsive cross-device layouts, and optimized Core Web Vitals.'
          ),
          bullet(
            'Testing, CI/CD & Backend Integration:',
            'Implemented automated E2E tests using Playwright and component/unit tests with Vitest, Jest, and Testing Library; connected Node.js Server Actions and REST APIs with PostgreSQL; automated deployments via GitLab CI/CD.'
          ),

          // ROLE 2: SENA - Backend Developer
          roleHeader(
            'Backend Developer (Desarrollador de Back-End) | Servicio Nacional de Aprendizaje (SENA)',
            'Feb 2024 – Dec 2024 | Dosquebradas, Risaralda, Colombia'
          ),
          contextParagraph(
            'Backend software engineer responsible for the development, customization, and database maintenance of the institutional LMS Zajuna platform. Stack: PHP, Moodle, PostgreSQL, Data Analytics, Technical Documentation.'
          ),
          bullet(
            'LMS Zajuna Plugins & Modules:',
            'Designed, developed, and maintained custom plugins and new functional modules for the LMS Zajuna learning management platform using PHP and Moodle architecture.'
          ),
          bullet(
            'Academic Data Analysis Web Development:',
            'Engineered web modules and reporting interfaces oriented toward data analysis and performance tracking of instructors and learners across nationwide training programs.'
          ),
          bullet(
            'PostgreSQL Database Management & Documentation:',
            'Managed, queried, and maintained relational databases using PostgreSQL, while authoring comprehensive technical documentation and operational progress reports.'
          ),

          // ROLE 3: Servitel - Software Developer
          roleHeader(
            'Software Developer (Desarrollador de Software) | Servitel',
            'Mar 2021 – Feb 2024 (3 Years) | Pereira, Risaralda, Colombia (Remote)'
          ),
          contextParagraph(
            'Full-cycle Software Developer and infrastructure administrator managing client applications, relational databases, and cloud/development servers. Stack: PHP, MySQL, PhpMyAdmin, Google Cloud Platform (GCP), WordPress, GLPI.'
          ),
          bullet(
            'Software & Backend Development:',
            'Developed, enhanced, and maintained web applications and backend business logic in PHP for Servitel and its portfolio of enterprise clients.'
          ),
          bullet(
            'Database Administration (MySQL):',
            'Executed ongoing database administration, query optimization, backups, and schema maintenance for client MySQL databases utilizing PhpMyAdmin.'
          ),
          bullet(
            'Cloud & Development Server Administration:',
            'Administered development servers and Google Cloud infrastructure, overseeing deployment pipelines, hosting environments, and corporate/client web portals via WordPress.'
          ),
          bullet(
            'ITSM Implementation (GLPI) & Technical Support:',
            'Implemented and customized GLPI IT service management software for clients, managing user support workflows and ticket resolution.'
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
            'Automated job prospecting and ATS tailoring platform built with Node.js (ES Modules), ScraperAPI (anti-bot extraction), Google Gemini API (AI scoring & keyword matching), dynamic .docx generation, and automated cron scheduling.'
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
            '[ATS KEYWORDS]: Next.js, React.js, TypeScript, JavaScript, Node.js, PostgreSQL, Tailwind CSS, HTML5, CSS3, App Router, Server Actions, SSR, REST APIs, Web Services API, Playwright, Vitest, Jest, React Testing Library, WCAG 2.2 Accessibility, Figma, Framer Motion, Zod, DOMPurify, Lexical, TipTap, PHP, Moodle, MySQL, PhpMyAdmin, Google Cloud Platform (GCP), Amazon Web Services (AWS), Docker, GitLab CI/CD, Linux, PowerShell, Cronjobs, Google Gemini API, ScraperAPI, Full Stack Development, Technical Documentation, Bilingual English.'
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
