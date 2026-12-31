import type { Viewport } from 'reactflow';
import { createMapSettleTimer } from './mapSettleTimer';

const settleDelayMs = 150;

/** Keep decorative animation from invalidating the map's raster during camera input. */
export function createMapCameraMotion(getRoot: () => HTMLElement | null) {
  let previous: Viewport | undefined;
  let root: HTMLElement | null = null;
  let originalAttribute: string | null = null;
  const paused = new Set<SVGSVGElement>();
  let observer: MutationObserver | undefined;

  const settle = createMapSettleTimer(settleDelayMs, release);
  function release() {
    settle.cancel();
    observer?.disconnect();
    observer = undefined;
    if (root) {
      if (originalAttribute === null) root.removeAttribute('data-map-camera-moving');
      else root.setAttribute('data-map-camera-moving', originalAttribute);
    }
    for (const svg of paused) {
      if (svg.isConnected) svg.unpauseAnimations();
    }
    paused.clear();
    root = null;
  }

  const pauseRoutes = () => {
    if (!root) return;
    for (const svg of root.querySelectorAll<SVGSVGElement>('svg.react-flow__edges')) {
      if (
        !paused.has(svg) &&
        typeof svg.animationsPaused === 'function' &&
        !svg.animationsPaused()
      ) {
        svg.pauseAnimations();
        paused.add(svg);
      }
    }
  };

  return {
    update(viewport: Viewport) {
      const last = previous;
      previous = viewport;
      if (!last || (last.x === viewport.x && last.y === viewport.y && last.zoom === viewport.zoom))
        return;
      if (!root?.isConnected) {
        release();
        root = getRoot();
        if (!root) return;
        originalAttribute = root.getAttribute('data-map-camera-moving');
        root.setAttribute('data-map-camera-moving', 'true');
        pauseRoutes();
        // ReactFlow can mount a new SVG when routes enter the viewport during
        // a held pan. Its new timeline must be paused before it paints too.
        observer = new MutationObserver(pauseRoutes);
        observer.observe(root, { childList: true, subtree: true });
      }
      settle.schedule();
    },
    dispose() {
      release();
      previous = undefined;
    },
  };
}
