import { combatDrawSource } from '../vfx/combatBitmap';
export const bodyShadowRadiusX = 0.32;
export const bodyShadowAspect = 0.075 / bodyShadowRadiusX;

interface ShadowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GroundShadow {
  image: HTMLImageElement | HTMLCanvasElement;
  bounds?: ShadowBounds;
  x: number;
  y: number;
  width: number;
  height: number;
  groundY: number;
  angle?: number;
  opacity?: number;
  feet?: boolean;
  flatten?: number;
}

interface ShadowArt {
  canvas: HTMLCanvasElement;
  paddingX: number;
  paddingY: number;
}

/** Bake alpha silhouettes once per source. Painting never filters or reads pixels. */
export class ArenaGroundShadows {
  private art = new WeakMap<GroundShadow['image'], ShadowArt>();

  private silhouette(image: GroundShadow['image'], bounds?: ShadowBounds): ShadowArt | undefined {
    const cached = this.art.get(image);
    if (cached) return cached;
    const crop = bounds ?? { x: 0, y: 0, width: image.width, height: image.height };
    if (crop.width <= 0 || crop.height <= 0) return;
    const scale = Math.min(1, 192 / Math.max(crop.width, crop.height));
    const width = Math.max(1, Math.ceil(crop.width * scale));
    const height = Math.max(1, Math.ceil(crop.height * scale));
    const pad = 6;
    const mask = document.createElement('canvas');
    mask.width = width + pad * 2;
    mask.height = height + pad * 2;
    const paint = mask.getContext('2d');
    if (!paint) return;
    paint.drawImage(combatDrawSource(image), crop.x, crop.y, crop.width, crop.height, pad, pad, width, height);
    paint.globalCompositeOperation = 'source-in';
    paint.fillStyle = '#101018';
    paint.fillRect(0, 0, mask.width, mask.height);
    const canvas = document.createElement('canvas');
    canvas.width = mask.width;
    canvas.height = mask.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.filter = 'blur(1.5px)';
    ctx.drawImage(mask, 0, 0);
    const result = { canvas, paddingX: pad / width, paddingY: pad / height };
    this.art.set(image, result);
    return result;
  }

  draw(ctx: CanvasRenderingContext2D, shadow: GroundShadow): void {
    const { width, height } = shadow;
    if (width <= 0 || height <= 0 || (shadow.opacity ?? 1) <= 0) return;
    const art = this.silhouette(shadow.image, shadow.bounds);
    if (!art) return;
    const altitude = Math.max(0, shadow.groundY - shadow.y - (shadow.feet ? 0 : height / 2));
    const spread = 1 + Math.min(0.4, altitude / 900);
    const opacity = (Math.min(1, shadow.opacity ?? 1) * 0.3) / (1 + altitude / 260);
    const padX = art.paddingX * width;
    const padY = art.paddingY * height;
    ctx.save();
    ctx.globalAlpha *= opacity;
    // Rotate the silhouette BEFORE flattening it onto the floor. Spears retain
    // their orientation and narrow profile instead of becoming round blobs.
    ctx.transform(spread, 0, 0, -(shadow.flatten ?? 0.24) * spread, shadow.x, shadow.groundY);
    if (shadow.angle) ctx.rotate(shadow.angle);
    ctx.drawImage(
      art.canvas,
      -width / 2 - padX,
      -(shadow.feet ? height : height / 2) - padY,
      width + padX * 2,
      height + padY * 2,
    );
    ctx.restore();
  }
}
