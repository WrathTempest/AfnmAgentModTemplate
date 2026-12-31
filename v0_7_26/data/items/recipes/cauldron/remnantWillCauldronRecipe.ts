import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  remnantWillCauldron,
  remnantWillCauldronIII,
  remnantWillCauldronIV,
  remnantWillCauldronPlus,
  remnantWillCauldronPlusIII,
  remnantWillCauldronPlusIV,
  remnantWillCauldronSIV,
} from '../../cauldron/firmamentsAssaultCauldron';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { twistedRemnant } from '../../tokens/twistedRemnant';

export const remnantWillCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...remnantWillCauldron, stacks: 1 },
  perfectItem: { ...remnantWillCauldronPlus, stacks: 1 },
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.meridianOpening,
      quantity: 1,
    },
    {
      item: spiritCoreMap.meridianOpening,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 2,
    },
  ],
  name: `${remnantWillCauldron.name} Recipe`,
  description: `A recipe for a ${remnantWillCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const remnantWillCauldronIIIRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: remnantWillCauldronIII,
  perfectItem: remnantWillCauldronPlusIII,
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 3,
    },
  ],
  name: `${remnantWillCauldronIII.name} Recipe`,
  description: `A recipe for a ${remnantWillCauldronIII.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const remnantWillCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: remnantWillCauldronIV,
  perfectItem: remnantWillCauldronPlusIV,
  sublimeItem: remnantWillCauldronSIV,
  realmProgress: 'Late',
  difficulty: 'hard',
  ingredients: [
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 1,
    },
    {
      item: twistedRemnant,
      quantity: 4,
    },
  ],
  name: `${remnantWillCauldronIV.name} Recipe`,
  description: `A recipe for a ${remnantWillCauldronIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const remnantWillCauldronRecipes = [
  remnantWillCauldronRecipe,
  remnantWillCauldronIIIRecipe,
  remnantWillCauldronIVRecipe,
];
