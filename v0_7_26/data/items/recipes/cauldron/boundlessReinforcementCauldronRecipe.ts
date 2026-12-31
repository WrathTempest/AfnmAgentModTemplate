import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  boundlessReinforcementCauldron,
  boundlessReinforcementCauldronPlus,
  boundlessReinforcementCauldronS,
} from '../../cauldron/boundlessReinforcementCauldron';
import { artefactBlankMap } from '../../material/artefactBlank';
import { vividScaleEssence, vividBoneEssence } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const boundlessReinforcementCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...boundlessReinforcementCauldron, stacks: 1 },
  perfectItem: { ...boundlessReinforcementCauldronPlus, stacks: 1 },
  sublimeItem: { ...boundlessReinforcementCauldronS, stacks: 1 },
  ingredients: [
    { item: vividScaleEssence, quantity: 9 },
    { item: vividBoneEssence, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${boundlessReinforcementCauldron.name} Recipe`,
  description: `A recipe for a ${boundlessReinforcementCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
