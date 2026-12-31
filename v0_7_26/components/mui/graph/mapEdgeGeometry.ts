import type { Node } from 'reactflow';
import { getMapRoutePoints } from './mapRoute';

// Simple 2D vector class to replace ts-matrix
class Vector2D {
  constructor(
    public x: number,
    public y: number,
  ) {}

  subtract(other: Vector2D): Vector2D {
    return new Vector2D(this.x - other.x, this.y - other.y);
  }

  add(other: Vector2D): Vector2D {
    return new Vector2D(this.x + other.x, this.y + other.y);
  }

  scale(scalar: number): Vector2D {
    return new Vector2D(this.x * scalar, this.y * scalar);
  }

  normalize(): Vector2D {
    const magnitude = Math.sqrt(this.x * this.x + this.y * this.y);
    if (magnitude === 0) return new Vector2D(0, 0);
    return new Vector2D(this.x / magnitude, this.y / magnitude);
  }
}

// of the line between the center of the intersectionNode and the target node
function getNodeIntersection(
  intersectionNode: Node,
  targetNode: Node,
  targetPoint?: { x: number; y: number },
) {
  // https://math.stackexchange.com/questions/1724792/an-algorithm-for-finding-the-intersection-point-between-a-center-of-vision-and-a
  const { width: intersectionNodeWidth, positionAbsolute: intersectionNodePosition } =
    intersectionNode;
  const targetPosition = targetPoint ?? targetNode.positionAbsolute;

  if (
    !intersectionNodePosition ||
    intersectionNodeWidth == null ||
    !targetPosition ||
    targetNode.width == null
  ) {
    return { x: 0, y: 0 };
  }

  const v1 = new Vector2D(
    intersectionNodePosition.x + intersectionNodeWidth * 0.5,
    intersectionNodePosition.y + intersectionNodeWidth * 0.5,
  );
  const v2 = new Vector2D(
    targetPoint ? targetPosition.x : targetPosition.x + targetNode.width * 0.5,
    targetPoint ? targetPosition.y : targetPosition.y + targetNode.width * 0.5,
  );

  const vd = v2.subtract(v1);
  const nor = vd.normalize();

  const w = intersectionNodeWidth / 2;
  const scl = nor.scale(w);

  const pos = v1.add(scl);

  return { x: pos.x, y: pos.y };
}

// returns the position (top,right,bottom or right) passed node compared to the intersection point
function getEdgePosition(node: Node, _intersectionPoint: { x: number; y: number }): Node {
  const n = { ...node.positionAbsolute, ...node };
  return n;
}

// returns the parameters (sx, sy, tx, ty, sourcePos, targetPos) you need to create an edge
export function getEdgeParams(
  source: Node,
  target: Node,
  waypoints: { x: number; y: number }[] = [],
) {
  const sourceIntersectionPoint = getNodeIntersection(source, target, waypoints[0]);
  const targetIntersectionPoint = getNodeIntersection(
    target,
    source,
    waypoints[waypoints.length - 1],
  );

  const sourcePos = getEdgePosition(source, sourceIntersectionPoint);
  const targetPos = getEdgePosition(target, targetIntersectionPoint);

  return {
    sx: sourceIntersectionPoint.x,
    sy: sourceIntersectionPoint.y,
    tx: targetIntersectionPoint.x,
    ty: targetIntersectionPoint.y,
    s: sourcePos,
    t: targetPos,
  };
}

export function catMullRomSpline(
  start: { x: number; y: number },
  end: { x: number; y: number },
  id: string,
  waypoints: { x: number; y: number }[] = [],
): string {
  const routePoints = getMapRoutePoints(start, end, id, waypoints);

  // Build smooth path using Catmull-Rom spline with higher tension
  let pathData = `M ${routePoints[0].x},${routePoints[0].y}`;

  for (let i = 0; i < routePoints.length - 1; i++) {
    const p0 = routePoints[Math.max(0, i - 1)];
    const p1 = routePoints[i];
    const p2 = routePoints[i + 1];
    const p3 = routePoints[Math.min(routePoints.length - 1, i + 2)];

    // Catmull-Rom to Bezier with higher tension for smoother curves
    const alpha = waypoints.length > 0 ? 0.5 : 1.0;
    const cp1x = p1.x + ((p2.x - p0.x) / 6) * alpha;
    const cp1y = p1.y + ((p2.y - p0.y) / 6) * alpha;
    const cp2x = p2.x - ((p3.x - p1.x) / 6) * alpha;
    const cp2y = p2.y - ((p3.y - p1.y) / 6) * alpha;

    pathData += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }

  return pathData;
}

export function getMapWaypoints(data: unknown): { x: number; y: number }[] {
  if (!data || typeof data !== 'object' || !('waypoints' in data)) return [];
  const waypoints = data.waypoints;
  if (!Array.isArray(waypoints)) return [];
  return waypoints.filter((point): point is { x: number; y: number } =>
    Boolean(
      point &&
      typeof point === 'object' &&
      'x' in point &&
      'y' in point &&
      typeof point.x === 'number' &&
      typeof point.y === 'number',
    ),
  );
}

export function getMapEdgePath(source: Node, target: Node, id: string, data: unknown): string {
  const waypoints = getMapWaypoints(data);
  const { sx, sy, tx, ty } = getEdgeParams(source, target, waypoints);
  return catMullRomSpline({ x: sx, y: sy }, { x: tx, y: ty }, id, waypoints);
}
