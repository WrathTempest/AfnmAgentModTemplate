import { RecipeItem } from '../../../../types/item';
import { condensedQiElixirMap } from '../../elixir/condensedQiElixir';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, livingSpiritGrass } from '../../material/spiritGrass';
import { vividBoneEssence } from '../../material/refinedMonsterParts';
import { dragoneyeGold } from '../../material/gold';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { spiritDewBud } from '../../material/spiritDewBud';
import { fleshweavingDistillation } from '../../material/distillations';

export const elixirIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...condensedQiElixirMap.qiCondensation,
    stacks: 1,
  },
  perfectItem: {
    ...condensedQiElixirMap.qiCondensation,
    stacks: 2,
  },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 6,
    },
    {
      item: dragoneyeGold,
      quantity: 1,
    },
  ],
  name: `${condensedQiElixirMap.qiCondensation.name} Recipe`,
  description: `A recipe for a ${condensedQiElixirMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const elixirIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...condensedQiElixirMap.coreFormation,
    stacks: 1,
  },
  perfectItem: {
    ...condensedQiElixirMap.coreFormation,
    stacks: 2,
  },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 6,
    },
    {
      item: moonmeldDistillation,
      quantity: 1,
    },
  ],
  name: `${condensedQiElixirMap.coreFormation.name} Recipe`,
  description: `A recipe for a ${condensedQiElixirMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const elixirVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...condensedQiElixirMap.pillarCreation,
    stacks: 1,
  },
  perfectItem: {
    ...condensedQiElixirMap.pillarCreation,
    stacks: 2,
  },
  ingredients: [
    {
      item: spiritDewBud,
      quantity: 4,
    },
    {
      item: fleshweavingDistillation,
      quantity: 1,
    },
  ],
  name: `${condensedQiElixirMap.pillarCreation.name} Recipe`,
  description: `A recipe for a ${condensedQiElixirMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const elixirVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...condensedQiElixirMap.lifeFlourishing,
    stacks: 1,
  },
  perfectItem: {
    ...condensedQiElixirMap.lifeFlourishing,
    stacks: 2,
  },
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 4,
    },
    {
      item: vividBoneEssence,
      quantity: 1,
    },
  ],
  name: `${condensedQiElixirMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for a ${condensedQiElixirMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const elixirRecipes = [elixirIIIRecipe, elixirIVRecipe, elixirVRecipe, elixirVIRecipe];
