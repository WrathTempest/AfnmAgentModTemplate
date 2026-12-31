import { RecipeItem } from '../../../../types';
import {
  explosivePill,
  explosivePillPlus,
  explosivePillS,
} from '../../pills/craftingPills/explosivePill';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { ninefoldPhoenixBloom } from '../../material/taiKongHerbs';
import { divineFuryLotus } from '../../material/divineFuryLotus';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const explosivePillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${explosivePill.name} Recipe`,
  description: `The recipe for an ${explosivePill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  baseItem: { ...explosivePill, stacks: 5 },
  perfectItem: { ...explosivePillPlus, stacks: 5 },
  sublimeItem: { ...explosivePillS, stacks: 5 },
  ingredients: [
    {
      item: ninefoldPhoenixBloom,
      quantity: 4,
    },
    {
      item: divineFuryLotus,
      quantity: 2,
    },
    {
      item: infusedSpiritGrass,
      quantity: 10,
    },
  ],
  realmProgress: 'Late',
  difficulty: 'veryhard+',
};
