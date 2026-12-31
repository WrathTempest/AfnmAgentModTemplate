import { combatDrawSource } from '../vfx/combatBitmap';
interface ArtworkBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FilteredArtwork {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

const PADDING = 32;
const MAX_BYTES = 32 * 1024 * 1024;

/** Static tints and glows belong on small cached sprites, not every arena paint. */
export class ArenaFilteredArtwork {
  private entries = new Map<string, FilteredArtwork>();
  private imageIds = new WeakMap<HTMLImageElement, number>();
  private nextImageId = 0;
  private bytes = 0;

  clear(): void {
    this.entries.clear();
    this.bytes = 0;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    bounds: ArtworkBounds,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const filter = ctx.filter;
    if (!filter || filter === 'none') {
      ctx.drawImage(combatDrawSource(image), bounds.x, bounds.y, bounds.width, bounds.height, x, y, width, height);
      return;
    }
    const transform = ctx.getTransform();
    // Small breathing/recoil changes reuse a size bucket. Camera zoom still
    // selects artwork at its displayed resolution, keeping the glow in pixels.
    const rasterWidth = Math.min(
      2048,
      Math.max(16, Math.ceil((width * Math.hypot(transform.a, transform.b)) / 16) * 16),
    );
    const rasterHeight = Math.min(
      2048,
      Math.max(16, Math.ceil((height * Math.hypot(transform.c, transform.d)) / 16) * 16),
    );
    let imageId = this.imageIds.get(image);
    if (imageId === undefined) {
      imageId = this.nextImageId++;
      this.imageIds.set(image, imageId);
    }
    const key = `${imageId}:${bounds.x}:${bounds.y}:${bounds.width}:${bounds.height}:${rasterWidth}:${rasterHeight}:${filter}`;
    let art = this.entries.get(key);
    if (!art) {
      const canvas = document.createElement('canvas');
      canvas.width = rasterWidth + PADDING * 2;
      canvas.height = rasterHeight + PADDING * 2;
      const paint = canvas.getContext('2d');
      if (!paint) {
        ctx.drawImage(combatDrawSource(image), bounds.x, bounds.y, bounds.width, bounds.height, x, y, width, height);
        return;
      }
      paint.imageSmoothingQuality = 'high';
      paint.filter = filter;
      paint.drawImage(
        combatDrawSource(image),
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height,
        PADDING,
        PADDING,
        rasterWidth,
        rasterHeight,
      );
      art = { canvas, width: rasterWidth, height: rasterHeight };
      this.bytes += canvas.width * canvas.height * 4;
      this.entries.set(key, art);
      for (const [oldKey, entry] of this.entries) {
        if (this.bytes <= MAX_BYTES || this.entries.size <= 1) break;
        this.bytes -= entry.canvas.width * entry.canvas.height * 4;
        this.entries.delete(oldKey);
      }
    }
    // Refresh recency so frequently shared lifeform poses survive pose changes.
    this.entries.delete(key);
    this.entries.set(key, art);
    const padX = (PADDING * width) / art.width;
    const padY = (PADDING * height) / art.height;
    ctx.filter = 'none';
    ctx.drawImage(art.canvas, x - padX, y - padY, width + padX * 2, height + padY * 2);
    ctx.filter = filter;
  }
}
