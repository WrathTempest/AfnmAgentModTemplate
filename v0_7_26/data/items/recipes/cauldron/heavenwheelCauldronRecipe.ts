import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  heavenwheelCauldron,
  heavenwheelCauldronPlus,
  heavenwheelCauldronS,
} from '../../cauldron/heavenwheelCauldron';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividClawEssence, vividScaleEssence } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const heavenwheelCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...heavenwheelCauldron, stacks: 1 },
  perfectItem: { ...heavenwheelCauldronPlus, stacks: 1 },
  sublimeItem: { ...heavenwheelCauldronS, stacks: 1 },
  ingredients: [
    { item: vividClawEssence, quantity: 9 },
    { item: vividScaleEssence, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${heavenwheelCauldron.name} Recipe`,
  description: `A recipe for a ${heavenwheelCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
