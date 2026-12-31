import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  eclipsePetalMantle,
  eclipsePetalMantlePlus,
  eclipsePetalMantleS,
} from '../../clothing/eclipsePetalMantle';
import { clothingBlankMap } from '../../material/clothingBlank';
import { dualityShard } from '../../material/dualityShard';
import { gravitysilk } from '../../material/gravitySilk';
import { nebulaFern } from '../../material/nebulaFern';

export const eclipsePetalMantleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: eclipsePetalMantle,
  perfectItem: eclipsePetalMantlePlus,
  sublimeItem: eclipsePetalMantleS,
  ingredients: [
    { item: dualityShard, quantity: 1 },
    { item: nebulaFern, quantity: 3 },
    { item: gravitysilk, quantity: 2 },
    { item: clothingBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${eclipsePetalMantle.name} Recipe`,
  description: `A recipe for a ${eclipsePetalMantle.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
