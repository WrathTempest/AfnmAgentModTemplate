import { RecipeItem } from '../../../../types';
import {
  remnantSaber,
  remnantSaberIII,
  remnantSaberIIIPlus,
  remnantSaberIV,
  remnantSaberIVPlus,
  remnantSaberIVS,
  remnantSaberPlus,
} from '../../artefacts/remnantSaber';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { twistedRemnant } from '../../tokens/twistedRemnant';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';

export const remnantSaberRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantSaber, stacks: 1 },
  perfectItem: { ...remnantSaberPlus, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${remnantSaber.name} Recipe`,
  description: `A recipe for a ${remnantSaber.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const remnantSaberIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantSaberIII, stacks: 1 },
  perfectItem: { ...remnantSaberIIIPlus, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${remnantSaberIII.name} Recipe`,
  description: `A recipe for a ${remnantSaberIII.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const remnantSaberIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantSaberIV, stacks: 1 },
  perfectItem: { ...remnantSaberIVPlus, stacks: 1 },
  sublimeItem: { ...remnantSaberIVS, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 2,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${remnantSaberIV.name} Recipe`,
  description: `A recipe for a ${remnantSaberIV.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const remnantSaberRecipes = [
  remnantSaberRecipe,
  remnantSaberIIIRecipe,
  remnantSaberIVRecipe,
];
