import { Packer } from 'docx';
import fs from 'fs';
import path from 'path';
import { buildAndresAtsDocx } from '../scripts/build-perfect-ats-docx.js';

/**
 * Módulo para adaptar el CV ATS de Andrés Eduardo Brochero según la vacante específica
 */
export class CvTailor {
  constructor(baseCvPath) {
    this.baseCvPath = baseCvPath;
  }

  /**
   * Genera un nuevo CV .docx adaptado milimétricamente a la oferta
   */
  async generateTailoredCv(job, tailoredData, outputDir) {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const customSubtitle = tailoredData.tailored_subtitle ||
      `Frontend Developer | Next.js, React, TypeScript, Tailwind CSS | Full Stack with Node.js & PostgreSQL | Testing (Playwright) | Cloud (AWS/GCP)`;

    const paragraphs = tailoredData.tailored_profile_paragraphs || [];
    const customSummary = Array.isArray(paragraphs) ? paragraphs.join(' ') : paragraphs;

    const highlightedSkills = tailoredData.highlighted_skills || null;

    // Generar documento .docx puro y optimizado para ATS
    const doc = buildAndresAtsDocx({
      customSubtitle,
      customSummary,
      highlightedSkills,
    });

    const buffer = await Packer.toBuffer(doc);

    const cleanCompanyName = (job.company || 'Empresa').replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleanJobTitle = (job.title || 'Frontend').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `CV_ATS_Andres_Brochero_${cleanCompanyName}_${cleanJobTitle}.docx`;
    const outputPath = path.join(outputDir, filename);

    fs.writeFileSync(outputPath, buffer);
    return outputPath;
  }

  /**
   * Guarda la carta de presentación generada
   */
  saveCoverLetter(job, coverLetterData, outputDir) {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const cleanCompanyName = (job.company || 'Empresa').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Carta_Presentacion_${cleanCompanyName}.txt`;
    const outputPath = path.join(outputDir, filename);

    const fullContent =
      `ASUNTO RECOMENDADO: ${coverLetterData.subject || `Application: ${job.title} - Andrés Eduardo Brochero Álvarez`}\n\n` +
      `EMPRESA: ${job.company}\n` +
      `PUESTO: ${job.title}\n` +
      `FECHA: ${new Date().toLocaleDateString('es-CO')}\n` +
      `CANDIDATO: Andrés Eduardo Brochero Álvarez (Frontend & Full Stack Developer)\n` +
      `CONTACTO: +57 312 508 6035 | aebrochero@utp.edu.co | https://www.linkedin.com/in/aebrochero/ | https://github.com/aebrochero\n` +
      `--------------------------------------------------------------------------------\n\n` +
      `${coverLetterData.content}\n`;

    fs.writeFileSync(outputPath, fullContent, 'utf-8');
    return outputPath;
  }
}
