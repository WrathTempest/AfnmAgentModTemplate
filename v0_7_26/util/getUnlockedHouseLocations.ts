import { GameLocation } from '../types/location';
import { evalExp } from './evalExpNoFloor';
import { isBuildingVisible } from './isBuildingVisible';

export const getUnlockedHouseLocations = (
  unlockedLocations: GameLocation[],
  flags: Record<string, number>,
): GameLocation[] =>
  unlockedLocations.filter((location) =>
    location.buildings?.some(
      (building) =>
        building.kind === 'house' &&
        isBuildingVisible(building, flags) &&
        evalExp(building.unlockCondition, flags),
    ),
  );
