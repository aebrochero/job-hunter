# 🤖 Job Hunter & ATS Tailor Automation

Sistema automatizado de prospección de empleo, scraping antibloqueos con **ScraperAPI**, filtrado inteligente con **Google Gemini (gemini-3.8-flash)**, y generación dinámica de **CVs ATS (.docx)** y Cartas de Presentación personalizadas por vacante para **Andrés Eduardo Brochero** (Senior Frontend Developer & Development Analyst).

> [!IMPORTANT]
> Este proyecto utiliza exclusivamente **`pnpm`** como gestor de paquetes para garantizar la integridad del árbol de dependencias y mitigar riesgos de seguridad. El uso de `npm` se encuentra bloqueado por configuración.

---

## 🚀 ¿Cómo funciona el flujo completo?

```
┌────────────────────────────────┐
│ Cronjob Semanal                │ (Windows 11 Task Scheduler o Hermes)
└──────────────┬─────────────────┘
               ▼
┌────────────────────────────────┐
│ ScraperAPI + Fetchers          │ 10 Portales (LinkedIn, Indeed, Get on Board, RemoteOK...)
│ Extracción limpia antibots     │ 10 Empresas (Mercado Libre, Rappi, Globant, Nubank...)
└──────────────┬─────────────────┘
               ▼
┌────────────────────────────────┐
│ Gemini AI (gemini-3.8-flash)   │ - Limpia el HTML y extrae vacantes estructuradas
│ Análisis y Scoring ATS         │ - Calcula Match Score (0-100%) vs perfil de Andrés
└──────────────┬─────────────────┘ - Extrae palabras clave ATS indispensables
               ▼
┌────────────────────────────────┐
│ Adaptación Automática de CV    │ Si Match ≥ 80%:
│ y Carta de Presentación        │ - Inyecta perfil adaptado y keywords en .docx base
└──────────────┬─────────────────┘ - Genera Carta de Presentación orientada al cargo
               ▼
┌────────────────────────────────┐
│ Entrega y Dashboard            │ Guarda todo en: output/semana-YYYY-MM-DD/
│                                │ - CV_ATS_Andres_Brochero_[Empresa]_[Cargo].docx
└────────────────────────────────┘ - Reporte_Semanal.html & .md con links directos
```

---

## 🛠️ Configuración Inicial

### 1. Claves de API (`.env`)
Abre el archivo `.env` en la raíz de este proyecto y coloca tus credenciales:

```env
SCRAPER_API_KEY=tu_api_key_de_scraperapi
GEMINI_API_KEY=tu_api_key_de_gemini
GEMINI_MODEL=gemini-3.8-flash
MIN_MATCH_SCORE=80
MAX_JOBS_PER_PORTAL=5
MAX_TOTAL_JOBS_TO_ANALYZE=25
```

### 2. Comandos con `pnpm`

```powershell
# Instalar dependencias con pnpm (npm está bloqueado)
pnpm install

# Correr el ciclo semanal de scraping y análisis
pnpm start

# Adaptar tu CV bajo demanda para una oferta puntual
pnpm run tailor -- --company "Nubank" --role "Senior React Engineer" --text "Requisitos: Next.js, React 19, TypeScript, AWS, CI/CD"

# Recompilar el archivo base .docx de Andrés
pnpm run build:cv
```

---

## ⏰ Programar el Cronjob en Windows 11

Para que corra automáticamente todas las semanas sin que tengas que acordarte:

```powershell
# Programa la tarea para todos los lunes a las 8:00 AM
.\setup-cronjob.ps1

# Si quieres cambiar el día u hora (ejemplo: Martes a las 9:30 AM):
.\setup-cronjob.ps1 -DayOfWeek Tuesday -Time "09:30am"

# Si quieres probar la tarea de inmediato en segundo plano:
.\setup-cronjob.ps1 -RunNow

# Si en algún momento quieres eliminar la programación:
.\setup-cronjob.ps1 -Remove
```

---

## 📂 Estructura de Salida Generada

Cada semana se crea una carpeta con fecha en `output/semana-YYYY-MM-DD/`:

```
output/semana-2026-10-14/
├── CV_ATS_Andres_Brochero_Mercado_Libre_Senior_Frontend.docx
├── Carta_Presentacion_Mercado_Libre.txt
├── CV_ATS_Andres_Brochero_Nubank_Frontend_Lead.docx
├── Carta_Presentacion_Nubank.txt
├── Reporte_Semanal_2026-10-14.md
└── Reporte_Semanal_2026-10-14.html    <-- Ábrelo en tu navegador para ver el dashboard interactivo
```
