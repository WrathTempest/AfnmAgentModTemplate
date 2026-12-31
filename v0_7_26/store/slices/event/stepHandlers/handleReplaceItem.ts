import { getEquippedFlames, flameEquipment } from '../../../../util/equippedFlames';
import { RootState } from '../../..';
import { itemMap } from '../../../../data/items/items';
import { ReplaceItemStep } from '../../../../types/event';
import { ItemDesc } from '../../../../types/item';
import { t } from '../../../../util/translation';
import { getItemKey } from '../../../../util/itemMatching';

const transferFavorite = (
  state: RootState,
  source: ItemDesc,
  newName: string,
): void => {
  if (!state.inventory.favoritedItems) return;
  if (source.name === newName) return;
  const oldKey = getItemKey(source);
  const newKey = getItemKey({ ...source, name: newName });
  const idx = state.inventory.favoritedItems.indexOf(oldKey);
  if (idx === -1) return;
  state.inventory.favoritedItems.splice(idx, 1);
  if (!state.inventory.favoritedItems.includes(newKey)) {
    state.inventory.favoritedItems.push(newKey);
  }
};

export const handleReplaceItem = (state: RootState, nextEvent: ReplaceItemStep) => {
  const existing = state.inventory.items.find((e) => e.name === nextEvent.source.name);
  const comparisonItem =
    existing ??
    state.inventory.storage.find((e) => e.name === nextEvent.source.name) ??
    [
      state.player.player.clothing,
      state.player.player.cauldron,
      ...getEquippedFlames(state.player.player),
      state.player.player.mount,
      ...state.player.player.artefacts,
      ...state.player.player.talismans,
    ].find((item) => item?.name === nextEvent.source.name) ??
    nextEvent.source;

  if (existing) {
    transferFavorite(state, existing, nextEvent.target.name);
    const newItem = { ...existing };
    newItem.name = nextEvent.target.name;
    state.inventory.items = state.inventory.items.map((e) => (e === existing ? newItem : e));
  }

  const existingStorage = state.inventory.storage.find((e) => e.name === nextEvent.source.name);
  if (existingStorage) {
    transferFavorite(state, existingStorage, nextEvent.target.name);
    const newItem = { ...existingStorage };
    newItem.name = nextEvent.target.name;
    state.inventory.storage = state.inventory.storage.map((e) =>
      e === existingStorage ? newItem : e,
    );
  }

  const transferEquipped = (equipped: ItemDesc | undefined): void => {
    if (!equipped) return;
    if (equipped.name !== nextEvent.source.name) return;
    transferFavorite(state, equipped, nextEvent.target.name);
  };

  transferEquipped(state.player.player.clothing);
  transferEquipped(state.player.player.cauldron);
  const flames = getEquippedFlames(state.player.player);
  flames.forEach(transferEquipped);
  transferEquipped(state.player.player.mount);

  if (state.player.player.clothing?.name === nextEvent.source.name) {
    state.player.player = {
      ...state.player.player,
      clothing: { ...state.player.player.clothing, name: nextEvent.target.name },
    };
  }

  if (state.player.player.cauldron?.name === nextEvent.source.name) {
    state.player.player = {
      ...state.player.player,
      cauldron: { ...state.player.player.cauldron, name: nextEvent.target.name },
    };
  }

  if (flames.some((item) => item.name === nextEvent.source.name)) {
    const updatedFlames = flames.map((item) =>
      item.name === nextEvent.source.name ? { ...item, name: nextEvent.target.name } : item,
    );
    state.player.player = { ...state.player.player, ...flameEquipment(updatedFlames) };
  }

  if (state.player.player.mount?.name === nextEvent.source.name) {
    state.player.player = {
      ...state.player.player,
      mount: { ...state.player.player.mount, name: nextEvent.target.name },
    };
  }

  state.player.player = {
    ...state.player.player,
    artefacts: state.player.player.artefacts.map((e) => {
      if (e?.name !== nextEvent.source.name) return e;
      transferFavorite(state, e, nextEvent.target.name);
      return { ...e, name: nextEvent.target.name };
    }),
  };

  state.player.player = {
    ...state.player.player,
    talismans: state.player.player.talismans.map((e) => {
      if (e?.name !== nextEvent.source.name) return e;
      transferFavorite(state, e, nextEvent.target.name);
      return { ...e, name: nextEvent.target.name };
    }),
  };

  state.gameEvent.textHistory.push({
    text: t('Your <itm>{nextEvent_source_name}</itm> becomes <itm>{nextEvent_target_name}</itm>.', {
      nextEvent_source_name:
        itemMap[nextEvent.source.name]?.displayName ??
        itemMap[nextEvent.source.name]?.name ??
        nextEvent.source.name,
      nextEvent_target_name:
        itemMap[nextEvent.target.name]?.displayName ??
        itemMap[nextEvent.target.name]?.name ??
        nextEvent.target.name,
    }),
    sfx: 'TakeItem',
    items: [nextEvent.target],
    compareItems: [comparisonItem],
  });
};
