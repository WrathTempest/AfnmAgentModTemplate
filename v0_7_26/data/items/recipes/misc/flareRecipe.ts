import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import { flare } from '../../flares/flares';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { flashBloom, lesserFlashBloom } from '../../material/flashBloom';
import { getMineFlareCost } from '../../../../util/getMineFlareCost';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { celestialBlossom } from '../../material/celestialBlossom';
import { starryOrchid } from '../../material/starryOrchid';
import { bloomingBrilliance } from '../../material/bloomingBrilliance';
import { furyDistillation } from '../../material/distillations';

export const flareRecipeII: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...flare,
    stacks: getMineFlareCost('meridianOpening', 'Late') * 2,
  },
  perfectItem: {
    ...flare,
    stacks: getMineFlareCost('meridianOpening', 'Late') * 4,
  },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 10,
    },
    {
      item: lesserFlashBloom,
      quantity: 1,
    },
  ],
  name: 'Yinying Flare Recipe',
  description: 'A recipe for Yinying Flares, using Meridian Opening ingredients.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  valueTier: 0,
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const flareRecipeIII: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...flare,
    stacks: getMineFlareCost('qiCondensation', 'Late') * 3,
  },
  perfectItem: {
    ...flare,
    stacks: getMineFlareCost('qiCondensation', 'Late') * 6,
  },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 5,
    },
    {
      item: flashBloom,
      quantity: 1,
    },
  ],
  name: 'Yinying Flare Recipe (III)',
  description: 'A recipe for Yinying Flares, using Qi Condensation ingredients.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const flareRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...flare,
    stacks: getMineFlareCost('coreFormation', 'Late') * 3,
  },
  perfectItem: {
    ...flare,
    stacks: getMineFlareCost('coreFormation', 'Late') * 6,
  },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: celestialBlossom,
      quantity: 2,
    },
    {
      item: starryOrchid,
      quantity: 1,
    },
  ],
  name: 'Yinying Flare Recipe (IV)',
  description: 'A recipe for Yinying Flares, using Core Formation ingredients.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const flareRecipeV: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...flare,
    stacks: getMineFlareCost('pillarCreation', 'Late') * 3,
  },
  perfectItem: {
    ...flare,
    stacks: getMineFlareCost('pillarCreation', 'Late') * 6,
  },
  ingredients: [
    {
      item: bloomingBrilliance,
      quantity: 1,
    },
    {
      item: furyDistillation,
      quantity: 1,
    },
  ],
  name: 'Yinying Flare Recipe (V)',
  description: 'A recipe for Yinying Flares, using Pillar Creation ingredients.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
};

export const flareRecipes = [flareRecipeII, flareRecipeIII, flareRecipeIV, flareRecipeV];
