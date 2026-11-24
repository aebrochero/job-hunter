import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const COMPANY_MAX = 40;
const TITLE_MAX = 60;
const HASH_LEN = 6;
const NON_SLUG = /[^a-z0-9]+/g;

/**
 * Convierte texto en slug ASCII limpio en minúsculas
 */
export function slugify(text) {
  if (!text) return '';
  const normalized = String(text).normalize('NFKD');
  const ascii = normalized.replace(/[\u0300-\u036f]/g, '').replace(/[^\x00-\x7F]/g, '');
  return ascii.toLowerCase().replace(NON_SLUG, '-').replace(/^-+|-+$/g, '');
}

/**
 * Limita longitud sin perder unicidad agregando hash SHA-1
 */
function capSlug(slug, limit) {
  if (!slug || slug.length <= limit) return slug;
  const hash = crypto.createHash('sha1').update(slug).digest('hex').slice(0, HASH_LEN);
  const trimmed = slug.slice(0, limit).replace(/-+$/, '');
  return `${trimmed}-${hash}`;
}

/**
 * Genera la clave canónica determinística para una vacante: <company-slug>_<title-slug>
 */
export function makeJobKey(company, title, url = '') {
  let companySlug = capSlug(slugify(company), COMPANY_MAX) || 'unknown-company';
  let titleSlug = capSlug(slugify(title), TITLE_MAX);

  if (!titleSlug) {
    const basis = url ? slugify(url) : slugify(title);
    const hash = crypto.createHash('sha1').update(url || title || 'untitled').digest('hex').slice(0, HASH_LEN);
    titleSlug = basis ? `${basis.slice(0, 30)}-${hash}` : `untitled-${hash}`;
  }

  return `${companySlug}_${titleSlug}`;
}

/**
 * Administrador de vacantes vistas para deduplicación permanente
 */
export class JobDeduplicator {
  constructor(storagePath = 'output/seen_jobs.json') {
    this.storagePath = storagePath;
    this.seen = {};
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.storagePath)) {
        const raw = fs.readFileSync(this.storagePath, 'utf-8');
        this.seen = JSON.parse(raw);
      }
    } catch (err) {
      console.warn(`⚠️ No se pudo leer ${this.storagePath}, iniciando registro vacío:`, err.message);
      this.seen = {};
    }
  }

  save() {
    try {
      const dir = path.dirname(this.storagePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.storagePath, JSON.stringify(this.seen, null, 2), 'utf-8');
    } catch (err) {
      console.error(`Error guardando ${this.storagePath}:`, err.message);
    }
  }

  /**
   * Verifica si una vacante ya fue procesada anteriormente
   */
  has(company, title, url = '') {
    const key = makeJobKey(company, title, url);
    if (this.seen[key]) return true;

    // Búsqueda secundaria por URL normalizada
    if (url) {
      const cleanUrl = url.split('?')[0].replace(/\/+$/, '');
      for (const entry of Object.values(this.seen)) {
        if (entry.url && entry.url.split('?')[0].replace(/\/+$/, '') === cleanUrl) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Registra una vacante vista
   */
  add(company, title, url, metadata = {}) {
    const key = makeJobKey(company, title, url);
    this.seen[key] = {
      key,
      company,
      title,
      url,
      first_seen: new Date().toISOString(),
      ...metadata,
    };
    return key;
  }
}
