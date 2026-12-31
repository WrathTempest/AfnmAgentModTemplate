import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { soulMarrow } from '../../material/soulMarrow';
import { vividBoneAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import {
  soulMendingPillMap,
  soulMendingPillPlusMap,
  soulMendingPillSMap,
} from '../../pills/combatPills/soulMendingPill';

export const soulMendingPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${soulMendingPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${soulMendingPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  baseItem: { ...soulMendingPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...soulMendingPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...soulMendingPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: soulMarrow, quantity: 2 },
    { item: vividBoneAsh, quantity: 2 },
    { item: livingSpiritGrass, quantity: 2 },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};
