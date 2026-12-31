import { RecipeItem } from '../../../../types';
import { myriadCore, myriadCorePlus } from '../../artefacts/myriadCore';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { spiritCoreMap } from '../../material/spiritCore';
import { dragoneyeGold } from '../../material/gold';
import { mysticalEcho } from '../../material/mysticalEcho';
import { hardBone } from '../../material/bone';
import { trueflameOrchid } from '../../material/trueflameOrchid';
import { artefactBlankMap } from '../../material/artefactBlank';

export const myriadCoreRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: myriadCore,
  perfectItem: myriadCorePlus,
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  ingredients: [
    {
      item: spiritCoreMap.qiCondensation,
      quantity: 2,
    },
    {
      item: dragoneyeGold,
      quantity: 1,
    },
    {
      item: mysticalEcho,
      quantity: 4,
    },
    {
      item: hardBone,
      quantity: 3,
    },
    {
      item: trueflameOrchid,
      quantity: 2,
    },
    {
      item: artefactBlankMap.qiCondensation,
      quantity: 1,
    },
  ],
  name: `${myriadCore.name} Recipe`,
  description: `A recipe for a ${myriadCore.name}.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};
