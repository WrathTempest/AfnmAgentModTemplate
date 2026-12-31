import type { VfxAction } from '../../../types/vfx';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Slow initial drive, then the majority of distance in the final part of the release. */
export function signatureFlight(progress: number, punch?: VfxAction['punch']): number {
  return clamp(progress) ** (punch?.launchPower ?? 1);
}

/** Uneven exposure favours a sharp onset, a readable peak and rapid material breakup. */
export function signatureContactFrame(elapsed: number): number | undefined {
  if (elapsed < 0 || elapsed >= 0.42) return;
  const boundaries = [0, 0.025, 0.09, 0.16, 0.24, 0.33];
  const frame = boundaries.filter((time) => elapsed >= time).length - 1;
  const next = boundaries[frame + 1];
  if (next === undefined) return frame;
  const start = frame === 0 ? 0 : next - Math.min(0.025, (next - boundaries[frame]) * 0.4);
  const progress = clamp((elapsed - start) / (next - start));
  return frame + progress * progress * (3 - 2 * progress);
}
