import { mkdtemp, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { prunePerformanceCaptures } from '../../electron/main/performanceCapture';

vi.mock('electron', () => ({ app: {}, contentTracing: {}, ipcMain: {}, screen: {} }));

describe('performance trace retention', () => {
  it('keeps only the two newest recent traces and leaves unrelated files alone', async () => {
    const folder = await mkdtemp(path.join(tmpdir(), 'performance-retention-'));
    const now = Date.now();
    const names = [0, 1, 2, 3].map((n) => `${n}0000000-0000-0000-0000-000000000000.json`);
    try {
      for (const [index, name] of names.entries()) {
        const file = path.join(folder, name);
        await writeFile(file, '{}');
        const time = new Date(now - (index === 3 ? 8 * 86400000 : index * 1000));
        await utimes(file, time, time);
      }
      await writeFile(path.join(folder, 'notes.json'), 'keep');
      await prunePerformanceCaptures(folder, now);
      for (const name of names.slice(0, 2)) {
        await expect(readFile(path.join(folder, name), 'utf8')).resolves.toBe('{}');
      }
      for (const name of names.slice(2)) {
        await expect(readFile(path.join(folder, name))).rejects.toHaveProperty('code', 'ENOENT');
      }
      expect(await readFile(path.join(folder, 'notes.json'), 'utf8')).toBe('keep');
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  });
});
