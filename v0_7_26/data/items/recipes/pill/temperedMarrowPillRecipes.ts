import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ConsumablePillItem, RecipeItem } from '../../../../types/item';
import {
  ironfleshPill,
  keenEyePill,
  sinewForgePill,
  openChannelPill,
  deepCisternPill,
  clearInsightPill,
} from '../../pills/consumablePills/temperedMarrowPills';
import { temperedMarrow } from '../../material/temperedMarrow';
import { spiritCoreMap } from '../../material/spiritCore';

/* One recipe per physical stat, every one of them spending a Tempered Marrow Drop. All six are locked
 * behind researching the marrow itself, so a first win teaches the whole set at once and every
 * win after that is another point to place. */

const makeRecipe = (pill: ConsumablePillItem): RecipeItem => ({
  kind: 'recipe',
  name: `${pill.name} Recipe`,
  description: `A recipe for a ${pill.name}.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  baseItem: { ...spiritCoreMap.coreFormation, stacks: 1 },
  perfectItem: { ...temperedMarrow, stacks: 1 },
  sublimeItem: { ...pill, stacks: 1 },
  ingredients: [
    { item: temperedMarrow, quantity: 1 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
  ],
  realmProgress: 'Late',
  difficulty: 'extreme',
  displaySublime: true,
  forceSublimeCrafting: true,
});

export const ironfleshPillRecipe = makeRecipe(ironfleshPill);
export const keenEyePillRecipe = makeRecipe(keenEyePill);
export const sinewForgePillRecipe = makeRecipe(sinewForgePill);
export const openChannelPillRecipe = makeRecipe(openChannelPill);
export const deepCisternPillRecipe = makeRecipe(deepCisternPill);
export const clearInsightPillRecipe = makeRecipe(clearInsightPill);

export const temperedMarrowPillRecipes = [
  ironfleshPillRecipe,
  keenEyePillRecipe,
  sinewForgePillRecipe,
  openChannelPillRecipe,
  deepCisternPillRecipe,
  clearInsightPillRecipe,
];
