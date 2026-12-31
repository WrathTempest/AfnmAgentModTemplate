import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { poolPillMap, poolPillPlusMap, poolPillSMap } from '../../pills/craftingPills/poolPill';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { forgePillPrimer } from '../../material/forgePillPrimer';
import { condensedQiElixirMap } from '../../elixir/condensedQiElixir';
import { distillationVialIII, distillationVialV } from '../../material/distillationVial';
import { whisperfrost } from '../../material/whisperfrost';
import { firmamentSeed } from '../../material/firmamentSeed';
import { refinementCrucible } from '../../material/distillationVial';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';

export const poolPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${poolPillMap.bodyForging.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...poolPillMap.bodyForging, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.bodyForging, stacks: 3 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: condensedQiElixirMap.bodyForging,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${poolPillMap.meridianOpening.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...poolPillMap.meridianOpening, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: condensedQiElixirMap.meridianOpening,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${poolPillMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...poolPillMap.qiCondensation, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 4,
    },
    {
      item: condensedQiElixirMap.qiCondensation,
      quantity: 1,
    },
    {
      item: distillationVialIII,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${poolPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...poolPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...poolPillSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: forgePillPrimer,
      quantity: 1,
    },
    {
      item: condensedQiElixirMap.coreFormation,
      quantity: 1,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${poolPillMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...poolPillMap.pillarCreation, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...poolPillSMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: whisperfrost,
      quantity: 1,
    },
    {
      item: condensedQiElixirMap.pillarCreation,
      quantity: 1,
    },
    {
      item: distillationVialV,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${poolPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${poolPillMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...poolPillMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...poolPillPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...poolPillSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: firmamentSeed,
      quantity: 1,
    },
    {
      item: condensedQiElixirMap.lifeFlourishing,
      quantity: 1,
    },
    {
      item: refinementCrucible,
      quantity: 2,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const poolPillRecipes = [
  poolPillRecipeI,
  poolPillRecipeII,
  poolPillRecipeIII,
  poolPillRecipeIV,
  poolPillRecipeV,
  poolPillRecipeVI,
];
