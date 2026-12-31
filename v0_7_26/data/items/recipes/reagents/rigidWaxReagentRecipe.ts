import { RecipeItem } from '../../../../types';
import icon from '../../../../assets/item/recipe/pillRecipe.png';
import { taiKongReagentMap } from '../../pills/craftingReagents/taiKongReagent';
import { ashenSunroot, ninefoldPhoenixBloom } from '../../material/taiKongHerbs';
import { marbledBone } from '../../material/bone';
import { infusedSpiritGrass } from '../../material/spiritGrass';

export const rigidWaxReagentRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: { ...taiKongReagentMap.pillarCreation, stacks: 3 },
  perfectItem: { ...taiKongReagentMap.pillarCreation, stacks: 5 },
  realmProgress: 'Late',
  difficulty: 'veryhard',
  ingredients: [
    {
      item: marbledBone,
      quantity: 3,
    },
    {
      item: ninefoldPhoenixBloom,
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
  ],
  name: `${taiKongReagentMap.pillarCreation.name} Recipe`,
  description: `The recipe for a ${taiKongReagentMap.pillarCreation.name} suitable for a Pillar Creation cultivator.`,
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
