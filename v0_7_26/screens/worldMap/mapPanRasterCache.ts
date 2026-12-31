import type { Viewport } from 'reactflow';
import { createMapSettleTimer } from './mapSettleTimer';

const settleDelayMs = 150;
const maxZoomStepRatio = 1.25;

/** Reuse painted content throughout camera input and sharpen it once settled. */
export function createMapPanRasterCache(getElement: () => HTMLElement | null) {
  let previous: Viewport | undefined;
  let element: HTMLElement | null = null;
  let originalWillChange: string | undefined;

  const settle = createMapSettleTimer(settleDelayMs, release);
  function release() {
    settle.cancel();
    if (element && originalWillChange !== undefined) {
      element.style.willChange = originalWillChange;
      originalWillChange = undefined;
    }
  }

  return {
    update(viewport: Viewport) {
      const last = previous;
      previous = viewport;
      if (!last) return;
      if (viewport.x === last.x && viewport.y === last.y && viewport.zoom === last.zoom) return;
      // Compare consecutive steps, not the accumulated change since promotion.
      // Demoting every 10% of held zoom repeatedly discards all cached tiles.
      // Continuous input reuses the layer until settling. Abrupt camera jumps
      // still repaint immediately rather than stretching a distant raster scale.
      if (
        viewport.zoom / last.zoom > maxZoomStepRatio ||
        last.zoom / viewport.zoom > maxZoomStepRatio
      ) {
        release();
        return;
      }
      if (!element?.isConnected) {
        release();
        element = getElement();
      }
      if (!element) return;
      if (originalWillChange === undefined) {
        originalWillChange = element.style.willChange;
        element.style.willChange = 'transform';
      }
      // Controller input continues once per frame, without a browser gesture-end
      // callback. Release only after the actual movement stops.
      settle.schedule();
    },
    dispose() {
      release();
      previous = undefined;
      element = null;
    },
  };
}
