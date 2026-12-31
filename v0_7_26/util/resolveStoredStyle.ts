import { getCorruptionName } from './itemCorruption';
import { ConditionalCycle, Stance, StoredStance } from '../types/entity';
import { KnownTechnique } from '../types/technique';
import { Realm } from '../types/realm';
import { CombatItem, CombatPillItem, ConcoctionItem, ItemDesc } from '../types/item';
import { BuildAutoUse, BuildStyle, SubmittedEquipment } from '../types/buildSubmission';
import { techniqueMap } from '../data/techniques/techniques';
import { qiPunch } from '../data/techniques/none/newGame';
import { techniqueFromKnown } from './techniqueFromKnown';
import { getTechniqueSlots } from './getTechniqueSlots';
import { itemMap } from '../data/items/items';
import { getItemSelfBuffName } from './getItemSelfBuffName';
import { getRuleBlocks, ruleBlocksToExpression } from './storedRuleUtils';

export interface ResolvedStoredStyle {
  /** Concrete combat stances (techniques resolved against the current registry, at the build's mastery). */
  stances: Stance[];
  /** The stored stances the player defined, filtered to valid names, for the player-style selection algorithm. */
  playerStyleStances: StoredStance[];
  /** The stored conditional cycles for the player-style selection algorithm. */
  playerStyleCycles: ConditionalCycle[];
  /** Whether a usable player style was found (vs. falling back to `fallbackStances`). */
  hasPlayerStyle: boolean;
}

/**
 * Resolves a stored player `StoredStyle` into concrete combat stances plus the
 * data needed to drive the identical stance-selection algorithm the player
 * uses (openers, conditionals, conditional cycles, default rotation).
 *
 * Technique names are resolved against the currently-loaded `techniqueMap`, so
 * a player running the same mods as the submitter sees the full build while a
 * vanilla player has any mod-only technique replaced with qi punch. Mastery and
 * enhancement are applied from `knownTechniques` via `techniqueFromKnown`.
 *
 * `fallbackStances` are used when the style yields no usable stances (e.g. no
 * style set, or every stance emptied out).
 */
export function resolveStyleToStances(
  style: BuildStyle | null | undefined,
  knownTechniques: KnownTechnique[],
  realm: Realm,
  fallbackStances: Stance[],
): ResolvedStoredStyle {
  const techniqueSlots = getTechniqueSlots(realm);
  const playerStyleStances = (style?.stances ?? []).filter(
    (stance) => stance.techniques.length > 0,
  );
  const resolvedStances = playerStyleStances.map((storedStance) => {
    const techniques = storedStance.techniques
      .slice(0, techniqueSlots)
      .map((e) => (techniqueMap[e] ? e : qiPunch.name))
      .map((name) => {
        const kt = knownTechniques.find((k) => k.name === name);
        return techniqueFromKnown(kt ?? { name });
      });
    return { name: storedStance.name, techniques };
  });

  const stances = resolvedStances.length > 0 ? resolvedStances : fallbackStances;

  const playerStyleCycles: ConditionalCycle[] = style?.conditionalCycles ?? [];
  const hasPlayerStyle = playerStyleStances.length > 0;

  return { stances, playerStyleStances, playerStyleCycles, hasPlayerStyle };
}

/**
 * Resolves one submitted equipment reference to an `ItemDesc`, keeping only
 * items whose name resolves in the current `itemMap`. Handles both old builds
 * (plain string) and new builds (full `ItemDesc` with harmony augment,
 * enchantment, hidden potential).
 */
function toItemDesc(item: string | ItemDesc | undefined): ItemDesc | undefined {
  if (item === undefined) return undefined;
  const name = typeof item === 'string' ? item : item.name;
  if (itemMap[name] === undefined) return undefined;
  if (typeof item === 'string') return { name };
  return {
    name: item.name,
    ...(item.harmonyAugment !== undefined && { harmonyAugment: item.harmonyAugment }),
    ...(item.attunements !== undefined && { attunements: item.attunements }),
    ...(item.corruption !== undefined && { corruption: getCorruptionName(item.corruption) }),
    ...(item.enchantment !== undefined && { enchantment: item.enchantment }),
    ...(item.hiddenPotential !== undefined && { hiddenPotential: item.hiddenPotential }),
  };
}

export interface ResolvedSubmittedEquipment {
  clothing?: ItemDesc;
  mount?: ItemDesc;
  talismans: ItemDesc[];
  artefacts: ItemDesc[];
}

/**
 * Resolves a `SubmittedEquipment` into the enemy equipment slots, dropping any
 * item that no longer resolves in the current registry.
 */
export function resolveSubmittedEquipment(
  equipment: SubmittedEquipment | undefined,
): ResolvedSubmittedEquipment {
  return {
    clothing: toItemDesc(equipment?.clothing),
    mount: toItemDesc(equipment?.mount),
    talismans: (equipment?.talismans ?? [])
      .map(toItemDesc)
      .filter((t): t is ItemDesc => t !== undefined),
    artefacts: (equipment?.artefacts ?? [])
      .map(toItemDesc)
      .filter((a): a is ItemDesc => a !== undefined),
  };
}

export type ResolvedAutoUsePill = {
  condition: string;
  pill: CombatPillItem | ConcoctionItem | CombatItem;
};

/**
 * Resolves an auto-use loadout into the enemy `pills` array: each slot's item is
 * looked up in the current `itemMap` and kept only if it is a usable combat
 * item, with the slot's rule compiled into a combat condition string (or `'1'`
 * for an unconditional slot).
 *
 * The rule is read through `getRuleBlocks`, the same normaliser the player's own
 * auto-use evaluation uses, so both the current two-level `blocks` form and the
 * legacy flat `conditions` form compile. Reading only `conditions` used to make
 * every modern loadout unconditional, so a reconstructed fighter drank its
 * emergency pill on round one instead of at the health it was set to.
 */
export function autoUseLoadoutToPills(loadout: BuildAutoUse | undefined): ResolvedAutoUsePill[] {
  return (loadout?.slots ?? [])
    .filter((slot) => slot.item !== undefined && itemMap[slot.item] !== undefined)
    .map((slot) => {
      const itemName = slot.item!;
      const item = itemMap[itemName] as CombatPillItem | ConcoctionItem | CombatItem;
      if (item.kind !== 'pill' && item.kind !== 'concoction' && item.kind !== 'consumable') {
        return undefined;
      }
      const ruleBlocks = getRuleBlocks(slot);
      const condition =
        ruleBlocks.blocks.length > 0
          ? ruleBlocksToExpression(ruleBlocks, {
              // Resolves a `(This Effect)` self-reference to the item's own buff,
              // exactly as the player's auto-use evaluation does.
              selfEffectBuffName: getItemSelfBuffName(itemName),
            })
          : '1';
      return { condition, pill: item };
    })
    .filter((e): e is ResolvedAutoUsePill => e !== undefined);
}
