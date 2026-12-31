import { LocationHerbFieldState } from '../types/reduxState';
import { getCropByRef } from './getCropByRef';

/**
 * Gets a preview of the herb field state showing harvestable crops, time until
 * the next crop is ready, and stored items.
 */
export const getHerbFieldPreview = (
  herbField: LocationHerbFieldState | undefined,
): {
  harvestableCount: number;
  daysRemaining: number;
  hasActiveCrops: boolean;
  storedItemCount: number;
} => {
  if (!herbField || !herbField.cropGrid || herbField.cropGrid.length === 0) {
    return {
      harvestableCount: 0,
      daysRemaining: 0,
      hasActiveCrops: false,
      storedItemCount: 0,
    };
  }

  let harvestableCount = 0;
  let nextDaysRemaining = Infinity;
  let hasActiveCrops = false;
  let storedItemCount = 0;

  herbField.cropGrid.forEach((tile) => {
    // Only crops the slice has validated and whose reference resolves to
    // data we can compute against contribute to the preview. Anything else
    // (invalid because the soil dependency broke, or unknown because the
    // crop reference is no longer registered) cannot grow or yield, and
    // surfacing it as active would produce the misleading "0d left" badge
    // reported on the Spirit Herb Garden (issue #7710).
    if (tile.crop && tile.crop.isValid !== false) {
      const { cropRef, growthDays } = tile.crop;
      const cropData = getCropByRef(cropRef);
      if (cropData) {
        hasActiveCrops = true;

        const isFullyGrown = growthDays >= cropData.growthDays;

        if (isFullyGrown) {
          harvestableCount++;
        } else {
          const growthRate = 1 + (tile.crop.growthBoost ?? 0);
          const daysRemaining = Math.ceil((cropData.growthDays - growthDays) / growthRate);
          nextDaysRemaining = Math.min(nextDaysRemaining, daysRemaining);
        }
      }
    }

    // Count items in device storage
    if (tile.device && tile.device.storage) {
      tile.device.storage.forEach((storageItem) => {
        storedItemCount += storageItem.stacks;
      });
    }
  });

  return {
    harvestableCount,
    daysRemaining: Number.isFinite(nextDaysRemaining) ? nextDaysRemaining : 0,
    hasActiveCrops,
    storedItemCount,
  };
};
