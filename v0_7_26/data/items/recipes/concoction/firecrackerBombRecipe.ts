import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import {
  firecrackerBombMap,
  firecrackerBombPlusMap,
  firecrackerBombSMap,
} from '../../concoctions/firecrackerBomb';
import { burningBlood } from '../../material/burningBlood';
import { congealedBloodDrop } from '../../material/congealedBloodDrop';
import { crimsonDewFlower } from '../../material/crimsonDewFlower';
import { fleshweavingDistillation } from '../../material/distillations';
import { flaringYangBud } from '../../material/flaringYangBud';
import { dragoneyeGold, goldsand } from '../../material/gold';
import { ironOre } from '../../material/iron';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { greaterSpiritGrass, lesserSpiritGrass } from '../../material/spiritGrass';
import { stillnessThorn } from '../../material/stillnessThorn';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { deeppressThorn } from '../../material/deeppressThorn';

export const firecrackerBombIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...firecrackerBombMap.meridianOpening, stacks: 3 },
  perfectItem: { ...firecrackerBombPlusMap.meridianOpening, stacks: 3 },
  ingredients: [
    { item: lesserSpiritGrass, quantity: 15 },
    { item: flaringYangBud, quantity: 9 },
    { item: ironOre, quantity: 9 },
  ],
  name: 'Firecracker Bomb (II) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const firecrackerBombIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...firecrackerBombMap.qiCondensation, stacks: 3 },
  perfectItem: { ...firecrackerBombPlusMap.qiCondensation, stacks: 3 },
  ingredients: [
    { item: greaterSpiritGrass, quantity: 15 },
    { item: burningBlood, quantity: 6 },
    { item: goldsand, quantity: 9 },
  ],
  name: 'Firecracker Bomb (III) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const firecrackerBombIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...firecrackerBombMap.coreFormation, stacks: 3 },
  perfectItem: { ...firecrackerBombPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...firecrackerBombSMap.coreFormation, stacks: 3 },
  ingredients: [
    { item: spiritFlameGrass, quantity: 15 },
    { item: crimsonDewFlower, quantity: 9 },
    { item: congealedBloodDrop, quantity: 6 },
  ],
  name: 'Firecracker Bomb (IV) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const firecrackerBombVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...firecrackerBombMap.pillarCreation, stacks: 3 },
  perfectItem: { ...firecrackerBombPlusMap.pillarCreation, stacks: 3 },
  sublimeItem: { ...firecrackerBombSMap.pillarCreation, stacks: 3 },
  ingredients: [
    { item: fleshweavingDistillation, quantity: 6 },
    { item: stillnessThorn, quantity: 3 },
    { item: dragoneyeGold, quantity: 6 },
  ],
  name: 'Firecracker Bomb (V) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const firecrackerBombVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...firecrackerBombMap.lifeFlourishing, stacks: 3 },
  perfectItem: { ...firecrackerBombPlusMap.lifeFlourishing, stacks: 3 },
  sublimeItem: { ...firecrackerBombSMap.lifeFlourishing, stacks: 3 },
  ingredients: [
    { item: coreZongshiIngot, quantity: 6 },
    { item: vividClawEssence, quantity: 6 },
    { item: deeppressThorn, quantity: 3 },
  ],
  name: 'Firecracker Bomb (VI) Recipe',
  description: 'A recipe for a bomb.',
  icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const firecrackerBombRecipes = [
  firecrackerBombIIRecipe,
  firecrackerBombIIIRecipe,
  firecrackerBombIVRecipe,
  firecrackerBombVRecipe,
  firecrackerBombVIRecipe,
];
