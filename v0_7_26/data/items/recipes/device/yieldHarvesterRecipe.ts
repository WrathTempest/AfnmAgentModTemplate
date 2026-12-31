import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  yieldHarvesters,
  yieldHarvestersPlus,
  yieldHarvestersS,
} from '../../device/yieldHarvester';
import { artefactBlankMap } from '../../material/artefactBlank';
import { constructCore } from '../../material/constructCore';
import { etheriteEssence } from '../../material/etheriteEssence';
import { pureDragonJade } from '../../material/jade';
import { crushingEssenceCrystal } from '../../material/pressureEssenceCrystal';
import { vividScaleShard } from '../../material/refinedMonsterParts';
import { skybornePearl } from '../../material/skybornePearl';
import { spiritCoreMap } from '../../material/spiritCore';
import { stillnessThorn } from '../../material/stillnessThorn';
import { zongshiIngot } from '../../material/zongshiIngot';

export const yieldHarvesterIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yieldHarvesters.qiCondensation,
  perfectItem: yieldHarvestersPlus.qiCondensation,
  ingredients: [
    {
      item: etheriteEssence,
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
  name: `${yieldHarvesters.qiCondensation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const yieldHarvesterIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yieldHarvesters.coreFormation,
  perfectItem: yieldHarvestersPlus.coreFormation,
  sublimeItem: yieldHarvestersS.coreFormation,
  ingredients: [
    {
      item: constructCore,
      quantity: 1,
    },
    {
      item: zongshiIngot,
      quantity: 6,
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
  name: `${yieldHarvesters.coreFormation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const yieldHarvesterVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yieldHarvesters.pillarCreation,
  perfectItem: yieldHarvestersPlus.pillarCreation,
  sublimeItem: yieldHarvestersS.pillarCreation,
  ingredients: [
    {
      item: stillnessThorn,
      quantity: 8,
    },
    {
      item: crushingEssenceCrystal,
      quantity: 6,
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
  name: `${yieldHarvesters.pillarCreation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const yieldHarvesterVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: yieldHarvesters.lifeFlourishing,
  perfectItem: yieldHarvestersPlus.lifeFlourishing,
  sublimeItem: yieldHarvestersS.lifeFlourishing,
  ingredients: [
    {
      item: vividScaleShard,
      quantity: 3,
    },
    {
      item: skybornePearl,
      quantity: 1,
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
  name: `${yieldHarvesters.lifeFlourishing.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const yieldHarvesterRecipes = [
  yieldHarvesterIIIRecipe,
  yieldHarvesterIVRecipe,
  yieldHarvesterVRecipe,
  yieldHarvesterVIRecipe,
];
