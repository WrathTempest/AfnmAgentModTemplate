import { z } from 'zod';
import type { ItemDesc, PillarShardItem, PositionAndRotation } from '../types';
import { itemMap } from '../data/items/items';
import { simulateGrid } from '../screens/pillarGrid/simulateGrid';
import { defineGameFlow } from './gameFlows';

type Placement = { shard: string; pos: PositionAndRotation; variantIndex?: number };
const coordinate = z.number().int().min(-100).max(100);
export function pillarLayoutFlow(config: {
  grid: string[];
  shards: Placement[];
  tilePool: number;
  inventory: ItemDesc[];
  delve?: { fixedEntries: { shard: PillarShardItem; pos: PositionAndRotation }[] };
  commit: (grid: string[], shards: Placement[]) => void;
}) {
  const owned = new Map<string, number>();
  for (const item of config.inventory)
    owned.set(item.name, (owned.get(item.name) ?? 0) + (item.stacks ?? 0));
  for (const shard of config.shards) owned.set(shard.shard, (owned.get(shard.shard) ?? 0) + 1);
  const choices = [...owned].flatMap(([name, quantity]) => {
    const item = itemMap[name];
    return item?.kind === 'pillar_shard' &&
      (config.delve ? !!(item.inputs || item.portal) : item.realm === 'pillarCreation')
      ? [{ item, quantity }]
      : [];
  });
  return defineGameFlow(
    z
      .object({
        cells: z
          .array(z.object({ x: coordinate, y: coordinate }).strict())
          .min(1)
          .max(500)
          .optional(),
        shards: z
          .array(
            z
              .object({
                name: z.string(),
                x: coordinate,
                y: coordinate,
                rotation: z.number().int().min(0).max(3),
                variant: z.number().int().nonnegative().default(0),
              })
              .strict(),
          )
          .max(500),
      })
      .strict(),
    {
      name: config.delve ? 'configure_delve_layout' : 'configure_pillar_layout',
      description:
        'Set all shards, rotations and variants together. Optionally rearrange the available tiles. Reuses owned and currently placed shards. Validates the complete layout before returning or consuming shards. Dry runs report beam activation.',
      priority: 0,
      state: {
        tilePool: config.tilePool,
        currentShards: config.shards,
        tilesEditable: !config.delve,
      },
      options: [
        ...config.grid.map((id) => ({
          id,
          kind: 'cell',
          placed: config.shards.find((entry) => `${entry.pos.x}-${entry.pos.y}` === id),
          locked:
            config.delve?.fixedEntries.some((entry) => `${entry.pos.x}-${entry.pos.y}` === id) ??
            false,
        })),
        ...(config.delve?.fixedEntries.map(({ shard, pos }) => ({
          id: `${pos.x}-${pos.y}`,
          kind: 'fixedNode',
          inputs: shard.inputs,
          output: shard.output,
          rotation: pos.rotation,
        })) ?? []),
        ...choices.map(({ item, quantity }) => ({
          id: item.name,
          kind: 'shard',
          quantity,
          ...(config.delve ? {} : { maxInstances: item.maxInstances }),
          inputs: item.inputs,
          output: item.output,
          stability: item.stability,
          variants: item.variants?.length ?? 1,
        })),
      ],
      optionDetails: (option) => ({
        variants: choices.find(({ item }) => item.name === option.id)?.item.variants,
      }),
      plan: (input) => {
        if (config.delve && input.cells) throw new Error('Delve tiles are fixed. Omit cells.');
        const grid = input.cells?.map(({ x, y }) => `${x}-${y}`) ?? config.grid;
        const cells = new Set(grid);
        if (cells.size !== grid.length || grid.length > config.grid.length + config.tilePool)
          throw new Error('Duplicate cells or insufficient tiles.');
        // Tiles can be broken and rebuilt, but construction must grow from an adjacent tile.
        if (input.cells?.length) {
          const remaining = new Map(input.cells.map((cell) => [`${cell.x}-${cell.y}`, cell]));
          const pending = [input.cells[0]];
          while (pending.length) {
            const cell = pending.pop();
            if (!cell || !remaining.delete(`${cell.x}-${cell.y}`)) continue;
            for (const [x, y] of [
              [cell.x - 1, cell.y],
              [cell.x + 1, cell.y],
              [cell.x, cell.y - 1],
              [cell.x, cell.y + 1],
            ]) {
              const adjacent = remaining.get(`${x}-${y}`);
              if (adjacent) pending.push(adjacent);
            }
          }
          if (remaining.size) throw new Error('New tile layout must be connected.');
        }
        const used = new Map<string, number>();
        const positions = new Set<string>();
        for (const entry of config.delve?.fixedEntries ?? [])
          positions.add(`${entry.pos.x}-${entry.pos.y}`);
        const entries: {
          shard: PillarShardItem;
          pos: PositionAndRotation;
          variantIndex: number;
        }[] = [];
        for (const placement of input.shards) {
          const choice = choices.find(({ item }) => item.name === placement.name);
          const count = (used.get(placement.name) ?? 0) + 1;
          if (
            !choice ||
            count > choice.quantity ||
            (!config.delve && count > (choice.item.maxInstances ?? Infinity))
          )
            throw new Error('Shard unavailable or instance limit exceeded.');
          if (placement.variant >= Math.max(1, choice.item.variants?.length ?? 0))
            throw new Error('Unknown shard variant.');
          const key = `${placement.x}-${placement.y}`;
          if (!cells.has(key) || positions.has(key))
            throw new Error('Shard lies outside the grid or overlaps another shard.');
          positions.add(key);
          used.set(placement.name, count);
          entries.push({
            shard: choice.item,
            pos: { x: placement.x, y: placement.y, rotation: placement.rotation },
            variantIndex: placement.variant,
          });
        }
        const shards = entries.map(({ shard, pos, variantIndex }) => ({
          shard: shard.name,
          pos,
          variantIndex,
        }));
        const simulation = simulateGrid(grid, [...(config.delve?.fixedEntries ?? []), ...entries]);
        return {
          summary: {
            tiles: grid.length,
            shards: shards.length,
            remainingTiles: config.grid.length + config.tilePool - grid.length,
            activatedShards: simulation.activatedShards,
          },
          commit: () => config.commit(grid, shards),
        };
      },
    },
  );
}
