import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { resistanceReagentMap } from '../../pills/craftingReagents/resistanceReagent';
import { hardClaw, marbledClaw, smallClaw } from '../../material/claw';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividClawEssence, vividBoneEssence } from '../../material/refinedMonsterParts';
import { ironOre } from '../../material/iron';
import { resonatingSilver } from '../../material/resonatingSilver';
import { shimmeringCopperite } from '../../material/copper';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { zongshiIngot } from '../../material/zongshiIngot';
import { fleshweavingDistillation } from '../../material/distillations';

export const unstableToxinResistReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.bodyForging, stacks: 5 },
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
      item: ironOre,
      quantity: 1,
    },
  ],
  name: `${resistanceReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const unstableToxinResistReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.meridianOpening, stacks: 5 },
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
      item: ironOre,
      quantity: 2,
    },
  ],
  name: `${resistanceReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const unstableToxinResistReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.qiCondensation, stacks: 5 },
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
      item: shimmeringCopperite,
      quantity: 1,
    },
  ],
  name: `${resistanceReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const unstableToxinResistReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.coreFormation, stacks: 5 },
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
      item: zongshiIngot,
      quantity: 2,
    },
  ],
  name: `${resistanceReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const unstableToxinResistReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.pillarCreation, stacks: 5 },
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
      item: fleshweavingDistillation,
      quantity: 1,
    },
  ],
  name: `${resistanceReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const unstableToxinResistReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...resistanceReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...resistanceReagentMap.lifeFlourishing, stacks: 5 },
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
      item: vividBoneEssence,
      quantity: 1,
    },
  ],
  name: `${resistanceReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${resistanceReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const unstableToxinResistReagentRecipes = [
  unstableToxinResistReagentIRecipe,
  unstableToxinResistReagentIIRecipe,
  unstableToxinResistReagentIIIRecipe,
  unstableToxinResistReagentIVRecipe,
  unstableToxinResistReagentVRecipe,
  unstableToxinResistReagentVIRecipe,
];
