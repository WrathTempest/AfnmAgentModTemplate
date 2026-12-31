export interface RainDrop {
  startX: number;
  endX: number;
  duration: number;
  delay: number;
}

export const rainTimePeriod = 256;

/** Match a looping linear CSS animation, including its negative start delay. */
export function rainDropProgress(elapsed: number, duration: number, delay: number): number {
  return ((((elapsed - delay) % duration) + duration) % duration) / duration;
}

/** Pack immutable motion into six vertices per drop. The GPU advances the rain. */
export function rainVertexData(drops: readonly RainDrop[]): Float32Array {
  const corners: readonly [number, number][] = [
    [0, 0],
    [1, 0],
    [0, 1],
    [0, 1],
    [1, 0],
    [1, 1],
  ];
  const data = new Float32Array(drops.length * 6 * 6);
  let offset = 0;
  for (const drop of drops) {
    // Keep the clock precise during long sessions. Snapping life to divide the
    // wrap period changes speed by under 0.15%, with no jump at the clock wrap.
    const life = rainTimePeriod / Math.round(rainTimePeriod / (drop.duration / 1000));
    const phase = rainDropProgress(0, life * 1000, drop.delay);
    for (const [x, y] of corners) {
      data[offset++] = x;
      data[offset++] = y;
      data[offset++] = drop.startX;
      data[offset++] = drop.endX - drop.startX;
      data[offset++] = life;
      data[offset++] = phase;
    }
  }
  return data;
}
