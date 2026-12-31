import type { MineTheme } from './VisualTypes';
import type { NodeReveal } from './NodeReveal';

/** Deterministic world-space samples for the software shadow surface. */
export function createFallbackShadowSampler(theme: MineTheme): {
  heightAt(worldX: number, worldY: number, time: number): number;
  largeMass(worldX: number, worldY: number, time: number): number;
} {
  function hash(x: number, y: number): number {
    let value = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    value = Math.imul(value ^ (value >>> 13), 1274126177);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x: number, y: number): number {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy;
    const u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy),
      b = hash(ix + 1, iy),
      c = hash(ix, iy + 1),
      d = hash(ix + 1, iy + 1);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  function turbulence(x: number, y: number): number {
    const broad = noise(x, y) * 0.58;
    const xx = (x * 0.8 - y * 0.6) * 2.07 + 7.3,
      yy = (x * 0.6 + y * 0.8) * 2.07 + 7.3;
    return (
      broad +
      noise(xx, yy) * 0.28 +
      noise((xx * 0.8 - yy * 0.6) * 2.03 + 3.1, (xx * 0.6 + yy * 0.8) * 2.03 + 3.1) * 0.14
    );
  }
  function heightAt(worldX: number, worldY: number, time: number): number {
    if (theme === 'yumai') {
      const x = (worldX / 295) * 0.91 + (worldY / 380) * 0.41 + time * 0.008,
        y = -(worldX / 295) * 0.41 + (worldY / 380) * 0.91 - time * 0.006;
      const warpX = structureNoise(x * 0.61 + 3.1, y * 0.61 + 8.7) - 0.5,
        warpY = structureNoise(x * 0.67 + 17.8, y * 0.67 + 2.3) - 0.5;
      const growingX = x + warpX * 0.62,
        growingY = y + warpY * 0.62;
      return (
        angularNoise(growingX, growingY) * 0.64 +
        angularNoise(growingX * 2.1 + 8.3, growingY * 2.1 + 1.7) * 0.19 +
        structureNoise(growingX * 0.86 + 7.2, growingY * 0.86 + 7.2) * 0.17
      );
    }
    let x = worldX / 195 + time * 0.008,
      y = worldY / 195 - time * 0.006;
    x += Math.sin(y * 0.57 + time * 0.043) * 0.21;
    y += Math.cos(x * 0.49 - time * 0.037) * 0.21;
    const warpX = turbulence(x * 0.61 + 3.1, y * 0.61 + 8.7),
      warpY = turbulence(x * 0.61 + 17.8, y * 0.61 + 2.3);
    const flowX = x + (warpX - 0.5) * 3.1,
      flowY = (y + (warpY - 0.5) * 3.1) * 0.67;
    const foldedX = flowX + (noise(flowX * 1.36 + 8.3, flowY * 1.36 + 1.7) - 0.5) * 2.6;
    const foldedY = flowY + (noise(flowX * 1.36 + 2.9, flowY * 1.36 + 12.8) - 0.5) * 2.6;
    return (
      turbulence(foldedX * 1.1, foldedY * 1.1) * 0.72 +
      turbulence(foldedX * 3.7 + warpX * 2.1, foldedY * 1.6 + warpY * 2.1) * 0.28
    );
  }
  function largeMass(worldX: number, worldY: number, time: number): number {
    if (theme === 'yumai') {
      const x = (worldX / 790) * 0.91 + (worldY / 1260) * 0.41,
        y = -(worldX / 790) * 0.41 + (worldY / 1260) * 0.91;
      const warpX = structureNoise(x * 0.7 + 5.1, y * 0.7 + 9.3) - 0.5,
        warpY = structureNoise(x * 0.7 + 11.2, y * 0.7 + 3.7) - 0.5;
      return (
        angularNoise(x + warpX * 0.52 + time * 0.0015, y + warpY * 0.52 - time * 0.003) * 0.78 +
        structureNoise(x * 1.8 + 4.1, y * 1.8 + 4.1) * 0.22
      );
    }
    const x = worldX / 640,
      y = worldY / 1150;
    const wx = noise(x * 0.7 + 5.1, y * 0.7 + 9.3),
      wy = noise(x * 0.7 + 11.2, y * 0.7 + 3.7);
    return turbulence(x + wx * 1.8 + time * 0.0015, y + wy * 1.8 - time * 0.003);
  }
  function fract(value: number): number {
    return value - Math.floor(value);
  }
  function structureHash(x: number, y: number): number {
    let a = fract(x * 123.34),
      b = fract(y * 456.21);
    const dot = a * (a + 45.32) + b * (b + 45.32);
    a += dot;
    b += dot;
    return fract(a * b);
  }
  function structureNoise(x: number, y: number): number {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = fract(x),
      fy = fract(y),
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    const a = structureHash(ix, iy),
      b = structureHash(ix + 1, iy),
      c = structureHash(ix, iy + 1),
      d = structureHash(ix + 1, iy + 1);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  function angularNoise(x: number, y: number): number {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = fract(x),
      fy = fract(y);
    const a = structureHash(ix, iy),
      b = structureHash(ix + 1, iy),
      c = structureHash(ix, iy + 1),
      d = structureHash(ix + 1, iy + 1);
    return fx + fy < 1
      ? a + (b - a) * fx + (c - a) * fy
      : d + (c - d) * (1 - fx) + (b - d) * (1 - fy);
  }
  return { heightAt, largeMass };
}

export function smoothStep(low: number, high: number, value: number): number {
  const amount = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return amount * amount * (3 - 2 * amount);
}

/** Bilinear reveal sampling and the same moving pressure used by the CPU surface. */
export function sampleFallbackReveal(
  wx: number,
  wy: number,
  phase: number,
  mask: NodeReveal,
  maskPixels: ImageData,
): number {
  const repel = mask.mode === 'repel';
  const driftX = repel ? Math.sin(wy / 112 - phase * 0.47) * 7 : 0,
    driftY = repel ? Math.cos(wx / 137 + phase * 0.39) * 7 : 0;
  const u = (wx + driftX - mask.left) / mask.width,
    v = (wy + driftY - mask.top) / mask.height;
  const px = u * maskPixels.width - 0.5,
    py = v * maskPixels.height - 0.5,
    ix = Math.floor(px),
    iy = Math.floor(py),
    fx = px - ix,
    fy = py - iy;
  const x0 = Math.max(0, Math.min(maskPixels.width - 1, ix)),
    x1 = Math.max(0, Math.min(maskPixels.width - 1, ix + 1));
  const y0 = Math.max(0, Math.min(maskPixels.height - 1, iy)),
    y1 = Math.max(0, Math.min(maskPixels.height - 1, iy + 1));
  const a = maskPixels.data[(y0 * maskPixels.width + x0) * 4] ?? 0,
    b = maskPixels.data[(y0 * maskPixels.width + x1) * 4] ?? 0;
  const c = maskPixels.data[(y1 * maskPixels.width + x0) * 4] ?? 0,
    d = maskPixels.data[(y1 * maskPixels.width + x1) * 4] ?? 0;
  let proximity =
    u < 0 || u > 1 || v < 0 || v > 1
      ? 0
      : ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy) / 255;
  if (repel) {
    const front =
      0.5 +
      0.5 * Math.sin(wx / 105 + wy / 155 - phase * 0.85 + Math.sin(wy / 90 + phase * 0.23) * 1.1);
    proximity = Math.max(
      0,
      Math.min(1, proximity - 4 * proximity * (1 - proximity) * (0.035 + front * 0.055)),
    );
  }
  return mask.mode === 'near' ? proximity : 1 - proximity * 0.94;
}
