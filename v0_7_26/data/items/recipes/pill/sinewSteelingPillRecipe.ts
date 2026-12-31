import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { spiritSinew } from '../../material/spiritSinew';
import { vividScaleAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import {
  sinewSteelingPillMap,
  sinewSteelingPillPlusMap,
  sinewSteelingPillSMap,
} from '../../pills/combatPills/sinewSteelingPill';

export const sinewSteelingPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${sinewSteelingPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${sinewSteelingPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  baseItem: { ...sinewSteelingPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...sinewSteelingPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...sinewSteelingPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: spiritSinew, quantity: 2 },
    { item: vividScaleAsh, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};
