import { RecipeItem } from '../../../../types';
import {
  infusedCauldron,
  infusedCauldronPlus,
  infusedCauldronSublime,
} from '../../artefacts/infusedCauldron';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';
import { artefactBlankMap } from '../../material/artefactBlank';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import { empoweredFusingCauldronMap } from '../../cauldron/empoweredFusingCauldron';

export const infusedCauldronRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: infusedCauldron,
  perfectItem: infusedCauldronPlus,
  sublimeItem: infusedCauldronSublime,
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  ingredients: [
    {
      item: artefactBlankMap.pillarCreation,
      quantity: 1,
    },
    {
      item: eonGlass,
      quantity: 4,
    },
    {
      item: cosmicDroplet,
      quantity: 2,
    },
    {
      item: empoweredFusingCauldronMap.pillarCreation,
      quantity: 1,
    },
  ],
  name: 'Infused Cauldron Recipe',
  description: `A recipe for an ${infusedCauldron.name}.`,
  icon,
  stacks: 0,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
