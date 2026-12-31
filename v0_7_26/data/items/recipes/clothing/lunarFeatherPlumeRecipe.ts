import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { lunarFeather } from '../../material/lunarFeather';
import {
  lunarFeatherPlume,
  lunarFeatherPlumePlus,
  lunarFeatherPlumeS,
} from '../../clothing/lunarFeatherPlume';
import { vividBoneEssence, vividScaleShard } from '../../material/refinedMonsterParts';
import { spiritCoreMap } from '../../material/spiritCore';

export const lunarFeatherPlumeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...lunarFeatherPlume, stacks: 1 },
  perfectItem: { ...lunarFeatherPlumePlus, stacks: 1 },
  sublimeItem: { ...lunarFeatherPlumeS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    { item: lunarFeather, quantity: 1 },
    { item: vividBoneEssence, quantity: 3 },
    { item: vividScaleShard, quantity: 5 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${lunarFeatherPlume.name} Recipe`,
  description: `A recipe for a ${lunarFeatherPlume.name}, suitable for a Life Flourishing cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
