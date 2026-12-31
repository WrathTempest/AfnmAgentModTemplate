import { sectCraftingFlame } from '../data/items/flames/sectCraftingFlame';
import { bifangFlame } from '../data/items/flames/bifangFlame';
import { itemMap } from '../data/items/items';
import { getEquippedFlames } from './equippedFlames';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';

import { rootReducer } from '../store';
import { addItem } from '../store/slices/inventorySlice';
import { updatePlayer } from '../store/slices/playerSlice';
import { stellarFlame } from '../data/items/flames/stellarFlame';
import { purityFlameV, purityFlameVI } from '../data/items/flames/purityFlame';
import { equipCauldron, equipFlame } from './equipUtils';
import { initCrafting } from '../store/slices/crafting/craftingSlice';
import type { RecipeItem } from '../types/item';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { getMaxQualityBoost, getMaxQualityTier } from './craftingUtils';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const flame = {
  name: 'Purifying Flame (VI)',
  enchantment: undefined,
  harmonyAugment: undefined,
  stacks: 1,
  hiddenPotential: undefined,
};

const recipe: RecipeItem = {
  kind: 'recipe',
  name: 'Test Recipe',
  description: '',
  icon: '',
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: {
    kind: 'material',
    name: 'Test Material',
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  perfectItem: {
    kind: 'material',
    name: 'Test Material',
    description: '',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
  },
  realmProgress: 'Early',
  difficulty: 'easy',
  ingredients: [],
};

describe('equipped Purifying Flame lifts max quality tier (issue #10420)', () => {
  const createEntity = (includeEquipmentBuffsForPreview = false) => {
    const store = buildStore();
    const state = store.getState();
    const entity = createPlayerCraftingEntity(
      { ...state.player.player, flame },
      state.breakthrough,
      state.characters,
      { includeEquipmentBuffsForPreview },
      state.gameData.flags,
    );
    return { store, entity, state };
  };

  const initEntity = () => {
    const { store, entity, state } = createEntity();
    store.dispatch(initCrafting({ player: entity, recipe, gameFlags: state.gameData.flags }));
    return store.getState().crafting.player!;
  };

  it.each(['legacy Purity first', 'ordinary flame first'])(
    'equips both flames with %s',
    (order) => {
      const store = buildStore();
      const player = () => store.getState().player.player;
      const legacy = order === 'legacy Purity first';
      const first = legacy ? purityFlameV : stellarFlame;
      const second = legacy ? stellarFlame : purityFlameV;
      store.dispatch(
        updatePlayer({ ...player(), flame: { name: first.name, hiddenPotential: 2 } }),
      );
      store.dispatch(addItem({ name: second.name, stacks: 1 }));
      equipFlame(second, player(), store.dispatch);
      expect(getEquippedFlames(player()).map((item) => item.name)).toEqual([
        first.name,
        second.name,
      ]);
      expect(player().flame?.hiddenPotential).toBe(2);

      store.dispatch(addItem({ name: purityFlameVI.name, stacks: 1 }));
      equipFlame(purityFlameVI, player(), store.dispatch);
      const state = store.getState();
      const entity = createPlayerCraftingEntity(player(), state.breakthrough, state.characters);
      expect(entity.equipment.map((item) => item.name).sort()).toEqual(
        [purityFlameVI.name, stellarFlame.name].sort(),
      );
      expect(entity.stats.extraFlameSlots).toBe(1);
      store.dispatch(initCrafting({ player: entity, recipe, gameFlags: state.gameData.flags }));
      const craftingPlayer = store.getState().crafting.player!;
      expect(getMaxQualityBoost(craftingPlayer)).toBe(3);
      expect(craftingPlayer.buffs.some((buff) => buff.name === stellarFlame.name)).toBe(true);

      equipFlame(undefined, player(), store.dispatch, false, undefined, undefined, legacy ? 0 : 1);
      expect(player().extraFlames).toEqual([]);
      expect(player().flame?.name).toBe(stellarFlame.name);
      for (const purity of [purityFlameV, purityFlameVI]) {
        expect(
          store.getState().inventory.items.find((item) => item.name === purity.name)?.stacks,
        ).toBe(1);
      }
    },
  );

  it('preserves the legacy support flame and its variant when switching the main flame', () => {
    const store = buildStore();
    const legacy = { name: purityFlameVI.name, hiddenPotential: 4 };
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        flame: { name: stellarFlame.name },
        supportFlame: legacy,
      }),
    );
    store.dispatch(addItem({ name: bifangFlame.name, stacks: 1 }));
    equipFlame(bifangFlame, store.getState().player.player, store.dispatch);
    expect(store.getState().player.player.extraFlames).toEqual([legacy]);
    expect(store.getState().player.player.flame?.name).toBe(bifangFlame.name);
  });

  it('equips three ordinary flames with +2 slots from a cauldron and returns the overflow when removed', () => {
    const store = buildStore();
    const player = () => store.getState().player.player;
    const cauldron = Object.values(itemMap).find((item) => item.kind === 'cauldron');
    if (!cauldron) throw new Error('Missing cauldron fixture');
    const source = { ...cauldron, name: 'Test extra flame slots', stats: { extraFlameSlots: 2 } };
    itemMap[source.name] = source;
    try {
      store.dispatch(addItem({ name: source.name, stacks: 1 }));
      equipCauldron(source, player(), store.dispatch);
      const flames = [stellarFlame, bifangFlame, sectCraftingFlame];
      for (const flame of flames) {
        store.dispatch(addItem({ name: flame.name, stacks: 1 }));
        equipFlame(flame, player(), store.dispatch);
      }
      expect(getEquippedFlames(player()).map((item) => item.name)).toEqual(
        flames.map((item) => item.name),
      );
      equipCauldron(undefined, player(), store.dispatch);
      expect(getEquippedFlames(player()).map((item) => item.name)).toEqual([stellarFlame.name]);
      for (const item of [bifangFlame, sectCraftingFlame, source]) {
        expect(
          store.getState().inventory.items.find((entry) => entry.name === item.name)?.stacks,
        ).toBe(1);
      }
    } finally {
      delete itemMap[source.name];
    }
  });

  it('keeps the Purifying Flame in the out-of-crafting preview', () => {
    expect(getMaxQualityBoost(createEntity(true).entity)).toBe(3);
  });

  it('applies the lifeFlourishing purity buff during crafting initialization', () => {
    expect(getMaxQualityBoost(initEntity())).toBe(3);
  });

  it('getMaxQualityTier returns 15 for a lifeFlourishing sublime craft with an equipped Purifying Flame (VI)', () => {
    const entity = initEntity();
    expect(
      getMaxQualityTier(
        { realm: 'lifeFlourishing', sublimeItem: {} as never },
        'lifeFlourishing',
        getMaxQualityBoost(entity),
      ),
    ).toBe(15);
  });
});
