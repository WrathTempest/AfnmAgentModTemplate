import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  dualInfuserDevices,
  dualInfuserDevicesPlus,
  dualInfuserDevicesS,
} from '../../device/dualInfuser';
import { arcaneLilly } from '../../material/arcaneLilly';
import { artefactBlankMap } from '../../material/artefactBlank';
import { aureateCore } from '../../material/aureateCore';
import { dragoneyeGold } from '../../material/gold';
import { pureDragonJade } from '../../material/jade';
import { primordialVoidSeed } from '../../material/primordialVoidSeed';
import { spiritCoreMap } from '../../material/spiritCore';
import { whisperfrost } from '../../material/whisperfrost';
import { voidEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { coreZongshiIngot } from '../../material/zongshiIngot';

export const dualInfuserDeviceIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dualInfuserDevices.qiCondensation,
  perfectItem: dualInfuserDevicesPlus.qiCondensation,
  ingredients: [
    {
      item: dragoneyeGold,
      quantity: 3,
    },
    {
      item: pureDragonJade,
      quantity: 3,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: `${dualInfuserDevices.qiCondensation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const dualInfuserDeviceIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dualInfuserDevices.coreFormation,
  perfectItem: dualInfuserDevicesPlus.coreFormation,
  sublimeItem: dualInfuserDevicesS.coreFormation,
  ingredients: [
    {
      item: aureateCore,
      quantity: 1,
    },
    {
      item: arcaneLilly,
      quantity: 3,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: `${dualInfuserDevices.coreFormation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const dualInfuserDeviceVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dualInfuserDevices.pillarCreation,
  perfectItem: dualInfuserDevicesPlus.pillarCreation,
  sublimeItem: dualInfuserDevicesS.pillarCreation,
  ingredients: [
    {
      item: whisperfrost,
      quantity: 3,
    },
    {
      item: primordialVoidSeed,
      quantity: 3,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 1,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${dualInfuserDevices.pillarCreation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const dualInfuserDeviceVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dualInfuserDevices.lifeFlourishing,
  perfectItem: dualInfuserDevicesPlus.lifeFlourishing,
  sublimeItem: dualInfuserDevicesS.lifeFlourishing,
  ingredients: [
    {
      item: voidEssenceCrystal,
      quantity: 3,
    },
    {
      item: coreZongshiIngot,
      quantity: 3,
    },
    {
      item: spiritCoreMap.lifeFlourishing,
      quantity: 1,
    },
    {
      item: artefactBlankMap.lifeFlourishing,
      quantity: 1,
    },
  ],
  name: `${dualInfuserDevices.lifeFlourishing.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const dualInfuserDeviceRecipes = [
  dualInfuserDeviceIIIRecipe,
  dualInfuserDeviceIVRecipe,
  dualInfuserDeviceVRecipe,
  dualInfuserDeviceVIRecipe,
];
