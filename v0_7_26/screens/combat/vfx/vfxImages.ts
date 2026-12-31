import { clearCombatBitmapWorker, prepareCombatBitmap, releaseCombatBitmap } from './combatBitmap';

type ImagePurpose = 'image' | 'sprite';
interface CachedImage {
  image: HTMLImageElement;
  ready: Promise<HTMLImageElement>;
  bytes: number;
  purpose: ImagePurpose;
}
const MAX_IMAGE_BYTES = 96 * 1024 * 1024;
const MAX_IMAGES = 128;
let images = new Map<string, CachedImage>();

export function clearVfxImages(): void {
  // In-flight loads own the old cache and cannot repopulate the next combat.
  for (const entry of images.values()) releaseCombatBitmap(entry.image);
  images.clear();
  images = new Map();
  clearCombatBitmapWorker();
}

function trimImages(cache: Map<string, CachedImage>): void {
  // Prepared sheets already live in the choreography bank. Giving them their
  // own bounded cache budget keeps sheet preloading from evicting every pose
  // that the stance effects will need again on the next attack.
  const totals: Record<ImagePurpose, { bytes: number; count: number }> = {
    image: { bytes: 0, count: 0 },
    sprite: { bytes: 0, count: 0 },
  };
  for (const entry of cache.values()) {
    totals[entry.purpose].bytes += entry.bytes;
    totals[entry.purpose].count++;
  }
  for (const [url, entry] of cache) {
    const usage = totals[entry.purpose];
    if (usage.bytes <= MAX_IMAGE_BYTES && usage.count <= MAX_IMAGES) continue;
    if (!entry.bytes) continue;
    usage.bytes -= entry.bytes;
    usage.count--;
    cache.delete(url);
  }
}

export function loadVfxImage(
  url: string,
  purpose: ImagePurpose = 'image',
): Promise<HTMLImageElement> {
  const cache = images;
  const cached = cache.get(url);
  if (cached) {
    cache.delete(url);
    cache.set(url, cached);
    if (purpose === 'sprite' && cached.purpose !== 'sprite') {
      cached.purpose = purpose;
      trimImages(cache);
    }
    return cached.ready;
  }
  const image = new Image();
  image.crossOrigin = 'anonymous';
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    let objectUrl: string | undefined;
    const release = () => {
      image.onload = null;
      image.onerror = null;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    image.onload = () => {
      if (cache !== images) {
        release();
        resolve(image);
        return;
      }
      void prepareCombatBitmap(image, () => cache === images)
        .then(() => {
          const entry = cache.get(url);
          if (entry) entry.bytes = image.width * image.height * 4;
          trimImages(cache);
          release();
          resolve(image);
        })
        .catch((error: unknown) => {
          cache.delete(url);
          release();
          reject(error);
        });
    };
    image.onerror = () => {
      cache.delete(url);
      release();
      reject(new Error(`Combat VFX image failed: ${url}`));
    };
    // Uploaded portraits use a privileged protocol. Decode fetched bytes through
    // a same-origin blob so silhouette measurement and GPU uploads can read them.
    if (url.startsWith('customimg://')) {
      void fetch(url)
        .then(async (response) => {
          if (!response.ok) throw new Error(`Combat image request failed: ${response.status}`);
          objectUrl = URL.createObjectURL(await response.blob());
          image.src = objectUrl;
        })
        .catch((error: unknown) => {
          cache.delete(url);
          release();
          reject(error);
        });
    } else image.src = url;
  });
  cache.set(url, { image, ready: promise, bytes: 0, purpose });
  return promise;
}
