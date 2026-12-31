import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { clusterBombMap, clusterBombPlusMap, clusterBombSMap } from '../../concoctions/clusterBomb';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { deepCopper } from '../../material/copper';
import { fleshweavingDistillation } from '../../material/distillations';
import { etherealHerb } from '../../material/etherealHerb';
import { flaringYangBud } from '../../material/flaringYangBud';
import { bloodIron, coldIron, ironOre } from '../../material/iron';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const clusterBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...clusterBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...clusterBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: lesserSpiritGrass, quantity: 42 },
    { item: ironOre, quantity: 24 },
    { item: flaringYangBud, quantity: 9 },
  ],
  name: 'Cluster Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clusterBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...clusterBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...clusterBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: greaterSpiritGrass, quantity: 42 },
    { item: coldIron, quantity: 15 },
    { item: bloodIron, quantity: 9 },
  ],
  name: 'Cluster Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clusterBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...clusterBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...clusterBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...clusterBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: spiritFlameGrass, quantity: 36 },
    { item: bloodIron, quantity: 18 },
    { item: congealedBloodDrop, quantity: 9 },
  ],
  name: 'Cluster Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clusterBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...clusterBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...clusterBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...clusterBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: deepCopper, quantity: 18 },
    { item: stillnessThorn, quantity: 6 },
    { item: fleshweavingDistillation, quantity: 3 },
    { item: etherealHerb, quantity: 6 },
  ],
  name: 'Cluster Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clusterBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...clusterBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...clusterBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...clusterBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 18 },
    { item: vividClawEssence, quantity: 6 },
    { item: deeppressThorn, quantity: 6 },
  ],
  name: 'Cluster Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const clusterBombRecipes = [
  clusterBombIIRecipe,
  clusterBombIIIRecipe,
  clusterBombIVRecipe,
  clusterBombVRecipe,
  clusterBombVIRecipe,
];
