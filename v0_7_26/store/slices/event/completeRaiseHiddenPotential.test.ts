import { describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../..';
import {
  initEvent,
  advanceEvent,
  completeRaiseHiddenPotential,
} from './eventSlice';
import { updatePlayer } from '../playerSlice';
import { updateInventory } from '../inventorySlice';
import { setFlags } from '../gameDataSlice';
import type { EventStep, RaiseHiddenPotentialStep } from '../../../types/event';
import type { PlayerEntity } from '../../../types/entity';
import type { Item, ItemDesc } from '../../../types/item';
import type { RecipeHarmonyType } from '../../../types/crafting';

/**
 * Regression tests for the "Imbue Potential resets quality tier to zero" bug
 * (issue #7605).
 *
 * `completeRaiseHiddenPotential` constructed the upgraded ItemDesc without
 * copying `harmonyAugment`, so applying a +1 hidden potential to an equipped
 * sublime item would strip its quality tier (gold stars) down to zero. The
 * subsequent reforge then consumed the lone potential star to "reforge" an
 * item with no quality, leaving the player with a junk piece.
 *
 * Expected behaviour: hidden potential increments, quality tier preserved.
 */

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

// Mirror the slice's initial state for fields doSingleAdvance touches via
// getFlags → getCharisma / createPlayerCombatEntity. Anything outside this
// surface is left undefined; the test only cares about clothing and inventory.
const BASE_SOCIAL_STATS = {
  charisma: 1,
  lifespan: 90,
  age: 18,
  battlesense: 0,
  craftskill: 0,
  artefactslots: 1,
  talismanslots: 1,
  condenseEfficiency: 0,
  pillsPerRound: 1,
  pillReplication: 0,
};

const BASE_PHYSICAL_STATS = {
  flesh: 1,
  digestion: 1,
  muscles: 1,
  dantian: 1,
  meridians: 1,
  eyes: 1,
};

const BASE_AFFINITIES = {
  weapon: 0,
  blood: 0,
  celestial: 0,
  cloud: 0,
  blossom: 0,
  none: 0,
  fist: 0,
};

const makePlayer = (clothing: ItemDesc | undefined): PlayerEntity =>
  ({
    imageIndex: 0,
    destiny: [],
    realm: 'mundane',
    realmProgress: 'Early',
    qi: 500,
    hp: 5000,
    sex: 'male',
    forename: 'Test',
    surname: 'Player',
    physicalStats: { ...BASE_PHYSICAL_STATS },
    socialStats: { ...BASE_SOCIAL_STATS },
    affinities: { ...BASE_AFFINITIES },
    reputation: {},
    stances: [],
    clothing,
    talismans: [undefined, undefined, undefined, undefined, undefined, undefined, undefined],
    artefacts: [undefined, undefined],
    cauldron: undefined,
    flame: undefined,
    craftingLoadout: [],
    craftingTechniques: [{ technique: 'Wait' }],
    mount: undefined,
    knownTechniques: [],
    background: [],
  } as unknown as PlayerEntity);

// A representative sublime-crafted clothing item: high quality tier (gold
// stars) and no hidden potential yet. Matches the in-game report.
const sublimeEclipsebloom: ItemDesc = {
  name: 'Eclipsebloom Mantle S',
  harmonyAugment: { type: 'enhancingEcho', quality: 12 },
};

const makeRaisePotentialStep = (): RaiseHiddenPotentialStep => ({
  kind: 'raiseHiddenPotential',
  description: 'Pick a piece of equipment.',
  maxStars: 24,
  costItem: { name: 'Heart Fiber', amount: 1 },
  success: [],
  cancel: [],
});

// Mount the event and advance until we land on the raiseHiddenPotential step.
// With a single-step event, advanceEvent is the call that lands us on it:
// processAdvance reads the step at the current index (post-increment) and
// stops on interactive kinds like raiseHiddenPotential.
const mount = (store: Store, player: PlayerEntity, steps: EventStep[]) => {
  store.dispatch(setFlags({}));
  store.dispatch(updatePlayer(player));
  store.dispatch(
    initEvent({
      player,
      gameEvent: { location: 'Test Grounds', steps },
    }),
  );
  store.dispatch(advanceEvent());
};

let store: Store;
beforeEach(() => {
  store = makeStore();
});

describe('completeRaiseHiddenPotential', () => {
  it('preserves the harmonyAugment (quality tier) of an equipped item', () => {
    // Seed Heart Fibers in inventory so the cost guard passes; the bug is
    // about what happens AFTER the guard accepts the imbue, not the cancel
    // branch.
    store.dispatch(
      updateInventory({
        items: [{ name: 'Heart Fiber', stacks: 5 }],
        storage: [],
        recipes: [],
        money: 0,
        favour: 0,
      }),
    );

    mount(store, makePlayer(sublimeEclipsebloom), [makeRaisePotentialStep()]);

    // Sanity check: the equipped clothing matches what we equipped.
    expect(store.getState().player.player.clothing?.harmonyAugment).toEqual({
      type: 'enhancingEcho',
      quality: 12,
    });

    const equippedItem: Item = {
      ...sublimeEclipsebloom,
      stacks: 1,
      enchantment: undefined,
      icon: 'placeholder',
      description: '',
      kind: 'clothing',
      rarity: 'resplendent',
      realm: 'lifeFlourishing',
    } as unknown as Item;

    store.dispatch(completeRaiseHiddenPotential(equippedItem));

    const clothing = store.getState().player.player.clothing;
    expect(clothing).toBeDefined();
    // Regression guard for issue #7605: the harmony augment must NOT be lost.
    expect(clothing!.harmonyAugment).toEqual({ type: 'enhancingEcho', quality: 12 });
    expect(clothing!.hiddenPotential).toBe(1);
  });

  it('preserves the harmonyAugment of an inventory item too', () => {
    const invItem = {
      name: 'Eclipsebloom Mantle S',
      stacks: 1,
      harmonyAugment: { type: 'enhancingEcho' as RecipeHarmonyType, quality: 8 },
    };

    store.dispatch(
      updateInventory({
        items: [invItem, { name: 'Heart Fiber', stacks: 5 }],
        storage: [],
        recipes: [],
        money: 0,
        favour: 0,
      }),
    );

    mount(store, makePlayer(undefined), [makeRaisePotentialStep()]);

    const equippedItem: Item = {
      ...invItem,
      enchantment: undefined,
      icon: 'placeholder',
      description: '',
      kind: 'clothing',
      rarity: 'resplendent',
      realm: 'lifeFlourishing',
    } as unknown as Item;

    store.dispatch(completeRaiseHiddenPotential(equippedItem));

    const items = store.getState().inventory.items;
    const updated = items.find((i) => i.name === 'Eclipsebloom Mantle S');
    expect(updated).toBeDefined();
    expect(updated!.harmonyAugment).toEqual({ type: 'enhancingEcho', quality: 8 });
    expect(updated!.hiddenPotential).toBe(1);
  });
});