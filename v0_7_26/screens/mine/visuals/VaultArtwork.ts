// Prepare the artwork once. Feather the actual alpha silhouette, not the
// rectangular texture bounds, so the live mine material replaces the outer rim.
const cache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
export function vaultArtwork(image: HTMLImageElement): HTMLCanvasElement | undefined {
  const cached = cache.get(image);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  const size = 1024;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.drawImage(image, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size);
  const distance = new Float32Array(size * size);
  const diagonal = Math.SQRT2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      distance[i] =
        pixels.data[i * 4 + 3] < 128 || x === 0 || y === 0 || x === size - 1 || y === size - 1
          ? 0
          : size;
      if (x > 0) distance[i] = Math.min(distance[i], distance[i - 1] + 1);
      if (y > 0) {
        distance[i] = Math.min(distance[i], distance[i - size] + 1);
        if (x > 0) distance[i] = Math.min(distance[i], distance[i - size - 1] + diagonal);
        if (x < size - 1) distance[i] = Math.min(distance[i], distance[i - size + 1] + diagonal);
      }
    }
  }
  for (let y = size - 1; y >= 0; y--) {
    for (let x = size - 1; x >= 0; x--) {
      const i = y * size + x;
      if (x < size - 1) distance[i] = Math.min(distance[i], distance[i + 1] + 1);
      if (y < size - 1) {
        distance[i] = Math.min(distance[i], distance[i + size] + 1);
        if (x > 0) distance[i] = Math.min(distance[i], distance[i + size - 1] + diagonal);
        if (x < size - 1) distance[i] = Math.min(distance[i], distance[i + size + 1] + diagonal);
      }
      const fade = Math.min(1, Math.max(0, (distance[i] - 2) / 30));
      pixels.data[i * 4 + 3] *= fade * fade * (3 - 2 * fade);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  cache.set(image, canvas);
  return canvas;
}
