// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { initializeAnalyticsService } from './AnalyticsService';
import type { BugReportAPI, PendingBugReport } from '../../../types/electron';

const report: PendingBugReport = {
  id: 'pending-capture',
  timestamp: 123,
  characterId: 'captured-character',
  sessionId: 'captured-session',
  category: 'performance',
  screen: 'map',
  language: 'en',
  description: 'Panning',
  appVersion: 'captured-build',
  platform: 'linux',
  postToDiscord: false,
};
const upload = vi.fn<BugReportAPI['uploadPendingReport']>();
let analytics: ReturnType<typeof initializeAnalyticsService>;
beforeAll(() => {
  vi.useFakeTimers();
  analytics = initializeAnalyticsService({
    endpoint: '/analytics',
    apiKey: 'key',
    enabled: false,
    batchSize: 10,
    flushIntervalMs: 30000,
    maxRetries: 3,
  });
  window.bugReportAPI = {
    captureScreenshot: async () => null,
    queueReport: async () => null,
    listPendingReports: async () => [report],
    clearPendingReport: async () => {},
    uploadPendingReport: upload,
  };
});
afterAll(() => {
  delete window.bugReportAPI;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('renderer report upload', () => {
  it('sends only a small identifier request through IPC and never posts an archive', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    upload.mockResolvedValue({ success: true, bugReportId: report.id });
    expect(await analytics.uploadBugReport(report)).toEqual({
      success: true,
      bugReportId: report.id,
    });
    const request = upload.mock.calls[0]?.[0];
    expect(request).toEqual({
      id: report.id,
      playerId: expect.any(String),
      appVersion: report.appVersion,
      platform: report.platform,
    });
    expect(JSON.stringify(request).length).toBeLessThan(512);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('preserves a retryable upload failure returned by main', async () => {
    upload.mockResolvedValue({ success: false, error: 'HTTP 503', permanent: false });
    expect(await analytics.uploadBugReport(report)).toEqual({
      success: false,
      error: 'HTTP 503',
      permanent: false,
    });
  });
});
