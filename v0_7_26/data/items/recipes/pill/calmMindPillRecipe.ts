import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { RecipeItem } from '../../../../types';
import { moonlightPetal } from '../../material/moonlightPetal';
import { greaterSpiritGrass } from '../../material/spiritGrass';
import {
  calmMindPillMap,
  calmMindPillPlusMap,
  calmMindPillSMap,
} from '../../pills/craftingPills/calmMindPill';

export const calmMindPillRecipe: RecipeItem = {
  kind: 'recipe',
  name: `${calmMindPillMap.coreFormation.name} Recipe`,
  description: `The recipe for a ${calmMindPillMap.coreFormation.name}.`,
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'coreFormation',
  baseItem: { ...calmMindPillMap.coreFormation, stacks: 3 },
  perfectItem: { ...calmMindPillPlusMap.coreFormation, stacks: 3 },
  sublimeItem: { ...calmMindPillSMap.coreFormation, stacks: 3 },
  ingredients: [
    {
      item: greaterSpiritGrass,
      quantity: 4,
    },
    {
      item: moonlightPetal,
      quantity: 2,
    },
  ],
  realmProgress: 'Middle',
  difficulty: 'medium',
};
