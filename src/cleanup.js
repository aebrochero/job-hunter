import fs from 'node:fs';
import path from 'node:path';

const WEEKLY_FOLDER_REGEX = /^semana-(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/**
 * Elimina subcarpetas semanales `semana-YYYY-MM-DD` dentro de `outputRootDir`
 * cuya antigüedad sea estrictamente mayor a `maxAgeDays` días respecto a `referenceDate`.
 * Nunca elimina archivos sueltos ni carpetas que no coincidan con el patrón semanal.
 */
export function purgeOldCvFolders(outputRootDir, maxAgeDays = 15, referenceDate = new Date()) {
  if (!fs.existsSync(outputRootDir)) {
    return { removed: [], kept: [] };
  }

  const maxAge = Number.isFinite(maxAgeDays) && maxAgeDays >= 0 ? maxAgeDays : 15;
  const ref = referenceDate instanceof Date ? referenceDate : new Date(referenceDate);
  const refUtcMs = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());

  const removed = [];
  const kept = [];

  for (const entry of fs.readdirSync(outputRootDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const match = WEEKLY_FOLDER_REGEX.exec(entry.name);
    if (!match) continue;

    const year = Number.parseInt(match[1], 10);
    const month = Number.parseInt(match[2], 10);
    const day = Number.parseInt(match[3], 10);
    const folderUtcMs = Date.UTC(year, month - 1, day);
    const parsed = new Date(folderUtcMs);

    // Descartar fechas de calendario inválidas (ej. 2026-02-31)
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      continue;
    }

    const fullPath = path.join(outputRootDir, entry.name);
    const ageDays = Math.floor((refUtcMs - folderUtcMs) / MS_PER_DAY);

    if (ageDays > maxAge) {
      fs.rmSync(fullPath, { recursive: true, force: true });
      removed.push({ name: entry.name, path: fullPath, ageDays });
    } else {
      kept.push({ name: entry.name, path: fullPath, ageDays });
    }
  }

  return { removed, kept };
}
