import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { dragonSinew } from '../../material/dragonSinew';
import {
  sinewBoundPlating,
  sinewBoundPlatingPlus,
  sinewBoundPlatingS,
} from '../../clothing/sinewBoundPlating';
import { vividBoneShard, vividScaleEssence } from '../../material/refinedMonsterParts';
import { spiritCoreMap } from '../../material/spiritCore';

export const sinewBoundPlatingRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sinewBoundPlating, stacks: 1 },
  perfectItem: { ...sinewBoundPlatingPlus, stacks: 1 },
  sublimeItem: { ...sinewBoundPlatingS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    { item: dragonSinew, quantity: 1 },
    { item: vividScaleEssence, quantity: 3 },
    { item: vividBoneShard, quantity: 5 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${sinewBoundPlating.name} Recipe`,
  description: `A recipe for a ${sinewBoundPlating.name}, suitable for a Life Flourishing cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};
