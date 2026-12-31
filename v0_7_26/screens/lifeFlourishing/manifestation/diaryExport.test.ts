import { describe, expect, it } from 'vitest';

import { ManifestationLogEntry } from '../../../types/breakthrough';
import { buildDiaryExportText, buildDiaryExportFilename } from './diaryExport';

const entry = (overrides: Partial<ManifestationLogEntry>): ManifestationLogEntry => ({
  year: 1116,
  month: 12,
  day: 3,
  text: 'Cleared a blocked spring at the pavilion.',
  ...overrides,
});

describe('buildDiaryExportText', () => {
  it('returns an empty string for an empty log', () => {
    expect(buildDiaryExportText([], 'Lou Tian')).toBe('');
  });

  it('formats a single entry with the date header above the text', () => {
    const log: ManifestationLogEntry[] = [
      entry({ text: 'Composed a new song by the moonlit pond.' }),
    ];

    const output = buildDiaryExportText(log, 'Lou Tian');

    expect(output).toContain('Lou Tian');
    expect(output).toContain('Year 1116 · Month 12');
    expect(output).toContain('Composed a new song by the moonlit pond.');
    // Date header must come before the text in the file.
    expect(output.indexOf('Year 1116 · Month 12')).toBeLessThan(
      output.indexOf('Composed a new song by the moonlit pond.'),
    );
  });

  it('appends an aspect delta line when the entry advanced an aspect', () => {
    const log: ManifestationLogEntry[] = [
      entry({
        text: 'Cleared a blocked spring at the pavilion.',
        aspect: 'creativity',
        delta: 1,
      }),
    ];

    const output = buildDiaryExportText(log, 'Lou Tian');

    expect(output).toContain('Creativity +1');
    // The aspect line must come after the entry text.
    expect(output.indexOf('Cleared a blocked spring')).toBeLessThan(
      output.indexOf('Creativity +1'),
    );
  });

  it('omits the aspect line when the entry did not advance an aspect', () => {
    const log: ManifestationLogEntry[] = [
      entry({
        text: 'Tried a joke that landed in silence.',
        aspect: 'empathy',
        delta: 0,
      }),
    ];

    const output = buildDiaryExportText(log, 'Lou Tian');

    expect(output).not.toContain('Empathy');
  });

  it('orders entries newest first to match the in-game diary', () => {
    // The log is stored oldest-first (per the ManifestationLogEntry docs),
    // passing the data in that order so reversing produces a strict
    // newest-first output.
    const log: ManifestationLogEntry[] = [
      entry({ year: 1116, month: 10, text: 'Oldest entry.' }),
      entry({ year: 1116, month: 11, text: 'Middle entry.' }),
      entry({ year: 1116, month: 12, text: 'Newest entry.' }),
    ];

    const output = buildDiaryExportText(log, 'Lou Tian');

    const idxNewest = output.indexOf('Newest entry.');
    const idxMiddle = output.indexOf('Middle entry.');
    const idxOldest = output.indexOf('Oldest entry.');

    expect(idxNewest).toBeGreaterThan(-1);
    expect(idxMiddle).toBeGreaterThan(idxNewest);
    expect(idxOldest).toBeGreaterThan(idxMiddle);
  });

  it('separates entries with a blank line so the export reads naturally', () => {
    const log: ManifestationLogEntry[] = [
      entry({ month: 11, text: 'Second.' }),
      entry({ month: 12, text: 'First.' }),
    ];

    const output = buildDiaryExportText(log, 'Lou Tian');

    // Between the Month 12 entry (first in output) and the Month 11 entry
    // (second in output) there should be exactly one blank line.
    expect(output).toMatch(/First\.\n\nYear 1116 · Month 11/);
  });
});

describe('buildDiaryExportFilename', () => {
  it('uses the manifestation name with the diary suffix', () => {
    expect(buildDiaryExportFilename('Lou Tian')).toBe('Lou_Tian_Diary.txt');
  });

  it('falls back to Diary when the name is empty', () => {
    expect(buildDiaryExportFilename('')).toBe('Diary.txt');
  });

  it('replaces whitespace with underscores so the file path stays valid', () => {
    expect(buildDiaryExportFilename('Lou  Tian')).toBe('Lou_Tian_Diary.txt');
  });

  it('strips characters that would break a file path', () => {
    expect(buildDiaryExportFilename('Lou/Tian:of*Shen?')).toBe('LouTianofShen_Diary.txt');
  });
});
