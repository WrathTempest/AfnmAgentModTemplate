import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { critChanceReagentMap } from '../../pills/craftingReagents/critChanceReagent';
import { hardBone, marbledBone, smallBone } from '../../material/bone';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { hardClaw, marbledClaw, smallClaw } from '../../material/claw';
import { resonatingSilver } from '../../material/resonatingSilver';
import { deepCopper } from '../../material/copper';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { soulvine } from '../../material/soulvine';
import { spiritDewBud } from '../../material/spiritDewBud';
import { vividClawAsh, vividClawShard } from '../../material/refinedMonsterParts';

export const gamblersReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallBone,
      quantity: 2,
    },
    {
      item: lesserSpiritGrass,
      quantity: 2,
    },
    {
      item: smallClaw,
      quantity: 2,
    },
  ],
  name: `${critChanceReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const gamblersReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.meridianOpening, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallBone,
      quantity: 5,
    },
    {
      item: lesserSpiritGrass,
      quantity: 5,
    },
    {
      item: smallClaw,
      quantity: 5,
    },
    {
      item: resonatingSilver,
      quantity: 1,
    },
  ],
  name: `${critChanceReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const gamblersReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.qiCondensation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardBone,
      quantity: 3,
    },
    {
      item: greaterSpiritGrass,
      quantity: 3,
    },
    {
      item: hardClaw,
      quantity: 3,
    },
    {
      item: deepCopper,
      quantity: 1,
    },
  ],
  name: `${critChanceReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const gamblersReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.coreFormation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: hardBone,
      quantity: 5,
    },
    {
      item: spiritFlameGrass,
      quantity: 5,
    },
    {
      item: hardClaw,
      quantity: 5,
    },
    {
      item: soulvine,
      quantity: 1,
    },
  ],
  name: `${critChanceReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const gamblersReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: marbledBone,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 2,
    },
    {
      item: marbledClaw,
      quantity: 2,
    },
    {
      item: spiritDewBud,
      quantity: 1,
    },
  ],
  name: `${critChanceReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const gamblersReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...critChanceReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...critChanceReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividClawShard,
      quantity: 2,
    },
    {
      item: vividClawAsh,
      quantity: 2,
    },
  ],
  name: `${critChanceReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${critChanceReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const gamblersReagentRecipes = [
  gamblersReagentIRecipe,
  gamblersReagentIIRecipe,
  gamblersReagentIIIRecipe,
  gamblersReagentIVRecipe,
  gamblersReagentVRecipe,
  gamblersReagentVIRecipe,
];
