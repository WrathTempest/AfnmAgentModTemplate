import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  incendiaryBombMap,
  incendiaryBombPlusMap,
  incendiaryBombSMap,
} from '../../concoctions/incendiaryBomb';
import { burningBlood } from '../../material/burningBlood';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { furyDistillation } from '../../material/distillations';
import { flaringYangBud } from '../../material/flaringYangBud';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const incendiaryBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...incendiaryBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...incendiaryBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: flaringYangBud, quantity: 18 },
    { item: burningBlood, quantity: 3 },
    { item: lesserSpiritGrass, quantity: 12 },
  ],
  name: 'Incendiary Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const incendiaryBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...incendiaryBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...incendiaryBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: burningBlood, quantity: 9 },
    { item: flaringYangBud, quantity: 15 },
    { item: congealedBloodDrop, quantity: 6 },
  ],
  name: 'Incendiary Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const incendiaryBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...incendiaryBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...incendiaryBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...incendiaryBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: spiritFlameGrass, quantity: 18 },
    { item: congealedBloodDrop, quantity: 12 },
    { item: crimsonDewFlower, quantity: 9 },
  ],
  name: 'Incendiary Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const incendiaryBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...incendiaryBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...incendiaryBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...incendiaryBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: furyDistillation, quantity: 6 },
    { item: congealedBloodDrop, quantity: 9 },
    { item: stillnessThorn, quantity: 3 },
  ],
  name: 'Incendiary Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const incendiaryBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...incendiaryBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...incendiaryBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...incendiaryBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 9 },
    { item: vividClawEssence, quantity: 9 },
    { item: deeppressThorn, quantity: 3 },
  ],
  name: 'Incendiary Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const incendiaryBombRecipes = [
  incendiaryBombIIRecipe,
  incendiaryBombIIIRecipe,
  incendiaryBombIVRecipe,
  incendiaryBombVRecipe,
  incendiaryBombVIRecipe,
];
