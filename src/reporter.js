import fs from 'fs';
import path from 'path';

/**
 * Generador de reportes semanales en Markdown y HTML interactivo
 */
export class JobReporter {
  constructor(outputDir) {
    this.outputDir = outputDir;
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
  }

  generateWeeklyReport(jobsProcessed, minMatchScore = 75) {
    const dateStr = new Date().toISOString().split('T')[0];
    const highMatches = jobsProcessed.filter((j) => (j.match_score || 0) >= minMatchScore);

    // 1. Generar reporte Markdown
    let md = `# 🎯 Reporte Semanal de Oportunidades Laborales (Frontend / Mobile)\n\n`;
    md += `**Fecha de ejecución:** ${dateStr}  \n`;
    md += `**Total ofertas analizadas:** ${jobsProcessed.length}  \n`;
    md += `**Ofertas de alta afinidad (≥ ${minMatchScore}%):** ${highMatches.length}  \n\n`;

    md += `## 🏆 Top Vacantes con CV ATS Adaptado\n\n`;
    md += `| Match | Puesto | Empresa | Modalidad | Stack Principal | Postulación | CV Adaptado |\n`;
    md += `| :---: | :--- | :--- | :---: | :--- | :---: | :---: |\n`;

    for (const job of highMatches) {
      const matchBadge = `**${job.match_score}%**`;
      const stack = (job.tech_stack || []).slice(0, 4).join(', ');
      const link = job.url ? `[Ver Oferta](${job.url})` : 'N/A';
      const cvFilename = job.cv_path ? path.basename(job.cv_path) : 'N/A';
      const cvLink = job.cv_path ? `[📄 ${cvFilename}](./${cvFilename})` : 'N/A';
      md += `| ${matchBadge} | ${job.title} | ${job.company} | ${job.modality || 'Remoto'} | \`${stack}\` | ${link} | ${cvLink} |\n`;
    }

    md += `\n---\n\n## 📝 Detalle y Estrategia por Vacante\n\n`;

    for (const job of highMatches) {
      md += `### ${job.company} - ${job.title} (Match: ${job.match_score}%)\n`;
      if (job.url) md += `🔗 **Enlace:** ${job.url}\n\n`;
      md += `- **¿Por qué encaja con Andrés?:** ${job.match_rationale || 'Alta afinidad técnica en Next.js/React/TypeScript/Full Stack'}\n`;
      md += `- **Keywords ATS inyectadas en el CV:** \`${(job.ats_keywords || []).join('`, `')}\`\n`;
      if (job.missing_skills && job.missing_skills.length > 0) {
        md += `- **Puntos a repasar para la entrevista:** ${job.missing_skills.join(', ')}\n`;
      }
      if (job.cover_letter_path) {
        md += `- **Carta de presentación:** [Ver Carta](./${path.basename(job.cover_letter_path)})\n`;
      }
      md += `\n`;
    }

    const mdPath = path.join(this.outputDir, `Reporte_Semanal_${dateStr}.md`);
    fs.writeFileSync(mdPath, md, 'utf-8');

    // 2. Generar reporte HTML amigable y moderno
    let html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Reporte de Vacantes - Andrés Eduardo Brochero Álvarez</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 2rem; }
    .container { max-width: 1100px; margin: 0 auto; }
    header { background: #1e293b; padding: 1.5rem 2rem; border-radius: 12px; margin-bottom: 2rem; border: 1px solid #334155; }
    h1 { margin: 0 0 0.5rem 0; color: #38bdf8; font-size: 1.8rem; }
    .stats { display: flex; gap: 1.5rem; margin-top: 1rem; }
    .stat-card { background: #0f172a; padding: 0.8rem 1.2rem; border-radius: 8px; border: 1px solid #334155; }
    .stat-val { font-size: 1.5rem; font-weight: bold; color: #10b981; }
    .job-card { background: #1e293b; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem; border: 1px solid #334155; transition: transform 0.2s; }
    .job-card:hover { transform: translateY(-2px); border-color: #38bdf8; }
    .job-header { display: flex; justify-content: space-between; align-items: center; }
    .job-title { font-size: 1.3rem; font-weight: bold; color: #f1f5f9; }
    .badge { padding: 0.3rem 0.8rem; border-radius: 20px; font-weight: bold; font-size: 0.85rem; }
    .badge-green { background: #065f46; color: #6ee7b7; border: 1px solid #10b981; }
    .badge-blue { background: #1e3a8a; color: #93c5fd; }
    .tag { display: inline-block; background: #334155; color: #cbd5e1; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.8rem; margin: 0.2rem; }
    .actions { margin-top: 1.2rem; display: flex; gap: 1rem; }
    .btn { display: inline-block; padding: 0.6rem 1.2rem; border-radius: 6px; text-decoration: none; font-weight: 500; font-size: 0.9rem; }
    .btn-primary { background: #0284c7; color: white; }
    .btn-secondary { background: #334155; color: #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🎯 Reporte Semanal de Oportunidades ATS</h1>
      <p>Candidato: <strong>Andrés Eduardo Brochero Álvarez</strong> | Fecha: <strong>${dateStr}</strong></p>
      <div class="stats">
        <div class="stat-card"><div>Total Escaneadas</div><div class="stat-val">${jobsProcessed.length}</div></div>
        <div class="stat-card"><div>Afinidad Alta (≥ ${minMatchScore}%)</div><div class="stat-val">${highMatches.length}</div></div>
      </div>
    </header>

    <h2>Oportunidades Destacadas</h2>
    ${highMatches
      .map(
        (job) => `
      <div class="job-card">
        <div class="job-header">
          <div>
            <div class="job-title">${job.title}</div>
            <div style="color: #94a3b8; margin-top: 0.2rem;">🏢 ${job.company} &bull; 📍 ${job.location || 'Remoto'} &bull; 📌 Fuente: ${job.source}</div>
          </div>
          <span class="badge badge-green">${job.match_score}% MATCH</span>
        </div>
        <p style="margin: 1rem 0; color: #cbd5e1;"><strong>Análisis de IA:</strong> ${job.match_rationale || 'Coincidencia óptima con el stack de desarrollo.'}</p>
        <div>
          <strong>Stack:</strong> ${(job.tech_stack || []).map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div style="margin-top: 0.5rem;">
          <strong>Keywords ATS:</strong> ${(job.ats_keywords || []).map((k) => `<span class="tag" style="background:#1e3a8a; color:#93c5fd;">${k}</span>`).join('')}
        </div>
        <div class="actions">
          ${job.url ? `<a href="${job.url}" target="_blank" class="btn btn-primary">🔗 Postularse / Ver Oferta</a>` : ''}
          ${job.cv_path ? `<a href="./${path.basename(job.cv_path)}" download class="btn btn-secondary">📄 Descargar CV ATS Adaptado (.docx)</a>` : ''}
          ${job.cover_letter_path ? `<a href="./${path.basename(job.cover_letter_path)}" target="_blank" class="btn btn-secondary">✉️ Ver Carta de Presentación</a>` : ''}
        </div>
      </div>
    `
      )
      .join('')}
  </div>
</body>
</html>`;

    const htmlPath = path.join(this.outputDir, `Reporte_Semanal_${dateStr}.html`);
    fs.writeFileSync(htmlPath, html, 'utf-8');

    // Mantener también dashboard.html en la raíz de output para acceso rápido
    const dashboardPath = path.join(path.dirname(this.outputDir), 'dashboard.html');
    fs.writeFileSync(dashboardPath, html, 'utf-8');

    return { mdPath, htmlPath, dashboardPath };
  }
}
