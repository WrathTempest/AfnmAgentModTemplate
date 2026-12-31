import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { stellarFurnace, stellarFurnacePlus, stellarFurnaceS } from '../../cauldron/stellarFurnace';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const stellarFurnaceRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...stellarFurnace,
    stacks: 1,
  },
  perfectItem: {
    ...stellarFurnacePlus,
    stacks: 1,
  },
  sublimeItem: {
    ...stellarFurnaceS,
    stacks: 1,
  },
  ingredients: [
    { item: eonGlass, quantity: 1 },
    { item: cosmicDroplet, quantity: 3 },
    { item: orichalcumIngot, quantity: 5 },
  ],
  name: `${stellarFurnace.name} Recipe`,
  description: `A recipe for an ${stellarFurnace.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
