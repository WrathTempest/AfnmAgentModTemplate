import { RecipeItem, realmToName } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { abundantReagentMap } from '../../pills/craftingReagents/abundantReagent';
import { hardScale, smallScale } from '../../material/scale';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { resonatingSilver } from '../../material/resonatingSilver';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { marbledBone } from '../../material/bone';
import { spiritDewBud } from '../../material/spiritDewBud';
import { vividBoneEssence } from '../../material/refinedMonsterParts';

type AbundantReagentRealm =
  | 'bodyForging'
  | 'meridianOpening'
  | 'qiCondensation'
  | 'coreFormation'
  | 'pillarCreation'
  | 'lifeFlourishing';

const ingredientsByRealm: Record<AbundantReagentRealm, RecipeItem['ingredients']> = {
  bodyForging: [
    { item: smallScale, quantity: 3 },
    { item: lesserSpiritGrass, quantity: 3 },
  ],
  meridianOpening: [
    { item: smallScale, quantity: 5 },
    { item: lesserSpiritGrass, quantity: 5 },
    { item: resonatingSilver, quantity: 1 },
  ],
  qiCondensation: [
    { item: hardScale, quantity: 3 },
    { item: greaterSpiritGrass, quantity: 3 },
  ],
  coreFormation: [
    { item: hardScale, quantity: 5 },
    { item: spiritFlameGrass, quantity: 5 },
    { item: resonanceQuartz, quantity: 2 },
  ],
  pillarCreation: [
    { item: marbledBone, quantity: 2 },
    { item: infusedSpiritGrass, quantity: 2 },
    { item: spiritDewBud, quantity: 1 },
  ],
  lifeFlourishing: [
    { item: vividBoneEssence, quantity: 2 },
    { item: livingSpiritGrass, quantity: 3 },
  ],
};

const createAbundantReagentRecipe = (realm: AbundantReagentRealm): RecipeItem => {
  const reagent = abundantReagentMap[realm];

  return {
    kind: 'recipe',
    baseItem: { ...reagent, stacks: 3 },
    perfectItem: { ...reagent, stacks: 5 },
    realmProgress: 'Middle',
    difficulty: 'medium',
    ingredients: ingredientsByRealm[realm],
    name: `${reagent.name} Recipe`,
    description: `The recipe for an ${reagent.name} suitable for a ${realmToName[realm]} cultivator.`,
    icon,
    stacks: 1,
    rarity: 'qitouched',
    realm,
  };
};

export const abundantReagentIRecipe = createAbundantReagentRecipe('bodyForging');
export const abundantReagentIIRecipe = createAbundantReagentRecipe('meridianOpening');
export const abundantReagentIIIRecipe = createAbundantReagentRecipe('qiCondensation');
export const abundantReagentIVRecipe = createAbundantReagentRecipe('coreFormation');
export const abundantReagentVRecipe = createAbundantReagentRecipe('pillarCreation');
export const abundantReagentVIRecipe = createAbundantReagentRecipe('lifeFlourishing');

export const abundantReagentRecipes = [
  abundantReagentIRecipe,
  abundantReagentIIRecipe,
  abundantReagentIIIRecipe,
  abundantReagentIVRecipe,
  abundantReagentVRecipe,
  abundantReagentVIRecipe,
];
