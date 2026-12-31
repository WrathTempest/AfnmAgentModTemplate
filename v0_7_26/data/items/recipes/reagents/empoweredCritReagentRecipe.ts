import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { blessedReagentMap } from '../../pills/craftingReagents/blessedReagent';
import { hardScale, marbledScale, smallScale } from '../../material/scale';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { resonatingSilver } from '../../material/resonatingSilver';
import { pureDragonJade } from '../../material/jade';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { soulvine } from '../../material/soulvine';
import { spiritDewBud } from '../../material/spiritDewBud';
import { vividScaleAsh, vividScaleShard } from '../../material/refinedMonsterParts';

export const empoweredCritReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...blessedReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallScale,
      quantity: 2,
    },
    {
      item: lesserSpiritGrass,
      quantity: 2,
    },
  ],
  name: `${blessedReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const empoweredCritReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...blessedReagentMap.meridianOpening, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallScale,
      quantity: 5,
    },
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: `${blessedReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const empoweredCritReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...blessedReagentMap.qiCondensation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardScale,
      quantity: 3,
    },
    {
      item: greaterSpiritGrass,
      quantity: 3,
    },
    {
      item: pureDragonJade,
      quantity: 1,
    },
  ],
  name: `${blessedReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const empoweredCritReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...blessedReagentMap.coreFormation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardScale,
      quantity: 5,
    },
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: soulvine,
      quantity: 1,
    },
  ],
  name: `${blessedReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const empoweredCritReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...blessedReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: marbledScale,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 2,
    },
    {
      item: spiritDewBud,
      quantity: 1,
    },
  ],
  name: `${blessedReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const empoweredCritReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...blessedReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...blessedReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividScaleAsh,
      quantity: 2,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividScaleShard,
      quantity: 2,
    },
  ],
  name: `${blessedReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${blessedReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const empoweredCritReagentRecipes = [
  empoweredCritReagentIRecipe,
  empoweredCritReagentIIRecipe,
  empoweredCritReagentIIIRecipe,
  empoweredCritReagentIVRecipe,
  empoweredCritReagentVRecipe,
  empoweredCritReagentVIRecipe,
];
