import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GeminiProcessor } from '../src/gemini.js';
import { CvTailor } from '../src/cv-tailor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSingleTailor() {
  const args = process.argv.slice(2);
  const help = args.includes('--help') || args.includes('-h');

  if (help || args.length === 0) {
    console.log(`
Uso: node scripts/tailor-single-offer.js --company "Nombre" --role "Título Vacante" [--file "ruta/a/oferta.txt"] [--text "texto de la oferta"]

Ejemplo:
  node scripts/tailor-single-offer.js --company "Nubank" --role "Senior Frontend Engineer" --text "Requisitos: Next.js, React 19, TypeScript, AWS, CI/CD"
    `);
    process.exit(0);
  }

  let company = 'Target_Company';
  let role = 'Senior_Frontend_Developer';
  let jobText = '';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--company' && args[i + 1]) company = args[++i];
    if (args[i] === '--role' && args[i + 1]) role = args[++i];
    if (args[i] === '--text' && args[i + 1]) jobText = args[++i];
    if (args[i] === '--file' && args[i + 1]) {
      const filePath = args[++i];
      if (fs.existsSync(filePath)) jobText = fs.readFileSync(filePath, 'utf-8');
    }
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey || geminiApiKey === 'tu_gemini_api_key_aqui') {
    console.error('❌ Configura GEMINI_API_KEY en el archivo .env primero.');
    process.exit(1);
  }

  const profilePath = path.join(__dirname, '..', 'config', 'profile.json');
  const profile = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));

  console.log(`\n🎯 ADAPTANDO CV ATS PARA: ${company} — ${role}...`);

  const gemini = new GeminiProcessor(geminiApiKey);
  const tailor = new CvTailor(profile.base_cv_path);

  const job = {
    company,
    title: role,
    tech_stack: [role, 'Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS'],
    ats_keywords: ['Next.js', 'React', 'TypeScript', 'BFF', 'Go', 'AWS'],
    modality: 'Remote',
  };

  // Si se proporcionó texto de la oferta, analizarlo con Gemini para sacar los datos reales
  if (jobText) {
    console.log('🤖 Extrayendo requerimientos específicos de la oferta...');
    const parsed = await gemini.parseAndScoreJobs(jobText, company, profile, 1);
    if (parsed.length > 0) {
      Object.assign(job, parsed[0]);
      console.log(`   Match Score calculado: ${job.match_score}%`);
    }
  }

  console.log('📄 Generando Professional Summary y Subtítulo ATS adaptados...');
  const tailoredData = await gemini.tailorCvProfile(job, profile);

  const outputDir = path.join(__dirname, '..', 'output', 'manual_tailored');
  const cvPath = await tailor.generateTailoredCv(job, tailoredData, outputDir);
  console.log(`✅ CV ATS generado: ${cvPath}`);

  console.log('✉️ Redactando Carta de Presentación personalizada...');
  const coverLetter = await gemini.generateCoverLetter(job, profile);
  const clPath = tailor.saveCoverLetter(job, coverLetter, outputDir);
  console.log(`✅ Carta de Presentación: ${clPath}`);

  console.log(`\n🎉 ¡Listo! Documentos disponibles en: ${outputDir}\n`);
}

runSingleTailor().catch(console.error);
