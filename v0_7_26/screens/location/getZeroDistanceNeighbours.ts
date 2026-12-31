import type { GameLocation } from '../../types';
import { isBuildingVisible } from '../../util/isBuildingVisible';

/** Map links are bidirectional, even when only the parent declares the unlock. */
export function getZeroDistanceNeighbours(
  current: string,
  unlocked: GameLocation[],
  flags: Record<string, number>,
): GameLocation[] {
  const links = new Map(unlocked.map((location) => [location.name, new Set<string>()]));
  for (const location of unlocked) {
    for (const link of location.unlocks) {
      if (link.distance !== 0 || !links.has(link.location.name)) continue;
      links.get(location.name)?.add(link.location.name);
      links.get(link.location.name)?.add(location.name);
    }
  }

  // Traverse the whole zero-day region, including intermediate locations without buildings.
  const names = new Set([current]);
  const pending = [current];
  for (let index = 0; index < pending.length; index++) {
    for (const neighbour of links.get(pending[index]) ?? []) {
      if (names.has(neighbour)) continue;
      names.add(neighbour);
      pending.push(neighbour);
    }
  }
  return unlocked.filter(
    (location) =>
      names.has(location.name) &&
      location.buildings?.some((building) => isBuildingVisible(building, flags)),
  );
}
