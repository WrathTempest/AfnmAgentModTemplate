import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { dancingArsenal, dancingArsenalPlus, dancingArsenalS } from '../../clothing/dancingArsenal';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividHideEssence, vividClawEssence } from '../../material/refinedMonsterParts';
import { nightmantleFiber } from '../../material/nightmantleFiber';

export const dancingArsenalRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: dancingArsenal,
  perfectItem: dancingArsenalPlus,
  sublimeItem: dancingArsenalS,
  ingredients: [
    { item: vividHideEssence, quantity: 9 },
    { item: vividClawEssence, quantity: 9 },
    { item: nightmantleFiber, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${dancingArsenal.name} Recipe`,
  description: `A recipe for a ${dancingArsenal.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
