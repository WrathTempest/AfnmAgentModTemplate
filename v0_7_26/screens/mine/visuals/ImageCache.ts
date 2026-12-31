/** Per-renderer asset ownership. Async image completions cannot invalidate an unmounted mine. */
export function createImageCache(invalidate: () => void): {
  image(url: string): HTMLImageElement | undefined;
  sprite(image: HTMLImageElement, worked: boolean): HTMLCanvasElement;
  revision(): number;
  dispose(): void;
} {
  const images = new Map<string, HTMLImageElement>();
  const bright = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  const worn = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  let disposed = false;
  let revision = 0;
  return {
    revision: () => revision,
    image(url) {
      if (disposed || !url) return undefined;
      const cached = images.get(url);
      if (cached) return cached;
      const image = new Image();
      image.onload = () => {
        revision++;
        if (!disposed) invalidate();
      };
      image.onerror = () => {
        if (!disposed) invalidate();
      };
      images.set(url, image);
      image.src = url;
      return image;
    },
    sprite(image, worked) {
      const cache = worked ? worn : bright,
        existing = cache.get(image);
      if (existing) return existing;
      const surface = document.createElement('canvas');
      surface.width = surface.height = 192;
      const paint = surface.getContext('2d');
      if (paint) {
        const ratio = Math.min(192 / image.naturalWidth, 192 / image.naturalHeight);
        const width = image.naturalWidth * ratio,
          height = image.naturalHeight * ratio;
        paint.filter = worked ? 'saturate(.4) brightness(.8)' : 'brightness(1.15) saturate(1.03)';
        paint.drawImage(image, (192 - width) / 2, (192 - height) / 2, width, height);
      }
      cache.set(image, surface);
      return surface;
    },
    dispose() {
      disposed = true;
      for (const image of images.values()) {
        image.onload = null;
        image.onerror = null;
        image.src = '';
      }
      images.clear();
    },
  };
}
