import * as cheerio from 'cheerio';

/**
 * Cliente inteligente de Scraping y ScraperAPI
 */
export class JobScraper {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.scraperApiBase = 'http://api.scraperapi.com';
  }

  /**
   * Realiza la petición HTTP, ya sea directa o a través de ScraperAPI
   */
  async fetchUrl(targetUrl, options = {}) {
    const { useScraperApi = true, render = false, countryCode = null, timeout = 35000 } = options;

    let fetchUrl = targetUrl;
    if (useScraperApi) {
      if (!this.apiKey || this.apiKey === 'tu_scraper_api_key_aqui') {
        throw new Error('SCRAPER_API_KEY no ha sido configurada en el archivo .env');
      }

      const params = new URLSearchParams({
        api_key: this.apiKey,
        url: targetUrl,
      });

      if (render) {
        params.append('render', 'true');
      }
      if (countryCode) {
        params.append('country_code', countryCode);
      }

      fetchUrl = `${this.scraperApiBase}?${params.toString()}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(fetchUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8',
        },
      });

      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return { type: 'json', data: await response.json() };
      }

      const html = await response.text();
      return { type: 'html', data: html };
    } catch (error) {
      clearTimeout(timer);
      if (error.name === 'AbortError') {
        throw new Error(`Timeout al intentar obtener ${targetUrl}`);
      }
      throw error;
    }
  }

  /**
   * Limpia el HTML eliminando scripts, estilos, navegación y publicidad,
   * dejando únicamente el texto estructurado relevante para la IA.
   */
  cleanHtmlToText(html) {
    if (!html || typeof html !== 'string') return '';

    const $ = cheerio.load(html);

    // Eliminar elementos no esenciales y basura de tracking / publicidad
    $(
      'script, style, noscript, svg, path, iframe, nav, footer, header, form, [role="banner"], [role="navigation"], .ads, .ad, .cookie-banner, .popup'
    ).remove();

    // Extraer enlaces con texto relevante a vacantes
    const links = [];
    $('a[href]').each((_, el) => {
      const text = $(el).text().trim().replace(/\s+/g, ' ');
      const href = $(el).attr('href');
      if (
        text.length > 5 &&
        (text.toLowerCase().includes('frontend') ||
          text.toLowerCase().includes('react') ||
          text.toLowerCase().includes('developer') ||
          text.toLowerCase().includes('desarrollador') ||
          text.toLowerCase().includes('ingeniero') ||
          text.toLowerCase().includes('mobile') ||
          href.includes('job') ||
          href.includes('vacancy') ||
          href.includes('career') ||
          href.includes('oferta'))
      ) {
        links.push(`- [${text}](${href})`);
      }
    });

    // Obtener texto limpio
    let text = $('body').text() || $.text();
    text = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join('\n');

    // Comprimir espacios excesivos
    text = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');

    // Adjuntar enlaces clave al inicio para que Gemini pueda asociar ofertas con sus URLs
    const topLinks = links.slice(0, 30).join('\n');
    return `${topLinks ? `### ENLACES DE VACANTES DETECTADOS:\n${topLinks}\n\n### CONTENIDO DE LA PÁGINA:\n` : ''}${text.slice(0, 35000)}`;
  }

  /**
   * Búsqueda directa en LinkedIn usando la API pública de invitados (jobs-guest)
   * Sin login, ultra ligera, con fallback transparente a ScraperAPI si hay rate limiting (HTTP 429)
   */
  async searchLinkedInGuest(options = {}) {
    const {
      keywords = 'Frontend Developer',
      location = 'Colombia',
      remoteOnly = true,
      jobAgeDays = 7,
      page = 1,
      limit = 10,
    } = options;

    const params = new URLSearchParams({
      keywords,
      location,
      start: String((page - 1) * 10),
    });

    // f_WT=2 corresponde a Remote en LinkedIn
    if (remoteOnly) {
      params.append('f_WT', '2');
    }

    // f_TPR define la antigüedad de la publicación
    if (jobAgeDays) {
      const seconds = jobAgeDays * 86400;
      params.append('f_TPR', `r${seconds}`);
    }

    const guestUrl = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?${params.toString()}`;

    let html = '';
    try {
      // 1. Intentar petición directa con cabecera de navegador
      const res = await this.fetchUrl(guestUrl, { useScraperApi: false, timeout: 15000 });
      html = res.data;
    } catch (err) {
      console.warn(`   ⚠️ LinkedIn guest endpoint directo limitado o no disponible (${err.message}). Activando fallback ScraperAPI...`);
      // 2. Fallback a ScraperAPI para garantizar la disponibilidad
      const res = await this.fetchUrl(guestUrl, { useScraperApi: true, timeout: 35000 });
      html = res.data;
    }

    if (!html || typeof html !== 'string') return [];

    const $ = cheerio.load(html);
    const jobs = [];

    $('li').each((_, el) => {
      const title = $(el).find('.base-search-card__title').text().trim().replace(/\s+/g, ' ');
      let company = $(el).find('.base-search-card__subtitle a').text().trim() ||
                    $(el).find('.base-search-card__subtitle').text().trim();
      company = company.replace(/\s+/g, ' ');
      const jobLocation = $(el).find('.job-search-card__location').text().trim().replace(/\s+/g, ' ');
      let link = $(el).find('a.base-card__full-link').attr('href') || '';
      if (link) {
        link = link.split('?')[0]; // Limpiar tracking params
      }
      const date = $(el).find('time').attr('datetime') || $(el).find('time').text().trim();
      const idMatch = link.match(/\/(\d{6,})/);
      const id = idMatch ? idMatch[1] : null;

      if (title && (company || link)) {
        jobs.push({
          id,
          title,
          company: company || 'Empresa Confidencial',
          location: jobLocation || location,
          url: link || (id ? `https://www.linkedin.com/jobs/view/${id}` : ''),
          posted_date: date,
          source: 'LinkedIn (Guest API)',
        });
      }
    });

    return limit ? jobs.slice(0, limit) : jobs;
  }

  /**
   * Obtiene la descripción detallada de un empleo de LinkedIn vía jobs-guest
   */
  async getLinkedInJobDetailGuest(jobIdOrUrl) {
    let jobId = jobIdOrUrl;
    if (typeof jobIdOrUrl === 'string' && jobIdOrUrl.includes('linkedin.com')) {
      const match = jobIdOrUrl.match(/(\d{6,})/);
      if (match) jobId = match[1];
    }

    const detailUrl = `https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${jobId}`;

    let html = '';
    try {
      const res = await this.fetchUrl(detailUrl, { useScraperApi: false, timeout: 15000 });
      html = res.data;
    } catch {
      const res = await this.fetchUrl(detailUrl, { useScraperApi: true, timeout: 30000 });
      html = res.data;
    }

    return this.cleanHtmlToText(html);
  }
}

