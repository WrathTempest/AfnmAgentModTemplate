import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/blankRecipe.png';
import { bloodIron, ironOre } from '../../material/iron';
import { hardBone, marbledBone, smallBone, vividBone } from '../../material/bone';
import { armourBlankMap } from '../../material/armourBlank';
import { hardScale, marbledScale, vividScale } from '../../material/scale';
import { hardClaw, marbledClaw, vividClaw } from '../../material/claw';

export const armourBlankIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.bodyForging,
  perfectItem: { ...armourBlankMap.bodyForging, stacks: 2 },
  ingredients: [
    {
      item: ironOre,
      quantity: 3,
    },
    {
      item: smallBone,
      quantity: 3,
    },
  ],
  name: 'Armour Blank (I) Recipe',
  description: 'A recipe for an Armour Blank (I)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.meridianOpening,
  perfectItem: { ...armourBlankMap.meridianOpening, stacks: 2 },
  ingredients: [
    {
      item: ironOre,
      quantity: 9,
    },
    {
      item: smallBone,
      quantity: 9,
    },
  ],
  name: 'Armour Blank (II) Recipe',
  description: 'A recipe for an Armour Blank (II)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.qiCondensation,
  perfectItem: { ...armourBlankMap.qiCondensation, stacks: 2 },
  ingredients: [
    {
      item: bloodIron,
      quantity: 3,
    },
    {
      item: hardBone,
      quantity: 3,
    },
  ],
  name: 'Armour Blank (III) Recipe',
  description: 'A recipe for an Armour Blank (III)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.coreFormation,
  perfectItem: { ...armourBlankMap.coreFormation, stacks: 2 },
  ingredients: [
    {
      item: hardClaw,
      quantity: 2,
    },
    {
      item: hardScale,
      quantity: 4,
    },
    {
      item: hardBone,
      quantity: 9,
    },
  ],
  name: 'Armour Blank (IV) Recipe',
  description: 'A recipe for an Armour Blank (IV)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.pillarCreation,
  perfectItem: { ...armourBlankMap.pillarCreation, stacks: 2 },
  ingredients: [
    {
      item: marbledClaw,
      quantity: 1,
    },
    {
      item: marbledScale,
      quantity: 3,
    },
    {
      item: marbledBone,
      quantity: 5,
    },
  ],
  name: 'Armour Blank (V) Recipe',
  description: 'A recipe for an Armour Blank (V)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: armourBlankMap.lifeFlourishing,
  perfectItem: { ...armourBlankMap.lifeFlourishing, stacks: 2 },
  ingredients: [
    {
      item: vividClaw,
      quantity: 1,
    },
    {
      item: vividScale,
      quantity: 3,
    },
    {
      item: vividBone,
      quantity: 5,
    },
  ],
  name: 'Armour Blank (VI) Recipe',
  description: 'A recipe for an Armour Blank (VI)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const armourBlankRecipes = [
  armourBlankIRecipe,
  armourBlankIIRecipe,
  armourBlankIIIRecipe,
  armourBlankIVRecipe,
  armourBlankVRecipe,
  armourBlankVIRecipe,
];
