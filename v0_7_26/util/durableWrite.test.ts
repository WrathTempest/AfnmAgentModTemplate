import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
// The durable-write helper lives with the Electron main process but is pure
// Node (fs/path only), so it can be unit-tested directly here.
import { durableWriteFile } from '../../electron/main/durableWrite';

describe('durableWriteFile', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'durable-write-'));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('writes content that round-trips', async () => {
    const target = path.join(dir, 'save.json');
    await durableWriteFile(target, '{"a":1}');
    expect(fs.readFileSync(target, 'utf8')).toBe('{"a":1}');
  });

  it('leaves no temp file behind after a successful write', async () => {
    const target = path.join(dir, 'save.json');
    await durableWriteFile(target, 'hello');
    expect(fs.existsSync(target + '.tmp')).toBe(false);
  });

  it('atomically replaces existing content (never truncates the destination)', async () => {
    const target = path.join(dir, 'save.json');
    fs.writeFileSync(target, 'OLD-GOOD-CONTENT');
    await durableWriteFile(target, 'NEW-GOOD-CONTENT');
    // Destination is either fully old or fully new, here fully new.
    expect(fs.readFileSync(target, 'utf8')).toBe('NEW-GOOD-CONTENT');
  });

  it('leaves the previous good file intact when verification fails', async () => {
    const target = path.join(dir, 'save.json');
    fs.writeFileSync(target, 'OLD-GOOD-CONTENT');

    await expect(
      durableWriteFile(target, 'not valid json', (written) => {
        JSON.parse(written); // throws -> aborts the swap
      }),
    ).rejects.toThrow();

    // The destination must still hold the previous good content.
    expect(fs.readFileSync(target, 'utf8')).toBe('OLD-GOOD-CONTENT');
    // And the temp file must have been cleaned up.
    expect(fs.existsSync(target + '.tmp')).toBe(false);
  });
});
