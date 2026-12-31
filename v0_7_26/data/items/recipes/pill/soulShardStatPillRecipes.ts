import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  heartwoodVitalityPill,
  hollowCoreAcuityPill,
  boundWillPill,
  ossifiedConduitPill,
  hollowReservoirPill,
  glandularInsightPill,
} from '../../pills/consumablePills/soulShardStatPills';
import { heartwoodPulp } from '../../material/heartwoodPulp';
import { memoryGland } from '../../material/memoryGland';
import { hollowCoreFragment } from '../../material/hollowCoreFragment';
import { ossifiedMeridian } from '../../material/ossifiedMeridian';
import { refinementCrucible } from '../../material/distillationVial';
import {
  vividBoneEssence,
  vividScaleEssence,
  vividClawEssence,
  vividHideEssence,
  vividFurEssence,
} from '../../material/refinedMonsterParts';
import { ConsumablePillItem } from '../../../../types/item';

const makeRecipe = (
  pill: ConsumablePillItem,
  ingredients: { item: { name: string }; quantity: number }[],
): RecipeItem => ({
  kind: 'recipe',
  name: `${pill.name} Recipe`,
  description: `A recipe for a ${pill.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  baseItem: { ...pill, stacks: 1 },
  perfectItem: { ...pill, stacks: 1 },
  sublimeItem: { ...pill, stacks: 2 },
  ingredients: ingredients as RecipeItem['ingredients'],
  realmProgress: 'Late',
  difficulty: 'hard',
});

export const heartwoodVitalityPillRecipe = makeRecipe(heartwoodVitalityPill, [
  { item: heartwoodPulp, quantity: 1 },
  { item: memoryGland, quantity: 1 },
  { item: vividBoneEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const hollowCoreAcuityPillRecipe = makeRecipe(hollowCoreAcuityPill, [
  { item: hollowCoreFragment, quantity: 1 },
  { item: ossifiedMeridian, quantity: 1 },
  { item: vividScaleEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const boundWillPillRecipe = makeRecipe(boundWillPill, [
  { item: memoryGland, quantity: 1 },
  { item: ossifiedMeridian, quantity: 1 },
  { item: vividClawEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const ossifiedConduitPillRecipe = makeRecipe(ossifiedConduitPill, [
  { item: ossifiedMeridian, quantity: 1 },
  { item: heartwoodPulp, quantity: 1 },
  { item: vividHideEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const hollowReservoirPillRecipe = makeRecipe(hollowReservoirPill, [
  { item: hollowCoreFragment, quantity: 1 },
  { item: memoryGland, quantity: 1 },
  { item: vividFurEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const glandularInsightPillRecipe = makeRecipe(glandularInsightPill, [
  { item: memoryGland, quantity: 1 },
  { item: heartwoodPulp, quantity: 1 },
  { item: vividBoneEssence, quantity: 3 },
  { item: refinementCrucible, quantity: 1 },
]);

export const soulShardStatPillRecipes = [
  heartwoodVitalityPillRecipe,
  hollowCoreAcuityPillRecipe,
  boundWillPillRecipe,
  ossifiedConduitPillRecipe,
  hollowReservoirPillRecipe,
  glandularInsightPillRecipe,
];
