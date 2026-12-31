import { RecipeItem } from '../../../../types/item';
import {
  entanglingConcoctionMap,
  entanglingConcoctionPlusMap,
  entanglingConcoctionSMap,
} from '../../concoctions/entanglingConcoction';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  distillationVialIII,
  distillationVialIV,
  distillationVialV,
} from '../../material/distillationVial';
import { jiankangFlower } from '../../material/jiankang';
import { soulvine } from '../../material/soulvine';
import { fleshweavingDistillation } from '../../material/distillations';
import { vividHideEssence } from '../../material/refinedMonsterParts';
import { livingSpiritGrass } from '../../material/spiritGrass';

export const entanglingConcoctionIIIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${entanglingConcoctionMap.qiCondensation.name} Recipe`,
  description: `The recipe for a ${entanglingConcoctionMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...entanglingConcoctionMap.qiCondensation, stacks: 3 },
  perfectItem: { ...entanglingConcoctionPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    {
      item: distillationVialIII,
      quantity: 3,
    },
    {
      item: jiankangFlower,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const entanglingConcoctionIVRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${entanglingConcoctionMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${entanglingConcoctionMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...entanglingConcoctionMap.coreFormation, stacks: 3 },
  perfectItem: { ...entanglingConcoctionPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...entanglingConcoctionSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: distillationVialIV,
      quantity: 3,
    },
    {
      item: soulvine,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const entanglingConcoctionVRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${entanglingConcoctionMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${entanglingConcoctionMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...entanglingConcoctionMap.pillarCreation, stacks: 3 },
  perfectItem: { ...entanglingConcoctionPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...entanglingConcoctionSMap.pillarCreation, stacks: 3 },
  ingredients: [
    {
      item: distillationVialV,
      quantity: 3,
    },
    {
      item: fleshweavingDistillation,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const entanglingConcoctionVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${entanglingConcoctionMap.lifeFlourishing.name} Recipe`,
  description: `The recipe for a ${entanglingConcoctionMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...entanglingConcoctionMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...entanglingConcoctionPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...entanglingConcoctionSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    {
      item: vividHideEssence,
      quantity: 3,
    },
    {
      item: livingSpiritGrass,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const entanglingConcoctionRecipes = [
  entanglingConcoctionIIIRecipe,
  entanglingConcoctionIVRecipe,
  entanglingConcoctionVRecipe,
  entanglingConcoctionVIRecipe,
];
