/** Leave the central band untouched and correct half the logarithmic excess.
 * The cap limits the effect of a single seeded measurement and nonlinear sustain.
 */
export function guidanceCorrection(value: number, median: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(median) || median <= 0 || value < 0)
    throw new Error('Invalid guidance rating');
  const ratio = value / median;
  if (ratio >= 0.5 && ratio <= 2) return 1;
  const boundary = ratio < 0.5 ? 0.5 : 2;
  return (
    Math.round(Math.max(0.5, Math.min(2, Math.sqrt(boundary / Math.max(ratio, 0.0001)))) * 10000) /
    10000
  );
}

export function medianRating(values: number[]): number {
  if (!values.length) throw new Error('Missing authored guidance baseline');
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
}

/** Convert survival time back to the reference's cumulative incoming pressure.
 * Round ratios alone underestimate HP corrections once its damage ramps up.
 */
export function guidanceSurvivalCorrection(rounds: number, median: number): number {
  if (rounds >= median * 0.5 && rounds <= median * 2) return 1;
  const boundary = rounds < median * 0.5 ? median * 0.5 : median * 2;
  const target = Math.sqrt(rounds * boundary);
  const pressure = (time: number): number =>
    time <= 10 ? time : 10 + (1.25 * (Math.pow(1.25, time - 10) - 1)) / 0.25;
  return (
    Math.round(Math.max(0.5, Math.min(2, pressure(target) / pressure(rounds))) * 10000) / 10000
  );
}

export function guidanceOutlierScore(value: number, median: number): number {
  const ratio = value / Math.max(median, 0.0001);
  return Math.max(0, ratio - 2, 0.5 - ratio);
}
