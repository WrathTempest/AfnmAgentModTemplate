import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { stormlordRaimentIII, stormlordRaimentPlusIII } from '../../clothing/stormlordRaiment';
import { armourBlankMap } from '../../material/armourBlank';
import { shimmeringCopperite } from '../../material/copper';
import { stormOrb } from '../../material/stormOrb';

export const stormlordRaimentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...stormlordRaimentIII,
    stacks: 1,
  },
  perfectItem: {
    ...stormlordRaimentPlusIII,
    stacks: 1,
  },
  ingredients: [
    { item: armourBlankMap.qiCondensation, quantity: 1 },
    { item: shimmeringCopperite, quantity: 3 },
    { item: stormOrb, quantity: 1 },
  ],
  name: `${stormlordRaimentIII.name} Recipe`,
  description: `A recipe for a ${stormlordRaimentIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const stormlordRaimentRecipes = [stormlordRaimentIIIRecipe];
