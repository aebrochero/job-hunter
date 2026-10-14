import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { JobScraper } from './src/scraper.js';
import { GeminiProcessor } from './src/gemini.js';
import { CvTailor } from './src/cv-tailor.js';
import { JobReporter } from './src/reporter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('\n========================================================================');
  console.log('🤖 JOB HUNTER & ATS CV TAILOR AUTOMATION');
  console.log('   Candidato: Andrés Eduardo Brochero');
  console.log('   Rol: Senior Frontend Developer & Development Analyst (Next.js 16/React 19)');
  console.log('   Bilingüe: C1 Advanced English | AWS & GCP Cloud');
  console.log('========================================================================\n');

  // 1. Validar variables de entorno
  const scraperApiKey = process.env.SCRAPER_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const minMatchScore = parseInt(process.env.MIN_MATCH_SCORE || '80', 10);
  const maxJobsPerPortal = parseInt(process.env.MAX_JOBS_PER_PORTAL || '5', 10);

  if (!scraperApiKey || scraperApiKey === 'tu_scraper_api_key_aqui') {
    console.warn('⚠️  [AVISO]: SCRAPER_API_KEY no configurada o usa el valor por defecto.');
    console.warn('    Edita el archivo .env con tu API Key de ScraperAPI para habilitar scraping en portales protegidos.\n');
  }

  if (!geminiApiKey || geminiApiKey === 'tu_gemini_api_key_aqui') {
    console.error('❌ [ERROR CRÍTICO]: GEMINI_API_KEY no está configurada.');
    console.error('    Por favor abre el archivo .env y coloca tu GEMINI_API_KEY para permitir el filtrado con IA y la adaptación de CV.');
    process.exit(1);
  }

  // 2. Cargar configuraciones
  const profilePath = path.join(__dirname, 'config', 'profile.json');
  const sourcesPath = path.join(__dirname, 'config', 'sources.json');
  const baseCvPath = path.join(__dirname, 'base_cv', 'CV_ATS_Base.docx');

  const profile = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));
  const sources = JSON.parse(fs.readFileSync(sourcesPath, 'utf-8'));

  // 3. Preparar directorio de salida semanal
  const todayStr = new Date().toISOString().split('T')[0];
  const outputWeekDir = path.join(__dirname, 'output', `semana-${todayStr}`);
  if (!fs.existsSync(outputWeekDir)) {
    fs.mkdirSync(outputWeekDir, { recursive: true });
  }

  // 4. Instanciar módulos
  const scraper = new JobScraper(scraperApiKey);
  const gemini = new GeminiProcessor(geminiApiKey, geminiModel);
  const tailor = new CvTailor(baseCvPath);
  const reporter = new JobReporter(outputWeekDir);

  const allFoundJobs = [];

  // ==========================================
  // ETAPA 1: SCRAPING Y PARSING DE PORTALES
  // ==========================================
  console.log('📡 [ETAPA 1/3] Iniciando escaneo de portales de empleo...');

  for (const portal of sources.portals) {
    console.log(`\n🔍 Escaneando: ${portal.name} (${portal.category})...`);
    try {
      let rawContent = '';

      if (portal.type === 'json_api') {
        const res = await scraper.fetchUrl(portal.url, { useScraperApi: false });
        if (res.type === 'json' && Array.isArray(res.data)) {
          const frontendJobs = res.data
            .filter((j) => {
              const tags = (j.tags || []).join(' ').toLowerCase();
              const pos = (j.position || '').toLowerCase();
              return (
                pos.includes('frontend') ||
                pos.includes('react') ||
                pos.includes('next') ||
                tags.includes('frontend') ||
                tags.includes('react') ||
                tags.includes('next.js')
              );
            })
            .slice(0, 10);
          rawContent = JSON.stringify(frontendJobs);
        }
      } else {
        const res = await scraper.fetchUrl(portal.url, {
          useScraperApi: portal.use_scraper_api,
          render: portal.render,
          countryCode: portal.country_code,
        });
        rawContent = scraper.cleanHtmlToText(res.data);
      }

      if (!rawContent || rawContent.length < 50) {
        console.log(`   ℹ️ No se detectó contenido relevante en esta búsqueda.`);
        continue;
      }

      console.log(`   🤖 Procesando y evaluando con Gemini (${geminiModel})...`);
      const parsedJobs = await gemini.parseAndScoreJobs(rawContent, portal.name, profile, maxJobsPerPortal);
      console.log(`   ✅ Vacantes identificadas: ${parsedJobs.length}`);

      for (const j of parsedJobs) {
        console.log(`      - [${j.match_score}% Match] ${j.title} en ${j.company}`);
        allFoundJobs.push(j);
      }
    } catch (err) {
      console.error(`   ⚠️ No se pudo procesar ${portal.name}: ${err.message}`);
    }
  }

  // ==========================================
  // ETAPA 2: ESCANEO DE EMPRESAS OBJETIVO
  // ==========================================
  console.log('\n🏢 [ETAPA 2/3] Escaneando portales de carreras de empresas objetivo...');

  for (const company of sources.companies) {
    console.log(`\n🏢 Escaneando carreras de: ${company.name}...`);
    try {
      const res = await scraper.fetchUrl(company.careers_url, {
        useScraperApi: company.use_scraper_api,
        render: company.render,
      });

      const cleanText = scraper.cleanHtmlToText(res.data);
      if (!cleanText || cleanText.length < 50) {
        console.log(`   ℹ️ No se encontraron ofertas abiertas de Frontend en ${company.name} esta semana.`);
        continue;
      }

      const parsedJobs = await gemini.parseAndScoreJobs(cleanText, company.name, profile, 3);
      console.log(`   ✅ Vacantes identificadas: ${parsedJobs.length}`);

      for (const j of parsedJobs) {
        console.log(`      - [${j.match_score}% Match] ${j.title}`);
        allFoundJobs.push(j);
      }
    } catch (err) {
      console.error(`   ⚠️ Error en portal de ${company.name}: ${err.message}`);
    }
  }

  // ==========================================
  // ETAPA 3: GENERACIÓN DE CVs Y CARTAS ATS
  // ==========================================
  console.log(`\n⚙️ [ETAPA 3/3] Adaptando CVs y cartas para vacantes con Match ≥ ${minMatchScore}%...`);

  const highMatchJobs = allFoundJobs.filter((j) => (j.match_score || 0) >= minMatchScore);
  console.log(`📊 Total de vacantes que superan el umbral: ${highMatchJobs.length} de ${allFoundJobs.length}\n`);

  for (const job of highMatchJobs) {
    console.log(`📄 Personalizando CV ATS para: ${job.company} - ${job.title} (${job.match_score}% Match)...`);
    try {
      // 1. Gemini adapta el professional summary y extrae keywords ATS
      const tailoredData = await gemini.tailorCvProfile(job, profile);
      const cvPath = await tailor.generateTailoredCv(job, tailoredData, outputWeekDir);
      job.cv_path = cvPath;
      console.log(`   ✅ CV generado: ${path.basename(cvPath)}`);

      // 2. Gemini genera la Carta de Presentación
      const coverLetterData = await gemini.generateCoverLetter(job, profile);
      const clPath = tailor.saveCoverLetter(job, coverLetterData, outputWeekDir);
      job.cover_letter_path = clPath;
      console.log(`   ✉️ Carta generada: ${path.basename(clPath)}`);
    } catch (err) {
      console.error(`   ❌ Error personalizando para ${job.company}: ${err.message}`);
    }
  }

  // 5. Generar reporte consolidado
  const { mdPath, htmlPath } = reporter.generateWeeklyReport(allFoundJobs, minMatchScore);

  console.log('\n========================================================================');
  console.log('🎉 PROCESO COMPLETADO CON ÉXITO');
  console.log(`📁 Carpeta de entrega: ${outputWeekDir}`);
  console.log(`📊 Reporte Markdown:  ${path.basename(mdPath)}`);
  console.log(`🌐 Reporte HTML:      ${path.basename(htmlPath)}`);
  console.log('========================================================================\n');
}

main().catch((err) => {
  console.error('Fatal error in execution:', err);
  process.exit(1);
});
