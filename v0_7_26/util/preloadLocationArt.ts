const images = new Map<string, Promise<HTMLImageElement>>();
const cacheLimit = 8;

/** Keep nearby art decoded so entering a location does not start a cold image load. */
export function preloadLocationArt(source: string): Promise<HTMLImageElement> {
  const cached = images.get(source);
  if (cached) {
    images.delete(source);
    images.set(source, cached);
    return cached;
  }
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      void image.decode().catch(() => undefined).then(() => resolve(image));
    };
    image.onerror = () => {
      images.delete(source);
      reject(new Error('Could not preload location art'));
    };
    image.src = source;
  });
  images.set(source, pending);
  if (images.size > cacheLimit) {
    const oldest = images.keys().next().value;
    if (oldest !== undefined) images.delete(oldest);
  }
  return pending;
}
