import { RecipeItem } from '../../../../types/item';
import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import {
  stormcrestDrape,
  stormcrestDrapePlus,
  stormcrestDrapeS,
} from '../../clothing/stormcrestDrape';
import { armourBlankMap } from '../../material/armourBlank';
import { ossifiedMeridian } from '../../material/ossifiedMeridian';
import { deadQiCrystal } from '../../material/deadQiCrystal';
import { vividHideEssence } from '../../material/refinedMonsterParts';

export const stormcrestDrapeRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: stormcrestDrape,
  perfectItem: stormcrestDrapePlus,
  sublimeItem: stormcrestDrapeS,
  ingredients: [
    { item: ossifiedMeridian, quantity: 1 },
    { item: deadQiCrystal, quantity: 3 },
    { item: vividHideEssence, quantity: 5 },
    { item: armourBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${stormcrestDrape.name} Recipe`,
  description: `A recipe for a ${stormcrestDrape.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
