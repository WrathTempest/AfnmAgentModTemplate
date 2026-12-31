export interface MineralMaterial {
  r: number;
  g: number;
  b: number;
  bloom: HTMLCanvasElement;
  shadow: HTMLCanvasElement;
}

const materials = new WeakMap<HTMLImageElement, MineralMaterial>();
const unreadable = new WeakSet<HTMLImageElement>();
export function mineralMaterial(image: HTMLImageElement): MineralMaterial | undefined {
  const cached = materials.get(image);
  if (cached) return cached;
  if (unreadable.has(image)) return undefined;
  if (!image.complete || !image.naturalWidth) return undefined;
  const sample = document.createElement('canvas');
  sample.width = sample.height = 128;
  const paint = sample.getContext('2d', { willReadFrequently: true });
  if (!paint) return undefined;
  paint.drawImage(image, 0, 0, 128, 128);
  let pixels: Uint8ClampedArray;
  try {
    pixels = paint.getImageData(0, 0, 128, 128).data;
  } catch {
    unreadable.add(image);
    return undefined;
  }
  let red = 0,
    green = 0,
    blue = 0,
    weights = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] ?? 0,
      g = pixels[i + 1] ?? 0,
      b = pixels[i + 2] ?? 0,
      a = pixels[i + 3] ?? 0;
    const high = Math.max(r, g, b),
      low = Math.min(r, g, b),
      chroma = (high - low) / Math.max(1, high);
    if (a < 160 || high < 95) continue;
    const weight = (0.015 + chroma * chroma) * Math.pow(high / 255, 1.3);
    red += r * weight;
    green += g * weight;
    blue += b * weight;
    weights += weight;
  }
  const r = weights ? red / weights / 255 : 0.6,
    g = weights ? green / weights / 255 : 0.7,
    b = weights ? blue / weights / 255 : 0.75;
  const tint = document.createElement('canvas');
  tint.width = tint.height = 128;
  const tintPaint = tint.getContext('2d');
  if (!tintPaint) return undefined;
  tintPaint.drawImage(image, 0, 0, 128, 128);
  tintPaint.globalCompositeOperation = 'source-in';
  tintPaint.fillStyle = `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
  tintPaint.fillRect(0, 0, 128, 128);
  const bloom = document.createElement('canvas');
  bloom.width = bloom.height = 256;
  const bloomPaint = bloom.getContext('2d');
  if (!bloomPaint) return undefined;
  bloomPaint.filter = 'blur(16px)';
  bloomPaint.globalAlpha = 0.65;
  bloomPaint.drawImage(tint, 64, 64, 128, 128);
  bloomPaint.filter = 'blur(5px)';
  bloomPaint.globalAlpha = 0.4;
  bloomPaint.drawImage(tint, 64, 64, 128, 128);
  const shadow = document.createElement('canvas');
  shadow.width = shadow.height = 160;
  const shadowPaint = shadow.getContext('2d');
  if (!shadowPaint) return undefined;
  shadowPaint.drawImage(image, 16, 16, 128, 128);
  shadowPaint.globalCompositeOperation = 'source-in';
  shadowPaint.fillStyle = '#000106';
  shadowPaint.fillRect(0, 0, 160, 160);
  shadowPaint.globalCompositeOperation = 'source-over';
  const result = {
    r: Math.max(0.16, r),
    g: Math.max(0.16, g),
    b: Math.max(0.16, b),
    bloom,
    shadow,
  };
  materials.set(image, result);
  return result;
}
