import { useEffect, useRef } from 'react';
import { useStoreApi, type Edge } from 'reactflow';
import { getMapEdgePath } from '../../components/mui/graph/mapEdgeGeometry';

/** Keep route rasterization bounded to the screen, rather than React Flow's
 * world-sized SVG tiles, which must be rasterized as panning reveals them. */
export function WorldMapRouteLayer({ edges }: { edges: Edge[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const store = useStoreApi();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let paths: { path: Path2D; connected: boolean; reverse: boolean }[] = [];
    let geometryDirty = true;
    let dirty = true;
    let frame = 0;
    let lastDraw = 0;
    let phase = 0;
    let lastTime = 0;

    const unsubscribe = store.subscribe((state, previous) => {
      if (state.nodeInternals !== previous.nodeInternals) geometryDirty = true;
      if (
        geometryDirty ||
        state.transform !== previous.transform ||
        state.width !== previous.width ||
        state.height !== previous.height
      )
        dirty = true;
    });

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const state = store.getState();
      const moving = state.domNode?.getAttribute('data-map-camera-moving') === 'true';
      if (!moving) phase = (phase + Math.min(time - lastTime, 50) * 0.042) % 42;
      lastTime = time;
      if (
        !dirty &&
        (moving || !paths.some((route) => route.connected) || time - lastDraw < 1000 / 30)
      )
        return;
      lastDraw = time;
      dirty = false;

      if (geometryDirty) {
        geometryDirty = false;
        paths = [];
        for (const edge of edges) {
          const source = state.nodeInternals.get(edge.source);
          const target = state.nodeInternals.get(edge.target);
          if (
            !source ||
            !target ||
            source.hidden ||
            target.hidden ||
            edge.hidden ||
            !source.width ||
            !target.width
          )
            continue;
          paths.push({
            path: new Path2D(getMapEdgePath(source, target, edge.id, edge.data)),
            connected: Boolean(source.data.isCurrent || target.data.isCurrent),
            reverse: Boolean(target.data.isCurrent),
          });
        }
      }

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(state.width * ratio));
      const height = Math.max(1, Math.round(state.height * ratio));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.resetTransform();
      context.clearRect(0, 0, width, height);
      const [x, y, zoom] = state.transform;
      context.setTransform(ratio * zoom, 0, 0, ratio * zoom, ratio * x, ratio * y);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      for (const route of paths) {
        context.setLineDash(route.connected ? [22, 20] : [18, 20]);
        context.lineDashOffset = route.connected ? (route.reverse ? phase : -phase) : 0;
        context.strokeStyle = 'rgba(49, 32, 18, 0.9)';
        context.lineWidth = route.connected ? 13 : 11;
        context.stroke(route.path);
        context.strokeStyle = route.connected ? '#f6cf62' : '#d6b263';
        context.lineWidth = route.connected ? 8 : 6;
        context.stroke(route.path);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [edges, store]);

  return (
    <canvas
      aria-hidden="true"
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    />
  );
}
