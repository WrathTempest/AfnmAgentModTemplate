import { measureAlphaBounds, type AlphaBounds } from './alphaBounds';

export type CombatBitmapJob =
  { url: string } | { source: ImageBitmap; columns: number; rows: number; frames: number };

export type CombatBitmapRequest = CombatBitmapJob & { id: number };

export interface CombatBitmapResponse {
  id: number;
  bitmap?: ImageBitmap;
  bounds?: AlphaBounds | null;
}

self.onmessage = async ({ data }: MessageEvent<CombatBitmapRequest>) => {
  const { id } = data;
  try {
    if ('source' in data) {
      const { source, columns, rows, frames } = data;
      try {
        const canvas = new OffscreenCanvas(source.width, source.height);
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Combat bounds unavailable');
        ctx.drawImage(source, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const bounds = measureAlphaBounds(
          pixels.data,
          canvas.width,
          canvas.height,
          17,
          columns,
          rows,
          frames,
        );
        self.postMessage({ id, bounds: bounds ?? null } satisfies CombatBitmapResponse);
      } finally {
        source.close();
      }
      return;
    }
    const response = await fetch(data.url);
    if (!response.ok && response.status !== 0) throw new Error('Combat art unavailable');
    const bitmap = await createImageBitmap(await response.blob(), {
      premultiplyAlpha: 'premultiply',
    });
    self.postMessage({ id, bitmap } satisfies CombatBitmapResponse, { transfer: [bitmap] });
  } catch {
    self.postMessage({ id } satisfies CombatBitmapResponse);
  }
};
