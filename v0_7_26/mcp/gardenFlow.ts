import { z } from 'zod';
import type { LocationHerbFieldState, CropReference } from '../types/reduxState';
import type { ItemDesc } from '../types/item';
import { defineGameFlow } from './gameFlows';
import { getItemKey } from '../util/itemMatching';

export function gardenFlow(config: {
  location: string;
  grid: NonNullable<LocationHerbFieldState['cropGrid']>;
  crops: { id: string; reference: CropReference; growthDays: number; yield: number }[];
  devices: ItemDesc[];
  busy: boolean;
  commit: (
    grid: NonNullable<LocationHerbFieldState['cropGrid']>,
    returned: ItemDesc[],
    consumed: ItemDesc[],
  ) => void;
}) {
  return defineGameFlow(
    z
      .object({
        placements: z
          .array(
            z
              .object({
                x: z.number().int(),
                y: z.number().int(),
                kind: z.enum(['crop', 'device', 'clear']),
                id: z.string().optional(),
              })
              .strict(),
          )
          .min(1)
          .max(200),
        replaceExisting: z.boolean().default(false),
      })
      .strict(),
    {
      name: 'plant_garden',
      description:
        'Plant crops, install devices or clear multiple garden cells in one validated plan. Query crop, device or tile to inspect options. Coordinates must be unlocked and unique. Replacing crops loses their growth, so set replaceExisting explicitly. Harvest stored device contents before removing devices.',
      priority: 1,
      state: { location: config.location, busy: config.busy },
      options: [
        ...config.crops.map((crop) => ({ kind: 'crop', ...crop })),
        ...config.devices.map((item) => ({
          kind: 'device',
          id: getItemKey(item),
          name: item.name,
          quantity: item.stacks ?? 1,
        })),
        ...config.grid.map((tile) => ({ kind: 'tile', ...tile })),
      ],
      plan: ({ placements, replaceExisting }) => {
        if (config.busy) throw new Error('Finish the current garden interaction first.');
        const grid = config.grid.map((tile) => ({ ...tile }));
        const returned: ItemDesc[] = [];
        const consumed: ItemDesc[] = [];
        const seen = new Set<string>();
        for (const placement of placements) {
          const key = `${placement.x},${placement.y}`;
          if (seen.has(key)) throw new Error(`Duplicate cell: ${key}`);
          seen.add(key);
          const tile = grid.find((entry) => entry.x === placement.x && entry.y === placement.y);
          if (!tile) throw new Error(`Locked cell: ${key}`);
          if ((tile.crop || tile.device) && !replaceExisting)
            throw new Error(`Cell ${key} is occupied. Set replaceExisting to replace it.`);
          if (tile.device?.storage?.some((item) => item.stacks > 0))
            throw new Error(`Harvest device at ${key} first.`);
          if (tile.device) returned.push({ ...tile.device.item, stacks: 1 });
          tile.crop = undefined;
          tile.device = undefined;
          if (placement.kind === 'crop') {
            const crop = config.crops.find((entry) => entry.id === placement.id);
            if (!crop) throw new Error(`Unavailable crop: ${placement.id}`);
            tile.crop = { cropRef: crop.reference, growthDays: 0, infusionCount: 0, isValid: true };
          } else if (placement.kind === 'device') {
            const device = config.devices.find((entry) => getItemKey(entry) === placement.id);
            if (!device) throw new Error(`Unavailable device: ${placement.id}`);
            consumed.push({ ...device, stacks: 1 });
            tile.device = { item: { ...device, stacks: 1 }, daysSinceLastHarvest: 0, storage: [] };
          } else if (placement.id) throw new Error('Clear does not accept an item ID.');
        }
        for (const device of config.devices) {
          const key = getItemKey(device);
          const count = consumed.filter((entry) => getItemKey(entry) === key).length;
          if (count > (device.stacks ?? 1)) throw new Error(`Insufficient devices: ${device.name}`);
        }
        return {
          summary: {
            placements,
            returnedDevices: returned.map((item) => item.name),
            consumedDevices: consumed.map((item) => item.name),
          },
          commit: () => config.commit(grid, returned, consumed),
        };
      },
    },
  );
}
