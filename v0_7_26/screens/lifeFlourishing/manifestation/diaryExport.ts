import { t } from '../../../util/translation';
import type { ManifestationAspect, ManifestationLogEntry } from '../../../types/breakthrough';

/** Display names for the three manifestation aspects. Capitalised here so
 *  the exported file reads naturally on the aspect bump line. */
const ASPECT_DISPLAY_NAME: Record<ManifestationAspect, string> = {
  creativity: t('Creativity'),
  empathy: t('Empathy'),
  agency: t('Agency'),
};

const formatDate = (entry: ManifestationLogEntry): string =>
  `Year ${entry.year} · Month ${entry.month}`;

/** Build the plain-text body of an exported diary. Entries are emitted
 *  newest-first to mirror the diary panel order. Each entry is a date
 *  header, the entry text, and an optional "Aspect +N" line for entries
 *  that awarded an aspect bump. Entries are separated by blank lines so
 *  the file reads naturally in any text editor.
 *
 *  Pure function: takes the entries plus the manifestation name (used for
 *  the optional top-of-file title line) and returns the body string. */
export const buildDiaryExportText = (
  log: ManifestationLogEntry[],
  manifestationName: string,
): string => {
  if (log.length === 0) return '';

  const lines: string[] = [];
  // Trim whitespace defensively. Names are typed by the player and a stray
  // space would look odd in the file header.
  const trimmedName = manifestationName.trim();
  if (trimmedName.length > 0) {
    lines.push(trimmedName);
    lines.push('');
  }

  // Reverse so newest entries come first, matching the diary panel order.
  const newestFirst = [...log].reverse();
  newestFirst.forEach((entry, idx) => {
    lines.push(formatDate(entry));
    lines.push(t(entry.text));
    if (entry.aspect && entry.delta !== undefined && entry.delta > 0) {
      lines.push('');
      lines.push(`${ASPECT_DISPLAY_NAME[entry.aspect]} +${entry.delta}`);
    }
    if (idx < newestFirst.length - 1) {
      lines.push('');
    }
  });

  return lines.join('\n');
};

/** Build the suggested file name for a diary export. Whitespace becomes
 *  underscores and characters that are illegal in a file path are stripped
 *  so the OS file dialog can pre-populate a valid default. */
export const buildDiaryExportFilename = (manifestationName: string): string => {
  const safe = manifestationName.replace(/[/\\?%*:|"<>]/g, '').trim();
  const base = safe.replaceAll(/\s+/g, '_');
  return `${base.length > 0 ? `${base}_` : ''}Diary.txt`;
};
