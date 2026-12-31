import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/blankRecipe.png';
import { hardClaw, marbledClaw, smallClaw, vividClaw } from '../../material/claw';
import { hardScale, marbledScale, smallScale, vividScale } from '../../material/scale';
import { talismanBlankMap } from '../../material/talismanBlank';

export const talismanBlankIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.bodyForging,
  perfectItem: { ...talismanBlankMap.bodyForging, stacks: 2 },
  ingredients: [
    {
      item: smallClaw,
      quantity: 3,
    },
    {
      item: smallScale,
      quantity: 3,
    },
  ],
  name: 'Talisman Blank (I) Recipe',
  description: 'A recipe for a Talisman Blank (I)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.meridianOpening,
  perfectItem: { ...talismanBlankMap.meridianOpening, stacks: 2 },
  ingredients: [
    {
      item: smallClaw,
      quantity: 9,
    },
    {
      item: smallScale,
      quantity: 9,
    },
  ],
  name: 'Talisman Blank (II) Recipe',
  description: 'A recipe for a Talisman Blank (II)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.qiCondensation,
  perfectItem: { ...talismanBlankMap.qiCondensation, stacks: 2 },
  ingredients: [
    {
      item: hardClaw,
      quantity: 3,
    },
    {
      item: hardScale,
      quantity: 3,
    },
  ],
  name: 'Talisman Blank (III) Recipe',
  description: 'A recipe for a Talisman Blank (III)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.coreFormation,
  perfectItem: { ...talismanBlankMap.coreFormation, stacks: 2 },
  ingredients: [
    {
      item: hardClaw,
      quantity: 9,
    },
    {
      item: hardScale,
      quantity: 9,
    },
  ],
  name: 'Talisman Blank (IV) Recipe',
  description: 'A recipe for a Talisman Blank (IV)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.pillarCreation,
  perfectItem: { ...talismanBlankMap.pillarCreation, stacks: 2 },
  ingredients: [
    {
      item: marbledClaw,
      quantity: 5,
    },
    {
      item: marbledScale,
      quantity: 5,
    },
  ],
  name: 'Talisman Blank (V) Recipe',
  description: 'A recipe for a Talisman Blank (V)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: talismanBlankMap.lifeFlourishing,
  perfectItem: { ...talismanBlankMap.lifeFlourishing, stacks: 2 },
  ingredients: [
    {
      item: vividClaw,
      quantity: 5,
    },
    {
      item: vividScale,
      quantity: 5,
    },
  ],
  name: 'Talisman Blank (VI) Recipe',
  description: 'A recipe for a Talisman Blank (VI)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const talismanBlankRecipes = [
  talismanBlankIRecipe,
  talismanBlankIIRecipe,
  talismanBlankIIIRecipe,
  talismanBlankIVRecipe,
  talismanBlankVRecipe,
  talismanBlankVIRecipe,
];
