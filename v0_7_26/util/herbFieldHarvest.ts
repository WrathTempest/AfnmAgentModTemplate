import type { LocationHerbFieldState } from '../types/reduxState';
import type { Crop } from '../types/herbField';
import { getCropByRef } from './getCropByRef';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;
type CropGridTile = CropGrid[number];

export interface ReadyCropHarvest {
  tile: CropGridTile;
  cropData: Crop;
  totalYield: number;
  yieldMultiplier: number;
}

export interface HerbFieldHarvest {
  readyCrops: ReadyCropHarvest[];
  batches: Array<{ name: string; stacks: number }>;
}

export const getReadyCropHarvest = (tile: CropGridTile): ReadyCropHarvest | undefined => {
  if (!tile.crop) return undefined;

  const cropData = getCropByRef(tile.crop.cropRef);
  if (!cropData || tile.crop.growthDays < cropData.growthDays) return undefined;

  const yieldMultiplier = 1 + (tile.crop.yieldBoost || 0);
  return {
    tile,
    cropData,
    totalYield: Math.floor(cropData.yield * yieldMultiplier),
    yieldMultiplier,
  };
};

export const getHerbFieldHarvest = (cropGrid: CropGrid): HerbFieldHarvest => {
  const readyCrops: ReadyCropHarvest[] = [];
  const batchCounts = new Map<string, number>();

  const addBatch = (name: string, stacks: number) => {
    batchCounts.set(name, (batchCounts.get(name) ?? 0) + stacks);
  };

  cropGrid.forEach((tile) => {
    const cropHarvest = getReadyCropHarvest(tile);
    if (cropHarvest) {
      readyCrops.push(cropHarvest);
      addBatch(cropHarvest.cropData.item, cropHarvest.totalYield);
    }

    tile.device?.storage?.forEach((storageItem) => {
      addBatch(storageItem.name, storageItem.stacks);
    });
  });

  return {
    readyCrops,
    batches: Array.from(batchCounts, ([name, stacks]) => ({ name, stacks })),
  };
};
