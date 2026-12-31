import { RecipeItem } from '../../../../types';
import {
  reinforcementTalismanIII,
  reinforcementTalismanPlusIII,
} from '../../talisman/reinforcementTalisman';
import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { talismanBlankMap } from '../../material/talismanBlank';
import { bloodIron } from '../../material/iron';

export const reinforcementTalismanIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: reinforcementTalismanIII,
  perfectItem: reinforcementTalismanPlusIII,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    {
      item: congealedBloodDrop,
      quantity: 1,
    },
    {
      item: talismanBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: bloodIron,
      quantity: 1,
    },
  ],
  name: 'Reinforcement Talisman (III) Recipe',
  description:
    'A recipe for a Reinforcement Talisman (III), suitable for a Qi Condensation cultivator.',
  icon,
  stacks: 0,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const reinforcementTalismanRecipes = [reinforcementTalismanIIIRecipe];
