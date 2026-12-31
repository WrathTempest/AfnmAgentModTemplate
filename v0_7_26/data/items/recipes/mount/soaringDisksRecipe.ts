import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { spiritCoreMap } from '../../material/spiritCore';
import { soaringDisks, soaringDisksPlus, soaringDisksS } from '../../mount/soaringDisks';
import { hardBone } from '../../material/bone';

export const soaringDisksRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...soaringDisks },
  perfectItem: { ...soaringDisksPlus },
  sublimeItem: { ...soaringDisksS },
  ingredients: [
    {
      item: hardBone,
      quantity: 6,
    },
    {
      item: spiritCoreMap.coreFormation,
      quantity: 3,
    },
    {
      item: artefactBlankMap.coreFormation,
      quantity: 1,
    },
  ],
  name: 'Soaring Disks Recipe',
  description: 'A recipe for Soaring Disks.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
