import icon from '../../../../assets/item/recipe/clothingRecipe.png';
import { RecipeItem } from '../../../../types/item';
import { infusionVest, infusionVestPlus, infusionVestS } from '../../clothing/infusionVest';
import { clothingBlankMap } from '../../material/clothingBlank';
import { vividHideEssence, vividClawEssence } from '../../material/refinedMonsterParts';
import { veinweaveFlax } from '../../material/veinweaveFlax';

export const infusionVestRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: infusionVest,
  perfectItem: infusionVestPlus,
  sublimeItem: infusionVestS,
  ingredients: [
    { item: vividHideEssence, quantity: 9 },
    { item: vividClawEssence, quantity: 9 },
    { item: veinweaveFlax, quantity: 1 },
    { item: clothingBlankMap.lifeFlourishing, quantity: 1 },
  ],
  name: `${infusionVest.name} Recipe`,
  description: `A recipe for a ${infusionVest.name}.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
};
