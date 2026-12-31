import { transportSeals } from '../data/items/transportSeals/transportSeals';
import type { GameLocation, LocationBuilding } from '../types/location';
import { evalExp } from './evalExpNoFloor';
import { isBuildingVisible } from './isBuildingVisible';

const omniDestinationsByLocation: ReadonlySet<string> = new Set(
  transportSeals.map((seal) => seal.destination),
);

const hasUnlockedHouse = (
  buildings: LocationBuilding[] | undefined,
  flags: Record<string, number>,
): boolean =>
  buildings?.some(
    (building) =>
      building.kind === 'house' &&
      isBuildingVisible(building, flags) &&
      evalExp(building.unlockCondition, flags),
  ) ?? false;

export const getUnlockedOmniDestinations = (
  unlockedLocations: GameLocation[],
  flags: Record<string, number>,
): GameLocation[] =>
  unlockedLocations.filter((location) => {
    if (!omniDestinationsByLocation.has(location.name)) return false;
    if (location.omniSealCondition && !evalExp(location.omniSealCondition, flags)) return false;
    const hasHouseBuilding = location.buildings?.some((building) => building.kind === 'house');
    if (!hasHouseBuilding) return true;
    return hasUnlockedHouse(location.buildings, flags);
  });
