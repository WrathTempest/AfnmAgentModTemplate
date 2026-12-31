import { getMineConfig } from '../data/mine/mineConfigs';
import { locationMap } from '../data/locations/locations';
import { MineConfig } from '../types/mineConfig';

/**
 * Resolve the MineConfig backing the mine building of the given location.
 * Returns undefined if the location has no mine building or no matching config.
 */
export const getActiveMineConfig = (locationName: string): MineConfig | undefined => {
  const location = locationMap[locationName];
  if (!location) {
    return undefined;
  }
  const mineBuilding = location.buildings?.find((b) => b.kind === 'mine');
  if (!mineBuilding || mineBuilding.kind !== 'mine') {
    return undefined;
  }
  return getMineConfig(mineBuilding.mineId);
};
