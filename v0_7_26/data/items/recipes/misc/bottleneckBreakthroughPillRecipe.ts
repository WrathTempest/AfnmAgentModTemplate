import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { vividBoneAsh, vividScaleAsh } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';
import { soulMarrow } from '../../material/soulMarrow';
import { lesserYuheHerb, yuheHerb } from '../../material/yuheHerb';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../breakthrough/bottleneck';
import { flaringYangBud } from '../../material/flaringYangBud';
import { jiankangDistillation } from '../../material/jiankang';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { etherealHerb } from '../../material/etherealHerb';
import { arcaneLilly } from '../../material/arcaneLilly';
import { fleshweavingDistillation } from '../../material/distillations';
import { spiritDewBud } from '../../material/spiritDewBud';

export const bottleneckBreakthroughPillIRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (I) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Body Forging cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  baseItem: { ...bottleneckBreakthroughPillMap.bodyForging, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.bodyForging, stacks: 1 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 6,
    },
    {
      item: lesserYuheHerb,
      quantity: 3,
    },
    {
      item: flaringYangBud,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillIIRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (II) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Meridian Opening cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  baseItem: { ...bottleneckBreakthroughPillMap.meridianOpening, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.meridianOpening, stacks: 1 },
  ingredients: [
    {
      item: lesserSpiritGrass,
      quantity: 12,
    },
    {
      item: yuheHerb,
      quantity: 3,
    },
    {
      item: flaringYangBud,
      quantity: 6,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillIIIRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (III) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Qi Condensation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  baseItem: { ...bottleneckBreakthroughPillMap.qiCondensation, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.qiCondensation, stacks: 1 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 6,
    },
    {
      item: jiankangDistillation,
      quantity: 3,
    },
    {
      item: trueflameOrchid,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillIVRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (IV) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Core Formation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...bottleneckBreakthroughPillMap.coreFormation, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.coreFormation, stacks: 1 },
  ingredients: [
    {
      item: spiritFlameGrass,
      quantity: 6,
    },
    {
      item: etherealHerb,
      quantity: 3,
    },
    {
      item: arcaneLilly,
      quantity: 1,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillVRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (V) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  baseItem: { ...bottleneckBreakthroughPillMap.pillarCreation, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.pillarCreation, stacks: 1 },
  ingredients: [
    {
      item: fleshweavingDistillation,
      quantity: 3,
    },
    {
      item: spiritDewBud,
      quantity: 3,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillVIRecipe: RecipeItem = {
  kind: 'recipe',
  name: 'Bottleneck Pill (VI) Recipe',
  description: 'The recipe for a Bottleneck Pill suitable for a Life Flourishing cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  baseItem: { ...bottleneckBreakthroughPillMap.lifeFlourishing, stacks: 1 },
  perfectItem: { ...bottleneckBreakthroughPillPlusMap.lifeFlourishing, stacks: 1 },
  ingredients: [
    {
      item: undyingHeartbloom,
      quantity: 1,
    },
    {
      item: soulMarrow,
      quantity: 2,
    },
    {
      item: vividBoneAsh,
      quantity: 2,
    },
    {
      item: vividScaleAsh,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'hard',
};

export const bottleneckBreakthroughPillRecipes = [
  bottleneckBreakthroughPillIRecipe,
  bottleneckBreakthroughPillIIRecipe,
  bottleneckBreakthroughPillIIIRecipe,
  bottleneckBreakthroughPillIVRecipe,
  bottleneckBreakthroughPillVRecipe,
  bottleneckBreakthroughPillVIRecipe,
];
