/** Frame intervals measure presentation cadence, not CPU or GPU execution time. */
export function summarizePerformanceFrames(intervals: readonly number[]) {
  const sorted = intervals
    .filter((value) => Number.isFinite(value) && value > 0)
    .sort((a, b) => a - b);
  const elapsed = sorted.reduce((sum, value) => sum + value, 0);
  return {
    count: sorted.length,
    averageFps: elapsed ? (sorted.length * 1000) / elapsed : null,
    p50Ms: sorted.length ? sorted[Math.ceil(sorted.length * 0.5) - 1] : null,
    p95Ms: sorted.length ? sorted[Math.ceil(sorted.length * 0.95) - 1] : null,
    p99Ms: sorted.length ? sorted[Math.ceil(sorted.length * 0.99) - 1] : null,
    maxMs: sorted.at(-1) ?? null,
    over33Ms: sorted.filter((value) => value > 33.33).length,
    over50Ms: sorted.filter((value) => value > 50).length,
  };
}
