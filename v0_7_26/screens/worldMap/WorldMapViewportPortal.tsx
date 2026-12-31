import type { PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';
import { useStore, type ReactFlowState } from 'reactflow';

const viewports = new WeakMap<HTMLElement, HTMLElement>();
const viewportSelector = (state: ReactFlowState) => {
  const root = state.domNode;
  if (!root) return undefined;
  const cached = viewports.get(root);
  if (cached?.isConnected && root.contains(cached)) return cached;
  const viewport = root.querySelector<HTMLElement>('.react-flow__viewport');
  if (viewport) viewports.set(root, viewport);
  else viewports.delete(root);
  return viewport;
};

/** Keep persistent actors in the map's shared transform and raster cache. */
export function WorldMapViewportPortal({ children }: PropsWithChildren) {
  // Match React Flow's EdgeLabelRenderer portal pattern. Selecting the same DOM
  // element keeps camera updates from rerendering this subtree every frame.
  const viewport = useStore(viewportSelector);
  return viewport ? createPortal(children, viewport) : null;
}
