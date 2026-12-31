import { RecipeItem } from '../../../../types/item';
import { hardClaw, marbledClaw, smallClaw, vividClaw } from '../../material/claw';
import { bloodIron, ironOre } from '../../material/iron';

import icon from '../../../../assets/item/recipe/blankRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { zongshiIngot } from '../../material/zongshiIngot';
import { hardScale, marbledScale, vividScale } from '../../material/scale';
import { marbledFur, vividFur } from '../../material/fur';

export const artefactBlankIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.bodyForging,
  perfectItem: { ...artefactBlankMap.bodyForging, stacks: 2 },
  ingredients: [
    {
      item: ironOre,
      quantity: 3,
    },
    {
      item: smallClaw,
      quantity: 3,
    },
  ],
  name: 'Artefact Blank (I) Recipe',
  description: 'A recipe for an Artefact Blank (I)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.meridianOpening,
  perfectItem: { ...artefactBlankMap.meridianOpening, stacks: 2 },
  ingredients: [
    {
      item: ironOre,
      quantity: 9,
    },
    {
      item: smallClaw,
      quantity: 9,
    },
  ],
  name: 'Artefact Blank (II) Recipe',
  description: 'A recipe for an Artefact Blank (II)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.qiCondensation,
  perfectItem: { ...artefactBlankMap.qiCondensation, stacks: 2 },
  ingredients: [
    {
      item: bloodIron,
      quantity: 3,
    },
    {
      item: hardClaw,
      quantity: 3,
    },
  ],
  name: 'Artefact Blank (III) Recipe',
  description: 'A recipe for an Artefact Blank (III)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.coreFormation,
  perfectItem: { ...artefactBlankMap.coreFormation, stacks: 2 },
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 2,
    },
    {
      item: hardScale,
      quantity: 3,
    },
    {
      item: hardClaw,
      quantity: 9,
    },
  ],
  name: 'Artefact Blank (IV) Recipe',
  description: 'A recipe for an Artefact Blank (IV)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.pillarCreation,
  perfectItem: { ...artefactBlankMap.pillarCreation, stacks: 2 },
  ingredients: [
    {
      item: marbledFur,
      quantity: 2,
    },
    {
      item: marbledScale,
      quantity: 2,
    },
    {
      item: marbledClaw,
      quantity: 5,
    },
  ],
  name: 'Artefact Blank (V) Recipe',
  description: 'A recipe for an Artefact Blank (V)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: artefactBlankMap.lifeFlourishing,
  perfectItem: { ...artefactBlankMap.lifeFlourishing, stacks: 2 },
  ingredients: [
    {
      item: vividFur,
      quantity: 2,
    },
    {
      item: vividScale,
      quantity: 2,
    },
    {
      item: vividClaw,
      quantity: 5,
    },
  ],
  name: 'Artefact Blank (VI) Recipe',
  description: 'A recipe for an Artefact Blank (VI)',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const artefactBlankRecipes = [
  artefactBlankIRecipe,
  artefactBlankIIRecipe,
  artefactBlankIIIRecipe,
  artefactBlankIVRecipe,
  artefactBlankVRecipe,
  artefactBlankVIRecipe,
];
