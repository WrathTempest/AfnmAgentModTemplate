import type { AutoUseItem, CraftingEntity } from '../types/entity';
import type { CraftingRecipeStats } from '../types/craftingTechnique';
import type { ProgressState } from '../types/craftingState';
import type { CraftingPillItem, CraftingReagentItem, Item, ItemDesc } from '../types/item';
import type { Realm } from '../types/realm';
import { getFullItem } from './getFullItem';
import { getVariablesFromCraftingEntity } from './craftingUtils';
import { evalExpNoFloor } from './evalExpNoFloor';
import { getRuleBlocks } from './storedRuleUtils';
import { ruleBlocksToCraftingExpression } from './craftingRuleUtils';
import { canReagentImproveRecipe } from './craftingReagentRecipeCompatibility';
import {
  getCraftingBuffsFromEffects,
  isCraftingBuffAlreadyActive,
} from '../components/tooltip/craftingBuffUtils';

/**
 * Returns the name of the first `createBuff` effect on a crafting pill or
 * reagent, used to resolve the crafting auto-use `(This Effect)` self-reference
 * to a concrete buff name at evaluation time. Returns undefined when the item
 * has no self-buff (e.g. a pure-heal pill) or is not a crafting item, so the
 * condition falls through as never-true.
 *
 * Lives here (next to its only caller) rather than in craftingRuleUtils to keep
 * that file free of any getFullItem dependency - the rule-utils module is
 * pulled into the load graph very early by storedRuleUtils, and the indirect
 * getFullItem -> harmonyAugment -> harmony chain causes the harmony module to
 * evaluate before its own dependencies are wired up in some test setups.
 */
export const getCraftingItemSelfBuffName = (itemName: string): string | undefined => {
  const fullItem = getFullItem({ name: itemName });
  if (!fullItem) return undefined;
  // Crafting items only - combat pills/concoctions/equipment etc. have no
  // crafting buffs, so the self-reference has nothing to resolve to.
  if (
    fullItem.kind !== 'reagent' &&
    !(fullItem.kind === 'pill' && fullItem.pillKind === 'crafting')
  ) {
    return undefined;
  }
  if (!('effects' in fullItem) || !Array.isArray(fullItem.effects)) return undefined;
  for (const buff of getCraftingBuffsFromEffects(fullItem.effects)) {
    if (typeof buff.name === 'string' && buff.name.length > 0) {
      return buff.name;
    }
  }
  return undefined;
};

export interface AvailableCraftingAutoUseSlot {
  slot: AutoUseItem;
  rowIndex: number;
  /** The resolved crafting pill or reagent to consume for this slot. */
  item: CraftingPillItem | CraftingReagentItem;
}

export interface CraftingAutoUseContext {
  /** Realm of the recipe currently being crafted. */
  recipeRealm?: Realm | 'any';
  /** Item uses already consumed this round (crafting `consumedPills`). */
  consumedPills: number;
  /** Item uses allowed per round (crafting `pillsPerRound` variable). */
  pillsPerRound: number;
  /** Remaining toxicity headroom (`maxtoxicity - toxicity`). */
  availableToxicity: number;
  /**
   * Effective toxicity a given pill/reagent would add for this player, matching
   * the value shown on the manual pill dialog (realm penalty + resistance, floored).
   */
  getItemToxicity: (item: CraftingPillItem | CraftingReagentItem) => number;
}

const isCraftingPillOrReagent = (
  item: Item,
): item is CraftingPillItem | CraftingReagentItem =>
  (item.kind === 'pill' && item.pillKind === 'crafting') || item.kind === 'reagent';

/**
 * Determine which auto-use item slots should fire for the current crafting turn,
 * in slot order (higher/earlier slots trigger first). This is the crafting analog
 * of `getAvailableAutoUseItems` for combat.
 *
 * A slot fires when ALL of the following hold, evaluated sequentially so each
 * accepted slot claims inventory/toxicity/round budget for the ones after it:
 * - the slot references an owned crafting pill (`pillKind === 'crafting'`) or a
 *   reagent, with an available inventory stack,
 * - reagents only fire on the first step (`progress.step === 0`), matching the
 *   manual reagent UI,
 * - the slot's per-craft `maxCount` (counting prior uses of that item this craft
 *   via `progress.pillTracking`) is not yet reached,
 * - the slot's rule condition evaluates true against the crafting variables,
 * - the item's buff is not already active when it cannot stack,
 * - adding the item's toxicity stays within the remaining toxicity headroom.
 *
 * The number of returned slots never exceeds the remaining per-round item uses
 * (`pillsPerRound - consumedPills`).
 */
export const getAvailableCraftingAutoUseItems = (
  slots: (AutoUseItem | undefined)[] | undefined,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  inventoryItems: ItemDesc[],
  context: CraftingAutoUseContext,
  /**
   * Player-level kill switch for the crafting auto-use loadout. When false the
   * function returns an empty list immediately, so the configured loadout stays
   * intact but no items are consumed. Callers without the toggle default to
   * true. Mirrors `player.craftingAutoUseEnabled`, the crafting analog of
   * `getAvailableAutoUseItems`' `enabled` flag.
   */
  enabled: boolean = true,
): AvailableCraftingAutoUseSlot[] => {
  if (!enabled) return [];
  if (!slots || slots.length === 0) return [];

  const pillsRemaining = Math.floor(context.pillsPerRound) - context.consumedPills;
  if (pillsRemaining <= 0) return [];

  const variables = getVariablesFromCraftingEntity(entity, recipe, progress);
  const isFirstStep = (progress.step ?? 0) === 0;

  // Track inventory stacks and per-item counts claimed within this evaluation so
  // duplicate slots don't over-commit a single owned stack or exceed a maxCount.
  const claimedStacks: Record<string, number> = {};
  const claimedUses: Record<string, number> = {};
  let toxicityUsed = 0;

  const result: AvailableCraftingAutoUseSlot[] = [];

  // Reagents only ever fire on the first step, so at step 0 they must claim the
  // shared per-turn item budget (pillsPerRound) before pills: a pill can fire on
  // any later turn, a reagent cannot, so pills must not crowd a reagent out of
  // its single opportunity. Higher slots still win within each group.
  const isReagentSlot = (name: string | undefined): boolean => {
    if (!name) return false;
    const owned = inventoryItems.find((i) => i.name === name);
    return getFullItem(owned ? { ...owned, stacks: 1 } : { name, stacks: 1 }).kind === 'reagent';
  };
  const order = slots.map((_, i) => i);
  if (isFirstStep) {
    order.sort((a, b) => {
      const ra = isReagentSlot(slots[a]?.item) ? 0 : 1;
      const rb = isReagentSlot(slots[b]?.item) ? 0 : 1;
      return ra !== rb ? ra - rb : a - b;
    });
  }

  for (const rowIndex of order) {
    if (result.length >= pillsRemaining) break;

    const slot = slots[rowIndex];
    const itemName = slot?.item;
    if (!slot || !itemName) continue;

    const matchingItems = inventoryItems.filter((i) => i.name === itemName);
    const totalStacks = matchingItems.reduce((sum, i) => sum + (i.stacks ?? 0), 0);
    const alreadyClaimed = claimedStacks[itemName] ?? 0;
    if (totalStacks - alreadyClaimed <= 0) continue;

    const fullItem = getFullItem({ ...matchingItems[0], stacks: 1 });
    if (!isCraftingPillOrReagent(fullItem)) continue;
    if (fullItem.kind === 'reagent' && !isFirstStep) continue;
    if (
      fullItem.kind === 'reagent' &&
      context.recipeRealm !== undefined &&
      !canReagentImproveRecipe(fullItem, context.recipeRealm)
    ) {
      continue;
    }

    if (slot.maxCount !== undefined && slot.maxCount > 0) {
      const priorUses = (progress.pillTracking?.[itemName] ?? 0) + (claimedUses[itemName] ?? 0);
      if (priorUses >= slot.maxCount) continue;
    }

    // Resolve the item's own buff name so the rule's `(This Effect)` self-reference
    // tracks upgrades automatically (e.g. Replenishment Mortar Pill (V) -> (VI) when
    // the slot's item is swapped for a higher-tier pill). Resolved per-slot because
    // each slot may reference a different item.
    const expression = ruleBlocksToCraftingExpression(getRuleBlocks(slot), {
      selfEffectBuffName: getCraftingItemSelfBuffName(itemName),
    });
    if (
      !(evalExpNoFloor(expression, {
        ...variables,
        inventoryStacks: totalStacks - alreadyClaimed,
      }) > 0)
    ) {
      continue;
    }

    if (isCraftingBuffAlreadyActive(getCraftingBuffsFromEffects(fullItem.effects), entity)) {
      continue;
    }

    const itemToxicity = context.getItemToxicity(fullItem);
    if (itemToxicity + toxicityUsed > context.availableToxicity) continue;

    claimedStacks[itemName] = alreadyClaimed + 1;
    claimedUses[itemName] = (claimedUses[itemName] ?? 0) + 1;
    toxicityUsed += itemToxicity;
    result.push({ slot, rowIndex, item: fullItem });
  }

  return result;
};

/** One estimated future auto-use firing, for the preview bar. */
export interface CraftingAutoUsePreviewEntry {
  item: CraftingPillItem | CraftingReagentItem;
  /** 1-based turn, relative to now, the item is estimated to fire on. */
  round: number;
}

/** Apply an item's `createBuff` effects to a simulated entity so buff-gated and
 *  non-stacking rules settle across future turns. */
const applyPreviewBuffs = (
  entity: CraftingEntity,
  item: CraftingPillItem | CraftingReagentItem,
): void => {
  for (const buff of getCraftingBuffsFromEffects(item.effects)) {
    const existing = entity.buffs.find((b) => b.name === buff.name);
    if (!existing) {
      entity.buffs.push({ ...buff, stacks: buff.stacks || 1 });
    } else if (buff.canStack) {
      const next = existing.stacks + (buff.stacks || 1);
      existing.stacks = buff.maxStacks ? Math.min(next, buff.maxStacks) : next;
    }
  }
};

/**
 * Estimate the upcoming auto-use consumables across future crafting turns, for the
 * preview bar. Deterministically simulates forward: each turn fires the eligible
 * slots (respecting the per-turn item cap), then advances the parts of the craft
 * that are predictable without knowing the player's technique - toxicity,
 * inventory depletion, per-craft use caps, applied self-buffs, the condition
 * rotation (from the known upcoming-condition queue), and the step counter (so
 * reagents only appear on the first step). Resource bars (pool/completion/
 * perfection/stability) are held at their current values since they are dominated
 * by the unknown technique action, which the preview cannot foresee.
 */
export const getCraftingAutoUsePreview = (
  slots: (AutoUseItem | undefined)[] | undefined,
  entity: CraftingEntity,
  recipe: CraftingRecipeStats,
  progress: ProgressState,
  inventoryItems: ItemDesc[],
  context: CraftingAutoUseContext,
  /** Mirrors `player.craftingAutoUseEnabled`: nothing is forecast while off. */
  enabled: boolean = true,
  maxEntries = 12,
  maxTurns = 24,
): CraftingAutoUsePreviewEntry[] => {
  if (!enabled) return [];
  if (!slots || slots.length === 0) return [];

  const simEntity: CraftingEntity = {
    ...entity,
    stats: { ...entity.stats },
    buffs: entity.buffs.map((b) => ({ ...b })),
  };
  const simProgress: ProgressState = { ...progress, pillTracking: { ...progress.pillTracking } };
  const simInventory: ItemDesc[] = inventoryItems.map((i) => ({ ...i }));

  // Recover the toxicity ceiling from the caller's headroom so accumulation can
  // be tracked against it turn by turn.
  const maxToxicity = context.availableToxicity + (entity.stats.toxicity ?? 0);
  const baseStep = progress.step ?? 0;
  const nextConditions = progress.nextConditions ?? [];

  const result: CraftingAutoUsePreviewEntry[] = [];

  for (let turn = 0; turn < maxTurns && result.length < maxEntries; turn++) {
    // Deterministic condition for this turn: current, then the known queue, then
    // hold the last known condition once the queue is exhausted.
    simProgress.condition =
      turn === 0
        ? progress.condition
        : nextConditions[turn - 1] ??
          nextConditions[nextConditions.length - 1] ??
          progress.condition;
    simProgress.step = baseStep + turn;

    const fired = getAvailableCraftingAutoUseItems(
      slots,
      simEntity,
      recipe,
      simProgress,
      simInventory,
      {
        consumedPills: turn === 0 ? context.consumedPills : 0,
        pillsPerRound: context.pillsPerRound,
        availableToxicity: maxToxicity - (simEntity.stats.toxicity ?? 0),
        getItemToxicity: context.getItemToxicity,
      },
    );

    for (const { item } of fired) {
      if (result.length >= maxEntries) break;
      result.push({ item, round: turn + 1 });

      const inv = simInventory.find((i) => i.name === item.name && (i.stacks ?? 0) > 0);
      if (inv) inv.stacks = (inv.stacks ?? 0) - 1;
      simEntity.stats.toxicity = (simEntity.stats.toxicity ?? 0) + context.getItemToxicity(item);
      simProgress.pillTracking[item.name] = (simProgress.pillTracking[item.name] ?? 0) + 1;
      applyPreviewBuffs(simEntity, item);
    }
  }

  return result;
};
