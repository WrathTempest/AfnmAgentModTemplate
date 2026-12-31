import { ExpeditionPoint } from '../../types/expedition';

export function getDistance(src: ExpeditionPoint, dst: ExpeditionPoint) {
  return Math.sqrt(Math.pow(src.x - dst.x, 2) + Math.pow(src.y - dst.y, 2));
}

export function naiveNearestNeighbour( //scooped from wasteland
  point: ExpeditionPoint,
  points: ExpeditionPoint[],
  n: number,
): ExpeditionPoint[] {
  const pointsWithDistances = points
    .filter((e) => e !== point)
    .map((e) => ({
      distance: getDistance(point, e),
      point: e,
    }));
  pointsWithDistances.sort((a, b) => a.distance - b.distance);

  return pointsWithDistances.slice(0, n).map((e) => e.point);
}
