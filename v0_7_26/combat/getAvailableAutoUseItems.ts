import type { AutoUseItem, CombatEntity } from '../types/entity';
import type { CombatPillItem, ConcoctionItem, CombatItem, ItemDesc } from '../types';
import { getBuffsFromEffects, isBuffAlreadyActive } from './itemBuffUtils';
import { getFullItem } from '../util/getFullItem';
import { evalExp } from '../util/evalExpNoFloor';
import { getRuleBlocks, ruleBlocksToExpression } from '../util/storedRuleUtils';
import { PillTracking } from './pillTracking';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { getItemSelfBuffName } from '../util/getItemSelfBuffName';

export interface AvailableAutoUseSlot {
  slot: AutoUseItem;
  rowIndex: number;
}

export function getAvailableAutoUseItems(
  slots: AutoUseItem[],
  entity: CombatEntity,
  opponent: CombatEntity | undefined,
  inventoryItems: ItemDesc[],
  pillTracking: PillTracking,
  autoUseRowTracking: Record<number, number>,
  /**
   * Player-level kill switch for the auto-use preset. When false the function
   * returns an empty list immediately, so the configured loadout stays intact
   * but no items are consumed. Callers without the toggle default to true so
   * pre-existing call sites are unaffected. Mirrors `player.autoUseEnabled`
   * (issue #8399).
   */
  enabled: boolean = true,
): AvailableAutoUseSlot[] {
  if (!enabled) {
    return [];
  }
  const usedCounts: Record<string, number> = {};
  for (const key in pillTracking) {
    const entry = pillTracking[key];
    usedCounts[entry.name] = (usedCounts[entry.name] ?? 0) + entry.stacks;
  }

  // Get variables including opponent data for target.* condition checks
  const playerVariables = getVariablesFromEntity(entity, opponent);

  const result: AvailableAutoUseSlot[] = [];

  for (let rowIndex = 0; rowIndex < slots.length; rowIndex++) {
    const slot = slots[rowIndex];
    const itemName = slot.item;
    if (!itemName) continue;

    if (slot.maxCount !== undefined && slot.maxCount > 0) {
      const rowUseCount = autoUseRowTracking[rowIndex] ?? 0;
      if (rowUseCount >= slot.maxCount) continue;
    }

    // Resolve the item's own buff name so the rule's `(This Effect)` self-reference
    // tracks upgrades automatically (e.g. Replenishment (V) -> (VI) when the slot's
    // item is swapped for a higher-tier pill). Resolved per-slot because each slot
    // may reference a different item.
    const conditionExpression = ruleBlocksToExpression(getRuleBlocks(slot), {
      selfEffectBuffName: getItemSelfBuffName(itemName),
    });
    if (!evalExp(conditionExpression, playerVariables)) continue;

    const matchingItems = inventoryItems.filter((i) => i.name === itemName);
    const totalUsed = usedCounts[itemName] ?? 0;
    const totalStacks = matchingItems.reduce((sum, i) => sum + (i.stacks ?? 0), 0);
    const availableStacks = totalStacks - totalUsed;
    const inventoryItem = matchingItems[0];
    if (availableStacks <= 0) continue;

    const fullItem = inventoryItem
      ? (getFullItem({ ...inventoryItem, stacks: availableStacks }) as
          | CombatPillItem
          | ConcoctionItem
          | CombatItem
          | undefined)
      : undefined;
    if (!fullItem) continue;

    if (isBuffAlreadyActive(getBuffsFromEffects(fullItem.effects), entity)) continue;

    usedCounts[itemName] = totalUsed + 1;
    result.push({ slot, rowIndex });
  }

  return result;
}
