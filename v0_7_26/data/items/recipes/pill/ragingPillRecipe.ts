import { RecipeItem } from '../../../../types';
import { ragingPill, ragingPillPlus, ragingPillS } from '../../pills/craftingPills/ragingPill';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { bloomingBrilliance } from '../../material/bloomingBrilliance';
import { infusedSpiritGrass } from '../../material/spiritGrass';
import { ashenSunroot } from '../../material/taiKongHerbs';

export const ragingPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${ragingPill.name} Recipe`,
  description: `The recipe for a ${ragingPill.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
  baseItem: { ...ragingPill, stacks: 5 },
  perfectItem: { ...ragingPillPlus, stacks: 5 },
  sublimeItem: { ...ragingPillS, stacks: 5 },
  ingredients: [
    {
      item: ashenSunroot,
      quantity: 4,
    },
    {
      item: bloomingBrilliance,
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
