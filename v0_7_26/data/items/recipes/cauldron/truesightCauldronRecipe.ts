import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  truesightCauldron,
  truesightCauldronPlus,
  truesightCauldronS,
} from '../../cauldron/truesightCauldron';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { marbledScale } from '../../material/scale';

export const truesightCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...truesightCauldron,
    stacks: 1,
  },
  perfectItem: {
    ...truesightCauldronPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...truesightCauldronS,
    stacks: 1,
  },
  ingredients: [
    { item: eonGlass, quantity: 1 },
    { item: cosmicDroplet, quantity: 3 },
    { item: marbledScale, quantity: 5 },
  ],
  name: `${truesightCauldron.name} Recipe`,
  description: `A recipe for an ${truesightCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
