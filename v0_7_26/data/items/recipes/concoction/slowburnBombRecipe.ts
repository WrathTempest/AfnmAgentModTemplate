import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  slowburnBombMap,
  slowburnBombPlusMap,
  slowburnBombSMap,
} from '../../concoctions/slowburnBomb';
import { aegisLeaf } from '../../material/aegisLeaf';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { fleshweavingDistillation } from '../../material/distillations';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';
import { flashBloom, lesserFlashBloom } from '../../material/flashBloom';
import { bloodIron, coldIron } from '../../material/iron';
import { jiankangDistillation } from '../../material/jiankang';
import { moonmeldDistillation } from '../../material/moonmeldDistillation';
import { shadowMote } from '../../material/shadowMote';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import { soulvine } from '../../material/soulvine';

export const slowburnBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...slowburnBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...slowburnBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: lesserSpiritGrass, quantity: 9 },
    { item: lesserFlashBloom, quantity: 9 },
    { item: coldIron, quantity: 9 },
  ],
  name: 'Slowburn Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const slowburnBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...slowburnBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...slowburnBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: jiankangDistillation, quantity: 9 },
    { item: bloodIron, quantity: 6 },
    { item: congealedBloodDrop, quantity: 9 },
    { item: flashBloom, quantity: 3 },
  ],
  name: 'Slowburn Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const slowburnBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...slowburnBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...slowburnBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...slowburnBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: moonmeldDistillation, quantity: 9 },
    { item: soulvine, quantity: 6 },
    { item: shadowMote, quantity: 6 },
  ],
  name: 'Slowburn Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const slowburnBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...slowburnBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...slowburnBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...slowburnBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: fleshweavingDistillation, quantity: 6 },
    { item: aegisLeaf, quantity: 6 },
    { item: shadowMote, quantity: 3 },
  ],
  name: 'Slowburn Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const slowburnBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...slowburnBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...slowburnBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...slowburnBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 6 },
    { item: vividClawEssence, quantity: 6 },
    { item: deeppressThorn, quantity: 6 },
  ],
  name: 'Slowburn Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const slowburnBombRecipes = [
  slowburnBombIIRecipe,
  slowburnBombIIIRecipe,
  slowburnBombIVRecipe,
  slowburnBombVRecipe,
  slowburnBombVIRecipe,
];
