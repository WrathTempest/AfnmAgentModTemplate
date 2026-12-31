// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import type { BugReportAPI, PendingBugReport } from '../../../types/electron';
import type { BugReportResponse } from '../../hooks/analytics/types';
import { ToastContext } from '../../game/toastContext';
import { usePendingBugReportUploads } from './usePendingBugReportUploads';

/**
 * The upload queue retries with a doubling backoff that tops out at five
 * minutes, so a player who files a report while offline used to be left with
 * "Uploading report…" burned into the corner of the screen for the rest of the
 * session. The indicator now tells them once that the upload has moved to the
 * background and then gets out of the way; the outcome arrives as a toast.
 */

const { uploadBugReport } = vi.hoisted(() => ({
  uploadBugReport: vi.fn<(report: PendingBugReport) => Promise<BugReportResponse>>(),
}));

vi.mock('../../hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => ({ uploadBugReport }),
}));

const REPORT: PendingBugReport = {
  id: 'report-1',
  timestamp: 1,
  category: 'bug',
  screen: 'worldMap',
  description: 'the thing broke',
  language: 'en',
  characterId: 'char-1',
  sessionId: 'session-1',
};

/** Contents of the pending folder, drained by clearPendingReport. */
let pending: PendingBugReport[] = [];
const clearPendingReport = vi.fn((id: string) => {
  pending = pending.filter((report) => report.id !== id);
  return Promise.resolve();
});
const showToast = vi.fn();

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ToastContext.Provider value={{ showToast }}>{children}</ToastContext.Provider>
);

/** Lets the queue's promises settle without moving the clock. */
const flush = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
};

const advance = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

describe('usePendingBugReportUploads', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pending = [REPORT];
    uploadBugReport.mockReset();
    clearPendingReport.mockClear();
    showToast.mockClear();
    const api: BugReportAPI = {
      captureScreenshot: () => Promise.resolve(null),
      queueReport: () => Promise.resolve({ id: REPORT.id }),
      listPendingReports: () => Promise.resolve([...pending]),
      uploadPendingReport: () => Promise.resolve({ success: true }),
      clearPendingReport,
    };
    window.bugReportAPI = api;
  });

  afterEach(() => {
    cleanup();
    delete window.bugReportAPI;
    vi.useRealTimers();
  });

  it('drops the indicator after announcing the retry, and keeps it down while the queue retries in the background', async () => {
    // The first attempt hangs so the in-flight state can be observed, then
    // fails; every attempt after that fails too until the test says otherwise.
    let failFirstAttempt: (result: BugReportResponse) => void = () => {};
    uploadBugReport.mockImplementationOnce(
      () =>
        new Promise<BugReportResponse>((resolve) => {
          failFirstAttempt = resolve;
        }),
    );
    uploadBugReport.mockImplementation(() =>
      Promise.resolve({ success: false, error: 'You appear to be offline' }),
    );

    const { result } = renderHook(() => usePendingBugReportUploads(), { wrapper });

    await flush();
    expect(result.current.status).toBe('uploading');

    await act(async () => {
      failFirstAttempt({ success: false, error: 'You appear to be offline' });
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current.status).toBe('retrying');

    // The second attempt fires 5s later, inside the 6s notice window: it must
    // not put "Uploading report…" back on screen.
    await advance(5_000);
    expect(result.current.status).toBe('retrying');
    expect(uploadBugReport).toHaveBeenCalledTimes(2);

    // Notice expires, and the queue goes quiet.
    await advance(1_000);
    expect(result.current.status).toBe('idle');

    // Third attempt, 10s of backoff later. Still nothing on screen.
    await advance(10_000);
    expect(uploadBugReport).toHaveBeenCalledTimes(3);
    expect(result.current.status).toBe('idle');
    expect(showToast).not.toHaveBeenCalled();

    // Final state: the report lands, and the toast is what tells the player.
    uploadBugReport.mockImplementation(() => Promise.resolve({ success: true }));
    await advance(20_000);

    expect(clearPendingReport).toHaveBeenCalledWith(REPORT.id);
    expect(showToast).toHaveBeenCalledTimes(1);
    expect(showToast.mock.calls[0]?.[2]).toBe('success');
    expect(result.current.status).toBe('idle');
  });

  it('shows nothing once a report uploads first time', async () => {
    uploadBugReport.mockImplementation(() => Promise.resolve({ success: true }));

    const { result } = renderHook(() => usePendingBugReportUploads(), { wrapper });

    await flush();
    await advance(0);

    expect(result.current.status).toBe('idle');
    expect(showToast).toHaveBeenCalledTimes(1);
    expect(showToast.mock.calls[0]?.[2]).toBe('success');
  });

  it('announces a permanently rejected report instead of retrying it forever', async () => {
    uploadBugReport.mockImplementation(() =>
      Promise.resolve({ success: false, permanent: true, error: 'Report too large' }),
    );

    const { result } = renderHook(() => usePendingBugReportUploads(), { wrapper });

    await flush();
    await advance(0);

    expect(uploadBugReport).toHaveBeenCalledTimes(1);
    expect(clearPendingReport).toHaveBeenCalledWith(REPORT.id);
    expect(showToast.mock.calls[0]?.[2]).toBe('error');
    expect(result.current.status).toBe('idle');
  });
});
