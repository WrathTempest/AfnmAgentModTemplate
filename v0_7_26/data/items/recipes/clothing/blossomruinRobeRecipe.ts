import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  blossomruinRobe,
  blossomruinRobePlus,
  blossomruinRobeS,
} from '../../clothing/blossomruinRobe';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividClawEssence, vividFurEssence } from '../../material/refinedMonsterParts';
import { undyingHeartbloom } from '../../material/undyingHeartbloom';

export const blossomruinRobeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: blossomruinRobe,
  perfectItem: blossomruinRobePlus,
  sublimeItem: blossomruinRobeS,
  ingredients: [
    { item: vividClawEssence, quantity: 9 },
    { item: vividFurEssence, quantity: 9 },
    { item: undyingHeartbloom, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${blossomruinRobe.name} Recipe`,
  description: `A recipe for a ${blossomruinRobe.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
