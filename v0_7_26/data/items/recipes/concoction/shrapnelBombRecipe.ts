import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  shrapnelBombMap,
  shrapnelBombPlusMap,
  shrapnelBombSMap,
} from '../../concoctions/shrapnelBomb';
import { deepCopper, shimmeringCopperite } from '../../material/copper';
import { dragoneyeGold, goldsand } from '../../material/gold';
import { bloodIron, coldIron, ironOre } from '../../material/iron';
import { lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const shrapnelBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...shrapnelBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...shrapnelBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: ironOre, quantity: 30 },
    { item: coldIron, quantity: 6 },
    { item: lesserSpiritGrass, quantity: 6 },
  ],
  name: 'Shrapnel Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shrapnelBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...shrapnelBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...shrapnelBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: bloodIron, quantity: 12 },
    { item: coldIron, quantity: 12 },
    { item: shimmeringCopperite, quantity: 9 },
  ],
  name: 'Shrapnel Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shrapnelBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...shrapnelBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...shrapnelBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...shrapnelBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: bloodIron, quantity: 18 },
    { item: dragoneyeGold, quantity: 6 },
    { item: goldsand, quantity: 12 },
  ],
  name: 'Shrapnel Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shrapnelBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...shrapnelBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...shrapnelBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...shrapnelBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: deepCopper, quantity: 12 },
    { item: dragoneyeGold, quantity: 6 },
    { item: stillnessThorn, quantity: 3 },
  ],
  name: 'Shrapnel Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shrapnelBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...shrapnelBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...shrapnelBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...shrapnelBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 18 },
    { item: vividClawEssence, quantity: 3 },
    { item: deeppressThorn, quantity: 3 },
  ],
  name: 'Shrapnel Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const shrapnelBombRecipes = [
  shrapnelBombIIRecipe,
  shrapnelBombIIIRecipe,
  shrapnelBombIVRecipe,
  shrapnelBombVRecipe,
  shrapnelBombVIRecipe,
];
