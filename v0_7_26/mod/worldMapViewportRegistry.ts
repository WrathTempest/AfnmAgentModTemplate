/**
 * Shared registry that lets code outside the world map (notably the ModAPI)
 * call methods on the currently mounted ReactFlow instance, if any.
 *
 * WorldMapScreen registers its `ReactFlowInstance` on mount and unregisters
 * on unmount. `setMapViewport` in useModReduxAPI then reads the registered
 * instance (if any) and calls `setViewport` on it so the live map pans/zooms
 * immediately, in addition to dispatching the cached viewport to Redux.
 */

import type { ReactFlowInstance } from 'reactflow';
import { locationMap } from '../data/locations/locations';

type Viewport = { x: number; y: number; zoom: number };

let activeInstance: ReactFlowInstance<object, object> | null = null;
let queuedLocationPan: string | null = null;

/** Queue a location to pan to after the world map mounts. */
export function queueWorldMapLocationPan(locationName: string): void {
  queuedLocationPan = locationName;
}

/** Take the queued location pan once the world map is ready to apply it. */
export function takeQueuedWorldMapLocationPan(): string | undefined {
  const locationName = queuedLocationPan ?? undefined;
  queuedLocationPan = null;
  return locationName;
}

/**
 * Called by WorldMapScreen when ReactFlow initialises. Pass null on unmount
 * so subsequent live updates are a no-op (and we don't keep a stale reference).
 */
export function setActiveWorldMapReactFlow(
  instance: ReactFlowInstance<object, object> | null,
): void {
  activeInstance = instance;
}

/**
 * Returns the currently mounted ReactFlow instance, or null if the world map
 * is not on screen.
 */
export function getActiveWorldMapReactFlow(): ReactFlowInstance<object, object> | null {
  return activeInstance;
}

/**
 * Apply a viewport to the live ReactFlow instance if the world map is mounted.
 * No-op when the map is closed. When `viewport` is undefined, this is a no-op
 * too: ReactFlow has no "clear viewport" verb, and the existing `fitView`
 * effect in WorldMapScreen will re-centre on the player on the next mount or
 * the next time `nodes`/`reactFlowRef` change, so the caller just needs to
 * clear the cached viewport in Redux.
 */
export function applyViewportToActiveWorldMap(
  viewport: Viewport | undefined,
  duration: number | undefined,
): void {
  if (!activeInstance || !viewport) {
    console.error('setMapViewport called when World Map is not loaded!');
    return;
  }
  activeInstance.setViewport(viewport, { duration });
}

/**
 * Pan the live world map so that the centre of the
 * location node for `locationName` sits in the middle of the viewport.
 * No-op when the world map is not mounted or the location is unknown.
 *
 * The size constants mirror the layout used by WorldMapScreen to size the
 * player icon (`tiny: 70`, `small: 150`, `normal: 250`, `large: 350`) so the
 * panned-to point matches what the player would actually see when standing
 * on top of that node. The small zoom-out keeps journal links from framing
 * the destination too tightly.
 */
export function panToLocationOnActiveWorldMap(
  locationName: string,
  duration: number | undefined = 500,
): void {
  if (!activeInstance) {
    return;
  }
  const location = locationMap[locationName];
  if (!location) {
    return;
  }
  const size =
    location.size === 'tiny'
      ? 70
      : location.size === 'small'
        ? 150
        : location.size === 'normal'
          ? 250
          : 350;
  const x = location.position.x + size * 0.5;
  const y = location.position.y + size * 0.5;
  activeInstance.setCenter(x, y, {
    zoom: Math.max(activeInstance.getZoom() * 0.7, 0.1),
    duration,
  });
}
