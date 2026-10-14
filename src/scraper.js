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
}
