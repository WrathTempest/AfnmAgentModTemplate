import type { Point } from '../../types/mine';
import type { Viewport } from '../../types/reduxState';
import type { ControllerDirection } from '../../components/controller/controllerTypes';
import type { MineCanvasNode } from './MineCanvasTypes';

export const MIN_MINE_ZOOM = 0.1;
export const MAX_MINE_ZOOM = 1.5;

export interface MineViewBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function normalizeMineViewport(viewport?: Viewport): Viewport {
  return {
    x: Number.isFinite(viewport?.x) ? (viewport?.x ?? 0) : 0,
    y: Number.isFinite(viewport?.y) ? (viewport?.y ?? 0) : 0,
    zoom: Math.max(
      MIN_MINE_ZOOM,
      Math.min(MAX_MINE_ZOOM, Number.isFinite(viewport?.zoom) ? (viewport?.zoom ?? 1) : 1),
    ),
  };
}

export function mineWorldToViewport(point: Point, viewport: Viewport): Point {
  return { x: point.x * viewport.zoom + viewport.x, y: point.y * viewport.zoom + viewport.y };
}

export function mineViewportToWorld(point: Point, viewport: Viewport): Point {
  return { x: (point.x - viewport.x) / viewport.zoom, y: (point.y - viewport.y) / viewport.zoom };
}

export function mineViewportBounds(
  viewport: Viewport,
  width: number,
  height: number,
  overscan = 0,
): MineViewBounds {
  return {
    left: (-viewport.x - overscan) / viewport.zoom,
    top: (-viewport.y - overscan) / viewport.zoom,
    right: (width - viewport.x + overscan) / viewport.zoom,
    bottom: (height - viewport.y + overscan) / viewport.zoom,
  };
}

export function mineBoundsContain(outer: MineViewBounds, inner: MineViewBounds): boolean {
  return (
    inner.left >= outer.left &&
    inner.right <= outer.right &&
    inner.top >= outer.top &&
    inner.bottom <= outer.bottom
  );
}

export function mineNodeInBounds(node: MineCanvasNode, bounds: MineViewBounds): boolean {
  return (
    node.position.x + node.size >= bounds.left &&
    node.position.x <= bounds.right &&
    node.position.y + node.size >= bounds.top &&
    node.position.y <= bounds.bottom
  );
}

export function zoomMineViewport(viewport: Viewport, zoom: number, anchor: Point): Viewport {
  const world = mineViewportToWorld(anchor, viewport);
  const next = normalizeMineViewport({ ...viewport, zoom });
  return { x: anchor.x - world.x * next.zoom, y: anchor.y - world.y * next.zoom, zoom: next.zoom };
}

export function centerMineViewport(
  point: Point,
  width: number,
  height: number,
  zoom: number,
): Viewport {
  const next = normalizeMineViewport({ x: 0, y: 0, zoom });
  return {
    x: width / 2 - point.x * next.zoom,
    y: height / 2 - point.y * next.zoom,
    zoom: next.zoom,
  };
}

export function fitMineViewport(
  nodes: readonly MineCanvasNode[],
  width: number,
  height: number,
): Viewport {
  if (!nodes.length || width <= 0 || height <= 0) return normalizeMineViewport();
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const node of nodes) {
    left = Math.min(left, node.position.x);
    top = Math.min(top, node.position.y);
    right = Math.max(right, node.position.x + node.size);
    bottom = Math.max(bottom, node.position.y + node.size);
  }
  const zoom = Math.min(
    MAX_MINE_ZOOM,
    width / (Math.max(1, right - left) * 1.1),
    height / (Math.max(1, bottom - top) * 1.1),
  );
  return centerMineViewport({ x: (left + right) / 2, y: (top + bottom) / 2 }, width, height, zoom);
}

export function nextMineNode(
  nodes: readonly MineCanvasNode[],
  origin: Point,
  direction: ControllerDirection,
  currentId?: string,
): MineCanvasNode | undefined {
  const dx = direction === 'left' ? -1 : direction === 'right' ? 1 : 0;
  const dy = direction === 'up' ? -1 : direction === 'down' ? 1 : 0;
  let best: MineCanvasNode | undefined,
    score = Infinity;
  for (const node of nodes) {
    if ((node.reached && !node.extracting) || node.signal || node.id === currentId) continue;
    const x = node.position.x + node.size / 2 - origin.x;
    const y = node.position.y + node.size / 2 - origin.y;
    const along = x * dx + y * dy;
    if (along <= 0.001) continue;
    const cross = Math.abs(x * dy - y * dx);
    const candidate = along + cross * 2 + (cross * cross) / along;
    if (candidate < score) {
      best = node;
      score = candidate;
    }
  }
  return best;
}

/** World-space bins stay valid while the camera moves. */
export function createMineNodeHitIndex(nodes: readonly MineCanvasNode[]): {
  hit(point: Point, minimumRadius: number): MineCanvasNode | undefined;
  within(bounds: MineViewBounds): MineCanvasNode[];
  get(id: string): MineCanvasNode | undefined;
} {
  const cells = new Map<string, MineCanvasNode[]>(),
    byId = new Map(nodes.filter((node) => !node.signal).map((node) => [node.id, node])),
    order = new Map(nodes.map((node, index) => [node, index])),
    size = 300;
  for (const node of nodes) {
    if (node.signal) continue;
    for (
      let y = Math.floor(node.position.y / size);
      y <= Math.floor((node.position.y + node.size) / size);
      y++
    ) {
      for (
        let x = Math.floor(node.position.x / size);
        x <= Math.floor((node.position.x + node.size) / size);
        x++
      ) {
        const key = `${x},${y}`,
          cell = cells.get(key);
        if (cell) cell.push(node);
        else cells.set(key, [node]);
      }
    }
  }
  return {
    get: (id) => byId.get(id),
    within(bounds) {
      const selected = new Set<MineCanvasNode>();
      for (let y = Math.floor(bounds.top / size); y <= Math.floor(bounds.bottom / size); y++)
        for (let x = Math.floor(bounds.left / size); x <= Math.floor(bounds.right / size); x++)
          for (const node of cells.get(`${x},${y}`) ?? [])
            if (mineNodeInBounds(node, bounds)) selected.add(node);
      // Preserve the original tie order for controller/tooltip overlays.
      return [...selected].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
    },
    hit(point, minimumRadius) {
      let best: MineCanvasNode | undefined,
        distance = Infinity;
      const seen = new Set<string>();
      for (
        let y = Math.floor((point.y - minimumRadius) / size);
        y <= Math.floor((point.y + minimumRadius) / size);
        y++
      ) {
        for (
          let x = Math.floor((point.x - minimumRadius) / size);
          x <= Math.floor((point.x + minimumRadius) / size);
          x++
        ) {
          for (const node of cells.get(`${x},${y}`) ?? []) {
            if (seen.has(node.id)) continue;
            seen.add(node.id);
            const squared =
              (point.x - node.position.x - node.size / 2) ** 2 +
              (point.y - node.position.y - node.size / 2) ** 2;
            if (squared <= Math.max(node.size / 2, minimumRadius) ** 2 && squared < distance) {
              best = node;
              distance = squared;
            }
          }
        }
      }
      return best;
    },
  };
}
