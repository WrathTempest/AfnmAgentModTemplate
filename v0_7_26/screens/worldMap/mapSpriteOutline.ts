import { createMapSettleTimer } from './mapSettleTimer';

export const mapSpriteOutline = 'url(#map-sprite-outline)';

export const mapSpriteOutlineRadius = 1;
export const mapSpriteOutlineBlur = 0;
export const mapSpriteOutlineOpacity = 1;

const maximumScaleRatio = 1.1;
const settleDelayMs = 150;

/** Avoid invalidating every outlined sprite for subpixel changes during zoom. */
export function createMapSpriteOutlineZoom(initialZoom: number, apply: (zoom: number) => void) {
  let appliedZoom = initialZoom;
  let latestZoom = initialZoom;
  let disposed = false;

  const refresh = () => {
    if (appliedZoom === latestZoom) return;
    appliedZoom = latestZoom;
    apply(appliedZoom);
  };
  const settle = createMapSettleTimer(settleDelayMs, refresh);

  return {
    update(zoom: number) {
      if (disposed || zoom === latestZoom) return;
      latestZoom = zoom;
      // Keep the one-pixel outline within 0.1 pixels while the camera moves.
      // Comparing against the applied scale avoids jitter at fixed bucket edges.
      if (zoom > appliedZoom * maximumScaleRatio || zoom < appliedZoom / maximumScaleRatio) {
        refresh();
      }
      settle.schedule();
    },
    dispose() {
      disposed = true;
      settle.cancel();
    },
  };
}
