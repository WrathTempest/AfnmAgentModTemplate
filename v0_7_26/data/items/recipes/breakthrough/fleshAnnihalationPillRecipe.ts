import { RecipeItem } from '../../../../types/item';
import { flaringYangBud } from '../../material/flaringYangBud';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import recipeIcon from '../../../../assets/item/recipe/breakthroughRecipe.png';
import {
  fleshAnnihalationPill,
  fleshIncinerationPill,
  fleshMoldingPill,
} from '../../breakthrough/bodyForgingPill';
import { longTrialAsh } from '../../treasure/longTrialResults';
import { netherJade } from '../../material/jade';
import { oceanNephrite } from '../../material/nephrite';
import { lesserYuheHerb } from '../../material/yuheHerb';
import { spiritCoreMap } from '../../material/spiritCore';

export const fleshMoldingPillRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: fleshMoldingPill,
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 10,
    },
    {
      item: lesserYuheHerb,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 2,
    },
    {
      item: spiritCoreMap.bodyForging,
      quantity: 1,
    },
  ],
  displayPerfect: true,
  name: 'Flesh Molding Pill Recipe',
  description: 'The recipe for a Flesh Moulding Pill',
  icon: recipeIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  valueTier: 0,
};

export const fleshIncinerationPillRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: fleshIncinerationPill,
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 15,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
    {
      item: netherJade,
      quantity: 1,
    },
  ],
  displayPerfect: true,
  name: 'Flesh Incineration Pill Recipe',
  description: 'The recipe for a Flesh Incineration Pill',
  icon: recipeIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  valueTier: 0,
};

export const fleshAnnihalationPillRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: longTrialAsh,
  perfectItem: fleshAnnihalationPill,
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 20,
    },
    {
      item: flaringYangBud,
      quantity: 5,
    },
    {
      item: oceanNephrite,
      quantity: 1,
    },
  ],
  displayPerfect: true,
  name: 'Flesh Annihilation Pill Recipe',
  description: 'The recipe for a Flesh Annihilation Pill',
  icon: recipeIcon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  valueTier: 0,
};

export const fleshForgingPillRecipes = [
  fleshMoldingPillRecipe,
  fleshIncinerationPillRecipe,
  fleshAnnihalationPillRecipe,
];
