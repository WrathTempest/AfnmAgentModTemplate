// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PerformanceCaptureReporter } from './PerformanceCaptureReporter';
import { BugReportContext } from './BugReportContext';
import type { PerformanceCaptureAPI } from '../../../types/performanceCapture';

const { start, finish, showToast, registerKeys, queued } = vi.hoisted(() => ({
  start: vi.fn<PerformanceCaptureAPI['start']>(),
  finish: vi.fn<PerformanceCaptureAPI['finish']>(),
  showToast: vi.fn(),
  registerKeys: vi.fn<(priority: number, keys: Record<string, () => void>) => void>(),
  queued: vi.fn(),
}));
vi.mock('../../../mod/worldMapViewportRegistry', () => ({
  getActiveWorldMapReactFlow: () => null,
}));
vi.mock('../../../util/determineCurrentScreen', () => ({
  determineCurrentScreen: () => 'worldMap',
}));
vi.mock('../../../util/stickyState', () => ({ getStickyValue: () => 'en' }));
vi.mock('../../../util/translation', () => ({ t: (text: string) => text }));
vi.mock('../../hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => ({
    getReportContext: () => ({ characterId: 'character', sessionId: 'session' }),
  }),
}));
vi.mock('../../hooks/keybinding/useKeybinding', () => ({ useKeybinding: registerKeys }));
vi.mock('../../game/useToast', () => ({ useToast: () => ({ showToast }) }));
vi.mock('../../mui/GameButton', () => ({
  GameButton: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props} />,
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  start.mockResolvedValue({ id: 'capture-unique-id', durationMs: 20000 });
  finish.mockResolvedValue(undefined);
  window.performanceCaptureAPI = { start, finish };
  window.hasRedux = true;
  window.gameStore = {
    dispatch: () => undefined,
    getState: () => ({
      auction: {},
      combat: {},
      crafting: {},
      gameEvent: {},
      house: {},
      location: { current: 'Nine Mountain Sect' },
      newGame: { characterCreated: true },
      screen: { screen: 'worldMap' },
      worldMapViewport: { zoom: 0.5 },
    }),
    originalDispatch: () => undefined,
    subscribe: () => () => {},
  };
  let frameId = 0;
  vi.stubGlobal('requestAnimationFrame', () => ++frameId);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => {
  cleanup();
  delete window.performanceCaptureAPI;
  delete window.gameStore;
  delete window.hasRedux;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('captures from the controller binding without opening a form and automatically submits one complete report', async () => {
  render(
    <BugReportContext.Provider value={{ reportSaveLoadFailure: () => {}, reportQueued: queued }}>
      <PerformanceCaptureReporter />
    </BugReportContext.Provider>,
  );
  const keys = registerKeys.mock.calls[0][1];
  await act(async () => {
    keys.performanceCapture();
    keys.performanceCapture();
  });
  expect(start).toHaveBeenCalledOnce();
  expect(screen.getByText(/Recording performance/)).toBeTruthy();
  expect(finish).not.toHaveBeenCalled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(20000);
  });
  expect(finish).toHaveBeenCalledOnce();
  const [id, metrics, report] = finish.mock.calls[0];
  expect(id).toBe('capture-unique-id');
  expect(metrics.context).toMatchObject({
    start: { screen: 'worldMap', location: 'Nine Mountain Sect' },
    quality: 'high',
  });
  expect(report.meta).toMatchObject({
    category: 'performance',
    postToDiscord: false,
    screen: 'worldMap',
  });
  expect(report.meta.description).toContain('capture-unique-id');
  expect(report.stateJson).toContain('Nine Mountain Sect');
  expect(queued).toHaveBeenCalledOnce();
  expect(screen.getByText(/R3 \/ F9/)).toBeTruthy();
});

it('shows a capture failure and permits retry without submitting an empty report', async () => {
  start.mockRejectedValueOnce(new Error('tracing unavailable'));
  render(<PerformanceCaptureReporter />);
  await act(async () => {
    registerKeys.mock.calls[0][1].performanceCapture();
  });
  expect(finish).not.toHaveBeenCalled();
  expect(showToast).toHaveBeenCalledWith(expect.stringContaining('failed'), 6000, 'error');
  expect(screen.getByText(/R3 \/ F9/)).toBeTruthy();
});

it('measures consecutive frame timestamps, excluding startup while retaining real long frames', async () => {
  let sample: FrameRequestCallback | undefined;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    sample = callback;
    return 1;
  });
  render(<PerformanceCaptureReporter />);
  await act(async () => {
    registerKeys.mock.calls[0][1].performanceCapture();
  });
  // The first RAF may have a stale timestamp or arrive after slow tracing
  // startup. It establishes a baseline, rather than a fabricated interval.
  const first = performance.now() - 10;
  act(() => {
    sample?.(first);
    sample?.(first + 16);
    sample?.(first + 116);
    sample?.(first + 132);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(20000);
  });
  expect(finish.mock.calls[0][1].frameIntervalsMs).toEqual([16, 100, 16]);
});
