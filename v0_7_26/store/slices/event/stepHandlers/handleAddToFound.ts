import { RootState } from '../../..';
import { getRoleEffectiveness } from '../../../../screens/expedition/getRoleEffectiveness';
import { AddItemsToFoundStep, HistoryItem } from '../../../../types';
import { getFullItem } from '../../../../util/getFullItem';
import { t } from '../../../../util/translation';
import { addItemToFound } from '../../expeditionSlice';

export const handleAddToFound = (state: RootState, nextEvent: AddItemsToFoundStep): boolean => {
  const addEntry: HistoryItem = {
    text: '',
    sfx: 'TakeItem',
    items: [],
  };

  const expeditionTeam = state.expedition.team;
  let aid = 0;

  for (const member of expeditionTeam) {
    const role = member.role;
    if (role.role === 'archaeologist') {
      aid += getRoleEffectiveness(role);
    }
  }
  for (const item of nextEvent.items) {
    let addItem = true;
    const actualItem = getFullItem(item.item);
    // getFullItem falls back to `unknownItem`, but the existing pattern
    // reads `actualItem.kind` both with and without `?.` on the same line.
    // A single guard here keeps the chain readable and protects against a
    // future change that might make getFullItem return undefined.
    if (!actualItem) {
      continue;
    }
    if (actualItem.kind === 'technique' || actualItem.kind === 'action') {
      if (
        state.expedition.foundItems.find((e) => e.item.name === actualItem.name) ||
        state.expedition.extractedItems.find((e) => e.item.name === actualItem.name) ||
        state.player.player.knownTechniques.find((e) => e.name === actualItem.name) ||
        state.player.player.craftingTechniques.find((e) => e.technique === actualItem.name)
      ) {
        addItem = false;
      }
    } else if (actualItem.kind === 'trophy') {
      if (
        state.expedition.foundItems.find((e) => e.item.name === actualItem.name) ||
        state.expedition.extractedItems.find((e) => e.item.name === actualItem.name) ||
        state.inventory.items.find((e) => e.name === actualItem.name) ||
        state.inventory.storage.find((e) => e.name === actualItem.name)
      ) {
        addItem = false;
      }
    } else if (actualItem?.kind === 'manual') {
      if (
        state.expedition.foundItems.find((e) => e.item.name === actualItem.name) ||
        state.expedition.extractedItems.find((e) => e.item.name === actualItem.name) ||
        state.player.knownManuals.find((e) => e.name === actualItem.name)
      ) {
        addItem = false;
      }
    }
    if (addItem) {
      addItemToFound(
        state.expedition,
        item.item,
        item.count === 1 ? 1 : aid > 0 ? item.count + aid : item.count,
      );
      if (addEntry.text) {
        addEntry.text += '<br/>';
      }
      addEntry.text += t(`You recovered <num>{stacks}</num> <itm>{name}</itm>`, {
        stacks: item.count === 1 ? 1 : aid > 0 ? item.count + aid : item.count,
        name: actualItem.displayName ?? actualItem.name,
      });
      addEntry.items!.push(item.item);
    }
  }

  if (addEntry.items!.length > 0) {
    state.gameEvent.textHistory.push(addEntry);
    return false;
  } else {
    return true;
  }
};
