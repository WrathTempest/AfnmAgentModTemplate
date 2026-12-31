import { RecipeItem } from '../../../../types/item';

import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { starflash, starflashPlus, starflashS } from '../../mount/starflash';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { marbledBone } from '../../material/bone';

export const starflashRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...starflash },
  perfectItem: { ...starflashPlus },
  sublimeItem: { ...starflashS },
  ingredients: [
    {
      item: eonGlass,
      quantity: 1,
    },
    {
      item: cosmicDroplet,
      quantity: 3,
    },
    {
      item: marbledBone,
      quantity: 3,
    },
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: `${starflash.name} Recipe`,
  description: `A recipe for a ${starflash.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
