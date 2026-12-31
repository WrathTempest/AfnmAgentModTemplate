import { zoomIdentity } from 'd3-zoom';
import type { ReactFlowState, XYPosition } from 'reactflow';
import type { ControllerAnalogInput } from '../../components/controller/controllerTypes';
import { moveMapCursorViewport } from './worldMapControllerMath';

export function applyWorldMapControllerInput(
  state: Pick<ReactFlowState, 'd3Zoom' | 'd3Selection' | 'transform' | 'width' | 'height'>,
  input: ControllerAnalogInput,
  cursor: XYPosition,
): boolean {
  const { d3Zoom, d3Selection, transform } = state;
  if (!d3Zoom || !d3Selection) return false;
  const [x, y, zoom] = transform;
  const next = moveMapCursorViewport({ x, y, zoom }, input, cursor);
  if (next.x === x && next.y === y && next.zoom === zoom) return true;
  // React Flow's setViewport schedules a D3 transition even with duration 0.
  // A held stick already supplies one step per frame. Apply it synchronously
  // through the same zoom behavior, keeping D3 and every store subscriber in sync.
  // D3's default extent reads clientWidth/clientHeight for every gesture. The
  // preceding frame changed transforms, so those reads can force layout. Use
  // React Flow's resize-observed dimensions for this synchronous gesture only.
  const extent = d3Zoom.extent();
  if (state.width > 0 && state.height > 0) {
    d3Zoom.extent([
      [0, 0],
      [state.width, state.height],
    ]);
  }
  try {
    d3Zoom.transform(d3Selection, zoomIdentity.translate(next.x, next.y).scale(next.zoom));
  } finally {
    d3Zoom.extent(extent);
  }
  return true;
}
