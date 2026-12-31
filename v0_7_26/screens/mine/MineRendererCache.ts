import { createContext } from 'react';
import { createMineSceneRenderer } from './visuals/MineSceneRenderer';

/** Owned by the backing screen, rather than an individual visit to its UI. */
export function createMineRendererCache() {
  let entry:
    | {
        mineId: string;
        canvas: HTMLCanvasElement;
        renderer: ReturnType<typeof createMineSceneRenderer>;
        invalidate: (() => void) | undefined;
      }
    | undefined;

  function dispose() {
    if (!entry) return;
    entry.invalidate = undefined;
    entry.renderer.dispose();
    entry.canvas.remove();
    entry = undefined;
  }

  return {
    dispose,
    acquire(mineId: string, invalidate: () => void) {
      if (entry && entry.mineId !== mineId) dispose();
      if (!entry) {
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        const renderer = createMineSceneRenderer(canvas, mineId, () => entry?.invalidate?.());
        entry = { mineId, canvas, renderer, invalidate };
      }
      const current = entry;
      current.invalidate = invalidate;
      return {
        canvas: current.canvas,
        renderer: current.renderer,
        release() {
          if (current.invalidate !== invalidate) return;
          current.invalidate = undefined;
          current.canvas.remove();
        },
      };
    },
  };
}

export const MineRendererCacheContext = createContext<
  ReturnType<typeof createMineRendererCache> | undefined
>(undefined);
