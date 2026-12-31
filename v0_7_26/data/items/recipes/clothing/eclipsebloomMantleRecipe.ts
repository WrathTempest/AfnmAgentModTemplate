import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import {
  eclipsebloomMantle,
  eclipsebloomMantlePlus,
  eclipsebloomMantleS,
} from '../../clothing/eclipsebloomMantle';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividScaleEssence, vividFurEssence } from '../../material/refinedMonsterParts';
import { firmamentSeed } from '../../material/firmamentSeed';

export const eclipsebloomMantleRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: eclipsebloomMantle,
  perfectItem: eclipsebloomMantlePlus,
  sublimeItem: eclipsebloomMantleS,
  ingredients: [
    { item: vividScaleEssence, quantity: 9 },
    { item: vividFurEssence, quantity: 9 },
    { item: firmamentSeed, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${eclipsebloomMantle.name} Recipe`,
  description: `A recipe for a ${eclipsebloomMantle.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
