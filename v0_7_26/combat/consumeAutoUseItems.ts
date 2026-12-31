import type { CombatPillItem, ConcoctionItem, CombatItem, ItemDesc } from '../types/item';
import type { CurrentCombatState } from '../types/combat';
import { getFullItem } from '../util/getFullItem';
import { getEffectivePillToxicity } from '../util/getEffectivePillToxicity';
import { getConsumedCountByName } from './pillTracking';
import { consumePill, applyConcoction, applyCombatConsumable } from './combatActions';
import type { Realm } from '../types/realm';
import type { AvailableAutoUseSlot } from './getAvailableAutoUseItems';

export interface ConsumeAutoUseItemsResult {
  state: CurrentCombatState;
  /** Slot indices from `available` that were consumed in order. */
  consumedSlots: number[];
}

/**
 * Consumes auto-use items from the supplied slot list against the player's
 * combat state. Mirrors the consumption loop that used to live inline inside
 * `CombatActionBar.executeStance`, lifted out so it can be unit tested
 * directly.
 *
 * Iteration rules (each item considered in `available` order):
 *  - Stops once `state.consumedPills >= pillsLimit`.
 *  - Skips items that aren't found in inventory or whose stack has already
 *    been claimed by an earlier slot in this same call.
 *  - Combat pills whose toxicity would push the player over `maxToxicity`
 *    are skipped. They don't get consumed and don't block subsequent slots
 *    (a `break` here would have caused issue #8983).
 *  - Increments `state.consumedPills` and the per-row tracking on success.
 *
 * Returns the updated state plus the row indices that were consumed, in the
 * order they fired. The caller is responsible for any audio/SFX side effect;
 * passing `onSfx` makes this loop emit one sound per consumed item.
 * `onConsumed` observes each item's resolved effects and updated row count.
 */
export const consumeAutoUseItems = (
  state: CurrentCombatState,
  available: AvailableAutoUseSlot[],
  inventoryItems: ItemDesc[],
  playerRealm: Realm,
  toxMultiplier: number,
  maxToxicity: number,
  pillsLimit: number,
  onSfx?: (name: 'Eat' | 'CraftFail' | 'CrystalCrack') => void,
  onConsumed?: (state: CurrentCombatState) => void,
): ConsumeAutoUseItemsResult => {
  const consumedSlots: number[] = [];

  for (const { slot, rowIndex } of available) {
    if (state.consumedPills >= pillsLimit) break;

    const itemName = slot.item!;
    const itemDesc = inventoryItems.find((i) => i.name === itemName);
    const alreadyUsed = getConsumedCountByName(state.pillTracking, itemName);
    const totalStacks = inventoryItems
      .filter((i) => i.name === itemName)
      .reduce((sum, i) => sum + (i.stacks ?? 0), 0);
    const availableStacks = totalStacks - alreadyUsed;
    if (availableStacks <= 0) continue;
    const actualItem = itemDesc
      ? (getFullItem({ ...itemDesc, stacks: availableStacks }) as
          | CombatPillItem
          | ConcoctionItem
          | CombatItem
          | undefined)
      : undefined;
    if (!actualItem) continue;

    if (actualItem.kind === 'pill' && actualItem.pillKind === 'combat') {
      const itemTox =
        actualItem.toxicity > 0
          ? Math.max(
              1,
              Math.ceil(
                getEffectivePillToxicity(actualItem, playerRealm, toxMultiplier),
              ),
            )
          : 0;
      if (state.playerState!.stats.toxicity + itemTox > maxToxicity) {
        // Skip this pill but keep the loop alive. `break` here used to
        // silently disable every later auto-use slot whenever a
        // toxicity-capped pill sat in the loadout, e.g. when the player
        // is at negative toxicity with the cap already exceeded (issue
        // #8983).
        continue;
      }
    }

    const copy = { ...actualItem, stacks: 1 };
    let consumed = false;
    if (copy.kind === 'pill' && copy.pillKind === 'combat') {
      state = consumePill(state, copy as CombatPillItem);
      onSfx?.('Eat');
      consumed = true;
    } else if (copy.kind === 'concoction') {
      state = applyConcoction(state, copy as ConcoctionItem);
      onSfx?.('CraftFail');
      consumed = true;
    } else if (copy.kind === 'consumable') {
      state = applyCombatConsumable(state, copy as CombatItem);
      onSfx?.('CrystalCrack');
      consumed = true;
    }

    if (consumed) {
      state.autoUseRowTracking = { ...(state.autoUseRowTracking ?? {}) };
      state.autoUseRowTracking[rowIndex] = (state.autoUseRowTracking[rowIndex] ?? 0) + 1;
      consumedSlots.push(rowIndex);
      onConsumed?.(state);
    }
  }

  return { state, consumedSlots };
};

/**
 * Identifies the auto-use slots that would be skipped due to the toxicity cap
 * without applying any state mutation, buff side effects, or row-tracking
 * bookkeeping. Used by the combat preview under the player's artefact stances
 * so capped pills (e.g. when the player is at negative toxicity with the cap
 * already exceeded, issue #8983) can be visually distinguished from slots that
 * will actually fire.
 *
 * Mirrors the toxicity branch of {@link consumeAutoUseItems}: toxicity rolls
 * forward by each surviving slot's pill toxicity so consecutive non-capped
 * pills accumulate, capped pills do not increment, and non-combat-pill kinds
 * never carry toxicity. Returns the `rowIndex` of each slot that would be
 * skipped, in iteration order, so the caller can render the same keyed list as
 * the bar's item icons.
 */
export const previewToxicityCappedAutoUseSlots = (
  slots: AvailableAutoUseSlot[],
  inventoryItems: ItemDesc[],
  playerRealm: Realm,
  toxMultiplier: number,
  initialToxicity: number,
  maxToxicity: number,
): number[] => {
  const capped: number[] = [];
  let simulatedToxicity = initialToxicity;

  for (const { slot, rowIndex } of slots) {
    const itemName = slot.item;
    if (!itemName) continue;
    const itemDesc = inventoryItems.find((i) => i.name === itemName);
    if (!itemDesc) continue;
    const fullItem = getFullItem({ name: itemName }) as
      | CombatPillItem
      | ConcoctionItem
      | CombatItem
      | undefined;
    if (!fullItem) continue;

    let itemTox = 0;
    if (fullItem.kind === 'pill' && fullItem.pillKind === 'combat' && fullItem.toxicity > 0) {
      itemTox = Math.max(
        1,
        Math.ceil(getEffectivePillToxicity(fullItem, playerRealm, toxMultiplier)),
      );
    }

    if (simulatedToxicity + itemTox > maxToxicity) {
      capped.push(rowIndex);
      continue;
    }
    simulatedToxicity += itemTox;
  }

  return capped;
};
