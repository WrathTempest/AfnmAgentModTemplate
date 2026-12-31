import { RecipeItem } from '../../../../types';
import {
  inscribedSlipII,
  inscribedSlipIII,
  inscribedSlipIV,
} from '../../combatConsumables/throwables/inscribedSlip';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { netherJade, pureDragonJade } from '../../material/jade';
import { thickHide, thinHide } from '../../material/hide';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';

export const inscribedSlipRecipeII: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...inscribedSlipII, stacks: 1 },
  perfectItem: { ...inscribedSlipII, stacks: 3 },
  realmProgress: 'Early',
  difficulty: 'medium',
  ingredients: [
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: netherJade,
      quantity: 2,
    },
    {
      item: thinHide,
      quantity: 4,
    },
  ],
  name: 'Inscribed Slip Recipe',
  description: `A recipe for an ${inscribedSlipII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const inscribedSlipRecipeIII: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...inscribedSlipIII, stacks: 1 },
  perfectItem: { ...inscribedSlipIII, stacks: 3 },
  realmProgress: 'Early',
  difficulty: 'medium',
  ingredients: [
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: pureDragonJade,
      quantity: 2,
    },
    {
      item: thickHide,
      quantity: 4,
    },
  ],
  name: 'Inscribed Slip Recipe (III)',
  description: `A recipe for an ${inscribedSlipIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const inscribedSlipRecipeIV: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...inscribedSlipIV, stacks: 1 },
  perfectItem: { ...inscribedSlipIV, stacks: 3 },
  realmProgress: 'Early',
  difficulty: 'medium',
  ingredients: [
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: pureDragonJade,
      quantity: 4,
    },
    {
      item: thickHide,
      quantity: 6,
    },
    {
      item: resonanceQuartz,
      quantity: 3,
    },
    {
      item: spiritFlameGrass,
      quantity: 3,
    },
  ],
  name: 'Inscribed Slip Recipe (IV)',
  description: `A recipe for an ${inscribedSlipIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const inscribedSlipRecipes = [
  inscribedSlipRecipeII,
  inscribedSlipRecipeIII,
  inscribedSlipRecipeIV,
];
