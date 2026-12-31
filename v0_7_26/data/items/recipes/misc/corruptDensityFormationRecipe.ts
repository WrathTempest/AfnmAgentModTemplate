import { RecipeItem } from '../../../../types';
import {
  corruptDensityFormation,
  overwhelmingCorruptDensityFormation,
} from '../../formation/qiDensity/corruptDensityFormation';
import { pressureEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { shadowMote } from '../../material/shadowMote';
import { yinyingGlobule } from '../../material/yinyingGlobule';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';

export const corruptDensityFormationRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Corrupt Density Formation Recipe',
  description: 'The recipe for creatine a Corrupt Density Formation.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: corruptDensityFormation,
  perfectItem: overwhelmingCorruptDensityFormation,
  ingredients: [
    { item: yinyingGlobule, quantity: 1 },
    { item: shadowMote, quantity: 6 },
    { item: pressureEssenceCrystal, quantity: 3 },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};
