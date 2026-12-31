import { avatarVfxBounds } from '../screens/combat/vfx/avatarVfxBounds';

export interface BattleImage {
  image: HTMLImageElement;
  bounds?: { x: number; y: number; width: number; height: number };
}

/** Only hand decoded images to the synchronous canvas paint path. */
export class BattleImages {
  private images = new Map<string, BattleImage>();
  private loading = new Set<string>();

  get(url: string, crop = false): BattleImage | undefined {
    if (!url) return;
    const loaded = this.images.get(url);
    if (loaded) return loaded;
    if (this.loading.has(url)) return;
    this.loading.add(url);
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    let objectUrl: string | undefined;
    const releaseObjectUrl = () => {
      if (!objectUrl) return;
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    };
    const handleLoad = () => {
      void image.decode().then(
        () => {
          const result: BattleImage = { image };
          if (crop) {
            const bounds = avatarVfxBounds(image);
            if (bounds)
              result.bounds = {
                x: bounds.left,
                y: bounds.top,
                width: bounds.right - bounds.left + 1,
                height: bounds.bottom - bounds.top + 1,
              };
          }
          this.images.set(url, result);
          releaseObjectUrl();
        },
        () => {
          releaseObjectUrl();
        },
      );
    };
    image.onload = handleLoad;
    image.onerror = () => {
      releaseObjectUrl();
    };
    // Uploaded portraits use a privileged protocol. Decode fetched bytes through
    // a same-origin blob so the canvas can draw them consistently.
    if (url.startsWith('customimg://')) {
      void fetch(url)
        .then(async (response) => {
          if (!response.ok) throw new Error(`Battle image request failed: ${response.status}`);
          objectUrl = URL.createObjectURL(await response.blob());
          image.src = objectUrl;
        })
        .catch(() => {
          releaseObjectUrl();
        });
    } else {
      image.src = url;
    }
    return;
  }
}
