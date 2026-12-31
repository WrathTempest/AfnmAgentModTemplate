export function getMapRoutePoints(
  start: { x: number; y: number },
  end: { x: number; y: number },
  id: string,
  waypoints: { x: number; y: number }[] = [],
): { x: number; y: number }[] {
  const hashCode = id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
  const routePoints: Array<{ x: number; y: number }> = [{ ...start }];

  if (waypoints.length > 0) {
    routePoints.push(...waypoints);
  } else {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const perpX = -dy / distance;
    const perpY = dx / distance;
    const numWaypoints = Math.min(Math.max(Math.floor(distance / 200), 1), 2);

    for (let i = 1; i <= numWaypoints; i++) {
      const t = i / (numWaypoints + 1);
      const baseX = start.x + dx * t;
      const baseY = start.y + dy * t;
      const seed = hashCode + i * 13;
      const offsetMag = distance * 0.08 * (0.8 + (seed % 20) / 100);
      const direction = seed % 7 < 3 ? -1 : 1;
      routePoints.push({
        x: baseX + perpX * offsetMag * direction,
        y: baseY + perpY * offsetMag * direction,
      });
    }
  }

  routePoints.push({ ...end });
  return routePoints;
}
