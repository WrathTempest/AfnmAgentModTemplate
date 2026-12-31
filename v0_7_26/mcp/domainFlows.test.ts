import { equipmentFlow } from './equipmentFlow';
import { rootReducer } from '../store';
import { getItemKey } from '../util/itemMatching';
import { describe, expect, it, vi } from 'vitest';
import { pillarLayoutFlow } from './pillarLayoutFlow';
import { houseConstructionFlow } from './houseConstructionFlow';
import { figmentFlow } from './figmentFlow';
import { itemMap } from '../data/items/items';
import { essences } from '../data/life/essence/essences';
import { lifeformMap } from '../data/life/forms/forms';

describe('complete domain decisions', () => {
  it('validates tile budgets, connectivity, shard ownership and overlap before committing', () => {
    const shard = Object.values(itemMap).find(
      (item) => item.kind === 'pillar_shard' && item.realm === 'pillarCreation',
    );
    if (!shard) throw new Error('Missing pillar fixture');
    const commit = vi.fn();
    const flow = pillarLayoutFlow({
      grid: ['0-0', '1-0'],
      tilePool: 0,
      shards: [],
      inventory: [{ name: shard.name, stacks: 1 }],
      commit,
    });
    const placement = { name: shard.name, x: 0, y: 0, rotation: 0 };
    expect(() => flow.plan({ shards: [placement, placement] })).toThrow();
    expect(() => flow.plan({ shards: [{ ...placement, x: 9 }] })).toThrow('outside');
    expect(() =>
      flow.plan({
        cells: [
          { x: 0, y: 0 },
          { x: 2, y: 0 },
        ],
        shards: [],
      }),
    ).toThrow('connected');
    expect(() =>
      flow.plan({
        cells: [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 2, y: 0 },
        ],
        shards: [],
      }),
    ).toThrow('tiles');
    const plan = flow.plan({ shards: [placement] });
    expect(commit).not.toHaveBeenCalled();
    plan.commit();
    expect(commit).toHaveBeenCalledOnce();
  });

  it('protects fixed delve cells and rejects tile edits', () => {
    const shard = Object.values(itemMap).find(
      (item) => item.kind === 'pillar_shard' && !!item.inputs,
    );
    if (!shard || shard.kind !== 'pillar_shard') throw new Error('Missing delve fixture');
    const commit = vi.fn();
    const flow = pillarLayoutFlow({
      grid: ['0-0'],
      tilePool: 0,
      shards: [],
      inventory: [{ name: shard.name, stacks: 1 }],
      delve: { fixedEntries: [{ shard, pos: { x: 0, y: 0, rotation: 0 } }] },
      commit,
    });
    expect(() => flow.plan({ cells: [{ x: 0, y: 0 }], shards: [] })).toThrow('fixed');
    expect(() => flow.plan({ shards: [{ name: shard.name, x: 0, y: 0, rotation: 0 }] })).toThrow(
      'overlaps',
    );
    expect(commit).not.toHaveBeenCalled();
  });

  it('allows owned delve shards beyond their pillar maxInstances limit', () => {
    const shard = Object.values(itemMap).find(
      (item) =>
        item.kind === 'pillar_shard' &&
        item.realm === 'pillarCreation' &&
        !!(item.inputs || item.portal) &&
        item.maxInstances !== undefined,
    );
    if (!shard || shard.kind !== 'pillar_shard' || shard.maxInstances === undefined)
      throw new Error('Missing capped delve shard fixture');

    const quantity = shard.maxInstances + 1;
    const placements = Array.from({ length: quantity }, (_, x) => ({
      name: shard.name,
      x,
      y: 0,
      rotation: 0,
    }));
    const commit = vi.fn();
    const flow = pillarLayoutFlow({
      grid: [...placements.map(({ x }) => `${x}-0`), `${quantity}-0`],
      tilePool: 0,
      shards: [],
      inventory: [{ name: shard.name, stacks: quantity }],
      delve: { fixedEntries: [] },
      commit,
    });

    const option = flow.options.find(({ id }) => id === shard.name);
    expect(option).toHaveProperty('quantity', quantity);
    expect(option).not.toHaveProperty('maxInstances');
    expect(flow.plan({ shards: placements }).summary.shards).toBe(quantity);
    expect(() =>
      flow.plan({
        shards: [...placements, { name: shard.name, x: quantity, y: 0, rotation: 0 }],
      }),
    ).toThrow('instance limit');
    expect(commit).not.toHaveBeenCalled();

    const pillarFlow = pillarLayoutFlow({
      grid: placements.map(({ x }) => `${x}-0`),
      tilePool: 0,
      shards: [],
      inventory: [{ name: shard.name, stacks: quantity }],
      commit,
    });
    expect(pillarFlow.options.find(({ id }) => id === shard.name)).toHaveProperty(
      'maxInstances',
      shard.maxInstances,
    );
    expect(() => pillarFlow.plan({ shards: placements })).toThrow('instance limit');
  });

  it('validates every room before consuming any blueprint', () => {
    const blueprint = Object.values(itemMap).find((item) => item.kind === 'blueprint');
    if (!blueprint || blueprint.kind !== 'blueprint') throw new Error('Missing blueprint fixture');
    const commit = vi.fn();
    const flow = houseConstructionFlow({
      roomCount: 2,
      rooms: [],
      blueprints: [{ ...blueprint, stacks: 2 }],
      commit,
    });
    expect(() =>
      flow.plan({
        builds: [
          { slot: 0, blueprint: blueprint.name },
          { slot: 1, blueprint: 'missing' },
        ],
      }),
    ).toThrow('unavailable');
    expect(() =>
      flow.plan({
        builds: [
          { slot: 0, blueprint: blueprint.name },
          { slot: 1, blueprint: blueprint.name },
        ],
      }),
    ).toThrow('already exists');
    expect(commit).not.toHaveBeenCalled();
    flow.plan({ builds: [{ slot: 0, blueprint: blueprint.name }] }).commit();
    expect(commit).toHaveBeenCalledOnce();
  });

  it('supports the fourth essence tier and rejects locked or overspent allocations', () => {
    const terminals = Object.keys(lifeformMap).slice(0, 2);
    const names = essences.slice(0, 3).map((essence) => essence.name);
    const commit = vi.fn();
    const flow = figmentFlow({
      figments: [{ id: 'f', primarySpecies: terminals[0], stances: [] }],
      terminals,
      unlockedTiers: Object.fromEntries(names.map((name) => [name, 4])),
      commit,
    });
    const base = { figment: 'f', name: 'Test', primary: terminals[0], secondary: terminals[1] };
    expect(() =>
      flow.plan({ ...base, essences: names.map((name) => ({ name, tier: 4 })) }),
    ).toThrow('nine');
    expect(() => flow.plan({ ...base, essences: [{ name: 'locked', tier: 1 }] })).toThrow('locked');
    const plan = flow.plan({ ...base, essences: [{ name: names[0], tier: 4 }] });
    expect(commit).not.toHaveBeenCalled();
    plan.commit();
    expect(commit).toHaveBeenCalledOnce();
  });
});

it('validates a guidance equipment plan before calling its editor and excludes crafting gear', () => {
  const state = rootReducer(undefined, { type: 'test' });
  const clothing = Object.values(itemMap).find((item) => item.kind === 'clothing');
  const cauldron = Object.values(itemMap).find((item) => item.kind === 'cauldron');
  if (!clothing || !cauldron) throw new Error('Missing equipment fixtures');
  const commit = vi.fn();
  const flow = equipmentFlow({
    player: state.player.player,
    inventory: [
      { name: clothing.name, stacks: 1 },
      { name: cauldron.name, stacks: 1 },
    ],
    reusablePool: true,
    combatOnly: true,
    commit,
  });
  const input = {
    name: 'Guidance',
    clothing: getItemKey({ name: clothing.name }),
    cauldron: null,
    flame: null,
    mount: null,
    talismans: [],
    artefacts: [],
  };
  expect(flow.options.some((option) => option.id === getItemKey({ name: cauldron.name }))).toBe(
    false,
  );
  expect(() => flow.plan({ ...input, cauldron: getItemKey({ name: cauldron.name }) })).toThrow(
    'combat',
  );
  expect(() => flow.plan({ ...input, clothing: 'unknown' })).toThrow('Unavailable');
  const plan = flow.plan(input);
  expect(commit).not.toHaveBeenCalled();
  plan.commit();
  expect(commit).toHaveBeenCalledOnce();
  const combatSlots = { clothing: input.clothing, mount: null, talismans: [], artefacts: [] };
  expect(flow.plan(combatSlots).summary).toMatchObject({ clothing: input.clothing });
  expect(flow.inputSchema.required).not.toContain('name');
  expect(() => flow.plan({ ...combatSlots, artefacts: [null, 'later'] })).toThrow('empty slot');
  expect(state.inventory.items.some((item) => item.name === clothing.name)).toBe(false);
});
