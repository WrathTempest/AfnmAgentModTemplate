import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import {
  emberFlamePill,
  emberFlamePillPlus,
  emberFlamePillS,
} from '../../pills/combatPills/emberflamePill';
import { cinderveilMoss } from '../../material/taiKongHerbs';
import { divineFuryLotus } from '../../material/divineFuryLotus';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const emberflamePillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${emberFlamePill.name} Recipe`,
  description: `The recipe for a ${emberFlamePill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  baseItem: { ...emberFlamePill, stacks: 5 },
  perfectItem: { ...emberFlamePillPlus, stacks: 5 },
  sublimeItem: { ...emberFlamePillS, stacks: 5 },
  ingredients: [
    {
      item: cinderveilMoss,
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
  difficulty: 'veryhard',
};
