import { LocationHerbFieldState } from '../../types/reduxState';
import { getCropByRef } from '../../util/getCropByRef';
import { getHerbFieldHarvest } from '../../util/herbFieldHarvest';
import { pearlRose } from '../../data/items/treasure/crop';
import { etheriteEssence } from '../../data/items/material/etheriteEssence';
import { trueAurum } from '../../data/items/trophies/trueAurum';
import { trueEtherite } from '../../data/items/trophies/trueEtherite';
import { simulateHerbField } from '../../util/simulateHerbField';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

export const useHarvestInfo = (herbField: LocationHerbFieldState) => {
  const inventory = useSelector((state: RootState) => state.inventory);

  const getHarvestInfo = () => {
    let nextHarvestDaysRemaining = Infinity;
    let lastHarvestDaysRemaining = 0;
    let pearlRoseCount = 0;
    let maxEtheriteEssenceYieldMultiplier = 0;
    let futurePearlRoseCount = 0;
    let futureMaxEtheriteEssenceYieldMultiplier = 0;

    const cropGrid = herbField.cropGrid ?? [];
    const { readyCrops, batches } = getHerbFieldHarvest(cropGrid);
    const currentHarvest = batches.map(({ name, stacks }) => ({ item: name, count: stacks }));
    const futureHarvest: Array<{ item: string; count: number; daysRemaining: number }> = [];

    // First pass: snapshot the current harvest (ready crops + harvester storage)
    // and gather trophy bookkeeping + the time horizon.
    readyCrops.forEach(({ cropData, totalYield, yieldMultiplier }) => {
      if (cropData.item === pearlRose.name) {
        pearlRoseCount += totalYield;
      }
      if (
        cropData.item === etheriteEssence.name &&
        yieldMultiplier > maxEtheriteEssenceYieldMultiplier
      ) {
        maxEtheriteEssenceYieldMultiplier = yieldMultiplier;
      }
    });

    // Growing crops only contribute to future forecasts when currently valid.
    cropGrid.forEach((tile) => {
      if (!tile.crop?.isValid) return;
      const cropData = getCropByRef(tile.crop.cropRef);
      if (!cropData || tile.crop.growthDays >= cropData.growthDays) return;

      const growthRate = 1 + (tile.crop.growthBoost || 0);
      const daysRemaining = Math.ceil((cropData.growthDays - tile.crop.growthDays) / growthRate);
      nextHarvestDaysRemaining = Math.min(nextHarvestDaysRemaining, daysRemaining);
      lastHarvestDaysRemaining = Math.max(lastHarvestDaysRemaining, daysRemaining);
      const yieldMultiplier = 1 + (tile.crop.yieldBoost || 0);
      const totalYield = Math.floor(cropData.yield * yieldMultiplier);
      if (cropData.item === pearlRose.name) {
        futurePearlRoseCount += totalYield;
      }
      if (
        cropData.item === etheriteEssence.name &&
        yieldMultiplier > futureMaxEtheriteEssenceYieldMultiplier
      ) {
        futureMaxEtheriteEssenceYieldMultiplier = yieldMultiplier;
      }
    });

    // Second pass: simulate the field forward to capture the full yield
    // produced over the time horizon, including harvesters that reharvest
    // the same crop tiles multiple times. The future preview is then the
    // difference between the post-simulation total and what is harvestable
    // right now.
    const horizonDays = lastHarvestDaysRemaining;
    if (horizonDays > 0 && cropGrid.length > 0) {
      const simulatedGrid = simulateHerbField(cropGrid, horizonDays);

      const totalAfter = new Map<string, number>();
      simulatedGrid.forEach((tile) => {
        if (tile.crop?.isValid) {
          const cropData = getCropByRef(tile.crop.cropRef);
          if (cropData && tile.crop.growthDays >= cropData.growthDays) {
            const yieldBoost = tile.crop.yieldBoost || 0;
            const totalYield = Math.floor(cropData.yield * (1 + yieldBoost));
            totalAfter.set(
              cropData.item,
              (totalAfter.get(cropData.item) || 0) + totalYield,
            );
          }
        }
        if (tile.device?.storage) {
          tile.device.storage.forEach((storageItem) => {
            totalAfter.set(
              storageItem.name,
              (totalAfter.get(storageItem.name) || 0) + storageItem.stacks,
            );
          });
        }
      });

      const currentByItem = new Map<string, number>();
      currentHarvest.forEach(({ item, count }) => {
        currentByItem.set(item, count);
      });

      totalAfter.forEach((afterCount, itemName) => {
        const currentCount = currentByItem.get(itemName) ?? 0;
        const delta = afterCount - currentCount;
        if (delta > 0) {
          futureHarvest.push({ item: itemName, count: delta, daysRemaining: horizonDays });
        }
      });
    }

    // Check if trophies would be awarded
    const hasAurumTrophy =
      inventory.items.some((item) => item.name === trueAurum.name) ||
      inventory.storage.some((item) => item.name === trueAurum.name);
    const hasEtheriteTrophy =
      inventory.items.some((item) => item.name === trueEtherite.name) ||
      inventory.storage.some((item) => item.name === trueEtherite.name);

    // Add trophies to current harvest preview if earned
    if (!hasAurumTrophy && pearlRoseCount >= 16) {
      currentHarvest.push({ item: trueAurum.name, count: 1 });
    }
    if (!hasEtheriteTrophy && maxEtheriteEssenceYieldMultiplier >= 4) {
      currentHarvest.push({ item: trueEtherite.name, count: 1 });
    }

    // Add trophies to future harvest preview if they WILL be earned
    // Combine current + future counts for the total check
    const totalPearlRoseCount = pearlRoseCount + futurePearlRoseCount;
    const totalMaxEtheriteEssenceYieldMultiplier = Math.max(
      maxEtheriteEssenceYieldMultiplier,
      futureMaxEtheriteEssenceYieldMultiplier,
    );

    if (!hasAurumTrophy && totalPearlRoseCount >= 16 && pearlRoseCount < 16) {
      // Will get trophy when future crops are ready
      futureHarvest.push({ item: trueAurum.name, count: 1, daysRemaining: horizonDays });
    }
    if (
      !hasEtheriteTrophy &&
      totalMaxEtheriteEssenceYieldMultiplier >= 4 &&
      maxEtheriteEssenceYieldMultiplier < 4
    ) {
      // Will get trophy when future crops are ready
      futureHarvest.push({ item: trueEtherite.name, count: 1, daysRemaining: horizonDays });
    }

    return {
      currentHarvest,
      futureHarvest,
      nextHarvestDaysRemaining: Number.isFinite(nextHarvestDaysRemaining)
        ? nextHarvestDaysRemaining
        : 0,
    };
  };

  return { getHarvestInfo };
};
