import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  blossomfallRobe,
  blossomfallRobePlus,
  blossomfallRobeS,
} from '../../clothing/blossomfallRobe';
import { clothingBlankMap } from '../../material/clothingBlank';
import { gravitysilk } from '../../material/gravitySilk';
import { petalOfDevastation } from '../../material/petalOfDevastation';
import { thirstingFibers } from '../../material/thirstingFibers';

export const blossomfallRobeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: blossomfallRobe,
  perfectItem: blossomfallRobePlus,
  sublimeItem: blossomfallRobeS,
  ingredients: [
    { item: petalOfDevastation, quantity: 1 },
    { item: thirstingFibers, quantity: 10 },
    { item: gravitysilk, quantity: 2 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${blossomfallRobe.name} Recipe`,
  description: `A recipe for a ${blossomfallRobe.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
