/**
 * Tests for saveDeletion, the file-system cleanup logic invoked by the
 * `deleteSave` IPC handler.
 *
 * These exist to lock in the behaviour reported in issue #7277, where
 * characters could not be deleted and reappeared on the main menu. The root
 * cause was that `writeSave` creates a `<saveName>.json.bak` rollback copy
 * next to every save, but the original delete handler only removed the main
 * `.json` and `.meta.json` files. The orphan `.bak` was then rehydrated by
 * `readSave` (which falls back to the rollback copy when the main file is
 * missing), resurrecting the deleted character.
 *
 * The helper lives with the Electron main process but is pure Node
 * (fs/path only), so it can be unit-tested directly here. This mirrors the
 * existing pattern used for `durableWrite`.
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  deleteSaveFiles,
  getSaveFilePaths,
  PLAYER_METRICS_FILENAME,
} from '../../electron/main/saveDeletion';

describe('deleteSaveFiles', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'afnm-delete-save-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('preserves the account metrics file when a save slot has the reserved name', async () => {
    const metricsPath = path.join(tmpDir, PLAYER_METRICS_FILENAME);
    const data = '{"version":1,"years":{}}';
    fs.writeFileSync(metricsPath, data);
    const slot = path.basename(PLAYER_METRICS_FILENAME, '.json');
    await expect(deleteSaveFiles(tmpDir, slot)).rejects.toThrow('reserved');
    expect(() => getSaveFilePaths(tmpDir, slot.toUpperCase())).toThrow('reserved');
    expect(fs.readFileSync(metricsPath, 'utf8')).toBe(data);
  });

  /**
   * Issue #7277 reproduction: deleting a save must also remove the
   * `<saveName>.json.bak` rollback copy. If the .bak survives, `readSave`
   * will silently restore the deleted save from the rollback file on the
   * next access.
   */
  it('removes the .bak rollback copy along with the main save and metadata', async () => {
    const saveName = 'my-character';
    const { saveFilePath, metaFilePath, backupFilePath } = getSaveFilePaths(
      tmpDir,
      saveName,
    );

    fs.writeFileSync(saveFilePath, '{"version":"0.7.4"}');
    fs.writeFileSync(metaFilePath, '{"playerName":"Hero"}');
    fs.writeFileSync(backupFilePath, '{"version":"0.7.3"}');

    const result = await deleteSaveFiles(tmpDir, saveName);

    expect(result).toBe(true);
    expect(fs.existsSync(saveFilePath)).toBe(false);
    expect(fs.existsSync(metaFilePath)).toBe(false);
    expect(fs.existsSync(backupFilePath)).toBe(false);
  });

  it('still succeeds when only the main save exists (no metadata, no .bak)', async () => {
    const saveName = 'legacy-save';
    const { saveFilePath, metaFilePath, backupFilePath } = getSaveFilePaths(
      tmpDir,
      saveName,
    );

    fs.writeFileSync(saveFilePath, '{"version":"0.7.4"}');

    const result = await deleteSaveFiles(tmpDir, saveName);

    expect(result).toBe(true);
    expect(fs.existsSync(saveFilePath)).toBe(false);
    expect(fs.existsSync(metaFilePath)).toBe(false);
    expect(fs.existsSync(backupFilePath)).toBe(false);
  });

  it('returns false (and does not throw) when the main save does not exist', async () => {
    const result = await deleteSaveFiles(tmpDir, 'never-existed');

    expect(result).toBe(false);
  });

  it('removes a leftover .bak even when the main save is already gone', async () => {
    // Simulates the bug scenario: the user previously deleted the main save
    // (so only the orphan .bak remains). A subsequent delete call must still
    // scrub the .bak, so the character cannot be resurrected by `readSave`.
    const saveName = 'orphan-bak';
    const { backupFilePath } = getSaveFilePaths(tmpDir, saveName);
    fs.writeFileSync(backupFilePath, '{"version":"0.7.3"}');

    const result = await deleteSaveFiles(tmpDir, saveName);

    expect(result).toBe(false);
    expect(fs.existsSync(backupFilePath)).toBe(false);
  });

  it('sanitises the save name so a malicious caller cannot escape the folder', async () => {
    const safeName = '../../../etc/passwd';
    const { saveFilePath } = getSaveFilePaths(tmpDir, safeName);
    fs.writeFileSync(saveFilePath, 'x');

    await deleteSaveFiles(tmpDir, safeName);

    expect(fs.existsSync(saveFilePath)).toBe(false);
  });
});
