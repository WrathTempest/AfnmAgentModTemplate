import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  sealedVesselCauldron,
  sealedVesselCauldronPlus,
  sealedVesselCauldronIV,
  sealedVesselCauldronPlusIV,
  sealedVesselCauldronSIV,
} from '../../cauldron/sealedVesselCauldron';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { shimmeringCopperite } from '../../material/copper';
import { resonanceQuartz } from '../../material/resonanceQuartz';
import { hardBone } from '../../material/bone';

export const sealedVesselCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sealedVesselCauldron, stacks: 1 },
  perfectItem: { ...sealedVesselCauldronPlus, stacks: 1 },
  ingredients: [
    { item: artefactBlankMap.qiCondensation, quantity: 1 },
    { item: spiritCoreMap.qiCondensation, quantity: 1 },
    { item: shimmeringCopperite, quantity: 4 },
    { item: hardBone, quantity: 8 },
  ],
  name: `${sealedVesselCauldron.name} Recipe`,
  description: `A recipe for a ${sealedVesselCauldron.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const sealedVesselCauldronIVRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...sealedVesselCauldronIV, stacks: 1 },
  perfectItem: { ...sealedVesselCauldronPlusIV, stacks: 1 },
  sublimeItem: { ...sealedVesselCauldronSIV, stacks: 1 },
  ingredients: [
    { item: artefactBlankMap.coreFormation, quantity: 1 },
    { item: spiritCoreMap.coreFormation, quantity: 1 },
    { item: resonanceQuartz, quantity: 5 },
    { item: shimmeringCopperite, quantity: 6 },
  ],
  name: `${sealedVesselCauldronIV.name} Recipe`,
  description: `A recipe for a ${sealedVesselCauldronIV.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};

export const sealedVesselCauldronRecipes = [
  sealedVesselCauldronRecipe,
  sealedVesselCauldronIVRecipe,
];
