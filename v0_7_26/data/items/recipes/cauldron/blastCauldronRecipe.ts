import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  blastCauldronMap,
  blastCauldronPlusMap,
  blastCauldronSMap,
} from '../../cauldron/blastCauldron';
import { dragoneyeGold } from '../../material/gold';
import { deepCopper } from '../../material/copper';
import { discardedRemnant } from '../../material/discardedRemnant';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
  voidEssenceCrystal,
} from '../../material/pressureEssenceCrystal';
import { vividClawEssence } from '../../material/refinedMonsterParts';
import { coreZongshiIngot } from '../../material/zongshiIngot';
import { voidLotus } from '../../material/voidLotus';
import { nebulaFern } from '../../material/nebulaFern';
import { divineFuryLotus } from '../../material/divineFuryLotus';
import { orichalcumIngot } from '../../material/orichalcumIngot';

export const blastCauldronIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...blastCauldronMap.qiCondensation,
    stacks: 1,
  },
  perfectItem: {
    ...blastCauldronPlusMap.qiCondensation,
    stacks: 1,
  },
  ingredients: [
    { item: dragoneyeGold, quantity: 3 },
    { item: deepCopper, quantity: 3 },
    { item: discardedRemnant, quantity: 3 },
  ],
  name: `${blastCauldronMap.qiCondensation.name} Recipe`,
  description: `A recipe for an ${blastCauldronMap.qiCondensation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const blastCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...blastCauldronMap.coreFormation,
    stacks: 1,
  },
  perfectItem: {
    ...blastCauldronPlusMap.coreFormation,
    stacks: 1,
  },
  sublimeItem: {
    ...blastCauldronSMap.coreFormation,
    stacks: 1,
  },
  ingredients: [
    { item: pressureEssenceCrystal, quantity: 3 },
    { item: voidLotus, quantity: 3 },
    { item: nebulaFern, quantity: 3 },
  ],
  name: `${blastCauldronMap.coreFormation.name} Recipe`,
  description: `A recipe for an ${blastCauldronMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const blastCauldronVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...blastCauldronMap.pillarCreation,
    stacks: 1,
  },
  perfectItem: {
    ...blastCauldronPlusMap.pillarCreation,
    stacks: 1,
  },
  sublimeItem: {
    ...blastCauldronSMap.pillarCreation,
    stacks: 1,
  },
  ingredients: [
    { item: crushingEssenceCrystal, quantity: 3 },
    { item: divineFuryLotus, quantity: 3 },
    { item: orichalcumIngot, quantity: 3 },
  ],
  name: `${blastCauldronMap.pillarCreation.name} Recipe`,
  description: `A recipe for an ${blastCauldronMap.pillarCreation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const blastCauldronVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: {
    ...blastCauldronMap.lifeFlourishing,
    stacks: 1,
  },
  perfectItem: {
    ...blastCauldronPlusMap.lifeFlourishing,
    stacks: 1,
  },
  sublimeItem: {
    ...blastCauldronSMap.lifeFlourishing,
    stacks: 1,
  },
  ingredients: [
    { item: voidEssenceCrystal, quantity: 3 },
    { item: vividClawEssence, quantity: 3 },
    { item: coreZongshiIngot, quantity: 3 },
  ],
  name: `${blastCauldronMap.lifeFlourishing.name} Recipe`,
  description: `A recipe for an ${blastCauldronMap.lifeFlourishing.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const blastCauldronRecipes: RecipeItem[] = [
  blastCauldronIIIRecipe,
  blastCauldronIVRecipe,
  blastCauldronVRecipe,
  blastCauldronVIRecipe,
];
