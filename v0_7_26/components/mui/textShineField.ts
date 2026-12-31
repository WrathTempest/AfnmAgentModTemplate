import type { ShineTextField } from './buttonShineRenderer';

// Two-pass distance transform. Diagonal neighbours keep the glow rounded
// around glyph corners instead of producing square halos.
function distanceTo(mask: Uint8ClampedArray, width: number, height: number, inside: boolean) {
  const distances = new Float32Array(width * height);
  for (let i = 0; i < distances.length; i++) {
    distances[i] = mask[i * 4 + 3] >= 128 === inside ? 0 : 10000;
  }
  for (const direction of [1, -1]) {
    const start = direction === 1 ? 0 : distances.length - 1;
    for (let i = start; i >= 0 && i < distances.length; i += direction) {
      const x = i % width;
      const y = Math.floor(i / width);
      const previousX = x - direction;
      const previousY = y - direction;
      if (previousX >= 0 && previousX < width) {
        distances[i] = Math.min(distances[i], distances[i - direction] + 1);
      }
      if (previousY >= 0 && previousY < height) {
        const row = previousY * width;
        distances[i] = Math.min(distances[i], distances[row + x] + 1);
        for (const dx of [-1, 1]) {
          if (x + dx >= 0 && x + dx < width) {
            distances[i] = Math.min(distances[i], distances[row + x + dx] + Math.SQRT2);
          }
        }
      }
    }
  }
  return distances;
}

export function createTextShineField(
  mask: Pick<ImageData, 'data' | 'width' | 'height'>,
  pixelRatio: number,
): ShineTextField {
  const outside = distanceTo(mask.data, mask.width, mask.height, true);
  const inside = distanceTo(mask.data, mask.width, mask.height, false);
  const pixels = new Uint8Array(mask.width * mask.height * 4);
  for (let i = 0; i < outside.length; i++) {
    // Preserve antialiasing at the raster boundary, then store 256 levels per
    // CSS pixel across two channels so the shader's falloff cannot form bands.
    const coverage = mask.data[i * 4 + 3] / 255;
    const signedDistance =
      coverage > 0 && coverage < 1
        ? 0.5 - coverage
        : outside[i] - inside[i] + (coverage >= 0.5 ? 0.5 : -0.5);
    const distance = signedDistance / pixelRatio - 1.5;
    const encoded = Math.round(Math.max(0, Math.min(65535, 32768 + distance * 256)));
    pixels[i * 4] = Math.floor(encoded / 256);
    pixels[i * 4 + 1] = encoded % 256;
    pixels[i * 4 + 3] = 255;
  }
  return { width: mask.width, height: mask.height, pixels, cssHeight: mask.height / pixelRatio };
}
