import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  quickfuseBombMap,
  quickfuseBombPlusMap,
  quickfuseBombSMap,
} from '../../concoctions/quickfuseBomb';
import { dreamtideGrass } from '../../material/dreamtideGrass';
import { etherealHerb } from '../../material/etherealHerb';
import { flaringYangBud } from '../../material/flaringYangBud';
import { flashBloom, lesserFlashBloom } from '../../material/flashBloom';
import { qiteraFiber } from '../../material/qiteraFiber';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const quickfuseBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...quickfuseBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...quickfuseBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: lesserSpiritGrass, quantity: 36 },
    { item: flaringYangBud, quantity: 12 },
    { item: lesserFlashBloom, quantity: 3 },
  ],
  name: 'Quickfuse Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const quickfuseBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...quickfuseBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...quickfuseBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: greaterSpiritGrass, quantity: 36 },
    { item: flashBloom, quantity: 6 },
    { item: qiteraFiber, quantity: 6 },
  ],
  name: 'Quickfuse Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const quickfuseBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...quickfuseBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...quickfuseBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...quickfuseBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: spiritFlameGrass, quantity: 30 },
    { item: dreamtideGrass, quantity: 3 },
    { item: etherealHerb, quantity: 6 },
  ],
  name: 'Quickfuse Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const quickfuseBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...quickfuseBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...quickfuseBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...quickfuseBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: stillnessThorn, quantity: 3 },
    { item: etherealHerb, quantity: 12 },
    { item: qiteraFiber, quantity: 18 },
  ],
  name: 'Quickfuse Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const quickfuseBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...quickfuseBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...quickfuseBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...quickfuseBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 12 },
    { item: vividClawEssence, quantity: 3 },
    { item: deeppressThorn, quantity: 12 },
  ],
  name: 'Quickfuse Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const quickfuseBombRecipes = [
  quickfuseBombIIRecipe,
  quickfuseBombIIIRecipe,
  quickfuseBombIVRecipe,
  quickfuseBombVRecipe,
  quickfuseBombVIRecipe,
];
