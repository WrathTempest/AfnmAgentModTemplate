import { locationMap, locations } from '../data/locations/locations';
import { GameLocation } from '../types/location';

export const getLocationNeighbours = (location: string): GameLocation[] => {
  const nearby: GameLocation[] = [];

  const loc = locationMap[location];

  const added = new Set<string>();
  for (const unlock of loc.unlocks) {
    nearby.push(unlock.location);
    added.add(unlock.location.name);
  }

  for (const loc of locations) {
    if (added.has(loc.name)) {
      continue;
    }

    if (loc.unlocks.find((e) => e.location.name === location)) {
      nearby.push(loc);
      continue;
    }
  }

  return nearby;
};
