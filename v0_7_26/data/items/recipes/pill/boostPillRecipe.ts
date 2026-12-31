import { RecipeItem } from '../../../../types/item';
import { tr } from '../../../../util/translation';

import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../material/spiritGrass';
import { spiritFlameGrass } from '../../material/spiritFlameGrass';
import { TechniqueElement, techniqueElements } from '../../../../types';
import { boostPillMap, boostPillPlusMap, boostPillSMap } from '../../pills/combatPills/boostPill';
import {
  fruitIMap,
  fruitIIIMap,
  fruitIVMap,
  earthFruitVI,
  skyFruitVI,
  earthFruitV,
  skyFruitV,
} from '../../fruit/fruits';

export const boostPillIRecipes: Record<TechniqueElement, RecipeItem> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = {
        kind: 'recipe',
        baseItem: { ...boostPillMap[element].bodyForging, stacks: 5 },
        perfectItem: { ...boostPillPlusMap[element].bodyForging, stacks: 5 },
        ingredients: [
          {
            item: lesserSpiritGrass,
            quantity: 3,
          },
          {
            item: fruitIMap[element],
            quantity: 2,
          },
        ],
        name: `${boostPillMap[element].bodyForging.name} Recipe`,
        displayName: tr('{pillName} Recipe', {
          pillName:
            boostPillMap[element].bodyForging.displayName ?? boostPillMap[element].bodyForging.name,
        }),
        description: tr('The recipe for a {computed_value}.', {
          computed_value:
            boostPillMap[element].bodyForging.displayName ?? boostPillMap[element].bodyForging.name,
        }),
        icon: icon,
        stacks: 1,
        rarity: 'mundane',
        realm: 'bodyForging',
        realmProgress: 'Late',
        difficulty: 'hard',
      };
      return map;
    },
    {} as Record<TechniqueElement, RecipeItem>,
  );

export const boostPillIIIRecipes: Record<TechniqueElement, RecipeItem> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = {
        kind: 'recipe',
        baseItem: { ...boostPillMap[element].qiCondensation, stacks: 5 },
        perfectItem: { ...boostPillPlusMap[element].qiCondensation, stacks: 5 },
        ingredients: [
          {
            item: greaterSpiritGrass,
            quantity: 5,
          },
          {
            item: fruitIIIMap[element],
            quantity: 3,
          },
        ],
        name: `${boostPillMap[element].qiCondensation.name} Recipe`,
        displayName: tr('{pillName} Recipe', {
          pillName:
            boostPillMap[element].qiCondensation.displayName ??
            boostPillMap[element].qiCondensation.name,
        }),
        description: tr('The recipe for a {computed_value}.', {
          computed_value:
            boostPillMap[element].qiCondensation.displayName ??
            boostPillMap[element].qiCondensation.name,
        }),
        icon: icon,
        stacks: 1,
        rarity: 'mundane',
        realm: 'qiCondensation',
        realmProgress: 'Late',
        difficulty: 'hard',
      };
      return map;
    },
    {} as Record<TechniqueElement, RecipeItem>,
  );

const earthElements: TechniqueElement[] = ['blood', 'blossom', 'fist'];

export const boostPillIVRecipes: Record<TechniqueElement, RecipeItem> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      map[element] = {
        kind: 'recipe',
        baseItem: { ...boostPillMap[element].coreFormation, stacks: 5 },
        perfectItem: { ...boostPillPlusMap[element].coreFormation, stacks: 5 },
        sublimeItem: { ...boostPillSMap[element].coreFormation, stacks: 5 },
        ingredients: [
          {
            item: spiritFlameGrass,
            quantity: 5,
          },
          {
            item: fruitIVMap[element],
            quantity: 3,
          },
        ],
        name: `${boostPillMap[element].coreFormation.name} Recipe`,
        displayName: tr('{pillName} Recipe', {
          pillName:
            boostPillMap[element].coreFormation.displayName ??
            boostPillMap[element].coreFormation.name,
        }),
        description: tr('The recipe for a {computed_value}.', {
          computed_value:
            boostPillMap[element].coreFormation.displayName ??
            boostPillMap[element].coreFormation.name,
        }),
        icon: icon,
        stacks: 1,
        rarity: 'mundane',
        realm: 'coreFormation',
        realmProgress: 'Late',
        difficulty: 'hard',
      };
      return map;
    },
    {} as Record<TechniqueElement, RecipeItem>,
  );

export const boostPillVRecipes: Record<TechniqueElement, RecipeItem> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      const fruit = earthElements.includes(element) ? earthFruitV : skyFruitV;
      map[element] = {
        kind: 'recipe',
        baseItem: { ...boostPillMap[element].pillarCreation, stacks: 5 },
        perfectItem: { ...boostPillPlusMap[element].pillarCreation, stacks: 5 },
        sublimeItem: { ...boostPillSMap[element].pillarCreation, stacks: 5 },
        ingredients: [
          {
            item: infusedSpiritGrass,
            quantity: 5,
          },
          {
            item: fruit,
            quantity: 3,
          },
        ],
        name: `${boostPillMap[element].pillarCreation.name} Recipe`,
        displayName: tr('{pillName} Recipe', {
          pillName:
            boostPillMap[element].pillarCreation.displayName ??
            boostPillMap[element].pillarCreation.name,
        }),
        description: tr('The recipe for a {computed_value}.', {
          computed_value:
            boostPillMap[element].pillarCreation.displayName ??
            boostPillMap[element].pillarCreation.name,
        }),
        icon: icon,
        stacks: 1,
        rarity: 'mundane',
        realm: 'pillarCreation',
        realmProgress: 'Late',
        difficulty: 'hard',
      };
      return map;
    },
    {} as Record<TechniqueElement, RecipeItem>,
  );

export const boostPillVIRecipes: Record<TechniqueElement, RecipeItem> = techniqueElements
  .filter((e) => e !== 'none')
  .reduce(
    (map, element) => {
      const fruit = earthElements.includes(element) ? earthFruitVI : skyFruitVI;
      map[element] = {
        kind: 'recipe',
        baseItem: { ...boostPillMap[element].lifeFlourishing, stacks: 5 },
        perfectItem: { ...boostPillPlusMap[element].lifeFlourishing, stacks: 5 },
        sublimeItem: { ...boostPillSMap[element].lifeFlourishing, stacks: 5 },
        ingredients: [
          {
            item: livingSpiritGrass,
            quantity: 5,
          },
          {
            item: fruit,
            quantity: 3,
          },
        ],
        name: `${boostPillMap[element].lifeFlourishing.name} Recipe`,
        displayName: tr('{pillName} Recipe', {
          pillName:
            boostPillMap[element].lifeFlourishing.displayName ??
            boostPillMap[element].lifeFlourishing.name,
        }),
        description: tr('The recipe for a {computed_value}.', {
          computed_value:
            boostPillMap[element].lifeFlourishing.displayName ??
            boostPillMap[element].lifeFlourishing.name,
        }),
        icon: icon,
        stacks: 1,
        rarity: 'mundane',
        realm: 'lifeFlourishing',
        realmProgress: 'Late',
        difficulty: 'hard',
      };
      return map;
    },
    {} as Record<TechniqueElement, RecipeItem>,
  );

export const boostPillRecipes = [
  ...Object.values(boostPillIRecipes),
  ...Object.values(boostPillIIIRecipes),
  ...Object.values(boostPillIVRecipes),
  ...Object.values(boostPillVRecipes),
  ...Object.values(boostPillVIRecipes),
];
