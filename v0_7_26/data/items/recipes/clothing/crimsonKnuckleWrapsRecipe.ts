import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  crimsonKnuckleWraps,
  crimsonKnuckleWrapsPlus,
  crimsonKnuckleWrapsS,
} from '../../clothing/crimsonKnuckleWraps';
import { clothingBlankMap } from '../../material/clothingBlank';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { sanguineCrystal } from '../../material/sanguineCrystal';
import { thirstingFibers } from '../../material/thirstingFibers';

export const crimsonKnuckleWrapsRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: crimsonKnuckleWraps,
  perfectItem: crimsonKnuckleWrapsPlus,
  sublimeItem: crimsonKnuckleWrapsS,
  ingredients: [
    { item: sanguineCrystal, quantity: 1 },
    { item: thirstingFibers, quantity: 10 },
    { item: crimsonDewFlower, quantity: 10 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${crimsonKnuckleWraps.name} Recipe`,
  description: `A recipe for a ${crimsonKnuckleWraps.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
