import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app, BrowserWindow, contentTracing, ipcMain } from 'electron';
import { promises as fs } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {
  createPerformanceCapture,
  registerPerformanceCapture,
} from '../../electron/main/performanceCapture';
import type { BugReportQueueRequest } from '../types/electron';
import { summarizePerformanceFrames } from './performanceFrames';

vi.mock('electron', () => ({
  app: { getPath: () => 'test-captures', getVersion: () => 'test-profiling' },
  contentTracing: { startRecording: vi.fn(), stopRecording: vi.fn() },
  ipcMain: { handle: vi.fn() },
  screen: {
    getDisplayMatching: () => ({
      size: { width: 1280, height: 800 },
      scaleFactor: 1,
      displayFrequency: 60,
    }),
  },
  BrowserWindow: class {
    webContents = { getZoomFactor: () => 1 };
    getBounds() {
      return { x: 0, y: 0, width: 1280, height: 800 };
    }
    isFocused() {
      return true;
    }
  },
}));
vi.mock('node:fs', () => ({
  promises: { mkdir: vi.fn(), readdir: vi.fn(), readFile: vi.fn(), unlink: vi.fn() },
}));

const report: BugReportQueueRequest = {
  screenshot: null,
  screenshotExt: 'jpg',
  stateJson: '{}',
  meta: {
    timestamp: 1,
    category: 'performance',
    screen: 'worldMap',
    description: 'capture',
    language: 'en',
    characterId: 'character',
    sessionId: 'session',
  },
};
const metrics = { elapsedMs: 20000, frameIntervalsMs: [16, 50], longTasks: [], context: {} };

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  vi.mocked(contentTracing.startRecording).mockResolvedValue(undefined);
  vi.mocked(contentTracing.stopRecording).mockResolvedValue('trace.json');
  vi.mocked(fs.readFile).mockResolvedValue(Buffer.from('{"traceEvents":[]}'));
  vi.mocked(fs.unlink).mockResolvedValue(undefined);
  vi.mocked(fs.readdir).mockResolvedValue([]);
});
afterEach(() => vi.useRealTimers());

describe('performance capture', () => {
  it('stops in main after 20 seconds and retains evidence until the report is durably queued', async () => {
    const queue = vi
      .fn<Parameters<typeof createPerformanceCapture>[1]>()
      .mockResolvedValue({ id: 'queued' });
    const recorder = createPerformanceCapture(() => new BrowserWindow(), queue);
    const capture = await recorder.start();
    expect(contentTracing.startRecording).toHaveBeenCalledWith(
      expect.objectContaining({ record_mode: 'record-continuously' }),
    );
    await expect(recorder.start()).rejects.toThrow('already pending');
    await vi.advanceTimersByTimeAsync(19999);
    expect(contentTracing.stopRecording).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(contentTracing.stopRecording).toHaveBeenCalledOnce();
    expect(fs.unlink).not.toHaveBeenCalled();
    await expect(recorder.finish('wrong-id', metrics, report)).rejects.toThrow('matching capture');
    await recorder.finish(capture.id, metrics, report);
    const [request, attachments] = queue.mock.calls[0];
    expect(request.meta).toMatchObject({ postToDiscord: false, appVersion: app.getVersion() });
    const compressed = attachments?.['performance-trace.json.gz'];
    if (!(compressed instanceof Uint8Array)) throw new Error('Missing trace bytes');
    expect(gunzipSync(compressed).toString()).toBe('{"traceEvents":[]}');
    expect(attachments?.['performance.json']).toContain('1280');
    expect(fs.unlink).toHaveBeenCalledOnce();
    await expect(recorder.finish(capture.id, metrics, report)).rejects.toThrow('matching capture');
  });

  it('preserves the original trace on packaging failure and allows another capture', async () => {
    const queue = vi.fn<Parameters<typeof createPerformanceCapture>[1]>().mockResolvedValue(null);
    const recorder = createPerformanceCapture(() => new BrowserWindow(), queue);
    const capture = await recorder.start();
    await vi.advanceTimersByTimeAsync(20000);
    await expect(recorder.finish(capture.id, metrics, report)).rejects.toThrow('Trace retained');
    expect(fs.unlink).not.toHaveBeenCalled();
    await recorder.start();
    await vi.advanceTimersByTimeAsync(20000);
  });

  it('does not expose capture handlers in ordinary builds', () => {
    registerPerformanceCapture(
      () => new BrowserWindow(),
      async () => null,
    );
    expect(ipcMain.handle).not.toHaveBeenCalled();
  });

  it('releases an abandoned capture after recording has stopped', async () => {
    const recorder = createPerformanceCapture(
      () => new BrowserWindow(),
      async () => null,
    );
    const abandoned = await recorder.start();
    await vi.advanceTimersByTimeAsync(140_000);
    await expect(recorder.finish(abandoned.id, metrics, report)).rejects.toThrow(
      'matching capture',
    );
    await expect(recorder.start()).resolves.toHaveProperty('id');
    await vi.advanceTimersByTimeAsync(140_000);
  });

  it('reports cadence percentiles and slow frames without treating empty samples as zero lag', () => {
    expect(summarizePerformanceFrames([16, 16, 50, 100, NaN, -1])).toMatchObject({
      count: 4,
      p50Ms: 16,
      p95Ms: 100,
      maxMs: 100,
      over50Ms: 1,
    });
    expect(summarizePerformanceFrames([])).toMatchObject({
      count: 0,
      averageFps: null,
      p95Ms: null,
    });
  });
});
