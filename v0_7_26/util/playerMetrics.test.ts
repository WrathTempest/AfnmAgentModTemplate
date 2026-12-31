import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('merges play before loading, preserves records across years and batches checkpoints', async () => {
  let finishRead: (value: string) => void = () => {};
  const read = new Promise<string>((resolve) => {
    finishRead = resolve;
  });
  const write = vi.fn(async (_data: string) => {});
  vi.stubGlobal('window', { myFS: { readPlayerMetrics: () => read, writePlayerMetrics: write } });
  const metrics = await import('./playerMetrics');
  const old = new Date(2025, 5, 1).getTime();
  const now = new Date(2026, 5, 1).getTime();
  metrics.addMetric('visits', 2, old);
  const saving = metrics.flushPlayerMetrics();
  metrics.addMetric('visits', 4, now);
  metrics.maxMetric('hit', 3, old);
  finishRead(
    JSON.stringify({ version: 1, years: { 2025: { totals: { visits: 6 }, records: { hit: 8 } } } }),
  );
  await saving;
  await metrics.flushPlayerMetrics();
  expect(write).toHaveBeenCalledTimes(1);
  expect(await metrics.readMetricYears()).toEqual({
    2025: { totals: { visits: 8 }, records: { hit: 8 } },
    2026: { totals: { visits: 4 }, records: {} },
  });
});

it('preserves an unreadable file and retries a failed write without doubling counters', async () => {
  const read = vi.fn().mockResolvedValueOnce('bad json').mockResolvedValue(null);
  const write = vi.fn().mockRejectedValueOnce(Error('disk full')).mockResolvedValue(undefined);
  vi.stubGlobal('window', { myFS: { readPlayerMetrics: read, writePlayerMetrics: write } });
  const metrics = await import('./playerMetrics');
  metrics.addMetric('visits');
  await expect(metrics.flushPlayerMetrics()).rejects.toThrow();
  expect(write).not.toHaveBeenCalled();
  await expect(metrics.flushPlayerMetrics()).rejects.toThrow('disk full');
  metrics.addMetric('visits');
  await metrics.flushPlayerMetrics();
  expect(write.mock.lastCall?.[0]).toContain('"visits":2');
});
it('splits focused time at local New Year and excludes time in another window', async () => {
  const metrics = await import('./playerMetrics');
  const events = new EventTarget();
  const page = new EventTarget();
  let focused = true;
  let monotonic = 0;
  const midnight = new Date(2026, 0, 1).getTime();
  vi.stubGlobal('window', events);
  vi.stubGlobal(
    'document',
    Object.assign(page, { visibilityState: 'visible', hasFocus: () => focused }),
  );
  const sample = vi.fn();
  const wall = vi.spyOn(Date, 'now').mockImplementation(() => midnight - 1000 + monotonic);
  const clock = vi.spyOn(performance, 'now').mockImplementation(() => monotonic);
  const stop = metrics.startMetricClock(sample);
  try {
    monotonic = 2000;
    focused = false;
    events.dispatchEvent(new Event('blur'));
    monotonic = 10000;
    focused = true;
    events.dispatchEvent(new Event('focus'));
    monotonic = 11000;
    stop();
    expect(sample.mock.calls).toEqual([
      [1000, midnight - 1],
      [1000, midnight + 1000],
      [1000, midnight + 10000],
    ]);
  } finally {
    clock.mockRestore();
    wall.mockRestore();
  }
});
it('keeps the shortest measured time across hydration, including a same-day record', async () => {
  const write = vi.fn(async (_data: string) => {});
  vi.stubGlobal('window', {
    myFS: {
      readPlayerMetrics: async () =>
        JSON.stringify({
          version: 1,
          years: {
            2025: { totals: {}, records: {}, minimums: { breakthrough: 40 } },
            2026: { totals: {}, records: {}, minimums: { breakthrough: 8 } },
          },
        }),
      writePlayerMetrics: write,
    },
  });
  const metrics = await import('./playerMetrics');
  const at = new Date(2026, 0, 5).getTime();
  metrics.minMetric('breakthrough', 12, at);
  metrics.minMetric('sameDay', 0, at);
  await metrics.flushPlayerMetrics();
  expect((await metrics.readMetricYears())['2026'].minimums).toEqual({
    breakthrough: 8,
    sameDay: 0,
  });
  metrics.minMetric('breakthrough', 6, at);
  await metrics.flushPlayerMetrics();
  expect(write).toHaveBeenCalledTimes(2);
  metrics.minMetric('breakthrough', 9, at);
  await metrics.flushPlayerMetrics();
  expect(write).toHaveBeenCalledTimes(2);
  expect((await metrics.readMetricYears())['2025'].minimums).toEqual({ breakthrough: 40 });
});
