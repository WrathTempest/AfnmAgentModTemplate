import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { penaltyBonusReagentMap } from '../../pills/craftingReagents/penaltyBonusReagent';
import { hardClaw, marbledClaw, smallClaw } from '../../material/claw';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { spiritDewBud } from '../../material/spiritDewBud';

export const unstableInsightReagentIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.bodyForging, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.bodyForging, stacks: 5 },
  realmProgress: 'Middle',
  difficulty: 'medium',
  ingredients: [
    {
      item: smallClaw,
      quantity: 3,
    },
    {
      item: lesserSpiritGrass,
      quantity: 3,
    },
  ],
  name: `${penaltyBonusReagentMap.bodyForging.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.bodyForging.name} suitable for a Body Forging cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const unstableInsightReagentIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.meridianOpening, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.meridianOpening, stacks: 5 },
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
  ],
  name: `${penaltyBonusReagentMap.meridianOpening.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.meridianOpening.name} suitable for a Meridian Opening cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const unstableInsightReagentIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.qiCondensation, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.qiCondensation, stacks: 5 },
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
  ],
  name: `${penaltyBonusReagentMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.qiCondensation.name} suitable for a Qi Condensation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const unstableInsightReagentIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.coreFormation, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.coreFormation, stacks: 5 },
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
      quantity: 2,
    },
  ],
  name: `${penaltyBonusReagentMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.coreFormation.name} suitable for a Core Formation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const unstableInsightReagentVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.pillarCreation, stacks: 5 },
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
  name: `${penaltyBonusReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const unstableInsightReagentVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...penaltyBonusReagentMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...penaltyBonusReagentMap.lifeFlourishing, stacks: 5 },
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
  name: `${penaltyBonusReagentMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${penaltyBonusReagentMap.lifeFlourishing.name} suitable for a Life Flourishing cultivator.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const unstableInsightReagentRecipes = [
  unstableInsightReagentIRecipe,
  unstableInsightReagentIIRecipe,
  unstableInsightReagentIIIRecipe,
  unstableInsightReagentIVRecipe,
  unstableInsightReagentVRecipe,
  unstableInsightReagentVIRecipe,
];
