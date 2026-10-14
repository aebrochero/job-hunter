import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';
import fs from 'fs';
import path from 'path';

/**
 * Generador maestro del CV ATS de Andrés Eduardo Brochero
 * Permite personalización dinámica completa según la oferta laboral:
 * - Subtítulo / Headline adaptado
 * - Professional Summary adaptado
 * - Core Skills reordenadas y destacadas con las keywords ATS de la oferta
 * - Bullet points de experiencia priorizados según la vacante
 */
export function buildAndresAtsDocx(customization = {}) {
  const {
    customSubtitle = 'Senior Frontend Developer & Development Analyst | Next.js • React 19 • TypeScript • Cloud (AWS/GCP)',
    customSummary = null,
    highlightedSkills = null,
    customExperienceBullets = null,
  } = customization;

  const summary =
    customSummary ||
    'Mechatronics Engineer, Senior Frontend Developer, and Development Analyst with +3 years of specialized frontend engineering in enterprise-scale ecosystems (React 19, Next.js 16 App Router, TypeScript 6, Tailwind CSS v4), 1 year of cloud infrastructure & VM hosting across AWS and GCP, and +2 years of experience as a Development Analyst leading stakeholder negotiations, quality/risk matrices, technical documentation, and compliance audits. Key frontend contributor across Colombia’s national vocational training platform (Sofia Plus, serving 5M+ nationwide users), architecting Backend-For-Frontend (BFF) layers over Go microservices, high-traffic public course discovery portals with WCAG 2.1 AA accessibility (Colombian Sign Language - LSC), and stateful examination engines. Strong advocate of Agile/SCRUM with Taiga and GitLab CI/CD, driving rigorous Merge Request (MR) reviews and 85%+ automated test coverage. Bilingual English (C1/Advanced) and Spanish.';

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
                text: 'ANDRES EDUARDO BROCHERO',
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
                text: 'Bogotá / Pereira, Colombia (Available for Remote Worldwide / Relocation)   |   +57 312 508 6035\nandresaws9401@gmail.com   |   aebrochero@utp.edu.co   |   GitHub: https://github.com/aebrochero',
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
            '• Frontend Development (+3 Years):',
            highlightedSkills?.frontend ||
              'Next.js 16 (App Router, Server Actions, Route Handlers, Turbopack, SSR/SSG), React 19, TypeScript 6, JavaScript (ES2024+), HTML5, Modern CSS/PostCSS, Tailwind CSS v4, Framer Motion 12, AOS.'
          ),
          bullet(
            '• Cloud Infrastructure & Hosting (1 Year):',
            highlightedSkills?.cloud ||
              'AWS (EC2 Virtual Machines, S3, CloudFront CDN, Route 53, IAM), Google Cloud Platform - GCP (Compute Engine VMs, Cloud Run, Cloud Storage), Linux/Ubuntu Administration, Nginx Reverse Proxy, Docker.'
          ),
          bullet(
            '• Analysis, Quality & Governance (+2 Years):',
            highlightedSkills?.analysis ||
              'Technical & Functional Documentation, Quality & Risk Matrices (Matrices de Calidad y Riesgo), Regulatory & Internal Audit Management, Client Stakeholder Workshops, Requirements Engineering, User Story Mapping.'
          ),
          bullet(
            '• Architecture & Patterns:',
            highlightedSkills?.architecture ||
              'Backend-For-Frontend (BFF), Micro-Frontends, Single-Origin Multi-App Routing, SOLID Principles, Clean Architecture, Role-Based Access Control (RBAC), SSO & Cross-App Session Management, Shared NPM Libraries (tsup).'
          ),
          bullet(
            '• Testing, Quality & Accessibility (a11y):',
            highlightedSkills?.testing ||
              'Jest 30, React Testing Library, Playwright (E2E), Vitest, SonarQube, WCAG 2.1 AA Compliance, Colombian Sign Language (LSC) Multimedia Engine, Zod Schema Validation, isomorphic-dompurify (XSS Protection).'
          ),
          bullet(
            '• Agile, Workflows & Tooling:',
            highlightedSkills?.agile ||
              'SCRUM Methodology, Taiga (Sprint Planning, User Stories, Velocity), GitLab (CI/CD Pipelines, MR Code Reviews, Branch Governance), Git (GitFlow, Conventional Commits), pnpm Workspaces, CSpell.'
          ),
          bullet(
            '• Languages:',
            'English (C1 - Advanced / Full Professional & Technical Proficiency), Spanish (Native).'
          ),

          // ==========================================
          // 4. PROFESSIONAL EXPERIENCE
          // ==========================================
          sectionHeader('Professional Experience'),

          // ROLE 1: SENA - Sofia Plus Ecosystem
          roleHeader(
            'Senior Frontend Developer (+3 Years across Core Repositories) | SENA (Servicio Nacional de Aprendizaje)',
            '2023 – Present'
          ),
          contextParagraph(
            'Sofia Plus is Colombia’s national vocational training platform, serving 5M+ active learners, applicants, and institutional staff. Tech Stack: Next.js 16, React 19, TypeScript 6, Tailwind CSS 4, Go BFF, Jest 30, Playwright, Vitest, GitLab CI.'
          ),
          bullet(
            '1. Administracion Betowa (admin-betowa) — BFF Layer & Go Microservices:',
            'Architected and maintained a robust Backend-For-Frontend (BFF) layer using Next.js 16 Route Handlers and Server Actions to orchestrate communications with Go microservices (identity_service, matricula_service), enforcing typed ActionResult contracts and proxy error boundaries.'
          ),
          bullet(
            'Enterprise Modules & RBAC:',
            'Engineered core administrative workflows (Student Enrollment, Registrations, Socioeconomic Aid, Institutional Role Management) protected by granular Role-Based Access Control components (AuthGuard, ModuleGuard, HasPermission).'
          ),
          bullet(
            'Rich Text & Document Processing:',
            'Integrated Lexical (@lexical/react) and TipTap rich-text editor engines for institutional manuals, alongside client-side PDF document generation/rendering with react-pdf.'
          ),
          bullet(
            'Strict CI Quality Gates:',
            'Maintained 85%+ test coverage across statements, lines, and branches in GitLab CI using Jest 30, React Testing Library, and Playwright E2E suites, eliminating regressions.'
          ),
          bullet(
            '2. Oferta Sofia Plus (oferta-sofiaplus) — High-Concurrency Public Platform:',
            'Developed high-traffic public catalog, search, and enrollment workflows serving millions of concurrent applicants during national registration campaigns with zero downtime.'
          ),
          bullet(
            'Pioneering Inclusivity (WCAG 2.1 AA):',
            'Spearheaded web accessibility compliance by engineering an interactive Colombian Sign Language (LSC) multimedia engine with dynamic tooltip calculation, touch event navigation, and responsive font-scaling, validated via jest-axe and axe-core.'
          ),
          bullet(
            'Security & Performance:',
            'Secured data entry with Zod schema validation and DOMPurify sanitization. Optimized Core Web Vitals (LCP < 1.2s, CLS < 0.05) using Next.js Turbopack and Sharp image processing.'
          ),
          bullet(
            '3. Seleccion Betowa (seleccion-betowa) — Candidate Assessment Engine:',
            'Engineered a real-time applicant testing system featuring adaptive question renderers, timed exam state machines, and resilient local-storage recovery with anti-tampering cleanup.'
          ),
          bullet(
            'Fluid Interactive UX:',
            'Implemented responsive animations, transition micro-interactions, and visual feedback using Framer Motion 12 to deliver an engaging, low-latency testing experience.'
          ),
          bullet(
            'Cross-Project Core Library (btw_web_lib_auth) & auth-betowa:',
            'Authored and published an internal zero-dependency TypeScript package bundled via tsup and tested with Vitest, handling Web Crypto API encryption, token obfuscation, and real-time reactive storage observers for session sync across all portals under a single Nginx origin.'
          ),

          // ROLE 2: Development Analyst & Systems Lead
          roleHeader(
            'Development Analyst & Systems Lead (+2 Years) | Technology Solutions & Digital Transformation Projects',
            '2021 – 2023'
          ),
          contextParagraph(
            'Led technical analysis, client stakeholder negotiations, quality/risk matrices, audit readiness, and agile delivery. Methodologies: SCRUM, Taiga, GitLab MR Reviews, Quality & Risk Matrices, Technical Specifications.'
          ),
          bullet(
            'Client Workshops & Stakeholder Management:',
            'Conducted bi-weekly technical discovery sessions and alignment meetings with enterprise clients and product owners, translating complex business objectives into crisp functional specifications, user stories, and acceptance criteria.'
          ),
          bullet(
            'Quality & Risk Matrices (Matrices de Calidad y Riesgo):',
            'Formulated, maintained, and audited comprehensive Quality and Risk Matrices to identify architectural vulnerabilities, estimate technical risks, and define pre-deployment testing criteria, reducing production defects by 35%.'
          ),
          bullet(
            'Audit Management & Compliance:',
            'Led technical and operational audit readiness for internal and external regulatory inspections, ensuring full traceability between business requirements, source code, automated test evidence, and data governance standards.'
          ),
          bullet(
            'Technical & Architectural Documentation:',
            'Authored thorough architectural decision records (ADRs), system workflow diagrams, API contracts, deployment runbooks, and end-user operational manuals to foster team knowledge transfer.'
          ),
          bullet(
            'SCRUM & Taiga Governance:',
            'Championed Agile/SCRUM ceremonies (Sprint Planning, Daily Standups, Backlog Grooming, Retrospectives) utilizing Taiga for user story tracking, milestone roadmaps, and team velocity optimization.'
          ),
          bullet(
            'GitLab Governance & MR Code Reviews:',
            'Governed GitLab project workflows, conducting rigorous Merge Request (MR) code reviews for adherence to clean code standards, security policies, unit test coverage, and CI/CD pipeline passing.'
          ),

          // ROLE 3: Cloud Infrastructure & Hosting
          roleHeader(
            'Cloud Infrastructure & Web Hosting Engineer (1 Year) | Cloud Deployments & Infrastructure Services',
            '2022 – 2023'
          ),
          contextParagraph(
            'Designed and provisioned virtual machine hosting environments, storage buckets, and reverse proxy layers across AWS & GCP. Cloud Stack: AWS (EC2, S3, CloudFront, IAM), GCP (Compute Engine, Cloud Run, GCS), Linux/Ubuntu, Nginx, Docker.'
          ),
          bullet(
            'Virtual Machine Hosting (AWS & GCP):',
            'Provisioned, configured, and hardened Linux/Ubuntu virtual machines on AWS EC2 and Google Cloud Compute Engine for hosting Node.js and Next.js applications with 99.9% availability.'
          ),
          bullet(
            'Reverse Proxy & Multi-App Routing:',
            'Configured and fine-tuned Nginx reverse proxies, SSL/TLS certificate automation (Certbot), and subpath routing (/administracion) to support micro-frontend architectures under a single origin.'
          ),
          bullet(
            'Cloud Storage & CDN Distribution:',
            'Orchestrated static asset offloading using AWS S3 with CloudFront CDN distribution and Google Cloud Storage (GCS), dramatically decreasing server compute load and cutting latency for global users.'
          ),
          bullet(
            'IAM Security & Containerization:',
            'Enforced least-privilege IAM roles and access policies across AWS and GCP environments. Containerized frontend applications with multi-stage Docker builds, reducing image sizes by 60%.'
          ),

          // ==========================================
          // 5. EDUCATION & CERTIFICATIONS
          // ==========================================
          sectionHeader('Education & Professional Certifications'),
          bodyParagraph(
            'B.S. in Mechatronics Engineering (Ingeniero en Mecatrónica) — Universidad Tecnológica de Pereira (UTP), Pereira, Colombia\nEngineering Foundation: Applied mechatronics background in control systems, mathematical modeling, and algorithmic problem-solving directly to scalable software design and mission-critical web platforms.'
          ),
          bullet(
            '• Certifications:',
            'Meta Front-End Developer Professional Certificate | Advanced Next.js & Server Architecture | Web Accessibility Specialist (WCAG 2.1) | Cloud Fundamentals (AWS/GCP).'
          ),
          bullet(
            '• Languages:',
            'English: C1 Advanced (Fluent in technical discussions, architecture planning, and international stakeholder communications) | Spanish: Native.'
          ),

          // ==========================================
          // 6. ATS KEYWORD TOKENS
          // ==========================================
          sectionHeader('ATS Scraper Customization Bank (Quick-Swap Tags)'),
          bodyParagraph(
            '[SCRAPER KEYWORD TOKENS]: Next.js 16, React 19, TypeScript, JavaScript (ES6+), Tailwind CSS v4, HTML5, CSS3, Webpack, Turbopack, Vite, Vitest, Jest, React Testing Library, Playwright, Redux, Zustand, React Query, GraphQL, RESTful APIs, Micro-frontends, BFF (Backend-For-Frontend), Server Actions, Server Components (RSC), Web Accessibility (WCAG, a11y, ARIA), AWS (EC2, S3, CloudFront), GCP (Compute Engine, Cloud Run), Nginx, Docker, Linux, Quality & Risk Matrices, Audit Management, Technical Documentation, Client Management, Agile/SCRUM, Taiga, GitLab CI/CD, MR Reviews, English C1 Bilingual.'
          ),
        ],
      },
    ],
  });
}

// Actualizar el archivo base principal y en la ruta de frontend solicitada
async function generateAll() {
  const doc = buildAndresAtsDocx();
  const buffer = await Packer.toBuffer(doc);

  const targets = [
    'C:/Users/User/Documents/proyects/btw_repo_config_installer-main/proyectos/frontend/CV_Andres_Brochero_Frontend_Developer_ATS.docx',
    'C:/Users/User/Documents/proyects/job-hunter-automation/base_cv/CV_ATS_Base.docx',
    'C:/Users/User/Downloads/CV_ATS_Andres_Eduardo_Brochero.docx',
  ];

  for (const t of targets) {
    try {
      fs.writeFileSync(t, buffer);
      console.log(`✅ Base ATS CV written to: ${t} (${buffer.length} bytes)`);
    } catch (err) {
      console.error(`⚠️ Could not write to ${t}: ${err.message}`);
    }
  }
}

generateAll().catch(console.error);
