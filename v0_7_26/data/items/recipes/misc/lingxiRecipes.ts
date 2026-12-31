import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { lingxiPillBroken, lingxiPillPlus } from '../../treasure/lingxiPill';
import { pureDragonJade } from '../../material/jade';
import { etheriteEssence } from '../../material/etheriteEssence';
import { mysticalEcho, mysticalWisp } from '../../material/mysticalEcho';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
} from '../../material/pressureEssenceCrystal';
import { spiritDewBud } from '../../material/spiritDewBud';
import { neutralCondition } from '../../../crafting/conditions';

export const lingxi3Recipe: RecipeItem = {
  kind: 'recipe',
  name: `Lingxi Pill (III) Recipe`,
  description: "Lingxi's experimental pill recipe.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  baseItem: { ...lingxiPillBroken, stacks: 1 },
  perfectItem: { ...lingxiPillPlus, stacks: 1 },
  displayPerfect: true,
  hideFromCompendium: true,
  ingredients: [
    {
      item: pureDragonJade,
      quantity: 1,
    },
    {
      item: etheriteEssence,
      quantity: 1,
    },
    {
      item: mysticalEcho,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
  conditionEffectOverride: neutralCondition,
  harmonyTypeOverride: 'alchemical',
};

export const lingxi4Recipe: RecipeItem = {
  kind: 'recipe',
  name: `Lingxi Pill (IV) Recipe`,
  description: "Lingxi's experimental pill recipe.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  baseItem: { ...lingxiPillBroken, stacks: 1 },
  perfectItem: { ...lingxiPillPlus, stacks: 1 },
  sublimeItem: { ...lingxiPillPlus, stacks: 1 },
  displayPerfect: true,
  hideFromCompendium: true,
  ingredients: [
    {
      item: pressureEssenceCrystal,
      quantity: 1,
    },
    {
      item: etheriteEssence,
      quantity: 1,
    },
    {
      item: mysticalEcho,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
  conditionEffectOverride: neutralCondition,
  harmonyTypeOverride: 'alchemical',
};

export const lingxi5Recipe: RecipeItem = {
  kind: 'recipe',
  name: `Lingxi Pill (V) Recipe`,
  description: "Lingxi's experimental pill recipe.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  baseItem: { ...lingxiPillBroken, stacks: 1 },
  perfectItem: { ...lingxiPillPlus, stacks: 1 },
  sublimeItem: { ...lingxiPillPlus, stacks: 1 },
  displayPerfect: true,
  hideFromCompendium: true,
  ingredients: [
    {
      item: crushingEssenceCrystal,
      quantity: 1,
    },
    {
      item: spiritDewBud,
      quantity: 1,
    },
    {
      item: mysticalWisp,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
  conditionEffectOverride: neutralCondition,
  harmonyTypeOverride: 'alchemical',
};

export const lingxiRecipes = [lingxi3Recipe, lingxi4Recipe, lingxi5Recipe];
