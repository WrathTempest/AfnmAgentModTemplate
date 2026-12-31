import { ItemKind, RecipeItem } from '../types';
import { allHarmoniesHaveSameEffect, hasCraftedHarmonyEffect } from './harmonyAugment';

export const recipePerfectionEffect: Record<ItemKind, 'none' | 'quality' | 'stacks'> = {
  clothing: 'quality',
  talisman: 'quality',
  artefact: 'quality',
  mount: 'quality',
  cauldron: 'quality',
  flame: 'none',
  fruit: 'stacks',
  elixir: 'stacks',
  recipe: 'none',
  technique: 'none',
  action: 'none',
  transport_seal: 'stacks',
  enchantment: 'none',
  pill: 'stacks',
  concoction: 'stacks',
  consumable: 'stacks',
  recuperation: 'stacks',
  formation: 'stacks',
  breakthrough: 'stacks',
  pillar_shard: 'none',
  material: 'stacks',
  flare: 'stacks',
  mystical_key: 'none',
  condensation_art: 'none',
  blueprint: 'none',
  trophy: 'none',
  treasure: 'stacks',
  battle_treasure: 'quality',
  token: 'stacks',
  misc: 'stacks',
  attunement_gem: 'stacks',
  upgrade: 'none',
  reagent: 'stacks',
  life_essence: 'none',
  device: 'quality',
  ore_extractor: 'quality',
  manual: 'none',
  pillar_pattern: 'none',
  local_map: 'none',
};

/**
 * Resolve the perfection effect that actually applies when this recipe is crafted.
 *
 * Mirrors the rule in RecipesComponent / CraftingScreen: a 'stacks' effect on a
 * perfect item with stacks === 1 is forced to 'none'. The base stacks being 1
 * means every perfection tier above the bonus baseline floors back to 1 (e.g.
 * floor(1 * 1.2) === 1), so the recipe never grants extra copies and the
 * crafting UI must not advertise a per-star quantity bonus it cannot deliver.
 */
export const getEffectivePerfectionEffect = (recipe: RecipeItem): 'none' | 'quality' | 'stacks' => {
  const baseEffect =
    recipe.perfectionEffectOverride ??
    (recipe.perfectItem?.kind ? recipePerfectionEffect[recipe.perfectItem.kind] : 'none');
  if (baseEffect === 'stacks' && recipe.perfectItem?.stacks === 1) {
    return 'none';
  }
  return baseEffect;
};

/**
 * Whether the harmony card should advertise a per-star quantity bonus for a
 * recipe. Only true when crafting actually grants extra stacks, i.e. the
 * effective perfection effect is 'stacks'.
 */
export const showHarmonyQuantityBonus = (recipe: RecipeItem): boolean =>
  getEffectivePerfectionEffect(recipe) === 'stacks';

export const supportsSublimeCraft = (recipe: RecipeItem): boolean => {
  if (recipe.sublimeItem) return true;
  const effect = getEffectivePerfectionEffect(recipe);
  return (
    effect === 'stacks' ||
    (effect === 'quality' && hasCraftedHarmonyEffect(recipe.perfectItem, recipe.harmonyTypeOverride))
  );
};

/** Instant sublime crafts require extra stacks or identical results across all
 * harmonies, regardless of item kind. */
export const supportsInstantSublimeCraft = (recipe: RecipeItem): boolean => {
  const item = recipe.sublimeItem;
  return (
    item !== undefined &&
    (getEffectivePerfectionEffect(recipe) === 'stacks' || allHarmoniesHaveSameEffect(item))
  );
};
