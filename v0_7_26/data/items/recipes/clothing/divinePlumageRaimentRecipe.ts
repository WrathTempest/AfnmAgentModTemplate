import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  divinePlumageRaiment,
  divinePlumageRaimentPlus,
  divinePlumageRaimentS,
} from '../../clothing/divinePlumageRaiment';
import { clothingBlankMap } from '../../material/clothingBlank';
import { verdantSpringFlax } from '../../material/verdantSpringFlax';
import { divinePlumeEssence } from '../../material/divinePlumeEssence';

export const divinePlumageRaimentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...divinePlumageRaiment,
    stacks: 1,
  },
  perfectItem: {
    ...divinePlumageRaimentPlus,
    stacks: 1,
  },
  sublimeItem: {
    ...divinePlumageRaimentS,
    stacks: 1,
  },
  ingredients: [
    { item: clothingBlankMap.pillarCreation, quantity: 1 },
    { item: divinePlumeEssence, quantity: 1 },
    { item: verdantSpringFlax, quantity: 10 },
  ],
  name: `${divinePlumageRaiment.name} Recipe`,
  description: `A recipe for an ${divinePlumageRaiment.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
