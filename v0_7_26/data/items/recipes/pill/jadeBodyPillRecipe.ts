import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { aegisDistillation } from '../../material/distillations';
import { vividScaleAsh } from '../../material/refinedMonsterParts';
import {
  jadeBodyPillMap,
  jadeBodyPillPlusMap,
  jadeBodyPillSMap,
} from '../../pills/combatPills/jadeBodyPill';

export const jadeBodyPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: 'Jade Body Pill (V) Recipe',
  description: 'The recipe for a Jade Body Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...jadeBodyPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...jadeBodyPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...jadeBodyPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: aegisDistillation,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const jadeBodyPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: 'Jade Body Pill (VI) Recipe',
  description: 'The recipe for a Jade Body Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...jadeBodyPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...jadeBodyPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...jadeBodyPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: vividScaleAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'medium',
};

export const jadeBodyPillRecipes: RecipeItem[] = [jadeBodyPillRecipeV, jadeBodyPillRecipeVI];
