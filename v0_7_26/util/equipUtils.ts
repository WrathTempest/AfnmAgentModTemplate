import { findFlameSlot, fitFlames, playerFlameSlots } from './getFlameSlots';
import { getEquippedFlames, flameEquipment } from './equippedFlames';
import { getCorruptionName } from './itemCorruption';
import { AnyAction } from '@reduxjs/toolkit';
import { Dispatch } from 'react';
import { equipItemAction } from '../store/equipAction';
import { BreakthroughState } from '../types/breakthrough';
import { PlayerEntity } from '../types/entity';
import { Item, ItemDesc } from '../types/item';
import { CharactersState, InventoryItemState } from '../types/reduxState';
import { fitArtefactSlots, getArtefactSlots } from './getArtefactSlots';

/** Convert an ItemDesc-like object to an InventoryItemState for the equip action payload */
const toInventoryItem = (item: ItemDesc): InventoryItemState => ({
  name: item.name,
  stacks: 1,
  enchantment: item.enchantment
    ? { kind: item.enchantment.kind, rarity: item.enchantment.rarity }
    : undefined,
  harmonyAugment: item.harmonyAugment,
  attunements: item.attunements,
  corruption: getCorruptionName(item.corruption),
  hiddenPotential: item.hiddenPotential,
});

/** Shared equip-action dispatch helper. The slice clamps `player.hp` against the
 *  out-of-combat max HP on receive when both `breakthrough` and `characters` are
 *  provided, so callers should pass them when available (see issue #7352). */
const dispatchEquip = (
  dispatch: Dispatch<AnyAction>,
  args: {
    addToInventory: InventoryItemState | undefined;
    additionalUnequipped?: InventoryItemState[];
    removeFromInventory: InventoryItemState | undefined;
    player: PlayerEntity;
    breakthrough?: BreakthroughState;
    characters?: CharactersState;
  },
) => {
  dispatch(equipItemAction(args));
};

export const equipTalisman = (
  item: Item | undefined,
  index: number,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) => {
  if (item && item.kind !== 'talisman') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const allowed = player.socialStats.talismanslots;

  const newPlayer = { ...player };
  newPlayer.talismans = [...newPlayer.talismans];
  while (newPlayer.talismans.length < allowed) {
    newPlayer.talismans.push(undefined);
  }

  if (item) {
    const nameRoot = item.name.split('(')[0];
    const withoutTier = nameRoot.substring(0, nameRoot.length - 3);

    const existingIndex = newPlayer.talismans.findIndex(
      (talisman) => talisman && talisman.name.startsWith(withoutTier),
    );

    if (existingIndex !== -1) {
      index = existingIndex;
    }
  }

  const prevItem = newPlayer.talismans[index];
  newPlayer.talismans[index] = item
    ? {
        name: item.name,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
        stacks: 1,
        hiddenPotential: item.hiddenPotential,
      }
    : undefined;

  dispatchEquip(dispatch, {
    addToInventory: !overwrite && prevItem ? toInventoryItem(prevItem) : undefined,
    removeFromInventory: item ? toInventoryItem(item) : undefined,
    player: newPlayer,
    breakthrough,
    characters,
  });
};

export const equipArtefact = (
  item: Item | undefined,
  index: number,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) => {
  if (item && item.kind !== 'artefact') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const allowed = getArtefactSlots(player);
  if (!Number.isInteger(index) || index < 0 || index >= allowed) return;

  const newPlayer = { ...player };
  newPlayer.artefacts = [...newPlayer.artefacts];
  while (newPlayer.artefacts.length < allowed) {
    newPlayer.artefacts.push(undefined);
  }

  if (item) {
    const nameRoot = item.name.split('(')[0];
    const withoutTier = nameRoot.substring(0, nameRoot.length - 3);

    const existingIndex = newPlayer.artefacts.findIndex(
      (artefacts) => artefacts && artefacts.name.startsWith(withoutTier),
    );

    if (existingIndex !== -1) {
      index = existingIndex;
    }
  }

  const prevItem = newPlayer.artefacts[index];
  newPlayer.artefacts[index] = item
    ? {
        name: item.name,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
        stacks: 1,
        hiddenPotential: item.hiddenPotential,
      }
    : undefined;

  const fitted = fitArtefactSlots(newPlayer);
  newPlayer.artefacts = fitted.artefacts;

  dispatchEquip(dispatch, {
    additionalUnequipped: fitted.unequipped.map(toInventoryItem),
    addToInventory: !overwrite && prevItem ? toInventoryItem(prevItem) : undefined,
    removeFromInventory: item ? toInventoryItem(item) : undefined,
    player: newPlayer,
    breakthrough,
    characters,
  });
};

export const equipClothing = (
  item: Item | undefined,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) => {
  if (item && item.kind !== 'clothing') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const newPlayer = { ...player };

  const prevItem = newPlayer.clothing;
  newPlayer.clothing = item
    ? {
        name: item.name,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
        stacks: 1,
        hiddenPotential: item.hiddenPotential,
      }
    : undefined;

  dispatchEquip(dispatch, {
    addToInventory: !overwrite && prevItem ? toInventoryItem(prevItem) : undefined,
    removeFromInventory: item ? toInventoryItem(item) : undefined,
    player: newPlayer,
    breakthrough,
    characters,
  });
};

export const equipMount = (
  item: Item | undefined,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) => {
  if (item && item.kind !== 'mount') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const newPlayer = { ...player };

  const prevItem = newPlayer.mount;
  newPlayer.mount = item
    ? {
        name: item.name,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
        stacks: 1,
        hiddenPotential: item.hiddenPotential,
      }
    : undefined;

  dispatchEquip(dispatch, {
    addToInventory: !overwrite && prevItem ? toInventoryItem(prevItem) : undefined,
    removeFromInventory: item ? toInventoryItem(item) : undefined,
    player: newPlayer,
    breakthrough,
    characters,
  });
};

export const equipCauldron = (
  item: Item | undefined,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
) => {
  if (item && item.kind !== 'cauldron') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const newPlayer = { ...player };

  const prevItem = newPlayer.cauldron;
  newPlayer.cauldron = item
    ? {
        name: item.name,
        enchantment: item.enchantment,
        harmonyAugment: item.harmonyAugment,
        attunements: item.attunements,
        corruption: getCorruptionName(item.corruption),
        stacks: 1,
        hiddenPotential: item.hiddenPotential,
      }
    : undefined;

  const fitted = fitFlames(newPlayer, breakthrough, characters);
  dispatchEquip(dispatch, {
    additionalUnequipped: fitted.removed.map(toInventoryItem),
    addToInventory: !overwrite && prevItem ? toInventoryItem(prevItem) : undefined,
    removeFromInventory: item ? toInventoryItem(item) : undefined,
    player: { ...newPlayer, ...fitted.equipment },
    breakthrough,
    characters,
  });
};

export const equipFlame = (
  item: Item | undefined,
  player: PlayerEntity,
  dispatch: Dispatch<AnyAction>,
  overwrite?: boolean,
  breakthrough?: BreakthroughState,
  characters?: CharactersState,
  requestedIndex?: number,
) => {
  if (item && item.kind !== 'flame') {
    return;
  }

  if (item) {
    item = { ...item, stacks: 1 };
  }

  const flames = getEquippedFlames(player);
  let index = requestedIndex ?? 0;
  if (item && !overwrite) {
    const candidate = toInventoryItem(item);
    const capacity = playerFlameSlots(player, breakthrough, characters);
    index = findFlameSlot(flames, item, capacity, requestedIndex, () =>
      playerFlameSlots({ ...player, ...flameEquipment([...flames, candidate]) }, breakthrough, characters),
    );
  }
  if (!Number.isInteger(index) || index < 0 || index > flames.length) return;
  const previous = flames[index];
  if (item) flames[index] = toInventoryItem(item);
  else flames.splice(index, 1);
  const fitted = fitFlames({ ...player, ...flameEquipment(flames) }, breakthrough, characters);
  dispatchEquip(dispatch, {
    addToInventory: !overwrite && previous ? toInventoryItem(previous) : undefined,
    additionalUnequipped: fitted.removed.map(toInventoryItem),
    removeFromInventory: item && !overwrite ? toInventoryItem(item) : undefined,
    player: { ...player, ...fitted.equipment },
    breakthrough,
    characters,
  });
};
