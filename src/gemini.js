/**
 * Cliente de Inteligencia Artificial con Google Gemini API
 * Optimizado para el perfil y repositorios reales de Andrés Eduardo Brochero:
 * - admin-betowa (Next.js 16, React 19, Go BFF, Lexical, Playwright)
 * - oferta-sofiaplus (Next.js 16, React 19, Tailwind CSS 4, WCAG 2.1 AA LSC engine, Turbopack)
 * - seleccion-betowa (Next.js 16, React 19, Framer Motion 12, Stateful Exam Engine)
 * - libs/btw_web_lib_auth (TypeScript, tsup, Vitest, Web Crypto API)
 * - Cloud & Hosting (AWS EC2, S3, CloudFront CDN, GCP, Nginx, Docker)
 * - Analysis & Governance (Quality & Risk Matrices, ADRs, compliance audits, Taiga/SCRUM)
 */
function safeJsonParse(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(cleaned);
}

export class GeminiProcessor {
  constructor(apiKey, model = 'gemini-3.8-flash') {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
  }

  /**
   * Llamada base a la API de Gemini
   */
  async generateContent(prompt, options = {}) {
    if (!this.apiKey || this.apiKey === 'tu_gemini_api_key_aqui') {
      throw new Error('GEMINI_API_KEY no ha sido configurada en el archivo .env');
    }

    const { temperature = 0.2, responseMimeType = 'application/json' } = options;
    const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;

    const payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        responseMimeType,
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error en Gemini API (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    if (!candidate || !candidate.content?.parts?.[0]?.text) {
      throw new Error('Respuesta vacía de Gemini API');
    }

    return candidate.content.parts[0].text;
  }

  /**
   * Procesa el texto crudo extraído de una web/API, filtra y devuelve vacantes estructuradas
   */
  async parseAndScoreJobs(rawContent, sourceName, userProfile, limit = 5) {
    const prompt = `
Eres un reclutador técnico senior y experto en sistemas ATS (Workday, Greenhouse, Lever, Taleo) especializado en ingeniería Frontend, Fullstack moderna e Ingeniería de IA Aplicada (React 19, Next.js 16, TypeScript, AI Agents, LLMs, MCP, Cloud).

Tu misión es analizar el siguiente contenido raspado de "${sourceName}", extraer únicamente las ofertas laborales relevantes (Frontend Developer, React/Next.js Engineer, Fullstack JS, Frontend Lead/Architect, AI Engineer, Applied AI Engineer, AI Agents / LLM Engineer), y evaluar su afinidad con el perfil del candidato.

=== PERFIL DEL CANDIDATO (ANDRÉS EDUARDO BROCHERO) ===
${JSON.stringify(userProfile, null, 2)}

=== CONTENIDO CRUDO EXTRAÍDO DE ${sourceName.toUpperCase()} ===
${rawContent.slice(0, 30000)}

=== INSTRUCCIONES ===
1. Extrae hasta un máximo de ${limit} vacantes reales encontradas en el texto.
2. Descarta ofertas no relacionadas (ventas, marketing, backend exclusivo Java/C#, diseño UI puro).
3. HARD GATES (FILTROS PREVIOS OBLIGATORIOS):
   - Eligibility Gate: Andrés reside en Colombia y está disponible para Remoto Global o Relocalización. Si la oferta exige taxativamente ciudadanía extranjera estricta o clearance sin patrocinio (ej: "US Citizen only", "Active security clearance required", "Only EU residents"), clasifica "eligibility_gate": "FAIL". Si admite remoto internacional, Colombia o patrocina, clasifica "PASS".
   - Language Gate: Andrés domina Español (Nativo) e Inglés (C1 Avanzado). Si la oferta exige un idioma no dominado (Alemán, Francés, etc.), clasifica "language_gate": "FAIL". Si requiere Inglés o Español, clasifica "PASS".
   - Si cualquiera de los Hard Gates es FAIL, el "match_score" no debe superar 35 y se debe advertir en "hard_gate_note".
4. Para cada vacante viable, calcula un puntaje de afinidad (match_score de 0 a 100) evaluando los requisitos contra las fortalezas de Andrés (Senior Frontend, React 19, Next.js 16 App Router, TypeScript 6, Tailwind CSS 4, AI Engineering: AI Agents, Custom Agent Skills, MCP, Google Gemini API, Cursor, Google Antigravity, Spec-Driven Development, BFF con Node.js/Go, AWS/GCP, accesibilidad WCAG 2.1/2.2, inglés C1 avanzado).
5. Identifica las palabras clave ATS críticas que el filtro del empleador exigirá.
6. Devuelve ÚNICAMENTE un array JSON con el siguiente esquema:

[
  {
    "title": "Título exacto del puesto",
    "company": "Nombre de la empresa",
    "url": "URL para ver o postularse a la oferta",
    "location": "Ubicación (ej: Remoto / Global / Colombia)",
    "modality": "Remote" | "Hybrid" | "On-site",
    "experience_required": "Años o nivel requerido",
    "tech_stack": ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    "ats_keywords": ["palabras clave indispensables"],
    "eligibility_gate": "PASS" | "FAIL" | "FLAG",
    "language_gate": "PASS" | "FAIL" | "FLAG",
    "hard_gate_note": null,
    "match_score": 90,
    "match_rationale": "Breve explicación de por qué encaja",
    "missing_skills": ["Cualquier tecnología o requerimiento secundario a considerar"],
    "source": "${sourceName}"
  }
]
`;

    try {
      const responseText = await this.generateContent(prompt, {
        temperature: 0.1,
        responseMimeType: 'application/json',
      });
      const parsed = safeJsonParse(responseText);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error(`Error procesando vacantes con Gemini para ${sourceName}:`, err.message);
      return [];
    }
  }

  /**
   * Adapta el Professional Summary, Subtítulo y Habilidades del CV según la vacante específica
   */
  async tailorCvProfile(job, userProfile) {
    const prompt = `
Eres un especialista en optimización de Hojas de Vida para sistemas ATS de empresas Tier-1 Tech (Workday, Greenhouse, Lever).

Dado el perfil de Andrés Eduardo Brochero y la siguiente vacante:

=== VACANTE OBJETIVO ===
Puesto: ${job.title}
Empresa: ${job.company}
Stack requerido: ${job.tech_stack?.join(', ')}
Palabras clave ATS: ${job.ats_keywords?.join(', ')}
Modalidad: ${job.modality || 'Remoto'}

=== EXPERIENCIA PROFESIONAL REAL DE ANDRÉS (LinkedIn: https://www.linkedin.com/in/aebrochero/) ===
- Frontend Developer en SENA (Feb 2025 – Actualidad): Ecosistema Betowa / Sofia Plus:
  * Oferta Sofia Plus: búsqueda pública de catálogo, flujos de inscripción, autenticación segura, validación con Zod y sanitización DOMPurify.
  * Admin Betowa: dashboards administrativos modulares, tablas de datos, editores rich-text (Lexical & TipTap) y control de acceso basado en roles (RBAC).
  * Selección Betowa: motor de evaluación cronometrado de 20 preguntas con estado en tiempo real y animaciones fluidas (Framer Motion).
  * Accesibilidad WCAG 2.2, Core Web Vitals, pruebas E2E con Playwright, Vitest/Jest/Testing Library, GitLab CI/CD, e integración Full Stack con Node.js Server Actions, REST APIs y PostgreSQL.
- Especialización y Experiencia en AI Engineering (1.5 años): Diseño y supervisión de AI Agents, Custom Agent Skills, integración de LLMs con Google Gemini API, MCP (Model Context Protocol), Spec-Driven Development (SDD), Cursor y Google Antigravity aplicando mejores prácticas de ingeniería.
- Desarrollador Back-End en SENA (Feb 2024 – Dic 2024): Plataforma LMS Zajuna (creación de plugins y módulos en PHP/Moodle, desarrollo web de análisis de datos para instructores y aprendices, bases de datos PostgreSQL y documentación técnica).
- Desarrollador de Software en Servitel (Mar 2021 – Feb 2024, 3 años): Desarrollo PHP, administración de bases de datos MySQL (PhpMyAdmin), implementación de GLPI, administración de servidores de desarrollo e infraestructura en Google Cloud (GCP) y portales WordPress.
- Educación: Ingeniero en Mecatrónica — Universidad Tecnológica de Pereira (UTP).
- Idiomas: Español (Nativo) e Inglés (Competencia profesional completa).

=== FACTUAL GROUNDING AUDIT (AUDITORÍA ANTI-ALUCINACIONES) ===
1. PROHIBICIÓN TOTAL DE INVENTAR EXPERIENCIA: Todas las afirmaciones, métricas, proyectos y cargos deben provenir estrictamente de la experiencia real de Andrés y sus repositorios documentados arriba.
2. CERO FALSAS MÉTRICAS: No inventes porcentajes o números que no estén en la descripción.
3. ALINEACIÓN HONESTA: Destaca, reordena y enfatiza las tecnologías reales que coinciden con la vacante (${job.tech_stack?.join(', ')}), conectándolas con los proyectos reales (ej. Sofia Plus, admin-betowa).

=== TAREA DE ADAPTACIÓN ATS ===
Genera una adaptación quirúrgica del CV para que obtenga puntuación de afinidad del 99% en el ATS del empleador sin violar el anclaje fáctico.

Reglas:
1. "tailored_subtitle": Subtítulo conciso de 1 línea con el rol objetivo y las 4-5 tecnologías clave de la oferta (Ej: "Frontend Developer | Next.js • React • TypeScript • Node.js & PostgreSQL").
2. "tailored_profile_paragraphs": Un párrafo consolidado de 90-120 palabras que presente a Andrés como la solución directa para ${job.company}. Debe incluir naturalmente las tecnologías requeridas (${job.tech_stack?.join(', ')}) y conectar con sus logros en SENA (ecosistema Betowa / Sofia Plus y LMS Zajuna) y Servitel según lo que pida la oferta.
   - Si la oferta es en inglés o internacional, redacta el summary en INGLÉS.
   - Si la oferta es 100% en español, redacta el summary en ESPAÑOL.
3. "highlighted_skills": Objeto reordenando el stack de frontend para destacar primero las tecnologías que pide la oferta.

Devuelve un JSON estrictamente con esta estructura:
{
  "tailored_subtitle": "Frontend Developer | Next.js • React • TypeScript • Node.js & PostgreSQL",
  "tailored_profile_paragraphs": [
    "Frontend & Full Stack Developer (Mechatronics Engineer) with 4+ years of software engineering experience..."
  ],
  "top_ats_keywords_injected": ["keyword1", "keyword2", "keyword3"],
  "grounding_check_passed": true
}
`;

    const responseText = await this.generateContent(prompt, {
      temperature: 0.2,
      responseMimeType: 'application/json',
    });
    return safeJsonParse(responseText);
  }

  /**
   * Genera una Carta de Presentación (Cover Letter) altamente personalizada
   */
  async generateCoverLetter(job, userProfile) {
    const prompt = `
Eres un consultor ejecutivo de carrera para ingenieros de software senior.
Escribe una Carta de Presentación (Cover Letter) memorable, rigurosa y convincente para que Andrés Eduardo Brochero Álvarez se postule a la vacante:

Empresa: ${job.company}
Puesto: ${job.title}
Requisitos / Stack: ${job.tech_stack?.join(', ')}
Modalidad: ${job.modality || 'Remoto'}

Candidato:
Nombre: Andrés Eduardo Brochero Álvarez
Título: Frontend & Full Stack Developer (Next.js, React, TypeScript, Tailwind CSS, Node.js, PostgreSQL)
Contacto: aebrochero@utp.edu.co | +57 312 508 6035 | LinkedIn: https://www.linkedin.com/in/aebrochero/ | GitHub: https://github.com/aebrochero
Inglés: Full Professional Proficiency

Experiencia clave de soporte:
- SENA — Frontend Developer (Feb 2025 – Actualidad): Desarrollo de Oferta Sofia Plus, Admin Betowa y Selección Betowa con Next.js (App Router, Server Actions, SSR), React, TypeScript, Tailwind CSS, Node.js, PostgreSQL, accesibilidad WCAG 2.2 y testing con Playwright/Vitest.
- SENA — Desarrollador Back-End (Feb 2024 – Dic 2024): Plugins y módulos para LMS Zajuna (PHP/Moodle), analítica de datos académicos y administración PostgreSQL.
- Servitel — Desarrollador de Software (Mar 2021 – Feb 2024): Desarrollo PHP, administración de bases de datos MySQL, servidores de desarrollo en Google Cloud (GCP) e implementación de GLPI.
- Cloud & DevOps (1 año): Google Cloud Platform (GCP), AWS, Docker y GitLab CI/CD.

Directrices:
1. Idioma: Si la vacante o empresa es global/en inglés, escribe en INGLÉS impecable y profesional. Si es local en español, escribe en ESPAÑOL.
2. Conexión de valor demostrable: Explicar cómo su experiencia construyendo el ecosistema Betowa / Sofia Plus en el SENA, integrando Node.js y PostgreSQL, asegurando accesibilidad WCAG 2.2 con testing automatizado (Playwright) y gestionando infraestructura en GCP/AWS resolverá de inmediato los desafíos técnicos de ${job.company}.
3. Tono: Seguro, analítico, enfocado en entrega de producto escalable, calidad de código (85%+ coverage) y excelencia operativa.
4. Formato: Encabezado formal, introducción persuasiva, dos párrafos de logros técnicos con métricas, llamada a la acción clara para agendar una entrevista, y cierre profesional.

Devuelve un JSON con:
{
  "language": "es" | "en",
  "subject": "Asunto recomendado para la postulación",
  "content": "Texto completo formateado de la carta de presentación"
}
`;

    const responseText = await this.generateContent(prompt, {
      temperature: 0.3,
      responseMimeType: 'application/json',
    });
    return safeJsonParse(responseText);
  }
}
