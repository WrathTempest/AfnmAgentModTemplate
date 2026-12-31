import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BugReportData } from '../components/hooks/analytics/types';
import {
  BUG_REPORT_CHUNK_BASE64_LENGTH,
  MAX_BUG_REPORT_ARCHIVE_BYTES,
  postBugReport,
} from './bugReportUpload';

const report: BugReportData = {
  reportId: '11111111-1111-4111-8111-111111111111',
  playerId: '22222222-2222-4222-8222-222222222222',
  characterId: 'character',
  sessionId: '33333333-3333-4333-8333-333333333333',
  timestamp: Date.UTC(2026, 9, 17),
  appVersion: 'test',
  platform: 'linux',
  category: 'performance',
  screen: 'map',
  language: 'en',
  description: 'capture',
  postToDiscord: false,
  zipBase64: Buffer.from('zip').toString('base64'),
};
afterEach(() => vi.unstubAllGlobals());

describe('bug report upload transport', () => {
  it('preserves the single-request protocol for small reports', async () => {
    const fetchMock = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    expect((await postBugReport('/upload', 'key', report)).ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      '/upload',
      expect.objectContaining({ body: JSON.stringify(report) }),
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('sends authenticated bounded chunks before publishing metadata, without changing archive bytes', async () => {
    const original = Buffer.alloc(22 * 1024 * 1024, 0x71);
    const chunks: Buffer[] = [];
    let completed = false;
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'X-API-Key': 'key' });
      if (typeof init.body !== 'string') throw new Error('Missing request body');
      expect(init.body.length).toBeLessThan(10 * 1024 * 1024);
      const body: Record<string, unknown> = JSON.parse(init.body);
      expect(body.reportId).toBe(report.reportId);
      expect(body.archiveBytes).toBe(original.length);
      if (body.action === 'uploadChunk') {
        expect(body.chunkIndex).toBe(chunks.length);
        if (typeof body.zipBase64 !== 'string') throw new Error('Missing chunk');
        expect(body.zipBase64.length).toBeLessThanOrEqual(BUG_REPORT_CHUNK_BASE64_LENGTH);
        chunks.push(Buffer.from(body.zipBase64, 'base64'));
      } else {
        expect(body.zipBase64).toBeUndefined();
        expect(body.postToDiscord).toBe(false);
        expect(Buffer.concat(chunks).equals(original)).toBe(true);
        completed = true;
      }
      return new Response('{}');
    });
    expect(
      (await postBugReport('/upload', 'key', { ...report, zipBase64: original.toString('base64') }))
        .ok,
    ).toBe(true);
    expect(completed).toBe(true);
  });

  it('stops on failed chunks and keeps reports retryable while an older server is deployed', async () => {
    const zipBase64 = 'A'.repeat(30 * 1024 * 1024);
    const fetchMock = vi.fn(async () => new Response('old server', { status: 400 }));
    vi.stubGlobal('fetch', fetchMock);
    expect((await postBugReport('/upload', 'key', { ...report, zipBase64 })).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledOnce();
    fetchMock.mockResolvedValue(new Response('unavailable', { status: 500 }));
    expect((await postBugReport('/upload', 'key', { ...report, zipBase64 })).status).toBe(500);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('accepts 100 MiB but rejects larger archives before making a request', async () => {
    const fetchMock = vi.fn(async () => new Response('retry', { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);
    const base64Length = Math.ceil(MAX_BUG_REPORT_ARCHIVE_BYTES / 3) * 4;
    const zipBase64 = 'A'.repeat(base64Length - 2) + '==';
    expect((await postBugReport('/upload', 'key', { ...report, zipBase64 })).status).toBe(500);
    expect(fetchMock).toHaveBeenCalledOnce();
    const tooLarge = 'A'.repeat(base64Length - 1) + '=';
    expect((await postBugReport('/upload', 'key', { ...report, zipBase64: tooLarge })).status).toBe(
      413,
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
