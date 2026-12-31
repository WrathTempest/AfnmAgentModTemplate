import type {
  CombatBitmapJob,
  CombatBitmapRequest,
  CombatBitmapResponse,
} from './combatBitmap.worker';

const sources = new WeakMap<HTMLImageElement | HTMLCanvasElement, ImageBitmap>();
let worker: Worker | undefined;
let unavailable = false;
let nextId = 0;
const pending = new Map<number, (result?: CombatBitmapResponse) => void>();

export function getCombatBitmap(image: HTMLImageElement | HTMLCanvasElement) {
  return sources.get(image);
}

export function releaseCombatBitmap(image: HTMLImageElement): void {
  sources.get(image)?.close();
  sources.delete(image);
}

export function combatDrawSource(image: HTMLImageElement | HTMLCanvasElement) {
  return getCombatBitmap(image) ?? image;
}

export function clearCombatBitmapWorker() {
  worker?.terminate();
  worker = undefined;
  for (const finish of pending.values()) finish();
  pending.clear();
}

function disableWorker() {
  unavailable = true;
  clearCombatBitmapWorker();
}

function bitmapWorker() {
  if (unavailable || typeof Worker === 'undefined') return;
  if (!worker) {
    try {
      worker = new Worker(new URL('./combatBitmap.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }: MessageEvent<CombatBitmapResponse>) => {
        const finish = pending.get(data.id);
        pending.delete(data.id);
        if (finish) finish(data);
        else data.bitmap?.close();
      };
      worker.onerror = disableWorker;
      worker.onmessageerror = disableWorker;
    } catch {
      disableWorker();
    }
  }
  return worker;
}

function runBitmapJob(job: CombatBitmapJob): Promise<CombatBitmapResponse | undefined> {
  const decoder = bitmapWorker();
  if (!decoder) return Promise.resolve(undefined);
  return new Promise((finish) => {
    const id = ++nextId;
    pending.set(id, finish);
    try {
      decoder.postMessage({ id, ...job } satisfies CombatBitmapRequest);
    } catch {
      disableWorker();
    }
  });
}

export async function prepareCombatBitmap(
  image: HTMLImageElement,
  active = () => true,
): Promise<void> {
  const result = await runBitmapJob({ url: image.src });
  if (!active()) {
    result?.bitmap?.close();
    return;
  }
  if (result?.bitmap) sources.set(image, result.bitmap);
  else await image.decode();
}

export async function combatSpriteBounds(
  image: HTMLImageElement,
  columns: number,
  rows: number,
  frames: number,
) {
  const source = sources.get(image);
  if (source) return (await runBitmapJob({ source, columns, rows, frames }))?.bounds;
}
