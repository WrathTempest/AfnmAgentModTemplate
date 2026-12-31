import { RecipeItem } from '../../../../types';
import {
  observerCruiser,
  observerCruiserPlus,
  observerCruiserS,
  observerDinghy,
  observerDinghyPlus,
  observerShip,
  observerShipPlus,
  observerShipS,
  observerSkiff,
  observerSkiffPlus,
} from '../../mount/observerMounts';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { artefactBlankMap } from '../../material/artefactBlank';
import { compressedZongshiIngot, zongshiIngot } from '../../material/zongshiIngot';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
} from '../../material/pressureEssenceCrystal';
import { bloodIron, coldIron } from '../../material/iron';
import { cruiserShotRecipe } from './cruiserShotRecipe';

export const observerSkiffRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...observerSkiff },
  perfectItem: { ...observerSkiffPlus },
  ingredients: [
    {
      item: coldIron,
      quantity: 6,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 2,
    },
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
  ],
  name: 'Flying Skiff Recipe',
  description: 'A recipe for Flying Skiff.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const observerDinghyRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...observerDinghy },
  perfectItem: { ...observerDinghyPlus },
  ingredients: [
    {
      item: bloodIron,
      quantity: 6,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: 'Flying Dinghy Recipe',
  description: 'A recipe for Flying Dinghy.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const observerShipRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...observerShip },
  perfectItem: { ...observerShipPlus },
  sublimeItem: { ...observerShipS },
  ingredients: [
    {
      item: zongshiIngot,
      quantity: 6,
    },
    {
      item: pressureEssenceCrystal,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 2,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: 'Flying Ship Recipe',
  description: 'A recipe for Flying Ship.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const observerCruiserRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...observerCruiser },
  perfectItem: { ...observerCruiserPlus },
  sublimeItem: { ...observerCruiserS },
  ingredients: [
    {
      item: compressedZongshiIngot,
      quantity: 6,
    },
    {
      item: crushingEssenceCrystal,
      quantity: 1,
    },
    {
      item: spiritCoreMap.pillarCreation,
      quantity: 2,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: 'Flying Cruiser Recipe',
  description: 'A recipe for Flying Cruiser.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'medium',
};

export const observerMountRecipes = [
  observerSkiffRecipe,
  observerDinghyRecipe,
  observerShipRecipe,
  observerCruiserRecipe,
  cruiserShotRecipe,
];
