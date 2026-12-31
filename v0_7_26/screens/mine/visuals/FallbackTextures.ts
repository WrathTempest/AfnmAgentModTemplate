import { wrapPaintedPixels } from './shaders/PaintedAtlas';

/** Owns prepared software textures separately from per-frame lighting. */
export function createFallbackTextures(): {
  atlasTile(source: HTMLCanvasElement, x: number, y: number): HTMLCanvasElement | undefined;
  grain(source: HTMLImageElement | undefined): HTMLCanvasElement | undefined;
} {
  const grainTextures = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  function prepareGrain(
    source: CanvasImageSource,
    sourceX: number,
    sourceY: number,
    preservePlanes: boolean,
  ): HTMLCanvasElement | undefined {
    const size = preservePlanes ? 1024 : 512,
      tile = document.createElement('canvas');
    tile.width = tile.height = size;
    const surface = tile.getContext('2d', { willReadFrequently: true });
    if (!surface) return undefined;
    surface.drawImage(source, sourceX, sourceY, size, size, 0, 0, size, size);
    let texture: ImageData;
    try {
      texture = surface.getImageData(0, 0, size, size);
    } catch {
      return undefined;
    }
    // Atlas materials retain their own pattern motifs as well as fine grain.
    // Only the legacy single-wall fallback removes its broad painted forms.
    const values = new Float32Array(size * size),
      integral = new Float32Array((size + 1) * (size + 1)),
      stride = size + 1;
    for (let y = 0; y < size; y++) {
      let sum = 0;
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4,
          value =
            (texture.data[i] ?? 0) * 0.2126 +
            (texture.data[i + 1] ?? 0) * 0.7152 +
            (texture.data[i + 2] ?? 0) * 0.0722;
        values[y * size + x] = value;
        sum += value;
        integral[(y + 1) * stride + x + 1] = sum + (integral[y * stride + x + 1] ?? 0);
      }
    }
    const globalMean = (integral[size * stride + size] ?? 128) / (size * size);
    if (!preservePlanes)
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const left = Math.max(0, x - 4),
            right = Math.min(size, x + 5),
            top = Math.max(0, y - 4),
            bottom = Math.min(size, y + 5);
          const average =
            ((integral[bottom * stride + right] ?? 0) -
              (integral[top * stride + right] ?? 0) -
              (integral[bottom * stride + left] ?? 0) +
              (integral[top * stride + left] ?? 0)) /
            ((right - left) * (bottom - top));
          const luminance = values[y * size + x] ?? 0;
          const detail = preservePlanes
            ? (luminance - globalMean) * 1.25 + (luminance - average) * 0.55
            : (luminance - average) * 3.1;
          const value = Math.max(40, Math.min(216, 128 + detail)),
            i = (y * size + x) * 4;
          texture.data[i] = texture.data[i + 1] = texture.data[i + 2] = value;
          texture.data[i + 3] = 255;
        }
    if (preservePlanes) {
      wrapPaintedPixels(texture);
      surface.putImageData(texture, 0, 0);
      return tile;
    }
    surface.putImageData(texture, 0, 0);
    const mirrored = document.createElement('canvas');
    mirrored.width = mirrored.height = size * 2;
    const mirror = mirrored.getContext('2d');
    if (!mirror) return undefined;
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        mirror.save();
        mirror.translate(x ? size * 2 : 0, y ? size * 2 : 0);
        mirror.scale(x ? -1 : 1, y ? -1 : 1);
        mirror.drawImage(tile, 0, 0);
        mirror.restore();
      }
    return mirrored;
  }
  function grainTexture(source: HTMLImageElement | undefined): HTMLCanvasElement | undefined {
    if (!source?.complete || !source.naturalWidth) return undefined;
    const cached = grainTextures.get(source);
    if (cached) return cached;
    const texture = prepareGrain(source, 0, 0, false);
    if (texture) grainTextures.set(source, texture);
    return texture;
  }
  return {
    atlasTile: (source, x, y) => prepareGrain(source, x, y, true),
    grain: grainTexture,
  };
}
