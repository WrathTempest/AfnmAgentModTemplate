import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { undyingBudRobe, undyingBudRobePlus, undyingBudRobeS } from '../../clothing/undyingBudRobe';
import { armourBlankMap } from '../../material/armourBlank';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { ossifiedMeridian } from '../../material/ossifiedMeridian';
import { vividFurEssence } from '../../material/refinedMonsterParts';

export const undyingBudRobeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: undyingBudRobe,
  perfectItem: undyingBudRobePlus,
  sublimeItem: undyingBudRobeS,
  ingredients: [
    { item: ossifiedMeridian, quantity: 1 },
    { item: deadQiCrystal, quantity: 3 },
    { item: vividFurEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${undyingBudRobe.name} Recipe`,
  description: `A recipe for a ${undyingBudRobe.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
