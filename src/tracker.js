import fs from 'node:fs';
import path from 'node:path';

const TRACKER_CSV_HEADER =
  'date,company,sector,role,role_type,channel,status,contact_person,fit_rating,notes,cv_file,cover_letter_file,source,deadline';

export const CANONICAL_STATUSES = [
  'drafted',
  'applied',
  'interview',
  'offer',
  'hired',
  'rejected',
  'no_response',
  'offer_declined',
  'withdrawn',
];

function escapeCsvField(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).replace(/\r?\n/g, ' ').trim();
  if (str.includes(',') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

/**
 * Gestor del ciclo de vida y seguimiento de postulaciones (Job Tracker)
 */
export class JobTracker {
  constructor(csvPath = 'job_search_tracker.csv') {
    this.csvPath = csvPath;
    this.init();
  }

  init() {
    if (!fs.existsSync(this.csvPath)) {
      fs.writeFileSync(this.csvPath, `${TRACKER_CSV_HEADER}\n`, 'utf-8');
    }
  }

  loadRows() {
    if (!fs.existsSync(this.csvPath)) return [];
    const content = fs.readFileSync(this.csvPath, 'utf-8');
    const lines = content.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length <= 1) return [];

    const headers = parseCsvLine(lines[0]);
    return lines.slice(1).map((line) => {
      const values = parseCsvLine(line);
      const row = {};
      headers.forEach((h, i) => {
        row[h] = values[i] || '';
      });
      return row;
    });
  }

  saveRows(rows) {
    const lines = [TRACKER_CSV_HEADER];
    for (const r of rows) {
      const fields = [
        r.date || new Date().toISOString().split('T')[0],
        r.company || '',
        r.sector || 'Tech',
        r.role || '',
        r.role_type || 'Frontend',
        r.channel || 'Portal',
        r.status || 'drafted',
        r.contact_person || '',
        r.fit_rating || '',
        r.notes || '',
        r.cv_file || '',
        r.cover_letter_file || '',
        r.source || '',
        r.deadline || '',
      ];
      lines.push(fields.map(escapeCsvField).join(','));
    }
    fs.writeFileSync(this.csvPath, `${lines.join('\n')}\n`, 'utf-8');
  }

  /**
   * Registra una vacante evaluada en estado "drafted" (documentos preparados)
   */
  recordDraftedJob(job, files = {}) {
    const rows = this.loadRows();
    const today = new Date().toISOString().split('T')[0];

    const cleanCompany = (job.company || '').trim();
    const cleanRole = (job.title || '').trim();

    // Buscar si ya existe la combinación empresa + rol
    const existingIndex = rows.findIndex(
      (r) =>
        r.company.toLowerCase() === cleanCompany.toLowerCase() &&
        r.role.toLowerCase() === cleanRole.toLowerCase()
    );

    const record = {
      date: today,
      company: cleanCompany,
      sector: job.sector || 'Tech / Software',
      role: cleanRole,
      role_type: 'Frontend Engineer',
      channel: job.source?.includes('LinkedIn') ? 'LinkedIn' : 'Web Portal',
      status: 'drafted',
      contact_person: job.contact_person || '',
      fit_rating: String(job.match_score || ''),
      notes: job.match_rationale || '',
      cv_file: files.cvPath ? path.basename(files.cvPath) : '',
      cover_letter_file: files.coverLetterPath ? path.basename(files.coverLetterPath) : '',
      source: job.url || job.source || '',
      deadline: job.deadline || '',
    };

    if (existingIndex >= 0) {
      // Preservar estado actual si ya estaba en applied o superior
      const currentStatus = rows[existingIndex].status;
      if (currentStatus && currentStatus !== 'drafted') {
        record.status = currentStatus;
      }
      rows[existingIndex] = { ...rows[existingIndex], ...record };
    } else {
      rows.push(record);
    }

    this.saveRows(rows);
    return record;
  }

  /**
   * Actualiza el estado de una postulación
   */
  updateStatus(company, role, newStatus, additionalNote = '') {
    if (!CANONICAL_STATUSES.includes(newStatus)) {
      throw new Error(`Estado '${newStatus}' no es válido. Opciones: ${CANONICAL_STATUSES.join(', ')}`);
    }

    const rows = this.loadRows();
    let updated = false;

    for (const r of rows) {
      if (
        r.company.toLowerCase() === company.toLowerCase() &&
        (!role || r.role.toLowerCase().includes(role.toLowerCase()))
      ) {
        r.status = newStatus;
        if (additionalNote) {
          const dateStr = new Date().toISOString().split('T')[0];
          r.notes = r.notes ? `${r.notes} | [${dateStr}] ${additionalNote}` : `[${dateStr}] ${additionalNote}`;
        }
        updated = true;
      }
    }

    if (updated) {
      this.saveRows(rows);
    }
    return updated;
  }

  /**
   * Obtiene vacantes en "applied" que llevan más de N días sin respuesta para follow-up
   */
  getSilentApplications(daysQuiet = 10) {
    const rows = this.loadRows();
    const now = new Date();
    const silent = [];

    for (const r of rows) {
      if (r.status === 'applied') {
        const appDate = new Date(r.date);
        const diffDays = Math.floor((now - appDate) / (1000 * 60 * 60 * 24));
        if (diffDays >= daysQuiet) {
          silent.push({
            ...r,
            days_quiet: diffDays,
          });
        }
      }
    }

    return silent;
  }

  /**
   * Detecta vacantes preparadas con fecha límite próxima (menos de N días)
   */
  getUrgentDrafts(daysThreshold = 7) {
    const rows = this.loadRows();
    const now = new Date();
    const urgent = [];

    for (const r of rows) {
      if (r.status === 'drafted' && r.deadline) {
        const dLine = new Date(r.deadline);
        const diffDays = Math.floor((dLine - now) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays <= daysThreshold) {
          urgent.push({ ...r, days_remaining: diffDays });
        }
      }
    }

    return urgent;
  }
}
