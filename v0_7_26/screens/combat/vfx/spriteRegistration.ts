import type { AlphaBounds } from './alphaBounds';

export interface BeamRegistration extends AlphaBounds {
  coreY: number;
  coreHeight: number;
}
export interface AlignmentSettings {
  alphaThreshold: number;
  rowDensity: number;
  contentWidth: number;
  padding: number;
}
export interface AlignmentRegistration extends AlphaBounds {
  scale: number;
  centers: Array<{
    x: number;
    y: number;
    width: number;
    canvasWidth: number;
    canvasHeight: number;
  }>;
}

export function measureBeamRegistration(
  cells: readonly Uint8ClampedArray[],
  width: number,
  height: number,
): BeamRegistration {
  let left = width,
    right = 0,
    top = height,
    bottom = 0,
    total = 0;
  const mass = Array.from({ length: height }, () => 0);
  for (const pixels of cells)
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const alpha = pixels[(y * width + x) * 4 + 3] ?? 0;
        if (alpha > 12) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        if (x > width * 0.2 && x < width * 0.8) {
          const density = alpha * alpha;
          mass[y] = (mass[y] ?? 0) + density;
          total += density;
        }
      }
  if (left >= right || top >= bottom || !total) throw new Error('Empty beam');
  let sum = 0,
    lower = -1,
    upper = height;
  for (const [y, value] of mass.entries()) {
    sum += value;
    if (lower < 0 && sum >= total * 0.2) lower = y;
    if (sum >= total * 0.8) {
      upper = y;
      break;
    }
  }
  return {
    left,
    right,
    top,
    bottom,
    coreY: (lower + upper) / 2 - top + 10,
    coreHeight: Math.max(6, upper - lower + 1),
  };
}

export function measureAlignmentRegistration(
  cells: readonly { pixels: Uint8ClampedArray; width: number; height: number }[],
  settings: AlignmentSettings,
): AlignmentRegistration {
  const centers = cells.map(({ pixels, width, height }) => {
    const counts = Array.from({ length: height }, () => 0);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if ((pixels[(y * width + x) * 4 + 3] ?? 0) > settings.alphaThreshold)
          counts[y] = (counts[y] ?? 0) + 1;
    const density = Math.max(...counts) * settings.rowDensity;
    let first = height,
      last = 0,
      left = width,
      right = 0;
    for (let y = 0; y < height; y++)
      if ((counts[y] ?? 0) > 0 && (counts[y] ?? 0) >= density) {
        first = Math.min(first, y);
        last = Math.max(last, y);
        for (let x = 0; x < width; x++)
          if ((pixels[(y * width + x) * 4 + 3] ?? 0) > settings.alphaThreshold) {
            left = Math.min(left, x);
            right = Math.max(right, x);
          }
      }
    if (first > last) throw new Error('Empty aligned VFX frame');
    return {
      x: (left + right) / 2,
      y: (first + last) / 2,
      width: right - left + 1,
      canvasWidth: width,
      canvasHeight: height,
    };
  });
  const scale = settings.contentWidth / Math.max(...centers.map((frame) => frame.width));
  return {
    centers,
    scale,
    left: Math.floor(Math.min(...centers.map((frame) => -frame.x * scale))) - settings.padding,
    top: Math.floor(Math.min(...centers.map((frame) => -frame.y * scale))) - settings.padding,
    right:
      Math.ceil(Math.max(...centers.map((frame) => (frame.canvasWidth - frame.x) * scale))) +
      settings.padding,
    bottom:
      Math.ceil(Math.max(...centers.map((frame) => (frame.canvasHeight - frame.y) * scale))) +
      settings.padding,
  };
}
