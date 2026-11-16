import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAndresAtsDocx } from './build-perfect-ats-docx.js';
import { Packer } from 'docx';
import { JobScraper } from '../src/scraper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testSuite() {
  console.log('🧪 Ejecutando auditoría de self-check...');

  // 1. Validar que el generador de DOCX construye un documento válido
  const doc = buildAndresAtsDocx({
    customSubtitle: 'Frontend Developer | Next.js • React • TypeScript • Node.js & PostgreSQL',
    customSummary: 'Test customized summary for automated verification.',
  });
  const buffer = await Packer.toBuffer(doc);
  assert.ok(buffer && buffer.length > 10000, 'El buffer del DOCX debe ser mayor a 10KB');
  console.log(`  ✓ Generador DOCX: OK (${buffer.length} bytes generados)`);

  // 2. Validar que JobScraper limpia HTML adecuadamente
  const scraper = new JobScraper('mock_key');
  const sampleHtml = `
    <html>
      <head><script>alert("tracker")</script><style>.ad{color:red}</style></head>
      <body>
        <nav><a href="/home">Home</a></nav>
        <div>
          <h1>Ofertas de empleo</h1>
          <a href="/jobs/senior-frontend">Senior Frontend Engineer - Remote</a>
          <p>Requisitos: React, Next.js, TypeScript.</p>
        </div>
      </body>
    </html>
  `;
  const clean = scraper.cleanHtmlToText(sampleHtml);
  assert.ok(!clean.includes('alert("tracker")'), 'Debe eliminar scripts');
  assert.ok(clean.includes('Senior Frontend Engineer'), 'Debe conservar enlaces relevantes');
  console.log('  ✓ Scraper HTML Cleaner: OK (remueve scripts/basura y conserva ofertas)');

  // 3. Validar perfil y archivo base DOCX
  const profilePath = path.resolve(__dirname, '..', 'config', 'profile.json');
  const baseCvPath = path.resolve(__dirname, '..', 'base_cv', 'CV_ATS_Base.docx');
  const profile = JSON.parse(fs.readFileSync(profilePath, 'utf-8'));
  assert.strictEqual(profile.name, 'Andrés Eduardo Brochero Álvarez');
  assert.ok(profile.core_tech_stack.length > 10, 'Debe incluir stack técnico completo');
  assert.ok(fs.existsSync(baseCvPath), 'El archivo base CV_ATS_Base.docx debe existir');
  console.log('  ✓ Configuración de Perfil y CV Base: OK');

  console.log('✅ Todos los checks pasaron exitosamente.');
}

testSuite().catch((err) => {
  console.error('❌ Falló el self-check:', err);
  process.exit(1);
});
