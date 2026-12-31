import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('merges days recorded during loading and keeps a leap year in twelve integers', async () => {
  const january = [1, ...Array<number>(11).fill(0)];
  const read = JSON.stringify({
    version: 1,
    years: { 2024: { totals: {}, records: {}, playedDays: january } },
  });
  const write = vi.fn(async (_data: string) => {});
  vi.stubGlobal('window', {
    myFS: { readPlayerMetrics: async () => read, writePlayerMetrics: write },
  });
  const metrics = await import('./playerMetrics');
  for (let day = 2; day <= 366; day++) {
    const time = new Date(2024, 0, day, 12).getTime();
    metrics.recordPlayedDay(time);
    metrics.recordPlayedDay(time);
  }
  await metrics.flushPlayerMetrics();
  const masks = (await metrics.readMetricYears())['2024'].playedDays;
  expect(masks).toHaveLength(12);
  expect(masks?.[0]).toBe(2 ** 31 - 1);
  expect(masks?.[1]).toBe(2 ** 29 - 1);
  expect(write).toHaveBeenCalledTimes(1);
});
