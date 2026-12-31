import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
} from '../../material/spiritGrass';
import {
  barrierEffectivenessPillMap,
  barrierEffectivenessPillPlusMap,
  barrierEffectivenessPillSMap,
} from '../../pills/combatPills/barrierEffectivenessPill';
import { jiankangDistillation } from '../../material/jiankang';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { voidLotus } from '../../material/voidLotus';
import { aegisDistillation } from '../../material/distillations';
import { vividScaleAsh } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';
import { flaringYangBud } from '../../material/flaringYangBud';
import { trueflameOrchid } from '../../material/trueflameOrchid';

export const barrierEffectivenessPillRecipeI: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...barrierEffectivenessPillMap.bodyForging, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.bodyForging, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipeII: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...barrierEffectivenessPillMap.meridianOpening, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.meridianOpening, stacks: 5 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 7,
    },
    {
      item: flaringYangBud,
      quantity: 2,
    },
    {
      item: trueflameOrchid,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipeIII: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.qiCondensation.name}`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...barrierEffectivenessPillMap.qiCondensation, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.qiCondensation, stacks: 5 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 6,
    },
    {
      item: jiankangDistillation,
      quantity: 1,
    },
    {
      item: trueflameOrchid,
      quantity: 1,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipeIV: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.coreFormation.name}`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...barrierEffectivenessPillMap.coreFormation, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.coreFormation, stacks: 5 },
  sublimeItem: { ...barrierEffectivenessPillSMap.coreFormation, stacks: 5 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 6,
    },
    {
      item: voidLotus,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipeV: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.pillarCreation.name}`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...barrierEffectivenessPillMap.pillarCreation, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.pillarCreation, stacks: 5 },
  sublimeItem: { ...barrierEffectivenessPillSMap.pillarCreation, stacks: 5 },
  ingredients: [
    {
      item: infusedSpiritGrass,
      quantity: 6,
    },
    {
      item: aegisDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipeVI: RecipeItem = {
  kind: 'recipe',
  name: `${barrierEffectivenessPillMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${barrierEffectivenessPillMap.lifeFlourishing.name}`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...barrierEffectivenessPillMap.lifeFlourishing, stacks: 5 },
  perfectItem: { ...barrierEffectivenessPillPlusMap.lifeFlourishing, stacks: 5 },
  sublimeItem: { ...barrierEffectivenessPillSMap.lifeFlourishing, stacks: 5 },
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 4,
    },
    {
      item: vividScaleAsh,
      quantity: 3,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const barrierEffectivenessPillRecipes = [
  barrierEffectivenessPillRecipeI,
  barrierEffectivenessPillRecipeII,
  barrierEffectivenessPillRecipeIII,
  barrierEffectivenessPillRecipeIV,
  barrierEffectivenessPillRecipeV,
  barrierEffectivenessPillRecipeVI,
];
