import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  speedHarvesters,
  speedHarvestersPlus,
  speedHarvestersS,
} from '../../device/speedHarvester';
import { artefactBlankMap } from '../../material/artefactBlank';
import { constructCore } from '../../material/constructCore';
import { divineFuryLotus } from '../../material/divineFuryLotus';
import { etheriteEssence } from '../../material/etheriteEssence';
import { dragoneyeGold } from '../../material/gold';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
} from '../../material/pressureEssenceCrystal';
import { vividScaleShard } from '../../material/refinedMonsterParts';
import { skybornePearl } from '../../material/skybornePearl';
import { spiritCoreMap } from '../../material/spiritCore';

export const speedHarvesterIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: speedHarvesters.qiCondensation,
  perfectItem: speedHarvestersPlus.qiCondensation,
  ingredients: [
    {
      item: etheriteEssence,
      quantity: 3,
    },
    {
      item: dragoneyeGold,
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
  name: `${speedHarvesters.qiCondensation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const speedHarvesterIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: speedHarvesters.coreFormation,
  perfectItem: speedHarvestersPlus.coreFormation,
  sublimeItem: speedHarvestersS.coreFormation,
  ingredients: [
    {
      item: constructCore,
      quantity: 1,
    },
    {
      item: pressureEssenceCrystal,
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
  name: `${speedHarvesters.coreFormation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const speedHarvesterVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: speedHarvesters.pillarCreation,
  perfectItem: speedHarvestersPlus.pillarCreation,
  sublimeItem: speedHarvestersS.pillarCreation,
  ingredients: [
    {
      item: divineFuryLotus,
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
  name: `${speedHarvesters.pillarCreation.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const speedHarvesterVIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: speedHarvesters.lifeFlourishing,
  perfectItem: speedHarvestersPlus.lifeFlourishing,
  sublimeItem: speedHarvestersS.lifeFlourishing,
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
  name: `${speedHarvesters.lifeFlourishing.name} Recipe`,
  description: 'A recipe for a garden device.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};

export const speedHarvesterRecipes = [
  speedHarvesterIIIRecipe,
  speedHarvesterIVRecipe,
  speedHarvesterVRecipe,
  speedHarvesterVIRecipe,
];
