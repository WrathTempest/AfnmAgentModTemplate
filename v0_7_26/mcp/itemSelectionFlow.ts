import { z } from 'zod';
import type { ItemSelectionEntry } from '../types/inventoryHelpers';
import { t } from '../util/translation';
import { getItemKey } from '../util/itemMatching';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';

export function itemSelectionFlow(
  entries: readonly ItemSelectionEntry[],
  disabledReason?: string,
) {
  return defineGameFlow(z.object({ item: z.string() }).strict(), {
    name: 'select_item',
    description:
      'Search all eligible item variants in the current picker, inspect mechanics, and select by ID without scrolling. Runs the normal item-selection action, which may consume the item. Disabled items cannot be selected.',
    priority: 0,
    state: { disabledReason },
    options: entries.map(({ id, item, disabled }) => ({
      id,
      variant: getItemKey(item),
      name: item.name,
      kind: item.kind,
      realm: item.realm,
      rarity: item.rarity,
      quantity: item.stacks,
      disabled,
    })),
    optionDetails: (option) => {
      const item = entries.find((entry) => entry.id === option.id)?.item;
      return item
        ? {
            description: t(item.description),
            enchantment: item.enchantment,
            harmonyAugment: item.harmonyAugment,
            mechanics: mechanics(item),
          }
        : {};
    },
    plan: ({ item }) => {
      const entry = entries.find((entry) => entry.id === item);
      if (!entry || entry.disabled) throw new Error('Item unavailable or disabled.');
      return { summary: { item, name: entry.item.name }, commit: entry.select };
    },
  });
}
