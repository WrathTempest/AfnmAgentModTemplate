import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it('waits for an in-flight checkpoint and persists newer events before acknowledging window close', async () => {
  const { addMetric, flushPlayerMetrics, startPlayerMetrics } = await import('./playerMetrics');
  let onClose: (() => Promise<void>) | undefined;
  const firstWrite = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  const documents: string[] = [];
  vi.stubGlobal('window', {
    setInterval,
    clearInterval,
    myFS: {
      onFlushPlayerMetrics(handler: () => Promise<void>) {
        onClose = handler;
        return () => {
          onClose = undefined;
        };
      },
      readPlayerMetrics: async () => null,
      writePlayerMetrics: async (data: string) => {
        if (!documents.length) {
          started.resolve();
          await firstWrite.promise;
        }
        documents.push(data);
      },
    },
  });
  const stop = startPlayerMetrics();
  try {
    const date = new Date(2026, 0, 2).getTime();
    addMetric('piLipRequestsAccepted', 1, date);
    const checkpoint = flushPlayerMetrics();
    await started.promise;
    addMetric('piLipRequestsAccepted', 2, date);
    if (!onClose) throw Error('Shutdown handler missing');
    const closing = onClose();
    firstWrite.resolve();
    await Promise.all([checkpoint, closing]);
    expect(
      documents.map((raw) => JSON.parse(raw).years['2026'].totals.piLipRequestsAccepted),
    ).toEqual([1, 3]);
  } finally {
    firstWrite.resolve();
    stop();
  }
});
