import { RecipeItem } from '../../../../types';
import { getMineFlareCost } from '../../../../util/getMineFlareCost';
import { bloomwardFlare } from '../../flares/bloomwardFlare';
import { furyDistillation } from '../../material/distillations';
import { jadeSpore, jadeSporeling } from '../../material/jadeSpore';
import { vividBoneEssence, vividBoneShard } from '../../material/refinedMonsterParts';
import { flareRecipeV } from './flareRecipe';

export const bloomwardFlareRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...bloomwardFlare,
    stacks: getMineFlareCost('pillarCreation', 'Late') * 3,
  },
  perfectItem: {
    ...bloomwardFlare,
    stacks: getMineFlareCost('pillarCreation', 'Late') * 6,
  },
  ingredients: [
    {
      item: jadeSporeling,
      quantity: 3,
    },
    {
      item: furyDistillation,
      quantity: 1,
    },
  ],
  name: 'Bloomward Flare Recipe (V)',
  description: 'A recipe for Bloomward Flares, using Pillar Creation ingredients.',
  icon: flareRecipeV.icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const bloomwardFlareRecipeVI: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...bloomwardFlare,
    stacks: getMineFlareCost('lifeFlourishing', 'Late') * 3,
  },
  perfectItem: {
    ...bloomwardFlare,
    stacks: getMineFlareCost('lifeFlourishing', 'Late') * 6,
  },
  ingredients: [
    {
      item: jadeSpore,
      quantity: 3,
    },
    {
      item: vividBoneEssence,
      quantity: 1,
    },
    {
      item: vividBoneShard,
      quantity: 1,
    },
  ],
  name: 'Bloomward Flare Recipe (VI)',
  description: 'A recipe for Bloomward Flares, using Life Flourishing ingredients.',
  icon: flareRecipeV.icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const bloomwardFlareRecipes = [bloomwardFlareRecipeV, bloomwardFlareRecipeVI];
