import { RecipeItem } from '../../../../types';
import {
  flaringConcoction,
  flaringConcoctionPlus,
  flaringConcoctionS,
} from '../../concoctions/flaringConcoction';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ashenSunroot, cinderveilMoss } from '../../material/taiKongHerbs';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { distillationVialV } from '../../material/distillationVial';

export const flaringConcoctionRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...flaringConcoction, stacks: 5 },
  perfectItem: { ...flaringConcoctionPlus, stacks: 5 },
  sublimeItem: { ...flaringConcoctionS, stacks: 5 },
  ingredients: [
    {
      item: cinderveilMoss,
      quantity: 4,
    },
    {
      item: ashenSunroot,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 10,
    },
    {
      item: distillationVialV,
      quantity: 3,
    },
  ],
  name: 'Flaring Concoction Recipe',
  description: 'The recipe for a Flaring Concoction suitable for a Pillar Creation cultivator.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
};
