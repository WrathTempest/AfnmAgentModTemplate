import { LocationHerbFieldState, CropReference } from '../types/reduxState';
import { DeviceItem } from '../types/item';
import { Crop } from '../types/herbField';
import { getFullItem } from './getFullItem';
import { getCropByRef } from './getCropByRef';

type CropGrid = NonNullable<LocationHerbFieldState['cropGrid']>;
type GridCell = CropGrid[number];

// Offsets for all 8 adjacent tiles (orthogonal first, then diagonal). Order is
// significant: harvesters consume ready crops in this order when a limited
// number of harvests can be performed, so it must not change.
const ADJACENT_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

// Resolve a device descriptor to its full DeviceItem (returns null for non-devices).
const getDeviceItem = (itemDesc: { name: string }): DeviceItem | null => {
  const item = getFullItem(itemDesc);
  if (item && item.kind === 'device') {
    return item as DeviceItem;
  }
  return null;
};

// Per-simulation resolvers/index. The grid's positions and the item/crop data
// behind each cell are constant for the whole run, so these are computed once
// and reused across every simulated day instead of recomputed per day.
interface SimContext {
  // Position "x,y" -> index into the grid array (first match wins, mirroring the
  // previous `.find` behaviour).
  posToIndex: Map<string, number>;
  // getFullItem does a lodash cloneDeep, so resolving a device is expensive.
  // Devices never change during a simulation, so cache by item name.
  resolveDevice: (itemDesc: { name: string }) => DeviceItem | null;
  // Cache crop data by ref (item + realm); crop refs never change during a run.
  resolveCrop: (cropRef: CropReference) => Crop | undefined;
  countMatureCrop?: (name: string) => void;
  maturityDays?: (number | undefined)[];
}

// All 8 adjacent tiles (orthogonal + diagonal), via O(1) index lookups.
const getAdjacentTiles8 = (
  x: number,
  y: number,
  cropGrid: CropGrid,
  posToIndex: Map<string, number>,
): GridCell[] => {
  const result: GridCell[] = [];
  for (let i = 0; i < ADJACENT_OFFSETS.length; i++) {
    const idx = posToIndex.get(`${x + ADJACENT_OFFSETS[i][0]},${y + ADJACENT_OFFSETS[i][1]}`);
    if (idx !== undefined) {
      result.push(cropGrid[idx]);
    }
  }
  return result;
};

/**
 * Simulates a single day of herb-field activity:
 *   1. every valid crop advances by its growth rate
 *   2. every device increments its harvest timer
 *   3. any harvester whose timer has reached its interval scoops the
 *      adjacent ready crops into its storage and resets the crops to 0
 *
 * The logic is the source of truth for both the live `advanceHerbFieldDays`
 * thunk and the harvest-summary preview, so changing it changes both.
 */
const simulateOneDay = (cropGrid: CropGrid, ctx: SimContext): CropGrid => {
  const { posToIndex, resolveDevice, resolveCrop } = ctx;
  const cropsToReset = new Set<string>();
  const harvestedThisDay = new Set<string>();

  let nextGrid: CropGrid = cropGrid.map((cell, index) => {
    // Cells without a growing crop or a device are untouched this day; return
    // the existing object rather than allocating a needless clone.
    if (!cell.crop?.isValid && !cell.device) {
      return cell;
    }

    let updatedCell: GridCell = { ...cell };

    // Advance crop growth by one day.
    if (cell.crop?.isValid) {
      const growthRate = 1 + (cell.crop.growthBoost || 0);
      if (ctx.countMatureCrop) {
        const threshold = ctx.maturityDays?.[index];
        if (
          threshold !== undefined &&
          cell.crop.growthDays < threshold &&
          cell.crop.growthDays + growthRate >= threshold
        ) {
          ctx.countMatureCrop(cell.crop.cropRef.itemName);
        }
      }
      updatedCell = {
        ...updatedCell,
        crop: {
          ...cell.crop,
          growthDays: cell.crop.growthDays + growthRate,
        },
      };
    }

    // Update device state (harvest timer + storage).
    if (cell.device) {
      const newDaysSinceLastHarvest = cell.device.daysSinceLastHarvest + 1;

      const deviceItem = resolveDevice(cell.device.item);
      if (!deviceItem) {
        updatedCell = {
          ...updatedCell,
          device: { ...cell.device, daysSinceLastHarvest: newDaysSinceLastHarvest },
        };
        return updatedCell;
      }

      const harvesterEffect = deviceItem.deviceEffects.find((e) => e.type === 'harvester');
      if (harvesterEffect && harvesterEffect.harvestInterval) {
        const harvestsToPerform = Math.floor(
          newDaysSinceLastHarvest / harvesterEffect.harvestInterval,
        );

        if (harvestsToPerform > 0) {
          const adjacentTiles = getAdjacentTiles8(cell.x, cell.y, cropGrid, posToIndex);
          const readyCrops = adjacentTiles.filter((tile) => {
            if (!tile || !tile.crop || !tile.crop.isValid) return false;
            const cropKey = `${tile.x},${tile.y}`;
            if (harvestedThisDay.has(cropKey)) return false;
            const cropData = resolveCrop(tile.crop.cropRef);
            if (!cropData) return false;
            // Include today's growth in the readiness check.
            const growthRate = 1 + (tile.crop.growthBoost || 0);
            return tile.crop.growthDays + growthRate >= cropData.growthDays;
          });

          if (readyCrops.length > 0) {
            const storage = (cell.device.storage || []).map((item) => ({ ...item }));
            const cropsToActuallyHarvest = Math.min(harvestsToPerform, readyCrops.length);

            for (let i = 0; i < cropsToActuallyHarvest; i++) {
              const cropToHarvest = readyCrops[i];
              if (!cropToHarvest?.crop) continue;
              const cropData = resolveCrop(cropToHarvest.crop.cropRef);
              if (!cropData) continue;

              const yieldBoost = cropToHarvest.crop.yieldBoost || 0;
              const totalYield = Math.floor(cropData.yield * (1 + yieldBoost));

              const existingItemIndex = storage.findIndex((item) => item.name === cropData.item);
              if (existingItemIndex !== -1) {
                storage[existingItemIndex].stacks += totalYield;
              } else {
                storage.push({ name: cropData.item, stacks: totalYield });
              }

              const cropKey = `${cropToHarvest.x},${cropToHarvest.y}`;
              cropsToReset.add(cropKey);
              harvestedThisDay.add(cropKey);
            }

            updatedCell = {
              ...updatedCell,
              device: {
                ...cell.device,
                daysSinceLastHarvest: newDaysSinceLastHarvest % harvesterEffect.harvestInterval,
                storage,
              },
            };
          } else {
            updatedCell = {
              ...updatedCell,
              device: { ...cell.device, daysSinceLastHarvest: newDaysSinceLastHarvest },
            };
          }
        } else {
          updatedCell = {
            ...updatedCell,
            device: { ...cell.device, daysSinceLastHarvest: newDaysSinceLastHarvest },
          };
        }
      } else {
        updatedCell = {
          ...updatedCell,
          device: { ...cell.device, daysSinceLastHarvest: newDaysSinceLastHarvest },
        };
      }
    }

    return updatedCell;
  });

  // Second pass: reset harvested crops to zero growth.
  if (cropsToReset.size > 0) {
    nextGrid = nextGrid.map((cell) => {
      if (cropsToReset.has(`${cell.x},${cell.y}`) && cell.crop) {
        return { ...cell, crop: { ...cell.crop, growthDays: 0 } };
      }
      return cell;
    });
  }

  return nextGrid;
};

/**
 * Simulates `days` of herb-field activity over `cropGrid` and returns the
 * resulting grid. Pure: the input grid is not mutated.
 *
 * Days are simulated one at a time so multi-crop, multi-rate harvesting
 * matches running the advance in single-day increments.
 */
export const simulateHerbField = (
  cropGrid: CropGrid,
  days: number,
  countMatureCrop?: (name: string) => void,
): CropGrid => {
  if (days <= 0 || cropGrid.length === 0) {
    return cropGrid;
  }

  // Positions and the item/crop data behind each cell are constant across the
  // whole simulation, so build the index and caches once and reuse them for
  // every day rather than recomputing (and re-cloning items) each day.
  const posToIndex = new Map<string, number>();
  for (let i = 0; i < cropGrid.length; i++) {
    const key = `${cropGrid[i].x},${cropGrid[i].y}`;
    if (!posToIndex.has(key)) {
      posToIndex.set(key, i);
    }
  }

  const deviceCache = new Map<string, DeviceItem | null>();
  const resolveDevice = (itemDesc: { name: string }): DeviceItem | null => {
    const cached = deviceCache.get(itemDesc.name);
    if (cached !== undefined) {
      return cached;
    }
    const resolved = getDeviceItem(itemDesc);
    deviceCache.set(itemDesc.name, resolved);
    return resolved;
  };

  const cropCache = new Map<string, Crop | undefined>();
  const resolveCrop = (cropRef: CropReference): Crop | undefined => {
    const key = `${cropRef.realm}:${cropRef.itemName}`;
    if (cropCache.has(key)) {
      return cropCache.get(key);
    }
    const resolved = getCropByRef(cropRef);
    cropCache.set(key, resolved);
    return resolved;
  };

  const maturityDays = countMatureCrop
    ? cropGrid.map((cell) =>
        cell.crop?.isValid ? resolveCrop(cell.crop.cropRef)?.growthDays : undefined,
      )
    : undefined;
  const ctx: SimContext = { posToIndex, resolveDevice, resolveCrop, countMatureCrop, maturityDays };

  let grid: CropGrid = cropGrid;
  for (let d = 0; d < days; d++) {
    grid = simulateOneDay(grid, ctx);
  }
  return grid;
};
