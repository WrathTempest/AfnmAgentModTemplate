import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import { updatePlayer } from '../store/slices/playerSlice';
import { addItem, setFavoriteItems } from '../store/slices/inventorySlice';
import { cauldrons } from '../data/items/cauldron/cauldrons';
import { flames } from '../data/items/flames/flames';
import { recordCraftingActionUsed } from '../store/slices/monthSlice';
import { createPlayerCraftingEntity } from './createPlayerCraftingEntity';
import { attunementGem, craftingAttunementGem } from '../data/items/attunementGems';
import { crossedChambersRobes } from '../data/items/clothing/crossedChambersRobe';
import { changeAttunementGem } from './changeAttunementGem';
import {
  canSocketAttunementGem,
  hasApplicableAttunementGem,
  materializeAttunementGemDrops,
  rollAttunementGemDrop,
} from './attunementGems';
import { getFullItem } from './getFullItem';
import { getItemKey } from './itemMatching';
import { getAttunementMastery } from './attunements';
import { techniqueMap } from '../data/techniques/techniques';
import { realms } from '../types/realm';
import type { EquipmentAttunement, ItemDesc } from '../types/item';
import type { InventoryItemState } from '../types/reduxState';

const makeStore = () => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      realm: 'mundane',
      knownTechniques: [{ name: 'Advancing Fist' }],
    }),
  );
  return store;
};

describe('attunement gems', () => {
  it('weights crafting gems by crafting actions used and restricts each gem to its equipment', () => {
    const store = makeStore();
    store.dispatch(recordCraftingActionUsed('Energised Fusion'));
    const gem = getFullItem(
      rollAttunementGemDrop<ItemDesc>(
        {
          name: craftingAttunementGem.name,
          dropAttunements: { realm: 'coreFormation', count: 1 },
        },
        store.getState().gameData,
        () => 0.5,
      ),
    );
    expect(gem.attunements).toEqual([
      { technique: 'Energised Fusion', mastery: 'completion', crafting: true },
    ]);
    const combatGem = getFullItem({
      name: attunementGem.name,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    });
    expect(gem.icon).not.toEqual(combatGem.icon);
    for (const gear of [cauldrons[0], flames[0]]) {
      expect(canSocketAttunementGem(gear, gem)).toBe(true);
      expect(canSocketAttunementGem(gear, combatGem)).toBe(false);
    }
    expect(canSocketAttunementGem(crossedChambersRobes[0], gem)).toBe(false);

    const player = {
      ...store.getState().player.player,
      craftingTechniques: [{ technique: 'Energised Fusion' }],
      craftingLoadout: ['Energised Fusion'],
      clothing: { name: crossedChambersRobes[0].name, attunements: gem.attunements },
    };
    const completion = (equipped: typeof player) =>
      createPlayerCraftingEntity(equipped, { previous: {} }).techniques[0].effects.find(
        (effect) => effect.kind === 'completion',
      )?.amount.value;
    expect(completion(player)).toBe(1.8);
    expect(
      completion({
        ...player,
        cauldron: { name: cauldrons[0].name, attunements: gem.attunements },
      }),
    ).toBeCloseTo(1.8 * 1.25);
  });

  it('requires only socketable equipment and an attuned gem', () => {
    const equipment = getFullItem({ name: crossedChambersRobes[0].name });
    const gem = getFullItem({
      name: attunementGem.name,
      stacks: 1,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    });

    expect(
      canSocketAttunementGem(equipment, {
        ...attunementGem,
        attunements: gem.attunements,
        realm: 'soulAscension',
      }),
    ).toBe(true);
    expect(canSocketAttunementGem(equipment, { ...gem, attunements: undefined })).toBe(false);
    expect(canSocketAttunementGem(getFullItem({ name: attunementGem.name }), gem)).toBe(false);
  });

  it('shows equipment access only when an attuned gem is in inventory with positive stacks', () => {
    const equipment = getFullItem({ name: crossedChambersRobes[0].name });
    const gem = {
      name: attunementGem.name,
      stacks: 1,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    };
    expect(hasApplicableAttunementGem(equipment, [])).toBe(false);
    expect(hasApplicableAttunementGem(equipment, [equipment])).toBe(false);
    expect(hasApplicableAttunementGem(equipment, [{ ...gem, stacks: 0 }])).toBe(false);
    expect(hasApplicableAttunementGem(equipment, [{ ...gem, attunements: [] }])).toBe(false);
    expect(hasApplicableAttunementGem(equipment, [gem])).toBe(true);
  });

  it('keeps a vessel empty without instructions from its drop source', () => {
    const vessel = { name: attunementGem.name, stacks: 2 };
    expect(rollAttunementGemDrop(vessel)).toBe(vessel);
    const store = makeStore();
    store.dispatch(addItem(vessel));
    expect(store.getState().inventory.items[0].attunements).toBeUndefined();
    expect(store.getState().inventory.items[0].stacks).toBe(2);
  });

  it('rolls each vessel separately using source instructions and consumes those instructions', () => {
    const drops = materializeAttunementGemDrops<ItemDesc & { stacks: number }>(
      {
        name: attunementGem.name,
        stacks: 2,
        dropAttunements: { school: 'fist', realm: 'coreFormation', count: 1 },
      },
      undefined,
      () => 0,
    );
    expect(drops).toHaveLength(2);
    for (const drop of drops) {
      expect(drop.stacks).toBe(1);
      expect(drop.attunements).toHaveLength(1);
      expect(drop.dropAttunements).toBeUndefined();
      const realm = techniqueMap[drop.attunements![0].technique].realm;
      expect(realm).toBeDefined();
      if (realm) expect(realms.indexOf(realm)).toBeLessThanOrEqual(realms.indexOf('coreFormation'));
    }
    expect(drops[0].attunements).not.toBe(drops[1].attunements);
  });

  it('rolls distinct valid attunements on the drop and retains them', () => {
    const rolls = rollAttunementGemDrop<ItemDesc>(
      {
        name: attunementGem.name,
        dropAttunements: { school: 'fist', realm: 'lifeFlourishing', count: 2 },
      },
      undefined,
      () => 0,
    );
    expect(rolls.attunements).toHaveLength(2);
    expect(new Set(rolls.attunements?.map((roll) => roll.technique)).size).toBe(
      rolls.attunements?.length,
    );
    for (const roll of rolls.attunements ?? []) {
      expect(getAttunementMastery(techniqueMap[roll.technique], roll.mastery)).toBeDefined();
    }
    expect(rollAttunementGemDrop(rolls)).toBe(rolls);
  });

  it('extracts only the selected mastery from one copy and sockets it on another item', () => {
    const store = makeStore();
    const attunements = [
      { technique: 'Advancing Fist', mastery: 'basePower' },
      { technique: 'Second', mastery: 'power' },
      { technique: 'Third', mastery: 'power' },
      { technique: 'Fourth', mastery: 'power' },
    ];
    const source: InventoryItemState = {
      name: crossedChambersRobes[0].name,
      stacks: 2,
      hiddenPotential: 3,
      harmonyAugment: { type: 'forge', quality: 3 },
      attunements,
    };
    const target: InventoryItemState = {
      name: crossedChambersRobes[1].name,
      stacks: 1,
      harmonyAugment: { type: 'forge', quality: 1 },
    };
    store.dispatch(addItem(source));
    store.dispatch(addItem(target));
    const extract = attunements[2];
    expect(store.dispatch(changeAttunementGem(source, { extract }))).toBe(true);
    const items = store.getState().inventory.items;
    expect(items).toContainEqual(expect.objectContaining({ ...source, stacks: 1 }));
    expect(items).toContainEqual(expect.objectContaining({
      ...source, stacks: 1, attunements: [attunements[0], attunements[1], attunements[3]],
    }));
    const gem = { name: attunementGem.name, stacks: 1, attunements: [extract] };
    expect(items).toContainEqual(expect.objectContaining(gem));
    expect(store.dispatch(changeAttunementGem(target, { gem }))).toBe(true);
    expect(store.getState().inventory.items).toContainEqual(expect.objectContaining({
      ...target, attunements: [extract],
    }));
  });

  it('extracts the last crafting attunement from equipped gear exactly once', () => {
    const store = makeStore();
    const extract: EquipmentAttunement = { technique: 'Energised Fusion', mastery: 'completion', crafting: true };
    const gear = { name: cauldrons[0].name, attunements: [extract] };
    store.dispatch(updatePlayer({ ...store.getState().player.player, cauldron: gear }));
    const remove = () => store.dispatch(changeAttunementGem(gear, { extract, slot: { kind: 'cauldron' } }));
    expect(remove()).toBe(true);
    expect(remove()).toBe(false);
    expect(store.getState().player.player.cauldron).toMatchObject({ name: gear.name });
    expect(store.getState().player.player.cauldron?.attunements).toBeUndefined();
    expect(store.getState().inventory.items).toEqual([expect.objectContaining({
      name: craftingAttunementGem.name, stacks: 1, attunements: [extract],
    })]);
  });

  it('splits an equipment stack, preserves upgrades and favourites, and consumes the applied gem', () => {
    const store = makeStore();
    const gear: InventoryItemState = {
      name: crossedChambersRobes[0].name,
      stacks: 2,
      hiddenPotential: 2,
      harmonyAugment: { type: 'forge', quality: 3 },
    };
    const gem: InventoryItemState = {
      name: attunementGem.name,
      stacks: 1,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    };
    store.dispatch(addItem(gear));
    store.dispatch(addItem(gem));
    store.dispatch(setFavoriteItems([getItemKey(gear)]));
    expect(store.dispatch(changeAttunementGem(gear, { gem }))).toBe(true);
    const socketed = store.getState().inventory.items.find((item) => item.attunements?.length);
    if (!socketed) throw new Error('Expected socketed equipment');
    expect(getFullItem(socketed).attunements).toEqual(gem.attunements);
    expect(socketed.harmonyAugment).toEqual(gear.harmonyAugment);
    expect(socketed.hiddenPotential).toBe(2);
    expect(store.getState().inventory.items.find((item) => !item.attunements?.length)?.stacks).toBe(
      1,
    );
    expect(store.getState().inventory.favoritedItems).toContain(getItemKey(socketed));
    expect(store.getState().inventory.favoritedItems).toContain(getItemKey(gear));
    expect(store.dispatch(changeAttunementGem(socketed, { gem }))).toBe(false);
  });

  it('modifies equipped gear atomically, updates loadouts, and rejects stale clicks', () => {
    const store = makeStore();
    const gear = { name: crossedChambersRobes[0].name, stacks: 1 };
    const gem = {
      name: attunementGem.name,
      stacks: 1,
      attunements: [{ technique: 'Advancing Fist', mastery: 'basePower' }],
    };
    const loadout = {
      name: 'Test',
      id: 'gem-test',
      equipment: { clothing: gear, talismans: [], artefacts: [] },
    };
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        clothing: gear,
        storedEquipmentLoadouts: [loadout],
        currentEquipmentLoadout: loadout,
      }),
    );
    store.dispatch(addItem(gem));
    expect(store.dispatch(changeAttunementGem(gear, { gem, slot: { kind: 'clothing' } }))).toBe(
      true,
    );
    expect(store.getState().inventory.items).toHaveLength(0);
    const equipped = store.getState().player.player.clothing;
    if (!equipped) throw new Error('Expected equipped clothing');
    expect(equipped.attunements).toEqual(gem.attunements);
    expect(
      store.getState().player.player.storedEquipmentLoadouts?.[0].equipment.clothing?.attunements,
    ).toEqual(gem.attunements);
    expect(store.dispatch(changeAttunementGem(gear, { gem, slot: { kind: 'clothing' } }))).toBe(
      false,
    );
  });
});
