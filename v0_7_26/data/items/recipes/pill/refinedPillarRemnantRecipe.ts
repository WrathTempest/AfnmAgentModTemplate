import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { aegisDistillation } from '../../material/distillations';
import {
  refinedPillarRemnantDantianPill,
  refinedPillarRemnantDigestionPill,
  refinedPillarRemnantEyesPill,
  refinedPillarRemnantFleshPill,
  refinedPillarRemnantMeridiansPill,
  refinedPillarRemnantMusclesPill,
} from '../../pills/consumablePills/refinedPillarRemnants';
import { pillarFragment } from '../../treasure/pillarFragment';
import {
  pillarRemnantDantian,
  pillarRemnantDigestion,
  pillarRemnantEyes,
  pillarRemnantFlesh,
  pillarRemnantMeridians,
  pillarRemnantMuscles,
} from '../../material/pillarRemnants';

export const refinedPillarRemnantDantianPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantDantianPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantDantianPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantDantianPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantDantianPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantDantian,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantDigestionPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantDigestionPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantDigestionPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantDigestionPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantDigestionPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantDigestion,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantFleshPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantFleshPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantFleshPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantFleshPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantFleshPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantFlesh,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantMusclesPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantMusclesPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantMusclesPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantMusclesPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantMusclesPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantMuscles,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantMeridiansPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantMeridiansPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantMeridiansPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantMeridiansPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantMeridiansPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantMeridians,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantEyesPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${refinedPillarRemnantEyesPill.name} Recipe`,
  description: `A recipe for a ${refinedPillarRemnantEyesPill.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  displayPerfect: true,
  baseItem: { ...pillarFragment, stacks: 3 },
  perfectItem: { ...refinedPillarRemnantEyesPill, stacks: 1 },
  sublimeItem: { ...refinedPillarRemnantEyesPill, stacks: 2 },
  ingredients: [
    {
      item: pillarRemnantEyes,
      quantity: 1,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const refinedPillarRemnantPillRecipes = [
  refinedPillarRemnantDantianPillRecipe,
  refinedPillarRemnantDigestionPillRecipe,
  refinedPillarRemnantFleshPillRecipe,
  refinedPillarRemnantMusclesPillRecipe,
  refinedPillarRemnantMeridiansPillRecipe,
  refinedPillarRemnantEyesPillRecipe,
];
