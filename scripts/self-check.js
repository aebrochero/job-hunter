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

  // 4. Validar Deduplicador Determinístico
  const { makeJobKey, JobDeduplicator } = await import('../src/job-key.js');
  const key1 = makeJobKey('Mercado Libre, S.A.', 'Senior Frontend Engineer (Next.js/React)');
  const key2 = makeJobKey('Mercado Libre, S.A.', 'Senior Frontend Engineer (Next.js/React)');
  assert.strictEqual(key1, key2, 'Mismo input debe generar idéntica clave canónica');
  assert.ok(/^[a-z0-9-]+_[a-z0-9-]+$/.test(key1), `La clave debe ser canónica: ${key1}`);

  const tempDedupePath = 'output/test_seen_jobs.json';
  const dedupe = new JobDeduplicator(tempDedupePath);
  dedupe.add('Mercado Libre', 'Senior Frontend Developer', 'https://meli.com/job/123');
  assert.strictEqual(dedupe.has('Mercado Libre', 'Senior Frontend Developer'), true, 'Debe identificar vacante vista');
  assert.strictEqual(dedupe.has('Mercado Libre', 'Backend Java'), false, 'No debe colisionar con otra vacante');
  if (fs.existsSync(tempDedupePath)) fs.unlinkSync(tempDedupePath);
  console.log('  ✓ Deduplicador Determinístico (SHA-1): OK');

  // 5. Validar Application Tracker CSV
  const { JobTracker } = await import('../src/tracker.js');
  const tempTrackerPath = 'output/test_tracker.csv';
  const tracker = new JobTracker(tempTrackerPath);
  tracker.recordDraftedJob({
    company: 'Globant',
    title: 'Lead Frontend Engineer',
    match_score: 95,
    match_rationale: 'Fuerte coincidencia en Next.js y React 19',
    deadline: '2026-11-01',
  }, { cvPath: 'CV_Test.docx' });

  const rows = tracker.loadRows();
  assert.strictEqual(rows.length, 1, 'Debe contener 1 registro');
  assert.strictEqual(rows[0].company, 'Globant');
  assert.strictEqual(rows[0].status, 'drafted');

  tracker.updateStatus('Globant', 'Lead Frontend', 'applied', 'Postulado por portal oficial');
  const updatedRows = tracker.loadRows();
  assert.strictEqual(updatedRows[0].status, 'applied');
  if (fs.existsSync(tempTrackerPath)) fs.unlinkSync(tempTrackerPath);
  console.log('  ✓ Application Tracker CSV & Ciclo de Vida: OK');

  // 6. Validar Depurador de Carpetas de CVs (> 15 días)
  const { purgeOldCvFolders } = await import('../src/cleanup.js');
  const tempCleanupDir = path.resolve(__dirname, '..', 'output', '__test_cleanup__');
  try {
    const oldFolder = path.join(tempCleanupDir, 'semana-2026-10-01');
    const boundaryFolder = path.join(tempCleanupDir, 'semana-2026-11-09');
    const recentFolder = path.join(tempCleanupDir, 'semana-2026-11-20');
    const otherFolder = path.join(tempCleanupDir, 'other-folder');
    const keepFile = path.join(tempCleanupDir, 'keep.txt');

    fs.mkdirSync(oldFolder, { recursive: true });
    fs.writeFileSync(path.join(oldFolder, 'CV_Dummy.docx'), 'dummy');
    fs.mkdirSync(boundaryFolder, { recursive: true });
    fs.mkdirSync(recentFolder, { recursive: true });
    fs.mkdirSync(otherFolder, { recursive: true });
    fs.writeFileSync(keepFile, 'keep');

    const { removed, kept } = purgeOldCvFolders(
      tempCleanupDir,
      15,
      new Date('2026-11-24T12:00:00Z')
    );

    assert.strictEqual(removed.length, 1, 'Debe eliminar exactamente 1 carpeta > 15 días');
    assert.strictEqual(removed[0].name, 'semana-2026-10-01');
    assert.strictEqual(kept.length, 2, 'Debe conservar las 2 carpetas semanales <= 15 días');
    assert.strictEqual(fs.existsSync(oldFolder), false, 'La carpeta vieja debe haberse eliminado');
    assert.strictEqual(fs.existsSync(boundaryFolder), true, 'Carpeta con exactamente 15 días se conserva');
    assert.strictEqual(fs.existsSync(recentFolder), true, 'Carpeta reciente se conserva');
    assert.strictEqual(fs.existsSync(otherFolder), true, 'Otras carpetas sin patrón semanal se conservan');
    assert.strictEqual(fs.existsSync(keepFile), true, 'Archivos sueltos se conservan');
    console.log('  ✓ Depurador de Carpetas de CVs (> 15 días): OK');
  } finally {
    fs.rmSync(tempCleanupDir, { recursive: true, force: true });
  }

  console.log('✅ Todos los checks pasaron exitosamente.');
}

testSuite().catch((err) => {
  console.error('❌ Falló el self-check:', err);
  process.exit(1);
});
