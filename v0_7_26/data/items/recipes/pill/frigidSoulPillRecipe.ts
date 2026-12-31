import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  frigidSoulPill,
  frigidSoulPillPlus,
  frigidSoulPillS,
} from '../../pills/craftingPills/frigidSoulPill';
import { starfireOrchid } from '../../material/starfireOrchid';
import { livingSpiritGrass } from '../../material/spiritGrass';
import { vividBoneAsh } from '../../material/refinedMonsterParts';

export const frigidSoulPillRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...frigidSoulPill, stacks: 8 },
  perfectItem: { ...frigidSoulPillPlus, stacks: 8 },
  sublimeItem: { ...frigidSoulPillS, stacks: 8 },
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 8,
    },
    {
      item: starfireOrchid,
      quantity: 4,
    },
    {
      item: vividBoneAsh,
      quantity: 2,
    },
  ],
  name: `${frigidSoulPill.name} Recipe`,
  description: `The recipe for a ${frigidSoulPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
