import { BuildingType, LocationBuilding } from '../types/location';
import { evalExp } from './evalExpNoFloor';

/** Per-type visibility conditions evaluated against flags. */
const buildingTypeCondition: Partial<Record<BuildingType, string>> = {
  altar: 'realm == 4',
  soulShardDelve: 'realm >= 6',
};

/**
 * Returns true if a building should be visible given the current flags.
 * Checks the building's own condition and the per-type condition.
 */
export function isBuildingVisible(
  building: LocationBuilding,
  flags: Record<string, number>,
): boolean {
  if (building.condition && !evalExp(building.condition, flags)) {
    return false;
  }
  const typeCondition = buildingTypeCondition[building.kind];
  if (typeCondition && !evalExp(typeCondition, flags)) {
    return false;
  }
  return true;
}
