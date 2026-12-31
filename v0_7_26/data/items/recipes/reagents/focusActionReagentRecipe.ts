import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { successChanceReagentMap } from '../../pills/craftingReagents/successChanceReagent';
import { voidLotus } from '../../material/voidLotus';
import { hardClaw, marbledClaw, smallClaw } from '../../material/claw';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividClawEssence, vividScaleEssence } from '../../material/refinedMonsterParts';
import { bloodIron, coldIron } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { aegisDistillation } from '../../material/distillations';

export const focusActionReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.bodyForging, stacks: 5 },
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
      item: coldIron,
      quantity: 1,
    },
  ],
  name: `${successChanceReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const focusActionReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.meridianOpening, stacks: 5 },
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
      item: resonatingSilver,
      quantity: 1,
    },
    {
      item: coldIron,
      quantity: 2,
    },
  ],
  name: `${successChanceReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const focusActionReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.qiCondensation, stacks: 5 },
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
      item: bloodIron,
      quantity: 1,
    },
  ],
  name: `${successChanceReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const focusActionReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.coreFormation, stacks: 5 },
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
      item: voidLotus,
      quantity: 2,
    },
  ],
  name: `${successChanceReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const focusActionReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.pillarCreation, stacks: 5 },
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
      item: aegisDistillation,
      quantity: 1,
    },
  ],
  name: `${successChanceReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const focusActionReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...successChanceReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...successChanceReagentMap.lifeFlourishing, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: vividClawEssence,
      quantity: 2,
    },
    {
      item: livingSpiritGrass,
      quantity: 2,
    },
    {
      item: vividScaleEssence,
      quantity: 1,
    },
  ],
  name: `${successChanceReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${successChanceReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const focusActionReagentRecipes = [
  focusActionReagentIRecipe,
  focusActionReagentIIRecipe,
  focusActionReagentIIIRecipe,
  focusActionReagentIVRecipe,
  focusActionReagentVRecipe,
  focusActionReagentVIRecipe,
];
