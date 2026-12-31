import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import {
  prismaticTideMirror,
  prismaticTideMirrorPlus,
  prismaticTideMirrorS,
} from '../../artefacts/prismaticTideMirror';
import { artefactBlankMap } from '../../material/artefactBlank';
import { prismaticCrystalCore } from '../../material/prismaticCrystalCore';
import { spiritCoreMap } from '../../material/spiritCore';
import { coreZongshiIngot } from '../../material/zongshiIngot';

export const prismaticTideMirrorRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: prismaticTideMirror,
  perfectItem: prismaticTideMirrorPlus,
  sublimeItem: prismaticTideMirrorS,
  ingredients: [
    { item: prismaticCrystalCore, quantity: 1 },
    { item: coreZongshiIngot, quantity: 15 },
    { item: spiritCoreMap.lifeFlourishing, quantity: 2 },
    { item: artefactBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${prismaticTideMirror.name} Recipe`,
  description: `A recipe for a ${prismaticTideMirror.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
