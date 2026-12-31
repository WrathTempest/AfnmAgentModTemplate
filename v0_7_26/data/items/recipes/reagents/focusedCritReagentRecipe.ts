import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { poolCostReagentMap } from '../../pills/craftingReagents/poolCostReagent';
import { hardClaw, marbledClaw, smallClaw } from '../../material/claw';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { flaringYangBud } from '../../material/flaringYangBud';
import { resonatingSilver } from '../../material/resonatingSilver';
import { discardedRemnant } from '../../material/discardedRemnant';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { spiritDewBud } from '../../material/spiritDewBud';

export const focusedCritReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallClaw,
      quantity: 2,
    },
    {
      item: lesserSpiritGrass,
      quantity: 2,
    },
    {
      item: flaringYangBud,
      quantity: 1,
    },
  ],
  name: `${poolCostReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const focusedCritReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.meridianOpening, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallClaw,
      quantity: 5,
    },
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: flaringYangBud,
      quantity: 2,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: `${poolCostReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const focusedCritReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.qiCondensation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardClaw,
      quantity: 3,
    },
    {
      item: greaterSpiritGrass,
      quantity: 3,
    },
    {
      item: discardedRemnant,
      quantity: 1,
    },
  ],
  name: `${poolCostReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const focusedCritReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.coreFormation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardClaw,
      quantity: 5,
    },
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: resonanceQuartz,
      quantity: 1,
    },
  ],
  name: `${poolCostReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const focusedCritReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: marbledClaw,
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
  name: `${poolCostReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const focusedCritReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...poolCostReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...poolCostReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividClawEssence,
      quantity: 2,
    },
    {
      item: livingSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${poolCostReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${poolCostReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const focusedCritReagentRecipes = [
  focusedCritReagentIRecipe,
  focusedCritReagentIIRecipe,
  focusedCritReagentIIIRecipe,
  focusedCritReagentIVRecipe,
  focusedCritReagentVRecipe,
  focusedCritReagentVIRecipe,
];
