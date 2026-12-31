import icon from '../../../../assets/item/recipe/talismanRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { sanguineCrystal } from '../../material/sanguineCrystal';
import { spiritCoreMap } from '../../material/spiritCore';
import { talismanBlankMap } from '../../material/talismanBlank';
import {
  hemomancersSeal,
  hemomancersSealPlus,
  hemomancersSealS,
} from '../../talisman/hemomancersSeal';

export const hemomancersSealRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: hemomancersSeal,
  perfectItem: hemomancersSealPlus,
  sublimeItem: hemomancersSealS,
  ingredients: [
    { item: sanguineCrystal, quantity: 1 },
    { item: crimsonDewFlower, quantity: 10 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: talismanBlankMap.coreFormation, quantity: 1 },
  ],
  name: `${hemomancersSeal.name} Recipe`,
  description: `A recipe for a ${hemomancersSeal.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
