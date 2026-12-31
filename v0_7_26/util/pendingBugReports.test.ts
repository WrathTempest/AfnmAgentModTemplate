import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  listPendingBugReports,
  uploadPendingBugReport,
} from '../../electron/main/pendingBugReports';

const stored = {
  id: 'report-1',
  timestamp: 123,
  category: 'performance',
  screen: 'map',
  description: 'Panning capture',
  language: 'en',
  characterId: 'original-character',
  sessionId: 'original-session',
  appVersion: 'captured-version',
  platform: 'linux',
  postToDiscord: false,
  zipBase64: Buffer.alloc(6 * 1024 * 1024, 0x71).toString('base64'),
};
const request = {
  id: stored.id,
  playerId: 'player',
  appVersion: 'new-version',
  platform: 'win32',
  discordAccessToken: 'connected-account-token',
};
let folder: string;
beforeEach(async () => {
  folder = await fs.mkdtemp(path.join(os.tmpdir(), 'afnm-pending-upload-test-'));
  await fs.writeFile(path.join(folder, `${stored.id}.json`), JSON.stringify(stored));
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await fs.rm(folder, { recursive: true, force: true });
});

describe('pending report process boundary', () => {
  it('lists oldest first without returning archive bytes to the renderer', async () => {
    await fs.writeFile(
      path.join(folder, 'older.json'),
      JSON.stringify({ ...stored, id: 'older', timestamp: 1 }),
    );
    const pending = await listPendingBugReports(folder);
    expect(pending.map((report) => report.id)).toEqual(['older', stored.id]);
    expect(pending[1]).toEqual(expect.objectContaining({ sessionId: stored.sessionId }));
    expect(JSON.stringify(pending).length).toBeLessThan(1024);
    expect(pending.every((report) => !('zipBase64' in report))).toBe(true);
  });

  it('loads and posts the unchanged archive with its captured metadata in main', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'X-API-Key': 'key' });
      if (typeof init.body !== 'string') throw new Error('Missing JSON body');
      const expected = {
        ...stored,
        reportId: stored.id,
        playerId: request.playerId,
      };
      const { id, ...body } = expected;
      void id;
      expect(JSON.parse(init.body)).toEqual(body);
      return new Response(JSON.stringify({ success: true, bugReportId: stored.id }));
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await uploadPendingBugReport(folder, request, '/upload', 'key')).toEqual({
      success: true,
      bugReportId: stored.id,
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    // Only the existing queue clears accepted reports, after receiving success.
    expect(JSON.parse(await fs.readFile(path.join(folder, `${stored.id}.json`), 'utf8'))).toEqual(
      stored,
    );
  });

  it('retains connected-account attribution and version fallbacks for older queued reports', async () => {
    const { appVersion, platform, ...legacy } = stored;
    void appVersion;
    void platform;
    await fs.writeFile(
      path.join(folder, `${stored.id}.json`),
      JSON.stringify({ ...legacy, postToDiscord: true, discordUsername: 'Reporter' }),
    );
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      if (typeof init.body !== 'string') throw new Error('Missing JSON body');
      expect(JSON.parse(init.body)).toMatchObject({
        appVersion: request.appVersion,
        platform: request.platform,
        discordAccessToken: request.discordAccessToken,
        discordUsername: 'Reporter',
        characterId: stored.characterId,
        sessionId: stored.sessionId,
      });
      return new Response(
        JSON.stringify({ success: true, gcsPath: 'archive', discordThreadId: 'thread' }),
      );
    });
    expect(await uploadPendingBugReport(folder, request, '/upload', 'key')).toEqual({
      success: true,
      gcsPath: 'archive',
      discordThreadId: 'thread',
    });
  });

  it.each([403, 408, 429, 500])(
    'keeps HTTP %i retry classification and the archive on disk',
    async (status) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => new Response('failed', { status })),
      );
      expect(await uploadPendingBugReport(folder, request, '/upload', 'key')).toEqual({
        success: false,
        error: `HTTP ${status}: failed`,
        permanent: status === 403,
      });
      expect((await fs.stat(path.join(folder, `${stored.id}.json`))).size).toBeGreaterThan(0);
    },
  );

  it('keeps network and invalid-response failures retryable', async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error('offline');
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await uploadPendingBugReport(folder, request, '/upload', 'key')).toMatchObject({
      success: false,
      error: expect.stringContaining('offline'),
    });
    vi.stubGlobal('fetch', async () => new Response('{}'));
    expect(await uploadPendingBugReport(folder, request, '/upload', 'key')).toMatchObject({
      success: false,
      error: expect.stringContaining('Invalid bug report upload response'),
    });
  });

  it('handles missing folders and removes malformed queue entries', async () => {
    expect(await listPendingBugReports(path.join(folder, 'missing'))).toEqual([]);
    await fs.writeFile(path.join(folder, 'broken.json'), '{');
    expect((await listPendingBugReports(folder)).map((report) => report.id)).toEqual([stored.id]);
    await expect(fs.stat(path.join(folder, 'broken.json'))).rejects.toThrow();
  });
});
