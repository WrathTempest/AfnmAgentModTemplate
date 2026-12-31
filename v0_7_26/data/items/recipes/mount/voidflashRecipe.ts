import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { voidflash, voidflashPlus, voidflashS } from '../../mount/voidflash';
import { twistedMatter } from '../../material/twistedMatter';
import { vividScaleEssence } from '../../material/refinedMonsterParts';

export const voidflashRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...voidflash },
  perfectItem: { ...voidflashPlus },
  sublimeItem: { ...voidflashS },
  ingredients: [
    {
      item: twistedMatter,
      quantity: 6,
    },
    {
      item: vividScaleEssence,
      quantity: 3,
    },
    {
      item: artefactBlankMap.lifeFlourishing,
      quantity: 1,
    },
  ],
  name: `${voidflash.name} Recipe`,
  description: `A recipe for a ${voidflash.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
};
